import * as T from 'three'
import {createGame} from './game.js'
import {createUpperFloors} from './upper-floor.js'
import {createRoom,joinRoom,syncRoom,leaveRoom} from './multiplayer.js'
const scene=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.06,600),r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
function resize(){r.setPixelRatio(Math.min(1.6,devicePixelRatio));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=resize;resize()
import {daylight,surfaces} from './finishes.js'
daylight(scene,r)
const finish=surfaces()
const batches=new Map(),walls=[],cube=new T.BoxGeometry()
function box(x,y,z,w,h,d,color,g=cube){
 if(g===cube)g=finish.kind(color,w,h,d,cube)
 if(!batches.has(g))batches.set(g,[])
 batches.get(g).push([new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),new T.Color(color)])
}
function block(x,z,w,d){walls.push([x,z,w/2+.34,d/2+.34])}
function label(text,x,y,z,width){
 const c=document.createElement('canvas');c.width=1024;c.height=128
 const a=c.getContext('2d');a.fillStyle='#254741';a.fillRect(0,0,1024,128);a.fillStyle='#fff5cd';a.font='bold 83px sans-serif';a.textAlign='center';a.fillText(text,512,94,985)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(width,width/8),new T.MeshBasicMaterial({map:t}));m.position.set(x,y,z);scene.add(m)
}
// Roof bounds picked on the 850 × 700 north-up Esri reference, approximate metres.
import campus from '../data/campus.json'
import buildings from '../data/buildings/roofs.json'
const {metersPerPixel:scale,originPixel:[originX,originZ]}=campus
const X=u=>(u-originX)*scale,Z=v=>(v-originZ)*scale
const stone=0xb3aa99,light=0xd8d2c2,metal=0x777363
const roofs=buildings.map(({name,boundsPx,floors})=>[name,...boundsPx,floors])
const cream=0xe7d9bb,white=0xf6f0df,red=0xa85943,glass=0x456674,solar=0x273746
for(const [name,l,t,b,e,n] of roofs){
 const x=X((l+b)/2),z=Z((t+e)/2),w=(b-l)*scale,d=(e-t)*scale,H=n*3.7
 const south=name.startsWith('忠孝樓')
 block(x,z,w,d);box(x,H/2,z,w,H,d,south?stone:cream)
 for(let k=0;k<n;k++){
 const y=k*3.7
 box(x,y+3.55,z,w+.9,.32,d+.9,white)
 for(const side of [-1,1])for(const vertical of [true,false]){
 const len=vertical?d:w,N=Math.round(len/4),step=len/N
 function face(u,v,f,a,h,c,col){const off=side*((vertical?w:d)/2+f);box(x+(vertical?off:u),y+v,z+(vertical?u:off),vertical?c:a,h,vertical?a:c,col)}
 const west=name==='雁翔樓',hall=name==='四維樓',north=name==='信義樓'
 const library=name==='教資館',lab=name==='科實樓',dye=name==='印染大樓'
 const rear=name==='教資中心'
 const street=vertical?(side<0?west:!south&&!west&&!hall&&!rear):side<0&&(hall||rear)
 if(street){
 const tile=west?0xd5d3c9:hall?0xceb5a1:rear?0xaaa9a3:lab?0x939ca4:0xc8c9bf
 const frame=lab?0x56616e:hall?0x513b40:0xdad8ca
 face(0,1.85,.03,len,3.69,.06,hall?0xf2eee3:tile)
 face(0,3.49,.29,len,.38,.68,hall?white:tile)
 const count=Math.round(len/(hall?6:4.25)),bay=len/count
 function arch(u){
 const shape=new T.Shape(),b=bay/2-.19
 shape.moveTo(-b,0);shape.quadraticCurveTo(0,1.25,b,0);shape.lineTo(b,.67);shape.lineTo(-b,.67)
 const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.23,bevelEnabled:false}),new T.MeshStandardMaterial({color:tile}))
 mesh.position.set(vertical?x-w/2-1.03:x+u,y+2.78,vertical?z+u:z-d/2-.38)
 if(vertical)mesh.rotation.y=Math.PI/2
 mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
 for(let j=0;j<count;j++){
 const u=(j+.5)*bay-len/2
 const post=u-bay/2+.15
 face(post,1.85,west?.52:.31,.31,3.7,west?1.1:.67,tile)
 if(rear&&Math.abs(u)<bay*.6){
 for(let i=1;i<=3;i++)face(u,i,.14,bay,.065,.19,tile)
 continue
 }
 if(library&&k===2){
 face(u,1.83,.32,bay-.18,3.2,.62,0xacaea4)
 const ring=new T.Mesh(new T.RingGeometry(1.04,1.15,48),new T.MeshStandardMaterial({color:0xe1e0d6}))
 ring.rotation.y=Math.PI/2;ring.position.set(x+w/2+.65,y+1.85,z+u);scene.add(ring)
 const pane=new T.Mesh(new T.CircleGeometry(1.05,48),new T.MeshStandardMaterial({color:0x394044}))
 pane.rotation.copy(ring.rotation);pane.position.copy(ring.position);scene.add(pane)
 continue
 }
 const ww=bay*(rear?.65:hall?.94:.84),height=hall&&k===2?1.05:west&&k>=3?1.23:1.9
 face(u,2,.1,ww,height,.08,j%3===1?0x637480:0x445463)
 for(let i=0;i<=4;i++)face(u+ww*(i/4-.5),2,.17,.058,height,.07,frame)
 face(u,2+height*.24,.18,ww,.067,.08,frame)
 if(west){
 face(u,.52,.55,bay,1.04,1.12,tile)
 if(k===3||k===2&&u<0)arch(u)
 if(k===1||k===2&&u>0)for(let i=1;i<4;i++)face(post+i*bay/4,1.89,.54,.12,3.12,1.15,tile)
 }
 if(hall&&k===1){
 face(u,.06,1,bay,.34,2.2,white)
 face(post,1.85,1.9,.35,3.7,.42,tile)
 face(u,.72,1.96,bay-.3,.85,.05,0xbac5c5)
 for(const v of [.26,1.12,1.31])face(u,v,2,bay,.065,.095,frame)
 for(let i=0;i<5;i++)face(post+i*bay/5,.76,2,.06,1.12,.09,frame)
 face(u,3.15,1.74,bay,.069,.069,0x993b32)
 }
 if(rear&&k===0&&Math.abs(u)>bay*1.6)arch(u)
 if(lab)for(let i=1;i<=2;i++)face(post+i*bay/3,1.85,.46,.135,3.7,.56,frame)
 if(rear||west&&k>=3||hall&&k===2||lab&&j%3===1){
 const ac=u+ww*.27
 face(ac,1.18,.65,.92,.7,.66,white)
 for(let i=0;i<7;i++)face(ac, .96+i*.073,1,.54,.044,.035,0x747879)
 }
 }
 if(rear&&k===1){
 const path=new T.CurvePath()
 const corners=[[-1.1,2.95],[1.1,2.95],[0,.93],[-1.1,2.95]].map(([u,v])=>new T.Vector3(x+u,y+v,z-d/2-.39))
 for(let i=1;i<4;i++)path.add(new T.LineCurve3(corners[i-1],corners[i]))
 const trim=new T.MeshStandardMaterial({color:0xe2e6ee})
 scene.add(new T.Mesh(new T.TubeGeometry(path,60,.068,8,true),trim))
 const circle=new T.Mesh(new T.TorusGeometry(.3,.053,8,24),trim)
 circle.position.set(x,y+2.46,z-d/2-.39);scene.add(circle)
 }
 if(rear)for(const s of [-1,1])for(let i=0;i<11;i++)face(s*(2.24+i*.16),1.85,.67,.069,3.7,.28,0x696e96)
 if(dye)for(let i=0;i<8;i++)face(0,.1+i*.11,.09,len,.012,.09,0x929489)
 continue
 }
 if(south&&side===1&&!vertical){
 face(0,1.98,.06,len,1.45,.14,0x586262)
 face(0,.55,.42,len,1.1,.95,stone)
 face(0,3.52,.68,len,.33,1.65,light)
 for(let i=0;i<len;i+=.94)face(i-len/2,2,.17,.065,1.6,.1,light)
 for(let i=2;i<len;i+=6){
 face(i-len/2,1.28,.95,.91,.61,.53,white)
 for(let j=0;j<6;j++)face(i-len/2,1.09+.075*j,1.23,.6,.035,.04,0x777777)
 }
 continue
 }
 // Faces towards the track. Local u runs east or south.
 const east=name==='仁愛樓'
 if(vertical?(west&&side===1||east&&side===-1):side===(south||lab?-1:1)&&(south||lab||hall||library||north)){
 const wall=south||lab?0xb8b4aa:west?0xe1d7bb:north?0xd3ccb5:0xdad7c9
 const depth=west?1.32:east?1.12:1.7
 const bays=Math.round(len/(west?4.3:north?5.6:4.9)),span=len/bays
 face(0,1.85,.035,len,3.69,.07,wall)
 face(0,3.52,depth/2,len,.32,depth+.25,wall)
 for(let j=0;j<bays;j++){
 const u=(j+.5)*span-len/2
 // Two projecting stair fronts from satellite view and May 2023 field photo.
 if(north&&(j===3||j===10)){
 if(!k)block(x+u,z+d/2+depth+.35,4,.42)
 const panel=new T.Shape()
 panel.moveTo(-2,0);panel.lineTo(2,0);panel.lineTo(2,3.7);panel.lineTo(-2,3.7);panel.closePath()
 if(k){
 const hole=new T.Path();hole.absarc(0,1.9,.42,0,2*Math.PI,true);panel.holes.push(hole)
 for(let b=-3;b<=3;b++)face(u+b*.1,1.9,depth+.14,.022,.86,.025,0x666357)
 }
 const mesh=new T.Mesh(new T.ExtrudeGeometry(panel,{depth:.32,bevelEnabled:false}),new T.MeshStandardMaterial({color:0xe1d8c6}))
 mesh.position.set(x+u,y,z+d/2+depth+.2);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 face(u,1.85,.18,4.1,3.68,.11,0x373832)
 face(u+2.95,1.85,.14,1.92,3.64,.1,0x263b39)
 for(let a=0;a<11;a++)face(u+2.95,.15+a*.17,1.58-a*.13,1.82,.17,.16,0x7b837e)
 for(let a=0;a<3;a++)face(u+2.96,.78+a*.16,1.85,1.92,.04,.04,0xbcbdb5)
 if(k===3){
 face(u+3,5.05,-.88,4.6,3.1,3.9,wall)
 face(u+3,6.63,-.88,5,.23,4.15,white)
 face(u,3.7,1.05,4.2,.26,2.55,wall)
 }
 continue
 }
 if(north){
 if(!k)block(x+u-span/2+.16,z+d/2+depth-.09,.34,.51)
 face(u,1.66,.14,span-.1,3.25,.09,0x776f60)
 for(const sign of [-1,1]){
 face(u+sign*(span/2-.63),1.48,.25,.91,2.82,.08,0x654c39)
 face(u+sign*(span/2-.63),2.33,.31,.71,.58,.055,0xb2aa96)
 }
 face(u,1.98,.28,span-2.3,1.83,.09,0x988d79)
 for(let a=0;a<14;a++)face(u+(a-6.5)*.21,1.87,.35,.09,1.46,.05,0xc9bfa9)
 face(u,2.58,.36,span-2.3,.08,.06,white)
 face(u-span/2+.16,1.85,depth-.09,.34,3.7,.51,wall)
 if(k){
 face(u,.37,depth,span,.74,.2,wall)
 for(let a=0;a<3;a++)face(u,.78+a*.16,depth,span,.039,.05,0x77786d)
 for(let a=0;a<6;a++)face(u+(a-2.5)*span/6,.93,depth,.038,.37,.05,0x77786d)
 }
 if(k===3)for(const q of [-1,1]){
 face(u+q*span/4,3.71,depth,span/2,.8,.23,wall)
 face(u+q*span/4,3.72,depth+.12,span/2-.4,.51,.05,0xaaa18d)
 face(u+q*span/4,3.72,depth+.16,span/2-.53,.4,.055,wall)
 }
 continue
 }
 if(east){
 face(u,1.65,.12,span,3.24,.1,0xbdb6a7)
 face(u,2.54,.31,span-1.35,.065,.074,white)
 face(u,1.27,.32,span-1.3,.092,.19,light)
 face(u-span*.39,2.17,.37,.64,.73,.055,0x475955)
 face(u-span*.39+.3,1.36,.37,.045,.2,.06,0xd5cdc0)
 if(k)for(let i=0;i<5;i++)face(u+(i-2)*span/5,1.13,depth,.043,.37,.06,metal)
 face(u,2.05,.2,span-1.42,1.53,.09,0x495954)
 for(let i=0;i<5;i++)face(u+(i-2)*.79,2.05,.27,.067,1.53,.08,white)
 face(u-span*.39,1.61,.28,.91,2.95,.13,0x6f5844)
 face(u-span/2+.16,1.85,depth,.35,3.7,.39,wall)
 if(k){
 face(u,.49,depth,span,.97,.2,wall)
 for(let h=0;h<3;h++)face(u,1+h*.13,depth,span,.04,.05,metal)
 }
 // Maps, May 2023: light tiled fascia, two screened floors above open corridor.
 face(u,3.5,depth+.13,span,.39,.16,0xbab6af)
 face(u,3.28,depth+.14,span,.065,.17,0x706c69)
 if(k){
 face(u,.96,depth+.12,span,.095,.13,white)
 for(let i=0;i<8;i++)face(u+(i-3.5)*span/8,.48,depth+.105,.015,.89,.018,0xb0aba4)
 }
 if(k>=2){
 for(const dx of [-.5,0])face(u+dx*span,2.54,depth+.36,.083,1.81,.12,white)
 for(let h=0;h<16;h++)face(u,1.74+h*.107,depth+.22,span-.03,.078,.27,0xeeeae4)
 face(u,1.69,depth+.22,span,.065,.35,white)
 }
 if(k===3){
 face(u,4.08,depth,span,.8,.31,0xc7c3ba)
 face(u,4.5,depth,span,.09,.45,metal)
 face(u-span/2,4.09,depth+.16,.026,.78,.023,0x84817d)
 }
 continue
 }
 const tower=west&&(j===0||j===bays-1||j===Math.floor(bays/2))
 const closed=west&&k===2||tower
 const off=closed?depth:.13
 face(u,1.85,off,span-.1,3.3,.12,closed?wall:0x736f62)
 const ww=tower?1.7:span-.55,wh=tower?3.22:closed?1.34:1.85
 face(u,1.95,off+.09,ww,wh,.07,closed?0x627583:0x34464a)
 const bars=tower?2:closed?6:4
 for(let b=0;b<=bars;b++)face(u+ww*(b/bars-.5),1.95,off+.14,.065,wh,.06,white)
 face(u,2.32,off+.15,ww,.065,.06,white)
 face(u-span/2+.16,1.85,depth-.09,.34,3.7,.51,wall)
 if(!closed&&k){
 const solid=west||north||library
 if(solid)face(u,.46,depth,span,.92,.19,wall)
 for(let h=solid?3:0;h<=4;h++)face(u,.14+h*.255,depth,span,.052,.08,0xa4a69e)
 for(let b=0;b<4;b++)face(u+span*(b/4-.5),.61,depth,.049,1.16,.055,0x888c85)
 }
 if(!k&&west){
 face(u,1.55,depth,span-.3,2.93,.09,0x675f51)
 for(let h=0;h<13;h++)face(u,.17+h*.23,depth+.07,span,.078,.12,wall)
 for(let i=0;i<17;i++)face(u+span*(i/17-.5),1.55,depth+.07,.068,2.91,.12,wall)
 }
 }
 if(!k)block(x+(vertical?side*depth/2:0),z+(vertical?0:side*depth/2),vertical?depth+.4:len,vertical?len:depth+.4)
 continue
 }
 face(0,.55,.03,len,.95,.09,red)
 for(let j=0;j<N;j++){
 let u=(j+.5)*step-len/2
 face(u,2.05,.06,step-.48,1.97,.12,glass)
 face(u,2.05,.14,.08,2,.07,white)
 face(u,2.58,.14,step-.4,.065,.07,white)
 face(u-step/2,1.8,.18,.31,3.6,.38,cream)
 face(u,1.05,.18,step-.35,.15,.4,white)
 }
 }}
 // Roof outlines use the same pixel grid as the footprint table.
 const frontWing=l===235||l===463
 const deck=l===242?0xc4ccb4:l===234?0x97a29a:frontWing?0xa5a39c:0xbcbab1
 function slab(a,c,f,g,v,h,col){
  box(X((a+f)/2),H+v,Z((c+g)/2),(f-a)*scale,h,(g-c)*scale,col)
 }
 function rim(a,c,f,g,h){
  const cx=X((a+f)/2),cz=Z((c+g)/2),sx=(f-a)*scale,sz=(g-c)*scale
  for(const sign of [-1,1])for(const cap of [false,true]){
   const thick=cap?.31:.19,v=H+.24+(cap?h:h/2),height=cap?.085:h,col=cap?0xe5dfce:0xc6c1af
   box(cx+sign*sx/2,v,cz,thick,height,sz+thick,col)
   box(cx,v,cz+sign*sz/2,sx,height,thick,col)
  }
 }
 slab(l-1,t-1,b+1,e+1,.1,.3,deck)
 rim(l,t,b,e,frontWing?.52:l===365?.43:.73)
 // Roof access volumes are schematic. Heights are not survey measurements.
 function head(a,c,f,g,h){
  slab(a,c,f,g,.25+h/2,h,0xd0ccbb)
  slab(a-.7,c-.7,f+.7,g+.7,h+.18,.15,0x918e84)
  slab(a-1,c-1,f+1,g+1,h+.34,.18,white)
  const u=X((a+f)/2),v=Z(g)+.04
  box(u,H+1.31,v,1.18,2.12,.09,0x626b69)
  for(let j=0;j<5;j++)box(u,H+1.68+j*.08,v+.06,.91,.044,.08,0x9ea49b)
 }
 if(l===387)head(453,66,466,82,2.1)
 if(l===235)head(239,310,263,336,2.65)
 if(l===234)head(239,155,260,170,2.55)
 if(l===242){
  slab(341,66,364,149,.32,.13,0x67998b)
  slab(344,80,354,91,.64,.55,0xd3d8c4)
  slab(344,98,354,108,.64,.55,0xd3d8c4)
 }
 if(l===234)slab(236,290,282,302,.37,.22,0x78988a)
 if(l===365){
  head(388,96,399,122,2.55)
  head(526,97,536,127,2.35)
  slab(366,101,385,137,.42,.35,0x989b95)
 }
 if(l===560)head(565,130,598,148,2.65)
 if(l===562){
  head(567,155,588,173,2.6)
  head(566,274,593,292,2.75)
  slab(561,294,600,302,.03,.42,light)
  // Infill visible immediately behind the bright roof seam.
  for(let k=1;k<=3;k++){
   slab(562,294,600,301,k*3.7-H,.23,light)
   for(const a of [562,599])for(const v of [.95,1.17])slab(a,294,a+.24,301,k*3.7-H+v,.06,metal)
  }
 }
 if(l===547){
  head(552,316,576,341,2.85)
  slab(548,302,599,313,.45,.4,0xe5e3d4)
  slab(582,321,598,345,.34,.18,0x81897e)
  // Southeastern projecting end, distinguish the pale south apron from dark strips.
  slab(601,351,644,363,-H/2,H,0xbab9ac)
  slab(600,351,645,364,.1,.3,0x879576)
  rim(601,351,644,363,.52)
  block(X(622.5),Z(357),43*scale,12*scale)
  slab(601,302,619,351,.31,.09,0x809567)
  for(let j=0;j<4;j++){
   slab(601,362.9,644,363.3,2+3.7*j-H,1.67,glass)
   slab(601,363,644,364,3.4+3.7*j-H,.23,light)
   for(let u=601;u<644;u+=4)slab(u,363,u+.34,363.7,2+3.7*j-H,1.85,white)
  }
  // Narrow return along Zhongyi Road, offset from the main laboratory.
  slab(601,281,641,301,-H/2,H,0xb5b6ae)
  slab(600,280,642,301,.1,.3,deck)
  rim(601,281,641,301,.62)
  block(X(621),Z(291),40*scale,20*scale)
  for(let k=0;k<4;k++){
   box(X(641),k*3.7+2,Z(291),.14,1.85,6.4,glass)
   for(let j=0;j<8;j++)box(X(641)+.1,k*3.7+2,Z(291)+(j-3.5)*.9,.21,2,.09,white)
   box(X(641),k*3.7+3.48,Z(291),.85,.25,7.5,light)
  }
 }
 const arrays={
  387:[[421,65,449,82,2,1],[488,65,536,84,3,1]],
  235:[[270,314,388,336,3,1]],463:[[469,320,526,338,1,2]],
  234:[[237,176,279,286,1,5]],242:[[246,76,337,124,4,3]],
  365:[[414,99,525,130,2,2]],560:[[564,83,619,126,4,1]],
  562:[[568,184,594,264,2,6]],601:[[603,157,643,197,1,1]],
  547:[[604,284,635,299,2,1],[619,306,636,360,1,2]]
 }
 for(const [a,c,f,g,nx,nz] of arrays[l]||[]){
  const lift=frontWing?1.55:l===234?.98:.5
  for(let i=0;i<nx;i++){
   const mid=X(a+(i+.5)*(f-a)/nx)
   for(const sign of [-1,1]){
    const u=mid+sign*(f-a)*scale/nx*.38
    box(u,H+lift+.02,Z((g+c)/2),.13,.16,(g-c)*scale-.55,metal)
    for(let j=0;j<=nz;j++)box(u,H+.125+lift/2,Z(c+(g-c)*j/nz)-.42*(2*j/nz-1),.12,lift-.25,.12,metal)
   }
  }
  const sx=(f-a)*scale/nx,sz=(g-c)*scale/nz
  const cols=Math.ceil(sx/1.7),rows=Math.ceil(sz/2.2)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
   for(let m=0;m<cols;m++)for(let q=0;q<rows;q++)
    box(X(a)+(i+(m+.5)/cols)*sx,H+lift+.19,Z(c)+(j+(q+.5)/rows)*sz,(sx-.48)/cols-.035,.23,(sz-.48)/rows-.035,solar)
 }


}
// Visible secondary roofs, no assumption of occupied rooms underneath.
const covers=[
 [288,151,351,161,3.45], [618,128,642,153,3.2],
 [361,86,388,95,10.9], [539,88,561,99,10.9],
 [603,199,616,268,3.32], [557,298,597,315,15.85]
]
for(const [a,c,f,g,h] of covers){
 const w=(f-a)*scale,d=(g-c)*scale,u=X((a+f)/2),v=Z((c+g)/2)
 box(u,h,v,w,.23,d,h>10?0xd8d5c9:0xb8baa8)
 for(const side of [-1,1]){
  box(u,h-.16,v+side*d/2,w,.19,.13,metal)
  if(h>10)continue
  const count=Math.ceil(Math.max(w,d)/5)
  for(let i=0;i<=count;i++){
   const x=u+(w>d?i/count-.5:side*.43)*w,z=v+(w>d?side*.43:i/count-.5)*d
   box(x,h/2,z,.22,h,.22,stone);block(x,z,.22,.22)
  }
 }
}
// West inclined gallery in the 00:16 shot. Exterior only.
function slopingRun(x0,x1,y0,y1,z,h,d,color){
 box(0,0,0,1,1,1,color)
 const matrix=batches.get(cube).at(-1)[0]
 matrix.makeRotationZ(Math.atan2(y1-y0,x1-x0)).scale(new T.Vector3(Math.hypot(x1-x0,y1-y0),h,d)).setPosition((x0+x1)/2,(y0+y1)/2,z)
}
const rampStart=X(364),rampEnd=X(440)
slopingRun(rampStart,rampEnd,2.76,3.55,-26.25,.24,2.32,light)
for(const dy of [.18,.47,.77,1.05])slopingRun(rampStart,rampEnd,2.76+dy,3.55+dy,-25.12,.052,.07,metal)
for(let j=0;j<=16;j++){
 const u=rampStart+(rampEnd-rampStart)*j/16,v=2.76+.79*j/16
 box(u,v+.55,-25.12,.058,1.09,.065,metal)
 if(j%4===0){box(u,v/2,-25.36,.25,v,.25,light);block(u,-25.36,.25,.25)}
}
// Return gallery at the north-east corner. Deck levels estimated from adjacent floors.
function gallery(x,z,w,d,levels){
 for(let i=1;i<=levels;i++){
  const y=3.7*i-.15
  box(x,y,z,w,.3,d,light)
  if(i===levels)continue
  for(let sign of [-1,1]){
   box(x,y+.57,z+sign*d/2,w,.85,.15,cream)
   box(x,y+1.15,z+sign*d/2,w,.055,.065,metal)
  }
 }
 for(let a of [-1,1])for(let c of [-1,1]){
  const u=x+a*(w/2-.16),v=z+c*(d/2-.16)
  box(u,levels*1.85,v,.31,levels*3.7,.31,light);block(u,v,.31,.31)
 }
}

gallery(X(580),Z(297.5),37*scale,7*scale,4)
// Central connection on the accessibility plan. End roofs do not establish through access.
gallery(X(465),Z(92),5.9,1.53,4)
box(X(465),14.96,Z(92),6.35,.31,2.38,stone)
// Separate low roof on the south-east street edge. Open frame, use unconfirmed.
for(const x of [70.4,75.5]){
 box(x,3.15,55.25,4.8,.18,9.7,0xb1b3ab)
 for(let j=0;j<5;j++)box(x,3.27,51.4+j*1.91,4.5,.085,1.75,0x949895)
 for(const a of [-1,1])for(const b of [-1,1]){
  box(x+a*2,1.55,55.25+b*4.55,.17,3.1,.17,metal);block(x+a*2,55.25+b*4.55,.17,.17)
 }
}
const gate=X(435)
function front(u,y,z,w,h,d,c){box(gate+u,y,z,w,h,d,c)}
function lettering(s,u,y,z,w,h,color){
 const c=document.createElement('canvas');c.width=1024;c.height=256
 if(s.length===1)c.width=256;const a=c.getContext('2d');a.fillStyle=color;a.textAlign='center'
 if(/^[A-Za-z ]+$/.test(s)){
  a.font='bold 155px sans-serif';a.fillText(s,c.width/2,195,c.width-24)
 }else{
  a.font='bold 216px "Kaiti TC",serif'
  Array.from(s).forEach((ch,i)=>a.fillText(ch,(i+.5)*c.width/s.length,206))
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true}))
 m.position.set(gate+u,y,z);scene.add(m)
}
// The street-corner photograph shows an inverted triangular mark; the fine
// inner detail is represented schematically rather than traced from the photo.
function cornerBadge(u,y,z){
 const c=document.createElement('canvas');c.width=c.height=256
 const a=c.getContext('2d');a.strokeStyle='#655140';a.lineJoin='round'
 a.lineWidth=10;a.beginPath();a.moveTo(26,28);a.lineTo(230,28);a.lineTo(128,218);a.closePath();a.stroke()
 a.lineWidth=5;a.beginPath();a.moveTo(66,64);a.lineTo(190,64);a.lineTo(128,176);a.closePath();a.stroke()
 a.lineWidth=3;a.beginPath();a.moveTo(70,95);a.lineTo(186,95);a.moveTo(84,120);a.lineTo(172,120);a.stroke()
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(1.47,1.42),new T.MeshBasicMaterial({map:t,transparent:true}))
 m.position.set(gate+u,y,z);scene.add(m)
}
// School banner baner1.jpg: the sign faces south, next to the east return.
const cornerX=X(644),cornerZ=Z(363),graphite=0x525b66,pebble=0xd8cbb3
function corner(u,y,v,w,h,d,c){box(cornerX+u,y,cornerZ+v,w,h,d,c)}
corner(-7.9,7.68,.47,16.1,15.36,.76,0xc9cac4)
for(const center of [-13.1,-3.1]){
 for(let k=0;k<4;k++){
  const y=3.7*k+2
  corner(center,y,.9,5.14,2.08,.14,0x4d5b60)
  for(let j=-3;j<=3;j++)corner(center+j*.78,y,1.01,.048,2.08,.1,0xbebbb0)
  for(let j=0;j<3;j++)corner(center,y-.93+j*.16,1.12,5.1,.035,.08,graphite)
  corner(center,y+.57,1.04,5.1,.065,.1,light)
  // Window sills repeat on every visible level, while the glazing stays recessed and dark.
  corner(center,y-1.15,1.15,5.14,.11,.16,0xd3d3ca)
  corner(center,y+1.14,1.14,5.14,.09,.16,0xbabcb5)
 }
 for(let j=-2;j<=2;j++)corner(center+j*1.28,7.42,1.08,.15,14.84,.52,0xc6c8c1)
}
for(const u of [-15.72,-10.3,-6,-.38])corner(u,7.72,1.04,.53,15.44,.85,0xd0d0c9)
corner(-8.15,7.6,1.01,3.78,15.2,.41,pebble)
for(const u of [-10.01,-6.29])corner(u,7.61,1.24,.10,15.22,.08,graphite)
corner(-8,15.21,1.03,16.55,.59,1,0xb5b5ae)
for(let i=0;i<4;i++){
 const u=cornerX-8.15-gate,y=11.1-i*1.85
 lettering('家齊高中'[i],u+.045,y-.05,cornerZ+1.25,1.42,1.42,'#3f332b')
 lettering('家齊高中'[i],u,y,cornerZ+1.27,1.42,1.42,'#826b4d')
}
cornerBadge(cornerX-8.15-gate,13.52,cornerZ+1.27)
lettering('CHIA CHI',cornerX-8.15-gate,12.66,cornerZ+1.28,1.87,.38,'#655140')
// A small rooftop frame is visible in the street-corner photo; placement is approximate.
for(const u of [-12,-9,-6])corner(u,15.85,-1.25,.10,1.05,.10,graphite)
corner(-9,16.35,-1.25,6.2,.11,.12,graphite)
for(const u of [-11,-9,-7])corner(u,16.31,-1.22,1.78,.12,1.05,solar)
block(cornerX-8,cornerZ+.72,16,1.5)
for(let k=0;k<4;k++){
 const v=2+3.7*k
 corner(.19,v,-1.98,.28,2.08,4.46,0x64737a)
 corner(.28,v+.51,-1.98,.25,.064,4.52,light)
 corner(.17,v+1.49,-1.98,.36,.74,4.54,pebble)
 for(let i=0;i<3;i++)corner(.46,v-.91+i*.15,-1.98,.065,.042,4.45,graphite)
}
for(let i=0;i<=5;i++)corner(.44,7.56,.29-i*.905,.72,15.12,.17,0x777d80)
corner(.26,15.14,-1.8,1,.58,5.72,0xa7a59e)
for(let i=0;i<4;i++){
 corner(-8.15,11.1-i*1.85,1.223,3.62,.022,.016,0xb4a287)
}
for(const u of [-25,-22]){
 corner(u,8.77,-4.85,.48,17.54,.51,stone)
 corner(u,16.15,-8.3,.44,.46,7.4,stone)
}
for(let j=0;j<30;j++)corner(-23.5,6+j*.36,-4.57,2.66,.13,.37,light)
corner(-23.5,17.03,-4.87,3.45,.44,.52,stone)
for(let k=0;k<4;k++){
 const y=3.7*k
 corner(-30.4,y+3.36,-4.09,10.2,.47,1.42,stone)
 corner(-30.4,y+.54,-4.24,10.15,1.05,.49,0xb5ab98)
 for(const u of [-28,-32.5]){
  corner(u,y+1.3,-3.82,1.08,.73,.55,white)
  for(let j=0;j<5;j++)corner(u,y+1.05+j*.12,-3.52,.81,.045,.06,metal)
 }
 corner(-30.4,y+2,-4.28,10.1,1.65,.35,glass)
 for(let j=0;j<12;j++)corner(-35+j*.84,y+2,-4.05,.064,1.7,.12,metal)
}
// Stepped west portico and recessed connector
front(-9,9.4,41,18,3.6,20,stone)
front(-6,14.8,40,12,7.2,17,stone)
front(-3,19,42,6,7,8,light)
for(let j=0;j<7;j++)front(-3,22.5+j*.12,42,5.8,.08,7.8,metal)
for(const u of [-12,-6,-1.25,10]){
 front(u,4,50,.65,8,1,light);block(gate+u,50,.65,1)
}
for(const y of [3.45,7.45])front(-6,y,40,12,.4,19,light)
front(-9,8.9,51.05,18,2.6,.15,0x454e56)
for(let j=0;j<7;j++)front(-.3-j*2.88,8.9,51.2,.48,2.6,.38,stone)
for(const y of [7.65,8.48,9.31,10.1,11.62])front(-9,y,51.42,18.3,.18,1,light)
front(-9,10.87,51.3,18,1.38,.5,light)
lettering('家齊高中',-7.6,10.86,51.63,8.3,1.31,'#342064')
for(let j=0;j<17;j++)front(-10.1+j*.59,11.96,50.86,.18,.19,2.67,0xb49c75)
for(const y of [7.65,8.48,9.31,10.1])front(-9,y,51.84,18.35,.13,.42,0x737774)
for(const y of [8.29,9.12,9.91])front(-9,y,51.58,17.8,.028,.035,0x859396)
for(const u of [-17.8,-12,-6,-.21])front(u,8.91,51.54,.21,2.56,.62,light)
for(let j=0;j<2;j++){
 front(-8.5+j*2.22,12.63,49.8,1.28,.78,.68,white)
 for(let n=0;n<6;n++)front(-8.5+j*2.22,12.38+n*.09,50.16,1.06,.037,.05,metal)
}
for(let j=0;j<2;j++){
 front(-6,13+j*3.7,48.55,11.6,2.6,.15,0x555451)
 front(-6,12+j*3.7,49,12,.95,1,stone)
}
for(const y of [3.4,7.1,10.8,14.5]){
 front(5,y,40,10,.35,17,0x888789)
 for(let i=0;i<5;i++)front(5,y+.2+i*.19,48.6,10,.042,.08,0xaaaebe)
}
const violet=0x382677
for(let i=0;i<=12;i++){
 const u=i*.82
 front(u,9.1,49,.095,11.55,.44,violet)
 for(let j=1;j<=5&&i<12;j++)front(u+.136*j,9.1,48.94,.016,11.55,.054,0x50407b)
}
for(const y of [3.4,7.1,10.8,14.5]){
 front(4.93,y,49,9.92,.14,.46,violet)
 for(let j=0;j<6;j++)front(4.93,y+.2+j*.16,49.11,9.85,.029,.065,0x504586)
}
for(const y of [3.4,7.1,10.8]){
 for(let i=0;i<4;i++){
 const u=gate+i*2.46
 slopingRun(u,u+1.23,y+1.85,y+3.7,48.68,.075,.09,0x838796)
 slopingRun(u+1.23,u+2.46,y+3.7,y+1.85,48.68,.075,.09,0x838796)
 }
}
front(10,8.8,49,.62,17.6,1.2,stone)
// 00:09 — courtyard side of the entrance. Perforated stair enclosure on the west.
front(-7.8,10.45,32.6,8.4,20.9,4.8,stone)
block(gate-7.8,32.6,8.4,4.8)
front(-7.8,19.55,32.5,8.65,3.25,5.45,light)
for(let i=0;i<5;i++){
 const y=1.81+i*3.48
 // Return of the screen visible from the track.
 front(-3.57,y,32.54,.08,3.07,4.42,0x56504a)
 for(let j=0;j<12;j++)front(-3.49,y-1.46+j*.265,32.54,.16,.117,4.48,light)
 for(let j=0;j<16;j++)front(-3.49,y,30.32+j*.296,.18,3,.125,light)
 front(-3.46,y-1.65,32.54,.22,.39,4.6,stone)
 front(-7.8,y,30.1,7.66,3.07,.16,0x56504a)
 for(let j=0;j<12;j++)front(-7.8,y-1.46+j*.265,29.96,7.77,.117,.23,light)
 for(let j=0;j<26;j++)front(-11.56+j*.30,y,29.97,.125,3,.25,light)
 front(-7.8,y-1.65,30,8.46,.39,.56,stone)
}
for(const u of [-11.79,-3.81])front(u,8.9,29.94,.48,17.8,.65,light)
// Purple steel screen and bridge floors
const steel=0x74748d
for(const y of [3.55,7.25,10.95,14.65]){
 front(3.3,y,31.2,14.1,.26,3.4,steel)
 for(let j=0;j<6;j++)front(3.3,y+j*.18,29.42,13.8,.032,.055,0xa5a5ba)
}
for(let i=0;i<=16;i++)front(-3.5+i*.85,9.1,29.35,.092,11.6,.23,steel)
for(let i=0;i<42;i++)front(3.3,3.65+i*.27,29.36,13.6,.019,.04,0x8c88a5)
for(const u of [-3.4,10]){
 front(u,7.45,29.55,.44,14.9,.56,stone);block(gate+u,29.55,.44,.56)
}
for(let j=0;j<4;j++){
 front(4.6,3.15,33+j*4.5,10.7,.24,.38,light)
 for(const u of [1,7])front(u,3.01,33+j*4.5,1.35,.06,.22,0xfff8d8)
}
// Entrance viewed from Jiankang Road in Let Your Light Shine 00:37.
front(-9,5.53,49.5,5.38,3.27,.2,0x494142)
front(-9,5.53,49.64,5.14,3.04,.1,0x292733)
front(-6,3.63,49.64,12,.69,.59,stone)
for(const y of [0,3.7]){
 front(-4.7,y+1.68,43,5.7,3.36,.23,0x98897c)
 for(const dx of [-.44,.44]){
 front(-5.4+dx,y+1.23,43.18,.86,2.46,.13,0x297a76)
 front(-5.4+dx,y+1.65,43.27,.56,.87,.05,0x41565a)
 front(-5.4+dx*.32,y+1.05,43.33,.04,.34,.045,0xd0cebc)
 }
 for(let i=0;i<14;i++)front(-2.2,y+.12+i*.235,43.36,3.44,.099,.18,0xb8aba0)
 for(let i=0;i<=14;i++)front(-3.86+i*.24,y+1.66,43.36,.099,3.31,.18,0xb8aba0)
 for(let i=0;i<13;i++)front(-3.74+i*.24,y+1.67,43.29,.15,3.16,.04,0x373434)
}
block(gate-4,43.2,7.26,.57)
for(let i=0;i<4;i++){
 const z=36.5+3.6*i
 front(-6,3.09,z,12,.36,.39,stone)
 for(const u of [-1.28,9.83]){
 front(u,1.65,z,.51,3.3,.53,light)
 front(u,.17,z,.55,.34,.58,0x68645f)
 block(gate+u,z,.55,.58)
 }
}
front(8.93,1.54,39,1.32,3.08,.34,light)
block(gate+8.93,39,1.32,.34)
for(const u of [8.66,9.2]){
 front(u,1.41,39.21,.46,1.19,.12,0xb5aaa2)
 front(u,1.41,39.29,.37,.89,.06,0xaa4840)
}
// Floor joints and geometric band seen through the open gates.
front(0,.013,42.5,22,.014,15.4,0xb7aba0)
for(let i=-13;i<=13;i++)front(.8*i,.022,42.5,.015,.004,15.38,0x847d76)
for(let i=0;i<20;i++)front(0,.022,34.9+.8*i,22,.004,.015,0x847d76)
front(0,.036,59.4,18,.024,2.18,0x8e7968)
for(let i=-9;i<9;i++){
 const z=59.4+(i%2?.43:-.43)
 front(i+.5,.054,z,1.16,.012,.17,white)
 front(i,.054,59.4,.16,.012,1,white)
 front(i+.5,.055,118.8-z,.54,.012,.44,0x524f49)
}
// East vertical brise-soleil
for(let i=0;i<21;i++)front(20+i*.86,9.2,51.4,.24,13.6,1.6,light)
for(const s of [-1,1]){
 const u=s*10
 front(u,1.3,58,1.1,2.6,1.15,0x635f55);block(gate+u,58,1.1,1.15)
 front(u,2.97,58,.34,.55,.34,white);front(u,3.3,58,.52,.15,.52,metal)
 front(s*41,.42,58,61,.84,.55,stone);block(gate+s*41,58,61,.55)
 for(let i=0;i<128;i++)front(s*(10.7+i*.47),1.33,58,.2,1.3,.32,light)
 front(s*13.9,1.57,58,6.3,2,.65,0x385956)
 front(s*13.9,2.65,58,6.7,.15,1,metal)
 for(let i=0;i<6;i++)front(s*(11.42+i),1.54,58.34,.83,1.35,.04,white)
 for(let i=0;i<40;i++){
 const h=1.8+1.15*Math.cos(i/39*Math.PI/2)**2
 front(s*(2.2+i*.18),h/2,58,.048,h,.075,metal)
 front(s*(2.2+i*.18),h,58,.19,.09,.12,metal)
 }
 for(const y of [.2,.62,1.73])front(s*5.75,y,58,7.16,.065,.12,metal)
 block(gate+s*5.75,58,7.16,.12)
 lettering(s<0?'家':'齊',s*3.4,1.3,58.11,1.43,1.25,'#f3d799')
}
box(0,-.15,0,650,.15,650,0xbfcab0)
box(0,-.06,0,162,.11,124,0xd4cbb9)
for(let i=-80;i<81;i+=3)box(i,.002,0,.018,.003,124,0xa79f92)
for(let i=-60;i<61;i+=3)box(0,.002,i,162,.003,.018,0xa79f92)
front(0,.012,56,25,.014,12,0xb97e69)
for(let i=-25;i<=25;i++)front(i*.5,.022,56,.012,.005,12,light)
for(let i=0;i<24;i++)front(0,.023,50+i*.5,25,.005,.012,light)
box(0,-.02,72,162,.04,20,0x555554)
for(let i=0;i<12;i++)front(12,.026,63+i*1.5,5,.01,.66,white)
const track=document.createElement('canvas');track.width=2048;track.height=1024
const a=track.getContext('2d')
// Define the tangent points in metres. The texture has unequal X and Z texel scales.
const fieldW=91,fieldD=42.6,fieldX=-2,fieldZ=7.2
const radius=fieldD/2,tangent=fieldW/2-radius,px=track.width/fieldW,pz=track.height/fieldD
// Six painted lanes, plus a narrow drain apron, and a south straight past both bends.
// Metres are estimates, not certified race distances.
const laneCount=6,laneWidth=1.03,outerMargin=.11,trackBand=outerMargin+laneCount*laneWidth+.38
const straightWest=-46,straightEast=41
const sx0=1024+(straightWest-fieldX)*px,sx1=1024+(straightEast-fieldX)*px
const courtCenters=[932,1302,1660]
function stadium(ctx,inset){
 const r=radius-inset
 ctx.beginPath();ctx.moveTo(-tangent,-r);ctx.lineTo(tangent,-r)
 ctx.arc(tangent,0,r,-Math.PI/2,Math.PI/2)
 ctx.lineTo(-tangent,r);ctx.arc(-tangent,0,r,Math.PI/2,3*Math.PI/2);ctx.closePath()
}
function oval(inset,col,fill=true){
 a.save();a.translate(track.width/2,track.height/2);a.scale(px,pz)
 stadium(a,inset);a.fillStyle=a.strokeStyle=col;a.lineWidth=.105
 fill?a.fill():a.stroke();a.restore()
}
function distanceToAxis(x,y){
 return Math.hypot(Math.max(0,Math.abs(x-1024)/px-tangent), (y-512)/pz)
}
oval(0,'#b56152')
oval(trackBand,'#a39965')
a.fillStyle='#b56152'
a.fillRect(sx0,1024-trackBand*pz,sx1-sx0,trackBand*pz)
let grain=137
function noise(){return (grain=grain*16807%2147483647)/2147483647}
for(let i=0;i<60000;i++){
 const x=noise()*2048,y=noise()*1024
 if(distanceToAxis(x,y)<radius-trackBand){
 a.fillStyle=i%2?'#d1bc87':'#768353';a.fillRect(x,y,4,3)
 }}
a.strokeStyle='#fbf3da';a.lineWidth=2
const ring=new T.TorusGeometry(.227,.023,8,30).rotateX(Math.PI/2)

for(const cx of courtCenters){
 const split=cx===courtCenters[2]
 for(const s of [-1,1]){
 const cy=split?512+s*43:528+s*314
 const dir=split?s:-s
 a.save();a.translate(cx,cy);a.scale(split?.8:1,dir)
 const length=split?180:314
 a.fillStyle='#599672';a.fillRect(-184,-26,368,length+26)
 a.fillStyle='#be7160';a.fillRect(-56,0,112,131)
 a.strokeRect(-170,0,340,length);a.strokeRect(-56,0,112,131)
 function arc(y,r,start,end){a.beginPath();a.arc(0,y,r,start,end);a.stroke()}
 arc(131,41,0,Math.PI*2);arc(36,150,0,Math.PI)
 for(const sign of [-1,1])a.strokeRect(sign*150,0,.5,36)
 if(!split){a.fillRect(-40,314,80,1);arc(314,41,Math.PI,Math.PI*2)}
 a.restore()
 const bx=fieldX+(cx-1024)*fieldW/2048,bz=fieldZ+(cy-512)*fieldD/1024
 const blue=0x246395
 box(bx,1.72,bz-dir*.66,.14,3.44,.14,blue)
 box(bx,3.36,bz+dir*.26,.13,.14,1.94,blue)
 block(bx,bz-dir*.66,.19,.19)
 box(bx,3.48,bz+dir*1.18,1.82,1.08,.07,0xecece3)
 for(const y of [3.06,3.51])box(bx,y,bz+dir*1.23,.61,.04,.02,red)
 for(const dx of [-.29,.29])box(bx+dx,3.285,bz+dir*1.23,.04,.47,.02,red)
 box(bx,3.05,bz+dir*1.51,1,1,1,0xd54d24,ring)
 }
 if(!split){a.fillStyle='#af5649';a.beginPath();a.arc(cx,528,40,0,Math.PI*2);a.fill();a.beginPath();a.moveTo(cx-170,528);a.lineTo(cx+170,528);a.stroke()}
}
// Small sideline markers and a weathered surface within the court.
for(let i=0;i<95000;i++){
 const x=noise()*2048,y=noise()*1024
 if(distanceToAxis(x,y)<radius-.08||(x>sx0&&x<sx1&&y>1024-trackBand*pz)){
 a.fillStyle=i%2?'#ffffff12':'#00000014';a.fillRect(x,y,2,2)
 }}
// Drain covers follow the inside edge and are not a seventh lane.
const inner=radius-trackBand+.18
a.save();a.translate(1024,512);a.scale(px,pz)
a.fillStyle='#98948c'
for(const side of [-1,1]){
 for(let u=-tangent+1;u<tangent;u+=3.1)a.fillRect(u-.29,side*inner-.13,.58,.26)
 for(let j=0;j<15;j++){
  const angle=(j+.5)*Math.PI/15-Math.PI/2
  a.save();a.translate(side*(tangent+Math.cos(angle)*inner),Math.sin(angle)*inner)
  a.rotate(side*angle);a.fillRect(-.13,-.29,.26,.58);a.restore()
 }
}
a.restore()
for(let i=0;i<=laneCount;i++){
 const offset=outerMargin+i*laneWidth
 oval(offset,'#fff2dc',false)
 a.fillStyle='#fff2dc';a.fillRect(sx0,1024-(offset+.0525)*pz,sx1-sx0,.105*pz)
}
for(const x of [sx0+1,sx1-4])a.fillRect(x,1024-(trackBand-.38)*pz,2.5,laneWidth*laneCount*pz)
const tex=new T.CanvasTexture(track);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
const field=new T.Mesh(new T.PlaneGeometry(fieldW,fieldD),new T.MeshStandardMaterial({map:tex,alphaTest:.5}))
field.rotation.x=-Math.PI/2;field.position.set(fieldX,.018,fieldZ);field.receiveShadow=true;scene.add(field)
// Landings and treads share their geometry with the walking surface.
const terraces=[]
function terrace(x,z,w,d,h,color){
 box(x,h/2,z,w,h,d,color)
 terraces.push([x,z,w/2,d/2,h])
}
function elevation(x,z){
 let h=plazaHeight(x,z)
 for(const [cx,cz,w,d,y] of terraces)if(Math.abs(x-cx)<=w&&Math.abs(z-cz)<=d)h=Math.max(h,y)
 return h
}
for(let i=0;i<6;i++){
 box(2,.15*(i+1)+.005,28.67+i*.32,23,.011,.045,0xccc8bf)
 box(2,.15*(i+1)+.005,34.69-i*.32,17,.011,.045,0xccc8bf)
 terrace(2,28.8+i*.32,23,.32,.15*(i+1),0x918c85)
 terrace(2,34.56-i*.32,17,.32,.15*(i+1),0x918c85)
}
terrace(2,31.68,23,2.24,.90,0xb2aba2)
for(let i=0;i<22;i++)box(-9+i,.905,31.68,.012,.011,3.81,0x857c72)
// Sports photos: raised side wall beside the stair. Panel spacing estimated.
box(-5.7,.58,29.16,7.6,1.16,1.08,0xa39e99)
box(-5.7,1.38,29.16,7.6,.44,1.08,0x914e37)
box(-5.7,1.62,29.16,7.68,.065,1.15,0xc3ab94)
block(-5.7,29.16,7.6,1.08)
for(let j=0;j<8;j++){
 const u=-9.025+j*.95
 box(u,.24,28.59,.81,.19,.065,0x554f4c)
 box(u,1.38,28.61,.012,.43,.022,0x70402f)
}
for(let j=0;j<6;j++){
 const h=.15*(j+1)
 for(let i=0;i<9;i++)box(-1.85+i*1.7,h+.002,28.8+j*.32,.012,.004,.27,0x706d69)
}
// The library faces south-west. Coordinates along the facade and out towards the court.
const L=Math.SQRT1_2,libraryX=43.25,libraryZ=-24.25
const plazaSurface=[]
function localPoint(u,v){return [libraryX+(u-v)*L,libraryZ+(u+v)*L]}
function localBox(u,y,v,w,h,d,color,tilt=0){
 const [x,z]=localPoint(u,v)
 const geom=finish.kind(color,w,h,d,cube)
 box(x,y,z,w,h,d,color,geom)
 const item=batches.get(geom).at(-1)
 if(color===yellow)item[1].multiplyScalar(1.65)
 const mat=item[0]
 mat.makeRotationY(-Math.PI/4).multiply(new T.Matrix4().makeRotationX(tilt))
 mat.scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
}
function localBlock(u,v,w,d){
 const [x,z]=localPoint(u,v)
 walls.push([x,z,w/2+.34,d/2+.34,true])
}
function localStep(v,w,d,h,color){
 localBox(0,h/2,v,w,h,d,color)
 plazaSurface.push([v,w/2,d/2,h])
}
function plazaHeight(x,z){
 const u=(x-libraryX+z-libraryZ)*L,v=(z-libraryZ-x+libraryX)*L
 let h=0
 for(const [c,w,d,t] of plazaSurface)if(Math.abs(u)<=w&&Math.abs(v-c)<=d)h=Math.max(h,t)
 return h
}
const yellow=0xffb515,trim18=0xdddacf,rail18=0x8f9694
// Close the original rectangular corner with a diagonal entry and recessed glazing.
localBox(0,7.4,-.25,12.6,14.8,.48,0xdad7c9)
localBlock(0,-.5,12.5,1.16)
localBox(0,2.25,.09,5.1,2.45,.19,yellow)
localBox(0,2.03,.205,3.64,1.87,.065,glass)
for(const u of [-1.8,-.9,0,.9,1.8])localBox(u,2.04,.262,.052,1.86,.06,trim18)
for(const y of [1.2,2.66,2.94])localBox(0,y,.27,3.65,.05,.06,white)
for(const s of [-1,1]){
 localBox(s*.11,1.98,.323,.038,.48,.06,metal)
 localBox(s*2.53,2.28,.24,.16,2.49,.49,yellow)
 localBox(s*3.54,2.07,.05,1.22,1.99,.11,0x594d46)
 localBox(s*3.54,2.38,.15,.98,.74,.07,glass)
 localBox(s*4.34,1.83,.17,.36,3.65,.47,cream)
}
localBox(0,3.19,.245,5.18,.49,.26,yellow)
// Transoms, wall tile trims and recessed lights above the door.
for(const s of [-1,1]){
 localBox(s*2.04,2.03,.215,.38,1.85,.085,0x4d5b60)
 for(let i=0;i<6;i++)localBox(s*2.04,1.45+i*.2,.27,.32,.025,.02,white)
 localBox(s*2.92,2.12,.17,.24,.42,.08,0x8b2923)
 localBox(s*2.92,2.12,.22,.14,.065,.02,white)
}
for(let i=-2;i<=2;i++)localBox(i*1.83,3.31,1.06,.7,.055,.13,0xfffbe3)
const sign18=document.createElement('canvas');sign18.width=1024;sign18.height=128
const letters18=sign18.getContext('2d')
letters18.fillStyle='#fffce8';letters18.font='600 82px Georgia,serif';letters18.textAlign='center'
letters18.fillText('Y O U R   L I B R A R Y',512,92,982)
const signMap=new T.CanvasTexture(sign18);signMap.colorSpace=T.SRGBColorSpace
const sign18Mesh=new T.Mesh(new T.PlaneGeometry(3.56,.43),new T.MeshBasicMaterial({map:signMap,transparent:true}))
sign18Mesh.rotation.y=-Math.PI/4
sign18Mesh.position.set(libraryX-.39*L,3.2,libraryZ+.39*L);scene.add(sign18Mesh)
for(let k=1;k<=4;k++){
 const y=k*3.7
 localBox(0,y-.15,.84,11.8,.3,2.02,cream)
 localBox(0,y-.36,1.7,11.85,.13,.22,stone)
 if(k===4)break
 localBox(0,y+1.93,.07,8,1.65,.14,glass)
 for(let j=-5;j<=5;j++)localBox(j*.79,y+1.93,.16,.06,1.68,.06,white)
 localBox(0,y+.44,1.75,10.52,.9,.19,0xdad7c9)
 for(let j=0;j<3;j++)localBox(0,y+.94+j*.14,1.76,10.5,.04,.052,rail18)
 for(let j=-6;j<=6;j++)localBox(j*.84,y+1.05,1.76,.046,.46,.06,metal)
 for(const s of [-1,1]){
  localBox(s*4.81,y+.47,1.7,.34,.96,.26,light)
  localBox(s*4.33,y-.19,.88,.23,.49,1.82,light)
 }
 for(const u of [-3.8,3.8])localBox(u,y+1.84,.42,.28,3.68,.37,cream)
}
// Wrap the steps around both wings, with the same rise on the diagonal.
const rise18=.125, tread18=.33,landing18=1.125
for(let j=0;j<9;j++){
 const off=(8.5-j)*tread18,h=(j+1)*rise18
 terrace(8.7,-26.5+off,65.4,tread18+.001,h,0x8f8a81)
 terrace(47-off,2.1,tread18+.001,48.2,h,0x928e85)
 const v=1.5+off,w=9.7-.82*v
 localStep(v,w,tread18+.003,h+.004,0xb2aba2)
 localBox(0,h+.009,v+.128,w,.011,.044,0xddd6c8)
 box(8.7,h+.005,-26.36+off,65.4,.012,.04,trim18)
 box(46.86-off,h+.005,2.1,.04,.012,48.2,trim18)
}
localStep(.75,10.55,1.51,landing18+.004,0xb2aba2)
terrace(10,-27.62,68,2.27,landing18,stone)
terrace(47.84,1,1.68,51,landing18,stone)
for(const u of [-1.55,1.55]){
 for(let j=0;j<4;j++)localBox(u,1.57-j*.375,1.45+j*.99,.056,.98,.056,rail18)
 for(const y of [1.45,1.7,1.95])localBox(u,y-.54,2.93,.057,.057,3.35,rail18,Math.atan(rise18/tread18))
 localBlock(u,2.9,.06,3.1)
}
for(const x of [21,37.35]){
 for(let j=0;j<4;j++)box(x,.51+j*.36,-23.61-j*.96,.057,.97,.057,rail18)
 for(const y of [.45,.72,.96]){
  box(x,0,0,1,1,1,rail18)
  batches.get(cube).at(-1)[0].makeRotationX(.355).scale(new T.Vector3(.055,.055,3.25)).setPosition(x,y+.565,-25.07)
 }
 block(x,-25.07,.06,3.07)
}
for(const z of [-11,3,17]){
 for(let j=0;j<4;j++)box(44.12+j*.96,.51+j*.36,z,.057,.97,.057,rail18)
 for(const y of [.45,.72,.96])slopingRun(44.06,47.1,y,y+1.13,z,.054,.054,rail18)
 block(45.58,z,3.08,.06)
}
// Timber pergola parallel to the east wing, clear of the curved track.
const wood=0x674932
for(const x of [39.25,42.5]){
 box(x,3.08,-12,.19,.26,8.4,wood)
 for(const z of [-16,-12,-8]){
  box(x,1.52,z,.17,3.04,.17,wood);block(x,z,.17,.17)
  box(x,.16,z,.29,.32,.29,metal)
 }
}
for(let j=0;j<21;j++)box(40.88,3.28,-16.35+j*.435,4.07,.16,.105,0x795b3b)
for(const z of [-14,-10]){
 box(42.12,.47,z,.57,.12,2.84,wood)
 for(const side of [-1,1])box(42.12,.21,z+side*1.1,.41,.42,.24,metal)
 block(42.12,z,.57,2.84)
}
for(const x of [-18,-4,16,29]){
 box(x,.55,-24.8,2.5,1.1,1.25,light)
 box(x,1.34,-24.8,2.35,.49,1.13,0x538235)
 block(x,-24.8,2.5,1.25)
}
let seed=31
function rand(){return (seed=seed*16807%2147483647)/2147483647}
const plantingBeds=new T.CylinderGeometry(.69,.72,.065,24)
const edging=new T.TorusGeometry(.71,.047,6,28).rotateX(Math.PI/2)
function root(x,z){
 box(x,.023,z,1,1,1,0x584739,plantingBeds)
 box(x,.062,z,1,1,1,0x978e7e,edging)
 for(let i=0;i<5;i++){
  const a=1.257*i+x
  limb(new T.Vector3(x+.54*Math.sin(a),.05,z+.54*Math.cos(a)),new T.Vector3(x,.45,z),.2)
 }
}
const foliage=[]
batches.set(finish.sprig,foliage)
function crown(x,y,z,radius){
 for(let j=0;j<9;j++){
  const angle=j*2.4+rand()*.68,up=rand()*1.8-.75,spread=.62*radius
  const size=radius*(1.15+rand()*.66)
  const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(-up,angle,rand()*3,'YXZ'))
  mat.scale(new T.Vector3(size,size*.85,1))
  mat.setPosition(x+Math.sin(angle)*spread,y+up*spread*.84,z+Math.cos(angle)*spread)
  foliage.push([mat,new T.Color([0x779650,0x96b960,0x527b4c,0x729c49][j%4]).multiplyScalar(.9+up*.28)])
 }
}
function tree(x,z){
 const tall=4.7+rand()*2.6
 block(x,z,.5,.5);root(x,z)
 const fork=new T.Vector3(x+.26,tall*.48,z-.14)
 limb(new T.Vector3(x,0,z),fork,.56)
 for(let i=0;i<10;i++){
  const a=i*2.4,dist=i<7?1.6+rand()*.82:rand()*1.12
  const end=new T.Vector3(x+dist*Math.cos(a),tall+rand()*1.4-dist*.57,z+dist*Math.sin(a))
  const mid=fork.clone().lerp(end,.57);mid.y-=.48
  limb(fork,mid,.23);limb(mid,end,.13)
  crown(end.x,end.y,end.z,1.32+rand()*.75)
 }
}
for(let i=0;i<8*12*5;i++)rand()
// High, pruned crowns along the east court. Preserve the random sequence elsewhere.
const branch=new T.CylinderGeometry(.32,.5,1,8)
function limb(a,b,d){
 const v=b.clone().sub(a)
 const m=new T.Matrix4().compose(a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),new T.Vector3(d,v.length(),d))
 if(!batches.has(branch))batches.set(branch,[])
 batches.get(branch).push([m,new T.Color(0x685346)])
}
const savedSeed=seed
for(const [x,z] of [...[-3,5,12,19].map(z=>[43,z]),...[-29,-20,-12,0,9,18,26,32].map(x=>[x,-22])]){
 const h=9.6+rand()*2.55
 block(x,z,.62,.62);root(x,z)
 limb(new T.Vector3(x,0,z),new T.Vector3(x,6,z),.64)
 for(let j=0;j<6;j++){
 const a=j*2.4+x*.6,v=new T.Vector3(x+Math.cos(a)*(1.3+rand()*1.6),h+rand()*2.1,z+Math.sin(a)*2.1)
 const split=new T.Vector3(x+(v.x-x)*.52,6.9+rand(),z+(v.z-z)*.53)
 limb(new T.Vector3(x,4+rand()*2,z),split,.31)
 limb(split,v,.22)
 const tip=v.clone().add(new T.Vector3(1.48*Math.sin(a),-1.15,-1.48*Math.cos(a)))
 limb(split,tip,.124);crown(tip.x,tip.y,tip.z,1.06)
 crown(v.x,v.y,v.z,1.75+rand()*.68)
 }
}
// Open central axis to the library, with a smaller flowering tree by the pergola.
root(37.6,-13.85);block(37.6,-13.85,.42,.42)
limb(new T.Vector3(37.6,0,-13.85),new T.Vector3(37.7,3.6,-13.85),.31)
for(let j=0;j<8;j++){
 const u=37.7+1.42*Math.cos(j*2.4),v=-13.85+Math.sin(j*2.4)*1.3,h=4.4+rand()*1.55
 limb(new T.Vector3(37.7,2.45,-13.85),new T.Vector3(u,h,v),.11)
 crown(u,h,v,1.23)
}
seed=savedSeed
for(let i=0;i<4*12*5;i++)rand()
// Three parking levels in the 114 handbook. The two bays follow the 115 schematic.
const parking=[[-4.35,8.7],[12.6,15.8]]
for(const [z,d] of parking){
 block(74,z,7,d)
 if(z>0)for(let j=0;j<3;j++)box(77,8.16,z+(j-1)*5.6,6.2,.16,5.43,0xe2e5d6)
 for(let j=0;j<=3;j++){
  const y=j*2.65
  box(74,y+.12,z,7.35,.24,d+.25,j===3?0x899a8b:0xbdbbb1)
  if(j===3)continue
  for(const x of [70.6,77.4]){
   for(let i=-2;i<=2;i++)box(x,y+1.4,z+i*(d-.26)/4,.22,2.65,.22,0x586a68)
   for(let i=0;i<5;i++)box(x,y+.4+i*.19,z,.09,.06,d,0xb9c3bd)
  }
  for(const side of [-1,1])box(74,y+.68,z+side*d/2,7,.94,.16,0xb5b8af)
 }
}
for(let i=-51;i<50;i+=9){if(i< -11&&i%3===0&&Math.abs(i+24)>5&&Math.abs(i-39)>5&&Math.abs(i-9)>5)tree(73,i);if(Math.abs(i-5)>6)tree(-76,i)}
for(let i=-60;i<65;i+=10)if(Math.abs(i)>15)tree(i,55)
// Public street viewpoints, estimated spacing
for(const side of [-1,1]){
 box(side*90,-.026,0,18,.05,162,0x646464)
 box(side*90,.003,3,.1,.01,154,0xe4c78b)
 box(side*81,1,0,.32,2,116,side===1?0xbcae90:0xaaa69d)
 block(side*81,0,.32,116)
}
for(let i=-56;i<58;i+=4){
 box(81.18,1,i,.1,2.1,.3,light)
 for(const v of [.37,1.64])box(81.19,v,i+2,.1,.11,3.42,light)
 for(const u of [.3,3.7])box(81.19,1,i+u,.1,1.34,.11,light)
}
box(0,-.025,-71,162,.045,18,0x636362)
box(0,.002,-71,162,.009,.1,0xe4c78b)
box(-48,1,-59,65,2,.35,0xaaa69d);block(-48,-59,65,.35)
const views=[
 ['操場朝北 · 信義樓',11,-6,0,.27],
 ['操場朝西 · 雁翔樓',-18,6,Math.PI/2,.16],
 ['操場朝東 · 仁愛樓',4,6,-Math.PI/2,.12],
 ['操場朝南 · 忠孝樓與司令臺',6,-4,Math.PI,.16],
 ['永福路 · 雁翔樓',-95,5,-Math.PI/2,.31],
 ['五妃街 · 四維樓',-46,-76,Math.PI,.21],
 ['五妃街 · 教資中心',11,-76,Math.PI,.21],
 ['忠義路 · 東北角',96,-27,Math.PI/2,.22],
 ['忠義路 · 仁愛樓',96,9,Math.PI/2,.16],
 ['忠義路 · 科實樓',96,39,Math.PI/2,.2],
 ['司令臺 · 正面',7,17,Math.PI-.25,.32],
 ['穿堂 · 朝操場',gate,44,0,.01],
 ['仁愛樓 · 斜看走廊',31,18,-.88,.19],
 ['校慶影片 · 高處俯看',40,-21,Math.PI-.55,-.18,14],
 ['校門內 · 穿堂入口',-2.5,55.8,.02,.2],
 ['跑道 · 司令臺側面',17,24,1.97,.085],
 ['操場 · 仁愛樓正面',16,1,-Math.PI/2,.155],
 ['穿堂 · 回望校門',5,36,Math.PI,.05],
 ['司令臺 · 跑道斜看磚塔',10,19,2.28,.19],
 ['穿堂中央 · 朝操場',gate+2,39,0,-.055],
 ['仁愛樓 · 全景',-6,2,-Math.PI/2,.12,5],
 ['南側跑道 · 仁愛樓與信義樓',-10,26,-1.03,.105],
 ['東南角 · 屋頂群',93,66,.78,-.62,52],
 ['忠孝樓 · 屋頂與塔樓',-16,-5,Math.PI+.38,-.36,36],
 ['信義樓 · 屋頂',-2,4,-.13,-.43,35],
 ['仁愛樓東側 · 機踏車停車棚',66,19,-.45,.15],
 ['五妃街上空 · 信義樓與後棟',-10,-78,-2.5,-.59,38],
 ['信義樓 · 西段斜廊',-5.95,-9,0,.18],
 ['東北角 · 轉角連廊',28,-12,-.89,.04,6],
 ['東南角 · 沿街棚頂',93,73,.77,-.57,27],
 ['健康路口 · 東南角校名',85,70,.65,.45],
 ['健康路 · 忠孝樓格柵',10,68,.51,.46],
 ['圖書館 · 黃色入口',34.76,-15.76,-Math.PI/4,.135],
 ['圖書館 · 階梯廣場',34.6,-21.9,-1.54,.04,3.55],
 ['圖書館 · 花架下',40.74,-9.3,-.15,.09],
 ['圖書館 · 回望操場',42.58,-23.58,2.38,-.08],
 ['操場 · 跑道與球場',-2,7.2,0,-Math.PI/2,62],
 ['南側直道 · 朝西',36,25,Math.PI/2,-.14,5.8],
 ['東彎 · 俯看分道',12,-8,-2.32,-.86,28],
 ['西彎 · 俯看分道',-14,-8,2.32,-.86,28]]
const picker=document.querySelector('select')
// Preserve the saved numeric view IDs while putting the new route first.
for(const i of [...views.keys()].sort((a,b)=>Number(b>=32)-Number(a>=32)))picker.add(new Option(views[i][0],i))
picker.onchange=()=>{
 const [title,a,b,c,d,h]=views[+picker.value]
 lookout=h||0;x=a;z=b;yaw=c;pitch=d
 upper.setActor(playerActor,x,z,elevation(x,z))
 if(topView)toggle()
 picker.selectedIndex=0;picker.blur()
}
for(const u of [-18,-4,16,29])for(let i=-2;i<=2;i++)crown(u+i*.46,1.53,-24.8,.47)
finish.bakeContacts(walls)
let windows
for(const [g,items] of batches){
 const m=new T.InstancedMesh(g,finish.mats.get(g)||new T.MeshStandardMaterial(),items.length)
 if(g===finish.pane)windows=m
 items.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
 m.castShadow=m.receiveShadow=true;scene.add(m)
}
finish.capture(r,scene,windows)
const mode=document.querySelector('#mode'),map=document.querySelector('#map').getContext('2d')
let lookout=0,x=gate,z=77,yaw=0,pitch=.27,topView=false,drag,keys={}
const overhead=new T.OrthographicCamera(-1,1,1,-1,.1,500)
const labels=document.querySelector('#names')
const tags=[...roofs.map(([name,l,t,b,e,n])=>[name,X((l+b)/2),n*3.7,Z((t+e)/2)]),['機踏車停車棚',74,8,7],['圖書館入口',30,1,-17]].map(([name,u,h,v])=>{
 const tag=document.createElement('span')
 tag.textContent=name;tag.className='tag';document.body.append(tag)
 return [tag,new T.Vector3(u,h,v)]
})
labels.onclick=()=>{const off=document.body.classList.toggle('noNames');labels.textContent=off?'顯示樓名':'隱藏樓名'}
const angle=document.querySelector('#angle')
let tilted=false
angle.onclick=()=>{tilted=!tilted;angle.textContent=tilted?'切換正俯視':'切換斜視'}
function toggle(){if(game.state().phase==='playing')return;topView=!topView;document.body.classList.toggle('air',topView);mode.textContent=topView?'回到步行':'鳥瞰'}
mode.onclick=toggle
document.querySelectorAll('footer button:not(#mode)').forEach((b,i)=>b.onclick=()=>{
 lookout=0;[x,z,yaw,pitch]=[[gate,77,0,.27],[-2,26,0,.04],[0,-15,0,.25],[36,4,-Math.PI/2,.23]][i]
 upper.setActor(playerActor,x,z,elevation(x,z))
 if(topView)toggle()
})
onkeydown=e=>{keys[e.code]=true;if(e.code==='KeyM'&&!e.repeat)toggle()}
onkeyup=e=>keys[e.code]=false
onblur=()=>{keys={};drag=null}
for(const b of document.querySelectorAll('#pad button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true}
 b.onlostpointercapture=()=>keys[b.dataset.k]=false
}
const el=r.domElement
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
el.onlostpointercapture=()=>drag=null
el.onpointermove=e=>{if(drag&&!topView){
 yaw-=(e.clientX-drag[0])*.005;pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.005,-1.3,1.3);drag=[e.clientX,e.clientY]}}
function free(u,v){return Math.abs(u)<98&&v>-79&&v<81&&!walls.some(([i,j,w,d,diag])=>diag?Math.abs((u-i+v-j)*L)<w&&Math.abs((v-j-u+i)*L)<d:Math.abs(u-i)<w&&Math.abs(v-j)<d)}
const upper=createUpperFloors({scene,groundFree:free,groundHeight:elevation})
const playerActor=upper.createActor(x,z,elevation(x,z))
const gameProgress=document.querySelector('#game-progress'),gameAlert=document.querySelector('#game-alert'),gameObjective=document.querySelector('#game-objective')
const gameFloor=document.querySelector('#game-floor')
const gameOverlay=document.querySelector('#game-overlay'),gameOverlayTitle=document.querySelector('#game-overlay-title'),gameOverlayMessage=document.querySelector('#game-overlay-message'),gameAction=document.querySelector('#game-action')
const roomSetup=document.querySelector('#room-setup'),roomName=document.querySelector('#room-name'),roomInput=document.querySelector('#room-code-input')
const roomCreate=document.querySelector('#room-create'),roomJoin=document.querySelector('#room-join'),roomError=document.querySelector('#room-error')
const roomHud=document.querySelector('#room-hud'),roomCodeDisplay=document.querySelector('#room-code-display'),roomNetwork=document.querySelector('#room-network')
let session=null,networkTimer=null,networkPending=false,networkSequence=0,spectating=false,inMenu=true
const teammates=new Map()
const game=createGame({scene,free,elevation,gate,upper,
 onChange:state=>{
  gameProgress.textContent=state.count+' / 3'
  gameAlert.textContent=state.mode==='chase'?'教官追來了！':state.mode==='search'?'教官正在找你':'巡邏中'
  gameObjective.textContent=state.count===3?'物品收集完成，回校門！':state.items.some(item=>item.name==='忠孝樓三樓'&&!item.collected)?'收集物品，其中一個在忠孝樓 3 樓。':'收集剩餘物品，然後回到校門。'
 },
 onEnd:result=>{
  gameOverlayTitle.textContent=result==='won'?'成功逃出校園！':'被教官抓到了！'
  gameOverlayMessage.textContent=result==='won'?'所有物品都已收集，隊伍平安回到校門。':session?'全隊都被教官抓到了，再一起挑戰吧。':'別灰心，利用建築遮住視線，再試一次。'
  gameAction.textContent=session?'離開房間':'再玩一次';roomSetup.hidden=!!session
  gameOverlay.hidden=false;keys={};drag=null
 },
 onCapture:id=>{
  if(!session||id!==session.playerId)return
  spectating=true;keys={};drag=null
  gameOverlayTitle.textContent='你被教官抓到了！'
  gameOverlayMessage.textContent='其他隊員仍可繼續完成任務。'
  gameAction.textContent='離開房間';roomSetup.hidden=true;gameOverlay.hidden=false
 }
})
function startGame(){
 if(topView)toggle()
 x=gate;z=77;yaw=0;pitch=.27;lookout=0;keys={};drag=null
 upper.setActor(playerActor,x,z,elevation(x,z))
 spectating=false;inMenu=false
 game.setNetworkRole(session?(session.isHost?'host':'guest'):null,session?.playerId)
 game.start();document.body.classList.add('playing');gameOverlay.hidden=true
}
gameAction.onclick=()=>{if(session)leaveAndReturn();else startGame()}

function makeTeammate(name){
 const group=new T.Group(),blue=new T.MeshStandardMaterial({color:0x448bc1,roughness:.85}),skin=new T.MeshStandardMaterial({color:0xd4a27e,roughness:.95}),dark=new T.MeshStandardMaterial({color:0x283b59,roughness:.9})
 function part(material,w,h,d,x,y,z){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);group.add(mesh)}
 part(dark,.22,.73,.25,-.15,.46,0);part(dark,.22,.73,.25,.15,.46,0)
 part(blue,.58,.62,.3,0,1.1,0);part(skin,.15,.42,.18,-.38,.94,0);part(skin,.15,.42,.18,.38,.94,0)
 part(skin,.38,.37,.32,0,1.72,0);part(dark,.4,.12,.34,0,1.93,0)
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64
 const ctx=canvas.getContext('2d');ctx.fillStyle='#123c35dd';ctx.fillRect(0,0,256,64);ctx.fillStyle='#fff';ctx.font='bold 28px sans-serif';ctx.textAlign='center';ctx.fillText(name,128,42,240)
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
 const label=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true}));label.position.y=2.35;label.scale.set(2,.5,1);group.add(label)
 scene.add(group);return group
}
function updateTeammates(players){
 const present=new Set()
 for(const player of players||[]){
  if(!session||player.id===session.playerId)continue
  present.add(player.id)
  let peer=teammates.get(player.id)
  if(!peer){const group=makeTeammate(player.name);group.position.set(player.x,player.height,player.z);peer={group,target:player};teammates.set(player.id,peer)}
  peer.target=player
 }
 for(const [id,peer] of teammates)if(!present.has(id)){scene.remove(peer.group);teammates.delete(id)}
}
function moveTeammates(dt){
 const caught=new Set(game.state().caught||[]),others=[]
 for(const [id,peer] of teammates){
  const p=peer.target,blend=1-Math.exp(-5*dt)
  peer.group.position.x+=(p.x-peer.group.position.x)*blend
  peer.group.position.y+=(p.height-peer.group.position.y)*blend
  peer.group.position.z+=(p.z-peer.group.position.z)*blend
  peer.group.rotation.y=p.yaw+Math.PI;peer.group.visible=!caught.has(id)
  others.push({id,x:peer.group.position.x,z:peer.group.position.z,height:peer.group.position.y,caught:caught.has(id)})
 }
 return others
}
function roomPosition(){return {x,z,height:playerActor.height,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),floor:upper.floor(playerActor)}}
async function syncNetwork(){
 if(!session||networkPending)return
 const current=session;networkPending=true
 try{
  const world=current.isHost?{...game.getSnapshot(),sequence:++networkSequence}:undefined
  const result=await syncRoom(current,roomPosition(),world)
  if(session!==current)return
  const wasHost=current.isHost;current.isHost=result.isHost
  if(result.world){networkSequence=Math.max(networkSequence,result.world.sequence);if(!current.isHost||!wasHost)game.applySnapshot(result.world)}
  game.setNetworkRole(current.isHost?'host':'guest',current.playerId)
  updateTeammates(result.players)
  roomNetwork.textContent=(current.isHost?'你是房主':'已連線')+'・'+result.players.length+' / 4 人'
 }catch(error){
  if(session!==current)return
  if(error.code==='host_only'){current.isHost=false;game.setNetworkRole('guest',current.playerId);roomNetwork.textContent='房主已變更，正在同步'}
  else if(error.code==='session_expired'||error.code==='room_not_found'){roomNetwork.textContent=error.message;await leaveAndReturn(error.message)}
  else roomNetwork.textContent='連線不穩，正在重試'
 }finally{networkPending=false}
}
async function beginRoom(join){
 roomCreate.disabled=roomJoin.disabled=true;roomError.textContent='正在連線…'
 try{
  const name=roomName.value.trim()||'玩家'
  const result=join?await joinRoom(roomInput.value,name):await createRoom(name)
  session={roomCode:result.roomCode,playerId:result.playerId,token:result.token,isHost:result.isHost}
  networkSequence=result.world?.sequence||0;roomCodeDisplay.textContent=result.roomCode;roomHud.hidden=false;roomError.textContent=''
  startGame();if(result.world)game.applySnapshot(result.world);updateTeammates(result.players)
  await syncNetwork();if(session)networkTimer=setInterval(syncNetwork,1000)
 }catch(error){
  roomError.textContent=error.code==='invalid_response'&&location.hostname.endsWith('github.io')?'多人模式需要 Vercel 版本，請先使用單人遊戲。':error.message||'無法連線，請稍後再試。'
 }finally{roomCreate.disabled=roomJoin.disabled=false}
}
async function leaveAndReturn(message=''){
 const previous=session;session=null;inMenu=true;spectating=false
 if(networkTimer)clearInterval(networkTimer);networkTimer=null
 game.setNetworkRole(null);for(const peer of teammates.values())scene.remove(peer.group);teammates.clear()
 roomHud.hidden=true;document.body.classList.remove('playing');keys={};drag=null
 gameOverlayTitle.textContent='躲避教官';gameOverlayMessage.textContent='收集三個黃色發光物品，再回到校門！其中一個在忠孝樓 3 樓。黃色扇形是教官的視野，變紅代表他正在追你。'
 gameAction.textContent='單人遊戲';roomSetup.hidden=false;roomError.textContent=message;gameOverlay.hidden=false
 if(previous)try{await leaveRoom(previous)}catch(_){/* expired rooms are cleaned up automatically */}
}
roomCreate.onclick=()=>beginRoom(false)
roomJoin.onclick=()=>beginRoom(true)
document.querySelector('#room-leave').onclick=()=>leaveAndReturn()
document.querySelector('#room-copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(session.roomCode);roomNetwork.textContent='房號已複製'}catch(_){roomNetwork.textContent='房號：'+session.roomCode}
}
// Production builds replace this compile-time constant with false and remove the hooks.
if(typeof __CCSH_TEST__ !== 'undefined' && __CCSH_TEST__){
 window.__CCSH_TEST_HOOK__={
  start:startGame,state:game.state,
  setPlayer:(u,v,h=elevation(u,v))=>{x=u;z=v;lookout=0;upper.setActor(playerActor,u,v,h)},
  setHeading:(h)=>{yaw=h},player:()=>({x,z,height:playerActor.height,floor:upper.floor(playerActor)}),
  network:()=>({isHost:session?.isHost??null,playerId:session?.playerId||null,peers:[...teammates].map(([id,peer])=>({id,x:peer.group.position.x,z:peer.group.position.z,height:peer.group.position.y,visible:peer.group.visible}))}),
  sync:syncNetwork,
  setInstructor:game.setInstructor,setCollected:game.setCollected,
  update:dt=>game.update(dt,{x,z,height:playerActor.height}),getItems:()=>game.state().items,
  isFree:free
 }
}
let last=performance.now(),previousFrame
function frame(now){
 const dt=Math.min(.075,(now-last)/1000);last=now
 const f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown)),s=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 const phase=game.state().phase
 const speed=(spectating||phase==='won'||phase==='lost'||(inMenu&&phase==='playing')?0:dt)*(keys.ShiftLeft||keys.ShiftRight?10:4.8)/Math.max(1,Math.hypot(f,s))
 const dx=speed*(s*Math.cos(yaw)-f*Math.sin(yaw)),dz=speed*(-f*Math.cos(yaw)-s*Math.sin(yaw))
 const state=[x,z,yaw,pitch,lookout,topView,tilted,innerWidth,innerHeight].join(',')
 if((phase!=='playing'||inMenu)&&(topView||(!f&&!s))&&state===previousFrame){requestAnimationFrame(frame);return}
 previousFrame=state
 if(!topView){
  upper.tryMove(playerActor,x+dx,z);x=playerActor.x
  upper.tryMove(playerActor,x,z+dz);z=playerActor.z
  if(f||s)lookout=0;cam.position.set(x,lookout||1.65+playerActor.height,z);cam.rotation.set(pitch,yaw,0,'YXZ')
 }
 else{
  const unit=Math.max(178/innerWidth,150/Math.max(1,innerHeight-94))
  const w=innerWidth*unit/2,h=innerHeight*unit/2
  Object.assign(overhead,{left:-w,right:w,top:h,bottom:-h})
  overhead.position.set(0,160,tilted?83:4)
  overhead.rotation.set(tilted?-Math.atan2(160,79):-Math.PI/2,0,0)
  overhead.updateProjectionMatrix()
  overhead.updateMatrixWorld()
  for(const [tag,pt] of tags){
   const q=pt.clone().project(overhead)
   tag.style.left=(1+q.x)*50+'%'
   tag.style.top=(1-q.y)*50+'%'
  }
 }
 map.setTransform(.9,0,0,.9,104,80);map.clearRect(-116,-90,232,180)
 map.fillStyle='#93b89d';for(const [,l,t,b,e] of roofs)map.fillRect(X(l),Z(t),(b-l)*scale,(e-t)*scale)
 for(const [l,t,b,e] of covers)map.fillRect(X(l),Z(t),(b-l)*scale,(e-t)*scale)
 map.fillRect(68,50.4,9.9,9.7)
 map.fillRect(X(465)-3,Z(90),6,1.6)
 map.fillStyle='#ffc447';map.beginPath();map.moveTo(39,-28.7);map.lineTo(48,-28.7);map.lineTo(48,-19.7);map.fill()
 map.fillStyle='#93b89d' 
 map.fillRect(X(601),Z(281),43*scale,82*scale)
 for(const [cz,d] of parking)map.fillRect(70.5,cz-d/2,7,d)
 map.strokeStyle='#eda482';map.save();map.translate(fieldX,fieldZ);map.fillStyle=map.strokeStyle;map.fillRect(straightWest-fieldX,radius-trackBand,straightEast-straightWest,trackBand);map.lineWidth=trackBand;stadium(map,trackBand/2);map.stroke();map.restore()
 map.strokeStyle='#b7e6cc';map.lineWidth=.7
 for(const cx of courtCenters){
  const u=fieldX+(cx-1024)*fieldW/2048
  if(cx===courtCenters[2]){for(const side of [-1,1])map.strokeRect(u-6,fieldZ+side*2,12,side*7.4)}
  else map.strokeRect(u-7.55,fieldZ-12.4,15.1,26.1)
 }
 map.fillStyle='white';map.textAlign='center';map.font='10px sans-serif'
 for(const [name,u,v] of [['操場',-30,9],['校門',2,62],['信義樓',4,-30],['仁愛樓',55,5],['圖書館',33,-16],['北 ↑',68,-54]])map.fillText(name,u,v)
 gameFloor.textContent=upper.floor(playerActor)+' 樓'
 const others=moveTeammates(dt)
 if(!inMenu)game.update(dt,{id:session?.playerId||'local',x,z,height:playerActor.height},others)
 game.drawMap(map)
 for(const peer of others)if(!peer.caught){map.beginPath();map.arc(peer.x,peer.z,2,0,Math.PI*2);map.fillStyle='#6dbaff';map.fill()}
 map.translate(x,z);map.rotate(-yaw);map.beginPath();map.moveTo(0,-8);map.lineTo(-5,5);map.lineTo(5,5);map.closePath();map.fillStyle='#ffda55';map.fill()
 r.render(scene,topView?overhead:cam)
 if(r.shadowMap.autoUpdate)r.shadowMap.autoUpdate=false
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
