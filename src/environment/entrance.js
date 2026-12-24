import * as T from 'three'

// 162344 00:24–27 and 01:00–05. Fixed wire grid behind folded metal skins.
export function screens(scene,box,left,right,north,south){
 const pitch=(right-left)/10
 const positions=[],uv=[],colors=[]
 function triangle(a,b,c,tint){
  for(const [x,y,z] of [a,b,c]){
   positions.push(x,y,z)
   uv.push((x-left)*14,y*14)
   colors.push(...new T.Color(tint).toArray())
  }
 }
 for(const dir of [-1,1]){
  const z=dir>0?south:north
  for(let i=0;i<=10;i++){
   const x=left+i*pitch
   box(x,9.12,z,.09,11.45,.21,0x443754)
   for(const dx of [-.058,.058])box(x+dx,9.12,z+dir*.105,.029,11.45,.047,0xc1c7d0)
   if(i===10)continue
   for(let j=1;j<10;j++)box(x+j*pitch/10,9.17,z,.011,3.85,.012,0xaaa8b1)
   for(let k=0;k<3;k++){
    const y=3.64+3.7*k
    for(const h of [0,1.85,3.62])box(x+pitch/2,y+h,z+dir*.1,pitch,.046,.165,0x9b9fa9)
    const a=[x+.08,y,z+dir*.14],b=[x+pitch-.08,y,z+dir*.14]
    const c=[b[0],y+3.62,b[2]],d=[a[0],y+3.62,a[2]]
    const e=[(a[0]+b[0])/2,y+1.85,z+dir*.4]
    box(x,y+.05,z+dir*.22,.085,.13,.47,0x4a4358)
    if(k===0||k===2&&dir<0)continue
    if(dir>0){
     // Rising diagonal edges on the street side, with a clear mesh margin.
     if(i<2){
      if(k===2)continue
      triangle(a,d,i===0?c:b,0xbec5ca)
      if(k===1)triangle(b,c,i===0?a:d,0x929ca3)
     }else{
      if(k===1)for(let j=1;j<20;j++)box(x+j*pitch/20,y+1.81,z+dir*.14,.014,3.62,.022,0x9ba0a3)
      const cut=(p,t)=>[p[0],Math.min(y+3.62,Math.max(y,t)),p[2]]
      const low=4.15+.36*(i-2),high=k===2?y+.25:11.54+.61*(i-2)
      if(y<high+.61&&y+3.62>low){
       const l=cut(a,low),r=cut(b,low+.36),u=cut(c,high+.61),v=cut(d,high)
       const fold=[e[0],(l[1]+r[1]+u[1]+v[1])/4,z+.18]
       triangle(l,r,fold,0xa6aabb);triangle(v,fold,u,0xb5b6c3)
       triangle(l,fold,v,0x9294a6);triangle(r,u,fold,0xa7a8b6)
      }
     }
     continue
    }
    if(i<4)continue
    if((i+k)%4===0){triangle(a,d,e,0xced2da);triangle(e,b,c,0xb6bcc7)}
    else if((i+k)%4!==1){
     triangle(a,b,e,0xc6c9cc);triangle(d,e,c,0xe0ded8)
     triangle(a,e,d,0xb2b7bf);triangle(b,c,e,0xa1a7b0)
    }
   }
  }
  for(let i=34;i<=67;i++)box((left+right)/2,3.5+i*.112,z,right-left,.01,.012,0xaaa8b1)
 }
 // 123342 00:05–13. Fine welded wire in the lower bay. Filtering the
 // wire coverage in screen space prevents thick bars at grazing angles.
 const net=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,
  uniforms:{bays:{value:new T.Vector2(180,60)}},
  vertexShader:`varying vec2 coord;
   uniform vec2 bays;
   void main(){coord=uv*bays;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 coord;
   // Integral of the repeating wire profile. Thin wires retain their
   // projected area when one pixel spans several grid cells.
   vec2 integral(vec2 p){
    return .05*floor(p)+min(fract(p),vec2(.05));
   }
   void main(){
    vec2 w=max(fwidth(coord),vec2(.001));
    vec2 p=coord+.025;
    vec2 coverage=clamp((integral(p+w*.5)-integral(p-w*.5))/w,0.,1.);
    gl_FragColor=vec4(.43,.41,.46,1.-(1.-coverage.x)*(1.-coverage.y));
    #include <colorspace_fragment>
   }`
 })
 const wire=new T.PlaneGeometry(right-left,3.62)
 // #425–450. The fourth-floor wire grid is transparent above the rails.
 for(const height of [5.45,12.85])for(const z of [north,south]){
  const grid=new T.Mesh(wire,net)
  grid.position.set((left+right)/2,height,z)
  scene.add(grid)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=32
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,32,32)
 ctx.beginPath();ctx.arc(16,16,11,0,Math.PI*2);ctx.fillStyle='black';ctx.fill()
 const mask=new T.CanvasTexture(canvas)
 mask.wrapS=mask.wrapT=T.RepeatWrapping
 scene.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,alphaMap:mask,alphaTest:.56,roughness:.52})))
}

// A recessed panel with actual open cells. Side bay shows about 13 columns at 01:05.
export function tower(box,x,z){
 const trim=0xc9c7c0,stone=0xc5c0b7
 for(const side of [false,true]){
  const put=(u,y,d,w,h,t,col)=>side?box(x+3.78+d,y,z-4.75+u,t,h,w,col):box(x+u,y,z-4.75-d,w,h,t,col)
  const mid=side?1.84:0,width=side?3.62:7.64,n=side?13:29
  // 162700 00:47, 163307 00:07–13: internal views through the cells.
  // Keep the existing bay count. Thinner webs preserve the diagonal sightlines.
  const dx=(width-1.04)/n,dy=3.04/13,web=.078,depth=.134
  for(const s of [-1,1])put(mid+s*(width-.52)/2,9.25,.02,.52,18.5,.45,trim)
  for(let k=0;k<5;k++){
   const y=k*3.7
   put(mid,y+.11,.025,width,.66,.46,trim)
   // 140600 #80–87. Lower the spandrel over the high landing only.
   // Keep the lower turn and the transverse flight open to daylight.
   if(!side&&k===0)put(-2.24,3.33,.025,2.12,.30,.46,trim)
   // Both sides of each opening are exposed to the stairwell.
   for(let j=0;j<=13;j++){
    put(mid,y+.44+j*dy,-.05,width-.98,web,depth,0xb8b4aa)
    put(mid,y+.44+j*dy,.022,width-.98,web,.012,stone)
   }
   for(let j=0;j<=n;j++){
    put(mid+(j-n/2)*dx,y+1.96,-.05,web,3.04,depth,0xb8b4aa)
    put(mid+(j-n/2)*dx,y+1.96,.022,web,3.04,.012,stone)
   }
  }
  put(mid,18.36,.02,width,.48,.46,trim)
 }
 box(x+4.05,9.22,z-1.09,.09,18.44,.09,0x858681)
 for(let i=0;i<10;i++)box(x+4,1+i*1.85,z-1.09,.2,.047,.14,0x686866)
 box(x,19.96,z-2.22,7.72,3,5.21,trim)
 for(let j=-1;j<=1;j++)box(x+j*2.25,19.89,z-4.86,.5,1.35,.13,0x536370)
 box(x,21.51,z-2.22,7.93,.16,5.4,stone)
}

// 162848 00:07–09, 00:20–36 and 162344 00:08–13.
// The office turns toward the lift. The high windows face the street.
export function guardFront(box,block,right,z){
 const stone=0xb5b1a8,frame=0xcacac3,rail=0x514965
 function windowBay(x,y,w,h,n,d){
  box(x,y,d,w,h,.08,0x475858)
  for(let j=0;j<=n;j++)box(x-w/2+j*w/n,y,d+.06,.058,h,.085,frame)
  for(const v of [-h/2,h/2])box(x,y+v,d+.06,w,.066,.09,frame)
 }
 for(let i=0;i<3;i++){
  const x=right-3-6*i
  const post=x-2.69
  box(post,3.68,z+1.69,.78,7.36,1.05,stone)
  block(post,z+1.69,.78,1.05)
  for(let j=1;j<12;j++)box(post,.61*j,z+2.22,.78,.014,.01,0x797773)
  box(post,6.97,z+1.06,.78,.68,2.19,stone)
  box(x,7.2,z+1,6,.24,2.26,0xe6e1d6)
  box(x,6.99,z+1.92,6,.61,.58,stone)
  box(x,3.46,z+.99,6,.48,2.14,stone)
  if(i===0){
   windowBay(x-1.85,1.97,1.44,2.28,2,z+.09)
   box(x-1.85,2.44,z+.16,1.44,.08,.11,frame)
   box(x-1.85,.83,z+.19,1.5,.12,.42,stone)
  }else{
  windowBay(x,1.97,5.16,2.28,6,z+.09)
  box(x,2.44,z+.16,5.22,.08,.11,frame)
  box(x,.83,z+.19,5.35,.12,.42,stone)
  }
  if(i===0){
   windowBay(x,6.21,5.1,1.05,6,z+.1)
   box(x,4.69,z+.13,5.21,1.91,.25,stone)
   box(x+.6,4.42,z+.56,1.12,.12,.82,rail)
   box(x+.6,4.86,z+.54,.96,.75,.63,frame)
   for(let j=0;j<8;j++)box(x+.55,4.61+j*.07,z+.87,.66,.029,.035,0x727775)
  }else{
   windowBay(x,5.21,5.3,2.91,5,z+.09)
   box(x,3.85,z+1.92,6,.39,.27,stone)
   for(let j=0;j<=5;j++)box(x-2.6+1.04*j,4.4,z+1.92,.047,.88,.055,rail)
   for(let j=0;j<4;j++)box(x,4.13+j*.22,z+1.92,5.4,.041,.062,rail)
   box(x+.76,6.06,z+.54,1.05,.8,.71,frame)
   for(let j=0;j<9;j++)box(x+.76,5.8+.064*j,z+.91,.78,.023,.034,0x696961)
  }
  if(i===0)continue
  for(let k=2;k<5;k++){
   const y=k*3.7
   windowBay(x,y+2,5.27,1.63,6,z+.1)
   box(x,y+3.42,z+.51,6,.47,1.14,stone)
   box(post,y+1.85,z+.35,.63,3.7,.84,stone)
   box(x,y+.58,z+.33,5.37,1.16,.69,stone)
  }
 }
 // Upper office bays behind the school name. Window divisions are estimates.
 for(const y of [11.1,14.8]){
  windowBay(right-3,y+2,5.31,1.69,5,z+.09)
  box(right-3,y+2.41,z+.16,5.31,.06,.09,frame)
  box(right-3,y+3.43,z+.39,6,.44,.87,stone)
 }
 // Slab return and the deep panel above the counter.
 box(right-.28,3.68,z+1.62,1.26,7.36,1.21,stone)
 for(let i=1;i<12;i++)box(right-.28,i*.6,z+2.23,1.26,.012,.015,0x736f69)
 box(right-.28,3.39,44.35,1.26,.48,3.22,stone)
 block(right-.28,z+1.62,1.26,1.21)
 box(-8.43,7.21,44.87,4.53,.27,2.99,0xddd8d1)
 box(-8.43,6.97,46.04,4.53,.61,.58,stone)
 for(const u of [-10.57,-6.66])box(u,6.97,45,.59,.61,2.64,stone)
 box(-8.43,5.25,43.72,3.12,2.96,.19,0x958681)
 windowBay(-8.43,6.92,3.12,.36,4,43.72)
 for(let i=0;i<16;i++)for(let j=0;j<14;j++){
  const accent=(i*7+j*3)%23<3
  box(-9.88+i*.194,3.96+j*.2,43.82,.189,.195,.015,accent?0xafa8a0:0x968986)
 }
 for(let i=0;i<4;i++)box(-9.98,4.36+i*.61,44.14,.045,.045,.79,0x6b6765)
 box(-8.43,3.45,43.92,3.4,.56,.61,stone)
 }
