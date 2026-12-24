import {boxDetail} from './detail.js'
import {Frustum,Vector3,Matrix4,InstancedBufferAttribute,DynamicDrawUsage} from 'three'

// Positive support point of an AABB for each plane. No centre-only culls.
export function intersects(planes,b,i){
 for(let j=0;j<6;j++){
  const p=planes[j],{x,y,z}=p.normal
  if(x*b[i+(x>0?3:0)]+y*b[i+(y>0?4:1)]+z*b[i+(z>0?5:2)]+p.constant<0)return false
 }
 return true
}
function scratch(source){
 return new InstancedBufferAttribute(new Float32Array(source.array.length),source.itemSize).setUsage(DynamicDrawUsage)
}
function update(attribute,length){
 attribute.clearUpdateRanges()
 attribute.addUpdateRange(0,length*attribute.itemSize)
 attribute.needsUpdate=true
}
function visibilityLayer({mesh,cells,bounds}){
 const detail=mesh.parent?.isScene?boxDetail(mesh,bounds):null,original=mesh.geometry
 const {instanceMatrix,instanceColor,count}=mesh
 const matrices=scratch(instanceMatrix),colors=scratch(instanceColor)
 let prepared=-1
 const visible=new Uint8Array(count)
 // Keep the original ordering, including coincident trim and panes.
 mesh.computeBoundingSphere()
 return {
  prepare(planes,camera,reuse){
   if(!mesh.visible){prepared=-1;return}
   if(detail)mesh.geometry=detail(camera)
   if(reuse&&prepared>=0){
    mesh.count=prepared
    if(prepared&&prepared<count){
     mesh.instanceMatrix=matrices
     mesh.instanceColor=colors
    }
    return
   }
   visible.fill(0)
   for(const {region,indices} of cells){
    if(!region.visible)continue
    for(let k=0;k<indices.length;k++){
     const i=indices[k]
     if(intersects(planes,bounds,i*6))visible[i]=1
    }
   }
   const m=instanceMatrix.array,c=instanceColor.array,a=matrices.array,b=colors.array
   let n=0
   for(let i=0;i<count;i++){
    if(!visible[i])continue
    for(let j=0;j<16;j++)a[n*16+j]=m[i*16+j]
    for(let j=0;j<3;j++)b[n*3+j]=c[i*3+j]
    n++
   }
   prepared=n
   if(n===count)return
   mesh.count=n
   if(n){
    update(matrices,n)
    update(colors,n)
    mesh.instanceMatrix=matrices
    mesh.instanceColor=colors
   }
  },
  restore(){
   mesh.geometry=original
   mesh.instanceMatrix=instanceMatrix
   mesh.instanceColor=instanceColor
   mesh.count=count
  }
 }
}
export function makeDraw(renderer,scene,regions,layers){
 const frustum=new Frustum(),vp=new Matrix4()
 const active=layers.filter(({mesh})=>mesh.count>=64).map(visibilityLayer)
 const inverse=new Matrix4(),corner=new Vector3()
 let cached=false
 // A perspective frustum is convex. Its eight corners must all fit inside
 // the previous padded volume before we reuse any instance buffers.
 function contained(){
  inverse.copy(vp).invert()
  for(let i=0;i<8;i++){
   corner.set(i&1?1:-1,i&2?1:-1,i&4?1:-1).applyMatrix4(inverse)
   if(!frustum.containsPoint(corner))return false
  }
  return true
 }
 function prepare(camera){
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const eligible=camera.isPerspectiveCamera
  const reuse=eligible&&cached&&contained()
  if(!reuse){
   if(eligible){
    for(let i=0;i<16;i+=4){
     vp.elements[i]*=.92
     vp.elements[i+1]*=.92
    }
   }
   frustum.setFromProjectionMatrix(vp)
   if(eligible)frustum.planes.forEach((p,i)=>{p.constant+=i===4?camera.far*.12:.35})
   for(const region of regions.values())region.visible=frustum.intersectsBox(region.box)
  }
  cached=eligible
  for(const layer of active)layer.prepare(frustum.planes,camera,reuse)
 }
 function draw(camera){
  const before=scene.onBeforeRender
  scene.onBeforeRender=function(...args){
   before.apply(this,args)
   prepare(camera)
  }
  try{
   renderer.render(scene,camera)
  }finally{
   scene.onBeforeRender=before
   // Picking and later reflection captures must still see the complete model.
   for(const layer of active)layer.restore()
  }
 }
 return draw
}
