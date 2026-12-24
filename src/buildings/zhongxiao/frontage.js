import {westStair,westCut,westRecesses} from '../../buildings/zhongxiao/west-stair.js'
import {siweiCut} from '../../buildings/west/siwei.js'
import {guardRoom,guardApron} from '../../buildings/zhongxiao/guard-room.js'
import * as T from 'three'
import {southeastStreet} from '../../environment/southeast-street.js'
import {guardElevation} from '../../buildings/zhongxiao/guard-elevation.js'
import {screens,tower,guardFront} from '../../environment/entrance.js'
import {eastCorner} from '../../buildings/zhongxiao/east-corner.js'
import {installCore,coreX,coreZ,slab} from '../../routes/stairway.js'
import {entryCut} from '../../buildings/zhongxiao/bridge-landing.js'
import {galleryDetails,streetEdge,bridgeWest,bridgeEast,signEdge,upperEdge,boardX,noticeBoard} from '../../buildings/zhongxiao/gallery.js'
import {garage} from '../../buildings/parking/garage.js'
import {subtractBoxes} from '../../routes/east-route.js'

export function buildFrontage({box,block,X,scene,Z,light,stone,white,metal,glass,wings,batches,cube,finish,placeWest,westShift}){
 // Jiankang Rd, Jan 2025. The tiled wall fronts an open sidewalk.
 southeastStreet(box,block)
 const gate=X(435)
 function front(u,y,z,w,h,d,c){box(gate+u,y,z,w,h,d,c)}
 function lettering(s,u,y,z,w,h,color){
  const c=document.createElement('canvas');c.width=1024;c.height=256
  if(s.length===1)c.width=256;const a=c.getContext('2d');a.fillStyle=color;a.font='bold 216px "Kaiti TC",serif';a.textAlign='center'
  Array.from(s).forEach((ch,i)=>a.fillText(ch,(i+.5)*c.width/s.length,206))
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true}))
  m.position.set(gate+u,y,z);scene.add(m)
 }
 // School banner baner1.jpg: the sign faces south, next to the east return.
 const cornerX=X(644),cornerZ=Z(363),graphite=0x525b66,pebble=0xd8cbb3
 function corner(u,y,v,w,h,d,c){box(cornerX+u,y,cornerZ+v,w,h,d,c)}
 corner(-7.9,7.68,.47,16.1,15.36,.76,0xa6a39b)
 for(const center of [-13.1,-3.1]){
  for(let k=0;k<4;k++){
   const y=3.7*k+2
   corner(center,y,.9,5.14,2.08,.14,0x4d5b60)
   for(let j=-3;j<=3;j++)corner(center+j*.78,y,1.01,.048,2.08,.1,0xbebbb0)
   for(let j=0;j<3;j++)corner(center,y-.93+j*.16,1.12,5.1,.035,.08,graphite)
   corner(center,y+.57,1.04,5.1,.065,.1,light)
  }
  for(let j=-2;j<=2;j++)corner(center+j*1.28,7.42,1.08,.15,14.84,.52,graphite)
 }
 for(const u of [-15.72,-10.3,-6,-.38])corner(u,7.72,1.04,.53,15.44,.85,0x90908c)
 corner(-8.15,7.6,1.01,3.78,15.2,.41,pebble)
 corner(-8,15.21,1.03,16.55,.59,1,0xa7a59e)
 for(let i=0;i<4;i++){
  const u=cornerX-8.15-gate,y=11.1-i*1.85
  lettering('家齊高中'[i],u+.045,y-.05,cornerZ+1.25,1.42,1.42,'#60482a')
  lettering('家齊高中'[i],u,y,cornerZ+1.27,1.42,1.42,'#d5ac55')
 }
 lettering('▽',cornerX-8.15-gate,13.52,cornerZ+1.26,1.66,1.55,'#886d32')
 lettering('Chia Chi',cornerX-8.15-gate,12.66,cornerZ+1.28,1.87,.38,'#886d32')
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
 // 162344 00:00, 00:23–25. Beam returns and the west pier meet the bridge.
 // The obstruction behind the old sign and the free-floating slabs are removed.
 const porticoLeft=wings.west.right,porticoRight=bridgeWest
 const porticoWidth=porticoRight-porticoLeft,porticoX=(porticoLeft+porticoRight)/2
 for(const x of [porticoLeft+.14,porticoRight-.44]){
  if(x<0){
   box(x,5.53,signEdge-.52,.89,3.86,1.18,stone)
   continue
  }
  box(x,3.73,signEdge-.52,.89,7.46,1.18,stone)
  block(x,signEdge-.52,.89,1.18)
  box(x,7.65,(streetEdge+signEdge)/2,.54,.6,signEdge-streetEdge,stone)
 }
 for(const z of [39.52,41.83,43.87])box(porticoX,6.94,z,porticoWidth,.69,.67,stone)
 for(const x of [porticoLeft+.14,-6.65,porticoRight-.44]){
  box(x,6.96,41.61,.76,.65,5.14,stone)
 }
 // 162848 00:09–12. The upper web stops at the beam above the apron.
 box(-6.65,5.4,43.66,.86,3.8,1.15,stone)
 box(porticoX,7.22,41.61,porticoWidth,.13,5.14,0xded8ca)
 box(porticoX,3.5,signEdge-.2,porticoWidth,.38,.41,stone)
 guardFront(box,block,porticoLeft,wings.west.south)
 guardElevation(box,lettering,gate,porticoLeft,bridgeWest,signEdge,upperEdge,streetEdge)
 box(porticoLeft+.16,16.53,41.16,.32,3.46,4.54,stone)
 box(porticoX,18.48,41.16,porticoWidth,.18,4.54,light)
 box(porticoX,18.83,43.23,porticoWidth,.62,.19,stone)
 box(.23,18.83,41.06,.18,.62,4.38,stone)
 // At grade these are decorative vertical fins, not a walkable bridge.
 const violet=0x382677
 for(let j=0;j<6;j++)box(12.33+j*.13,1.56,40.73,.057,3.12,.15,violet)
 // Outer steel frames are offset from the walking surface (163307 02:37).

 for(let k=1;k<=3;k++)box(boardX,3.7*k+1.84,coreZ,.062,3.68,.074,0x877aa0)
 screens(scene,box,bridgeWest,bridgeEast,coreZ,streetEdge+.46)
 eastCorner(box,block)
 box(14.1,18.37,35.66,5.45,.26,7.7,light)
 // Open bay and separate abutment, visible between classroom and bridge.
 for(const x of [13.18,16.8]){
  // 164050 00:25–29 and 01:28–31: uninterrupted 4F opening above the pots.
  if(x===13.18){
   box(x,5.55,31.94,.87,11.1,.93,stone)
   box(x,16.58,31.94,.87,3.56,.93,stone)
  }else box(x,9.18,31.94,.87,18.36,.93,stone)
  block(x,31.94,.87,.93)
 }
 for(let k=1;k<=5;k++){
  box(14.98,3.7*k-.32,31.94,4.46,.64,.9,stone)
  if(k<5&&k!==3){
   box(14.98,3.7*k+.27,31.89,3.6,.54,.19,stone)
   for(let j=0;j<4;j++)box(14.98,3.7*k+.58+j*.19,31.89,3.6,.045,.06,0x786d86)
  }
 }
 // 00:09 — courtyard side of the entrance. Perforated stair enclosure on the west.
 installCore(box,scene,garage)
 const deckBox=(...args)=>slab(box,...args)
 block(coreX,coreZ-2.4,7.6,4.8)
 tower(box,coreX,coreZ)
 // 163307 01:39–02:06. The third-floor reading area continues west
 // of the lift lobby, through the generic classroom wall and window array.
 subtractBoxes(batches,[cube,...Array.from(finish.mats.keys()).filter(g=>g!==finish.sprig)],
  [entryCut,siweiCut,placeWest(westCut),...westRecesses.map(placeWest),[-20.14,-9.68,7.4,10.74,31.26,39.16]])
 // Preserve individual treads above the lower stair void. The street
 // arcade and old intermediate slabs must be cut before these are placed.
 const upperSteps=[]
 westStair((u,...args)=>box(u+westShift,...args),
  {add(mesh){mesh.position.x+=westShift;scene.add(mesh)}},finish.stoneMap,
  (u,...args)=>upperSteps.push([u+westShift,...args]))
 galleryDetails(box,wings,scene)
 // First-floor seating below the east landing.
 box(13.16,1.65,35.74,.72,3.3,.72,stone)
 block(13.16,35.74,.72,.72)
 box(14.87,3.28,34.42,4.28,.54,5.35,stone)
 noticeBoard(box,block)
 box(16.68,1.75,36.85,.24,3.5,5.3,stone)
 for(let i=0;i<6;i++){
  const z=35.22+i*.66
  box(16.15,.47,z,.46,.08,.54,0x8d654a)
  box(16.4,.74,z,.06,.48,.54,0x836249)
  for(const a of [-.2,.2])for(const d of [-.2,.2])box(16.15+a,.22,z+d,.04,.44,.04,metal)
 }
 block(16.24,36.9,.75,4.2)
 box(16.53,1.78,37.1,.05,1.13,4.12,0x826753)
 box(16.49,1.78,37.1,.04,.98,3.99,0xd8c59e)
 // The grey apron ends before the red pavers (162344 00:07, 162848 00:09).
 // 162344 00:41, 162848 00:06 and 140600 frames 36–44.
 // Bench ends at the hall pier, separate from the bulletin board plinth.
 // 140600 frames 36–44: the short edge stays nearly centred in the
 // descending doorway. Two transverse joints divide the seat into three.
 const seatX=coreX-2.45,seatFront=38.2,seatBack=40.04
 const seatLength=seatBack-seatFront,seatZ=(seatFront+seatBack)/2
 for(const [x,z] of [[.54,40.18],[seatX,seatBack+.51]]){
  box(x,1.77,z,.94,3.54,1.02,stone)
  block(x,z,.94,1.02)
 }
 for(let j=0;j<3;j++){
  const z=seatFront+(j+.5)*seatLength/3
  for(let i=-4;i<=4;i++)box(seatX+i*.128,.429,z,.125,.058,seatLength/3-.019,0x73635a)
 }
 for(let j=0;j<=3;j++){
  const z=seatFront+.023+j*(seatLength-.046)/3
  box(seatX,.391,z,1.18,.068,.046,0x252326)
  for(const side of [-1,1])box(seatX+side*.555,.211,z,.054,.383,.046,0x252326)
 }
 for(const side of [-1,1]){
  box(seatX+side*.56,.062,seatZ,.056,.052,seatLength,0x353234)
  for(let i=0;i<4;i++)box(seatX+side*.475,.75+i*.59,seatBack+.51,.013,.012,1.02,0x69635d)
 }
 box(seatX,.22,seatFront+.12,.05,.33,.16,0x29272a)
 block(seatX,seatZ,1.18,seatLength)
 box(seatX-.52,.49,seatBack+.34,.14,.69,.21,0xad302a)
 deckBox(3.15,.013,37.61,26.9,.014,5.62,0xb7aba0)
 for(let i=-16;i<28;i++)deckBox(i*.6,.022,37.61,.012,.004,5.62,0x91887e)
 for(let i=0;i<10;i++)deckBox(3.15,.022,34.9+.6*i,26.9,.004,.012,0x91887e)
 box(2.84,.031,48.91,26.32,.014,16.98,0xa1624b)
 for(let i=0;i<84;i++)box(2.84,.039,40.45+.2*i,26.32,.005,.012,0xcd9277)
 for(let i=0;i<65;i++)box(-10+i*.4,.039,48.91,.009,.005,16.98,0xb47b64)
 for(const z of [35.02,37.68,40.18]){
  box(-4.55,3.04,z,10.9,.5,.38,stone)
  for(const x of [-7.65,-3.56,-.14])box(x,3.37,z+.86,1.23,.07,.17,0xfff6dd)
 }
 for(const x of [-9.9,.47])box(x,3.07,37.56,.47,.59,5.91,stone)
 guardRoom(box,block,scene)
 guardApron(box,block,scene)
 front(0,.036,59.4,18,.024,2.18,0x8e7968)
 for(let i=-9;i<9;i++){
  const z=59.4+(i%2?.43:-.43)
  front(i+.5,.054,z,1.16,.012,.17,white)
  front(i,.054,59.4,.16,.012,1,white)
  front(i+.5,.055,118.8-z,.54,.012,.44,0x524f49)
 }
 for(const s of [-1,1]){
  const u=s*10
  front(u,1.3,58,1.1,2.6,1.15,0x635f55);block(gate+u,58,1.1,1.15)
  front(u,2.97,58,.34,.55,.34,white);front(u,3.3,58,.52,.15,.52,metal)
  // End the gate fence at the bicycle return. The slotted south wall
  // beyond it is shared with the inner path at z=54.
  const fenceLength=(s>0?62-gate:gate+34.85)-10.5
  const fenceMid=s*(10.5+fenceLength/2)
  front(fenceMid,.42,58,fenceLength,.84,.55,stone);block(gate+fenceMid,58,fenceLength,.55)
  for(let i=0;i<(s>0?106:Math.floor(fenceLength/.47));i++)front(s*(10.7+i*.47),1.33,58,.2,1.3,.32,light)
  front(s*13.9,1.57,58,6.3,2,.65,0x385956)
  front(s*13.9,2.65,58,6.7,.15,1,metal)
  for(let i=0;i<6;i++)front(s*(11.42+i),1.54,58.34,.83,1.35,.04,white)
  for(let i=0;i<40;i++){
  const h=1.8+1.15*Math.cos(i/39*Math.PI/2)**2
  front(s*(2.2+i*.18),h/2,58,.032,h,.045,0x958968)
  front(s*(2.2+i*.18),h,58,.19,.09,.12,metal)
  }
  for(const y of [.2,.62,1.73])front(s*5.75,y,58,7.16,.065,.12,metal)
  block(gate+s*5.75,58,7.16,.12)
  lettering(s<0?'家':'齊',s*3.4,1.3,58.11,1.43,1.25,'#f3d799')
 }
 box(-34.85,.76,56.23,.3,1.52,3.34,stone)
 block(-34.85,56.23,.3,3.34)
 return {gate,deckBox,front,upperSteps}
}
