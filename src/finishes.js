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
 scene.add(new T.HemisphereLight(0xe2efff,0xf0d9be,1.47))
 const sun=new T.DirectionalLight(0xffedd1,2.45)
 sun.position.set(68,107,61);scene.add(sun)
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;sun.castShadow=true
 const s=sun.shadow
 Object.assign(s.camera,{left:-118,right:118,top:106,bottom:-106,near:2,far:285})
 s.camera.updateProjectionMatrix()
 const size=innerWidth<720?2048:Math.min(4096,r.capabilities.maxTextureSize)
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
export function surfaces(){
 const tile=new T.BoxGeometry(),paving=new T.BoxGeometry(),pane=new T.BoxGeometry(),sprig=new T.PlaneGeometry()
 const glassColors=new Set([0x456674,0x637480,0x445463,0x586262,0x495954,0x627583,0x34464a,0x4d5b60,0x64737a,0x555451,0x475955,0x988d79,0x464449])
 const tiles=new Set([0xe7d9bb,0xd8d2c2,0xb3aa99,0xd8cbb3,0xb8b4aa,0xe1d7bb,0xd3ccb5,0xdad7c9,0xbdb6a7,0xe1d8c6,0xbab6af,0xc7c3ba,0xb5ab98,0xa6a39b,0x939ca4,0xaaa9a3,0xd5d3c9,0xceb5a1,0xc8c9bf])
 const floorColors=new Set([0xd4cbb9,0xb97e69,0xb7aba0,0xb2aba2,0x918c85,0x928e85,0x8f8a81])
 function kind(c,w,h,d,base){
  if(glassColors.has(c)&&h>.45)return pane
  if(floorColors.has(c))return paving
  if(tiles.has(c)&&h>.25&&Math.max(w,d)>.28)return tile
  return base
 }
 const leaves=new T.MeshLambertMaterial({map:leafTexture(),alphaTest:.43,side:T.DoubleSide})
 const glass=new T.MeshStandardMaterial({roughness:.18,metalness:.23})
 const target=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const probe=new T.CubeCamera(.35,540,target)
 glass.onBeforeCompile=s=>{
  s.uniforms.court={value:target.texture}
  s.vertexShader='varying vec3 pointWS;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\npointWS=(instanceMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec3 pointWS;uniform samplerCube court;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 eye=normalize(cameraPosition-pointWS);
  vec3 n=transformDirectionByInverseViewMatrix(normal,viewMatrix);
  vec3 ray=reflect(-eye,n);
  vec3 env=textureLod(court,ray,1.1).rgb;
  float f=pow(1.-clamp(dot(eye,n),0.,1.),3.);
  outgoingLight=outgoingLight*.61+env*vec3(.61,.79,.92)*(.39+.53*f);
  #include <opaque_fragment>`)
 }
 const mats=new Map([[tile,cladding(512,8,16,1.6,.57)],[paving,cladding(512,8,8,3.2,.9)],[pane,glass],[sprig,leaves]])
 function capture(r,scene,windows){
  windows.visible=false;probe.position.set(1,5,4)
  r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
  probe.update(r,scene);windows.visible=true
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
 return {kind,mats,sprig,pane,capture,bakeContacts}
}
