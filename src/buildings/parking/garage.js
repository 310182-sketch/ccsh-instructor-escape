import {westBay} from '../../environment/west-bay.js'
import {westGrade} from '../../environment/west-grade.js'
import {approach,approachY} from '../../routes/west-profile.js'
import {carOpening,ramps,carRoofStart,bikeDrain} from './vehicle-entry.js'
import {aggregate} from '../../materials/finishes.js'
import * as T from 'three'

// B1 and B2 are placed below the campus relative to the lift.
const endGuard=-24.79
// Provisional five spans from 162848 01:54–02:15, shared by both decks.
const carPiers=[5,12,19,26,33,40]
// Three paired uprights between returns (100416 00:02 and 162848 01:48).
// Allow four pitches per opening. Keep the B2 stall survey independent.
export const westParkingPiers=[5,10.5,16,21.5,27,32.5]
const westBays=westParkingPiers.slice(1).map((hi,i)=>[westParkingPiers[i],hi])
const parkingGrid=[-20,-15,-10,-5,0,...carPiers,45,50]
// 100416 00:04–08: estimate from the relative spans of jambs and hydrant pier.
const drainStation=-3.56-ramps[0].end
export const entryPier=drainStation-7.30
// 100416 00:05–09 and 162848 01:42–44. See west355-fit.py.
// Only the first bay projects farther over the ramp.
const entryEdge=ramps[0].z-40.8-2.51
const entryPipe=entryEdge-.21
const stallEnd=westParkingPiers.at(-1),guardX=4.82
export const pipePier=(entryPier+stallEnd)/2
export function garage(){
 const room=new T.Group(), cube=new T.BoxGeometry(), tube=new T.CylinderGeometry(1,1,1,16)
 const helmet=new T.SphereGeometry(1,12,8)
 const wheel=tube.clone().rotateX(Math.PI/2)
 const concrete=new T.BoxGeometry(),fixture=new T.BoxGeometry()
 const groups=new Map()
 function part(x,y,z,w,h,d,c,shape=cube,rz=0){
  if(shape===cube&&[0xe2f9e4,0xfff9dc,0xfffbe8,0xfffee3,0xf9faf4,0xffffeb].includes(c))shape=fixture
  if(shape===cube&&[0x888783,0x908b82,0x696355,0xe6e2db].includes(c))shape=concrete
  const matrix=new T.Matrix4().makeRotationZ(rz).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
  if(!groups.has(shape))groups.set(shape,[])
  groups.get(shape).push([matrix,c])
  return matrix
 }
 const gray=0x888783,white=0xe6e2db,red=0xa43622,rail=0x665782
 // After the -90 degree rotation, x points south, z points west.
 // 02:57–03:00 the lobby spans the car lane. Turning left from
 // the lift aligns the view with the ramp, not the stair axis.
 const trim=0x494952,ochre=0xd0a135,iron=0x424744,scarlet=0x912529
 const west=-3.56-carRoofStart+1.36,east=-36,len=west-east,mid=(west+east)/2
 // Cut the B2 stair apron out of the slab instead of stacking two floors.
 for(const [lo,hi] of [[east,-3.73],[-1.71,west]])part(1,-.12,(lo+hi)/2,20,.24,hi-lo,gray)
 part(2.5,-.12,-2.72,17,.24,2.02,gray)
 part(-8.455,-.12,-2.72,1.09,.24,2.02,gray)
 // World (x,z) maps to garage (z,x) about (-3.56,40.8).
 const l=-3.56-carOpening.east,h=-3.56-carOpening.west
 const n=carOpening.north-40.8,s=carOpening.south-40.8
 // Narrow ramp stays open to daylight as far as its transverse drain.
 const drain=drainStation
 const carRoof=-3.56-carRoofStart
 // Replace only the roof strip below the side-gate walk. Local x = world z - 40.8.
 const lo=-3.56-approach.right,hi=-3.56-approach.left
 const join=approach.toe+(-.055+approach.skin-approach.low)*(approach.crest-approach.toe)/(approach.high-approach.low)-40.8
 const underside=(a,b)=>{
  const y=approachY(a+40.8),v=approachY(b+40.8)
  const m=part((a+b)/2,6.2+(y+v)/2-approach.skin-.115,(lo+hi)/2,b-a,.23,hi-lo,gray)
  m.elements[1]=v-y
 }
 underside(-9,join)
 // Close the two triangular reveals between the sloped slab and level ceiling.
 const revealProfile=new T.Shape()
 revealProfile.moveTo(-9,approachY(31.8)+6.2-approach.skin-.23)
 revealProfile.lineTo(join,5.915)
 revealProfile.lineTo(-9,5.915)
 revealProfile.closePath()
 const cheek=new T.ExtrudeGeometry(revealProfile,{depth:.08,bevelEnabled:false})
 for(const offset of [lo-.08,hi])part(0,0,offset,1,1,1,gray,cheek)
 part((join+11)/2,6.03,(lo+hi)/2,11-join,.23,hi-lo,gray)
 // Keep the slab under the tiles horizontal. Only the strip beyond
 // the exposed plinth descends with the path.
 const curb=westBay.groundCut-40.8,crest=-3.56-westBay.pathCrest
 for(const [a,b] of [[east,lo],[hi,crest]])part(2.5,6.03,(a+b)/2,17,.23,b-a,gray)
 const terrace=-3.56-westBay.wall
 part((curb-6)/2,6.03,(crest+terrace)/2,curb+6,.23,terrace-crest,gray)
 // Stop the deck behind the slotted wall and the recessed planter,
 // not at the kerbs. Otherwise its edge hangs over both lower reveals.
 const slotBack=ramps[0].z-40.8-ramps[0].half-.57
 const bedBack=ramps[0].z-40.8+ramps[0].half+.86
 // The edge below the south planter descends to the street together
 // with its paving. Leaving this slab flat exposes it above the soil.
 function planterDeck(a,b,inner=bedBack){
  const y0=westGrade(-3.56-a,51),y1=westGrade(-3.56-b,51)
  const deck=part((inner+11)/2,6.03+(y0+y1)/2,(a+b)/2,11-inner,.23,b-a,gray)
  deck.elements[9]=y1-y0
 }
 for(const [a,b] of [[h,carRoof],[carRoof,west]]){
  const inner=a===h?-6:3.1
  if(a===carRoof)part(-4.55,6.03,(a+b)/2,2.9,.23,b-a,gray)
  part((inner+slotBack)/2,6.03,(a+b)/2,slotBack-inner,.23,b-a,gray)
  planterDeck(a,b)
 }
 for(const [a,b] of [[-6,n],[s,11]]){
  const stop=b===11?drain:h
  const end=b===11?bedBack:b
  part((a+end)/2,6.03,(l+stop)/2,end-a,.23,stop-l,gray)
 }
 part((s+slotBack)/2,6.03,(drain+h)/2,slotBack-s,.23,h-drain,gray)
 part((bedBack-6)/2,6.03,(l+terrace)/2,bedBack+6,.23,l-terrace,gray)
 planterDeck(crest,terrace,curb)
 planterDeck(terrace,drain)
 planterDeck(drain,h)
 for(const [a,b] of [[east,-3.82],[3.82,lo],[hi,west]])part(-7.5,6.03,(a+b)/2,3,.23,b-a,gray)
 // Tapered body and glazing, shared between the two orientations.
 const shells=new Map()
 function shell(name,profile,depth,dir){
  const key=name+dir
  if(!shells.has(key)){
   const shape=new T.Shape(profile.map(([x,y])=>new T.Vector2(x,y)))
   const g=new T.ExtrudeGeometry(shape,{depth,bevelSegments:2,bevelSize:.045,bevelThickness:.07,steps:1})
   g.translate(0,0,-depth/2)
   if(dir<0)g.rotateY(Math.PI)
   shells.set(key,g)
  }
  return shells.get(key)
 }
 // 02:39: the lower parking bays continue beyond the guard, between
 // tall piers. The far wall is a visual limit, not an inferred exit.
 for(const z of [-28,-33]){
  for(const x of [-3.38,3.42,8.59])part(x,2.97,z,.63,5.94,.55,white)
  part(1,5.71,z,20,.4,.48,white)
  // 02:38–02:42. Leave the near bay empty below the guard.
  // Looking diagonally across the lane, the far white car faces south.
  car(-6.12,z===-33?-31.65:-29.32,1,z===-33?white:0x252733)
  car(z===-28?5.23:6.34,z-1.32,-1,0x1d2228)
  if(z===-33)car(6.34,z+1.26,-1,0x32343a)

  for(const side of [-1,1]){
   part(side*6.15,.016,z,5.32,.014,.056,white)
   part(side*6.15,.016,z-2.5,5.32,.014,.056,white)
  }
  // 03:39. Additional drops on the north piers and a suspended
  // light above the end bay. Do not infer another exit from its glow.
  pipe([-3.38,0,z+.32],[-3.38,5.58,z+.32],.033,scarlet)
  part(-3.38,1.38,z+.37,.196,.25,.09,red)
  part(-3.38,1.41,z+.43,.062,.053,.041,0xff3622,fixture)
  if(z===-28){
   for(const x of [-.36,.36])pipe([x,4.69,z],[x,5.53,z],.015,iron)
   part(0,4.63,z,1.08,.12,.12,0xe2f9e4)
  }
  const lamp=new T.PointLight(0xffefde,6,8)
  lamp.position.set(1.55,4.72,z);room.add(lamp)
 }
 // 02:39.7–02:43. Red main against the north wall, with an offset
 // above the white car. The bright reveal is not a traversable exit.
 bends([[-8.74,3.63,-14],[-8.74,3.63,-30.6],[-8.74,3.23,-30.6],[-8.74,3.23,-35.72]],.07,scarlet)
 for(const z of [-20,-25,-28,-33]){
  bends([[-8.74,3.63,z],[-8.74,4.18,z],[-8.45,4.18,z],[-8.45,5.78,z]],.047,red)
  part(-8.7,3.63,z+.15,.19,.18,.09,trim,wheel)
 }
 part(-3.91,1.18,-35.77,1.05,2.36,.17,0x455548)
 part(-4.15,1.09,-35.67,.43,2.17,.045,0xe2f9e4)
 part(-3.92,2.46,-35.65,.52,.16,.04,0x6cc99a,fixture)
 const farCarLight=new T.PointLight(0xffefed,8,6)
 farCarLight.position.set(-4.51,3.84,-31.8);room.add(farCarLight)
 const reveal=new T.PointLight(0xedffe4,12,6)
 reveal.position.set(-4.2,1.65,-35);room.add(reveal)
 part(3.42,1.17,-27.69,.52,.59,.12,0x888783)
 part(3.42,1.19,-27.616,.41,.48,.035,0xaaaa96)
 part(3.53,1.15,-27.59,.038,.062,.012,0xe2f9e4)
 for(const x of [3.27,3.51])pipe([x,.03,-27.64],[x,.9,-27.64],.031,iron)
 for(const z of [-26,-31,-34])part(.94,.015,z,.21,.014,.29,0x333536)
 // Deep transverse beams below B1 separate the pairs of parking spaces.
 // B2 end supports stop at the slab. The aisle above continues to the guard.
 for(const x of [-3.38,3.42])part(x,1.41,-25,.71,2.82,.57,white)
 for(const z of [-20,-15]){
  pipe([-3.38,0,z+.42],[-3.38,5.58,z+.42],.033,scarlet)
  part(-3.38,1.38,z+.46,.196,.25,.09,red)
  part(-3.38,1.39,z+.514,.058,.061,.022,0xff2529,fixture)
  const lamp=new T.PointLight(0xffefde,4,5)
  lamp.position.set(5,2.31,z+1);room.add(lamp)
 }
 for(const z of [-25,...parkingGrid]){
  part(7.15,2.62,z,7.65,.4,.56,white)
  if(z!==0)part(-6.18,2.69,z,5.46,.31,.53,white)
 }
 part(7,2.96,(stallEnd+endGuard)/2,8,.28,stallEnd-endGuard,gray)
 // The B1 approach ends at the far lip. Preserve slab under both side walls.
 const cut=bikeDrain.apron+bikeDrain.depth,half=ramps[0].half
 const center=ramps[0].z-40.8
 part((11+entryEdge)/2,2.96,(drain-cut+entryPier)/2,11-entryEdge,.28,drain-cut-entryPier,gray)
 for(const [a,b] of [[entryEdge,center-half],[center+half,11]])
  part((a+b)/2,2.96,drain-cut/2,b-a,.28,cut,gray)
 // 02:54–03:01. Dark tiled crossing lit by the stair doorway.
 const landing=new T.Mesh(new T.BoxGeometry(9,.28,7.64),new T.MeshStandardMaterial({
  color:0x73767a,roughness:.32,metalness:.08
 }))
 landing.position.set(-1.5,2.96,0);landing.receiveShadow=true;room.add(landing)
 for(const x of [-3.55,-2.63])part(x,5.49,0,.05,.12,7.62,0x696863)
 for(let i=0;i<20;i++)part(-3.09,5.45,-3.61+i*.38,.92,.037,.038,0x555653)
 for(const z of [-3.26,-1.35,1.35,3.26]){
  part(-3.09,5.42,z,1.07,.042,.049,0x565650)
  part(-2.595,5.49,z,.018,.085,.26,0xc6a84c)
  for(const x of [-3.6,-2.58])part(x,5.68,z,.018,.54,.018,trim)
 }
 for(const z of [-2.72,2.72]){
  part(-4.4,5.69,z,.23,.05,1.25,0xfffbe8)
  const stairLamp=new T.PointLight(0xf4f7ff,z>0?8.5:1.8,5)
  stairLamp.position.set(-5.18,5.37,z);room.add(stairLamp)
 }
 part(11,3,mid,.16,6,len,white)
 for(const [a,b] of [[east,-3.82],[3.82,lo],[hi,west]])part(-9,3,(a+b)/2,.16,6,b-a,white)
 part(1,3,east,20,6,.2,white)
 for(const y of [2.64,5.63]){
  part(-4.3,y,0,1.1,.08,.22,0xfffee3)
  const light=new T.PointLight(0xfffcf4,y>3?4:8,7)
  light.position.set(-4.3,y-.11,0);room.add(light)
 }
 for(let j=1;j<15;j++)part(-6+j*.6,3.101,0,.007,.002,7.58,0x525458)
 for(let j=-6;j<=6;j++)part(-1.5,3.101,j*.6,8.97,.002,.007,0x525458)
 for(const z of [-3.81,3.81]){
  for(let j=0;j<4;j++)part(-1.5,3.34+j*.25,z,9,.05,.05,rail)
  for(let i=0;i<=8;i++)part(-5.94+i*1.11,3.65,z,.058,1.11,.058,rail)
  for(const h of [1.65,4.55])part(-7.5,h,z,3,3,.17,white)
 }
 for(const [lo,hi] of [[endGuard,-3.81],[3.81,stallEnd]]){
  const z=(lo+hi)/2
  for(let j=0;j<4;j++)part(3.08,3.34+j*.25,z,.031,.031,hi-lo,0x463e58)
  const intervals=Math.ceil((hi-lo)/(hi<0?1.48:1.2))
  for(let i=0;i<=intervals;i++)for(const offset of [0,.11])
   part(3.08,3.65,lo+(hi-lo-.11)*i/intervals+offset,.036,1.11,.035,0x463e58)
  part(3.08,4.21,z,.058,.057,hi-lo,0x41394e)
  if(hi<0){
   // 03:35.8. Thin slab edge in front of the deeper cross beams.
   part(3.03,2.943,z,.09,.314,hi-lo,white)
   part(3.54,2.72,z,.31,.2,hi-lo,white)
  }else part(3.24,2.71,z,.5,.27,hi-lo,white)
 }
 // 03:36.3. Drop on the cheek at the east end of the crossing.
 for(const x of [3.13,3.27]){
  bends([[x,3.15,-4.73],[x,5.14,-4.73],[x,5.14,-5.46],[2.06,5.14,-5.46],[2.06,5.23,-5.46]],.039,scarlet)
  for(const h of [3.42,4.48])part(x,h,-4.81,.08,.05,.16,iron)
 }
 for(const z of [-7.42,-12.42]){
  // The fittings are behind the silhouettes, not between the guard and bikes.
  part(5.16,5.71,z,.21,.07,2.1,0xfffbe8)
  const light=new T.PointLight(0xfff9f2,11,5.8)
  light.position.set(5,5.46,z);room.add(light)
  bends([[2.32,5.19,z+.36],[3.87,5.19,z+.36],[3.87,5.35,z+.36],[5.88,5.35,z+.36]],.032,ochre)
  for(const x of [3.02,4.76])pipe([x,x<3.87?5.19:5.35,z+.36],[x,5.92,z+.36],.012,iron)
 }
 for(const z of [-10,-15,-20]){
  // The slab cantilevers over the south stalls. Services hang below the beams.
  for(const x of [4.88,6.81,8.64]){
   pipe([x,2.21,z+.39],[x,2.82,z+.39],.013,iron)
   part(x,2.21,z+.39,.054,.048,.32,trim)
  }
  for(const dz of [.31,.47])pipe([4.65,2.24,z+dz],[8.79,2.24,z+dz],.026,ochre)
 }
 for(const z of [-20,-15,-10,-5,0,...westParkingPiers,45,50]){
  if(z>l&&z<h){
   for(const [a,b] of [[-6,n],[s,11]])part((a+b)/2,5.76,z,b-a,.35,.43,white)
  }else if(z>entryPier&&z<drain){
   // The two conduits run uninterrupted in the recessed ceiling.
   for(const [a,b] of [[-6,entryEdge],[8,11]])part((a+b)/2,5.76,z,b-a,.35,.43,white)
  }else part(2.5,5.76,z,17,.35,.43,white)
  if(z!==0)part(-7.5,5.76,z,3,.35,.43,white)
  for(const x of [-3.38,3.42]){
   if(z===0)continue
   const ne=x<0&&z<=-10
   if(z<=stallEnd)part(ne?-3.48:x,4.56,z,ne?.91:.68,2.93,ne?.72:.56,white)
  }
  if(z<stallEnd)part(z>=5?9.59:9.98,4.56,z,z>=5?2.82:2,2.92,.48,white)
  if(z<=stallEnd)part(7,5.47,z,.23,.06,1.6,0xfffbe8)
 }
 for(const z of parkingGrid){
  for(const x of [-3.38,3.42]){
   // 03:14–03:15. Wide return beside the empty numbered stall.
   if(x>0&&z===-5){
    part(3.68,1.41,-5.21,1.23,2.82,1.02,white)
    part(3.048,.44,-5.16,.031,.086,.19,0x757671)
    part(3.046,1.57,-5,.033,.19,.24,0xceccc3)
    pipe([3.75,.08,-4.65],[3.75,2.45,-4.65],.032,ochre)
    continue
   }
   const columnZ=x<0&&z===45?44.03:x<0&&z>l&&z<h?l-.32:z
   const northEast=x<0&&z<=-10
   if(x>0||z!==0)part(northEast?-3.48:x,1.55,columnZ,northEast?.91:.71,3.1,northEast?.72:.57,white)
   if(x>0||z!==0)part(x-Math.sign(x)*.38,1.43,columnZ,.06,.18,.12,red)
  }
  if(z%10===0||z===12||z===26)part(z>l&&z<h?s+.5:.87,5.46,z,.23,.06,1.6,0xfffbe8)
  if(z%10===0||z===12||z===26){
   const lamp=new T.PointLight(0xf7f8ff,z===40||z===-20?8:14,10)
   lamp.position.set(3.95,5.38,z);room.add(lamp)
  }
 }
 // Pale worn centre strip, flanked by double tyre marks and small grates.
 // Keep the crossing clear of the longitudinal tracks visible farther east.
 for(const [lo,hi] of [[east,-4.2],[6.7,west]]){
  const center=(lo+hi)/2
  for(const x of [-1.53,1.53])part(x,.011,center,.045,.01,hi-lo,0xbab7ae)
  for(const x of [-.85,.85]){
   for(let z=lo+1;z<hi;z+=3)part(x,.018,z,.25,.009,.15,trim)
  }
 }
 // 03:26–03:29. Overhead mains are separate from the B1 guard.
 function pipe(a,b,r,c){
  const [x,y,z]=a,[dx,dy,dz]=b.map((v,i)=>v-a[i])
  const length=Math.hypot(dx,dy,dz)
  part(x+dx/2,y+dy/2,z+dz/2,r,dz?r:length,dz?length:r,c,dz?wheel:tube,dx?Math.PI/2:0)
 }
 function bends(pts,r,c){
  for(let i=1;i<pts.length;i++){
   pipe(pts[i-1],pts[i],r,c)
   if(i<pts.length-1)part(...pts[i],r*1.12,r*1.12,r*1.12,c,helmet)
  }
 }
 for(const [x,y,r,c] of [[2.06,5.23,.067,scarlet],[2.32,5.19,.047,ochre],[-1.62,5.35,.029,ochre]]){
  // Route services round the exposed B2 ramp, with hangers on solid slab.
  const side=s+.95+(x+1.62)*.16
  bends([[x,y,east],[x,y,l-.64],[side,y,l-.64],[side,y,drain]],r,c)
  for(let z=-14;z<drain;z+=4){
   const u=z>l-.64?side:x
   pipe([u,y,z],[u,5.94,z],.012,iron)
   part(u,y,z,r+.018,r+.018,.065,iron,wheel)
  }
 }
 // A pair of red risers and transverse drops visible from the lower aisle.
 for(const z of [-10.42,5.34,19.34]){
  bends([[2.06,5.23,z],[-2.78,5.23,z],[-2.78,4.97,z],[-3.38,4.97,z],[-3.38,.00,z]],.044,scarlet)
  for(const y of [.4,2.28,4.45])part(-3.38,y,z,.064,.06,.064,iron,tube)
  part(-3.24,1.51,z,.27,.055,.06,red)
  part(-3.07,1.51,z,.07,.14,.15,red)
  part(-3.026,1.51,z,.025,.034,.034,0xff3022,fixture)
 }
 for(const z of [-8.6,6.44,16.44]){
  bends([[-.44,4.96,z],[-2.68,4.96,z],[-2.68,4.54,z],[-8.81,4.54,z],[-8.81,1.14,z],[-8.96,1.14,z]],.031,iron)
  bends([[2.32,5.19,z+.15],[2.32,5.04,z+.15],[-1.62,5.04,z+.15],[-1.62,5.35,z+.15]],.026,ochre)
  part(-.86,5.04,z+.15,.078,.16,.078,scarlet,tube,Math.PI/2)
 }
 // 03:33. End bay beyond the last pair of columns.
 // A recessed end wall and jambs rather than a panel across the aisle.
 part(0,1.57,east+.14,5.8,3.14,.12,0x262b2b)
 for(const x of [-2.9,2.9])part(x,2.95,east+.39,.54,5.9,.64,white)
 for(let j=0;j<18;j++)part(0,.14+j*.17,east+.217,5.28,.025,.045,0x333636)
 part(0,3.31,east+.29,6.1,.35,.53,white)
 part(0,3.08,east+.57,1.22,.24,.08,0xffffea)
 for(const z of [-20,-10,12,33]){
  part(0,5.12,z,6.9,.29,.47,white)
  part(0,4.93,z,1,.085,.2,0xffffeb)
 }
 // The west ramp is a continuous slab shared with the exterior.
 for(const x of [-6,7])part(x,1.41,west,Math.abs(x)*2-6,2.82,.12,white)
 // 162848 03:19–03:26. The storage recess is bounded by the pier
 // beside stall 32 and the projecting west cheek of the lift.
 part(-4.87,1.42,4.98,2.4,2.84,.53,white)
 part(-4.57,2.61,3.38,2.86,.42,2.72,white)
 part(-5.95,1.19,3.24,.08,2.38,2.92,0x898a81)
 for(const z of [3.6,4.04]){
  part(-5.87,1.23,z,.1,.28,.17,trim)
  part(-5.85,.56,z,.055,1.12,.054,trim)
 }
 // Low cart with four casters, tubular handle and two collection bins.
 part(-3.91,.145,4.19,.77,.082,.66,0x292d2b)
 for(const x of [-4.18,-3.64])for(const z of [3.96,4.42])
  part(x,.071,z,.068,.068,.049,trim,wheel)
 for(const z of [3.92,4.46]){
  part(-4.24,.52,z,.035,.82,.035,0xbbbdb9)
  part(-4.24,.95,z,.048,.06,.052,trim)
 }
 for(const y of [.61,.92])part(-4.24,y,4.19,.033,.033,.56,0xb8bbb7)
 for(const z of [3.49,4.15]){
  part(-4.76,.47,z,.30,.94,.30,0x20242a,tube)
  part(-4.76,.93,z,.324,.08,.324,0x343539,tube)
 }
 for(const x of [-4.72,-4.55,-4.41])part(x,.9,3.49,.14,.16,.28,0xe2aa29,cube,.32)
 for(let j=0;j<4;j++){
  part(-4.76,.164+j*.33,2.51,1.19,.321,.82,0xa7a69e)
  part(-4.16,.297+j*.33,2.51,.047,.035,.855,0xc1bfb8)
 }
 part(-4.76,1.79,2.51,1.13,.93,.79,0xb48a58)
 part(-4.185,1.79,2.51,.025,.92,.07,0xbca07a)
 for(let j=0;j<3;j++)part(-3.84,.038+j*.068,2.46,.51,.066,.51,j===1?red:trim)
 const cone=new T.CylinderGeometry(.052,.185,.72,16)
 part(-3.84,.56,2.46,1,1,1,0xed2615,cone)
 part(-3.84,.731,2.46,.096,.088,.096,white,tube)
 // Stair-side pier, paired extinguishers and wall alarm.
 part(-5.53,1.40,-4.205,.96,2.8,.88,white)
 for(const z of [-4.06,-4.34]){
  part(-4.91,.315,z,.107,.62,.107,red,tube)
  part(-4.91,.635,z,.068,.073,.068,trim,tube)
  part(-4.91,.7,z,.067,.04,.21,trim)
  part(-4.81,.34,z,.016,.22,.114,0xeeeada)
 }
 part(-5.028,1.02,-4.20,.04,.39,.14,red)
 for(const z of [-4.2,5]){
  const x=z<0?-5.024:-2.995
  part(x,1.69,z,.08,.13,.13,red)
  part(x,1.56,z+.16,.07,.094,.16,0xb5a07f)
 }
 part(-3.51,1.85,4.69,.37,.49,.04,0x729caf)
 part(-2.99,2.61,4.94,.08,.17,.17,trim)
 part(-2.98,2.61,5.16,.09,.13,.12,red)
 // 03:27–03:39. Cable ladder along the double-height lane, feeder
 // branches on the north wall and a lower soffit beneath the lobby.
 // 162848 02:54–03:02. The cable ladder must clear the B1 crossing.
 // End each rack on its own suspension pair outside the two guards.
 for(const [lo,hi] of [[east,-3.95],[3.95,l-.32]]){
  for(const x of [-.55,.55])part(x,4.83,(lo+hi)/2,.068,.14,hi-lo,trim)
  for(let z=lo+.1;z<hi-.05;z+=.42)part(0,4.8,z,1.1,.04,.055,trim)
  // 03:27: grouped conduit on one side, red service on the other.
  for(let j=0;j<6;j++)pipe([-.49+j*.054,4.86,lo],[-.49+j*.054,4.86,hi],.024,0x52605a)
  pipe([.33,4.89,lo],[.33,4.89,hi],.054,scarlet)
  // Return above the low crossing at 03:27–03:30.
  if(lo===3.95){
   for(const x of [-.42,.42])pipe([x,4.82,lo],[x,5.88,lo],.018,iron)
   for(const y of [4.98,5.33,5.68])part(0,y,lo,.93,.042,.046,trim)
  }
  const n=Math.ceil((hi-lo)/4)
  for(let i=0;i<=n;i++){
   const z=lo+.08+i*(hi-lo-.16)/n
   for(const x of [-.55,.55])part(x,5.38,z,.029,1.1,.029,trim)
   part(0,4.756,z,1.24,.044,.058,iron)
  }
 }
 // Carry the tray round the south edge with two right-angle returns.
 for(const x of [-.55,.55]){
  const u=s+.68+x
  for(const z of [l-.32])part((x+u)/2,4.83,z,u-x,.14,.068,trim)
  part(u,4.83,(l-.32+drain)/2,.068,.14,drain-l+.32,trim)
 }
 for(let z=l-.32;z<drain;z+=.42)part(s+.68,4.8,z,1.1,.04,.055,trim)
 for(let j=0;j<=6;j++){
  const x=j===6?.33:-.49+j*.054,u=s+.68+x,y=j===6?4.89:4.86
  bends([[x,y,l-.32],[u,y,l-.32],[u,y,drain]],j===6?.054:.024,j===6?scarlet:0x52605a)
 }
 for(const z of [-3.66,3.66]){
  part(-1.51,2.62,z,9,.4,.32,white)
  part(-.12,2.32,z,.73,.19,.13,0xe2f9e4)
  for(const x of [-.36,.11])part(x,2.32,z+.07,.076,.098,.012,0x5ba88b,fixture)
  for(const x of [-.34,.1])part(x,2.47,z,.022,.18,.023,trim)
 }
 // 03:30–03:32. Paired lines under the low crossing, routed below
 // the beam faces with vertical returns to the parking row.
 for(const side of [-1,1]){
  const z=side*3.28
  for(const [x,r] of [[2.43,.026],[2.62,.016]]){
   const y=2.49-(x-2.43)*.23
   bends([[x,2.24,side*4.26],[x,2.24,z],[x,y,z],[x,y,0]],r,ochre)
   for(const t of [1.02,2.86]){
    pipe([x,y,side*t],[x,2.84,side*t],.009,iron)
    part(x,y,side*t,.041,.041,.043,iron,wheel)
   }
  }
  const columnZ=side*4.65
  bends([[2.43,2.24,side*4.26],[2.43,2.24,columnZ],[3.16,2.24,columnZ],[3.16,.24,columnZ]],.031,ochre)
  bends([[-2.53,2.4,0],[-2.53,2.4,z],[-2.53,2.24,z],[-2.53,2.24,side*4.28]],.025,ochre)
  pipe([-2.53,2.24,side*4.28],[2.62,2.24,side*4.28],.023,ochre)
  for(const x of [-2.53,2.43])part(x,2.24,side*4.28,.055,.055,.088,scarlet,wheel)
 }
 for(const z of [-2,2]){
  part(0,2.76,z,1.55,.072,.22,white)
  for(const d of [-.064,.064])part(0,2.694,z+d,.027,1.48,.027,0xfff9dc,tube,Math.PI/2)
  const light=new T.PointLight(0xfff9ea,9,5)
  light.position.set(0,2.6,z);room.add(light)
 }
 // Traffic facing the ramp keeps right. The local X axis points south.
 for(const s of [-1,1]){
  const dir=-s
  const center=4.84-dir*.34
  part(s*1.57,.014,center,.31,.008,1.62,0xdeddd0)
  for(let j=0;j<24;j++)part(s*1.57,.014,center+dir*(.83+j*.04),.85-.035*j,.008,.04,0xdeddd0)
 }
 const returnEdge=entryPipe-.11
 part((returnEdge+6.055)/2,4.46,entryPier-.05,6.055-returnEdge,2.74,.42,white)
 // 100416 00:04–09, 170957 02:23–30. Continuous wall from the drain
 // to the extinguisher. The first recessed bay starts beyond this pier.
 const bayLength=drain-entryPier,bayMid=(entryPier+drain)/2
 part(8.47,4.45,bayMid,.52,2.7,bayLength,white)
 // 00:09. Soffits sit about 0.6 m below the opening crown.
 part(8.47,5.52,bayMid,.93,.78,bayLength,white)
 part((returnEdge+5.8)/2,4.46,drain-.1,5.8-returnEdge,2.74,.2,white)
 part(9.62,4.46,entryPier+.01,2.79,2.74,.5,white)
 part(8.05,3.41,entryPier+.25,.101,.62,.101,red,tube)
 part(8.05,3.71,entryPier+.25,.1,.083,.1,red,helmet)
 part(7.96,3.59,entryPier+.25,.018,.25,.018,trim,tube)
 part(8.05,3.755,entryPier+.25,.15,.09,.1,trim)
 part(8.2,3.95,entryPier+.25,.023,.31,.12,red)
 for(let i=0;i<3;i++)part(8.185,3.876+i*.075,entryPier+.25,.009,.046,.054,white)
 bends([[8.05,3.77,entryPier+.25],[7.93,3.77,entryPier+.25],[7.93,3.54,entryPier+.25]],.016,trim)
 part(8.05,3.57,entryPier+.25,.103,.19,.104,0xb82434,tube)
 part(8.05,3.42,entryPier+.356,.094,.134,.009,white)
 // Solid upper band over the first two railing bays.
 part(entryEdge-.12,5.48,bayMid,.32,.86,bayLength,white)
 part(guardX-.095,5.485,(entryPier+pipePier+.47)/2,.21,.51,entryPier-pipePier-.47,white)
 // 140352: red riser on the left edge, turning over the wall to the ceiling.
 // Valve stubs beneath the horizontal branch on the entry pier.
 for(const x of [5.48,5.7,5.92]){
  pipe([x,4.93,entryPier+.23],[x,5.02,entryPier+.23],.027,red)
  part(x,4.92,entryPier+.23,.043,.038,.043,iron,tube)
 }
 part(5.11,4.06,entryPier+.23,.036,1.92,.036,red,tube)
 part(5.61,5.02,entryPier+.23,.036,1,.036,red,tube,Math.PI/2)
 part(6.11,5.29,entryPier+.23,.036,.54,.036,red,tube)
 part(6.11,5.56,(entryPier+pipePier+.4)/2,.055,.055,entryPier-pipePier+.06,red,wheel)
 for(const [x,y] of [[5.11,5.02],[6.11,5.02],[6.11,5.56]])part(x,y,entryPier+.23,.049,.049,.049,red,helmet)
 const first=entryPier+.16,last=drain-.20,span=last-first,railMid=(first+last)/2
 function guard(edge,first,last,count){
  const span=last-first,railMid=(first+last)/2,top=4.41,base=3.15
  for(let j=0;j<=4;j++){
   const size=j===4?.046:.026
   part(edge,top-.023-(4-j)*.264,railMid,.035,size,span,rail)
  }
  for(let i=0;i<=count;i++){
   const z=first+.035+(span-.07)*i/count
   for(const offset of i===0||i===count?[0]:[-.071,.071]){
    part(edge,(top+base)/2,z+offset,.036,top-base,.034,rail)
    part(edge,base+.012,z+offset,.087,.024,.072,trim)
   }
  }
 }
 guard(entryEdge,first,last,5)
 // The pipe runs behind the balusters and enters both returns. Suspension
 // bands sit between the paired posts instead of on their centrelines.
 const axis=4.105
 for(const fraction of [.14,.49,.84]){
  const z=first+span*fraction
  part(entryPipe,(axis+5.05)/2,z,.012,5.05-axis,.012,iron,tube)
  part(entryPipe,axis,z,.094,.094,.036,iron,wheel)
  part(entryPipe,5.035,z,.09,.03,.064,trim)
 }
 part(entryPipe,axis,railMid,.087,.087,span,0xf36619,wheel)
 part(entryEdge,3.125,railMid,.15,.05,span,white)
 // 100416 00:05–09. Looking west, the light is left of the two conduits.
 for(const x of [6.75,7.01]){
  part(x,5.735,bayMid,.018,.018,bayLength,0xa49a75,wheel)
  for(let i=0;i<6;i++){
   const z=entryPier+(i+.5)*bayLength/6
   part(x,5.735,z,.027,.027,.064,trim,wheel)
   part(x,5.825,z,.014,.18,.014,trim)
  }
 }
 for(const z of [entryPier+.95,drain-.93]){
  part(7.39,5.79,z,.16,.21,1.22,trim)
  part(7.39,5.68,z,.135,.045,1.19,white)
  part(7.39,5.64,z,.044,.032,1.14,0xfffbe8)
  for(const sign of [-1,1])part(7.39,5.64,z+sign*.58,.08,.07,.038,trim)
 }
 const opening=new T.PointLight(0xe9f5ed,3,9)
 opening.position.set(6.94,5.34,bayMid);room.add(opening)
 for(const [i,lo] of carPiers.slice(0,-1).entries()){
  const hi=carPiers[i+1]
  const pitch=(hi-lo-.64)/3
  for(const x of [-6,6]){
   part(Math.sign(x)*3.45,.017,(lo+hi)/2,.058,.02,hi-lo,white)
   for(let i=0;i<=3;i++){
    const edge=lo+.32+i*pitch
    part(x,.017,edge,5.3,.02,.065,white)
    if(i===3)continue
    const center=edge+pitch/2
    if(x<0&&(lo===33?i===2:i!==2))car(-6.14,center,i===1?-1:1,lo===5||!i?white:0x575960)
    if(x>0&&i!==1)car(6.24,center,-1,i?white:0x484b52)
   }
  }
 }
 for(let z=-25;z<51;z+=2.5){
  if(z>=5&&z<40)continue
  for(const x of [-6,6]){
   if(z>=45||x<0&&(Math.abs(z)<5||z===42.5))continue
   part(x,.017,z,5.3,.02,.065,white)
   if(z<50&&(x>0||z>=5||z<=-7.5))part(Math.sign(x)*3.45,.017,z+1.25,.058,.02,2.5,white)
  }
  // 03:38–03:39. A pale car beyond the first red riser, facing the lane.
  if(z===-17.5)car(-6.14,-16.25,1,0xb5bab6)
  else if(z<42.5&&Math.abs(z+1.25)>5&&z%10!==0)car(-6.14,z+1.25,1,Math.abs(z)<10||z%5?white:0x575960)
  if(z===-10)car(6.24,z+1.25,-1,white)
  if(z<45&&z%10!==5&&(z< -10||z>=0))car(6.24,z+1.25,-1,z===-10||z===0||z%5?white:0x484b52)
 }
 // 162848 03:14. Looking south, the right stall opposite the door
 // holds a white car. Keep the adjacent stall on its left empty.
 car(6.24,-1.25,-1,white)
 // Numbering reads from the aisle. The digits on opposite sides turn 180°.
 function stallNumber(s,x,z,digits){
  const bars={1:'bc',2:'abged',3:'abgcd',4:'fgbc'}
  for(const [i,digit] of [...digits].entries()){
   for(const [seg,dx,dz] of [['a',-.235,0],['g',0,0],['d',.235,0],['b',-.12,-.13],['c',.12,-.13],['e',.12,.13],['f',-.12,.13]])
    if(bars[digit].includes(seg))part(x+s*dx,.013,z+s*(.2-.4*i+dz),dz?.23:.047,.007,dz?.041:.293,0xe4e1d8)
  }
 }
 stallNumber(1,-3.751,6.38,'32')
 stallNumber(-1,3.87,-3.57,'14')
 // The empty stall backs onto a stained wall, with a shallow service band.
 part(8.82,1.41,-5,.18,2.82,10,white)
 part(8.71,2.29,-2.48,.08,.62,4.92,0x908b82)
 for(let i=0;i<11;i++){
  const h=.36+.65*Math.abs(Math.sin(2.67*i))
  part(8.65,2.25-h/2,-3.74+i*.044,.029,h,.045,i%3?0x716c60:0x5b5140)
 }
 part(8.59,2.21,-3.5,.11,.17,.18,trim)
 part(6.12,2.65,-5.13,5.4,.33,.94,white)
 part(6.12,2.65,-.02,5.4,.33,.58,white)
 const apronLamp=new T.PointLight(0xfffdf5,8,6)
 apronLamp.position.set(4.94,2.31,-2.87);room.add(apronLamp)
 // 03:24–03:26. The trolley is in the recess, against the return
 // immediately beside 32. A drain follows the beam over the cars.
 part(-3.87,2.62,5.31,.39,.28,.075,0x9e9a86)
 part(-3.87,2.62,5.37,.096,.076,.096,0x45463f,wheel)
 part(-3.97,2.62,5.38,.059,.045,.059,red,wheel)
 bends([[-3.1,2.63,4.55],[-3.1,2.63,5.63],[-5.83,2.63,5.63],[-5.83,4.42,5.63],[-8.68,4.42,5.63],[-8.68,1.22,5.63]],.033,iron)
 part(-8.73,2.82,8.72,.47,5.64,.49,white)
 part(-8.56,4.84,8.59,.82,.42,6.63,white)
 // From the second railing, a dark car and a white one flank the
 // column. Door faces and the small green light are visual landmarks.
 for(const u of [34.4,36.5]){
  part(-8.88,1.11,u,.08,2.22,1.08,0x373e48)
  for(const side of [-1,1])part(-8.826,1.12,u+.55*side,.07,2.24,.042,trim)
  part(-8.816,1.07,u+.37,.046,.19,.042,0xbdb9b2)
 }
 part(-8.78,2.35,34.4,.17,.19,.52,0x345647)
 part(-8.687,2.35,34.4,.024,.123,.43,0xe2f9e4)
 // The white car's nose appears just past the lower end of the ramp.
 car(-6.14,45.28,1,white)
 car(-6.14,42.68,1,0x353639)
 part(-6.14,.017,44.03,5.3,.02,.065,white)
 part(-3.45,.017,45.23,.058,.02,2.4,white)
 part(-3.45,.017,43.265,.058,.02,1.53,white)
 part(6,.017,45,5.3,.02,.065,white)
 function car(x,z,dir,c){
  const body=(a,y,d,w,h,l,color)=>part(x+dir*a,y,z+d,w,h,l,color)
  part(x,0,z,1,1,1,c,shell('base',[[-2.14,.36],[-2.13,.84],[-1.88,1.02],[1.13,.97],[2.02,.83],[2.16,.56],[2.08,.31],[-1.85,.28]],1.69,dir))
  part(x,0,z,1,1,1,0x1d292e,shell('glass',[[-1.98,1.03],[-1.61,1.52],[.37,1.49],[1.22,.954]],1.56,dir))
  body(-.63,1.55,0,2.07,.075,1.62,c)
  if(x<0&&z>5&&z<10){
   // Two high-roof white vehicles, one bonnet and one tailgate toward the aisle.
   body(-.79,1.51,0,2.16,.23,1.56,c)
   body(-1.96,1.16,0,.15,.45,1.53,0x181e21)
   body(-2.04,1.45,0,.23,.06,1.61,c)
   body(-2.14,.96,0,.095,.13,1.62,c)
   for(const side of [-1,1]){
    body(-2.18,.94,side*.57,.075,.104,.49,0x802128)
    body(-.84,1.65,side*.64,1.77,.054,.053,trim)
   }
  }
  if(z===-16.25){
   for(const side of [-1,1]){
    body(2.136,.764,side*.616,.108,.14,.36,0xb9bdb5)
    body(-.51,1.61,side*.63,1.8,.043,.049,trim)
   }
   for(let j=0;j<4;j++)body(2.23,.56+j*.048,0,.009,.017,1.01,0xc3c1bf)
  }
  if(z===45.28){
   body(2.156,.73,0,.075,.075,1.22,0x28292d)
   body(2.162,.435,0,.088,.145,1.43,0x212325)
   for(const side of [-1,1]){
    body(2.18,.435,side*.685,.063,.088,.13,0xeae6d9)
    body(2.17,.747,side*.631,.062,.085,.342,0x979d9d)
   }
  }else body(2.173,.568,0,.105,.302,1.04,0x171c1e)
  body(z===45.28?2.211:2.236,.49,0,.028,.15,.41,white)
  body(-2.16,.58,0,.046,.16,.46,white)
  body(-2.17,.37,0,.05,.11,1.61,trim)
  for(const s of [-1,1]){
   body(2.112,.762,s*.637,.121,.12,.438,0xece9d3)
   body(2.171,.42,s*.695,.076,.125,.181,trim)
   body(-2.136,.825,s*.637,.085,.15,.492,0x992129)
   body(-.42,1.24,s*.85,.085,.51,.04,0x222227)
   body(1.01,1.04,s*.956,.19,.115,.18,c)
   for(const a of [-1.29,.02])body(a,.876,s*.919,.174,.033,.03,0x989995)
   for(const a of [-1.37,1.35]){
    part(x+dir*a,.32,z+s*.83,.32,.32,.26,0x222326,wheel)
    part(x+dir*a,.32,z+s*.97,.19,.19,.028,0x929495,wheel)
   }
  }
 }
 // Striped scooter rows, mirrors, helmets, wheel hubs and front forks.
 function scooter(x,z,s,i,color){
  const paint=color??[0x393b48,0x80524c,0xb6b5ae,0x405a73][Math.abs(i)%4]
  const p=(a,y,d,w,h,l,c)=>part(x+s*a,y+3.1,z+d,w,h,l,c)
  p(0,.34,0,1.46,.18,.48,trim)
  part(x-s*.39,3.65,z,.55,.23,.31,paint,helmet)
  part(x-s*.31,3.85,z,.52,.095,.286,x<6&&z>19&&z<20.2?0x942836:0x222327,helmet)
  p(.54,.63,0,.19,.64,.46,paint)
  p(.54,1.03,0,.14,.095,.72,trim)
  p(.65,.95,0,.09,.14,.21,white)
  const front=x<6&&z< -5&&z> -15
  const mirror=front?1.33+.06*Math.sin(i*4):1.36
  if(front){
   part(x+s*.62,3.99,z,.16,.145,.245,paint,helmet)
   part(x+s*.754,4.01,z,.046,.074,.153,0xbbb9aa,helmet)
   part(x+s*.57,3.59,z,.279,.084,.139,paint,helmet)
   for(const side of [-1,1]){
    p(.675,.695,side*.19,.056,.063,.065,0xdd993a)
    p(.574,.406,side*.094,.044,.325,.037,trim)
   }
  }
  for(const q of [-1,1]){
   const stalk=mirror-1.04
   if(front){
    const dx=.095*Math.sin(i+q),dz=.116*q
    const mat=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(
     new T.Vector3(0,1,0),new T.Vector3(dx,stalk,dz).normalize()))
    mat.scale(new T.Vector3(.015,Math.hypot(dx,stalk,dz),.015)).setPosition(x+s*.54+dx/2,4.14+stalk/2,z+q*.22+dz/2)
    groups.get(tube).push([mat,0x242628])
    part(x+s*.54+dx,3.1+mirror,z+q*.336,.049,.058,.095,0x242626,helmet)
   }else{
    p(.54,1.18,q*.29,.022,.34,.024,trim)
    part(x+s*.54,4.46,z+q*.29,.047,.061,.105,0x242626,helmet)
   }
   part(x+q*.57,3.36,z,.26,.26,.15,0x25272a,wheel)
  }
  if(z< -5||z>5){
   for(const q of [-1,1]){
    part(x-s*.57,3.36,z+q*.082,.138,.138,.018,trim,wheel)
    part(x-s*.57,3.36,z+q*.096,.07,.07,.016,0x17181a,wheel)
    p(-.56,.65,q*.23,.43,.095,.052,paint)
   }
   p(-.82,.51,0,.21,.08,.29,trim)
   p(-.48,.29,.206,.58,.106,.116,trim)
  }
  if(z< -5||z>5&&z<46.5){
   // Rear wheel guard, tapered tail, reflector and angled plate.
   part(x-s*.68,3.58,z,.24,.18,.239,paint,helmet)
   p(-.72,.72,0,.29,.042,.43,trim)
   for(const side of [-1,1]){
    part(x-s*.48,3.86,z+side*.24,.31,.029,.024,0x2e3036,helmet)
    part(x-s*.68,3.47,z+side*.123,.035,.318,.035,0x292934,tube,s*.19)
   }
   part(x-s*.891,3.482,z,.036,.281,.21,0x232224,cube,-s*.31)
   part(x-s*.95,3.553,z,.025,.143,.297,0xc9c8bd,cube,-s*.31)
   part(x+s*.54,3.758,z,.148,.36,.29,paint,helmet)
   for(const side of [-1,1]){
    if(!front)part(x+s*.54,4.46,z+side*.29,.051,.05,.091,0x858a8a,helmet)
    p(.54,1.025,.31*side,.1,.081,.15,0x222222)
    p(-.827,.642,.172*side,.07,.057,.054,0xef9d41)
   }
  }
  p(-.919,.61,0,.055,.105,.36,0xa62e29)
  if(z>=-5&&z<=5||z>=46.5)p(-.91,.45,0,.032,.14,.27,0xd6d4cb)
  if(x<6&&z>19&&z<20.2){
   part(x-.55,4.28,z,.166,.156,.158,0xea8ba4,helmet)
   part(x-.43,4.03,z+.15,.19,.31,.094,0xdddacf,helmet)
  }else if(i%3){
   const lid=z>35&&z<40?0x292a2f:[0xc9c6b6,trim,0xa16d80,0xe5d493][Math.abs(i)%4]
   part(x-s*.55,4.105,z,.17,.17,.154,lid,helmet)
   if(z>5)part(x-s*.419,4.115,z,.067,.096,.133,0x272834,helmet)
   p(-.41,1.01,0,.042,.098,.235,0x43444a)
  }
 }
 // 01:44–01:54: clear overlook before the first left-hand stalls.
 // 02:00–02:12: some stalls empty, scooters mostly backed toward aisle.
 // 02:21–02:34. Two occupied runs, then empty stalls before the
 // blue scooter and the bicycle row. Leave the crossing clear on the left.
 for(let i=-24;i<5;i++)part(9.56,3.114,i,2.6,.016,.045,white)
 for(const start of [-20,-15,-10,-5,0]){
  for(let j=0;j<=4;j++){
   const edge=start+.34+j*1.08
   if(start<=-10)part(4.52,3.114,edge,2.4,.016,.045,white)
   if(j===4)continue
   const z=edge+.54
   if(start<=-10&&(start!==-20||j===0))
    scooter(start===-20?4.52:[4.23,4.36,4.25,4.31][j],z,-1,Math.abs(start)+j,start===-20?0x1f4595:[0x242335,0x284475,0x87858a,0x282833][j])
   if(j<2||start===0&&j===2)scooter(9.62,z,1,j+1,j?0x272530:0x39404a)
  }
 }
 for(const [bay,[lo,hi]] of westBays.entries()){
  const seed=5+bay*7
  const pitch=(hi-lo-.64)/6
  for(let i=0;i<=6;i++){
   const edge=lo+.32+i*pitch
   part(9.56,3.114,edge,2.6,.016,.045,white)
   part(4.52,3.114,edge,2.4,.016,.045,white)
   if(i===6)continue
   const z=edge+pitch/2
   if(bay===3){
    if(i===5)scooter(4.52,z,-1,3,0x555872)
   }else if(bay!==4||i<5){
    const paint=bay===2?[0xeee8de,0xa8a0c0,0x742534][i]:bay===4?[0xaaa7a2,0x272835,0x22468c,0x376674][i]:undefined
    scooter(4.52,z,-1,seed+i,paint)
    if(bay===4&&i===3){
     part(3.94,4.19,z,.163,.175,.154,0xe1d9ca,helmet)
     part(3.99,4.04,z-.23,.167,.198,.14,0xb6697b,helmet)
    }
   }
   if((bay===4?i>=2&&i<5:bay===3?i>=3:(i+seed)%5!==0))scooter(9.62,z,1,i+seed)
  }
 }
 part(8.26,3.113,(stallEnd-24)/2,.063,.014,stallEnd+24,white)
 for(const [a,b] of [[-20,-5],[4,stallEnd]])part(5.72,3.113,(a+b)/2,.063,.014,b-a,white)
 // 01:43–01:54: entrance wall, two open bays, then two-sided parking.
 // Keep the floor cut, rail and collision boundary on the same line.
 for(const [near,far] of [[stallEnd,pipePier],[pipePier,entryPier]]){
  const m=(near+far)/2,len=far-near
  part((11+guardX)/2,2.96,m,11-guardX,.28,len,gray)
  part(guardX+.1,2.68,m,.35,.31,len,white)
  const stop=near+.27,start=far-(far===entryPier?.26:.27)
  guard(guardX,stop,start,4)
  part(guardX,3.125,(stop+start)/2,.15,.05,start-stop,white)
  const edge=near
  part(9.59,4.51,edge,2.82,2.82,.48,white)
  part(9.59,5.58,m,2.82,.67,len,white)
  part(guardX+.08,5.63,m,.26,.53,len,white)
  part(6.77,5.58,edge,3.3,.59,.46,white)
 }
 part(guardX+.23,4.5,pipePier,1.32,2.8,.54,white)
 const orange=0xf36619
 // 162848 01:48 and 170957 02:30. Two distinct drops in front
 // of the same pier, beyond the last pair of balusters.
 const drop=pipePier+.38
 for(const [h,endX] of [[4.025,5.04],[5.18,5.25]]){
  const x=guardX-(h>5?.31:.21)
  // Bring the high main through the fascia before turning down.
  bends([[x,h,entryPier],[x,h,drop],[endX,h,drop],[endX,3.1,drop]],.078,orange)
  for(let j=0;j<4;j++){
   const z=drop+(entryPier-drop)*(j+.5)/4
   part(x,h,z,.088,.088,.04,0xaaaeb5,wheel)
   if(h<4.2)part(x,4.63,z,.012,1.21,.012,iron,tube)
  }
  part(endX,3.68,drop,.083,.18,.083,white,tube)
  for(const y of [3.18,3.81])part(endX,y,drop,.087,.042,.087,trim,tube)
 }
 part(guardX-.39,4.59,(stallEnd+pipePier)/2,.087,.087,pipePier-stallEnd,orange,wheel)
 part(guardX-.39,4.59,stallEnd,.087,.087,.087,orange,helmet)
 part(guardX-1.1,4.59,stallEnd,.087,1.42,.087,orange,tube,Math.PI/2)
 // Short wall at the end of the open balustrade, beside the first scooter.
 part(4.43,4.5,stallEnd,2.11,2.79,.48,white)
 part(5.59,3.42,stallEnd-.37,.104,.63,.104,red,tube)
 part(5.59,3.78,stallEnd-.37,.123,.078,.12,trim)
 part(5.59,3.722,stallEnd-.37,.102,.056,.102,red,helmet)
 bends([[5.59,3.79,stallEnd-.37],[5.59,3.79,stallEnd-.51],[5.59,3.47,stallEnd-.51]],.016,trim)
 // Transverse bay lines end at the piers instead of passing through them.
 for(const [lo,hi,count] of [[stallEnd+.28,pipePier-.28,4],[pipePier+.28,entryPier-.28,4]]){
  const step=(hi-lo)/count
  part(8.26,3.113,(lo+hi)/2,.062,.014,hi-lo,white)
  for(let i=0;i<=count;i++){
   part(9.56,3.114,lo+i*step,2.6,.016,.045,white)
   if(i>=count||i===0||i===count-1||lo>pipePier&&i!==2)continue
   scooter(9.62,lo+(i+.5)*step,1,41+i,lo>pipePier?(i===2?0xd6e428:0xe2dfd9):undefined)
  }
 }
 // 162848 01:53–02:01. The open approach terminates against
 // a deep return. The guard behind the parked row is set farther back.
 for(const [a,b] of westBays.slice(2)){
  const lo=a+.31,hi=b-.31
  const mid=(lo+hi)/2
  part(3.018,4.24,mid,.067,.067,hi-lo,orange,wheel)
  for(let j=0;j<4;j++){
   const u=lo+.35+j*(hi-lo-.7)/3
   part(3.018,4.24,u,.075,.075,.042,trim,wheel)
   part(3.026,4.166,u,.048,.15,.047,rail)
  }
 }
 // The high branch across the opening has narrow suspension straps.
 for(let j=0;stallEnd+.66+1.64*j<pipePier;j++){
  const u=stallEnd+.66+1.64*j
  part(guardX-.39,4.59,u,.094,.094,.038,trim,wheel)
  part(guardX-.39,5.04,u,.012,.9,.012,iron,tube)
 }
 part(guardX-.28,4.41,stallEnd+.54,.57,.041,.49,0xd7c8ba)
 part(guardX-.03,4.33,stallEnd+.54,.068,.17,.56,trim)
 // The transverse fascia is beyond the drain, leaving the car aisle open below.
 // 162848 01:48.3. The roundels sit on the low fascia at the
 // flat end of the striped ramp. Keep the opening below it clear.
 const fascia=-3.56-ramps[1].end-.51
 part(.05,4.195,fascia,6.2,3.35,.22,white)
 part(.05,2.545,fascia-.12,6.2,.05,.45,0xb1aba3)
 // Local spill from the lower stalls seen through the B1 opening.
 const stallLight=new T.PointLight(0xfff4e8,19,8)
 stallLight.position.set(-1.76,2.4,39.05)
 room.add(stallLight)
 const rampLight=new T.PointLight(0xfff5e9,16,8)
 rampLight.position.set(-1.42,2.25,44.08)
 room.add(rampLight)
 // 162848 01:48.55. The near roundel reads 20. No guessed text on its neighbour.
 const speed=document.createElement('canvas')
 speed.width=speed.height=128
 const ink=speed.getContext('2d')
 ink.fillStyle='#f1eee5';ink.fillRect(0,0,128,128)
 ink.fillStyle='#302c28';ink.font='bold 68px sans-serif';ink.textAlign='center';ink.fillText('20',64,89)
 const speedMap=new T.CanvasTexture(speed);speedMap.colorSpace=T.SRGBColorSpace
 const disc=new T.Mesh(new T.CircleGeometry(.146,32),new T.MeshBasicMaterial({map:speedMap}))
 disc.position.set(2.05,2.79,fascia+.135);room.add(disc)
 for(const x of [2.05,2.43])part(x,2.79,fascia+.114,.17,.17,.014,red,wheel)
 // Two yellow drops and alarm buttons on the aisle face.
 for(const z of [-20,-15,-10,...westParkingPiers.slice(0,-1)]){
  part(4.37,4.51,z,1.58,2.82,.48,white)
  if(z===5||z===-15)continue
  if(z===westParkingPiers[3]){
   part(5.26,4.05,z,.21,.048,.05,trim)
   part(5.35,4.02,z,.048,.1,.048,trim)
   continue
  }
  for(const dz of [-.11,.11]){
   part(5.21,4.49,z+dz,.049,2.78,.049,0xd3a23f)
   part(5.25,4.51,z+dz,.085,.155,.13,red)
   part(5.3,4.51,z+dz,.021,.073,.073,0x9e2733)
  }
 }
 // Fire cabinet faces the approaching walker beyond the lift opening.
 part(4.31,4.5,-5,2.34,2.8,.49,white)
 // 02:20–02:22. Recessed door facing west, two side-mounted cylinders.
 part(4.82,4.23,-4.60,.96,1.76,.32,0xbdb9ac)
 part(4.82,4.07,-4.426,.915,1.39,.035,0xe3dfd0)
 part(4.82,4.964,-4.426,.915,.295,.035,0xd6d2c6)
 part(4.43,4.06,-4.39,.037,.13,.025,trim)
 const sign=document.createElement('canvas')
 sign.width=384;sign.height=512
 const pen=sign.getContext('2d')
 pen.fillStyle='#732523';pen.textAlign='center'
 pen.font='bold 87px sans-serif';pen.fillText('消防栓',192,104)
 pen.font='bold 46px sans-serif';pen.fillText('HYDRANT',192,160)
 pen.strokeStyle='#8d5547';pen.lineWidth=4
 for(let n=0;n<3;n++){
  const y=194+n*94
  pen.strokeRect(48,y,288,94)
  pen.fillText(String(n+1),88,y+65)
  for(let j=0;j<3;j++)pen.fillRect(139,y+24+j*16,148-17*j,5)
 }
 const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace
 const label=new T.Mesh(new T.PlaneGeometry(.51,.68),new T.MeshBasicMaterial({map,transparent:true}))
 label.position.set(4.82,4.25,-4.404);room.add(label)
 part(5.05,4.96,-4.388,.096,.096,.047,0x95182a,wheel)
 part(5.05,4.96,-4.355,.039,.039,.028,trim,wheel)
 const led=new T.Mesh(new T.SphereGeometry(.064,12,8),new T.MeshBasicMaterial({color:0xff2135}))
 led.position.set(4.57,4.96,-4.386);room.add(led)
 // 100416 00:03–06. East face of the entry pier, opposite the cycles.
 // All fittings follow the same face when the entry bay is resized.
 part(5.31,4.29,entryPier-0.385,.86,1.51,.25,0xbfbdae)
 pipe([5.17,5,entryPier-0.4],[5.17,5.59,entryPier-0.4],.037,red)
 pipe([5.17,5.59,entryPier-0.4],[6.11,5.59,entryPier-0.4],.037,red)
 part(6.067,4.15,entryPier-0.05,.024,.19,.36,0x456e51)
 for(let j=0;j<3;j++)part(6.082,4.15,entryPier-0.16+j*.11,.009,.082,.063,0xe2f9e4)
 part(5.31,4.17,entryPier-0.519,.8,1.19,.024,0xe2dfcd)
 part(5.31,4.91,entryPier-0.519,.8,.23,.024,0xd1ccba)
 part(5.14,4.91,entryPier-0.546,.077,.077,.04,0x752620,wheel)
 part(5.65,4.16,entryPier-0.547,.034,.11,.024,trim)
 const westLabel=label.clone()
 westLabel.rotation.y=Math.PI
 westLabel.position.set(5.31,4.17,entryPier-0.541);room.add(westLabel)
 const westLed=led.clone()
 westLed.position.set(5.5,4.91,entryPier-0.552);room.add(westLed)
 pipe([5.42,3.55,entryPier-0.39],[5.42,3.43,entryPier-0.39],.045,trim)
 pipe([5.42,3.43,entryPier-0.39],[5.42,3.43,entryPier-0.24],.045,trim)
 // Red spill on the far pier is visible across the open lane at 02:15.
 const spillLight=new T.PointLight(0xff1427,3.6,3.8)
 spillLight.position.set(-3.2,4.25,-4.33);room.add(spillLight)
 const glow=new T.PointLight(0xff1726,.14,.55)
 glow.position.set(4.57,4.96,-4.29);room.add(glow)
 for(let j=0;j<4;j++)for(let k=0;k<5;k++)part(4.77+j*.026,4.91+k*.019,-4.403,.009,.009,.01,trim)
 part(5.38,5.23,-4.65,.037,1.35,.037,red,tube)
 part(5.33,4.57,-4.65,.035,.15,.035,red,tube,Math.PI/2)
 part(5.14,3.3,-4.63,.027,.21,.027,trim,tube)
 part(4.93,3.2,-4.63,.029,.47,.029,trim,tube,Math.PI/2)
 for(const dz of [-.105,.105]){
  part(5.596,3.59,-5+dz,.094,.55,.094,red,tube)
  part(5.596,3.86,-5+dz,.092,.068,.092,red,helmet)
  part(5.596,3.955,-5+dz,.16,.043,.048,trim)
  part(5.684,3.62,-5+dz,.012,.19,.068,white)
 }
 part(5.491,4.39,-5,.018,.38,.116,red)
 // 162848 02:35–02:45. Beyond the lift the aisle terminates at
 // a transverse guard. Bicycles face the aisle opposite stored cartons.
 const tire=new T.TorusGeometry(.326,.019,6,24)
 function cycle(z,i,x=4.57,scale=1){
  const paint=scale<1?0xece6dc:[0x315483,0x9fbd24,0x343d45,0x3e9969][i%4]
  function rod(a,b,u,v,c,d=.033){
   part(x+scale*(a+u)/2,3.1+scale*(b+v)/2,z,scale*Math.hypot(u-a,v-b),d,d,c,cube,Math.atan2(v-b,u-a))
  }
  for(const offset of [-.54,.54]){
   part(x+scale*offset,3.1+scale*.345,z,scale,scale,scale,scale<1?0xa73447:0x242329,tire)
   for(let n=0;n<6;n++)part(x+scale*offset,3.1+scale*.345,z,scale*.63,.007,.007,0xb7bbb7,cube,n*Math.PI/6)
  }
  for(const [a,b,u,v] of [[-.54,.345,-.18,.79],[-.54,.345,0,.31],[0,.31,-.23,.92],[0,.31,.36,.79],[-.18,.79,.36,.79],[.54,.345,.29,1.05]])rod(a,b,u,v,paint)
  if(z< -20){
   rod(.29,1.05,.35,1.14,trim)
   part(x+scale*.35,3.1+scale*1.14,z,.043,.041,.61,trim)
   for(const side of [-1,1]){
    part(x+scale*.35,3.1+scale*1.14,z+side*.25,.056,.059,.14,0x17181b)
    part(x+scale*.51,3.1+scale*.36,z+side*.05,.044,.055,.03,0xd4d1a5)
   }
   if(i%2===0)part(x+scale*.38,3.1+scale*1.09,z,.025,.061,.125,0xe2f9e4)
  }
  part(x-scale*.23,3.1+scale*.93,z,.24,.07,.16,trim)
  part(x+scale*.29,3.1+scale*1.05,z,.045,.042,.53,trim)
 }
 // Bicycle against the far return, clear of the scooter row.
 cycle(westParkingPiers[4]+.85,2,9.59)
 for(let i=0;i<3;i++)cycle(entryPier-.68-i*.68,i,9.59)
 // The return view reveals a second row opposite the left-hand bikes.
 for(let i=0;i<6;i++)cycle(-23.48+i*.574,i)
 for(let i=0;i<3;i++)cycle(-20.58-i*.62,i+1,9.59)
 cycle(-22.61,3,8.96,.72)
 cycle(-22.67,0,10.17,.78)
 for(let i=0;i<=6;i++)part(4.43,3.114,-23.8+i*.574,2.55,.015,.032,white)
 part(5.72,3.113,-22.08,.056,.016,3.45,white)
 // A deep pier and a return wall frame the gap over B2 (02:35–02:42).
 part(4.54,4.51,endGuard,.84,2.82,.55,white)
 part(9.75,4.51,endGuard,2.5,2.82,.26,white)
 for(const [a,b] of [[3.08,4.12],[4.96,8.5]]){
  for(let j=0;j<5;j++)part((a+b)/2,3.29+j*.22,endGuard,b-a,.042,.045,rail)
  for(const u of [a,a+(b-a)*.44,a+(b-a)*.55,b])part(u,3.65,endGuard,.048,1.1,.055,rail)
 }
 for(const dz of [0,.097])part(9.68,4.78,-24.58+dz,3.05,.071,.068,0x938f87,cube,-.78)
 for(let i=0;i<9;i++)part(8.56+i*.086,3.27,-24.645,.093,.21+.17*Math.abs(Math.sin(i*2)),.035,0x9c998c)
 for(const h of [5.32,5.45])part(6.95,h,-24.43,7.76,.042,.046,0xe2b24f)
 for(let j=0;j<3;j++)part(8.01+j*.98,3.18,-23.86,.16,.15,1.38,0x806446)
 for(let j=0;j<7;j++)part(9,3.277,-24.43+j*.19,2.29,.07,.142,0xa08052)
 for(let i=0;i<4;i++){
  const x=8.24+i*.51,z=-23.78-i%2*.13
  for(let j=0;j<3;j++){
   const y=3.39+j*.143
   part(x+.031*Math.cos(i+j),y,z,.38,.114,.53,j%2?0xbab5a7:0xccc8bd,helmet,.08*Math.sin(i+j))
   part(x,y,z+.49,.46,.016,.036,0x848079,cube,.041*i-.09)
  }
  if(i===0)continue
  part(x,3.96,z,.49,.38,.58,i===2?0x9a7452:0xa57b4c,cube,.13-i*.09)
  part(x,4.16,z,.06,.019,.58,0xc2a276,cube,.13-i*.09)
  part(x,3.99,z+.293,.15,.072,.009,0x5c4133,cube,.13-i*.09)
  part(x+.12,4.188,z,.25,.015,.58,0xb68b59,cube,.38-i*.15)
 }
 // Fire points at the aisle faces of the columns. Leave the lane clear.
 for(const z of [-15]){
  part(5.37,3.43,z,.21,.66,.21,red)
  part(5.37,3.8,z,.13,.1,.14,trim)
  part(5.18,4.31,z,.022,.44,.15,red)
  part(3.56,4.54,z+.31,.066,2.84,.066,0xe0b450)
 }
 for(const x of [5.88,8.05])part(x,5.43,8,.075,.084,65,0xd8af4e)
 const aisleLights=[-22.5,-17.5,-12.5,-7.5,-2.5,2.5,...westBays.map(([a,b])=>(a+b)/2),(stallEnd+pipePier)/2,(pipePier+entryPier)/2]
 for(const z of aisleLights){
  part(7,5.5,z,1.32,.055,z>5&&z<stallEnd?.16:.56,0xf9faf4)
  const light=new T.PointLight(0xfffdf0,z< -15?2.7:z>37?4.6:z>30?4:6,6)
  light.position.set(7,5.32,z);room.add(light)
 }
 // Evaluate the entrance falloff over the surface. The long floor
 // and the short slab over B2 must agree where they meet at z=53.
 const finish=aggregate()
 const grain=finish.onBeforeCompile
 finish.onBeforeCompile=shader=>{
  grain(shader)
  shader.vertexShader='varying vec3 garagePoint;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\n garagePoint=(instanceMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader='varying vec3 garagePoint;\n'+shader.fragmentShader.replace(
   '#include <color_fragment>',`#include <color_fragment>
    float shade=smoothstep(24.,42.,garagePoint.z)*smoothstep(1.,4.,garagePoint.x)*smoothstep(2.8,3.05,garagePoint.y);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.46,.435),shade);
    // 170957 02:22–02:36. Continuous daylight across both slab joints.
    float entry=smoothstep(32.,49.,garagePoint.z)*smoothstep(3.,4.8,garagePoint.x)
        *smoothstep(2.98,3.09,garagePoint.y);
    vec2 uvLane=garagePoint.xz;
    float marks=texture2D(map,uvLane*vec2(.43,.21)).r-.68;
    float tracks=1.-smoothstep(.03,.22,abs(abs(uvLane.x-7.)-.72));
    float pavement=1.-smoothstep(.01,.06,abs(garagePoint.y-3.1));
    float scuffs=texture2D(map,uvLane.yx*vec2(.81,.97)).g-.68;
    diffuseColor.rgb*=mix(1.,1.21+pavement*(1.19+1.21*marks-.33*tracks+.68*scuffs),entry);
    // Mid-aisle tyre wear, interrupted by transverse scuffs near the drain.
    float throat=entry*pavement*smoothstep(50.,58.,uvLane.y);
    float worn=1.-smoothstep(.10,.64,abs(uvLane.x-7.03+.06*sin(2.*uvLane.y)));
    diffuseColor.rgb*=1.-throat*(.14+worn*clamp(.34-1.25*scuffs-.7*marks,.05,.6));
    float bayWear=smoothstep(-25.,-20.,uvLane.y)*(1.-smoothstep(29.,34.,uvLane.y))*smoothstep(3.,4.,uvLane.x);
    diffuseColor.rgb*=1.+bayWear*pavement*(.78+1.34*marks+.84*scuffs-.31*tracks);
    float recess=smoothstep(34.,40.,garagePoint.z)*(1.-smoothstep(42.,52.,garagePoint.z));
    diffuseColor.rgb*=1.-.45*recess*smoothstep(3.,3.1,garagePoint.y);
    // 03:13–03:15. Light concrete beyond the B2 doorway.
    float spill=(1.-smoothstep(2.,7.,abs(garagePoint.z+2.72)))*
      (1.-smoothstep(0.,5.,garagePoint.x))*step(-6.01,garagePoint.x)*
      (1.-smoothstep(0.,.03,abs(garagePoint.y)));
    float deep=smoothstep(3.1,7.6,abs(garagePoint.x));
    float lower=1.-smoothstep(1.45,4.65,garagePoint.y);
    float away=smoothstep(3.8,9.,abs(garagePoint.z))*(1.-smoothstep(39.,48.,garagePoint.z));
    // 03:38. Reflected light on the north pier faces, darker parked bays.
    float eastPiers=smoothstep(8.,13.,-garagePoint.z)*(1.-smoothstep(21.,25.,-garagePoint.z));
    float pierBand=smoothstep(2.8,3.,-garagePoint.x)*(1.-smoothstep(3.98,4.22,-garagePoint.x));
    float overhead=smoothstep(2.6,4.6,garagePoint.y)*(1.-smoothstep(1.9,4.,garagePoint.x));
    diffuseColor.rgb*=mix(1.,mix(.54,.13,deep),lower*away);
    diffuseColor.rgb*=mix(1.,.51,overhead*away);
    diffuseColor.rgb*=1.+1.35*eastPiers*pierBand*smoothstep(.03,.25,garagePoint.y);
    diffuseColor.rgb*=1.-.56*(1.-smoothstep(-33.,-13.,garagePoint.z));
    float rampExit=(1.-smoothstep(2.9,6.1,abs(garagePoint.x+1.)))*(1.-smoothstep(1.,4.,abs(garagePoint.z-45.5)));
    diffuseColor.rgb*=1.+1.65*rampExit*(1.-smoothstep(.02,.2,abs(garagePoint.y)));
    // All three slab pieces share the same position-dependent wear.
    float pavementB2=1.-smoothstep(.001,.018,abs(garagePoint.y));
    float pathB2=1.-smoothstep(1.34,1.72,abs(uvLane.x));
    float wheelB2=1.-smoothstep(.025,.13,abs(abs(uvLane.x)-.85));
    float longitudinal=max(1.-smoothstep(-7.,-3.,uvLane.y),smoothstep(5.,9.,uvLane.y));
    diffuseColor.rgb*=1.+pavementB2*(.67*marks+.42*scuffs+longitudinal*(.18*pathB2-.33*wheelB2));
    diffuseColor.rgb*=1.+1.65*spill;`)
 }
 for(const [geometry,items] of groups){
  const mesh=new T.InstancedMesh(geometry,geometry===concrete?finish:geometry===fixture?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshStandardMaterial(),items.length)
  items.forEach(([m,c],i)=>{
   mesh.setMatrixAt(i,m)
   const [x,y,z]=m.elements.slice(12,15)
   // The west entrance receives daylight, the recessed parking bays less.
   const westShade=geometry!==concrete&&c!==orange&&c!==0xff7425&&x>3&&y>=2.95?Math.max(0,Math.min(1,(z-25)/11)):0
   const lit=y>=2.95?.94-.52*westShade:.64
   // Keep the low parking rows in shade, leaving the upper opening bright.
   const inBay=geometry!==concrete&&y<2.26&&Math.abs(x)>3.8&&Math.abs(z)>5.2
   const slabB2=geometry===concrete&&Math.abs(y+.12)<.001
   let gain=lit*(1-.18*Math.abs(x)/8+.06*Math.cos(z*1.25))
   if(geometry===fixture)gain=1.35
   else if(slabB2)gain=.59
   else if(inBay){
    gain=.21
    if(x<0){
     if(z< -25)gain=.84
     else if(z< -10)gain=.68
     else if(z>5.2&&z<10)gain=.78
     else if(z>36)gain=1.12
    }
   }else if(y===2.96)gain=.87
   mesh.setColorAt(i,new T.Color(c).multiplyScalar(gain))
  })
  mesh.castShadow=mesh.receiveShadow=true
  room.add(mesh)
 }

 room.userData.staticGarage=true
 return room
}

// u is east of the lift, south is measured from the door plane.
export function garageFree(deck,u,south){
 // Convert door-relative coordinates to the parking group's axes.
 if(deck===-1&&-u>stallEnd-.58&&-u<entryPier+.58){
  const x=south-6,z=-u
  if(z>entryPier-.58)return x>6.48&&x<7.67
  if(z>entryPier-.88&&x<6.04)return false
  if(Math.abs(z-stallEnd)<.58)return x>6.16&&x<7.83
  if(Math.abs(z-pipePier)<.63)return x>5.98&&x<7.83
  return x>guardX+.36&&x<8.02
 }
 // 162848 02:00–02:02. Walk into the vacant part of the first
 // west row. Clear the pier, the guard and the last scooter by 34 cm.
 if(deck===-1&&-u>westParkingPiers[3]+.64&&-u<westParkingPiers[4]-1.48&&south>9.49&&south<=11.84)return true
 if(deck===-1&&u>22.1&&u<=23.1&&south>14.04)return false
 if(deck===-1&&u>23.1&&(south>13.51||u>24.16&&south<11.88))return false
 if(deck===-1&&u>15.64&&u<18.28&&south>9.49&&south<=11.84)return true
 if(deck===-1&&u>4.42&&u<5.58&&south<=12.04)return false
 if(deck===-1&&u< -entryPier-.58&&u>ramps[0].end+3.56-.45){
  if(-u>drainStation-.50)return south>12.10&&south<13.90
  return south>entryEdge+6.36&&south<14.19
 }
 if(deck===-1&&u< -4.4&&westParkingPiers.some(z=>Math.abs(u+z)<.58)&&south>=13.83)return false
 if(deck===-1)return Math.abs(u)<3.39&&south>0&&south<13.65||
   u>ramps[0].end+3.56-1.36&&u< -endGuard-.38&&south>(u< -51?12.44:11.84)&&south<14.26
 // B2. Clear the lift returns but preserve entry along the stair axis.
 if(Math.abs(u)<2.06&&south<.72)return false
 if(u< -1.76&&south<2.78)return false
 if(u< -3.05&&south<3.5)return false
 return Math.abs(u)<3.39&&south>0&&south<8.54||
   u> -46.8&&u<34.9&&south>3.5&&south<8.54
}
