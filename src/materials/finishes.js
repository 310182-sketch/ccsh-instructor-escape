import {northLevels} from '../routes/north-levels.js'
import {walkFinish,brickFace,coverFace} from '../environment/bicycle-walk.js'
import * as T from 'three'
// A separate seed keeps the campus layout independent of material detail.
let seed=117
const random=()=> (seed=seed*16807%2147483647)/2147483647
function canvas(n){
 const c=document.createElement('canvas');c.width=c.height=n
 return c.getContext('2d')
}
function wrap(a){
 const t=new T.CanvasTexture(a.canvas)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 return t
}
export function daylight(scene,r){
 scene.background=new T.Color(0x94c8ed)
 scene.fog=new T.FogExp2(0xe0eaf2,.0025)
 scene.add(new T.HemisphereLight(0xddeaff,0xe9decd,1.58))
 const sun=new T.DirectionalLight(0xfff5df,2.24)
 sun.position.set(51,112,72);scene.add(sun)
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;sun.castShadow=true
 const s=sun.shadow
 Object.assign(s.camera,{left:-118,right:118,top:106,bottom:-106,near:2,far:285})
 s.camera.updateProjectionMatrix()
 const size=Math.min(2048,r.capabilities.maxTextureSize)
 s.mapSize.set(size,size);s.bias=-.00013;s.normalBias=.042;s.radius=1.7
 // Sky with a luminous horizon, high thin cloud and a warm halo.
 const sky=new T.Mesh(new T.SphereGeometry(420,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{lightDir:{value:sun.position.clone().normalize()}},
 vertexShader:`varying vec3 vDir;
 void main(){vDir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 vDir;uniform vec3 lightDir;
 float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 d=normalize(vDir);float a=clamp(d.y,0.,1.);
 vec3 c=mix(vec3(.84,.91,.97),vec3(.088,.33,.68),pow(a,.59));
 vec2 p=d.xz/(a+.13)*vec2(2.6,5.);
 float n=.55*noise(p)+.26*noise(p*2.21)+.13*noise(p*4.67)+.06*noise(p*9.7);
 c=mix(c,vec3(.99,.98,.95),smoothstep(.5,.78,n)*.73*smoothstep(.04,.34,a));
 float l=max(dot(lightDir,d),0.);
 gl_FragColor=vec4(c+vec3(1.,.87,.69)*(.31*pow(l,14.)+.65*pow(l,260.)),1.);
 #include <colorspace_fragment>
 }`
 }))
 sky.renderOrder=50;scene.add(sky)
}
function cladding(n,cols,rows,meters,roughness){
 const a=canvas(n),w=n/cols,h=n/rows
 a.fillStyle='#909090';a.fillRect(0,0,n,n)
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const v=Math.floor(209+random()*42),x=i*w,y=j*h
  a.fillStyle='rgb('+v+','+v+','+(v-3)+')';a.fillRect(x+1,y+1,w-1,h-1)
  a.fillStyle='#ffffff38';a.fillRect(x+1,y+1,w-1,1)
  a.fillStyle='#00000021';a.fillRect(x+1,y+h-1,w-1,1)
 }
 const pixels=a.getImageData(0,0,n,n)
 for(let i=0;i<pixels.data.length;i+=4){
  const d=(random()-.5)*23
  for(let k=0;k<3;k++)pixels.data[i+k]+=d
 }
 a.putImageData(pixels,0,0)
 const map=wrap(a),m=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.009,roughness})
 m.customProgramCacheKey=()=> 'cladding'+meters
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
   vec2 plane=abs(normal.y)>.5?p.xz:(abs(normal.x)>.5?p.zy:p.xy);
   vMapUv=plane/${meters.toFixed(3)};
   vBumpMapUv=vMapUv;`)
 }
 return m
}
// Speckled exposed aggregate. World-aligned UVs keep grain size constant across bays.
export function aggregate(stairLight=null){
 const a=canvas(512)
 a.fillStyle='#dfdfdf';a.fillRect(0,0,512,512)
 for(let i=0;i<47000;i++){
  a.fillStyle=['#67676788','#ffffffcf','#36363666','#fcfcfcb0'][i%4]
  a.fillRect(random()*512,random()*512,1+random()*2,1+random()*2)
 }
 for(let i=0;i<110;i++){
  const x=random()*512,y=random()*512,r=8+random()*55
  const g=a.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,i%2?'#ffffff35':'#00000019');g.addColorStop(1,'#88888800')
  a.fillStyle=g;a.fillRect(x-r,y-r,2*r,2*r)
 }
 const map=wrap(a)
 const m=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.004,roughness:.84})
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
   vMapUv=(abs(normal.y)>.5?p.xz:(abs(normal.x)>.5?p.zy:p.xy))*.85;
   vBumpMapUv=vMapUv;`)
  if(stairLight){
   // Approximate diffuse light from the south screen and gallery openings.
   // Limit this to the stair finish. No real-time lights or shadow passes.
   s.uniforms.southOpening={value:stairLight}
   s.vertexShader='varying vec3 stoneWS;\n'+s.vertexShader.replace('vBumpMapUv=vMapUv;', 'vBumpMapUv=vMapUv;stoneWS=p;')
   s.fragmentShader='varying vec3 stoneWS;uniform vec3 southOpening;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    // 123342 00:04–13. Project the street-side posts, rail and metal
    // panel onto the deck. The campus-wide shadow map cannot resolve wires.
    if(abs(stoneWS.y-3.7)<.002 && stoneWS.x>.38 && stoneWS.x<11.4 &&
       stoneWS.z>36.73 && stoneWS.z<39.16){
     float d=39.16-stoneWS.z;
     float height=d*1.03;
     float atRail=stoneWS.x+.115*d;
     float atFrame=atRail+.115*.46;
     float frameDist=abs(fract((atFrame-.38)/1.102+.5)-.5)*1.102;
     float postDist=abs(fract((atRail-.38)/(11.02/9.)+.5)-.5)*(11.02/9.);
     float visible=smoothstep(.039,.064,frameDist)*smoothstep(.45,.59,atFrame)
                  *(1.-smoothstep(11.19,11.39,atFrame));
     if(height<1.15){
      visible*=smoothstep(.016,.034,postDist);
      visible*=smoothstep(.012,.029,abs(fract((height-.22)/.225+.5)-.5)*.225);
     }
     vec2 panel=vec2(atRail,height)/.024;
     vec2 footprint=fwidth(panel);
     if(height<.93){
      float holes=1.-smoothstep(.21,.36,length(fract(panel)-.5));
      visible*=mix(holes,.26,smoothstep(.32,1.,max(footprint.x,footprint.y)));
     }
     outgoingLight+=diffuseColor.rgb*vec3(1.,.97,.86)*(.16+1.48*visible);
    }
    vec3 q=stoneWS-southOpening;
    if(abs(q.x)<3. && abs(q.z)<7. && q.y>-.04 && q.y<3.){
     vec3 a=q*vec3(.73,.72,.66);
     vec3 b=(q+vec3(.5,0.,4.95))*vec3(.8,.63,.63);
     float spill=exp(-dot(a,a))+.56*exp(-dot(b,b));
     outgoingLight+=diffuseColor.rgb*vec3(1.14,1.09,1.03)*spill;
    }
    #include <opaque_fragment>`)
  }
 }
 return m
}
function leafTexture(){
 const a=canvas(256)
 // Forked twigs with overlapping blades, alpha-cut in both camera and shadow passes.
 for(let j=0;j<28;j++){
  const angle=j*2.4,r=60+random()*54,x=128+Math.cos(angle)*r,y=128+Math.sin(angle)*r
  a.strokeStyle='#635834';a.lineWidth=1.8;a.beginPath();a.moveTo(128,128);a.lineTo(x,y);a.stroke()
  for(let i=0;i<24;i++){
   const t=.14+random()*.9,u=128+(x-128)*t+(random()-.5)*27,v=128+(y-128)*t+(random()-.5)*27
   const b=angle+(i%2?1:-1)*(.2+random()*.96)
   a.fillStyle=['#779558','#d8e995','#b4d588','#98b669','#f1f7b3'][Math.floor(random()*5)]
   a.beginPath();a.ellipse(u,v,6+random()*7,2+random()*3,b,0,Math.PI*2);a.fill()
  }
 }
 const t=new T.CanvasTexture(a.canvas);t.colorSpace=T.SRGBColorSpace
 return t
}
// Ground stone in the basement stair. Use an independent, repeatable chip field.
export const basementRiser=0xfffdf9,basementStone=0xbeb5ab,basementStrip=0x8c7865
function terrazzo(){
 const a=canvas(512)
 let state=94
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 a.fillStyle='#aaa6a1'
 a.fillRect(0,0,512,512)
 const grains=['#676564','#e3e2dc','#494644','#dad5ce','#fffefa','#97918b']
 for(let i=0;i<58000;i++){
  const x=512*rand(),y=512*rand(),r=.42+rand()**2*1.65
  a.fillStyle=grains[i%grains.length]
  a.beginPath()
  a.moveTo(x-r,y-r*.6);a.lineTo(x+r*.42,y-r)
  a.lineTo(x+r,y+r*.52);a.lineTo(x-r*.4,y+r)
  a.fill()
 }
 // Broken patches of exposed aggregate remain visible beyond the first tread.
 for(let i=0;i<580;i++){
  const x=rand()*512,y=rand()*512,r=3+rand()*39
  const stain=a.createRadialGradient(x,y,0,x,y,r)
  stain.addColorStop(0,i%2?'rgba(64,52,39,.18)':'rgba(255,247,228,.15)')
  stain.addColorStop(1,'rgba(150,140,130,0)')
  a.fillStyle=stain;a.fillRect(x-r,y-r,r*2,r*2)
 }
 const map=wrap(a)
 const mat=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0012,roughness:.67})
 mat.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
   vMapUv=(abs(normal.y)>.5?p.xz:(abs(normal.x)>.5?p.zy:p.xy))*.72;
   vBumpMapUv=vMapUv;`)
 }
 return mat
}
// 164050 01:03–06. A narrow grout joint disappears under standard
// mip filtering. Integrate its width over the screen pixel in each axis.
function galleryCeramic(vertical){
 const m=cladding(512,vertical?20:5,vertical?5:20,1.2,.38)
 const setup=m.onBeforeCompile
 m.customProgramCacheKey=()=>vertical?'renaiPier':'renaiCourses'
 m.onBeforeCompile=s=>{
  setup(s)
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 pitch=${vertical?'vec2(.06,.24)':'vec2(.24,.06)'};
   vec2 loc=vMapUv*1.2/pitch;
   vec2 width=max(fwidth(loc),vec2(.0001));
   vec2 halfJoint=.0025/pitch;
   vec2 dist=abs(fract(loc+.5)-.5);
   vec2 coverage=clamp((min(dist+.5*width,halfJoint)-max(dist-.5*width,-halfJoint))/width,0.,1.);
   coverage=mix(coverage,2.*halfJoint,smoothstep(.45,1.,width));
   float grout=1.-(1.-coverage.x)*(1.-coverage.y);
   diffuseColor.rgb*=mix(vec3(1.12,1.09,1.05),vec3(.085,.081,.075),grout);
  `)
 }
 return m
}
export const galleryTube=new T.CylinderGeometry(.5,.5,1,20).rotateX(Math.PI/2)
function brushedTube(target){
 const m=new T.MeshStandardMaterial({metalness:.8,roughness:.22})
 m.onBeforeCompile=s=>{
  s.uniforms.railView={value:target.texture}
  s.vertexShader='varying vec3 railPoint;\n'+s.vertexShader.replace('#include <worldpos_vertex>',`
   #include <worldpos_vertex>
   railPoint=(instanceMatrix*vec4(position,1.)).xyz;`)
  s.fragmentShader='varying vec3 railPoint;uniform samplerCube railView;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 axis=transformDirectionByInverseViewMatrix(normal,viewMatrix);
   vec3 ray=reflect(normalize(railPoint-cameraPosition),axis);
   outgoingLight+=textureLod(railView,ray,1.55).rgb*.83;
   #include <opaque_fragment>`)
 }
 return m
}
function galleryStone(target){
 const m=terrazzo(),setup=m.onBeforeCompile
 m.roughness=.34
 m.customProgramCacheKey=()=>'renaiTerrazzo'
 m.onBeforeCompile=s=>{
  setup(s)
  s.uniforms.renaiView={value:target.texture}
  s.vertexShader='varying vec3 galleryPoint;\n'+s.vertexShader.replace('vBumpMapUv=vMapUv;', 'vMapUv*=.4;vBumpMapUv=vMapUv;galleryPoint=p;')
  s.fragmentShader='varying vec3 galleryPoint;uniform samplerCube renaiView;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    float grain=texture2D(map,vMapUv,-.46).r;
    float feldspar=smoothstep(.622,.787,grain);
    float basalt=1.-smoothstep(.44,.634,grain);
    diffuseColor.rgb=vec3(.49,.46,.41)+.83*feldspar-.292*basalt;
  `).replace('#include <opaque_fragment>',`
   float floorY=galleryPoint.y<${(northLevels[2]+northLevels[3])/2} ? ${northLevels[2]} : ${northLevels[3]};
   if(abs(galleryPoint.y-floorY)<.02 && galleryPoint.x>46.){
    vec3 n=transformDirectionByInverseViewMatrix(normal,viewMatrix);
    vec3 eye=normalize(cameraPosition-galleryPoint);
    vec3 ray=reflect(-eye,n);
    vec3 offset=galleryPoint-vec3(47.07,floorY+1.,24.);
    vec3 limit=mix(vec3(-1.02,-1.02,-9.),vec3(.98,1.78,5.95),step(vec3(0.),ray));
    vec3 hit=(limit-offset)/(ray+vec3(.000001));
    float t=max(.01,min(hit.x,min(hit.y,hit.z)));
    float blend=1.-smoothstep(5.,9.,abs(offset.z));
    vec3 local=normalize(offset+ray*t);
    vec3 bounce=textureLod(renaiView,normalize(mix(ray,local,blend)),1.85).rgb;
    float fresnel=pow(1.-clamp(dot(eye,n),0.,1.),3.);
    float edges=smoothstep(.0,.33,1.-abs(offset.x));
    outgoingLight=(outgoingLight*vec3(1.31,1.18,1.06)+bounce*(.069+.30*fresnel))*mix(.69,1.,edges);
   }
   #include <opaque_fragment>`)
 }
 return m
}
// The corridor walls use narrow courses, with the same tile turned
// vertically at piers. Use world-space UVs instead of extruded grout.
export const sideTile=0x424442,renaiFloor=0x95979a,renaiWall=0xeaf0ee,renaiPier=0xedece7
export function surfaces(){
 const tile=new T.BoxGeometry(),paving=new T.BoxGeometry(),pane=new T.BoxGeometry(),sprig=new T.PlaneGeometry()
 const sideFloor=new T.BoxGeometry(),polished=new T.BoxGeometry(),courses=new T.BoxGeometry(),upright=new T.BoxGeometry()
 const galleryFloor=new T.BoxGeometry(),liftFloor=new T.BoxGeometry()
 const chips=new T.BoxGeometry(),stone=new T.BoxGeometry(),alloy=new T.BoxGeometry(),slate=new T.BoxGeometry()
 const stoneColors=new Set([0xc4c2ba,0x928f87,0xbdbab0,0xb8b4aa,0xb3aa99,0x9c9990,0x696355])
 const glassColors=new Set([0x456674,0x637480,0x445463,0x586262,0x495954,0x627583,0x34464a,0x4d5b60,0x64737a,0x555451,0x475955,0x988d79,0x464449])
 const tiles=new Set([0xe7d9bb,0xd8d2c2,0xb3aa99,0xd8cbb3,0xb8b4aa,0xe1d7bb,0xd3ccb5,0xdad7c9,0xbdb6a7,0xe1d8c6,0xbab6af,0xc7c3ba,0xb5ab98,0xa6a39b,0x939ca4,0xaaa9a3,0xd5d3c9,0xceb5a1,0xc8c9bf])
 const floorColors=new Set([0xd4cbb9,0xb97e69,0xb7aba0,0xb2aba2,0x918c85,0x928e85,0x8f8a81])
 const westBrick=new T.BoxGeometry(),westDrain=new T.BoxGeometry()
 function kind(c,w,h,d,base){
  if(c===brickFace)return westBrick
  if(c===coverFace)return westDrain
  if(c===sideTile)return sideFloor
  if(c===renaiWall)return courses
  if(c===renaiPier)return upright
  if(c===renaiFloor)return galleryFloor
  if(c===basementRiser||c===basementStone||c===basementStrip)return chips
  if(stoneColors.has(c))return stone
  if(c===0x585b61)return slate
  if(c===0x55565a)return liftFloor
  if(c===0xb1b6bb||c===0x65578b||c===0x777363)return alloy
  if(glassColors.has(c)&&(h>.45||c===0x445463&&h===.276))return pane
  if((c===0x918c85||c===0x65666a)&&(h<.1||h===.21&&d>2))return polished
  if(floorColors.has(c))return paving
  if(tiles.has(c)&&h>.25&&Math.max(w,d)>.28)return tile
  return base
 }
 const leaves=new T.MeshLambertMaterial({map:leafTexture(),alphaTest:.43,side:T.DoubleSide})
 const glass=new T.MeshStandardMaterial({roughness:.18,metalness:.23})
 const target=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const probe=new T.CubeCamera(.35,540,target)
 // One static view of the trees across the study, shared by all its panes.
 const studyTarget=new T.WebGLRenderTarget(512,256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const studyCamera=new T.PerspectiveCamera(100,2,.08,150)
 studyCamera.position.set(9.1,northLevels[1]+1.75,-29.02)
 studyCamera.rotation.y=Math.PI
 studyCamera.updateMatrixWorld()
 const studyProjection=new T.Matrix4().multiplyMatrices(studyCamera.projectionMatrix,studyCamera.matrixWorldInverse)
 glass.onBeforeCompile=s=>{
  s.uniforms.studyView={value:studyTarget.texture}
  s.uniforms.studyProjection={value:studyProjection}
  s.uniforms.court={value:target.texture}
  s.vertexShader='varying vec3 pointWS;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\npointWS=(instanceMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec3 pointWS;uniform samplerCube court;uniform sampler2D studyView;uniform mat4 studyProjection;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 eye=normalize(cameraPosition-pointWS);
  vec3 n=transformDirectionByInverseViewMatrix(normal,viewMatrix);
  vec3 ray=reflect(-eye,n);
  vec3 env=textureLod(court,ray,1.1).rgb;
  float f=pow(1.-clamp(dot(eye,n),0.,1.),3.);
  outgoingLight=outgoingLight*.61+env*vec3(.61,.79,.92)*(.32+.55*f);
  if(pointWS.x>6.78 && pointWS.x<11.34 && pointWS.y>5.32 && pointWS.y<7.4 && abs(pointWS.z+29.30)<.2 && ray.z>.02){
   vec4 q=studyProjection*vec4(pointWS+ray*((-22.-pointWS.z)/ray.z),1.);
   vec2 uv=.5+.5*q.xy/q.w;
   float fade=1.-smoothstep(.43,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
   outgoingLight=mix(outgoingLight,outgoingLight*.18+texture2D(studyView,uv).rgb*(.42+.36*f),fade);
  }
  // Frosted 2F classroom glazing opposite the open west gallery.
  if(pointWS.x< -10.3 && pointWS.x> -47.9 && abs(pointWS.z-34.31)<.05 && abs(pointWS.y-5.62)<.8)
   outgoingLight=mix(outgoingLight,vec3(.39,.45,.45),.45);
  #include <opaque_fragment>`)
 }
 const southOpening=new T.Vector3()
 const mats=new Map([[chips,terrazzo()],[stone,aggregate(southOpening)],[slate,cladding(512,8,8,2.64,.48)],
 [alloy,new T.MeshStandardMaterial({metalness:.28,roughness:.34})],[tile,cladding(512,10,14,1.4,.57)],[paving,cladding(512,8,8,3.2,.9)],[pane,glass],[sprig,leaves]])
 // One static low-resolution reflection of the west gallery. Hide the
 // reflecting floor itself when updating its cube to avoid feedback.
 mats.set(westBrick,walkFinish(false))
 mats.set(westDrain,walkFinish(true))
 const hallTarget=new T.WebGLCubeRenderTarget(64,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const hallProbe=new T.CubeCamera(.15,220,hallTarget)
 // A separate local reflection for the lower stair lobby. Its view
 // through the opening to the court is occluded from the 3F probe.
 const lobbyTarget=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const lobbyProbe=new T.CubeCamera(.08,220,lobbyTarget)
 // Third-floor stair turn looks into the office, far from the hall probe.
 const turnTarget=new T.WebGLCubeRenderTarget(96,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const turnProbe=new T.CubeCamera(.09,150,turnTarget)
 // The stair screen is hidden from the gallery by the return wall.
 const stairTarget=new T.WebGLCubeRenderTarget(96,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const stairProbe=new T.CubeCamera(.06,45,stairTarget)
 const surface=cladding(512,8,8,3.2,.32),applyTile=surface.onBeforeCompile
 surface.customProgramCacheKey=()=>'westPolishedTile'
 surface.onBeforeCompile=s=>{
  applyTile(s)
  s.uniforms.stairMap={value:stairTarget.texture}
  s.uniforms.turnMap={value:turnTarget.texture}
  s.uniforms.turnCenter={value:turnProbe.position}
  s.uniforms.gallery={value:hallTarget.texture}
  s.uniforms.lobbyMap={value:lobbyTarget.texture}
  s.uniforms.lobbyCenter={value:lobbyProbe.position}
  s.vertexShader='varying vec3 tileWS;\n'+s.vertexShader.replace('vBumpMapUv=vMapUv;', 'vBumpMapUv=vMapUv;tileWS=p;')
  s.fragmentShader='varying vec3 tileWS;uniform samplerCube gallery,lobbyMap,turnMap,stairMap;uniform vec3 lobbyCenter,turnCenter;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eye=normalize(cameraPosition-tileWS);
   vec3 axis=transformDirectionByInverseViewMatrix(normal,viewMatrix);
   vec3 reflected=textureLod(gallery,reflect(-eye,axis),2.1).rgb;
   float grazing=pow(1.-clamp(dot(eye,axis),0.,1.),3.);
   vec3 local=tileWS-lobbyCenter;
   if(abs(local.y+1.02)<.08 && abs(local.x)<5.7 && abs(local.z)<3.8 && axis.y>.8){
    vec3 ray=reflect(-eye,axis);
    vec3 bounds=mix(vec3(-3.1,-1.03,-2.05),vec3(5.85,2.25,3.85),step(vec3(0.),ray));
    vec3 times=(bounds-local)/(ray+vec3(1.e-6));
    float t=max(.04,min(times.x,min(times.y,times.z)));
    vec3 here=textureLod(lobbyMap,normalize(local+ray*t),1.8).rgb;
    reflected=mix(reflected,here,1.-smoothstep(4.6,5.7,abs(local.x)));
    // Daylight entering across the landing and the open rail.
    vec2 landing=(local.xz-vec2(.2,-1.3))*vec2(.57,.4);
    vec2 courtSide=(local.xz-vec2(3.25,-1.25))*vec2(.56,.49);
    float sky=.48*exp(-dot(landing,landing))+.85*exp(-dot(courtSide,courtSide));
    // 100416 01:49–54. Dark polished stone at the pier, with the
    // brightest reflections on the court side and a shaded threshold.
    float lobbyWeight=1.-smoothstep(3.9,5.5,abs(local.x));
    vec2 edge=max(abs(local.xz-vec2(.30,1.2))-vec2(.305,.45),vec2(0.));
    float shade=1.-.58*exp(-4.*length(edge));
    outgoingLight+=diffuseColor.rgb*sky+reflected*(.16+.65*grazing+.32*sky);
    vec3 darkTile=outgoingLight*vec3(.26,.30,.39)+reflected*(.09+.39*grazing+.13*sky);
    outgoingLight=mix(outgoingLight,shade*darkTile,lobbyWeight);
   }else{
    vec3 offset=tileWS-turnCenter;
    float blend=0.;
    if(abs(offset.y+1.1)<.06 && axis.y>.8 && abs(offset.x)<8. && abs(offset.z)<2.){
     vec3 ray=reflect(-eye,axis);
     vec3 bounds=mix(vec3(-3.4,-1.11,-1.36),vec3(8.2,2.13,1.29),step(vec3(0.),ray));
     vec3 times=(bounds-offset)/(ray+vec3(1.e-6));
     float distanceToWall=max(.04,min(times.x,min(times.y,times.z)));
     blend=1.-smoothstep(5.,8.,abs(offset.x));
     vec3 nearby=textureLod(turnMap,normalize(offset+distanceToWall*ray),1.45).rgb;
     reflected=mix(reflected,nearby,blend);
    }
    outgoingLight*=mix(vec3(1.),vec3(.6,.64,.73),blend);
    outgoingLight+=reflected*(.045+.29*grazing+blend*(.14+.32*grazing));
   }
   // 140600 #205–230. Soft highlights across the 2F slate break
   // under each pier. Limit the effect to the two long gallery strips.
   if(abs(tileWS.y-3.7)<.012 && axis.y>.8 && tileWS.x> -47.6 && tileWS.x< -10.3 && tileWS.z<34.2 && tileWS.z>31.65){
    float crossBay=abs(fract((tileWS.x+10.304)/4.72738+.5)-.5);
    float light=smoothstep(.045,.36,crossBay);
    float court=1.-smoothstep(31.85,34.18,tileWS.z);
    outgoingLight+=vec3(.91,.96,1.)*(.012+light*(.016+.072*court)*(.36+grazing));
   }
   vec3 stair=tileWS-turnCenter-vec3(-2.35,0.,5.);
   if(abs(stair.y+1.1)<.06 && axis.y>.8 && abs(stair.x)<.86 && stair.z> -3.58 && stair.z<4.52){
    vec3 ray=reflect(-eye,axis);
    vec3 bounds=mix(vec3(-.85,-1.11,-3.59),vec3(.61,2.12,4.55),step(vec3(0.),ray));
    vec3 times=(bounds-stair)/(ray+vec3(1.e-6));
    float t=max(.04,min(times.x,min(times.y,times.z)));
    vec3 screenLight=textureLod(stairMap,normalize(stair+t*ray),1.7).rgb;
    outgoingLight=outgoingLight*.48+screenLight*(.19+.84*grazing);
   }
   #include <opaque_fragment>`)
 }
 mats.set(polished,surface)
 // The side passage has its own small capture. Reusing a west-wing
 // reflection here placed open railings under the closed window wall.
 const sideTarget=new T.WebGLCubeRenderTarget(64,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const sideProbe=new T.CubeCamera(.08,18,sideTarget)
 sideProbe.position.set(50.93,8.42,33.42)
 const side=mats.get(slate).clone()
 side.roughness=.29
 side.customProgramCacheKey=()=> 'eastSideGloss'
 side.onBeforeCompile=s=>{
  mats.get(slate).onBeforeCompile(s)
  s.uniforms.sideMap={value:sideTarget.texture}
  s.uniforms.sideCenter={value:sideProbe.position}
  s.vertexShader='varying vec3 sideWS;\n'+s.vertexShader.replace('vBumpMapUv=vMapUv;', 'vBumpMapUv=vMapUv;sideWS=p;')
  s.fragmentShader='varying vec3 sideWS;uniform samplerCube sideMap;uniform vec3 sideCenter;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 delta=sideWS-sideCenter;
   if(delta.x> -2.73 && abs(delta.y+1.02)<.01){
    vec3 ray=reflect(normalize(sideWS-cameraPosition),vec3(0.,1.,0.));
    vec3 walls=mix(vec3(-2.73,-1.02,-1.04),vec3(3.17,1.78,1.),step(vec3(0.),ray));
    vec3 hit=(walls-delta)/(ray+vec3(1.e-6));
    vec3 lookup=delta+ray*max(0.,min(hit.x,min(hit.y,hit.z)));
    float weight=smoothstep(-2.73,-2.35,delta.x);
    outgoingLight+=weight*textureLod(sideMap,normalize(lookup),1.95).rgb*(.09+.30*pow(1.-abs(ray.y),3.));
   }
   #include <opaque_fragment>`)
 }
 mats.set(sideFloor,side)
 // 140600 #95–109. Project the reflected eye ray onto the parapet
 // and the street opening. This models soft daylight without a new cube
 // capture or reflections of the unrelated west-wing corridor.
 const lobby=mats.get(slate).clone()
 lobby.roughness=.31
 lobby.customProgramCacheKey=()=> 'secondLiftFloor'
 lobby.onBeforeCompile=s=>{
  mats.get(slate).onBeforeCompile(s)
  s.vertexShader='varying vec3 liftPoint;\n'+s.vertexShader.replace('vBumpMapUv=vMapUv;', 'vBumpMapUv=vMapUv;liftPoint=p;')
  s.fragmentShader='varying vec3 liftPoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 ray=reflect(normalize(liftPoint-cameraPosition),vec3(0.,1.,0.));
   if(ray.z>.05 && ray.y>0.){
    vec2 slope=ray.xy/ray.z;
    vec2 opening=liftPoint.xy+slope*(43.66-liftPoint.z);
    float guard=slope.y*(40.47-liftPoint.z);
    float sky=smoothstep(-7.5,-4.76,opening.x)*(1.-smoothstep(-1.56,1.05,opening.x))
              *smoothstep(.12,.79,guard)*(1.-smoothstep(5.68,8.2,opening.y));
    float gloss=.12+.57*pow(1.-ray.y,2.);
    outgoingLight+=vec3(.92,.95,1.)*sky*gloss*(.55+.45*texture2D(map,vMapUv).r);
   }
   #include <opaque_fragment>`)
 }
 mats.set(liftFloor,lobby)
 const renaiTarget=new T.WebGLCubeRenderTarget(96,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const renaiProbe=new T.CubeCamera(.07,100,renaiTarget)
 mats.set(galleryFloor,galleryStone(renaiTarget))
 mats.set(galleryTube,brushedTube(renaiTarget))
 function capture(r,scene,windows,westShift){
  southOpening.set(westShift-57.52,3.7,41.25)
  windows.visible=false;probe.position.set(1,5,4)
  r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
  const floor=scene.children.find(m=>m.geometry===polished)
  if(floor)floor.visible=false
  const passage=scene.children.find(m=>m.geometry===sideFloor)
  if(passage)passage.visible=false
  probe.update(r,scene)
  const previousTarget=r.getRenderTarget()
  r.setRenderTarget(studyTarget)
  r.render(scene,studyCamera)
  r.setRenderTarget(previousTarget)
  windows.visible=true
  const galleryMesh=scene.children.find(m=>m.geometry===galleryFloor)
  if(galleryMesh){
   const railMesh=scene.children.find(m=>m.geometry===galleryTube)
   if(railMesh)railMesh.visible=false
   galleryMesh.visible=false
   renaiProbe.position.set(47.07,northLevels[3]+1,24)
   renaiProbe.update(r,scene)
   galleryMesh.visible=true
   if(railMesh)railMesh.visible=true
  }
  if(passage){
   sideProbe.update(r,scene)
   passage.visible=true
  }
  if(floor){
   hallProbe.position.set(-37,8.12,33.15)
   hallProbe.update(r,scene)
   lobbyProbe.position.set(westShift-57.55,4.72,33.09)
   lobbyProbe.update(r,scene)
   turnProbe.position.set(westShift-55.8,8.5,33.1)
   turnProbe.update(r,scene)
   stairProbe.position.set(westShift-58.15,8.5,38.1)
   stairProbe.update(r,scene)
   floor.visible=true
  }
 }
 // Precompute soft contact darkening for columns, buildings and tree wells.
 function bakeContacts(walls){
  const a=canvas(1024)
  a.fillStyle='white';a.fillRect(0,0,1024,1024)
  a.translate(512,512);a.scale(5,-5)
  for(const [x,z,w,d] of walls){
   for(let i=1;i<9;i++){
    const pad=i*.135
    a.fillStyle='rgba(0,0,0,'+(.095-i*.009)+')'
    a.fillRect(x-w+.35-pad,z-d+.35-pad,2*(w-.35+pad),2*(d-.35+pad))
   }
  }
  const occlusion=new T.CanvasTexture(a.canvas)
  const floor=mats.get(paving),prepare=floor.onBeforeCompile
  floor.onBeforeCompile=s=>{
   prepare(s)
   s.uniforms.contact={value:occlusion}
   s.vertexShader='varying vec2 aoPos;\n'+s.vertexShader.replace('vBumpMapUv=vMapUv;', 'vBumpMapUv=vMapUv;aoPos=p.xz/204.8+.5;')
   s.fragmentShader='uniform sampler2D contact; varying vec2 aoPos;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=texture2D(contact,aoPos).r;')
  }
 }
 const beforeCladding=seed
 mats.set(courses,galleryCeramic(false))
 mats.set(upright,galleryCeramic(true))
 seed=beforeCladding
 return {kind,mats,sprig,pane,capture,bakeContacts,stoneMap:mats.get(stone).map}
}
