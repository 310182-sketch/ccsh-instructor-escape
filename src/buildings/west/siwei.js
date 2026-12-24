import * as T from 'three'
// 140832, frames 149–155. Coordinates and plaque artwork are estimates.
const cx=-38.55,entry=-36.275,lip=-17.39,base=-.78,run=4.61
const radii=i=>[3.04-i*.29,1.24-i*.29]
export const siweiCut=[cx-10.4,cx+11.1,-.02,11.19,-27.8,-21.86]
export function siweiHeight(x,z){
 if(z<lip-run||z>lip+1.24)return null
 if(z<lip)return Math.abs(x-entry)<=2.25?(base+.42)*(1-(lip-z)/run):null
 for(let i=2;i>=0;i--){
  const [a,b]=radii(i)
  if(((x-entry)/a)**2+((z-lip)/b)**2<=1)return base+(i+1)*.14
 }
 return null
}
export function siwei(box,block,scene,grade){
 const stone=0xb5b1a7,cream=0xe3e1d7,steel=0x454650
 const b=(x,y,z,w,h,d,c)=>box(cx+x,y,z,w,h,d,c)
 function mesh(g,x,y,z,color){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color}))
  m.position.set(cx+x,y,z);m.castShadow=m.receiveShadow=true;scene.add(m)
  return m
 }
 function panel(w,h,y,z,draw){
  const c=document.createElement('canvas');c.width=768;c.height=512
  draw(c.getContext('2d'))
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  const m=mesh(new T.PlaneGeometry(w,h),0,y,z,0xffffff)
  m.material.map=t;m.material.transparent=true
  return m
 }
 // Stop before the textured north apron.
 b(1,.002,-23.45,21.9,.02,2.9,0xaaa59c)
 // 140832 #151 and 100416 04:02. The stair landing carries the
 // lettering. Ground-level portal and mural share its centre line.
 b(0,5.53,-27.72,21.45,11.1,.15,0x686560)
 const shift=entry-cx
 const floor=new T.BoxGeometry(4.5,.14,run)
 const pos=floor.attributes.position
 for(let i=0;i<pos.count;i++)
  pos.setY(i,pos.getY(i)-.07+(base+.42)*(.5+pos.getZ(i)/run))
 floor.computeVertexNormals()
 mesh(floor,shift,0,lip-run/2,stone)
 for(const dir of [-1,1]){
  const x=entry+dir*2.08
  box(x,1.03,lip-run/2,.34,3.18,run,stone)
  block(x,lip-run/2,.34,run)
  // Close the return behind the curved steps where the apron falls away.
  box(entry+dir*2.34,-.505,lip-.07,.6,.31,.14,stone)
  block(entry+dir*2.34,lip-.07,.6,.14)
 }
 box(entry,1.28,-22.16,4.5,2.67,.27,0x292b2d)
 block(entry,-22.16,4.5,.27)
 box(entry,2.49,lip-.14,4.51,.34,.28,stone)
 const sign=panel(3.98,.76,3.25,lip+.02,c=>{
  c.font='bold 296px "PingFang TC",sans-serif'
  c.fillStyle='#513c26';c.textAlign='center';c.textBaseline='middle'
  for(const [i,ch] of [...'四維樓'].entries())c.fillText(ch,128+i*256,261,130)
 })
 sign.position.x=entry
 for(let i=0;i<3;i++){
  const [a,d]=radii(i),s=new T.Shape()
  s.moveTo(-a,0);s.absellipse(0,0,a,d,Math.PI,2*Math.PI,false);s.closePath()
  const step=mesh(new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false}),shift,base+.14*i,lip,0x575858)
  step.rotation.x=-Math.PI/2
  const surface=mesh(new T.ShapeGeometry(s),shift,base+.14*(i+1)+.002,lip,stone)
  surface.rotation.x=-Math.PI/2
  if(i===2){
   const edge=new T.Shape()
   edge.moveTo(-a,0)
   edge.absellipse(0,0,a,d,Math.PI,2*Math.PI,false)
   edge.absellipse(0,0,a-.09,d-.09,2*Math.PI,Math.PI,true)
   edge.closePath()
   mesh(new T.ShapeGeometry(edge),shift,base+.426,lip,0xe6bb62).rotation.x=-Math.PI/2
  }
 }
 // The upper doorway, apron and stair already come from dec18-route.
 b(0,8.65,-24.67,6.17,4.6,.42,steel)
 // 04:03. The painted panel is on the outside of the upper portal.
 const mural=panel(4.66,4.26,8.31,-20.57,c=>{
  c.fillStyle='#31736d';c.fillRect(0,0,768,512)
  c.fillStyle='#ecdfbd';c.beginPath();c.arc(309,171,182,0,Math.PI*2);c.fill()
  c.fillStyle='#d6a553'
  for(const p of ['M382 217 Q640 16 768 38 L768 117 Q621 62 382 237','M409 243 Q658 92 768 170 L768 238 Q659 146 409 261','M461 262 Q717 169 755 425 L620 510 L493 510 Q665 393 461 262','M6 141 Q122 260 191 275 Q139 242 175 108 Q195 51 130 50 Q248 -9 237 124 Q228 248 328 198 Q410 75 561 28 Q474 98 437 192 Q370 350 213 299 Q90 271 6 141']){
   const path=new Path2D(p);c.fill(path);c.strokeStyle='#f4dfaa';c.lineWidth=5;c.stroke(path)
  }
  c.fillStyle='#fff5cd'
  for(let i=0;i<6;i++)for(let j=0;j<6-i;j++){c.beginPath();c.arc(320+25*i+19*j,186-20*i+12*j,6,0,7);c.fill()}
 })
 mural.position.x=-36.275
 b(2.275,8.31,-20.68,4.69,4.3,.2,steel)
 b(2.275,6.27,-20.53,4.71,.265,.06,0xb1b6bb)
 for(let i=0;i<=15;i++)b(-.01+.306*i,6.27,-20.494,.014,.014,.014,steel)
 // 04:04–07. The upper ribbon continues to the west over the
 // frosted gallery. The two piers divide it into three window bays.
 const west=-8.15,span=-.245-west
 for(const [lo,hi] of [[6.01,7.74],[9.33,10.68]])
  b(west+span/2,(lo+hi)/2,-20.815,span,hi-lo,.24,cream)
 b(west+span/2,10.73,-22.63,span,.22,4.56,0xc59882)
 b(west+span/2,6.095,-22.55,span,.17,3.72,cream)
 b(west,8.36,-22.81,.19,4.7,4.22,cream)
 for(let i=0;i<3;i++){
  const w=span/3,x=west+i*w
  b(x,8.36,-20.775,.245,4.7,.37,0xc59882)
  for(let j=0;j<4;j++){
   const u=x+(j+.5)*w/4
   b(u,8.535,-20.983,w/4,1.59,.058,j===1?0x232927:0x415054)
   b(u-w/8,8.535,-20.917,.052,1.59,.076,0x8a8881)
  }
  for(const h of [7.76,9.32])b(x+w/2,h,-20.85,w,.054,.24,0xcac4b9)
 }
 for(const x of [-.155,4.705]){
  b(x,8.31,-20.67,.18,4.58,.25,0xc59882)
  for(let j=1;j<20;j++)b(x,6.02+j*.23,-20.542,.185,.005,.009,0x785745)
  b(x,8.31,-20.542,.005,4.58,.009,0x785745)
  b(x,8.31,-22.54,.18,4.58,3.59,cream)
 }
 b(2.275,10.57,-22.54,5.09,.24,4.48,0xc59882)
 // 04:09–11. The upper storey projects over the stair-side gallery.
 const eastStart=4.8,eastEnd=11.1,eastWidth=eastEnd-eastStart
 const mid=(eastStart+eastEnd)/2
 for(const [a,end] of [[6.01,7.74],[9.33,10.68]])b(mid,(a+end)/2,-20.815,eastWidth,end-a,.24,cream)
 b(mid,8.535,-20.96,eastWidth,1.59,.064,0x434849)
 for(let j=0;j<=8;j++)b(eastStart+j*eastWidth/8,8.535,-20.899,.052,1.59,.066,0xbcb4a2)
 for(const h of [7.76,9.32])b(mid,h,-20.85,eastWidth,.054,.24,0xcac4b9)
 b(mid,10.73,-22.63,eastWidth,.22,4.56,0xc59882)
 b(eastEnd,8.36,-22.81,.19,4.7,4.22,cream)
 b(4.705,5.91,-21.94,.22,.26,2.48,0xc59882) // Portal column already in dec18-route.
 // The full-height supports are built after the corridor cut.
 for(const x of [7.79,11.83]){
  b(x,5.91,-21.94,.22,.26,2.48,0xc59882)
 }
 b(4.56,8.42,-20.51,.057,4.03,.057,0xb1b6bb)
 // 100416 04:01. The older floating plaque crossed the 2F doorway.
 for(const [x,w] of [[-6.85,7.1],[7.2,7.8]]){
  b(x,5.5,-25.12,w,11,.24,cream)
  for(const y of [1.8,5.6,9.2]){
   b(x,y,-24.96,w-.45,1.21,.1,0x50585b)
   for(let j=0;j<7;j++)b(x+(j-3)*.95,y,-24.87,.073,1.21,.07,cream)
  }
 }
 // The single eastbound exterior stair is shared with dec18-route.
 b(-1,11.15,-24.45,19.5,1.02,1.26,0xc4987c)
 // Close the ends under the sloping roof.
 for(let i=0;i<32;i++){
  const rise=(i+.5)*.065
  b(-1,11.22+rise/2,-24.44-i*.2,19.31,rise+.4,.2,0xb6bb90)
 }
 const slope=.32
 mesh(new T.BoxGeometry(19.4,.18,6.8),-1,12.47,-27.6,0xb6bb90).rotation.x=slope
 // 140832 #151. Exposed strips separate the three southern groups.
 for(let i=0;i<9;i++){
  const group=Math.floor(i/3)
  mesh(new T.BoxGeometry(1.92,.09,2.85),-1+(group-1)*6.4+(i%3-1)*1.96,13.02,-28.79,0x4f5672).rotation.x=slope
 }
}
