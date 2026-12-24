import {BoxGeometry,FrontSide,ShaderChunk} from 'three'

// Distance LOD for unit boxes. Use the original indexed faces (same UVs,
// normals and winding). A face can be omitted only if the camera is behind
// that face on EVERY box in this batch. Near/rotated batches stay intact.
const variants=new Map()
export function boxDetail(mesh,bounds){
 const g=mesh.geometry
 if(g.type!=='BoxGeometry'||mesh.material.side!==FrontSide||g.index.count!==36)return null
 const ref=new BoxGeometry()
 const valid=['position','normal','uv'].every(k=>g.attributes[k].array.every((v,i)=>v===ref.attributes[k].array[i]))&&
  g.index.array.every((v,i)=>v===ref.index.array[i])
 if(!valid)return null
 const m=mesh.instanceMatrix.array
 let low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity]
 for(let i=0;i<mesh.count;i++){
  const j=16*i
  if(m[j+1]||m[j+2]||m[j+4]||m[j+6]||m[j+8]||m[j+9]||m[j]<=0||m[j+5]<=0||m[j+10]<=0)return null
  for(let a=0;a<3;a++){
   low[a]=Math.min(low[a],bounds[6*i+a])
   high[a]=Math.max(high[a],bounds[6*i+a+3])
  }
 }
 return camera=>{
  if(!camera.isPerspectiveCamera)return g
  let mask=63
  for(let a=0;a<3;a++){
   const eye=camera.position.getComponent(a)
   if(eye>high[a]+8)mask&=~(2<<(a*2))
   if(eye<low[a]-8)mask&=~(1<<(a*2))
  }
  if(mask===63)return g
  if(!variants.has(mask)){
   const proxy=new BoxGeometry(),indices=[]
   for(let face=0;face<6;face++)if(mask&(1<<face))indices.push(...g.index.array.slice(face*6,face*6+6))
   proxy.clearGroups()
   proxy.setIndex(indices)
   variants.set(mask,proxy)
  }
  return variants.get(mask)
 }
}

// Point lights with a finite cutoff make zero contribution beyond it.
// Test before the expensive BRDF. Leave unlimited lights unchanged.
export function boundedLights(scene){
 let shadowed=false
 scene.traverse(o=>{if(o.isPointLight&&o.castShadow)shadowed=true})
 if(shadowed)return
 const src=ShaderChunk.lights_fragment_begin
 const start=src.indexOf('getPointLightInfo( pointLight, geometryPosition, directLight );')
 const end=src.indexOf('reflectedLight );',start)+'reflectedLight );'.length
 if(start<0||end<=start||src.includes('campusLightRange'))return
 // Keep one loop instead of compiling one complete BRDF per lamp.
 const a=src.lastIndexOf('#pragma unroll_loop_start',start)
 const b=src.indexOf('#pragma unroll_loop_end',end)
 if(a<0||b<end||!src.slice(a,start).includes('NUM_POINT_LIGHTS'))return
 ShaderChunk.lights_fragment_begin=src.slice(0,a)+`
  for(int i=0;i<NUM_POINT_LIGHTS;i++){
   pointLight=pointLights[i];
   float campusLightRange=pointLight.distance;
   vec3 offsetToLight=pointLight.position-geometryPosition;
   if(campusLightRange<=0.0 || dot(offsetToLight,offsetToLight)<=campusLightRange*campusLightRange){
    getPointLightInfo(pointLight,geometryPosition,directLight);
    ${src.slice(src.lastIndexOf('RE_Direct(',end),end)}
   }
  }
 `+src.slice(b+'#pragma unroll_loop_end'.length)
}
