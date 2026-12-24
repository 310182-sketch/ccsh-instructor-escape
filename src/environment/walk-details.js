import {westBay} from './west-bay.js'
import * as T from 'three'
import {readingWash} from '../buildings/zhongxiao/west-service.js'
// Locations based on 20261217_162848, 163307, 164050. Coordinates are
// visual estimates. Furniture heights are relative to each finished floor.
const stone=0xaaa59b, metal=0x4f5253, wood=0x985e39, ivory=0xe2ddd0
function plant(b,x,z,y=0){
 b(x,y+.14,z,.29,.28,.27,0x934735)
 b(x,y+.27,z,.34,.06,.32,0xb4644c)
 for(let i=0;i<8;i++)b(x+.12*Math.cos(i*2.4),y+.36+(i%3)*.067,z+.11*Math.sin(i*2.4),.104,.13+i*.019,.09,i%2?0x497443:0x72914b)
}
function table(b,x,z,w,d,h,c){
 b(x,h,z,w,.064,d,c)
 for(const a of [-1,1])for(const s of [-1,1])b(x+a*(w/2-.065),h/2,z+s*(d/2-.065),.039,h,.039,metal)
}
function chair(b,x,z,s){
 table(b,x,z,.44,.43,.435,0xae9674)
 for(const i of [-1,1])b(x+i*.19,.62,z+s*.2,.024,.52,.025,metal)
 b(x,.75,z+s*.2,.42,.21,.032,0xb69f7c)
}
// 162848 00:57–01:25. A low path runs outside the raised brick court.
// Heights are relative to the model ground. Rise estimated from the kerb.
import {pavingHeight,bicyclePaving,walkEnd} from './bicycle-walk.js'
export {pavingHeight}
export function streetWalk(b,block){
 const edge=0xbdbab0
 // Clip the paving at the separate raised platform.
 for(let i=40;i<121;i++){
  const dx=39/81,x=-49+(i-39.5)*dx,h=pavingHeight(x)
  // West paving starts at the stair apron. The lower entrance
  // strip next to the guard room keeps its own street alignment.
  const north=47.42
  if(x<walkEnd)continue
  b(x,h/2-.002,north+2.88,dx,h-.004,5.76,0xc47c5c)

  for(let j=0;j<24;j++)b(x-dx/2+j%2*dx/2,h,north+.12+j*.24,.009,.005,.233,0xc5987e)
  if((i-78)%3===0){
   const length=Math.min(3,121-i)*dx
   for(let j=0;j<=24;j++)b(x+(length-dx)/2,h+.001,north+j*.24,length,.004,.009,0xbd8569)
  }
 }
 // End the bay at its structural wall. The bike ramp occupies the west end.
 const screenX=westBay.drain
 b((screenX+westBay.wall)/2,.207,47.49,westBay.wall-screenX,.414,5.38,stone)
 // Continuous tile module between the stair and the exposed kerb.
 b(-51.1375,.151,48.315,4.275,.302,3.73,stone)
 b(-51.1375,.357,48.315,4.275,.11,3.73,stone)
 // Finish tiles are generated once in dec18-route, up to the grey border.
 bicyclePaving(b)
 b(-20.35,.064,53.5,20.7,.075,.64,stone)
 b(-22.06,.06,55.59,24.12,.1,2.37,0x61533e)
 b(-20.35,.11,53.87,20.7,.18,.14,0xb4ada3)
 for(let i=19;i<40;i++){
  const x=-49.5+i
  b(x,.105,53.5,.016,.008,.63,metal)
  if(i%4===0)for(let j=0;j<12;j++)b(x+j*.036,.109,53.52,.018,.008,.39,metal)
 }
 for(let i=16;i<40;i++)for(let j=0;j<3;j++)b(-49.5+i+j*.32,.22+(i%4)*.035,56.6,.36,.41,.64,j?0x4a653e:0x687e47)
 // A break in the kerb allows the camera to leave the red pavers.
 // The west path is supplied by the tour slabs. Stop this cut at
 // the end of the red terrace to avoid a second coincident paving face.
 b(-46.3,.034,51.20,5.4,.072,1.28,edge)
 function parapet(x,z,w,d,h){
  b(x,h/2,z,w,h,d,edge)
  b(x,h+.025,z,w+.036,.05,d+.036,0xb6b2a6)
  block(x,z,w,d)
 }
 // 162848 01:15–01:28. The raised return and the lower path have
 // separate edges. Leave the first part open before the planter begins.
 b(-48.77,.05,48.54,.46,.06,4.43,edge)
 // Seat both border strips on a single solid plinth.
 const junction=50.18
 b((westBay.wall-49)/2,.208,(junction+westBay.edge-.14)/2,-49-westBay.wall,.416,westBay.edge-.14-junction,stone)
 b(-49.1,.211,48.17,.22,.422,4.2,stone)
 block((westBay.wall-49)/2,westBay.edge-.09,-49-westBay.wall,.18)
 block(-49.1,48.17,.2,4.2)
 // Hedge and mirror now meet the stair planter directly.
 // 170957 01:52–02:01. Rebuild the street screen after the
 // passage cut. Keep this collider on the outer edge of the new path.
 block(-57.39,54.01,17.1,.22)

 // The only sliding gate is outside the low path in buildTour.
 // Recessed windows and doors between the piers, with high transoms.
 for(let i=0;i<7;i++){
  // The fifth return is part of the open stair bay, not a classroom.
  if(i===5)continue
  const x=-17.5-6.55*i
  b(x,1.78,46.12,.69,3.56,.85,0x9c9990)
  for(let j=1;j<7;j++)b(x,.5*j,46.12,.694,.014,.854,0x807e79)
  block(x,46.12,.69,.85)
  b(x-3.275,3.42,45.38,6.55,.39,2.36,stone)
  const mid=x-3.275
  b(mid,1.64,44.47,6.55,3.28,.37,stone)
  if(i===2||i===3){
   // 162848 00:50–57, looking west. The single door is east of the bike pier.
   block(mid,44.47,6.55,.37)
   const left=x-6.18,right=x-.37
   const start=i===2?left+1.29:left
   if(i===2){
    const door=left+.54
    b(door,1.59,44.7,1.08,2.4,.07,0x84928a)
    for(const side of [-1,1])b(door+side*.54,1.59,44.76,.056,2.4,.07,ivory)
    for(const y of [.43,1.42,2.8])b(door,y,44.76,1.12,.065,.08,ivory)
    b(door+.42,1.32,44.815,.055,.27,.04,metal)
   }
   const width=right-start,c=(start+right)/2
   b(c,2.05,44.69,width,1.98,.06,0x77817b)
   if(i===2)for(let j=0;j<46;j++)
    b(start+(j+.5)*width/46,1.82,44.728,width/46,1.38,.014,[0xbeb7a5,0x958e81,0xa9a293][j%3])
   for(let j=0;j<=4;j++)b(start+j*width/4,2.05,44.76,.058,2.01,.064,ivory)
   for(const y of [1.06,2.52,3.04])b(c,y,44.76,width,.068,.085,ivory)
   b(c,1.04,44.8,width,.073,.25,ivory)
   b(c,2.11,44.81,.19,2.18,.28,stone)
   for(const z of [45.05,45.39])b(mid,3.06,z,6.55,.094,.04,metal)
   for(let j=0;j<16;j++)b(x-.2-.41*j,3.04,45.22,.036,.04,.38,metal)
   for(const z of [45.14,45.25])b(mid,3.1,z,6.55,.056,.062,ivory)
   continue
  }
  b(mid,1.95,44.68,5.82,2.12,.05,0x637480)
  for(let j=0;j<=6;j++)b(mid-2.91+j*.97,1.95,44.734,.06,2.18,.066,ivory)
  for(const y of [.86,2.37,3.03])b(mid,y,44.735,5.87,.074,.085,ivory)
  if(i===0){
   b(mid,1.21,44.8,1.91,2.33,.13,0x525e5a)
   for(let k=-1;k<=1;k++)b(mid+k*.94,1.21,44.89,.066,2.39,.07,ivory)
   for(const k of [-1,1])b(mid+k*.1,1.09,44.97,.039,.35,.047,metal)
  }
 }
 // Red scooter corner, hose cabinet, grouped floor condensers.
 const fan=new T.CylinderGeometry(1,1,1,24).rotateX(Math.PI/2)
 for(const [x,z,base] of [[-20,44.98,2.27],[-30,45.15,.12],[-32.9,45.22],[-34.25,45.22],[-40.5,45.22],[-41.85,45.22]]){
  const y=base??pavingHeight(x)+.23
  if(base==null){
   for(const side of [-1,1]){
    b(x+side*.4,y+.36,44.83,.075,1.1,.08,metal)
    b(x+side*.4,y-.098,45.15,.058,.048,.59,metal)[0].elements[9]=.18
   }
   for(let i=-6;i<=6;i++)b(x-.1+i*.052,y+.46,z+.32,.009,.72,.009,ivory)
   const joint=y+1.42
   b(x+.55,(joint+3.1)/2,z-.12,.05,3.1-joint,.05,ivory)
  }
  b(x,y+.47,z,1.16,.88,.57,ivory)
  b(x-.1,y+.46,z+.294,.366,.366,.023,metal,fan)
  for(let i=-7;i<=7;i++)b(x-.1,y+.46+i*.046,z+.312,.752,.011,.018,ivory)
  b(x-.1,y+.46,z+.331,.082,.082,.024,ivory,fan)
  b(x+.47,y+.68,z+.293,.104,.052,.029,0x607c97)
  b(x+.55,y+.91,z-.12,.047,1.02,.049,ivory)
  for(const sign of [-1,1])b(x+sign*.4,y,z,.075,.094,.77,metal)
  if(y<1.8)block(x,z,1.18,.78)
 }
 b(-29,1.12,45.67,.84,2.18,.57,0xbcbdb8)
 for(let j=0;j<4;j++)b(-28.62+j*.11,1.02,46.01,.041,1.85,.045,j%2?metal:0x985045)
 const wheel=new T.CylinderGeometry(1,1,1,20).rotateZ(Math.PI/2)
 const shell=new T.SphereGeometry(1,16,10)
 for(const x of [-18.5,-19.5,-22,-23,-29.8]){
  const c=x===-29.8?0xb33033:x===-22?ivory:0x414343
  for(const z of [46.76,47.94]){
   b(x,.32,z,.154,.241,.241,0x242427,wheel)
   b(x,.32,z,.166,.148,.148,metal,wheel)
  }
  b(x,.41,47.34,.43,.105,1.34,metal)
  b(x,.61,46.98,.305,.244,.59,c,shell)
  b(x,.81,47.01,.282,.116,.47,0x343239,shell)
  b(x,.77,47.8,.247,.411,.18,c,shell)
  b(x,1.12,47.88,.73,.065,.08,metal)
  b(x,1.1,47.9,.24,.146,.156,c,shell)
  b(x,1.11,48.028,.162,.079,.044,ivory,shell)
  for(const s of [-1,1]){
   b(x+s*.32,1.23,47.91,.022,.24,.022,metal)
   b(x+s*.32,1.35,47.91,.091,.047,.039,metal,shell)
  }
  block(x,47.34,.62,1.7)
 }
 const tyre=new T.TorusGeometry(.33,.024,6,24).rotateY(Math.PI/2)
 for(const x of [-37.93,-38.57]){
  const lift=pavingHeight(x)-.076
  for(const z of [46.84,47.95]){
   b(x,lift+.43,z,1,1,1,0x333635,tyre)
   for(let i=0;i<6;i++)b(x,lift+.43,z,.009,.648,.009,metal)[0].makeRotationX(i*Math.PI/6).scale(new T.Vector3(.009,.648,.009)).setPosition(x,lift+.43,z)
  }
  for(const [z,y,a,len] of [[47.14,.43,0,.6],[47.02,.68,-.94,.62],[47.41,.89,0,.64],[47.3,.69,1.22,.63],[47.58,.66,-.91,.61],[47.83,.78,1.24,.75]]){
   b(x,lift+y,z,.035,.035,len,0x495356)[0].makeRotationX(a).scale(new T.Vector3(.035,.035,len)).setPosition(x,lift+y,z)
  }
  b(x,lift+.83,46.85,.19,.025,.55,metal)
  for(const side of [-1,1]){
   b(x+side*.095,lift+.64,46.84,.015,.42,.02,metal)
   b(x+side*.106,lift+.43,47.39+side*.15,.14,.037,.08,metal)
  }
  b(x,lift+1.135,47.71,.56,.038,.04,metal)
  b(x,lift+.99,47.2,.187,.064,.21,metal)
  block(x,47.4,.58,1.86)
 }

}
export const officeEdge=40.55
export function secondStudy(b,scene,base){
 // The tables face the sign backing across the void, with the bridge aisle behind.
 // 163307 00:41–49. Wall behind the trolley, opening past the far table.
 // 140600 #148–153. Two recessed high windows above the old school plate.
 for(const [y,h] of [[1.145,2.29],[3.14,.52]])b(-10.19,y,37.69,.22,h,5.92,stone)
 for(const [l,r] of [[34.73,35.98],[36.67,38.55],[39.24,40.65]])
  b(-10.19,2.585,(l+r)/2,.22,.59,r-l,stone)
 for(const z of [36.325,38.895]){
  b(-10.256,2.585,z,.046,.59,.69,0x586262)
  for(const sign of [-1,1]){
   b(-10.17,2.585,z+sign*.327,.13,.59,.036,metal)
   b(-10.17,2.585+sign*.276,z,.13,.038,.69,metal)
  }
  b(-10.105,2.28,z,.123,.022,.74,metal)
 }
 b(-10.05,1.67,36.62,.06,.68,1.88,0xddd5bf)
 b(-10,1.67,36.62,.052,.64,1.84,0xa0395c)
 if(scene&&typeof document!=='undefined'){
  const canvas=document.createElement('canvas')
  canvas.width=920;canvas.height=320
  const g=canvas.getContext('2d')
  g.fillStyle='#b74567';g.fillRect(0,0,920,320)
  g.textAlign='center'
  g.fillStyle='#403154';g.font='bold 62px sans-serif'
  g.fillText('國立臺南家齊女子高級中學',460,80,894)
  g.fillText('健康路一段342號',590,221,638)
  g.fillStyle='#54345b';g.fillRect(0,101,920,53);g.fillRect(236,239,684,58)
  g.fillStyle='#f4dfd4';g.font='bold 40px sans-serif'
  g.fillText("National Tainan Chia-Chi Girls' Senior High School",460,141,890)
  g.fillText('No. 342, Sec. 1, Jiankang Rd.',579,281,650)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const plate=new T.Mesh(new T.PlaneGeometry(1.84,.64),new T.MeshStandardMaterial({map}))
  plate.rotation.y=Math.PI/2
  plate.position.set(-9.972,base+1.67,36.62);scene.add(plate)
 }
 // 163307 00:39–45, looking south. From the cart toward the lift:
 // low bench, table with a chair, two benches, table, outer bench.
 for(let i=0;i<4;i++)b(-10.073,.49+i*.5,37.69,.012,.009,5.9,0x726e63)
 b(-10.059,.68,35.33,.036,.16,.46,0xd4f1a5)
 const z=39.31
 for(const x of [-9.03,-7.25]){
  b(x,.775,z,.735,.046,1.73,x< -8?0x85414c:0x743b41)
  for(const dx of [-.312,.312])for(const dz of [-.78,.78])
   b(x+dx,.386,z+dz,.043,.772,.045,0x914956)
  for(const dz of [-.78,.78])b(x,.16,z+dz,.625,.041,.042,0x914956)
  b(x,.16,z,.042,.042,1.56,0x914956)
 }
 chair(b,-9.03,38.31,-1)
 for(const x of [-9.67,-8.38,-7.90,-6.61]){
  for(let i=-4;i<=4;i++)b(x+i*.048,.417,z,.046,.037,1.75,i%2?0x413e3d:0x353434)
  for(const side of [-1,1]){
   b(x+side*.196,.206,z,.04,.412,1.75,0x333538)
   b(x,.363,z+side*.849,.43,.081,.052,0x37393b)
   for(let j=0;j<4;j++)b(x+side*.217,.074+j*.083,z,.006,.008,1.65,0x212023)
  }
 }
 // Trolley forward of the west bench, not occupying the same footprint.
 const cart=-9.64
 b(cart,.221,36.98,.57,.067,1.22,wood)
 for(const end of [36.41,37.55]){
  for(const x of [cart-.245,cart+.245]){
   b(x,.555,end,.036,.69,.036,0x667783)
   b(x,.102,end,.064,.19,.184,0x373635)
   b(x,.103,end,.078,.108,.106,0x999693)
  }
  for(const h of [.45,.66,.899])b(cart,h,end,.52,.032,.034,metal)
 }
 // Panel pairs behind the rail have two banks of vertical vents.
 for(let j=0;j<7;j++)for(let i=0;i<5;i++){
  const u=-9.67+i*.62,h=.29+j*.394
  b(u,h,43.59,.611,.382,.08,0x928f85)
  for(const dx of [-.107,.107])for(let n=-2;n<=2;n++)
   b(u+dx,h+n*.027,43.543,.048,.014,.016,metal)
 }
 b(-9.927,.89,38.04,.294,1.78,.66,ivory)
 for(const dz of [-.16,.16])b(-9.768,1.57,38.04+dz,.045,.12,.12,0xa03e41)
 b(-9.77,1.14,38.04,.028,.31,.41,0x9e505a)
 b(-9.75,1.07,38.04,.022,.26,.36,ivory)
 b(-9.90,.91,38.43,.074,1.82,.072,0x962735)
 b(-9.76,.73,38.30,.02,.16,.028,metal)
 b(-9.77,1.421,38.04,.026,.012,.65,metal)
 b(-8.98,.318,40.38,.41,.146,.021,0xbad28d)
}
// 100912 #529–560. Positions shared by the metal seats and walking limits.
const cafeX=[-9.05,-11.05],cafeZ=33.74
// #554–576. The cloth-covered table projects toward the field. The two
// round tables are recessed behind the east return with diagonal stays.
export const overlook={west:-19.98,east:-12.15,front:31.648,back:32.83}
const tableX=-15.82,tableZ=33.38
export function onOverlook(x,z){
 return x>overlook.west+1.97&&x<overlook.east-.55&&z>overlook.front+.37&&z<35.31
}
export function readingObstacle(x,z){
 if(x< -20.14||x> -6.57||z>39.16)return false
 if(x< -18.03&&z<32.85)return true
 if(x< -12.15&&z<overlook.front+.37)return true
 if(x< -7.68&&x> -10.02&&z>=34.25&&z<=35.63)return true
 if(x> -9.86&&z>37.83)return true
 if(z>36.28&&Math.abs(x+15.04)<1.13)return true
 if(x< -7.53&&x>overlook.east-.55&&z<cafeZ-.5)return true
 if(x>overlook.west&&x<overlook.east&&z<overlook.front+.66&&x> -13.03)return true
 if(Math.abs(x-tableX)<1.49&&Math.abs(z-tableZ)<.71)return true
 if(Math.abs(x-tableX)<.65&&Math.abs(z-tableZ)<1.23)return true
 return cafeX.some(u=>Math.hypot(x-u,z-cafeZ)<.79||
  Math.abs(x-u)<1.23&&Math.abs(z-cafeZ)<.52)
}
export function readingBay(b,scene,base){
 // 163307 01:39–02:06. Keep an east-west aisle between court seating
 // and the copier, high windows, armchairs and angled newspaper display.
 const wall=0xaaa59b,rail=0x544c60
 const {west,east,front:lip,back}=overlook
 for(const [left,right,front] of [[-20.14,east,lip-.1],[east,-7.3,back-.1]]){
  const mid=(left+right)/2,depth=39.16-front
  b(mid,-.11,front+depth/2,right-left,.22,depth,stone)
  b(mid,.012,front+depth/2,right-left,.024,depth,0x65666a)
  b(mid,3.39,front+depth/2,right-left,.12,depth,wall)
 }
 for(const [x,z] of [[west,lip],[east,lip],[east,back]]){
  b(x,1.67,z,x===west?.64:.46,3.34,x===west?.64:.46,stone)
  for(let j=1;j<6;j++)b(x,.56*j,z,x===west?.645:.464,.011,x===west?.645:.464,0x716d69)
  if(z!==back)b(x,3.1,(39.08+z)/2,.46,.48,39.08-z,stone)
 }
 function edge(x,z,len,turn=false){
  const bar=(offset,y,w,h,d,c)=>turn?b(x,y,z+offset,d,h,w,c):b(x+offset,y,z,w,h,d,c)
  bar(0,.29,len,.58,.15,stone)
  bar(0,.58,len,.034,.18,0xbebbb7)
  for(const h of [.73,.96,1.19])bar(0,h,len,h===1.19?.066:.037,.051,rail)
  const n=Math.ceil(len/1.6)
  for(let i=0;i<=n;i++)bar(len*(i/n-.5),.89,.05,.61,.05,rail)
  for(let i=0;i<n;i++)bar(len*((i+.5)/n-.5),1.075,.041,.23,.04,rail)
 }
 const screenEnd=west+1.87
 edge((screenEnd+east)/2,lip,east-screenEnd)
 edge(east,(lip+back)/2,back-lip,true)
 edge((east-7.52)/2,back,-7.52-east)
 // 163307 01:56–01:58. One pier, with the hose basin on its
 // east face and the long communal sink immediately to its west.
 readingWash((x,y,d,...rest)=>b(x,y,lip+2.95-d,...rest),west,2.95)
 b(west,.036,33.16,.45,.011,2.41,stone)

 b((west+east)/2,3.08,lip,east-west,.5,.39,stone)
 for(const x of [-17.64,-12.94]){
  b(x,3.28,34.88,1.22,.065,.16,0xfff6df)
  b(x,3.28,x< -15.3?32.38:31.69,1.22,.065,.16,0xfff6df)
 }
 // #534. Both round tables have diagonal lattice behind them.
 if(scene){
  const stays=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0x494348}),20)
  const piece=new T.Object3D()
  for(let i=0;i<10;i++)for(const sign of [-1,1]){
   const w=.44
   piece.position.set(east+.23+(i+.5)*w,base+1,back)
   piece.scale.set(Math.hypot(w,.76),.02,.025)
   piece.rotation.z=sign*Math.atan2(.76,w)
   piece.updateMatrix()
   stays.setMatrixAt(i*2+(sign+1)/2,piece.matrix)
  }
  scene.add(stays)
 }
 // 01:41 and 01:49. Floor bands and wall joints.
 b(-10.49,.027,36.94,.37,.008,3.94,0xbab3a4)
 b(-8.7,.027,35.63,3.21,.008,.34,0xbab3a4)
 // Office-side transoms and black kick plate.
 b(-15,1.67,39.09,10.48,3.34,.14,wall)
 b(-15,.075,38.99,10.48,.15,.07,metal)
 b(-12.49,2.41,38.995,5.1,.79,.055,0x617171)
 for(let j=0;j<9;j++)b(-15+j*.625,2.41,38.95,.044,.84,.05,ivory)
 for(const h of [2.01,2.82])b(-12.5,h,38.95,5.06,.05,.05,ivory)
 for(let i=1;i<=4;i++)b(-15,.49*i,39.01,10.43,.011,.017,0x80786e)
 b(-11.4,.25,38.41,.12,.5,.12,metal)
 for(let j=-7;j<=7;j++)b(-11.4,.56,38.41+j*.04,2*Math.sqrt(.31**2-(j*.04)**2),.042,.041,0xcdac81)
 // West wall begins past the corridor opening.
 b(-20.03,1.67,36.73,.21,3.34,4.86,wall)
 b(-19.89,1.69,36.69,.068,1.55,4.21,0x5c696a)
 for(let j=0;j<=6;j++)b(-19.84,1.69,34.62+j*.69,.06,1.57,.053,wood)
 const leaves=[]
 function fern(x,z,h=0){
  b(x,h+.14,z,.235,.256,.235,0x815243)
  b(x,h+.265,z,.27,.04,.27,0x96624c)
  for(let i=0;i<14;i++){
   const a=i*2.4+x,r=.065+.044*(i%4)
   leaves.push([x+r*Math.sin(a),h+.43-r*.55,z+r*Math.cos(a),a,i])
  }
 }
 // Slender metal armchairs face each other across glass tops.
 function seat(x,z,side){
  const c=0x393c40
  for(const a of [-1,1]){
   for(const d of [-1,1])b(x+a*.2,.235,z+d*.225,.026,.47,.026,c)
   b(x,.657,z+a*.23,.49,.025,.023,c)
   b(x-side*.2,.55,z+a*.23,.022,.215,.023,c)
   b(x+side*.22,.666,z+a*.23,.024,.47,.024,c)
   b(x,.449,z+a*.23,.47,.024,.024,c)
  }
  for(let i=-6;i<=6;i++){
   b(x,.45,z+i*.034,.44,.018,.022,0x796859)
   b(x+side*.222,.767,z+i*.034,.02,.21,.022,0x796859)
  }
  for(const h of [.66,.88])b(x+side*.22,h,z,.028,.027,.47,c)
 }
 if(scene){
  const top=new T.CylinderGeometry(.55,.55,.038,48)
  const glass=new T.MeshStandardMaterial({color:0x739196,roughness:.15,metalness:.38})
  for(const x of cafeX){
   const disk=new T.Mesh(top,glass)
   disk.position.set(x,base+.76,cafeZ);scene.add(disk)
  }
 }
 for(const x of cafeX){
  b(x,.39,cafeZ,.078,.76,.078,metal)
  for(const s of [-1,1]){
   b(x,.05,cafeZ+s*.19,.58,.05,.04,metal)
   b(x,.08,cafeZ+s*.1,.05,.08,.22,metal)
   seat(x+s*.72,cafeZ,s)
  }
 }
 // #553. Blue and yellow cloth hangs past a central pedestal.
 const cloth=0xe1c988
 b(tableX,.77,tableZ,1.35,.06,.91,cloth)
 b(tableX,.4,tableZ,.09,.76,.09,metal)
 for(const s of [-1,1]){
  b(tableX,.06,tableZ+s*.21,.83,.065,.053,metal)
  b(tableX,.073,tableZ+s*.115,.06,.08,.23,metal)
  b(tableX+s*.665,.636,tableZ,.024,.265,.91,cloth)
  b(tableX,.636,tableZ+s*.448,1.34,.265,.024,cloth)
  for(let i=-3;i<=3;i++)b(tableX+i*.19,.64,tableZ+s*.462,.069,.077,.006,0x7593ad)
  seat(tableX+s*1.04,tableZ,s)
 }
 for(const s of [-1,1]){
  const z=tableZ+s*.828
  chair(b,tableX,z,s)
 }
 // Hanging plants and small labels wrap the corner, leaving a clear
 // viewing position between the table and the east pier.
 for(const dz of [.34,.69,1.04])fern(east-.25,lip+dz,.19)
 for(let j=0;j<5;j++){
  const x=east-.47-j*.31
  b(x,.68,lip+.14,.28,.36,.022,0x49372f)
  b(x,.89,lip+.14,.038,.092,.029,metal)
  if(j<2)fern(x,lip+.25,.15)
 }
 // Raised channel returns into the corner under the hanging labels.
 b(east-.24,.102,lip+.64,.35,.156,1.14,stone)
 b(east-.59,.102,lip+.24,.38,.156,.35,stone)
 // Two branch connections run from the fire main into the edge beam.
 const pipe=0x943933
 b(west+1.76,2.62,lip+.6,3.86,.091,.091,pipe)
 for(const dx of [1.19,2.17]){
  b(west+dx,2.62,lip+.35,.082,.082,.52,pipe)
  b(west+dx,2.62,lip+.51,.113,.112,.08,0x74302c)
 }
 b(west+3.68,2.62,lip+.31,.091,.091,.58,pipe)
 b(west+1.86,3.27,lip+1.44,1.14,.12,.14,0xfff7df)
 // Lift-side display above a stone plinth. Keep the return aisle open.
 b(-8.78,.48,35.09,1.66,.96,.49,wall)
 b(-8.78,.98,35.09,1.76,.07,.55,wood)
 for(const x of [-9.59,-7.97])b(x,1.97,35.09,.061,2,.47,wood)
 for(const h of [1.52,2.15,2.91])b(-8.78,h,35.09,1.68,.053,.46,wood)
 for(let i=0;i<5;i++)b(-9.37+i*.29,1.1,35.16,.23,.15,.22,[ivory,wood,metal][i%3])
 b(-7.88,1.77,35.23,.16,.39,.14,0xa93b2d)
 for(let i=0;i<4;i++)b(-7.88,1.64+i*.09,35.23,.19,.035,.17,0x6e2928)
 // #524–534. The plinth turns toward the camera. Boxes sit behind it.
 b(-9.69,.5,35.09,.22,1,.91,wall)
 b(-9.69,.62,35.09,.225,.012,.915,0x78736d)
 for(let i=0;i<3;i++)b(-9.22,.19+i*.32,34.61,.71,.301,.51,i===2?0xb34b29:ivory)
 b(-9.3,1.11,35.14,.35,.2,.24,0xe06a24)
 b(-9.58,1.84,35.04,.022,.57,.4,0x749043)
 b(-9.595,1.84,35.04,.012,.41,.27,0xb5cb70)
 b(-8.66,.77,35.35,.52,.16,.03,0xeac272)
 b(-8.66,.77,35.37,.14,.088,.018,0x448250)
 b(-8.81,.77,35.37,.11,.02,.018,0x448250)
 for(const d of [-1,1])for(let i=0;i<5;i++)b(-8.86+i*.01,.77+d*i*.009,35.37,.014,.017,.019,0x448250)
 // Copier and seating face the court, with the high windows behind.
 b(-9.26,.55,38.52,.61,1.1,.66,ivory)
 b(-9.26,1.14,38.52,.66,.11,.66,metal)
 b(-9.26,1.24,38.52,.56,.08,.5,ivory)
 for(let i=0;i<3;i++)b(-9.26,.34+i*.22,38.18,.52,.015,.04,metal)
 for(const x of [-10.69,-12.14]){
  b(x,.23,38.45,.76,.46,.81,0xc6a776)
  b(x,.57,38.77,.77,.5,.17,0xe1c598)
  for(const s of [-1,1])b(x+s*.34,.51,38.44,.094,.24,.67,0xe1c598)
 }

 for(const x of [-10.17,-9.84])for(const z of [38.26,38.68])b(x,.38,z,.031,.68,.031,metal)
 for(const h of [.15,.64])b(-10,h,38.47,.41,.036,.48,metal)
 table(b,-15.04,36.99,1.63,.86,.76,0x667f6e)
 for(const x of [-15.51,-14.57]){
  chair(b,x,37.77,1)
  fern(x,37,.8)
 }
 // 02:03. The cabinet fronts and the newspaper rack face the tables.
 for(let i=0;i<6;i++){
  const z=34.98+i*.68
  b(-19.72,.48,z,.38,.96,.65,wood)
  b(-19.72,1.62,z,.35,1.32,.62,0x566462)
  for(const s of [-1,1])b(-19.51,1.61,z+s*.31,.055,1.37,.045,wood)
  b(-19.51,2.28,z,.06,.084,.68,wood)
  b(-19.48,1.24,z+.22,.045,.19,.038,ivory)
 }
 // #542. Tall board on legs, then newspaper rack by the corridor.
 b(-18.78,1.12,37.94,.09,1.14,1.04,0xb77a44)
 for(const z of [37.6,38.28])b(-18.78,.29,z,.061,.58,.06,wood)
 b(-18.71,1.25,37.94,.05,.14,.4,metal)
 b(-18.83,.35,35.46,.51,.7,1.56,wood)
 for(let j=0;j<12;j++){
  b(-18.51-j*.035,.74+j*.039,35.46,.047,.05,1.72,wood)
  for(const z of [34.95,35.46,35.97])b(-18.48-j*.035,.76+j*.039,z,.046,.04,.47,j%4?ivory:0xaaa199)
 }
 b(-18.81,1.19,35.46,.46,.06,1.79,wood)
 if(scene){
  const foliage=new T.InstancedMesh(new T.SphereGeometry(1,7,4),new T.MeshStandardMaterial(),leaves.length)
  const leaf=new T.Object3D()
  leaves.forEach(([x,h,z,a,i],index)=>{
   leaf.position.set(x,h+base,z)
   leaf.rotation.set(.32+.29*(i%4),a,0,'YXZ')
   leaf.scale.set(.048,.14+.023*(i%3),.014)
   leaf.updateMatrix()
   foliage.setMatrixAt(index,leaf.matrix)
   foliage.setColorAt(index,new T.Color([0x335d39,0x658447,0x42703d][i%3]))
  })
  scene.add(foliage)
 }
}
// 163307 02:06–02:11. Two doorways face the lift. Only the corridor
// was filmed. Keep the interior inaccessible and use the existing street
// facade for the provisional rear limit.
export const thirdRoom={west:-9.78,east:.38,front:39.16,back:44.2}
export function thirdRoomShell(b){
 const {west,east,front,back}=thirdRoom
 const w=east-west,d=back-front,x=(west+east)/2,z=(front+back)/2
 const wall=0xaaa59b,wood=0x965332,trim=0xc49567,dark=0x544238
 // The shared outer wall and window openings are built in guardElevation.
 for(const side of [west+.09,east-.09])b(side,1.66,z,.18,3.32,d,wall)
 b(x,3.34,z,w,.15,d,0xd7d4c9)
 b(x,.015,z,w,.03,d,0xb4aaa0)
 const face=(u,y,width,height,c,offset=0,depth=.18)=>b(u,y,front+offset,width,height,depth,c)
 const panel=(l,r)=>{
  const u=(l+r)/2
  face(u,1.66,r-l,3.32,wall,.09)
  face(u,.065,r-l,.13,0x706961,-.014,.032)
  for(const h of [.67,1.34,2.01,2.68])face(u,h,r-l,.012,0x827d74,-.005,.012)
 }
 panel(west,-6.53)
 panel(-5.35,-4.55)
 panel(-3.44,east)
 for(const [l,r] of [[-6.53,-5.35],[-4.55,-3.44]]){
  const u=(l+r)/2,width=r-l
  face(u,2.87,width,.9,wall,.09)
  for(const a of [l+.045,r-.045])face(a,1.22,.09,2.44,trim,.055,.24)
  face(u,2.41,width,.1,trim,.055,.24)
  face(u,1.18,width-.18,2.36,wood,.14,.058)
  face(u,1.68,width-.37,1.04,0x637480,.104,.026)
  for(const h of [.17,1.07,2.24])face(u,h,width-.26,.065,trim,.093,.034)
  if(l===-4.55){
   face(u,1.68,.065,1.04,wood,.077,.04)
   for(const side of [-1,1])face(u+side*.18,.59,.29,.74,0x813e26,.097,.038)
  }
  face(r-.21,1.04,.047,.31,0xd5b887,.042,.09)
  face(r+.17,2.31,.28,.135,dark,-.025,.05)
 }
 // Notice case, illuminated marker, timeline and counter.
 face(-4.95,1.52,.62,1.19,0x605e62,-.044,.085)
 face(-4.95,1.52,.55,1.1,0xc7d2c5,-.092,.022)
 for(let i=0;i<10;i++)face(-4.95,1.92-i*.084,.43,.016,0x797e80,-.106,.01)
 face(-4.95,.77,.44,.16,0xa8f2cd,-.063,.09)
 face(-1.61,1.64,3.33,1.14,ivory,-.042,.078)
 face(-1.61,2.08,3.33,.27,0x62495a,-.088,.035)
 for(let j=0;j<8;j++){
  const a=-3.05+j*.41
  face(a,1.72,.22,.33,j%2?0x938980:0x786e65,-.09,.035)
  for(let i=0;i<4;i++)face(a,1.44-i*.068,.28,.021,metal,-.09,.03)
 }

 // 02:06: posters continue past the counter to the copier.
 for(let i=0;i<4;i++){
  const a=-9.27+i*.68
  face(a,1.69,.53,.98,i%2?0xdbdbcb:0xc6cfc8,-.09,.032)
  face(a,2.04,.42,.071,i%2?0xa94c41:0x514862,-.113,.015)
  for(let j=0;j<7;j++)face(a,1.36+j*.084,.39,.016,metal,-.114,.014)
 }
 for(const x of [-8.3,-5.03,-1.73])b(x,3.15,37.22,1.18,.06,.14,0xfff8de)
 for(let j=0;j<3;j++)b(-6.52,3.02,front-.27-j*.086,6.17,.058,.058,metal)
 face(-7.86,2.83,1.21,.42,ivory,-.06,.06)
 for(let j=0;j<4;j++)b(-8.93,.24+j*.176,38.24,.04,.025,.51,metal)
 b(-9.23,1.19,38.22,.58,.18,.58,0x505050)
 b(-9.25,1.32,38.22,.49,.08,.45,0xa8aaab)
 // Close the recess between the copier and the end of the counter.
 b(-9.28,.43,front-.29,.86,.86,.56,wood)
 b(-9.28,.88,front-.29,.86,.04,.56,ivory)

 for(let i=0;i<2;i++){
  const u=-2.9+i*1.85
  face(u,2.57,.14,.19,metal,-.115,.23)
  face(u,2.5,.12,.04,ivory,-.15,.17)
 }
 b(-7.82,.86,front-.34,2.14,.075,.62,0x863e31)
 b(-7.82,.54,front-.51,2.04,.57,.07,wood)
 for(const a of [-8.82,-6.82])b(a,.42,front-.36,.08,.84,.51,wood)
 for(let i=0;i<4;i++)b(-8.38+i*.36,.99,front-.34,.27,.18,.24,i%2?ivory:trim)
}
export function eastStudy(b,start,end){
 // The light fittings sit above the wash corridor replacement.
 const span=end-start
 for(let j=0;j<5;j++){
  const x=start+(j+.5)*span/5
  b(x,2.92,33.33,1.32,.08,.12,0xfff8e1)
  b(x,2.87,33.33,1.18,.03,.074,0xffffec)
 }
}

// 162848 00:34–00:44, 00:51–00:56 and 01:04–01:15.
// Street side only. The lower screen bays line up with the west stair,
// but the depth of the space between the two screens is not measured.
// 162848 00:52–55. One recessed window bay directly above the bicycles.
function bikeGallery(b,l,r,y,south,front,upper){
 const w=r-l,x=(l+r)/2,steel=0x9891ad,stone=0x9c9990
 const back=south+.83
 for(const u of [l,r])b(u,y+1.66,south+1.09,.12,3.32,2.16,stone)
 b(x,y+.61,back,w,1.22,.2,0xc5bca9)
 b(x,y+2.05,back,w,1.66,.14,0x969b94)
 for(let j=0;j<=7;j++)b(l+j*w/7,y+2.05,back+.09,.046,1.68,.061,metal)
 b(x,y+1.22,back+.1,w,.066,.12,ivory)
 b(x,y+3.11,back,w,.46,.25,stone)
 b(x,y+3.34,south+1.47,w,.065,1.59,ivory)
 b(x,y-.11,front,w,.65,.38,stone)
 for(let j=0;j<4;j++)b(x,y+.4+j*.246,front-.055,w,.032,.039,steel)
 for(let j=0;j<=5;j++){
  const u=l+j*w/5
  for(const side of [-1,1])b(u+side*.064,y+.67,front-.055,.029,.96,.041,steel)
 }
 if(upper){
  // Thin overhead bars run back into the opening, above the handrail.
  for(let j=0;j<=22;j++)b(l+j*w/22,y+2.42,south+1.54,.026,.048,1.41,0xb5b5b1)
  b(x,y+2.42,front,w,.055,.037,ivory)
  return
 }
 for(const u of [x-1.56,x+1.56]){
  b(u,y+3.29,south+1.58,.68,.04,.16,stone)
  b(u,y+3.262,south+1.58,.57,.02,.093,ivory)
 }
 const u=l+1.31,z=front-.55
 b(u,y+.65,z,.98,1.05,.56,ivory)
 b(u-.09,y+.63,z+.286,.7,.8,.024,metal)
 for(let j=0;j<=16;j++)b(u-.44+j*.044,y+.63,z+.31,.015,.81,.026,ivory)
 for(const sign of [-1,1])b(u+sign*.34,y+.06,z,.083,.12,.62,metal)
 b(u-.55,y+1.73,z,.063,2.35,.062,ivory)
 b(u-.38,y+.56,z,.36,.065,.062,ivory)
 b(u-.55,y+2.91,z-.32,.064,.064,.7,ivory)
}

export function westStreetFacade(b,level,left,right,south){
 const post=0x9c9990,edge=0xbdbab0,rail=0x65578b
 const front=south+2.24,y=level*3.7
 const cuts=[left,-59.48,-51.08,-48.81,-43.39,-37.15,-30.6,right]
 const width=right-left,center=(left+right)/2
 b(center,y-.18,south+1.25,width,.37,2.51,post)
 b(center,y+3.54,south+1.25,width,.32,2.51,edge)
 for(const x of cuts){
  b(x,y+1.68,front-.19,.49,3.37,.69,post)
  b(x,y+3.18,south+1.09,.49,.41,2.17,post)
  for(let j=1;j<5;j++)b(x,y+j*.704,front-.19,.495,.012,.696,0x736e65)
 }
 for(let i=1;i<cuts.length;i++){
  const l=cuts[i-1]+.245,r=cuts[i]-.245,x=(l+r)/2,w=r-l
  if(i===6&&(level===1||level===2)){
   bikeGallery(b,l,r,y,south,front,level===2)
   continue
  }
  const screen=level<4&&(i===2||i===3||i===5||level===2&&i===4)
  // 162848 01:13.6. The rail above the single screen is in line
  // with the two condensers below. Adjacent screens continue higher.
  if(level===3&&i>=2&&i<=5){
   b(x,y+3.31,front+.23,w+.49,.25,.58,post)
   b(x,y+3.45,front+.48,w+.49,.07,.13,edge)
   b(l-.245,y+3.11,front+.12,.35,.22,.77,post)
  }
  if(level===3&&i===4){
   b(x,y+1.65,south+.11,w,3.3,.2,0x726e65)
   b(x,y+1.84,south+.23,w-.32,2,.05,0x828b87)
   for(let j=0;j<=6;j++)b(l+.16+j*(w-.32)/6,y+1.84,south+.28,.046,2,.054,ivory)
   b(x,y+.08,front,w,.24,.28,post)
   for(let j=0;j<4;j++)b(x,y+.36+j*.257,front,w,.036,.046,0xada8b8)
   for(let j=0;j<=6;j++)for(const sign of [-1,1])
    b(l+j*w/6+sign*.054,y+.66,front,.027,.965,.05,0xada8b8)
   b(x,y+3.33,south+1.3,w,.081,2.35,ivory)
   b(x,y+3.19,south+2.49,w,.34,.24,post)
   continue
  }
  // 162848 01:12.98. The open bay sits below one screened floor.
  if(level===1&&i===4){
   const wall=south+.85
   const steel=0x9696ae,unit=0xe8e4d4
   b(x,y+.44,wall+.16,w,.88,.32,post)
   b(x,y+1.91,wall+.09,w,2.06,.17,0xb7bdb3)
   for(let k=0;k<=6;k++)b(l+w*k/6,y+1.91,wall+.2,.053,2.07,.08,metal)
   b(x,y+3.15,wall+.19,w,.43,.39,post)
   b(x,y+3.36,south+1.69,w,.06,1.04,ivory)
   b(x,y-.14,front,w,.64,.34,post)
   for(let j=0;j<4;j++)b(x,y+.39+j*.232,front,w,.036,.044,steel)
   for(let j=0;j<=5;j++)b(l+w*j/5,y+.63,front,.044,.92,.049,steel)
   for(const sign of [-1,1]){
    const u=x+sign*(w/2-.79)
    b(u,y+.48,front-.49,.88,.73,.54,unit)
    b(u-.095,y+.44,front-.209,.59,.52,.03,metal)
    for(let j=0;j<=13;j++)b(u-.38+j*.044,y+.44,front-.184,.013,.52,.022,ivory)
    for(let j=0;j<4;j++)b(u-.095,y+.2+j*.16,front-.18,.59,.013,.02,ivory)
    for(const d of [-.3,.3])b(u+d,y+.07,front-.49,.08,.14,.59,metal)
    b(x+sign*1.03,y+3.3,south+1.69,.74,.056,.16,edge)
    b(x+sign*1.03,y+3.265,south+1.69,.66,.024,.084,ivory)
   }
   b(l+.29,y+1.47,wall+.46,.082,2.68,.084,ivory)
   b(l+.29,y+.18,south+1.54,.082,.082,.5,ivory)
   continue
  }
  // The two stair floors already have a through-screen in westStair.
  // Return the street columns to its edges instead of covering the
  // openings with a second lattice and an opaque backing.
  if(i===2&&(level===1||level===2)){
   const inset=45.60,back=front-.19-.69/2
   for(const u of [l-.12,r+.12])
    b(u,y+1.68,(back+inset)/2,.24,3.36,back-inset,post)
   continue
  }
  if(screen){
   // Square cells, dark returns behind the pale concrete face.
   const n=Math.round(w/.225),rows=15
   b(x,y+1.68,front-.32,w,3.36,.12,0x232426)
   for(let j=0;j<=n;j++){
    const u=l+j*w/n
    b(u,y+1.68,front-.084,.081,3.36,.19,0x2a2926)
    b(u,y+1.68,front+.021,.084,3.36,.022,0xd1cec4)
   }
   for(let j=0;j<=rows;j++){
    const h=y+j*3.36/rows
    b(x,h,front-.084,w,.082,.19,0x232321)
    b(x,h,front+.021,w,.085,.022,0xd1cec4)
   }
   continue
  }
  b(x,y+1.72,south+.048,w,2.11,.096,0x637480)
  for(let j=0;j<=6;j++)b(l+w*j/6,y+1.72,south+.125,.057,2.12,.059,ivory)
  for(const h of [.68,2.07,2.77])b(x,y+h,south+.13,w,.061,.057,ivory)
  b(x,y+3.32,south+1.32,1.27,.062,.19,0xf8f5dc)
  b(x,y+.092,front,w,.182,.23,post)
  for(const h of [.38,.64,.9,1.14])b(x,y+h,front,w,.044,.045,rail)
  const posts=Math.ceil(w/1.26)
  for(let j=0;j<=posts;j++)b(l+j*w/posts,y+.65,front,.058,1.02,.059,rail)
  if(level===2&&i>=4){
   for(let j=0;j<Math.floor(w/.15);j++)b(l+.09+j*.15,y+2.33,front,.028,2.01,.21,0xb1b6bb)
  }
  if(i>=5&&level<4){
   b(l+1.09,y+2.35,south+.47,.92,.66,.57,ivory)
   for(let j=0;j<9;j++)b(l+1.06,y+2.12+j*.057,south+.77,.7,.019,.029,metal)
   for(const side of [-1,1])b(l+1.09+side*.32,y+1.98,south+.45,.052,.072,.83,metal)
  }
 }
}
