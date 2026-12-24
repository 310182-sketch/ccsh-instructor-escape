import {Mesh,PlaneGeometry,MeshStandardMaterial,MeshBasicMaterial,DoubleSide} from 'three'
// 100416 07:31–07:44 and 08:00–08:24. The study is visible straight
// through the lobby doors. The passage to the south stays beside it.
const white=0xeae7dd,tile=0xd8d2c2,steel=0xb1b6bb,ink=0x383a3e,wood=0x946844
export function upperStudy(box,y,k,scene){
 const b=(x,h,z,w,t,d,c)=>box(x,y+h,z,w,t,d,c)
 const fourth=k===3,end=-29.4
 const mid=(-37.8+end)/2,len=end+37.8
 // The fourth-floor south bay and shelves are built by north-study.
 b(8.44,-.08,-36.05,6.6,.16,3.5,0xbdb7a4)
 b(8.44,2.88,-36.05,6.6,.16,3.5,white)
 b(5.21,1.4,-36.05,.14,2.8,3.5,tile)
 // 07:35 and 08:04. Looking south from the stair, keep a clear
 // view down the right side of the table, past the old transverse wall.
 const extension=end+34.3,center=(-34.3+end)/2
 b(5.965,-.08,center,1.67,.16,extension,0xbdb7a4)
 b(5.965,2.88,center,1.67,.16,extension,white)
 b(5.21,1.4,center,.14,2.8,extension,tile)
 b(5.316,1.52,center,.05,1.84,extension-.3,0x303d3c)
 b(5.37,.63,center,.16,.06,extension-.3,steel)
 for(const z of [-35.62,-32.67,-30.24]){
  b(8.55,2.655,z,6.52,.27,.18,white)
  b(8.36,2.474,z,1.62,.067,.19,0xfff9dc)
 }
 if(!fourth){
  b(9.27,-.08,-31.85,4.94,.16,4.9,0xbdb7a4)
  b(9.27,2.88,-31.85,4.94,.16,4.9,white)
  b(12.93,2.88,mid,2.38,.16,len,white)
  b(8.44,.39,-29.48,6.6,.78,.16,tile)
  b(8.44,1.8,-29.48,6.6,2.04,.064,0xc8dbdd)
  const windowLight=new Mesh(new PlaneGeometry(6.46,1.98),new MeshBasicMaterial({color:0xfaf7e5,side:DoubleSide}))
  windowLight.position.set(8.44,y+1.79,-29.52)
  scene.add(windowLight)
  for(const x of [5.34,6.09])b(x,1.8,-29.554,.055,2.04,.06,steel)
  for(let j=0;j<=5;j++)b(6.84+j*.97,1.8,-29.54,.055,2.04,.06,steel)
  b(8.44,2.25,-29.54,6.6,.064,.06,steel)
  for(let j=0;j<6;j++)b(11.63,1.31,-29.52-j*.67,.42,2.62,.044,wood)
  for(let j=0;j<6;j++)b(11.63,.034+j*.505,-31.19,.43,.06,3.38,wood)
 }
 b(14.035,1.4,mid,.13,2.8,len,fourth?white:0xcf826d)
 b(13.954,.055,mid,.034,.11,len,ink)
 for(let j=0;j<3;j++)b(13.85,2.61+j*.052,mid,.042,.039,len,steel)
 for(const z of [-36.7,-33.71,-30.72])b(12.93,2.73,z,.22,.064,1.31,white)
 // Glazed screen with an open leaf and a continuous head track.
 b(8.54,2.61,-37.39,6.78,.36,.17,ink)
 b(8.54,2.37,-37.39,6.78,.08,.145,steel)
 for(const x of [6.07,7.36,8.55,9.74]){
  b(x,1.17,-37.39,.057,2.34,.089,steel)
  b(x,.096,-37.39,.099,.18,.11,ink)
 }
 for(const x of [5.42,11.53]){
  b(x,1.4,-37.31,.54,2.8,.29,tile)
  for(let j=-2;j<=2;j++)b(x+j*.105,1.4,-37.46,.007,2.8,.01,0x857e70)
  b(x,1.49,-37.49,.145,.49,.03,0x923550)
 }
 // Fixed panes are transparent. The 1.29 m opening is kept clear.
 const glass=new MeshStandardMaterial({color:0xa5c4cb,transparent:true,opacity:.105,depthWrite:false,side:DoubleSide})
 for(const [l,r] of [[5.71,6.07],[7.36,8.55],[8.55,9.74]]){
  const pane=new Mesh(new PlaneGeometry(r-l,2.32),glass)
  pane.position.set((l+r)/2,y+1.18,-37.39)
  scene.add(pane)
  b((l+r)/2,.05,-37.39,r-l,.045,.078,steel)
 }
 if(fourth){
  b(11.68,1.39,-35.96,.15,2.78,3.18,ink)
  b(11.68,2.78,-33.21,.14,.18,2.32,ink)
  b(11.68,2.72,-33.67,.56,.16,1.4,ink)
 }
 // Tiled pier and the opaque board beside the glazed opening.
 b(10.505,1.19,-37.399,1.51,2.31,.092,0x515559)
 b(10.491,1.19,-37.455,1.435,1.19,.029,0x30383a)
 for(const h of [.57,1.81])b(10.491,h,-37.476,1.44,.033,.032,steel)
 for(const x of [7.41,8.5]){
  b(x,1.08,-37.495,.025,.478,.029,steel)
  for(const h of [.86,1.3])b(x,h,-37.453,.031,.028,.107,steel)
 }
 // Return beam and service conduit above the sliding screen.
 b(9.59,3.015,-37.63,8.98,.435,.37,white)
 for(const h of [2.83,2.93])b(9.59,h,-37.857,8.98,.035,.046,steel)
 for(const x of [6.05,8.5,10.95,13.4])b(x,2.995,-37.876,.033,.425,.052,ink)
 b(8.52,.011,-37.39,6.7,.022,.17,steel)
 b(12.91,.009,-37.39,2.17,.018,.13,steel)
 {
  const z=-36.95
  b(8.54,2.68,z,6.47,.26,.25,white)
  b(8.65,2.39,z,1.5,.067,.22,0xfff5d4)
  for(const x of [8.07,9.22])b(x,2.48,z,.015,.18,.015,ink)
 }
 // 07:40 and 08:05. The hall has low glazed panels and loose seating.
 for(const x of [1.36,-2.5,17.58,21.5]){
  b(x,.56,-39.12,2.89,.67,.044,steel)
  b(x,.56,-39.15,2.78,.58,.034,0xb5c9c4)
  b(x+1.63,.54,-39.21,.34,1.08,.28,0x9c9990)
 }
 for(const x of [.81,1.6,2.39,3.18,16.48,17.31,18.14,18.97]){
  if(fourth&&x>14)continue
  b(x,.45,-40.79,.43,.045,.41,wood)
  b(x,.68,-40.98,.43,.43,.04,wood)
  for(const i of [-1,1])for(const j of [-1,1])b(x+i*.17,.22,-40.79+j*.16,.025,.44,.025,ink)
 }
 if(fourth){
  for(let i=0;i<=8;i++)b(16.16+i*.39,.376,-40.87,.035,.752,.45,0xd8cf96)
  for(let i=0;i<=3;i++)b(17.72,.02+i*.24,-40.87,3.14,.035,.46,0xd8cf96)
  for(let i=0;i<7;i++)b(16.35+i*.39,.086+(i%3)*.24,-40.76,.22,.084,.28,ink)
 }
 // Electrical panel, conduit and exit marker at the last riser.
 b(5.735,1.56,-41.69,.064,.81,.67,0xd3d2c6)
 b(5.748,.57,-41.39,.115,.48,.34,0xa6a599)
 b(5.751,1.11,-41.38,.047,2.22,.047,steel)
 b(5.764,.89,-42.27,.064,.18,.38,0x58af7f)
 // Long north–south worktable, with a clear aisle on each side.
 const zc=fourth?-35.13:-34.31,depth=fourth?2.16:3.78
 b(8.61,.75,zc,1.36,.069,depth,0xd2cbb7)
 for(const side of [-1,1]){
  for(const e of [-1,1])b(8.61+side*.58,.36,zc+e*(depth/2-.14),.065,.72,.065,ink)
  for(let j=0;j<(fourth?3:5);j++){
   const z=zc-depth/2+(j+.5)*depth/(fourth?3:5),x=8.61+side*1.02
   const color=[0x454e61,0xba694b,0xd0a445][j%3]
   b(x,.45,z,.43,.052,.44,color)
   b(x+side*.21,.68,z,.047,.44,.45,color)
   for(const e of [-1,1])for(const f of [-1,1])b(x+e*.17,.214,z+f*.17,.027,.428,.027,ink)
  }
 }
}
