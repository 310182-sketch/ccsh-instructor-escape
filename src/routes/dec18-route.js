import {rampServices} from '../buildings/parking/ramp-services.js'
import {westTransom} from '../buildings/zhongxiao/west-transom.js'
import {westTray} from '../buildings/zhongxiao/west-tray.js'
import {portalClear} from '../buildings/parking/portal.js'
import {buildWestSill,westSill} from '../environment/west-sill.js'
import {westGate} from '../environment/west-gate.js'
import {westFence} from '../environment/west-fence.js'
import {westBay} from '../environment/west-bay.js'
import {sideGrade,apronTop,apronFoot,returnCap} from './west-link.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {xinyiDeck} from './east-route.js'
import {northLevels as study,joinSurfaces,northLink,northCuts,galleryEnd} from './north-link.js'
import {pavingHeight,coverFace} from '../environment/bicycle-walk.js'
// 20261218_100416. Floor connections are observed; coordinates and rises
// are provisional. Rectangles are world x,z. The same runs drive navigation
// and the visible tread/slab geometry.
import {studyGallery,galleryBlocked,westGalleryEnd,galleryServices,xinyiFloor} from '../buildings/north/study-gallery.js'
import {upperStudy} from '../buildings/north/upper-study.js'
import {studyWells,wellCuts,lip} from '../buildings/north/study-wells.js'
import {xinyiStudy,studyBlocked} from '../buildings/north/xinyi-study.js'
import {carOpening} from '../buildings/parking/vehicle-entry.js'
import {basementStone} from "../materials/finishes.js"
import {SRGBColorSpace,CanvasTexture,DoubleSide,RepeatWrapping,PlaneGeometry,Float32BufferAttribute,MeshBasicMaterial,Matrix4,CylinderGeometry,TorusGeometry,Mesh,MeshStandardMaterial,Shape,Path,ExtrudeGeometry} from 'three'
// The lower L and the upper three flights share the same 2F landing.
// The deck changes at the last riser, never halfway across the landing.
// 100416 00:57 and 170957 00:46. A level stone threshold precedes the first riser.
const landingY=3.7,corner=-56.18
// Looking down from 2F: south, then east. Use the same inside corner for
// both flights, their visible soffits, and the opening over the car lane.
const toe=westBay.wall-1.5*westBay.tile,entryY=.36
const wellEdge=toe-5*(toe-carOpening.west)/12
// 100416 101.5–103.0. The lower grille is visible below the rising
// flight. The landing stops at the overhead return, not the centre spine.
const wellLip=42.58,railZ=wellLip-.08,returnEnd=41.74
const returnRun=2.30,lastRiser=carOpening.south-returnRun
// 100416 01:18–01:24. From the last tread to the orange louvre.
// The glazed side return ends where the first square opening starts.
const vestibuleEnd=39.74
const vest=z=>vestibuleEnd+(z-36.82)
const turnY1=entryY+(landingY-entryY)*12/20
const lowerFlights=[
 [toe,carOpening.south+.93,carOpening.west-toe,0,1.86,entryY,turnY1,12],
 [-57.99,carOpening.south,0,-returnRun,2.36,turnY1,landingY,8]
]
const low=3.7-4*3.7/22
const rampZ=-24.03
// 05:11. Ten risers, estimated from the tile courses and landing sightline.
const shortCount=10,north=2.79,high=study[1]
// The supporting slab, wearing surface, rails and feet share this profile.
export const northRamp={start:-24.288,end:3.68,endZ:-25.32,low:north,high,board:.024}
const rampLength=northRamp.end-northRamp.start
// Anchor the Siwei threshold. At Xinyi the return has about 17 picket
// intervals (05:41.45). The straight interpolation is provisional.
const rampFraction=x=>Math.max(0,Math.min(1,(x-northRamp.start)/rampLength))
export const rampAxis=x=>rampZ+(northRamp.endZ-rampZ)*rampFraction(x)
const rampHeight=x=>north+(high-north)*rampFraction(x)
const handrail=0x555452
const stone=0x9c9990,white=0xe7e6dc,tile=0xd8d2c2,blue=0x678795,
 metal=0xb1b6bb,wood=0x72503c,red=0x9f3533,glass=0x445463,grey=0x696355
// 05:25.7. The left flight starts past a level guard, behind the first riser on the right.
// 05:28–34. One glazed bay separates the stair jamb and the pier by the bore.
const splitX=-7.07
const downSetback=1.08
// 06:10–14. Through gallery continues beyond the yellow turn.

const eastPiers=Array.from({length:4},(_,i)=>galleryEnd+(i+1)*(44.04-galleryEnd)/4-.22)
// 05:30. The tiled pier and the west return of the round window face each other.
const borePier=-1.46
// The outside face follows the ramp. Increase the reveal toward the gallery only.
const boreOuter=-26.53,boreDepth=.41,boreInner=boreOuter-boreDepth
const boreTile=boreInner-.046
const doorWest=splitX+2.69,secondWest=borePier+.23,entryWidth=.98
const galleryPiers=[borePier,2.13,6.44,11.55,14.18,18.3,22.42,26.32]
export const cuts=[
 ...northCuts,
 // Remove the legacy facade all the way to the rear of each recessed threshold.
 ...[doorWest,secondWest].map(x=>[x,x+entryWidth,high,high+2.24,-29.82,-29.38]),
 [14.09,galleryEnd,high-.16,high+3.25,-29.51,-24.62],
 [splitX-2.36,splitX+0.05,1.65,high+2.68,-34.65-downSetback,-34.64],
 ...wellCuts,
 [carOpening.west,carOpening.east,-.75,.31,carOpening.north,carOpening.south],
 [-66,-43.56,.065,3.04,51.83,53.89],
 // 100416 01:09–15. Clear the old second lattice and the partition
 // across the turn, keeping the upper landing and its inclined underside.
 [-59.49,-59.155,3.7,6.80,41.71,45.51],
 [-59.18,-56.86,4.82,6.609,43.51,43.604],
 // Remove the old street arcade inside the stair, landing and red bay.
 [-59.36,-54.27,.24,5.79,43.56,45.56],
 // Preserve the landing and dark tiles on the way around the well.
 [-54.27,-53.34,.24,3.49,43.56,45.56],
 [-54.27,-53.34,3.71,5.79,43.56,45.56],
 [-59.36,-53.34,.24,3.4,38.36,43.56],
 [-59.4,-56.81,3.4,6.64,36.81,43.62],
 [-59.4,-56.81,5.78,6.62,43.62,45.55],
 [-53.36,-48.03,.25,3.39,43.27,46.45],
 [-53.36,-49.57,.42,3.24,46.45,49.4],
 [-49,-43.61,.069,.5,49.4,51.84],

 [-48.25,-43.61,.069,.26,50.77,51.84],
 [-43.64,-38.27,.055,2.24,52.48,54.58],
 [-49.02,-48.03,.26,3.19,44.8,45.79],
 [-52.8,-48.72,.065,2.5,53.89,54.92],
 [-49,-45.92,.39,3.32,43.38,45.4],
 [-48.7,-43.54,.065,.3,53.89,54.92],
 [-59.36,-50.68,.26,3.39,35.78,40.78],
 // 170957 00:12–28. Open the descending well below the high return.
 [-59.36,-54.1,3.38,6.61,35.68,38.61],
 [-61.39,-59.17,3.68,6.63,vest(34.68),vest(36.81)],
 [-60.56,-56.15,3.39,6.63,vest(35.23),vest(36.81)],
 [-59.18,-56.8,4.26,5.13,40.49,40.76],
 [-59.36,-54.27,3.38,3.7,38.61,43.52],
 [-59.36,-54.32,3.7,6.61,38.61,40.6],
 [-54.18,-53.02,3.38,3.71,35.68,38.61],

 [westGalleryEnd,11.74,12.28,12.45,-29.4,-26.45],
 [westGalleryEnd,19.82,12.45,15.56,-29.4,-26.45],
 [-49.16,-46.25,2.84,6.36,17.9,31.47],
 [-50.02,-47.85,3.027,5.87,18.04,19.96],
 [-49.99,-46.35,3.68,6.38,31.02,32.14],
 [-51.92,-49.05,2.8,6.26,-14.5,11.44],
 // Clear legacy infill behind the 2F parapet only, retaining upper floors.
 [-49.05,-47.12,3.02,6.26,-7.16,11.44],
 [-49.35,-45.36,2.59,6.17,-23.15,-7.1],
 // Open the 2F sightline from the bridge to the screened landing.
 [-51.07,-49.34,2.89,6.18,-15.41,-11.3],
 [-54.85,-47.78,2.79,6.18,-19.72,-15.4],
 [-54.85,-50.52,1.29,2.79,-17.17,-15.57],
 [-50.65,-47.78,3.25,6.18,-21.52,-19.72],
 [-45.36,-37,2.56,5.94,-21.6,-17.36],
 [-45.36,-23.94,2.56,5.94,-23.2,-20.51],
 [-26.55,-23.35,2.56,5.94,-29.42,-22.95],
 [-46.8,-33.94,2.72,6.15,-24.37,-22.89],
 [-26.52,-23.91,2.76,5.94,-37.65,-30.75],
 [-26.52,-20.17,2.76,6.95,-30.76,-29.39],
 [-24.31,14.1,2.76,high+3.26,-29.45,-26.5],
 [splitX-2.36,splitX+2.39,1.65,high+4.08,-34.65,-29.39],

 [3.65,5.78,3.55,high+3.26,-27,-24.33],
 [6.75,14.21,3.48,high+3.33,-38,-29.4],
 [6.75,14.21,7.87,11.31,-38,-29.4],
 [5.13,11.74,7.89,15.84,-37.81,-34.3],
 [5.13,6.8,7.89,15.84,-34.3,-29.4],
 [5.54,7.65,2.6,3.49,-45.05,-41.2],
 [5.13,27.4,3.48,15.62,-46.61,-37.8],
 [14.1,18.2,3.51,15.62,-37.8,-32.4]
]
// 100416 04:09–16. The exterior stair parallels the gallery to its south.
const siweiStair={top:-33.95,foot:-28.85,exit:-27.72,z:-19.66,count:17,bottom:-.207}
// End pier of the gallery beam, outside the fixed north screen.
const gatePierZ=siweiStair.z-.923-.86-.11
import {surfaceGrid} from '../core/surfaces.js'
const {add:rect,at:surface}=surfaceGrid(1e-6)
joinSurfaces(rect)
const inside=(x,z,l,r,n,s)=>x>=l&&x<=r&&z>=n&&z<=s
const material=[]
function flat(k,l,r,n,s,h,c=stone,walk=[l+.29,r-.29,n+.29,s-.29]){
 if(c)material.push([l,r,n,s,h,c])
 rect(k,...walk,h)
}
const runs=[]
function flight(k,x,z,dx,dz,w,a,b,count,c){
 const length=Math.hypot(dx,dz),ex=dx/length,ez=dz/length
 const at=(u,v)=>Math.min(1,Math.max(0,((u-x)*ex+(v-z)*ez)/length))
 const y=(u,v)=>a+(b-a)*(count?Math.min(count,1+Math.floor(at(u,v)*count))/count:at(u,v))
 const rx=Math.abs(ez)*(w/2-.27),rz=Math.abs(ex)*(w/2-.27)
 rect(k,Math.min(x,x+dx)-rx,Math.max(x,x+dx)+rx,Math.min(z,z+dz)-rz,Math.max(z,z+dz)+rz,y)
 runs.push({x,z,dx,dz,w,a,b,count,c,length,ex,ez})
}
// 00:37–01:48. Stair enters from the side of the ground link.
flat(0,westBay.walkStart,-45.9,51.84,53.87,.07,0x9c9990,[westBay.portal+2.61,-45.95,52.2,53.53])
flat(0,-45.9,-43.61,51.84,53.87,.07,0x9c9990,[-45.95,-43.89,51.84,53.53])
rect(0,-48.25,-43.89,50.7,apronFoot,(_,z)=>sideGrade(z))
flat(0,-48.25,-43.61,53.87,54.6,.07,0x9c9990,[-48,-43.89,53.53,53.95])
// 170957 01:08–12. Facing east, the short outdoor ramp lies between
// the gate wall and the bike terrace. The covered slope runs north.
const gateGrade=x=>.07+.32*Math.max(0,Math.min(1,(x+43.64)/3.69))
rect(0,-44.26,-38.27,52.92,54.02,gateGrade)
rect(0,-39.56,-38.27,52,52.92,.39)
rect(0,-38.27,-34.85,52.48,54.02,pavingHeight)
// 170957 00:48–64. Single open red bay between the last step and sill.
// 170957 00:48–64, 100416 00:38–43. Tile courses from the
// transom wall. Keep a side opening straight across from the last step.
flat(0,-53.35,-49,43.32,44.8,.36,0x908d83,[-53.35,-49,44.16,44.8])
rect(0,-49,-48.56,43.76,44.95,.36)
const apronY=z=>.36+.056*(z-44.8)/1.65
rect(0,-53.06,-49.56,44.8,46.45,(_,z)=>apronY(z))
rect(0,-49.56,-49,44.8,44.95,.36)
rect(0,-53.06,-49.56,46.45,westBay.edge-.29,.416)
rect(0,-49.56,-49.29,50.04,westBay.edge-.29,.416)
// 100416 00:38–40. Turn round the outside pier onto the grey border.
rect(0,-49.56,-48.07,49.72,50.04,(_,z)=>sideGrade(z))

// Do not move the upper flight or the turn over the vehicle ramp.
flat(0,toe,westBay.wall,43.64,45.5,entryY,stone,[toe,westBay.wall,44.16,44.8])
for(const run of lowerFlights)flight(0,...run,stone)
flat(0,-59.18,carOpening.west,carOpening.south,45.5,turnY1,stone,[-58.84,carOpening.west,carOpening.south,45.18])
// Looking south from the cabinet, east (left) leads to the upper
// flight. West (right) opens directly onto the lower flight.
flat(1,-59.18,-56.81,vest(35.36),lastRiser,landingY,stone,[-58.84,-56.81,vest(35.72),lastRiser])
// 170957 00:24–27. Approach across the shared landing, turn left directly onto the descent.
flat(1,-56.81,-54.27,38.61,wellLip,landingY,stone,[-56.81,-53.34,38.29,40.25])
rect(1,-56.32,-53.34,40.25,railZ-.28,landingY)
rect(1,-60.15,-58.82,vest(35.72),vest(36.18),landingY)

// 100416 01:48–51. One level surface, stone inside and dark tile
// through the full width between the equipment return and the jamb.
flat(1,-56.18,-54.18,35.88,38.61,landingY,stone,[-56.18,-54.18,36.2,38.29])
flat(1,-54.18,-53.02,36.43,38.61,landingY,stone,[-54.18,-53.02,36.2,38.29])

// 02:14. Turn before the stone post. Stay behind the existing purple rail.
rect(1,-50.94,-50.12,31.46,33.3,3.7)
flat(1,-49.16,-46.765,30.14,32.14,3.7,wood,[-50.64,-47.11,30.14,31.86])
flight(1,-47.79,30.14,0,-10.18,2.05,3.7,low,0,wood)
flat(1,-49.16,-46.76,18.04,19.96,low,wood,[-50.7,-47.11,18.48,19.96])
// White corridor continues past the old artificial end wall.
flat(1,-51.89,-49.16,-14.4,11.44,low,0xfffdf9,[-51.1,-49.72,-13.94,11.84])
flat(1,-49.16,-45.66,-11.73,-9.56,low,wood,[-50.45,-46,-11.73,-9.94])
// 03:58–04:14. Bridge lands outside the gallery, alongside the stair mouth.
flight(1,-46.73,-11.73,0,-5.8,2.14,low,north,0,wood)
flat(1,-47.8,-45.66,-19.8,-17.53,north,wood,[-47.47,-45.66,-19.46,-17.53])
flight(1,-45.66,-18.66,7.15,0,2.26,north,north,0,wood)
flat(1,-38.66,-33.96,-24.16,-23,north,stone,[-38.29,-34.42,-23.65,-22.29])
flat(1,-38.51,-24.3,-23,-20.73,north,basementStone,[-38.15,-24.64,-22.68,-21.1])
{
 const {top,foot,exit,z,count,bottom}=siweiStair
 // 04:13.5. Dark aggregate threshold flush with the pale landing.
 rect(1,-38.51,top,-21.38,-17.81,north)
 material.push([-38.51,top-.38,-20.73,-17.39,north,0xfffdf9],
  [top-.38,top,-20.73,z-.99,north,0xfffdf9],
  [top-.38,top,z-.99,z+.99,north,stone],
  [top-.38,top,z+.99,-17.39,north,0xfffdf9])
 flight(1,top,z,foot-top,0,1.98,north,bottom,count,stone)
 flat(0,foot,exit,z-.99,z+.99,bottom,basementStone,[foot,exit,z-.65,z+.65])
}
// 05:11.12. First two treads project into the lower corridor.
const shortStart=-25.2,shortRun=2.7
const shortAxis=-27.95,shortRail=1.135,shortClear=shortRail-.29
flight(1,shortStart,shortAxis,shortRun,0,2.47,north,high,shortCount,stone)
flat(1,-26.5,northRamp.start,-29.4,-23,north,stone,[-26.06,-24.3,-29.05,-22.12])
// 04:54–05:43. Parallel paths. The eastern return is inferred.
rect(1,-26.09,-24.65,-37.13,-28.68,north)
rect(1,-24.66,-20.55,-30.32,-29.78,north)
rect(1,-24.32,northRamp.end,northRamp.endZ-.53,rampZ+.56,(x,z)=>{
 const dz=z-rampAxis(x)
 if(dz>=-.530001&&dz<=.560001)return rampHeight(x)
})
flat(1,-22.5,galleryEnd,-29.4,-26.51,high,stone,[-22.5,galleryEnd-.42,-28.82,-27.02])
flat(1,northRamp.end,5.68,-26.51,northRamp.endZ+.91,high,0x423a35,[northRamp.end,5.25,-27.6,northRamp.endZ+.48])
// The video stops at the stair entrance. Stop navigation at the visible landings.
const cooler=1.56
const flightRise=11*.161
rect(1,splitX-1.76,splitX+1.88,-30.17,-28.8,high)
for(const sign of [-1,1]){
 const x=splitX+sign*1.07
 const setback=sign<0?downSetback:0
 rect(1,x-.71,x+.71,-34.16-setback,-30.17,(_,v)=>{
  const n=Math.min(11,Math.max(0,1+Math.floor((-30.45-setback-v)/.306)))
  return high+sign*n*.161
 })
}
// 06:14–08:47. Two full storeys between the marked 2F and study exit.
for(const k of [1,2,3]){
 const h=study[k]
 if(k===1){
  flat(1,6.8,14.13,-37.8,-29.4,h,stone,[11.94,13.81,-38.2,-27.73])
  rect(1,7.04,12.19,-38.16,-28.79,h)
 }else{
  if(k===3)rect(3,12.19,13.61,-38.2,-33.29,h)
  if(k===2)flat(2,11.74,14.13,-37.8,-29.4,h,0xbdb7a4,[12.19,13.61,-38.2,-29.76])
  // From the glass leaf the right aisle reaches the window wall.
  rect(k,5.82,11.1,-38.1,-37.73,h)
  rect(k,6.36,7.06,-38.2,-36.94,h)
  rect(k,5.69,7.04,-37.02,-29.93,h)
  rect(k,6.36,10.98,-37.02,-36.62,h)
  rect(k,10.22,10.98,-37.02,-33.35,h)
  rect(k,10.22,12.53,-33.78,-33.35,h)
  if(k===2)rect(2,7.32,10.98,-31.95,-30.04,h)
  if(k===2)rect(2,10.22,10.98,-33.5,-31.93,h)
 }
 flat(k,5.13,14.21,-41.2,-37.8,h,0x636362,[5.48,13.86,-41.2,-38.1])
 flat(k,14.21,27.4,-41.2,lip,h,0x636362,[13.86,26.94,-41.2,lip-.45])
 flat(k,-5.3,5.13,-41.2,lip,h,0x636362,[-4.87,5.48,-41.2,lip-.45])
 rect(k,12.05,13.61,-39.2,-37.5,h)
 if(k===3)continue
 const [first,second]=landings(k)
 flight(k,12.91,-41.2,0,-1.5,1.94,h,first,5,blue)
 flat(k,11.94,13.88,-45.04,-42.7,first,blue,[11.94,13.57,-44.7,-42.7])
 flight(k,11.94,-43.91,-4.32,0,2.26,first,second,15,blue)
 flat(k,5.68,7.62,-45.04,-42.78,second,blue,[6.02,7.62,-44.7,-42.78])
 flight(k,6.65,-42.78,0,1.58,1.94,second,study[k+1],5,blue)
}
function landings(k){
 const step=(study[k+1]-study[k])/25
 return [study[k]+5*step,study[k]+20*step]
}
// A downward glance over the car ramp moves only the eye, never the feet.
export function railLean(k,x,z,yaw,pitch){
 // #570–572. The projecting bay has its own railing north of the aisle.
 if(k===2&&x> -18.26&&x< -12.98)return .48*Math.max(0,Math.min(1,(x+18.26)/.49,(-12.98-x)/.35,
  (32.56-z)/.48,(Math.cos(yaw)-.46)/.37,(-pitch-.12)/.18))
 // Separate view from the west aisle next to the cleaning tools.
 if(k===2)return .48*Math.max(0,Math.min(1,(x+28.7)/.42,(-25.31-x)/.48,
  (32.61-z)/.47,(z-31.84)/.22,(Math.cos(yaw)-.55)/.29,(-pitch-.11)/.21))
 // 06:46–07:00. The phone passes the coping, the walker stays on
 // the gallery. Fade back before the louvres at either return.
 if(k===1&&z< -39.37&&z> -39.99){
  const inset=Math.max(Math.min(x-14.49,27.1-x),Math.min(4.85-x,x+5))
  return -.67*Math.max(0,Math.min(1,inset/.48,(z+39.99)/.57,
   (-Math.cos(yaw)-.21)/.34,(Math.abs(pitch)-.22)/.39))
 }
 // 04:35. Lean over the south rail only while looking down at the stone seats.
 if(k===1)return -.38*Math.max(0,Math.min(1,(x+25.54)/.36,(-24.62-x)/.26,
  (z+21.61)/.45,(-Math.cos(yaw)-.7)/.26,(-pitch-.56)/.55))
 if(k!==0)return 0
 const fade=Math.min(1,(x+56.62)/.34,(wellEdge-.1-x)/.34,(44.45-z)/.5,(z-43.64)/.27,
  (Math.cos(yaw)-.42)/.53,(-pitch-.33)/.58)
 return .16*Math.max(0,fade)
}
export function tourHeight(k,x,z){
 // The outside edge of the apron continues beyond the centre of the
 // walkable strip. Use its physical pitch without widening collision bounds.
 if(k===0&&x>=westBay.pathCrest&&x<=-43.89&&z>=apronTop&&z<52.2)return sideGrade(z)
 return surface(k,x,z)
}
export function tourMove(k,x,z,u,v){
 // Keep clear of the switch wall, then turn through the opening.
 if(k===1&&inside(u,v,-56.81,-53.94,35.68,36.74))return false
 if(k>=2&&galleryBlocked(u,v))return false
 const {foot,top,exit,z:axis}=siweiStair
 if(k===0||k===1){
  if(Math.abs(v-axis)<=.65){
   if(k===1&&x<foot&&u>=foot&&x>=top&&Math.abs(z-axis)<=.65)return 0
   if(k===0&&x>=foot&&u<foot&&x<=exit&&Math.abs(z-axis)<=.65)return 1
  }
  // The paired screens flank the ground landing. Keep its centre open.
  if(k===0&&Math.abs(u-exit)<.38&&Math.abs(v-gatePierZ)<.38)return false
  if(k===0&&Math.abs(u-exit)<.29&&Math.abs(v-axis)>.65&&Math.abs(v-axis)<2.03)return false
  if(k===0&&inside(u,v,top,foot-.000001,axis-1.17,axis+1.17))return false
  if(k===0&&u>=foot&&u<=exit&&Math.abs(v-axis)<1.12&&Math.abs(v-axis)>.65)return false
  if(k===1&&(inside(u,v,-24.8,-24.3,-23.36,-22.6)||inside(u,v,-24.69,-24.3,-26.96,rampZ-.53-.001)||inside(u,v,-25.08,-24.3,-26.83,-24.75)))return false
  if(k===1&&u>=-22.5&&u<splitX-2.36&&v< -28.52&&v> -29.38&&Math.abs((u+22.22)/4.15-Math.round((u+22.22)/4.15))<.117)return false
  if(k===1&&inside(u,v,3.68,3.95,-26.77,northRamp.endZ-.531))return false
  // The two outer piers project past the rail into the gallery.
  if(k===1&&v> -21.245&&v< -20.6&&(Math.abs(u+30.76)<.45||Math.abs(u+26.72)<.45))return false
  if(k===1&&inside(u,v,-26.5,-25.99,-24.54,-23.17))return false
  if(k===1&&inside(u,v,-25.25,-24.43,-29.68,-28.9))return false
  if(k===1&&v< -30.36&&v>=-37.13&&u> -24.91&&u<=-24.65)return false
  if(k===1&&inside(u,v,shortStart,shortStart+shortRun,-29.4,-26.51)&&Math.abs(v-shortAxis)>shortClear)return false
  if(k===1&&u< -38.02&&u> -38.94&&v> -23.3&&v< -19.42)return false
  if(k===1&&u>top-.46&&u< -25.32&&v> -21.12&&v< -17.38&&Math.abs(v-axis)>.65)return false
 }
 if(k===0&&u> -53.17&&u< -50.10&&v>43.32&&v<44.14)return false
 if(k===0&&u> -53.68&&u< -53&&v>43.32&&v<45.51&&(v<43.84||v>45.01))return false
 if(k===0&&inside(u,v,-53.36,-52.48,45.57,49.16))return false
 if(k===0&&inside(u,v,-50.26,-48.04,44.95,westSill.dispenser+.89))return false
 if(k===0&&inside(u,v,-43.94,-39.56,52.17,52.92))return false
 if(k===0&&inside(u,v,-44.08,-34.85,54.02,54.92))return false
 if(k===0&&inside(u,v,-44.19,-43.38,49.38,52.91))return false
 if(k===0&&inside(u,v,-48.49,-43.72,53.95,54.95))return false
 if(k===0&&inside(u,v,westBay.portal-.46,westBay.portal+.58,45.44,49.31)&&!portalClear(v))return false
 if(k<0||k>3)return null
 if(k===0&&z>lastRiser&&v<=lastRiser&&u>=-58.84&&u<=-57.08&&surface(0,x,z)!==undefined)return 1
 if(k===1&&z<=lastRiser&&v>lastRiser&&u>=-58.84&&u<=-57.08&&surface(1,x,z)!==undefined)return 0
 if(k===1&&inside(u,v,-61.39,-58.84,34.68,vestibuleEnd)&&surface(1,u,v)===undefined)return false
 if(k===1&&z<=lastRiser&&v>lastRiser&&inside(u,v,-59.19,-56.81,lastRiser,43.64))return false
 if(k===1&&inside(u,v,-59.18,-56.18,35.32,vest(35.72)))return false
 if(k===1&&inside(u,v,-56.82,-56.36,36.65,38.70))return false
 if(k===1&&inside(u,v,-56.83,-54.01,railZ-.28,43.55))return false
 if(k===1&&inside(u,v,-56.83,-54.01,40.25,43.55)&&surface(1,u,v)===undefined)return false
 if(k===1&&inside(u,v,-59.36,-54.19,35.68,40.61)&&surface(1,u,v)===undefined)return false

 if(k>0&&u>6.01&&u<7.33&&Math.abs(v+41.2)<.1){
  if(z< -41.2&&v>=-41.2&&k<3)return k+1
  if(z>=-41.2&&v< -41.2&&k>1)return k-1
  if(z>=-41.2&&v< -41.2)return false
 }
 const a=surface(k,x,z),b=surface(k,u,v)
 if(b!==undefined){
  if(k===0&&inside(u,v,-49.87,-48.03,46.08,49.6))return false
  if(k===0&&u< -53.06&&v>45.22&&v<49.7)return false
  if(k===1&&v>=-1.7&&v<=11.44&&u< -51.055&&Math.abs(v-10.8+4*Math.round((10.8-v)/4))<.48)return false
  if(k===1&&Math.abs(v-6.8)<.46&&u> -49.91&&u< -49.15)return false
  if(k===1&&u> -49.84&&u< -49.3&&v> -9.84&&v< -6.15)return false
  if(k===1&&u> -49.59&&u< -47.39&&v>=-11.73&&v< -11.34)return false
  if(k>0&&inside(u,v,13.79,14.94,-41.2,-40.57))return false
  if(k===1&&inside(u,v,7.42,9.19,-41.2,-40.38))return false
  if(k>0&&inside(u,v,7.42,11.69,-41.2,-40.67))return false

  if(k===1&&inside(u,v,3.99,5.11,-41.2,-40.57))return false
  if(k>1&&inside(u,v,4.59,6.245,-41.2,-39.91))return false
  if(k>1&&v< -40.34&&(inside(u,v,.18,3.72,-41.2,-40.34)||inside(u,v,15.78,19.72,-41.2,-40.34)))return false
  if(k>1&&inside(u,v,13.01,14.12,-36.98,-35.6))return false
  if(k===1&&studyBlocked(u,v))return false
  if(k===1&&inside(u,v,1.19,3.68,-27.67,-26.48))return false
  if(k===1&&inside(u,v,-1.82,1.56,boreTile-.25,-26.5))return false
  if(k===1&&Math.abs(u-cooler)<.59&&v> -29.49&&v< -28.185)return false
  if(k===1&&v< -28.55&&v> -29.37&&[splitX+2.48,...galleryPiers,...eastPiers].some(p=>Math.abs(u-p)<.48))return false
  if(a!==undefined&&Math.abs(a-b)>.2)return false
  if(k===0&&a===undefined&&u< -49&&v<49&&z<48.35)return false
  if(k===1&&u> -49.2&&u< -48.47&&v>30.12&&v<31.32)return false
  if(k===1&&u> -50.8&&u< -49.22&&v>30.12&&v<31.46)return false
  if(k===1&&u< -48.46&&u> -49.49&&v>19.57&&v<19.96)return false
  if(k===1&&v>=19.96&&v<=30.14&&(u< -48.47||u> -47.11))return false
  if(k===1&&u< -49.12&&u> -49.68&&v>30.12&&v<31.43)return false
  if(k===1&&u< -44&&v>=-17.53&&v< -11.73&&(u< -47.39||u> -46.07))return false
  if(k===1&&a===undefined&&u> -49.94&&v>20&&v<31.88)return false
  return k
 }
 if(a===undefined)return null
 if(k===0&&x>=-39.56&&(v<52.48||u> -38.27&&v<=54.02))return null
 if(k===0&&x> -43.9&&v>=52.48)return false
 if(k===0&&(z>50.38||x> -48.4||x> -49&&u>=-48.56&&v>=43.76&&v<=44.95||z>=46.45&&v>=46.45&&v<=49.86&&u< -53.06))return null
 if(k===1&&((x< -49.9&&z>32.7)||(x< -49.9&&z>18&&z<20)||(x< -49.7&&z>11.5&&z<12)||(x< -52&&z>40.65&&z<41.04)))return null
 if(k===3&&(z> -37.75||u>12.07&&u<13.68&&v<=-41.19))return null
 return false
}

function finishShortRisers(scene,risers){
 const wear=document.createElement('canvas')
 wear.width=768;wear.height=shortCount*48
 const ink=wear.getContext('2d')
 ink.fillStyle='#a99f8d';ink.fillRect(0,0,wear.width,wear.height)
 let seed=317
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<shortCount;i++){
  const bottom=48*(i+1)
  const shade=ink.createLinearGradient(0,bottom-48,0,bottom)
  shade.addColorStop(0,'#4d382533');shade.addColorStop(.45,'#ffffff09');shade.addColorStop(1,'#372a214f')
  ink.fillStyle=shade;ink.fillRect(0,bottom-48,768,48)
  for(let j=0;j<65;j++){
   const x=768*rand(),y=bottom-6-24*rand()
   ink.fillStyle=i===1?'#493e3244':'#53473224'
   for(let k=0;k<12;k++)ink.fillRect(x+rand()*14,y+rand()*6,rand()*4,rand()*3)
  }
 }
 const map=new CanvasTexture(wear);map.colorSpace=SRGBColorSpace
 const faces=new Mesh(mergeGeometries(risers),new MeshStandardMaterial({map,roughness:.94}))
 faces.receiveShadow=true;scene.add(faces)
}

export function buildTour(b,scene){
 northLink(b)
 xinyiDeck(b,scene,study[2],-29.4)

 function slab(l,r,n,s,y,c,t=.16){b((l+r)/2,y-t/2,(n+s)/2,r-l,t,s-n,c)}
 function wall(l,r,n,s,y,h,c=tile){b((l+r)/2,y+h/2,(n+s)/2,r-l,h,s-n,c)}
 function line(x,y,z,u,h,v,t,color){
  const dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
  const [m]=b((x+u)/2,(y+h)/2,(z+v)/2,len,t,t,color)
  const transform=new Matrix4().makeRotationY(-Math.atan2(dz,dx))
   .multiply(new Matrix4().makeRotationZ(Math.atan2(h-y,len)))
  transform.scale({x:Math.hypot(len,h-y),y:t,z:t})
  m.copy(transform.setPosition((x+u)/2,(y+h)/2,(z+v)/2))
 }
 function rail(x,z,u,v,y,h=y,color=white,dense=false,roundCap=false){
  const len=Math.hypot(u-x,v-z),n=Math.ceil(len/(dense?.16:1.22))
  for(const dy of (roundCap?[.1,.77]:[.1,.77,1.03]))line(x,y+dy,z,u,h+dy,v,.047,dy>1&&color===white?metal:color)
  for(let j=0;j<=n;j++){
   const f=j/n,t=dense&&j%7?.021:.046
   b(x+(u-x)*f,y+(h-y)*f+.52,z+(v-z)*f,t,1.04,t,color)
  }
 }
 // 100416 02:20–02:41. White infill has two rectangular rails.
 // The two stainless grips are offset towards the walker, not part of it.
 function timberGuard(x,z,u,v,y,h=y){
  const bays=Math.max(1,Math.round(Math.hypot(u-x,v-z)/.12))
  for(const dy of [.155,.965])line(x,y+dy,z,u,h+dy,v,.044,white)
  for(let i=0;i<=bays;i++){
   const f=i/bays,post=i===bays||i%10===0,t=post?.044:.024
   b(x+(u-x)*f,y+(h-y)*f+(post?.485:.56),z+(v-z)*f,t,post?.97:.81,t,white)
  }
 }
 // 07:26 and 07:57. A single repeating grid across the blue tile,
 // cropped back from the metal nosing. Keep the walking plane unchanged.
 const treadTile=document.createElement('canvas')
 treadTile.width=treadTile.height=256
 const paint=treadTile.getContext('2d')
 paint.fillStyle='#849ca8'
 paint.fillRect(0,0,256,256)
 paint.fillStyle='#475c69'
 paint.fillRect(0,0,256,2)
 paint.fillRect(0,0,2,256)
 for(let i=16;i<256;i+=32)for(let j=16;j<256;j+=32){
  paint.fillStyle='#abbac0'
  paint.beginPath()
  paint.arc(i,j,14,0,Math.PI*2)
  paint.fill()
  paint.fillStyle='#506875'
  paint.beginPath()
  paint.arc(i,j-1,12,0,Math.PI*2)
  paint.fill()
 }
 const dots=new CanvasTexture(treadTile)
 dots.colorSpace=SRGBColorSpace
 dots.wrapS=dots.wrapT=RepeatWrapping
 dots.anisotropy=4
 const treadFace=new MeshStandardMaterial({map:dots,roughness:.78,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 function gripGrid(x,y,z,w,d){
  const plane=new PlaneGeometry(w,d)
  const uv=plane.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/.3,uv.getY(i)*d/.3)
  const mesh=new Mesh(plane,treadFace)
  mesh.rotation.x=-Math.PI/2
  mesh.position.set(x,y+.0006,z)
  mesh.receiveShadow=true
  scene.add(mesh)
 }
 for(const [l,r,n,s,y,c] of material){
  slab(l,r,n,s,y,c)
  if(c===blue)gripGrid((l+r)/2,y,(n+s)/2,r-l,s-n)
  if(c===blue&&y>study[2])slab(l,r,n,s,y-.16,white,.147)
  if(c===wood&&n===30.14){
   // Boards cross the direction of travel and turn with the ramp.
   for(let i=0;i<18;i++){
    const x=l+(r-l)*(i+.5)/18
    b(x,y+.001,(s+n)/2,.006,.002,s-n,0x362d26)
    for(const d of [-.04,-.02,.02,.04])b(x+d,y+.001,(s+n)/2,.003,.002,s-n,0x513e33)
   }
  }else if(c===wood&&n===-11.73){
   // 03:27. Board grooves continue across the turn.
   for(let j=0;j<Math.ceil((s-n)/.018);j++)
    b((l+r)/2,y+.0006,n+(j+.5)*.018,r-l,.0012,.003,0x382e2a)
  }else if(c===wood&&n===-19.8){
   // 03:40. A seam separates boards turned through ninety degrees.
   const seam=l+1.54
   for(let v=n+.009;v<s;v+=.018)b((l+seam)/2,y+.0006,v,seam-l,.0012,.003,0x382e2a)
   for(let u=seam+.009;u<r;u+=.018)b(u,y+.0006,(n+s)/2,.003,.0012,s-n,0x382e2a)
   b(seam,y+.001,(s+n)/2,.012,.002,s-n,0x362d26)
  }else if(c===wood){
   const count=Math.ceil((s-n)/.105)
   for(let i=0;i<count;i++)b((l+r)/2,y+.002,n+(i+.5)*(s-n)/count,r-l,.004,.007,0x382d28)
  }
 }
 // 05:12–14. Light stone edges and uneven wear below each tread.
 const shortRisers=[]
 for(const {x,z,dx,dz,w,a,b:end,count,c,length,ex,ez} of runs){
  const n=count||Math.ceil(length/.105)
  if(c===blue&&end>study[2]){
   // The lower flight looks up at a plastered soffit, not blue tread undersides.
   const [soffit]=b(x+dx/2,(a+end)/2-.174,z+dz/2,dx?length:w,.324,dx?w:length,white)
   soffit.elements[dx?1:9]=(end-a)*(ex+ez)
  }
  for(let j=0;j<n;j++){
   const f=(j+.5)/n,h=a+(end-a)*(count?(j+1)/n:f)
   const t=count?.21:.135
   const [m]=b(x+dx*f,h-t/2,z+dz*f,dx?length/n:w,t,dx?w:length/n,count?c:[0x6b5146,0x805d4b,0x795747][j%3])
   if(x===-47.79||x===-46.73){
    // 02:20–02:39. Match each plank and its transverse grooves to the
    // continuous walking plane, including the two flush transitions.
    const slope=(end-a)/dz
    m.elements[9]=slope*m.elements[10]
    for(const d of [-.036,-.018,0,.018,.036]){
     const [groove]=b(x,h+slope*d+.0006,z+dz*f+d,w,.0012,.003,0x382e2a)
     groove.elements[9]=slope*groove.elements[10]
    }
    continue
   }
   if(x===-45.66){
    for(const d of [-.036,-.018,0,.018,.036])b(x+dx*f+d,h+.0006,z,.003,.0012,w,0x382e2a)
    continue
   }
   if(c===blue){
    gripGrid(x+dx*f+ex*.03,h,z+dz*f+ez*.03,dx?length/n-.064:w-.024,dx?w-.024:length/n-.064)
    const noseX=x+dx*j/n,noseZ=z+dz*j/n,rise=(end-a)/count
    b(noseX-ex*.003,h-rise/2,noseZ-ez*.003,dx?.006:w-.012,rise-.014,dx?w-.012:.006,0x375367)
    for(const d of [.012,.031,.05])b(noseX+ex*d,h+.001,noseZ+ez*d,dx?.008:w-.012,.002,dx?w-.012:.008,0x8da2ab)
    continue
   }
   if(x===shortStart){
    const rise=(end-a)/count,edge=x+dx*j/n
    const face=new PlaneGeometry(w-.012,rise-.012).rotateY(-Math.PI/2)
    const uv=face.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setY(i,(j+uv.getY(i))/count)
    shortRisers.push(face.translate(edge-.002,h-(rise+.012)/2,z))
    b(edge+.014,h-.006,z,.036,.012,w-.012,0xc4c2ba)
    continue
   }
   if(x===toe||x===-57.99){
    const u=x+dx*j/n,v=z+dz*j/n
    for(const inset of [.023,.053])b(u+ex*inset,h+.001,v+ez*inset,dx?.012:w-.14,.003,dx?w-.14:.012,0x666763)
    b(u-ex*.002,h-.082,v-ez*.002,dx?.005:w-.02,.15,dx?w-.02:.005,0x89867e)
    continue
   }
   if(x===siweiStair.top){
    // One non-slip inlay per drop, including the landing lip. The last
    // tread is already level with the lower gate and has no drop.
    const edge=x+dx*j/n,level=a+(end-a)*j/n
    b(edge-.034,level+.001,z,.062,.002,w-.39,0x716960)
    for(const d of [.012,.026,.04,.054])
     b(edge-d,level+.003,z,.006,.002,w-.39,0xd1c8b8)
   }
   else if(count)b(x+dx*j/n+ex*.024,h+.002,z+dz*j/n+ez*.024,dx?.024:w-.06,.005,dx?w-.06:.024,grey)
   else m.multiply(new Matrix4().makeScale(dx?.967:1,1,dz?.967:1))
  }
  if(x===shortStart)continue
  for(const sign of [-1,1]){
   const u=x+ez*sign*(w/2-.067),v=z-ex*sign*(w/2-.067)
   if(x===siweiStair.top){
    // 04:12–16. Continuous aggregate cheeks, square posts and three
    // slimmer crossbars. The bottom rail clears the top of the cheek.
    const color=0x593343
    const [m]=b(u+dx/2,(a+end)/2+.235,v,length,1.03,.188,stone)
    m.elements[1]=end-a
    for(const dy of [.86,1.065,1.27])line(u,a+dy,v,u+dx,end+dy,v,dy===1.27?.041:.026,color)
    for(let j=0;j<=13;j++){
     const f=j/13
     b(u+dx*f,a+(end-a)*f+1.01,v,.065,.54,.068,color)
    }
   }else if((x===-57.99||x===toe)&&sign===-1){
    // 100416 01:06–10 and 170957 00:39–44. A broad cap over two
    // thinner infills. Both runs meet the same square corner upright.
    const alongX=dx!==0,finishX=u+dx,finishZ=v+dz
    const [m]=b(u+dx/2,(a+end)/2+.157,v+dz/2,alongX?length:.13,.58,alongX?.13:length,stone)
    m.elements[alongX?1:9]=a-end
    const count=alongX?6:3,steel=0x575552
    for(const [h,t] of [[.535,.016],[.725,.016],[.93,.033]]){
     line(u,a+h,v,finishX,end+h,finishZ,t,steel)
     if(alongX){
      line(finishX,end+h,finishZ,-56.877,end+h,finishZ,t,steel)
      line(-56.877,end+h,finishZ,-56.877,end+h,43.64,t,steel)
     }
    }
    for(let i=1;i<=count;i++){
     const f=i/count
     if(alongX&&i===count)continue
     b(u+dx*f,a+(end-a)*f+.685,v+dz*f,.034,.507,.034,steel)
    }
    if(alongX){
     b(u,a+.685,v,.034,.507,.034,steel)
     b(-56.877,end+.685,v,.041,.507,.041,steel)
     b(-56.846,end+.157,43.673,.19,.58,.198,stone)
    }
   }else if(c===blue||(x===toe&&sign===1)||x===-57.99){
    // Wall-mounted handrail with short brackets on the study flights.
    const ox=-ez*sign*.024,oz=x===toe?-.15:ex*sign*.024
    line(u+ox,a+.91,v+oz,u+dx+ox,end+.91,v+dz+oz,.044,c===blue?metal:handrail)
    if(c===blue){
     // Ascending, positive sign is the inside (left) wall on all three flights.
     const X=u+ox,Z=v+oz,N=Math.ceil(length/.61)
     for(const height of sign===1?[.91,.65]:[.91]){
      if(height<.9)line(X,a+height,Z,X+dx,end+height,Z+dz,.038,metal)
      for(let j=0;j<N;j++){
       const f=(j+.5)/N,H=a+(end-a)*f+height
       b(X+dx*f-ox*2,H-.083,Z+dz*f-oz*2,dx?.024:.118,.023,dx?.118:.024,metal)
       b(X+dx*f,H-.047,Z+dz*f,.024,.093,.024,metal)
      }
     }
     if(!dx){
      const exit=dz>0
      b(X,(exit?end:a)+.455,Z+(exit?dz:0),.041,.91,.041,metal)
     }
    }else{
     const n=dx?4:2
     for(let i=0;i<n;i++){
      const f=(i+.5)/n
      bracket(u+dx*f+ox,a+(end-a)*f+.91,v+dz*f+oz,dx!==0)
     }
    }
   }else if(x===-47.79||x===-46.73||x===-45.66)timberGuard(u,v,u+dx,v+dz,a,end)
   else rail(u,v,u+dx,v+dz,a,end,count?metal:white,!count)
   line(u,a-.06,v,u+dx,end-.06,v+dz,.14,count?stone:grey)
  }
 }
 slab(-56.81,-56.18,vest(35.36),38.61,landingY,stone)
 slab(-59.18,-56.81,vestibuleEnd,41.52,6.68,white)

 // 08:30. Westward sightline from the fourth-floor study exit.
 for(const k of [2,3]){
  slab(westGalleryEnd,11.74,-29.4,-26.51,study[k],xinyiFloor)
  studyGallery(b,study[k],scene)
 }
 westFence(b,stone,metal,grey,white)
 // 162848 01:10.45. The raised edge drops directly to the lane.
 slab(westBay.mirrorBase.end,westBay.planterEnd,50.56,51.84,.07,stone,.07)
 slab(westBay.planterEnd,westBay.pathCrest,westBay.edge,51.84,.07,stone,.07)
 // 100416 00:02–05. Bikes face the aisle from the recess opposite
 // the hydrant, beyond the solid entry wall. Keep both wheels in the bay.
 const tyre=new TorusGeometry(.305,.028,6,24),rubber=new MeshStandardMaterial({color:0x21262a})
 for(let i=0;i<3;i++){
  const x=-55.84+i*.58,z=50.11+i*.065
  for(const a of [-.49,.49]){
   const m=new Mesh(tyre,rubber)
   m.rotation.y=Math.PI/2
   m.position.set(x,-2.775,z+a);scene.add(m)
   for(let j=0;j<4;j++){
    const dz=.29*Math.cos(j*Math.PI/4),dy=.29*Math.sin(j*Math.PI/4)
    line(x,-2.775-dy,z+a-dz,x,-2.775+dy,z+a+dz,.01,metal)
   }
   line(x,-2.77,z+a,x,-2.25,z+a*.54,.04,grey)
   line(x,-2.72,z,x,-2.28,z+a*.54,.035,grey)
  }
  line(x,-2.28,z-.28,x,-2.28,z+.28,.04,metal)
  line(x,-2.77,z+.49,x,-2.72,z,.03,metal)
  b(x,-2.24,z+.27,.14,.063,.23,0x322f2c)
  b(x,-2.24,z-.29,.43,.05,.045,grey)
 }
 // The drain portal and its fascia are built together in vehicle-entry.
 westGate(b,scene,stone,metal)
 // 170957 01:08.9. A solid wall and two recessed rails flank the
 // narrow return. The top stays level as the paving rises.
 wall(-43.5,-34.85,54.36,54.56,.06,1.44,stone)
 slab(-43.5,-34.85,54.33,54.59,1.55,0xbdbab0,.05)
 wall(-43.83,-39.82,52.45,52.62,.06,1.36,stone)
 slab(-43.83,-39.82,52.42,52.65,1.46,0xbdbab0,.04)
 wall(-43.82,-43.64,49.93,52.58,.06,returnCap-.11,stone)
 slab(-43.85,-43.61,49.93,52.58,returnCap,0xbdbab0,.05)
 // 162848 00:57–01:01. A drain replaces the dividing wall as
 // the rising concrete path meets the brick terrace.
 b(-39.045,.387,52.6325,1.55,.018,.285,coverFace)
 // The two ends of one sloping slab use the walking profile.
 const [rampSlab]=b(-41.795,.171,53.47,3.69,.118,1.78,0xb0aba0)
 rampSlab.elements[1]=gateGrade(-39.95)-gateGrade(-43.64)
 slab(-39.95,-38.27,52.48,54.36,.39,0xb0aba0,.118)
 for(let i=1;i<8;i++){
  const x=-43.64+i*.65
  b(x,gateGrade(x)+.001,53.47,.009,.004,1.76,grey)
 }
 // Recess in the street wall and the low curb beneath the rail.
 wall(-43.42,-39.89,54.32,54.36,.42,.024,grey)
 wall(-43.45,-39.82,54.27,54.36,.06,.32,stone)
 for(const x of [-43.4,-42.25,-41.1,-39.94])b(x,.965,54.334,.012,1.064,.056,grey)
 // Continuous stainless rail bends down to the low path.
 line(-44.04,1.263,49.8,-44.04,1.263,apronTop,.043,metal)
 line(-44.04,1.263,apronTop,-44.04,.917,apronFoot,.043,metal)
 line(-44.04,.917,apronFoot,-44.04,.917,52.38,.043,metal)
 for(const z of [50.2,51.1,52.18])b(-43.93,sideGrade(z)+.847,z,.24,.037,.037,metal)
 line(-44.04,.917,52.38,-43.82,.917,52.38,.043,metal)
 for(const y of [.67,.89])b(-43.83,y,54.407,.18,.034,.08,metal)
 wall(-50.35,-48.73,53.9,54.2,.42,1.33,0x85847b)
 for(const x of [-50.32,-48.8])wall(x-.076,x+.076,53.81,54.24,.42,1.43,stone)
 for(const y of [.506,1.73])b(-49.56,y,53.88,1.52,.057,.063,0x636259)
 // 170957 01:50–02:06. Low channel by the wall, elevated red bay opposite.
 b(-56.85,.073,53.72,20.1,.009,.12,grey)
 for(let i=0;i<25;i++)b(-53-i*.57,.079,53.72,.029,.01,.13,metal)
 // 170957 00:16–44. Sloping soffits follow the two runs. Keep
 // the inspection opening by the common landing free of a ceiling slab.
 for(const [x,z,dx,dz,w,h0,h1] of lowerFlights){
  const [m]=b(x+dx/2,(h0+h1)/2-.21,z+dz/2,Math.abs(dx)||w,.17,Math.abs(dz)||w,stone)
  m.elements[dx?1:9]=h0-h1
 }
 for(let i=0;i<4;i++)b(-52.24+i*.095,6.29,42.13,.067,.058,6.22,grey)
 for(let j=0;j<25;j++)b(-52.1,6.24,39.14+j*.245,.54,.04,.04,metal)
 b(-51.85,4.98,42.1,.16,1.25,.77,white)
 for(const z of [41.9,42.28])b(-51.94,5.39,z,.035,.11,.11,red)
 // Maintain the open sightline through the square screen at the turn.
 for(let j=0;j<8;j++)b(-59.28,1.28+.27*j,42.48,.13,.068,2.1,tile)
 for(let j=0;j<9;j++)b(-59.28,2.24,41.41+.27*j,.13,2.02,.07,tile)
 // 100416 00:43 and 170957 00:50. A deep jamb frames the view from
 // the last flight. Keep the rack against the transom wall.
 // A single recessed doorway, with metal returns on both reveals.
 wall(toe,westBay.wall,43.34,43.64,entryY,3.06,stone)
 wall(toe,-53.18,45.21,45.51,entryY,3.06,stone)
 wall(westBay.wall,-53.18,43.64,45.21,2.63,.79,stone)
 for(const z of [43.655,45.195]){
  b(-53.33,1.49,z,.08,2.26,.03,metal)
  for(const y of [.64,1.47,2.32])b(-53.28,y,z,.045,.069,.05,metal)
 }
 b(-53.33,2.62,44.425,.08,.035,1.57,metal)
 buildWestSill(b,wall,slab,stone,metal,red)
 // 100416 00:47.9. Keep the sightline over the sill to the scooter shutter.
 const iron=0x353a3c
 wall(westBay.wall-.52,westBay.wall,45.5,48.84,.36,.60,stone)
 slab(westBay.wall-.55,westBay.wall+.025,45.5,48.84,1.005,stone,.045)
 // The staircase cheek closes the north side of the opening.
 for(const y of [1.04,1.62,2.2,2.78])b(-56.21,y,45.507,4.82,.011,.014,grey)
 wall(westBay.wall-.4,westBay.wall,45.38,45.64,.36,2.99,stone)

 westTransom(b,wall,line,stone,glass,white,metal,iron)
 slab(-53.35,-49,43.32,46.45,3.49,stone,.14)
 slab(-49,-48.56,43.37,westSill.jamb,.36,stone)
 // 162848 01:10. The paving meets the post across the whole width.
 slab(-49,-43.61,49.4,apronTop,.416,stone,.24)
 const [apron]=b(-46.305,.243-.11,(apronTop+apronFoot)/2,5.39,.22,apronFoot-apronTop,stone)
 apron.elements[9]=sideGrade(apronFoot)-sideGrade(apronTop)
 const [grade]=b(-51.175,.308,45.625,4.35,.16,1.65,stone)
 grade.elements[9]=.056
 for(let j=0;j<westBay.courses;j++){
  const z=43.37+(j+.5)*westBay.tile
  const y=z<=44.8?.36:z>=46.45?.416:apronY(z)
  const tilt=z>44.8&&z<46.45?.056/1.65:0
  for(let i=0;i<12;i++){
   if(z>westBay.postZ&&i===11)continue
   const shade=[0xa96150,0xab6452,0xb06a56,0x9e594a,0xb06855][(i*13+j*17+i*j)%5]
   const [m]=b(-49-(11.5-i)*.35,y-.001,z,.344,.012,.344,shade)
   m.elements[9]=.344*tilt
  }
 }

 // Cut tiles fill the narrow strip up to the stair without extending across the grey passage.
 for(let j=0;j<westBay.courses;j++){
  const z=43.37+(j+.5)*westBay.tile
  const y=z<=44.8?.36:z>=46.45?.416:apronY(z)
  const [cut]=b(-53.275,y-.001,z,.144,.012,.344,0xa46150)
  if(z>44.8&&z<46.45)cut.elements[9]=.344*.056/1.65
 }
 // A grey border between the last complete row and the edge of the raised bay.
 slab(westBay.wall,-49,westBay.tileEnd,westBay.edge,.418,stone,.075)
 slab(-49-westBay.tile,-49,43.37+16*westBay.tile,westBay.tileEnd,.418,stone,.075)
 // 100416 00:47–49: tall desk, lower slatted seat, wood chest, sign bases.
 const frameBlue=0x567170
 for(const [z,h] of [[48.69,.81],[48.14,.45]]){
  for(const side of [-1,1]){
   const leg=z+.203*side
   for(const x of [-53.23,-52.87])b(x,.416+h/2,leg,.036,h,.036,frameBlue)
   b(-53.05,.456,leg,.40,.048,.033,frameBlue)
  }
  if(h>.5){
   b(-53.05,.416+h,z,.51,.042,.52,0x828783)
   b(-53.21,.96,z,.045,.09,.43,frameBlue)
  }else{
   for(let n=-2;n<=2;n++)b(-53.05,.416+h,z+n*.091,.44,.034,.078,0x778787)
   for(const x of [-53.22,-52.88])b(x,1.04,z-.213,.032,.44,.037,frameBlue)
   b(-53.05,1.222,z-.213,.38,.079,.042,frameBlue)
  }
 }
 b(-53.08,.586,47.5,.47,.34,.65,0x513a30)
 for(let i=0;i<5;i++)b(-53.08,.77,47.24+i*.13,.49,.035,.126,0x674d3f)
 for(const [z,h] of [[46.93,1.09],[46.48,1.46],[46.04,1.46]]){
  for(const side of [-1,1])b(-53.08,.431,z+side*.059,.37,.03,.085,grey)
  b(-53.16,.445+h/2,z,.026,h,.026,metal)
  b(-53.123,.445+h,z,.10,.026,.029,metal)
 }
 westTray(b,line)
 // 100416 01:02–12. High sill above the rail, solid cheek along the run.
 wall(-59.24,-56.8,45.41,45.5,.36,3.65,stone)
 wall(-56.8,-53.34,45.41,45.5,.36,3.04,stone)
 // Reverse view 170957 00:28.5. Solid sill, three rows, solid beam.
 wall(-59.24,-56.8,45.41,45.5,4.01,.25,stone)
 wall(-59.24,-56.8,45.41,45.5,5.01,.204,stone)
 for(let i=0;i<=10;i++)b(-59.16+i*.232,4.635,45.465,.096,.75,.132,0xb3bca2)
 for(let j=0;j<=3;j++)b(-58,4.275+.24*j,45.465,2.36,.094,.132,0xb3bca2)
 const southernLight=new Mesh(new PlaneGeometry(2.37,.75),new MeshBasicMaterial({color:0xfffdf2,toneMapped:false}))
 southernLight.rotation.y=Math.PI
 southernLight.position.set(-58,4.635,45.55)
 scene.add(southernLight)
 // The light over this landing is tied to the cross-flight soffit
 // in westStair so the slab cannot hide the fitting.
 // The 2F run now supplies the actual sloping soffit and divider.
 // Taper only the upper edge of the solid wall on the opposite side.
 const profile=new Shape()
 profile.moveTo(-56.8,3.4)
 profile.lineTo(-56.8,4.63)
 profile.lineTo(-54.15,3.45)
 profile.lineTo(-54.15,3.4)
 profile.closePath()
 b(0,0,45.41,1,1,1,stone,new ExtrudeGeometry(profile,{depth:.09,bevelEnabled:false}))
 // 100416 01:01 and 170957 00:44. The wall behind the three rails
 // returns under the sloped cheek; the ramp opens beyond the fifth tread.
 wall(wellEdge,toe,43.57,43.64,.22,2.88,stone)
 const cap=new Shape()
 cap.moveTo(wellEdge,3.10)
 cap.lineTo(wellEdge,3.45+(-54.15-wellEdge)*(4.63-3.45)/2.65)
 cap.lineTo(-54.15,3.45)
 cap.lineTo(toe,3.37)
 cap.lineTo(toe,3.10)
 cap.closePath()
 b(0,0,43.57,1,1,1,stone,new ExtrudeGeometry(cap,{depth:.07,bevelEnabled:false}))
 for(const y of [1.20,1.72,2.24,2.76])
  b((wellEdge+toe)/2,y,43.645,toe-wellEdge,.012,.012,grey)
 for(const y of [1.2,1.72,2.24,2.76,3.28])b(-55.12,y,45.404,3.52,.012,.012,grey)
 for(const x of [-56.43,-54.86,-53.49])b(x,2.38,45.404,.012,2.9,.012,grey)
 slab(-54.15,-53.35,43.64,45.41,3.55,white,.18)
 b(-57.97,2.87,45.46,.74,.13,.1,white)
 for(const x of [-58.71,-57.47])b(x,3.22,45.37,.043,.092,.23,metal)
 // 170957 00:39–45. The stripes belong to the actual B2 vehicle ramp.
 buildCarOpening(b,line,wall)
 // The high return above the first flight now forms its ceiling.
 wall(toe,westBay.wall,43.64,45.21,3.13,.24,stone)
 wall(-59.33,-59.18,36.82,45.54,.34,3.65,stone)
 // The vestibule opens directly beside the perforated screen.
 wall(-59.33,-59.18,39.74,41.74,6.53,.14,stone)
 for(const z of [40.23])b(-58,6.43,z,1.12,.055,.17,0xfff9d8)
 line(-59.08,4.61,vestibuleEnd,-59.08,4.61,lastRiser,.048,handrail)
 const screenFace=0xb3bca2,screenEdge=0x969b86
 const pitch=.25,baseY=3.99,northEdge=41.74
 function grilleBar(y,z,h,d){
  b(-59.259,y,z,.142,h,d,screenEdge)
  b(-59.183,y,z,.01,h,d,screenFace)
 }
 // 121318 frames 142–151. The same screen passes behind the cross
 // flight. Its top course runs level, even as the landing drops.
 const topRows=11,head=baseY+topRows*pitch
 for(let j=-8;j<=15;j++){
  const rows=j<0?10:topRows
  grilleBar(baseY+rows*pitch/2,northEdge+j*pitch,rows*pitch+.08,.081)
 }
 for(let j=0;j<=topRows;j++){
  const start=j===topRows?northEdge:northEdge-2,end=northEdge+15*pitch
  grilleBar(baseY+j*pitch,(start+end)/2,.081,end-start)
 }
 wall(-59.33,-59.18,41.71,45.51,head+.04,6.8-head-.04,stone)
 // The lowest band immediately above the marker has shallow recesses
 // without the through-light of the rows above (01:11.6).
 b(-59.246,4.115,44.49,.024,.176,1.99,0x939d82)
 // 100416 01:08–12. Floor marker above the handrail under the sill.
 for(const h of [2.73,3.28])b(-59.177,h,44.53,.009,.012,1.76,grey)
 b(-59.16,3.65,44.48,.04,.47,.36,white)
 b(-59.133,3.75,44.48,.017,.196,.31,0xe3c252)
 b(-59.133,3.55,44.48,.017,.196,.31,0xe9dfce)
 b(-59.12,3.55,44.48,.013,.151,.037,0xb44236)
 b(-59.12,3.485,44.48,.013,.025,.11,0xb44236)
 b(-59.12,3.61,44.517,.013,.028,.052,0xb44236)
 for(const h of [3.82,3.75,3.68])b(-59.12,h,44.48,.013,.036,.183,0x393430)
 for(const j of [-1,1])b(-59.12,3.75+j*.035,44.48-j*.074,.013,.07,.036,0x393430)
 // 100416 01:14–21. The orange swinging louvre occupies the middle
 // of the opening. A frosted transom and a blue tiled reveal flank it.
 const louvreX=-58.18,left=louvreX-.474,right=louvreX+.474
 wall(-59.18,left,vest(35.28),vest(35.39),3.7,2.96,stone)
 wall(right,corner,vest(35.28),vest(35.39),3.7,2.96,stone)
 wall(left,right,vest(35.28),vest(35.39),6.36,.3,stone)
 wall(left,right,vest(34.67),vest(34.71),3.7,2.66,0x84b8d1)
 slab(left,right,vest(34.7),vest(35.36),3.7,tile)
 slab(left,right,vest(34.7),vest(35.36),6.44,white,.08)
 for(const x of [left,right]){
  b(x,5.03,vest(34.99),.065,2.66,.62,0xa3cce5)
  b(x,5.03,vest(35.43),.049,2.66,.082,white)
 }
 for(let i=1;i<12;i++)b(left+.079*i,4.24,vest(34.714),.004,1.08,.006,0xa8cada)
 for(let j=1;j<14;j++)b(louvreX,3.7+j*.079,vest(34.714),.91,.004,.006,0xa8cada)
 b(louvreX,3.735,vest(35.35),.93,.07,.24,tile)
 for(const y of [5.62,5.71,6.32])b(louvreX,y,vest(35.43),.94,.05,.085,white)
 b(louvreX,6.015,vest(35.401),.89,.56,.028,0x95b5c2)
 for(const x of [left+.055,right-.055])b(x,5.035,vest(35.477),.054,1.05,.082,0x96451e)
 for(let i=0;i<14;i++){
  const [slat]=b(louvreX,4.617+i*.064,vest(35.48),.8,.058,.042,0xc96a29)
  slat.elements[6]=-.027
 }
 for(const h of [4.58,5.49])b(louvreX,h,vest(35.49),.86,.049,.064,0xab5325)
 for(const h of [4.73,5.35])b(left+.028,h,vest(35.53),.061,.084,.031,metal)
 for(const h of [4.26,4.91,5.56,6.21])b((right+corner)/2,h,vest(35.393),corner-right,.009,.005,grey)
 b(right+.164,5.53,vest(35.407),.212,.157,.028,0x637881)
 b(right+.164,5.53,vest(35.424),.16,.094,.008,white)
 b(right+.116,4.91,vest(35.419),.127,.177,.028,0xb8546c)
 b(right+.31,4.91,vest(35.413),.14,.08,.035,0xc2a259)
 // The curtained room belongs to westStair. A later tour cut here would
 // replace the walkable interior with the old shallow display recess.
 // The rail wraps the landing and returns onto both rakes.
 function bracket(x,y,z,south){
  const wx=south?x:-59.18,wz=south?45.41:z
  b(x,y-.0525,z,.019,.105,.019,metal)
  line(x,y-.105,z,wx,y-.105,wz,.019,metal)
  b(wx,y-.105,wz,south?.061:.028,.061,south?.028:.061,handrail)
 }
 for(const x of [-58.81,-57.78,-56.95])bracket(x,3.26,45.25,true)
 line(-56.85,3.26,45.25,-56.8,3.274,45.283,.045,handrail)
 line(-59,3.26,43.64,-59.08,3.274,43.64,.045,handrail)
 line(-59.0,3.26,45.25,-56.85,3.26,45.25,.048,handrail)
 line(-59.0,3.26,45.25,-59.0,3.26,43.64,.047,handrail)
 for(const z of [43.89,44.96])bracket(-59,3.26,z,false)
 // 100416 01:24–29. The landing extends west into a short vestibule.
 // Both door reveals stop beyond the threshold. Only the landing is walkable.
 slab(-60.56,-59.18,vest(35.36),vest(36.82),3.7,stone)
 slab(-60.56,-56.18,vest(35.28),vest(36.82),6.67,stone)
 b(-59.24,5.17,vest(36.61),.26,2.94,.42,stone)
 wall(-60.56,-60.1,vest(36.46),vest(36.82),3.7,2.93,stone)
 wall(-60.1,-59.29,vest(36.46),vest(36.56),3.7,.13,stone)
 wall(-60.1,-59.29,vest(36.46),vest(36.56),6.36,.27,stone)
 for(const x of [-60.1,-59.31])b(x,5.1,vest(36.49),.052,2.57,.068,metal)
 for(const h of [3.85,5.64,6.34])b(-59.7,h,vest(36.49),.82,.056,.068,metal)
 b(-59.7,5.1,vest(36.54),.79,2.51,.025,0xbcd4df)
 // Opposite door is partly open with a dark louvred panel.
 wall(-60.56,-60.47,vest(35.36),vest(36.46),5.83,.8,stone)
 wall(-60.56,-60.47,vest(36.23),vest(36.46),3.7,2.13,stone)
 b(-60.48,4.755,vest(36.014),.057,2.11,.45,0x354455)
 for(let i=0;i<19;i++)b(-60.444,4.19+i*.061,vest(36.03),.028,.054,.275,0x684533)
 for(const y of [4.23,4.9,5.57,6.24])b(-60.467,y,vest(36.345),.008,.011,.202,grey)
 b(-60.451,4.875,vest(36.356),.025,.083,.128,0xd4b984)
 b(-60.445,6.161,vest(35.5),.06,.101,.082,0xad3430)
 for(let i=0;i<8;i++)b(-61.306,4.75,vest(35.44)+.12*i,.009,2.08,.005,0xcbe2f2)
 for(let i=1;i<18;i++)b(-61.306,3.7+.12*i,vest(35.89),.007,.005,1.04,0xcbe2f2)
 b(-60.437,4.67,vest(35.837),.042,.237,.035,metal)
 b(-60.454,5.45,vest(36.348),.029,.196,.196,0x345783)
 const access=new Mesh(new TorusGeometry(.049,.008,6,20),new MeshStandardMaterial({color:white}))
 access.rotation.y=Math.PI/2
 access.position.set(-60.432,5.43,vest(36.36))
 scene.add(access)
 b(-60.429,5.48,vest(36.365),.016,.082,.016,white)
 b(-60.429,5.45,vest(36.335),.016,.015,.07,white)
 b(-60.429,5.516,vest(36.365),.018,.024,.024,white)
 // Light blue tiled reveals and a raised edge at the side opening.
 wall(-61.36,-61.31,vest(35.36),vest(36.46),3.7,2.17,0xadd6e6)
 slab(-61.36,-60.54,vest(35.36),vest(36.46),5.95,white,.12)
 slab(-61.36,-60.54,vest(35.36),vest(36.46),3.7,0xbad8e5)
 for(const z of [vest(35.36),vest(36.43)])b(-60.93,4.79,z,.82,2.18,.06,0x93b9cb)
 wall(-60.56,-59.18,vest(35.28),vest(35.39),5.87,.76,stone)
 for(const [l,r] of [[-60.56,-60.31],[-59.46,-59.18]])wall(l,r,vest(35.28),vest(35.39),3.7,2.17,stone)
 for(const x of [-60.31,-59.46])b(x,4.79,vest(35.39),.048,2.18,.1,metal)
 slab(-60.31,-59.46,vest(34.7),vest(35.39),5.99,white,.12)
 slab(-60.31,-59.46,vest(34.7),vest(35.39),3.74,0xbcdbe0)
 wall(-60.31,-59.46,vest(34.7),vest(34.76),3.74,2.13,0x87afc5)
 for(const x of [-60.31,-59.46])b(x,4.79,vest(35.02),.05,2.18,.58,0xc2d4da)
 for(let i=1;i<10;i++)b(-60.31+.085*i,4.79,vest(34.764),.005,2.12,.007,0xabcad6)
 for(let j=1;j<25;j++)b(-59.885,3.74+j*.085,vest(34.764),.84,.005,.007,0xabcad6)
 for(const z of [vest(35.74),vest(36.11)])b(-59.91,6.29,z,1.18,.054,.038,metal)
 for(let i=0;i<8;i++)b(-60.42+.15*i,6.285,vest(35.925),.022,.028,.4,metal)
 for(let i=0;i<3;i++)b(-59.91,6.335,vest(35.83)+i*.06,1.18,.038,.036,0x383638)
 for(const x of [-60.39,-59.45])b(x,6.41,vest(35.91),.03,.22,.027,metal)
 line(-59.08,4.61,vest(36.82),-59.08,4.61,vest(36.55),.048,handrail)
 line(-59.08,4.61,vest(36.55),-59.15,4.61,vest(36.55),.048,handrail)
 wall(-56.81,-56.18,35.32,35.88,3.7,2.96,stone)
 // 170957 00:16–27. Solid cheek hides the descending flight until
 // the viewer turns past its end. Keep the upper rake visible to its left.
 wall(-56.81,-56.61,35.36,38.40,3.5,3.18,stone)
 // 170957 20.65–23.3. The sign faces the upper stair. The cheek
 // ends before the rail corner, leaving a short open return on the right.
 wall(-56.81,-56.61,40.48,returnEnd,3.5,3.18,stone)
 wall(-56.81,-56.61,returnEnd,wellLip,3.5,.57,stone)
 b(-56.71,6.44,39.44,.2,.48,2.08,stone)
 // 22.8–23.6. The white plate straddles the second joint, just
 // above the handrail. The cropped symbol is too blurred to read.
 const signZ=returnEnd-.17,signY=landingY+1.06
 for(const h of [.44,1.17,1.90,2.63])b(-56.605,landingY+h,(40.48+returnEnd)/2,.012,.014,returnEnd-40.48,grey)
 b(-56.596,signY,signZ,.013,.23,.30,white)
 b(-56.587,signY,signZ,.006,.037,.039,red)
 for(const d of [-.022,.022])b(-56.587,signY+.045,signZ+d,.006,.048,.009,0x936763)
 for(const d of [-.066,0,.066])b(-56.587,signY-.047,signZ+d,.006,.008,.046,0x999789)
 // Stainless corner guard and separate end posts beside the sloping rail.
 wall(-56.61,-54.27,railZ-.08,wellLip,3.7,.37,stone)
 wall(-54.35,-54.19,wellLip,43.52,3.7,.37,stone)
 const guardCorner=-56.71,tip=-54.27
 for(const y of [4.15,4.38,4.61]){
  const t=y===4.61?.047:.029
  line(guardCorner,y,railZ,tip,y,railZ,t,handrail)
  line(guardCorner,y,returnEnd,guardCorner,y,railZ,t,handrail)
  line(tip,y,railZ,tip,y,43.52,t,handrail)
 }
 for(const [x,z] of [[guardCorner,returnEnd+.025],[guardCorner,railZ],[-56.54,railZ],[-55.43,railZ],[tip,railZ],[tip,43.50]]){
  b(x,4.34,z,.036,.54,.036,handrail)
  b(x,4.08,z,.074,.024,.074,metal)
 }
 // 00:16–19. A perimeter beam frames the light underside of the return.
 b(-54.26,6.91,39.59,.23,.5,2.16,stone)
 b(-53.38,6.92,38.57,1.93,.48,.24,stone)
 b(-54.25,6.91,37.46,.23,.5,2.01,stone)
 b(-55.45,6.99,37.8,.17,.39,1.64,stone)
 b(-55.44,7.06,38.49,2.2,.32,.18,stone)
 b(-56.75,6.47,38.85,.23,.63,.71,stone)
 slab(-56.68,-54.36,36.83,38.41,7.2,white,.075)
 // 170957 16.4. A pale recessed soffit with a deep exposed edge
 // between the cable tray and the partition. Keep the stair well open.
 slab(-56.61,-54.375,38.58,41.52,7.19,white,.11)
 wall(-54.375,-54.14,40.67,41.52,6.66,.53,stone)
 wall(-56.61,-54.375,41.36,41.52,6.80,.28,stone)
 // 100416 01:33 and 01:46–48. A ladder tray from the vestibule
 // rounds the return and passes between the riser and the stone pier.
 function tray(points,height){
  const section=(i,offset)=>{
   const [x,z]=points[i]
   const normal=(j,k)=>{
    const dx=points[k][0]-points[j][0],dz=points[k][1]-points[j][1]
    const len=Math.hypot(dx,dz)
    return [-dz/len,dx/len]
   }
   const [a,b]=normal(Math.max(0,i-1),i||1)
   const [c,d]=normal(i===points.length-1?i-1:i,Math.min(points.length-1,i+1))
   const scale=offset/(1+a*c+b*d)
   return [x+(a+c)*scale,z+(b+d)*scale]
  }
  for(let i=1;i<points.length;i++){
   for(const off of [-.185,.185,-.13,-.085,-.04,.005]){
    const [x,z]=section(i-1,off),[u,v]=section(i,off)
    const edge=Math.abs(off)>.16,h=height+(edge?0:.012)
    line(x,h,z,u,h,v,edge?.043:.028,edge?metal:0x383839)
   }
   const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)/.22)
   for(let j=0;j<n;j++){
    const ends=[-.185,.185].map(o=>{
     const [a,b]=section(i-1,o),[c,d]=section(i,o)
     return [a+(c-a)*j/n,b+(d-b)*j/n]
    })
    line(ends[0][0],height-.022,ends[0][1],ends[1][0],height-.022,ends[1][1],.026,metal)
   }
  }
 }
 tray([[-59.32,vest(35.925)],[-57.15,vest(35.925)],[-57.15,35.925],[-54.05,35.925],[-53.56,35.925],[-53.28,35.645],[-53.28,33.45],[-53,33.17],[-52.36,33.17]],6.29)
 tray([[-53.8,35.925],[-53.8,38.55],[-53.62,38.84]],6.29)
 // Close each unobserved end at a ceiling penetration.
 for(const [x,z,alongX] of [[-52.36,33.17,true],[-53.62,38.84,false]]){
  for(const d of [-.185,.185,-.13,-.085,-.04,.005])
   b(x+(alongX?0:d),6.748,z+(alongX?d:0),.038,.935,.038,metal)
  for(let j=0;j<5;j++)b(x,6.31+.21*j,z,alongX?.03:.39,.025,alongX?.39:.03,metal)
 }
 for(const x of [-55.74,-54.12]){
  for(const z of [35.73,36.12])b(x,6.403,z,.014,.278,.014,grey)
 }
 slab(-56.18,-54.18,35.68,36.82,6.67,stone)
 b(-54.105,6.83,36.24,.15,.64,1.15,stone)
 b(-53.47,6.79,34.87,1.31,.36,.22,stone)
 b(-53.43,6.775,33.13,1.69,.42,.23,stone)
 for(const z of [33.62,35.34,36.47,37.98]){
  const x=z<36?-53.28:-53.8
  for(const sign of [-1,1])b(x+sign*.2,6.726,z,.015,.938,.015,grey)
  b(x,6.238,z,.48,.034,.036,grey)
 }
 // Speaker and terminal on the north wall facing the stair.
 for(const x of [-56.75,-56.54])b(x,5.77,vest(35.436),.171,.228,.083,0xcabf9f)
 for(let j=0;j<9;j++)b(-56.75,5.709+j*.016,vest(35.481),.12,.006,.009,grey)
 line(-56.54,5.866,vest(35.45),-56.34,6.28,vest(35.77),.015,grey)
 // The previous electrical doors sat inside the reveal. Bring them
 // to its east face and run the conduit back to the red riser.
 for(const z of [35.13,35.46]){
  b(-54.151,5.45,z,.057,.722,.319,0xd4cbb2)
  b(-54.115,5.43,z+.116,.022,.107,.021,0x393834)
  b(-54.12,5.727,z,.009,.047,.12,white)
 }
 const riser=new Mesh(new CylinderGeometry(.065,.065,3.48,14),new MeshStandardMaterial({color:0x96372d}))
 riser.position.set(-54.064,5.44,34.726)
 scene.add(riser)
 for(const h of [4.05,5.18,6.3])b(-54.065,h,34.726,.145,.044,.145,0x653b32)
 for(let j=0;j<3;j++){
  const h=5.855+j*.036
  line(-54.144,h,35.48,-54.144,h,34.794,.018,grey)
  line(-54.144,h,34.794,-54.144,6.71,34.794,.018,grey)
 }
 b(-53.996,4.72,34.445,.2,1.74,.418,0xd6cdb7)
 b(-53.883,5.102,34.445,.028,.023,.402,grey)
 b(-53.882,4.7,34.445,.029,.11,.224,0x963731)
 b(-53.88,4.61,34.601,.029,.166,.022,grey)
 b(-53.86,5.362,34.445,.069,.123,.123,0xec3031)

 // Restore the cropped tile after all opening cuts. The old outer
 // strip ended at x=-53.02, leaving only 47 cm of the threshold.
 slab(-54.18,-53.02,35.68,36.43,3.7,0x65666a,.04)
 b(-53.3626,3.702,36.435,1.62,.004,.115,stone)
 for(const z of [36.374,36.496])b(-53.3626,3.702,z,1.62,.004,.007,0x514f4d)
 // 100416 02:04–02:23. Purple parapet on the gallery side,
 // pickets on the track side. No second white fence across the gallery.
 const edge=-46.832,insideEdge=-48.748
 timberGuard(edge,30.14,edge,32.14,3.7,3.7)
 // 140600 #224–232 and 100416 02:04. The timber-side pickets stop
 // against the sill. #227 shows a straight run between the two piers.
 const pierEast=-47.643,cutEnd=-43.235
 for(const [y,t,d,col] of [[.27,.54,.16,stone],[.553,.026,.19,0xc4c2ba],
  [.76,.026,.044,0x65578b],[.955,.026,.044,0x65578b],[1.18,.046,.044,0x65578b]]){
  b((pierEast+cutEnd)/2,3.7+y,32.22,cutEnd-pierEast,t,d,col)
 }
 for(const x of [pierEast+.036,-46.23,-46.113,-44.76,-44.643])
  b(x,4.57,32.22,.034,.64,.038,0x65578b)
 // Terminate against the court pier, closing the gap behind the guard.
 b(cutEnd,5.55,32.2,.68,3.7,.242,stone)
 for(let i=1;i<=6;i++)b(cutEnd,3.7+i*.52,32.2,.683,.009,.245,grey)
 b(pierEast+.014,5.72,32.44,.028,.19,.421,0xd8cfb0)
 b(pierEast+.033,5.72,32.44,.011,.135,.17,0x965675)
 timberGuard(-49.29,30.16,insideEdge,30.16,3.7,3.7)
 // Replace the cropped pier below the transfer beam, behind the turn.
 b(-47.963,5.04,32.44,.64,2.68,.6,stone)
 b(-47.963,6.21,32.1,.64,.37,.72,stone)
 for(const y of [3.84,4.57,5.30,6.03])b(-47.963,y,32.44,.644,.009,.604,grey)
 // Small pots sit on the timber side of the purple rail (02:15).
 const potShape=new CylinderGeometry(.045,.033,.074,10)
 const clay=new MeshStandardMaterial({color:0x58443a})
 const blade=new CylinderGeometry(.002,.017,.081,5)
 const greens=[0x395125,0x657c36,0x859344].map(color=>new MeshStandardMaterial({color}))
 for(let j=0;j<6;j++){
  const x=-49.66+.21*j
  const pot=new Mesh(potShape,clay)
  pot.position.set(x,4.306,32.16)
  scene.add(pot)
  for(let i=0;i<7;i++){
   const a=i*2.4+j
   const leaf=new Mesh(blade,greens[(i+j)%3])
   leaf.position.set(x+.022*Math.sin(a),4.362,32.16+.022*Math.cos(a))
   leaf.rotation.set(.58+.17*(i%4),a,0,'YXZ')
   scene.add(leaf)
  }
 }
 // Round stainless handrails wrap the tiled pier and follow the slope.
 const brackets=new Map()
 function grip(x,y,z,u,h,v){
  const mesh=new Mesh(new CylinderGeometry(.022,.022,Math.hypot(u-x,h-y,v-z),12),gripFinish)
  mesh.position.set((x+u)/2,(y+h)/2,(z+v)/2)
  mesh.quaternion.setFromUnitVectors(mesh.up,mesh.position.clone().set(u-x,h-y,v-z).normalize())
  // Keep long, individually pickable rails. Group nearby short supports
  // by landing so a distant stair never keeps the whole route visible.
  if(mesh.geometry.parameters.height>=.5){scene.add(mesh);return}
  const cell=[Math.floor(x/6),Math.floor(y/3.7),Math.floor(z/6)].join('/')
  if(!brackets.has(cell))brackets.set(cell,[])
  mesh.updateMatrix()
  brackets.get(cell).push(mesh.geometry.applyMatrix4(mesh.matrix))
 }
 const gripFinish=new MeshStandardMaterial({color:0xb2b7b8,metalness:.44,roughness:.28})
 for(const dy of [.7173,1.1773]){
  const h=3.7+dy
  grip(-49.242,h,31.206,-48.65,h,31.206)
  grip(-48.65,h,31.206,-48.65,h,30.14)
  grip(-48.65,h,30.14,-48.65,low+dy,19.96)
  grip(-46.93,h,32.035,-46.93,h,30.14)
  grip(-46.93,h,30.14,-46.93,low+dy,19.96)
  grip(-46.93,h,32.035,-47.72,h,32.035)
  grip(-47.72,h,32.035,-47.72,h,32.16)
  // Keep brackets under both rails all the way to the level landing.
  for(const side of [-1,1])for(let j=0;j<=8;j++){
   const z=30.14-10.18*j/8,y=h+(low-3.7)*j/8
   const x=-47.79+side*.86
   grip(x,y,z,x,y-.14,z)
   grip(x,y-.14,z,x+side*.1,y-.14,z)
  }
 }
 // 02:39–42. The handrails wrap the end and return to the tile,
 // leaving the west side clear across the double stone threshold.
 timberGuard(edge,18.11,edge,19.96,low,low)
 timberGuard(-49.16,18.11,edge,18.11,low,low)
 timberGuard(-49.16,19.93,insideEdge,19.93,low,low)
 for(const dy of [.7173,1.1773]){
  const h=low+dy
  grip(-46.93,h,19.96,-46.93,h,18.21)
  grip(-46.93,h,18.21,-49.22,h,18.21)
  grip(-49.22,h,18.21,-49.22,h,18.015)
  grip(-48.65,h,19.96,-48.65,h,19.83)
  grip(-48.65,h,19.83,-49.22,h,19.83)
  grip(-49.22,h,19.83,-49.22,h,20.02)
 }
 // Square stanchions continue above the white rail at the lower turn.
 for(const [x,z,dx,dz] of [[-48.99,18.11,0,.10],[-47.42,18.11,0,.10],
   [edge,18.42,-.098,0],[edge,19.67,-.098,0],[-49.04,19.93,0,-.10]]){
  b(x,low+.58,z,.042,1.16,.042,white)
  for(const dy of [.7173,1.1773])grip(x,low+dy,z,x+dx,low+dy,z+dz)
 }
 slab(-49.56,-49.16,18.04,19.96,low-.002,stone,.1)
 for(const [x,c] of [[-49.26,stone],[-49.46,0xc6c1b7]])b(x,low+.002,19,.198,.004,1.91,c)
 for(let j=0;j<24;j++){
  const x=-48.39+j*.033+(j>=12?.046:0)
  b(x,low+.432,18.21,.032,.62+.05*Math.sin(j*4),.107,j%2?0x293749:0x384451)
 }
 // Ground supports follow the recessed door and track grade in westLink.
 // Western wing and the elevator. Glazed door on the inside of the landing.
 function door(x,z,y,axis=false){
  const add=(u,h,w,t,c)=>b(x+(axis?u:0),y+h,z+(axis?0:u),axis?w:.1,t,axis?.1:w,c)
  add(0,1.15,1.49,2.3,glass)
  for(const d of [-.75,0,.75])add(d,1.16,.13,2.36,metal)
  for(const h of [.12,.96,2.32])b(x,y+h,z,axis?1.63:.14,.09,axis?.14:1.63,white)
 }

 wall(-51.99,-51.84,-14.4,11.44,low,3.04)
 slab(-52,-49.12,-14.4,11.44,low+3.17,tile)
 for(let j=0;j<=6;j++){
  const z=10.8-j*4
  if(j===4||j===5)b(-51.68,low+1.52,z,.48,3.04,.48,tile)
  b(-50.5,low+2.91,z,2.72,.28,.4,white)
  if(j===4)courses(-51.836,z-3.76,z+.23,2.74)
 }
 // 100416 02:59–03:12. Tiled outer parapet, a high window bay,
 // then an open tree-facing span. Keep the lift approach independent.
 function courses(x,n,s,h){
  const z=(s+n)/2
  b(x,low+.065,z,.017,.13,s-n,0x989389)
  for(let i=.14;i<h;i+=.079)b(x,low+i,z,.007,.005,s-n,0x878374)
  for(let i=n+.2;i<s;i+=.2)b(x,low+(h+.13)/2,i,.008,h-.13,.005,0x878374)
 }
 function pier(x,z,w){
  b(x,low+1.52,z,w,3.04,.44,tile)
  b(x,low+.068,z,w+.026,.136,.462,0x96928a)
  for(let i=1;i<=12;i++)b(x,low+i*.242,z,w+.01,.006,.45,0x817d73)
  for(const sign of [-1,1]){
   for(let i=.08;i<w-.02;i+=.08)b(x-w/2+i,low+1.58,z+sign*.222,.005,2.88,.007,0x878477)
   for(let i=-2;i<=2;i++)b(x+sign*(w/2+.002),low+1.58,z+i*.084,.007,2.88,.005,0x878477)
  }
 }
 for(const z of [10.8,6.8,2.8,-1.2])pier(-51.63,z,.64)
 // 100416 03:00–03:09. The two projecting ends of the high
 // window stop on the sill. Only the next pier reaches the floor.
 // 03:07. Opposite the extinguisher, both pier feet pass together.
 pier(-49.39,6.8,.56)
 const windowStart=10.8,windowEnd=15.12,midWindow=(windowStart+windowEnd)/2
 for(const z of [windowStart,windowEnd]){
  b(-49.33,low+1.945,z,.38,2.19,.44,tile)
  for(let i=-2;i<=2;i++)b(-49.522,low+1.945,z+i*.081,.007,2.19,.006,grey)
  for(let j=1;j<=8;j++)b(-49.33,low+.85+j*.242,z,.39,.006,.45,grey)
  for(const side of [-1,1])for(let i=1;i<5;i++)
   b(-49.52+i*.076,low+1.945,z+side*.222,.006,2.19,.007,grey)
 }
 const sillLength=windowStart+3.16
 wall(-49.32,-49.15,-3.16,windowStart,low,.85)
 b(-49.235,low+.868,windowStart-sillLength/2,.218,.036,sillLength,0xf2eee4)
 courses(-49.324,-3.16,windowStart,.85)
 for(let d=-2.96;d<windowStart;d+=.2)b(-49.235,low+.887,d,.216,.003,.005,grey)
 const jambs=[windowStart,midWindow-.85,midWindow+.85,windowEnd]
 wall(-49.32,-49.15,windowStart,windowEnd,low,1.91)
 wall(-49.32,-49.15,windowStart,windowEnd,low+2.71,.51)
 courses(-49.324,windowStart,windowEnd,1.91)
 for(const [n,s] of [[jambs[0],jambs[1]],[jambs[2],jambs[3]]]){
  wall(-49.32,-49.15,n,s,low+1.91,.8)
  for(let j=0;j<10;j++)b(-49.324,low+1.957+j*.079,(n+s)/2,.007,.005,s-n,grey)
 }
 for(let j=0;j<6;j++)b(-49.324,low+2.745+j*.079,midWindow,.007,.005,windowEnd-windowStart,grey)
 for(let z=windowStart+.2;z<windowEnd;z+=.2){
  const above=Math.abs(z-midWindow)<.85
  b(-49.324,low+(above?2.965:2.565),z,.008,above?.51:1.31,.005,grey)
 }
 b(-49.22,low+2.31,midWindow,.042,.8,1.7,0xbacbc6)
 for(const z of [jambs[1],midWindow,jambs[2]])b(-49.255,low+2.31,z,.14,.81,.047,metal)
 for(const h of [1.91,2.71])b(-49.255,low+h,midWindow,.18,.045,1.74,white)
 for(const z of [8.8,4.8,.8]){
  courses(-51.836,z-1.78,z+1.78,1.26)
  b(-51.812,low+1.88,z,.058,1.25,3.45,0x73756c)
  for(let i=-3;i<=3;i++)b(-51.76,low+1.88,z+i*.57,.063,1.26,.032,metal)
  for(const h of [1.26,2.5])b(-51.762,low+h,z,.14,.047,3.5,white)
 }
 const extinguisher=new Mesh(new CylinderGeometry(.075,.075,.51,14),new MeshStandardMaterial({color:0xb31625}))
 extinguisher.position.set(-51.49,low+.456,7.105)
 scene.add(extinguisher)
 b(-51.49,low+.727,7.105,.09,.054,.08,grey)
 b(-51.49,low+.46,7.18,.074,.25,.01,white)
 b(-51.49,low+.31,7.071,.17,.048,.124,metal)
 // 100416 03:13–21. Solid capped parapet ends against the lift.
 for(const [n,s] of [[-14.4,-11.73],[-6.4,-3.16]]){
  wall(-49.32,-49.15,n,s,low,.85)
  b(-49.235,low+.868,(n+s)/2,.218,.036,s-n,0xf2eee4)
  courses(-49.324,n,s,.85)
  for(let d=n+.2;d<s;d+=.2)b(-49.235,low+.887,d,.216,.003,.005,grey)
 }
 pier(-49.26,-12.67,.39)
 pier(-51.63,-12.98,.64)
 wall(-51.92,-49.16,-14.45,-14.31,low,.88)
 // 03:26. Tiled sill with a separate band of frosted panels behind.
 b(-50.54,low+.893,-14.38,2.76,.033,.19,white)
 for(let j=1;j<11;j++)b(-50.54,low+j*.079,-14.307,2.76,.005,.007,grey)
 for(let i=1;i<14;i++)b(-51.92+i*.2,low+.44,-14.306,.005,.88,.009,grey)
 b(-49.99,low+.663,-14.296,.15,.144,.014,0x408988)
 b(-49.99,low+.663,-14.285,.104,.017,.008,white)
 for(const sign of [-1,1])line(-49.943,low+.663,-14.28,-49.989,low+.663+sign*.041,-14.28,.014,white)
 b(-50.54,low+1.32,-14.52,2.76,.85,.055,0xb3cbce)
 for(const y of [.92,1.55,1.68,1.9])b(-50.54,low+y,-14.47,2.76,.037,.04,0x754456)
 for(const x of [-51.75,-50.54,-49.27])b(x,low+1.4,-14.47,.043,1.01,.044,0x754456)
 // 03:22–25. Recess the two leaves into the shaft, with the call
 // panel and accessibility sign on the bridge side of the reveal.
 const face=-49.48,doorZ=-8.36,front=0xaaa9a1
 wall(-49.13,-47.16,-9.53,-6.4,low,3.12,front)
 wall(face,-49.13,-7.71,-6.4,low,3.12,front)
 wall(face,-49.13,-9.53,-9.01,low,3.12,front)
 wall(face,-49.13,-9.01,-7.71,low+2.18,.94,front)
 for(const h of [.85,1.73,2.61]){
  b(-48.32,low+h,-6.396,2.32,.012,.009,0x777873)
  for(const [n,s] of [[-9.53,-9.01],[-7.71,-6.4]])b(face-.004,low+h,(n+s)/2,.009,.012,s-n,0x777873)
 }
 b(-48.38,low+1.56,-6.396,.012,3.12,.008,grey)
 b(face-.008,low+2.61,-8.04,.019,.38,1.32,0x323535)
 for(let j=0;j<6;j++)b(face-.025,low+2.46+j*.059,-8.04,.036,.017,1.29,0x757675)
 for(const sign of [-1,1]){
  const z=doorZ+sign*.325
  b(-49.16,low+1.09,z,.054,2.16,.642,metal)
  b(-49.19,low+1.14,z,.018,1.62,.265,0x303332)
  b(-49.203,low+1.14,z,.014,1.56,.228,0x283b37)
  b(-49.308,low+1.09,doorZ+sign*.646,.353,2.18,.029,metal)
 }
 b(-49.31,low+2.17,doorZ,.362,.031,1.3,metal)
 b(-49.35,low+.005,doorZ,.424,.01,1.31,metal)
 for(const x of [-49.237,-49.273])b(x,low+.011,doorZ,.009,.003,1.28,grey)
 // Floor number on the inner jamb.
 b(-49.315,low+1.46,-8.985,.151,.17,.019,0x514e44)
 for(const d of [-.05,0,.05])b(-49.315,low+1.46+d,-8.972,.082,.013,.008,white)
 for(const sign of [-1,1])b(-49.315+sign*.035,low+1.46+sign*.025,-8.972,.012,.05,.008,white)
 b(face-.02,low+1.22,-9.219,.043,.94,.154,metal)
 b(face-.047,low+1.455,-9.219,.014,.21,.062,0x282828)
 for(const h of [.901,1.01,1.124])b(face-.05,low+h,-9.219,.018,.047,.046,h>1.1?0x273566:grey)
 b(face-.045,low+1.226,-9.365,.095,.132,.125,0xcecaba)
 // Blue flag perpendicular to the wall.
 b(face-.125,low+2.067,-9.34,.25,.237,.027,0x242357)
 const ring=new Mesh(new TorusGeometry(.049,.006,6,18),new MeshStandardMaterial({color:white}))
 ring.position.set(face-.132,low+2.043,-9.322)
 scene.add(ring)
 for(const [x,h,w,t] of [[-.148,2.14,.026,.026],[-.15,2.084,.011,.069],[-.116,2.058,.068,.011],[-.084,2.04,.011,.045],[-.069,2.019,.032,.011]])b(face+x,low+h,-9.321,w,t,.008,white)
 // Level metal threshold and round returns at the timber entrance.
 b(-49.262,low+.004,-10.635,.35,.008,2.046,metal)
 b(-49.608,low+.004,-9.417,.314,.008,.398,0x868580)
 for(const [z,endZ,endX] of [[-9.62,-9.725,-45.72],[-11.65,-11.545,-47.76]]){
  grip(-49.26,low,z,-49.26,low+1.048,z)
  grip(-49.26,low+1.048,z,endX,low+1.048,z)
  grip(endX,low+1.048,z,endX,low+.95,z)
  const lower=low+.61
  grip(-49.22,lower,endZ,-49.22,lower,z)
  grip(-49.22,lower,endZ,endX-.11,lower,endZ)
 }
 timberGuard(-49.19,-9.62,-45.72,-9.62,low)
 timberGuard(-49.19,-11.65,-47.76,-11.65,low)
 timberGuard(-45.72,-11.73,-45.72,-9.62,low)
 timberGuard(-47.74,-19.74,-47.74,-17.53,north)
 for(const h of [.61,1.048]){
  if(h>1){
   grip(-45.83,low+h,-9.62,-45.83,low+h,-9.725)
   grip(-47.76,low+h,-11.65,-47.76,low+h,-11.545)
  }
  grip(-45.83,low+h,-9.725,-45.83,low+h,-11.545)
  for(const z of [-10.04,-11.21]){
   grip(-45.83,low+h,z,-45.72,low+h,z)
   if(h>1)grip(-45.72,low+h,z,-45.72,low+.95,z)
  }
  grip(-47.87,low+h,-11.545,-47.62,low+h,-11.545)
  for(const u of [-47.62,-45.83]){
   grip(u,low+h,-11.545,u,low+h,-11.73)
   grip(u,low+h,-11.73,u,north+h,-17.53)
   for(let i=0;i<=7;i++){
    const z=-11.73-5.8*i/7,y=low+h+(north-low)*i/7
    grip(u,y,z,u,y-.074,z)
    grip(u,y-.074,z,u+(u< -46.73?-.113:.107),y-.074,z)
   }
  }
 }
 timberGuard(-47.74,-19.74,-45.66,-19.74,north)
 for(const z of [-11,-14.3,-17.8])b(-46.87,1.34,z,.19,2.68,.19,stone)
 // Wrap the approach grips around the landing without a second fence.
 for(const h of [.61,1.048]){
  grip(-47.62,north+h,-17.53,-47.62,north+h,-19.62)
  grip(-47.62,north+h,-19.62,-45.66,north+h,-19.62)
  grip(-45.83,north+h,-17.53,-45.83,north+h,-17.62)
  grip(-45.83,north+h,-17.62,-45.66,north+h,-17.62)
 }
 // The inside grip bends out toward the court, clear of the walking line.
 for(const [z,edgeZ,start] of [[-19.62,-19.723,-19.62],[-17.7,-17.597,-17.62]]){
  for(const h of [.61,1.048]){
   if(start!==z)grip(-45.66,north+h,start,-45.66,north+h,z)
   grip(-45.66,north+h,z,-38.66,north+h,z)
   grip(-38.66,north+h,z,-38.66,north+h,edgeZ)
   for(let i=0;i<=7;i++){
    const x=-45.66+i*.98
    grip(x,north+h,z,x,north+h,edgeZ)
    if(h>1)grip(x,north+h,edgeZ,x,north+.96,edgeZ)
   }
  }
 }
 // 03:58. Round rails terminate on the outside faces of the parapets.
 for(const [z,side] of [[-19.62,-19.81],[-17.7,-17.5]]){
  for(const h of [.61,1.048]){
   grip(-38.66,north+h,z,-38.42,north+h,z)
   if(h>1)grip(-38.42,north+h,z,-38.42,north+h,side)
  }
  grip(-38.42,north+.61,z,-38.42,north+1.048,z)
  grip(-38.42,north+1.048,side,-38.42,north+.94,side)
 }
 // Pillars under the second timber route reach the edge beams.
 for(const x of [-45.55,-41.3,-38.65,-33,siweiStair.exit]){
  const axis=x< -37?-18.66:-21.86
  if(x===siweiStair.exit)b(x,1.205,gatePierZ,.22,2.92,.22,stone)
  else b(x,1.31,axis+.92,.22,2.71,.22,stone)
  b(x,2.56,axis,.26,.18,2.23,stone)
 }
 // 100416 03:34–43. The grille belongs to the landing, not to
 // the bridge. Looking west, the high flight is to the right.
 const lobby=-50.52,back=-53.45
 slab(lobby,-47.8,-19.72,-15.4,low,0xfffdf9)
 slab(-54.85,-47.8,-19.72,-15.4,6.18,white,.19)
 wall(-54.85,-54.7,-19.72,-15.4,1.29,4.76,0x797874)
 wall(-54.85,lobby,-15.57,-15.4,2.79,3.26,0xbdbab2)
 // The return stops at the sill, keeping the upper landing visible.
 wall(lobby,-47.81,-15.57,-15.4,low,.88,tile)
 b(-49.165,low+.895,-15.485,2.71,.03,.21,white)
 wall(lobby,-47.81,-15.57,-15.4,low+2.68,.34,white)
 // The extinguisher is on the solid jamb at the foot of the down flight.
 wall(lobby,-49.78,-15.57,-15.4,low+.88,1.8,white)
 // A shallow side bay between the two tiled columns. No bridge exit.
 // Return around the existing elevator corridor without doubling its floor.
 wall(-51.07,-50.94,-15.4,-14.45,low,3.15,0x8e8981)
 for(const [l,r,n,t] of [[-51.07,-49.16,-15.4,-14.4],[-49.16,-47.8,-15.4,-11.73]]){
  slab(l,r,n,t,6.18,white,.19)
  slab(l,r,n,t,low,stone)
 }
 wall(-48.19,-47.99,-15.4,-11.73,low,.84,tile)
 b(-48.09,low+.858,-13.565,.23,.036,3.67,white)
 for(let j=1;j<=9;j++)b(-47.985,low+j*.084,-13.565,.011,.006,3.67,grey)
 wall(-54.85,lobby,-18.76,-18.63,2.79,3.26,0x989790)
 wall(-54.85,lobby,-17.16,-17.03,1.29,3.17,stone)
 const risers=10,rise=.157,step=(lobby-back)/risers
 for(const sign of [-1,1]){
  const z=sign>0?-17.895:-16.3
  for(let i=0;i<risers;i++){
   const x=lobby-(i+.5)*step,y=low+sign*rise*(i+(sign>0?1:0))
   b(x,y-.109,z,step,.218,1.45,stone)
   b(x+step/2-.024,y+.002,z,.031,.004,1.414,grey)
  }
  const h=low+sign*rise*risers
  slab(-54.72,back,z-.726,z+.726,h,stone)
  for(const edge of [z-.659,z+.659]){
   grip(lobby,low+.884,edge,back,h+.884,edge)
   for(let j=0;j<=4;j++){
    const x=lobby-j*step*2.5,y=low+.884+sign*rise*j*2.5
    grip(x,y,edge,x,y-.88,edge)
   }
  }
 }
 // 03:37. The underside over the descending side falls towards the back.
 const [bridgeSoffit]=b((lobby+back)/2,5.29,-16.3,lobby-back,.21,1.47,0x99978f)
 bridgeSoffit.elements[1]=1.41
 slab(-54.72,back,-17.04,-15.57,4.69,0x88847e,.21)
 b(-54.68,2.36,-16.36,.064,1.79,.93,0x73766f)
 b(-54.63,2.58,-16.36,.044,.047,.94,metal)
 // Side opening behind the short return, seen through the two piers.
 wall(-50.68,-50.52,-19.71,-18.76,low,.88,tile)
 b(-50.6,low+.894,-19.235,.195,.034,.95,white)
 for(let j=1;j<=10;j++)b(-50.515,low+.079*j,-19.235,.008,.005,.95,grey)
 b(-54.666,4.86,-19.235,.052,1.99,.944,0xbac9cc)
 b(-54.62,4.58,-19.235,.04,.049,.94,white)
 b(-54.62,5.13,-19.235,.04,1.52,.035,white)
 // 03:35–38. Two transverse headers, with the sloping soffit
 // terminating in the deeper one. Keep the centre of the ceiling clear.
 // Finish the exposed edge of the inclined slab.
 const [landingEdge]=b((lobby+back)/2,5.29,-17.062,lobby-back,.21,.068,white)
 landingEdge.elements[1]=1.41
 b(-50.67,5.735,-17.11,.36,.51,3.22,white)
 b(-48.92,5.79,-17.13,.31,.4,3.29,white)
 b(-49.98,5.79,-18.75,1.81,.4,.23,white)
 b(-50.56,4.313,-18.73,.32,2.572,.285,tile)
 for(let i=1;i<=10;i++)b(-50.56,low+i*.242,-18.73,.327,.006,.292,grey)
 for(let i=-1;i<=1;i++)b(-50.398,4.313,-18.73+i*.08,.005,2.572,.005,grey)
 for(const z of [-15.88,-18.39])pier(-48.11,z,.45)
 pier(-48.035,-12.3,.39)
 // 03:30–03:35. Fixed horizontal bars above the tiled parapet,
 // independent of the deck handrails that descend towards Siwei.
 for(const h of [1.13,1.53,1.93])grip(-48.04,low+h,-12.3,-48.04,low+h,-15.88)
 for(const z of [-13.5,-14.7])grip(-48.04,low+.86,z,-48.04,low+1.93,z)
 for(const z of [-15.69,-16.55,-17.67,-18.39]){
  grip(-47.935,low,z,-47.935,low+1.74,z)
  b(-47.935,low+.017,z,.09,.034,.09,metal)
 }
 for(const h of [.36,.81,1.26,1.72])grip(-47.935,low+h,-15.69,-47.935,low+h,-18.39)
 // Visible mounting, ceiling conduit and wall extinguisher.
 for(const y of [5.395,5.451]){
  grip(-50.45,y,-15.68,-50.45,y,-18.58)
  grip(-50.45,y,-15.68,-50.45,y-.12,-15.6)
  grip(-50.45,y,-18.58,-50.33,y,-18.7)
  grip(-50.33,y,-18.7,-48.19,y,-18.7)
 }
 b(-50.42,5.492,-18.51,.15,.239,.18,grey)
 for(const d of [-16.01,-18.12])grip(-50.45,5.394,d,-50.53,5.51,d)
 for(let i=0;i<8;i++){
  const drop=t=>5.39-.13*Math.sin(t*Math.PI)
  line(-50.33+i*.145,drop(i/8),-18.65,-50.33+(i+1)*.145,drop((i+1)/8),-18.65,.014,0x312f32)
 }
 b(-48.59,5.968,-17.04,.24,.044,.52,0xf5f0df)
 b(-48.59,5.942,-17.04,.163,.012,.448,0xfffae1)
 b(-48.31,5.742,-16.134,.163,.168,.073,metal)
 grip(-48.31,5.742,-16.134,-48.31,5.742,-16.38)
 b(-48.31,5.742,-16.38,.36,.124,.153,white)
 const fire=extinguisher.clone()
 fire.position.set(-50.13,low+.36,-15.706)
 scene.add(fire)
 b(-50.13,low+.63,-15.64,.072,.078,.16,grey)
 // 03:42. A separate short rise towards the frosted gallery.
 const upper=low+.63
 slab(-50.65,-48.19,-21.52,-19.69,upper,stone,.36)
 wall(-50.65,-50.49,-21.52,-19.69,upper,.97,tile)
 b(-50.57,upper+.987,-20.605,.19,.035,1.83,white)
 for(let j=1;j<12;j++)b(-50.485,upper+j*.079,-20.605,.01,.005,1.83,grey)
 b(-49.32,5.94,-20.57,2.91,.42,.36,0x94918a)
 b(-48.17,4.83,-20.61,.38,2.39,.4,tile)
 for(let j=0;j<4;j++)b(-49.42,low+(j+1)*.1575-.09,-18.65-(j+.5)*.26,1.94,.18,.26,stone)
 for(const x of [-48.36,-50.48]){
  const profile=new Shape()
  profile.moveTo(-18.11,low-.14)
  profile.lineTo(-18.11,low+.85)
  profile.lineTo(-18.65,low+.85)
  profile.lineTo(-19.69,upper+.85)
  profile.lineTo(-19.69,low-.14)
  profile.closePath()
  const g=new ExtrudeGeometry(profile,{depth:.16,bevelEnabled:false})
  g.rotateY(-Math.PI/2)
  b(x+.08,0,0,1,1,1,tile,g)
  line(x,low+.86,-18.11,x,low+.86,-18.65,.17,tile)
  line(x,low+.86,-18.65,x,upper+.86,-19.69,.17,tile)
  for(let j=1;j<=18;j++){
   const dy=.079*j,from=dy<=.85?-18.11:-18.65-(dy-.85)*1.04/.63
   if(from> -19.69)b(x,low+dy,(from-19.69)/2,.168,.005,from+19.69,grey)
  }
 }
 grip(-50.34,low+.69,-18.11,-50.34,low+.69,-18.65)
 grip(-50.34,low+.69,-18.65,-50.34,upper+.69,-19.69)
 // Frosted guards are above a suspended beam, not full-height glazing.
 slab(-48.19,-38.81,-21.56,-20.32,upper,stone,.36)
 for(let i=0;i<6;i++){
  const x=-47.25+i*1.51
  b(x,upper+.47,-20.39,1.396,.78,.058,0xb2ced0)
  b(x,upper+1.071,-20.39,1.418,.416,.039,0xddd4d0)
  for(const h of [.066,.892,1.046,1.19,1.365])b(x,upper+h,-20.34,1.51,.042,.047,0x69404a)
  for(const sign of [-1,1])b(x+sign*.71,upper+.702,-20.34,.042,1.376,.049,0x69404a)
 }
 pier(-47.97,-19.87,.38)
 grip(-47.717,2.69,-19.78,-47.717,5.89,-19.78)
 grip(-47.717,2.69,-19.78,-47.717,2.69,-20.38)
 // 04:00–04:16. Set doors back behind the covered apron.
 wall(-38.75,-33.95,-24.26,-24.12,north,3.24,white)
 wall(-38.75,-38.6,-24.26,-23,north,3.24)
 wall(-34.11,-33.95,-24.26,-23,north,3.24)
 slab(-38.75,-33.95,-24.26,-23,north+3.38,tile)
 // Covered entrance beside the eastbound stair.
 wall(-33.95,-30.79,-23.19,-23.01,north,3.22,white)
 wall(-28.11,-26.54,-23.19,-23.01,north,3.22,white)
 wall(-30.79,-28.11,-23.19,-23.01,north,1.035,white)
 wall(-30.79,-28.11,-23.19,-23.01,north+2.35,.87,white)
 // 04:18–24. A dark recessed sash and a pale skirting run up to the turn.
 b(-29.45,north+1.69,-23.16,2.68,1.32,.042,0x394241)
 for(let j=0;j<=4;j++){
  const x=-30.79+j*2.68/4
  b(x,north+1.69,-23.105,.046,1.32,.089,0x524838)
  if(j<4)b(x+.335,north+1.69,-23.131,.617,1.24,.014,[0x414748,0x575c59,0x3f4541,0x535951][j])
 }
 for(const h of [1.05,2.33])b(-29.45,north+h,-23.09,2.69,.05,.085,0x524838)
 b(-29.45,north+1.012,-23.035,2.69,.052,.237,0x716964)
 b(-30.24,north+.073,-22.997,7.4,.146,.034,0xc4c2ba)
 b(-30.46,north+2.69,-22.89,6.56,.055,.055,red)
 b(-33.74,north+2.475,-22.89,.055,.485,.055,red)
 b(-33.74,north+2.25,-22.95,.055,.055,.136,red)
 for(const x of [-30.95,-27.95]){
  b(x,north+2.945,-21.84,.32,.55,2.19,0xbd926f)
  line(x,north+2.16,-22.82,x,north+2.71,-21.62,.25,0xbd926f)
  for(const side of [-1,1]){
   const face=x+side*.161
   for(let j=1;j<=6;j++)b(face,north+3.22-j*.081,-21.84,.005,.005,2.19,0x85634b)
   for(let j=1;j<=9;j++)b(face,north+2.945,-22.95+j*.23,.005,.55,.006,0x85634b)
  }
 }
 // 04:02 and 04:07. The blank wall west of the doors is wider
 // than the return on the right. Two gold insets sit within a dark jamb.
 const portalX=-36.01
 b(portalX,north+1.16,-24.097,2.15,2.32,.045,0x433b33)
 for(const side of [-1,1]){
  const x=portalX+side*.51
  b(x,north+1.13,-24.035,1.012,2.26,.078,0x55493f)
  for(const d of [-.36,.36])b(x+d,north+1.16,-23.989,.023,1.815,.019,0xd2b96f)
  for(const y of [.255,2.065])b(x,north+y,-23.989,.743,.024,.019,0xd2b96f)
  b(x+side*.015,north+.126,-23.987,.967,.233,.017,0x72675a)
  const u=portalX+side*.076
  b(u,north+1.1,-23.92,.028,.342,.036,0x342f2a)
  for(const y of [.951,1.249])b(u,north+y,-23.957,.036,.038,.082,0x342f2a)
 }
 b(portalX,north+.019,-23.913,2.15,.038,.305,stone)
 for(const x of [-38.46,-33.95,-30.95,-27.95])b(x,north+1.61,-22.91,.35,3.22,.36,0xbc8864)
 slab(-38.65,-26.54,-23,-20.7,north+3.38,white)
 // The stair-side pier has a matching tiled pier on the west side.
 for(const x of [-38.585,-38.46,-33.95]){
  const z=x===-38.585?-20.778:-22.91
  if(x===-38.585)b(x,north+1.61,z,.32,3.22,.36,0xc69876)
  for(let j=1;j<14;j++)b(x,north+j*.23,z,.358,.006,.367,0x795b4e)
  for(const d of [-.09,0,.09])b(x+d,north+1.61,z+.182,.005,3.22,.006,0x795b4e)
 }
 b(-38.585,north+1.56,-20.581,.123,.218,.036,metal)
 b(-38.585,north+1.58,-20.558,.077,.11,.017,0x424643)
 b(-38.585,north+2.49,-20.57,.151,.321,.042,0x655279)
 b(-38.407,north+1.61,-20.57,.041,3.22,.045,metal)
 // Behind the white and burgundy parapet are gridded windows and
 // a lower ceiling with transverse beams, visible during the left pan.
 const lattice=document.createElement('canvas')
 lattice.width=32;lattice.height=64
 const pen=lattice.getContext('2d')
 pen.strokeStyle='#aaa69f';pen.lineWidth=2
 pen.beginPath();pen.moveTo(16,0);pen.lineTo(32,32);pen.lineTo(16,64);pen.lineTo(0,32);pen.closePath();pen.stroke()
 const net=new CanvasTexture(lattice)
 net.wrapS=net.wrapT=RepeatWrapping;net.repeat.set(30,8)
 const netMaterial=new MeshStandardMaterial({map:net,transparent:true,depthWrite:false})
 for(let i=0;i<3;i++){
  const x=-40.0-2.6*i
  wall(x-1.3,x+1.3,-21.76,-21.56,upper,.74,white)
  b(x,upper+1.414,-21.64,2.6,1.35,.09,0x313939)
  for(let j=-2;j<=2;j++)b(x+j*.61,upper+1.414,-21.567,.052,1.35,.065,0x73645c)
  const mesh=new Mesh(new PlaneGeometry(2.39,1.33),netMaterial)
  mesh.position.set(x,upper+1.414,-21.526);scene.add(mesh)
  b(x,5.848,-21.646,2.6,.29,.248,white)
  b(x-1.25,4.81,-21.026,.19,2.38,1.16,0xb98562)
  b(x,5.905,-21.03,.49,.046,.19,0xfffae1)
 }
 for(const z of [-21.07,-22.43,-23.82])b(-36.3,5.853,z,4.64,.31,.28,white)
 // Tile-clad haunches support the cross-beams at both ends.
 for(const x of [-38.46,-33.95]){
  line(x,5.09,-22.92,x,5.78,-21.94,.225,0xbc8864)
  b(x,5.85,-21.87,.31,.291,2.23,0xbc8864)
 }
 b(-35.91,5.966,-21.78,.58,.068,.226,0xd7d4bf)
 b(-35.91,5.928,-21.78,.49,.016,.157,0xfffae1)
 // 04:29–32. Each face has one frosted light and one barred light.
 // The barred lights meet at the corner. Both faces stay closed.
 const plum=0x593746
 for(const h of [.065,.69,.835,1.015]){
  b(-29.15,north+h,-20.775,9.6,.035,.042,plum)
  b(-24.38,north+h,-21.875,.042,.035,2.2,plum)
 }
 for(const z of [-22.975,-21.99,-21.91,-20.775])
  b(-24.38,north+.52,z,.055,1.04,.043,plum)
 b(-24.38,north+.38,-22.48,.032,.59,.906,0xc5dcda)
 for(let j=1;j<=7;j++)b(-24.38,north+.38,-21.91+j*.14,.033,.61,.026,plum)
 for(const h of [.14,.64,.855])b(-24.416,north+h,-21.95,.041,.098,.116,0x727779)
 for(const z of [-22.87,-22.36,-21.51,-21.04])b(-24.38,north+.928,z,.032,.18,.03,plum)
 for(const x of [-33.95,-30.76,-27.71,-26.54,-25.52,-25.44,-24.38])
  b(x,north+.52,-20.775,.046,1.04,.04,plum)
 b(-26.03,north+.38,-20.775,.976,.57,.034,0xc5dcda)
 for(let i=0;i<8;i++)b(-25.36+i*.124,north+.38,-20.775,.067,.612,.037,plum)
 for(const x of [-26.48,-25.48,-24.42]){
  b(x,north+.562,-20.81,.047,.455,.032,0x747778)
  b(x,north+.822,-20.81,.067,.146,.051,0x797e7f)
 }
 // 100416 04:13–16. The stair sees the pale backing and sill below
 // the horizontal rail. Keep the fabric on the gallery face only.
 for(const [l,r] of [[-33.88,-30.91],[-30.61,-28.85]]){
  const center=(l+r)/2
  b(center,north+.485,-20.742,r-l,.94,.026,0xbac8cb)
  b(center,north-.015,-20.71,r-l,.095,.165,stone)
  for(let i=1;i<4;i++)b(l+(r-l)*i/4,north+.49,-20.719,.036,.95,.042,plum)
 }
 // Cloth hangs on the corridor face with a gap above the floor.
 // Approximate the colour blocks without inventing lettering.
 for(const [left,right,violet] of [[-33.88,-30.94,true],[-30.58,-26.88,false]]){
  const w=right-left,x=(left+right)/2
  const sheet=document.createElement('canvas')
  sheet.width=1024;sheet.height=256
  const ink=sheet.getContext('2d')
  ink.fillStyle=violet?'#9974a3':'#bd3635';ink.fillRect(0,0,1024,256)
  ink.fillStyle=violet?'#bf99bb':'#ec9938'
  ink.beginPath();ink.moveTo(0,0);ink.lineTo(310,0);ink.lineTo(515,256);ink.lineTo(0,256);ink.fill()
  ink.lineWidth=6;ink.strokeStyle=violet?'#dfc7da':'#fed283'
  ink.strokeRect(13,12,998,232)
  ink.save();ink.translate(735,128);ink.rotate(-.11)
  ink.fillStyle=violet?'#774f80':'#7d3435';ink.fillRect(-145,-87,290,174)
  ink.strokeRect(-138,-80,276,160)
  ink.restore()
  for(let i=0;i<1024;i+=8){
   ink.fillStyle='rgba(255,255,255,'+(.05+.045*Math.sin(i*.061))+')'
   ink.fillRect(i,0,8,256)
  }
  const print=new CanvasTexture(sheet)
  print.colorSpace=SRGBColorSpace
  const cloth=new Mesh(new PlaneGeometry(w,.90),new MeshStandardMaterial({map:print,roughness:.95,side:DoubleSide}))
  cloth.position.set(x,north+.531,-20.83)
  cloth.castShadow=cloth.receiveShadow=true
  scene.add(cloth)
  for(let j=0;j<Math.floor(w/.52);j++)b(left+.19+j*.52,north+.991,-20.803,.013,.09,.078,white)
 }
 for(const x of [-30.95,-27.95,-30.76,-26.72]){
  const outer=x===-30.76||x===-26.72
  const z=outer?-20.79:-22.91,d=outer?.292:.365
  if(outer)b(x,north+1.61,z,.29,3.22,.29,0xc69876)
  for(let j=1;j<15;j++)b(x,north+j*.215,z,d,.007,d,0x76533d)
  for(const offset of [-.088,0,.088]){
   b(x+offset,north+1.61,z,.006,3.22,d+.004,0x76533d)
   if(outer)b(x,north+1.61,z+offset,d+.004,3.22,.006,0x76533d)
  }
 }
 // 04:49–53. The tiled pier frames the timber threshold.
 b(-24.42,north+1.61,-23,.27,3.22,.26,0xc69876)
 for(let i=1;i<15;i++)b(-24.42,north+i*.215,-23,.275,.007,.265,0x795b4e)
 for(const d of [-.067,0,.067]){
  b(-24.557,north+1.61,-23+d,.006,3.22,.005,0x795b4e)
  b(-24.42+d,north+1.61,-23.132,.005,3.22,.006,0x795b4e)
 }
 slab(-26.54,-24.28,-23.15,-20.7,north+3.38,tile)
 // 04:49–54. Wall on the left when facing north, short stair on the right.
 wall(-26.54,-26.39,-37.65,-23,north,3.24,white)
 slab(-26.52,-24.31,-29.4,-23.15,north+3.38,tile)
 // 04:50. Cabinet opens toward the landing, beside a rising main.
 b(-26.32,north+1.14,-23.86,.20,1.07,.83,red)
 b(-26.209,north+1.14,-23.86,.024,1.01,.77,0xb62932)
 b(-26.18,north+1.15,-24.15,.043,.161,.033,metal)
 for(const h of [1.2,1.29])b(-26.192,north+h,-23.86,.012,.019,.34,white)
 b(-26.28,north+1.61,-23.32,.102,3.22,.102,red)
 for(const h of [.26,1.84,2.95])b(-26.28,north+h,-23.32,.12,.045,.12,metal)
 b(-26.36,north+1.09,-26.81,.082,2.18,.94,0x544776)
 b(-26.29,north+.96,-26.47,.074,.05,.09,metal)
 b(-26.36,north+1.48,-25.82,.081,.59,.39,metal)
 b(-26.32,north+1.48,-25.82,.025,.52,.33,0x827e79)
 b(-26.14,north+2.54,-28.45,.52,.79,.95,white)
 for(let i=0;i<14;i++)b(-25.872,north+2.54,-28.84+i*.06,.021,.69,.029,0x454747)
 for(const z of [-24.9,-27.92,-31.3,-34.6])b(-25.4,north+3.107,z,.17,.054,1.16,0xfff6db)
 // 05:09–11. The lower aisle continues past the tiled pier.
 // Model two visible bays. The far light and length are provisional.
 slab(-26.52,-23.93,-37.65,-30.67,north,stone)
 slab(-26.52,-23.93,-37.65,-30.76,north+3.18,white)
 for(const z of [-30.83,-34.05,-37.35]){
  b(-24.48,north+1.57,z,.32,3.14,.33,0xc69876)
  b(-25.4,north+2.97,z,2.02,.24,.33,white)
  for(let i=1;i<15;i++)b(-24.48,north+i*.21,z,.324,.009,.334,0x775747)
 }
 for(const [a,c] of [[-37.35,-34.05],[-34.05,-30.83],[-29.66,-29.34]]){
  rail(-24.48,a,-24.48,c,north,north,plum)
  b(-24.48,north+.39,(a+c)/2,.041,.65,c-a,0xbacfd0)
 }
 const daylight=new Mesh(new PlaneGeometry(2.29,3.11),new MeshBasicMaterial({color:0xe1e9e9}))
 daylight.position.set(-25.24,north+1.555,-37.52)
 scene.add(daylight)
 for(const x of [-26.31,-25.38,-24.59])b(x,north+1.88,-37.48,.044,2.46,.056,metal)
 b(-25.39,north+2.49,-37.48,2,.048,.056,metal)
 rail(-26.39,-37.41,-24.48,-37.41,north,north,plum)
 // 04:50 and 05:09. The step-side curb stops short of the timber edge.
 b(-24.585,north+.073,-25.85,.42,.146,1.66,stone)
 b(-24.585,north+.15,-25.85,.426,.012,1.66,0xbdbab0)
 // The frosted return guards the slot between wood and masonry.
 rail(-24.38,-26.68,-24.38,rampZ-.83,north,north,plum)
 b(-24.38,north+.4,-25.79,.04,.67,1.73,0xbacfd0)
 for(const z of [-26.66,-24.89])b(-24.38,north+.56,z,.066,1.12,.061,metal)

 // 03:58–04:16. A broad level apron, an L-shaped solid guard,
 // and the brick pier between the stair mouth and covered passage.
 // Bridge enters between the two solid returns. The closer one
 // continues along the north side of the apron to the recessed doors.
 wall(-38.51,-38.33,-22.89,-19.77,north,.94,stone)
 b(-38.42,north+.961,-21.33,.216,.042,3.12,white)
 b(-36.23,north+.961,-17.475,4.56,.042,.202,white)
 b(-34.035,north+.961,-18.15,.202,.042,1.18,white)
 wall(-38.51,-33.95,-17.56,-17.39,north,.94,stone)
 wall(-34.12,-33.95,-18.74,-17.56,north,.94,stone)
 b(-34.045,north+1.61,-20.778,.325,3.22,.312,0xc69876)
 for(let j=1;j<14;j++)b(-34.045,north+j*.23,-20.778,.333,.006,.319,0x795b4e)
 for(let j=1;j<4;j++)b(-34.21,north+1.61,-20.934+j*.078,.009,3.22,.005,0x795b4e)
 b(-34.232,north+1.61,-20.947,.059,3.22,.061,metal)
 b(-36.255,north+3.13,-20.76,4.83,.24,.25,white)
 b(-30.79,north+3.01,-20.92,6.11,.086,.086,0xb34342)
 for(const x of [-33.35,-31.41,-29.47])b(x,north+3.13,-20.92,.023,.24,.023,metal)
 // 04:14.5. Mesh above open bars on each side of the landing.
 // Only the side screens are visible. No panel across the path.
 const stairs=siweiStair
 const screenColor=0x555651
 const pattern=document.createElement('canvas')
 pattern.width=pattern.height=32
 const ctx=pattern.getContext('2d')
 ctx.fillStyle='white'
 ctx.fillRect(0,0,32,32)
 ctx.globalCompositeOperation='destination-out'
 for(const [x,y] of [[8,8],[24,24]]){
  ctx.beginPath()
  ctx.arc(x,y,7.2,0,Math.PI*2)
  ctx.fill()
 }
 const perforation=new CanvasTexture(pattern)
 perforation.wrapS=perforation.wrapT=RepeatWrapping
 perforation.repeat.set(25,20)
 const screenMaterial=new MeshStandardMaterial({color:0x888881,metalness:.31,roughness:.52,
  map:perforation,transparent:true,side:DoubleSide,depthWrite:false})
 for(const side of [-1,1]){
  const {foot,exit,bottom}=stairs
  const z=stairs.z+side*.923,mid=z+side*.43
  // 04:13.5–15.5. The wings align with the far edge of the landing.
  // Keep the post centres, mesh and ground collision on the same line.
  b(exit,bottom-.18,mid,.144,.36,.915,stone)
  b(exit,bottom+1.21,z,.072,2.42,.069,screenColor)
  b(exit,bottom+1.11,z+side*.86,.048,2.22,.047,screenColor)
  for(const h of [.051,.76,1.48,2.20])b(exit,bottom+h,mid,.051,.044,.86,screenColor)
  for(let j=1;j<6;j++)b(exit,bottom+.74,z+side*j*.86/6,.024,1.48,.022,screenColor)
  const screen=new Mesh(new PlaneGeometry(.821,.68),screenMaterial)
  screen.rotation.y=Math.PI/2
  screen.position.set(exit,bottom+1.84,mid)
  scene.add(screen)
  // Solid returns continue the stair cheeks to the exit. The thin
  // metal frames stand inside them, leaving the centre of the path free.
  const run=exit-foot,center=(exit+foot)/2
  b(center,bottom+.235,z,run,1.03,.188,stone)
  for(const h of [.86,1.065,1.27])b(center,bottom+h,z,run,.035,.04,screenColor)
  for(const x of [foot+.05,center,exit-.05])b(x,bottom+1.01,z,.039,.54,.04,screenColor)
  const inner=z-side*.125
  for(const x of [foot+.044,exit-.04])b(x,bottom+1.16,inner,.042,2.32,.036,screenColor)
  for(const h of [.046,2.3])b(center,bottom+h,inner,run,.04,.036,screenColor)
 }
 b(stairs.exit-.03,stairs.bottom+.002,stairs.z,.036,.004,1.76,0x646462)
 // Retain a narrow strip of the lower passage beside the north steps.
 slab(-26.52,-20.18,-30.67,-29.4,north,stone)
 wall(-23.93,-20.18,-30.76,-30.64,north,3.38,white)
 finishShortRisers(scene,shortRisers)
 // 05:09–12. Both posts sit on the second tread, ahead of the tiled
 // cheeks. The grips are offset inward from the wall and pier faces.
 const shortTread=shortRun/shortCount
 const flange=new CylinderGeometry(.5,.5,1,20)
 for(const sign of [-1,1]){
  const z=shortAxis+sign*1.225,start=shortStart+2*shortTread,end=shortStart+shortRun
  const y=north+2*(high-north)/shortCount
  const x0=start,top=high+.82,base=y+.79
  const foot=start-shortTread*.58,railZ=shortAxis+sign*shortRail
  // The outer half of the plinth sits beyond the exposed tread.
  b(start-shortTread/2,y-.15,z+sign*.048,shortTread,.3,.076,stone)
  b(start-.005,(base+y)/2,z,.01,base-y,.15,tile)
  for(let j=1;j*.082<base-y;j++)
   b(start-.011,y+j*.082,z,.003,.006,.15,0x746b5e)
  b(foot,y+.009,railZ,.104,.018,.104,metal,flange)
  grip(foot,y+.975,railZ,end,high+.975,railZ)
  grip(foot,y,railZ,foot,y+.975,railZ)
  for(const t of [.17,.58,.965]){
   const u=x0+(end-x0)*t,h=y+.975+(high-y)*(u-foot)/(end-foot)
   const bottom=base+(top-base)*t
   grip(u,bottom,z,u,h,z)
   grip(u,h,z,u,h,railZ)
  }
  const [m]=b((x0+end)/2,(base+top)/2-.478,z,end-x0,.956,.151,tile)
  m.elements[1]=top-base
  const [cap]=b((x0+end)/2,(base+top)/2+.021,z,end-x0,.042,.17,tile)
  cap.elements[1]=top-base
  for(let i=1;i<11;i++){
   const f=i/11
   b(x0+(end-x0)*f,base+(top-base)*f+.021,z,.006,.045,.172,0x746b5e)
  }
  for(let i=1;i*.082<top-north;i++){
   const h=north+i*.082
   const lo=Math.max(0,(h-base)/(top-base)),hi=Math.min(1,(h-base+.956)/(top-base))
   if(hi>lo)b(x0+(end-x0)*(lo+hi)/2,h,z,(end-x0)*(hi-lo),.007,.155,0x746b5e)
  }
  for(let i=0;i<9;i++){
   const f=i/9
   b(x0+(end-x0)*f,base+(top-base)*f-.478,z,.007,.956,.156,0x746b5e)
  }
 }
 b(-24.84,north+1.58,-29.29,.325,3.16,.28,0xc69876)
 for(let j=-2;j<=2;j++)b(-24.84+j*.069,north+1.58,-29.29,.006,3.16,.287,0x755548)
 for(let j=1;j<=15;j++)b(-24.84,north+j*.205,-29.29,.33,.007,.287,0x755548)
 // 04:48–05:08. Grooved cross-boards lie on one continuous incline.
 {
  const {start:west,end:east,board}=northRamp
  const pitch=rampLength/153,grade=(high-north)/rampLength,drift=(northRamp.endZ-rampZ)/rampLength
  for(let i=0;i<153;i++){
   const x=west+(i+.5)*pitch,y=rampHeight(x)
   const [plank]=b(x,y-board/2,rampAxis(x),pitch,board,1.74,i%2?0x644c42:0x59463f)
   plank.elements[1]=pitch*grade
   plank.elements[2]=pitch*drift
  }
  // Nine cross grooves per board. Mipmaps filter the fine pattern at
  // grazing angles, retaining the solid sheared planks underneath.
  const face=document.createElement('canvas')
  face.width=512;face.height=128
  const ctx=face.getContext('2d')
  for(let i=0;i<2;i++){
   const offset=i*256
   ctx.fillStyle=i?'#68534b':'#604c45';ctx.fillRect(offset,0,256,128)
   for(let j=0;j<9;j++){
    const edge=offset+(j+.5)*256/9
    ctx.fillStyle='#342723';ctx.fillRect(edge-3,0,6,128)
    ctx.fillStyle='#856e62';ctx.fillRect(edge+3,0,2,128)
   }
   ctx.fillStyle='#2e2623';ctx.fillRect(offset,0,5,128)
  }
  const texture=new CanvasTexture(face)
  texture.colorSpace=SRGBColorSpace;texture.wrapS=RepeatWrapping
  texture.repeat.x=153/2;texture.anisotropy=8
  const surface=new PlaneGeometry(rampLength,1.734).rotateX(-Math.PI/2)
  const pos=surface.attributes.position
  for(let i=0;i<pos.count;i++){
   const u=pos.getX(i)+(west+east)/2
   pos.setXYZ(i,u,rampHeight(u)+.001,rampAxis(u)+pos.getZ(i))
  }
  surface.computeVertexNormals()
  const tread=new Mesh(surface,new MeshStandardMaterial({map:texture,bumpMap:texture,bumpScale:.003,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,roughness:.76}))
  tread.receiveShadow=true;scene.add(tread)
  // White pickets terminate at their top frame. The stainless grips
  // sit inboard, supported from the posts, not across the pickets.
  for(const side of [-1,1]){
   const z=rampZ+side*.855,inner=z-side*.095,endZ=northRamp.endZ+side*.855
   for(const h of [.093,.837])line(west,north+h,z,east,high+h,endZ,.039,white)
   for(let i=0;i<=240;i++){
    const x=west+rampLength*i/240,y=rampHeight(x),z=rampAxis(x)+side*.855,inner=z-side*.095
    if(i%12){
     b(x,y+.465,z,.019,.744,.023,white)
     continue
    }
    b(x,y+.538,z,.046,1.076,.048,white)
    for(const h of [.628,1.078]){
     b(x,y+h-.054,(inner+z)/2,.032,.029,.121,metal)
     b(x,y+h-.029,inner,.032,.06,.03,metal)
    }
   }
   for(const h of [.628,1.078]){
    grip(west,north+h,inner,east,high+h,endZ-side*.095)
    grip(west,north+h,inner,west,north+h,z)
   }
   // Close the reveal where wood meets the stone apron.
   b(west-.049,north+.512,z,.098,1.024,.05,white)
  }
  b(west-.013,north+.001,rampZ,.038,.003,1.69,metal)
 }
 const grout=0x777567,trim=0x4b4a45
 // Exposed gallery edge and pipe visible from the ramp at 04:58.
 b(-9.42,high-.19,-26.51,26.12,.31,.16,tile)
 // 04:58–05:08. Keep the tile joints on the exposed faces. The
 // pipe is carried outside the fascia, above the ground passage.
 for(let i=0;i<12;i++)b(-11.99,high+i*.078,-26.507,21.02,.006,.01,grout)
 for(let i=1;i<90;i++)b(-22.5+i*.233,high+.464,-26.507,.006,.93,.01,grout)
 for(let i=1;i<=3;i++)b(-9.42,high-.345+i*.078,-26.427,26.12,.006,.01,grout)
 const pipeZ=-26.31,pipeY=high-.64
 const pipe=new Mesh(new CylinderGeometry(.058,.058,26.12,12),new MeshStandardMaterial({color:0xcd4927}))
 pipe.rotation.z=Math.PI/2;pipe.position.set(-9.42,pipeY,pipeZ)
 pipe.castShadow=pipe.receiveShadow=true;scene.add(pipe)
 // 04:58. The line disappears behind the tiled stair. Estimate only
 // the exposed return, ending just inside the cheek.
 const bend=new TorusGeometry(.14,.058,10,12,Math.PI/2)
 bend.rotateZ(Math.PI/2).rotateX(Math.PI/2)
 const elbow=new Mesh(bend,pipe.material)
 elbow.position.set(-22.48,pipeY,pipeZ-.14)
 const inlet=new Mesh(new CylinderGeometry(.058,.058,.31,12),pipe.material)
 inlet.rotation.x=Math.PI/2
 inlet.position.set(-22.62,pipeY,pipeZ-.295)
 scene.add(elbow,inlet)
 const collar=new CylinderGeometry(.5,.5,1,12).rotateZ(Math.PI/2)
 for(let i=0;i<7;i++){
  const u=-22.28+4*i
  b(u,pipeY,pipeZ,.062,.134,.134,0x933e2b,collar)
  b(u,pipeY+.158,pipeZ,.032,.196,.032,metal)
  b(u,pipeY+.26,pipeZ-.105,.032,.035,.246,metal)
 }
 b(-10.16,1.132,-26.63,27.68,.012,.078,0xf3b52a)

 wall(-24.29,-22.49,-29.48,-29.37,north,3.42)
 wall(-22.5,splitX-2.36,-29.49,-29.38,high,3.2)
 // 05:28.38. A recessed doorway interrupts the sill just beyond the stair pier.
 // Another doorway appears at the left edge when looking back at 05:52–54.
 function recessedEntry(doorWest){
  const doorEast=doorWest+entryWidth
  wall(doorWest,doorEast,-29.49,-29.38,high+2.24,.96)
  slab(doorWest,doorEast,-29.82,-29.4,high,stone)
  wall(doorWest,doorEast,-29.85,-29.81,high,2.24,0x47443e)
  for(const edge of [doorWest+.024,doorEast-.024]){
   b(edge,high+1.12,-29.46,.048,2.24,.71,trim)
   b(edge,high+1.12,-29.102,.052,2.24,.019,metal)
  }
  b(doorWest+entryWidth/2,high+2.24,-29.46,entryWidth,.052,.71,trim)
  b(doorWest+entryWidth/2,high+.007,-29.18,entryWidth,.014,.072,trim)
  b(doorEast+.048,high+1.12,-29.25,.096,2.24,.258,tile)
  for(let j=1;j<10;j++)b(doorEast+.048,high+j*.224,-29.117,.096,.006,.01,grout)
  return doorEast
 }
 const doorEast=recessedEntry(doorWest)
 const secondEast=recessedEntry(secondWest)
 wall(splitX+2.39,doorWest,-29.49,-29.38,high,3.2)
 wall(doorEast,secondWest,-29.49,-29.38,high,3.2)
 wall(secondEast,6.77,-29.49,-29.38,high,3.2)
 const coolerWindow=secondEast+.096
 b(secondEast+.047,high+1.46,-29.082,.193,.367,.043,trim)
 b(secondEast+.047,high+1.46,-29.057,.171,.345,.009,white)
 for(let i=0;i<10;i++)b(coolerWindow+.052+i*.028,high+1.84,-29.247+.008*(i%2),.029,1.57,.014,i%2?0x69636c:0x857b85)
 const sillEnd=borePier-.23,afterStairWindow=doorEast+.096
 b((afterStairWindow+sillEnd)/2,high+.002,-29.015,sillEnd-afterStairWindow,.004,.151,stone)
 b((afterStairWindow+sillEnd)/2,high+.003,-28.935,sillEnd-afterStairWindow,.006,.012,trim)
 wall(7.75,11.82,-29.49,-29.38,high,1.034)
 wall(7.75,11.82,-29.49,-29.38,high+2.65,.55)
 slab(-26.52,galleryEnd,-29.48,-26.49,high+3.25,white)
 // 05:13–23. The first continuous parapet has no intervening piers.
 wall(-22.5,borePier-.02,-26.67,-26.51,high,.93)
 b(-11.99,high+.938,-26.59,21.02,.032,.188,tile)
 for(let i=1;i<12;i++)b(-11.99,high+i*.078,-26.676,21.02,.006,.012,grout)
 for(let i=1;i<90;i++)b(-22.5+i*.233,high+.464,-26.677,.006,.93,.012,grout)
 for(const h of [1.04,1.222])b(-11.99,high+h,-26.59,21.02,.039,.039,metal)
 for(let j=0;j<=17;j++)b(-22.46+1.23*j,high+1.081,-26.59,.038,.27,.038,metal)
 for(let j=0;j<4;j++){
  const x=-22.22+j*4.15
  b(x,high+1.525,-29.078,.49,3.05,.59,tile)
  b(x,high+.066,-29.078,.51,.132,.61,trim)
  for(let i=1;i<=12;i++)b(x,high+i*.235,-29.078,.497,.006,.601,grout)
  for(let i=-2;i<=2;i++)b(x+i*.081,high+1.575,-28.778,.006,2.88,.009,grout)
  for(const s of [-1,1])for(let i=1;i<=6;i++)b(x+s*.247,high+1.575,-29.38+i*.086,.007,2.88,.006,grout)
  b(x,high+2.945,-27.97,.39,.28,2.9,white)
  if(j===3)break
  const mid=x+2.075
  b(mid,high+2.98,-28,.2,.21,2.95,white)
  b(mid,high+.497,-29.25,3.66,.994,.25,tile)
  b(mid,high+.065,-29.119,3.66,.13,.035,trim)
  for(let i=2;i<=12;i++)b(mid,high+i*.078,-29.12,3.66,.006,.012,grout)
  for(let i=1;i<16;i++)b(x+.245+i*.229,high+.56,-29.12,.006,.86,.012,grout)
  b(mid,high+1.815,-29.29,3.65,1.64,.055,glass)
  b(mid,high+.998,-29.2,3.66,.048,.206,trim)
  for(const h of [1.02,2.245,2.64])b(mid,high+h,-29.228,3.64,.043,.09,trim)
  for(let i=-2;i<=2;i++)b(mid+i*.72,high+1.82,-29.225,.048,1.65,.084,trim)
 }
 galleryServices(b,high,-22.5,galleryEnd,-28.52,2.4,3.17)
 wall(1.31,3.68,-26.67,-26.51,high,.92)
 for(const x of [splitX+.67,...galleryPiers])b(x,high+2.95,-27.97,.41,.28,2.92,white)
 // Continue the tiled room side opposite the open parapet.
 wall(14.11,galleryEnd,-29.49,-29.38,high,3.2)
 // Close the narrow service recess at its last visible bay.
 wall(-20.56,-20.42,-30.76,-29.39,north,3.42,tile)

 slab(-26.51,-20.18,-30.76,-29.4,north+3.18,white)
 // 05:33–37. Open wash trough between the round window and timber turn.
 const basin=0xb3aa99
 b(2.53,high+.62,-27.02,1.82,.105,.774,basin)
 b(2.53,high+.714,-27.36,1.82,.24,.096,basin)
 b(2.53,high+.975,-26.701,1.82,.59,.125,basin)
 for(const x of [1.67,3.39]){
  b(x,high+.536,-27.02,.104,1.072,.77,basin)
  b(x,high+1.164,-26.91,.104,.184,.548,basin)
  const shape=new Shape()
  shape.moveTo(-27.405,1.072);shape.lineTo(-27.18,1.256);shape.lineTo(-27.18,1.072);shape.closePath()
  const cap=new Mesh(new ExtrudeGeometry(shape,{depth:.104,bevelEnabled:false}),new MeshStandardMaterial({color:basin}))
  cap.rotation.y=-Math.PI/2;cap.position.set(x+.052,high,0);scene.add(cap)
 }
 // Inside the basin the splashback is recessed behind the raised rim.
 b(2.53,high+.674,-27.023,1.61,.005,.538,0x514d47)
 b(2.53,high+.962,-26.767,1.61,.564,.011,0x93897c)
 b(2.53,high+1.274,-26.704,1.83,.025,.176,metal)
 b(2.53,high+.839,-27.36,1.63,.016,.104,0xb9b4a8)
 for(const x of [2.09,2.96]){
  can(x,.679,-27.04,.056,.056,.005,0x3c3934)
  b(x,high+1.026,-26.782,.104,.126,.022,0x675f56)
  grip(x,high+1.015,-26.78,x,high+1.015,-26.966)
  grip(x,high+1.015,-26.966,x,high+.929,-26.966)
  b(x,high+1.069,-26.84,.095,.025,.035,metal)
  b(x,high+1.137,-26.785,.19,.025,.06,white)
  b(x,high+1.051,-26.84,.029,.053,.028,metal)
 }
 function can(x,y,z,rt,rb,h,c){
  const m=new Mesh(new CylinderGeometry(rt,rb,h,18),new MeshStandardMaterial({color:c}))
  m.position.set(x,high+y,z);m.castShadow=m.receiveShadow=true;scene.add(m)
 }
 for(const x of [2.17,2.68,3.14]){
  can(x,.216,-27.09,.192,.139,.408,0xb33f2e)
  can(x,.423,-27.09,.17,.17,.007,0x702b21)
  b(x,high+.362,-27.285,.295,.018,.02,white)
  for(const s of [-1,1])b(x+s*.147,high+.362,-27.222,.018,.018,.144,white)
 }
 line(1.65,high+.18,-26.91,1.44,high+.18,-27.11,.081,0xd74b2f)
 b(1.44,high+.093,-27.11,.084,.186,.085,0xd74b2f)
 // 05:39–42. Flush ribbed landing, three white frames and two
 // continuous inboard handrails returning into the stone jambs.
 {
  const west=northRamp.end,east=5.61,south=northRamp.endZ+.855,northEdge=northRamp.endZ-.855
  const threshold=-26.51,mid=(threshold+south)/2,depth=south-threshold
  for(let j=0;j<96;j++){
   const x=west+(j+.5)*2/96
   b(x,high+.001,mid,j%8===0?.006:.004,.002,depth,0x191918)
   b(x+.006,high+.001,mid,.003,.002,depth,0x827767)
  }
  b(4.68,high+.002,threshold,2,.004,.04,metal)
  b(5.64,high+.46,-26.593,.093,.92,.164,stone)
  b(5.64,high+1.074,-26.578,.046,.294,.136,metal)
  for(const h of [1.04,1.222])grip(5.64,high+h,-26.59,5.71,high+h,-26.59)
  b(west,high+1.012,-26.592,.052,.204,.164,metal)
  b(5.64,high+.928,-26.593,.148,.033,.18,stone)
  for(const [x,z,u,v,n] of [[west,south,east,south,16],[east,south,east,threshold,17],[west,northEdge,west,threshold,3]]){
   for(const h of [.093,.837])line(x,high+h,z,u,high+h,v,.039,white)
   for(let i=1;i<=n;i++){
    const post=i===n||(n>=8&&i===(n===17?14:8)),t=post?.045:.021
    const a=x+(u-x)*i/n,c=z+(v-z)*i/n
    b(a,high+(post?.539:.465),c,t,post?1.078:.744,t,white)
    if(post&&i!==n)for(const h of [.628,1.078]){
     const dx=a===east?-.095:a===west?.095:0,dz=c===south?-.095:0
     grip(a,high+h-.028,c,a+dx,high+h,c+dz)
    }
   }
  }
  for(const dy of [.628,1.078]){
   const h=high+dy
   grip(east,h-.027,south,east-.095,h,south-.095)
   grip(west,h,south-.095,east-.095,h,south-.095)
   grip(east-.095,h,south-.095,east-.095,h,threshold)
   grip(east-.095,h,threshold,5.64,h,threshold)
   grip(west,h,northEdge+.095,west+.095,h,northEdge+.095)
   grip(west+.095,h,northEdge+.095,west+.095,h,threshold)
   grip(west+.095,h,threshold,west,h,threshold)
   for(const x of [west,east])grip(x,h,threshold,x,h,threshold-.077)
  }
 }
 for(let i=5;i<9;i++)b(-20.8+4*i,high+3.034,-27.93,1.38,.055,.2,0xfffae9)
 // Tile-faced return on the east jamb, before the next window.
 b(splitX+2.48,high+1.52,-29.108,.41,3.04,.53,tile)
 b(splitX+2.48,high+.065,-29.108,.425,.13,.55,trim)
 for(let i=1;i<=12;i++)b(splitX+2.48,high+i*.235,-29.108,.417,.006,.542,grout)
 for(let i=-2;i<=2;i++)b(splitX+2.48+i*.078,high+1.574,-28.837,.006,2.88,.007,grout)
 for(let i=1;i<=6;i++)b(splitX+2.272,high+1.574,-29.37+i*.079,.008,2.88,.006,grout)
 // 05:24–27. Looking north, left descends under a low soffit, right rises.
 slab(splitX-2.36,splitX+2.39,-30.45,-29.4,high,stone)
 for(const x of [splitX-2.34,splitX+2.34])wall(x-.05,x+.05,-34.65,-29.4,1.65,high+4.07-1.65,white)
 const dropEdge=-30.45-downSetback,lowerRear=-34.52-downSetback
 slab(splitX-2.29,splitX,dropEdge,-30.45,high,stone)
 // Deep reveal under the transverse beam, with the window above the lower landing.
 slab(splitX-2.31,splitX,lowerRear-.13,-30.49,high+2.67,white,.26)
 b(splitX-1.16,high+2.425,dropEdge+.26,2.29,.28,.37,white)
 slab(splitX-2.29,splitX-0.05,lowerRear,dropEdge-.72,high+2.34,0xb9b9b6,.21)
 wall(splitX-2.39,splitX-2.29,lowerRear-.13,-34.65,1.65,high+2.67-1.65,white)
 wall(splitX-2.29,splitX-0.05,lowerRear-.13,lowerRear,1.65,high+2.67-1.65,0x89898a)
 wall(splitX-0.05,splitX+0.05,lowerRear-.13,-34.52,1.65,high+2.67-1.65,0x969699)
 slab(splitX,splitX+2.39,-34.65,-29.48,high+4.07,white)
 wall(splitX-0.05,splitX+2.29,-34.65,-34.52,1.65,high+4.07-1.65,white)
 wall(splitX-0.05,splitX+0.05,-34.56,-33.81,1.65,high+4.07-1.65,white)
 for(const sign of [-1,1]){
  const x=splitX+sign*1.07,inner=splitX+sign*.074,outer=splitX+sign*2.16
  const end=high+sign*flightRise,offset=sign<0?downSetback:0
  const first=-30.45-offset,last=first-3.366,rear=-34.52-offset
  slab(x-1.07,x+1.07,rear-.05,last,end,stone)
  for(let j=0;j<11;j++){
   const y=high+sign*.161*(j+1),z=first-.153-j*.306
   b(x,y-.095,z,2.14,.19,.307,sign<0?0x777574:stone)
   b(x,y+.003,z+sign*.136,2.1,.006,.033,0xe2e2dd)
   b(x,y-.015,z+sign*.154,2.1,.031,.006,0xbfc5c8)
   b(outer,y+.064,z,.081,.158,.307,trim)
   for(const dz of [-.076,.076]){
    const top=high+.92+sign*flightRise*(first-z-dz)/3.366
    b(inner,(y+top)/2,z+dz,.023,top-y,.023,metal)
   }
  }
  for(const u of [inner,outer]){
   grip(u,high+.92,first,u,end+.92,last)
   grip(u,end+.92,last,u,end+.92,rear)
   grip(u,high+.92,first,u,high+.92,u===outer?-29.52:-30.18)
  }
  for(let j=0;j<5;j++)b(outer+sign*.08,high+.89+sign*flightRise*j/4,first-.8415*j,.185,.045,.04,metal)
  for(let j=0;j<4;j++)b(inner,end+.46,last-.063-j*.192,.026,.92,.026,metal)
  const posts=sign<0?10:2
  for(let j=0;j<posts;j++)b(inner,high+.46,-30.18+(first+30.18)*j/posts,.026,.92,.026,metal)
 }
 wall(splitX-0.046,splitX+0.046,-33.82,-30.449,high-1.9,1.9,0xadaaaa)
 for(let j=0;j<11;j++)b(splitX,high+(j+1)*.161/2,-30.603-j*.306,.09,(j+1)*.161,.307,0xbdbab4)
 grip(splitX-0.074,high+.92,-30.18,splitX+0.074,high+.92,-30.18)
 for(const parts of brackets.values())scene.add(new Mesh(mergeGeometries(parts),gripFinish))
 b(splitX+1.28,high+flightRise+1.055,-34.46,1.22,2.11,.077,0x827e73)
 b(splitX+1.28,high+flightRise+1.478,-34.41,1.08,1.125,.04,0x333d3e)
 b(splitX+0.81,high+flightRise+.95,-34.369,.072,.071,.067,metal)
 // The dark balustrade below the window is distinct from the glazing.
 const sill=high+.19
 b(splitX-1.12,sill+.765,lowerRear+.035,1.89,1.53,.065,0x485765)
 for(let j=0;j<=4;j++)b(splitX-2.06+j*.47,sill+.765,lowerRear+.085,.034,1.53,.045,0x25272c)
 for(const dy of [0,.81,1.53])b(splitX-1.12,sill+dy,lowerRear+.088,1.91,.053,.051,0x23262a)
 b(splitX-1.12,sill-.043,lowerRear+.132,2.02,.086,.264,0x636560)
 b(splitX-1.12,sill-.55,lowerRear+.081,1.96,.89,.104,0x3d4348)
 for(const h of [.18,.965])b(splitX-1.12,sill-h,lowerRear+.15,2,.043,.044,0x23272a)
 for(const x of [splitX-2.12,splitX-0.12])b(x,sill+.765,lowerRear+.11,.11,1.74,.205,0x62666a)
 // The descending shaft receives less light beyond the beam.
 for(const [x,near,side] of [[splitX-2.285,-29.405,1],[splitX-0.055,-33.82,-1]]){
  const face=new PlaneGeometry(near-lowerRear,3.98,8,1),colors=[]
  for(let j=0;j<face.attributes.position.count;j++){
   const z=(near+lowerRear)/2-side*face.attributes.position.getX(j)
   const light=.045+.756*Math.min(1,(z-lowerRear)/(dropEdge-lowerRear))**3
   colors.push(light,light,light*1.04)
  }
  face.setAttribute('color',new Float32BufferAttribute(colors,3))
  const reveal=new Mesh(face,new MeshStandardMaterial({vertexColors:true}))
  reveal.rotation.y=side*Math.PI/2
  reveal.position.set(x,high+.14,(near+lowerRear)/2)
  scene.add(reveal)
 }
 // 05:25.5–26. Two conduits bend around the wall rail above the extinguishers.
 b(splitX-2.175,high+1.95,-29.9,.23,.88,.63,white)
 for(const z of [-29.81,-30.02]){
  line(splitX-2.17,high+1.51,z,splitX-2.17,high+1.31,z,.058,metal)
  line(splitX-2.17,high+1.31,z,splitX-2.17,high+1.09,z-.13,.058,metal)
  b(splitX-2.17,high+.545,z-.13,.058,1.09,.058,metal)
 }
 for(const z of [-29.75,-30.08]){
  can(splitX-2.036,.32,z,.094,.094,.62,red)
  can(splitX-2.036,.66,z,.036,.094,.06,red)
  b(splitX-2.036,high+.72,z,.064,.09,.14,trim)
  b(splitX-1.94,high+.31,z,.013,.27,.079,white)
 }
 for(const z of [-30.82,-31.57]){
  b(splitX-2.267,high+2.02,z,.049,.41,.34,metal)
  b(splitX-2.239,high+2.02,z,.012,.348,.28,z===-30.82?0x68807b:0x393a3b)
 }
 b(splitX+2.185,high+1.41,-29.71,.057,.06,.53,metal)
 for(const x of [splitX-2.23,splitX+2.23])b(x,high+.061,-29.93,.11,.122,1.02,trim)
 b(splitX-2.23,high+.061,dropEdge+downSetback/2,.11,.122,downSetback,trim)
 b(splitX+2.21,high+1.41,-29.98,.16,.52,.25,0xd0bb84)
 for(const y of [1.295,1.58]){
  const button=new Mesh(new CylinderGeometry(.061,.061,.059,18),new MeshStandardMaterial({color:red}))
  button.rotation.z=Math.PI/2
  button.position.set(splitX+2.112,high+y,-29.98)
  scene.add(button)
 }
 const panel=new Shape()
 panel.moveTo(-1.4,0);panel.lineTo(1.4,0);panel.lineTo(1.4,3.22);panel.lineTo(-1.4,3.22);panel.closePath()
 const o=new Path();o.absarc(0,1.48,.7,0,Math.PI*2,true);panel.holes.push(o)
 const round=new Mesh(new ExtrudeGeometry(panel,{depth:boreDepth,bevelEnabled:false,curveSegments:32}),new MeshStandardMaterial({color:white}))
 round.position.set(-.085,high,boreInner);scene.add(round)
 // 05:32–33. Polished aggregate continues through the opening.
 const grain=document.createElement('canvas')
 grain.width=grain.height=128
 const grainContext=grain.getContext('2d')
 const chips=grainContext.createImageData(128,128)
 let state=321
 for(let i=0;i<chips.data.length;i+=4){
  state=state*16807%2147483647
  const shade=162+state%83
  chips.data.set([shade,shade,shade+3,255],i)
 }
 grainContext.putImageData(chips,0,0)
 const aggregate=new CanvasTexture(grain)
 aggregate.colorSpace=SRGBColorSpace
 aggregate.wrapS=RepeatWrapping
 aggregate.repeat.x=2*Math.PI*.697/boreDepth
 const lining=new Mesh(new CylinderGeometry(.697,.697,boreDepth+.004,128,1,true),
  new MeshStandardMaterial({map:aggregate,side:DoubleSide,roughness:.72}))
 lining.rotation.x=Math.PI/2
 lining.position.set(-.085,high+1.48,boreInner+boreDepth/2)
 scene.add(lining)
 // Tiled returns wrap both ends of the wall. Keep the end faces clear between joints.
 const jambDepth=boreOuter-boreTile+.025,jambZ=boreTile+jambDepth/2
 for(const x of [borePier,1.31]){
  b(x,high+1.525,jambZ,.23,3.05,jambDepth,tile)
  for(let j=1;j<=11;j++)b(x,high+j*.078,jambZ,.236,.006,jambDepth+.007,grout)
  for(const side of [-1,1])b(x+side*.116,high+.428,boreTile+.227,.007,.855,.006,grout)
 }
 b(-.085,high+.389,boreTile+.023,2.71,.778,.046,tile)
 for(let i=1;i<10;i++)b(-.085,high+i*.078,boreTile-.003,2.72,.006,.009,grout)
 for(let i=1;i<=11;i++)b(-1.43+i*.233,high+.39,boreTile-.004,.006,.78,.01,grout)
 for(const x of galleryPiers){
  b(x,high+1.521,-29.09,.444,3.042,.563,tile)
  b(x,high+.062,-29.09,.46,.124,.575,trim)
  for(let j=1;j<13;j++)b(x,high+j*.23,-29.09,.45,.006,.575,grout)
  for(let j=-2;j<=2;j++)b(x+j*.074,high+1.58,-28.802,.005,2.91,.008,grout)
  for(const side of [-1,1])for(let j=1;j<7;j++)b(x+side*.223,high+1.58,-29.37+j*.081,.006,2.91,.006,grout)
  if(x!==6.44)continue
  const center=x-.714
  b(center,high+1.17,-29.284,.952,2.34,.112,0x756958)
  for(const dx of [-.41,.41])b(center+dx,high+1.16,-29.22,.023,2.15,.023,0xb69b64)
  for(const dy of [.09,2.23])b(center,high+dy,-29.22,.84,.023,.023,0xb69b64)
  b(center-.329,high+1.053,-29.19,.036,.184,.064,metal)
 }
 // Stop each sill at the adjacent door reveal.
 for(const [a,d] of [[afterStairWindow,sillEnd],[coolerWindow,1.9],[2.36,5.25],[14.41,18.07],[18.53,22.19],[22.65,26.09]]){
  const x=(a+d)/2,w=d-a
  b(x,high+1.83,-29.285,w,1.64,.055,glass)
  b(x,high+1.023,-29.176,w,.052,.234,0xb4b0a2)
  b(x,high+2.295,-29.221,w,.052,.076,metal)
  b(x,high+.065,-29.105,w,.13,.039,trim)
  b(x,high+.517,-29.235,w,1.034,.238,tile)
  for(let j=1;j<=12;j++)b(x,high+j*.078,-29.111,w,.006,.012,grout)
  for(let u=a+.228;u<d;u+=.228)b(u,high+.51,-29.109,.006,1.02,.012,grout)
  const panes=a===afterStairWindow?2:a===coolerWindow?3:4
  for(let j=0;j<=panes;j++)b(a+.02+j*(w-.04)/panes,high+1.83,-29.222,.047,1.64,.07,metal)
  // 05:50–55. Gathered curtain visible through the end sash on both sides of the pier.
  if(d===1.9||d===5.25){
   for(let i=0;i<12;i++)b(d-.056-i*.031,high+1.84,-29.248+.008*(i%2),.032,1.57,.014,i%2?0x69636c:0x857b85)
   b(d-.434,high+1.83,-29.211,.028,1.64,.054,metal)
  }
  for(const y of [1.025,2.24,2.635])b(x,high+y,-29.219,w,.044,.076,metal)
 }
 // 06:06. Narrow tiled reveal separates the study transom and first sash.
 b(7.866,high+1.58,-29.27,.17,3.16,.225,tile)
 for(let j=1;j<40;j++)b(7.866,high+j*.078,-29.155,.172,.006,.009,grout)
 // 06:10–14. Tiled jamb and sign on the east side of the yellow passage.
 b(13.943,high+.072,-33.4,.046,.144,7.98,trim)
 b(14.18,high+1.43,-28.785,.395,.223,.025,white)
 const plaque=document.createElement('canvas')
 plaque.width=320;plaque.height=180
 const g=plaque.getContext('2d')
 g.fillStyle='#eeeae2';g.fillRect(0,0,320,180)
 g.fillStyle='#31446e';g.fillRect(121,16,78,82)
 g.fillStyle='#ffffff';g.font='65px sans-serif';g.textAlign='center';g.fillText('♿',160,81)
 for(const [cx,c] of [[76,'#262e49'],[244,'#ac3558']]){
  g.fillStyle=c;g.beginPath();g.arc(cx,37,10,0,Math.PI*2);g.fill()
  g.fillRect(cx-12,51,24,38)
  for(const dx of [-10,3])g.fillRect(cx+dx,85,7,24)
  if(cx>160){g.beginPath();g.moveTo(cx,47);g.lineTo(cx-21,90);g.lineTo(cx+21,90);g.fill()}
 }
 g.fillStyle='#ae2846';g.font='bold 57px sans-serif';g.fillText('←',76,158);g.fillText('→',244,158)
 const map=new CanvasTexture(plaque);map.colorSpace=SRGBColorSpace
 const signFace=new Mesh(new PlaneGeometry(.385,.216),new MeshStandardMaterial({map}))
 signFace.position.set(14.18,high+1.43,-28.769);scene.add(signFace)
 b(14.62,high+2.28,-29.03,.042,.218,.57,0x995236)
 for(const x of [12.43,13.47])for(const z of [-30.41,-33.46,-36.25]){
  b(x,high+3.11,z,.09,.086,.253,metal)
  b(x,high+3.057,z,.072,.024,.212,0xfff5d7)
 }
 // Orange service pipe drops beside the distant parapet.
 b(20.42,high+1.771,-26.79,.095,2.03,.095,0xd16737)
 b(20.42,high+.805,-26.704,.095,.095,.18,0xd16737)
 b(20.42,high+1.195,-26.79,.109,.043,.109,metal)
 b(17.34,high+2.74,-26.79,6.16,.095,.095,0xd16737)
 for(const x of [14.3,16.25,18.3,20.38])b(x,high+2.92,-26.79,.035,.36,.038,metal)
 // 05:50–56. Cooler immediately before the tiled pier, then a second window bay.
 const extinguisherX=cooler+.73
 can(extinguisherX,.251,-28.705,.084,.084,.49,red)
 can(extinguisherX,.524,-28.705,.034,.084,.058,red)
 b(extinguisherX,high+.586,-28.705,.136,.045,.053,trim)
 b(extinguisherX,high+.263,-28.62,.078,.2,.012,white)
 b(cooler,high+1.43,-28.85,.676,.031,.51,metal)
 b(cooler,high+.872,-28.59,.53,.448,.029,0xa99778)
 b(cooler,high+1.073,-28.56,.53,.096,.04,0x283437)
 b(cooler,high+.709,-28.852,.655,1.418,.49,0xaababb)
 b(cooler,high+1.18,-28.59,.584,.29,.044,0xb2b9b8)
 b(cooler,high+1.24,-28.56,.438,.132,.026,0x283437)
 for(let i=0;i<6;i++)b(cooler-.128+i*.051,high+1.163,-28.558,.031,.018,.026,trim)
 for(const dx of [-.213,-.15])b(cooler+dx,high+1.116,-28.552,.035,.035,.028,metal)
 b(cooler,high+1.245,-28.544,.287,.071,.013,0x7f9285)
 b(cooler-.21,high+1.054,-28.55,.038,.038,.04,red)
 b(cooler,high+.643,-28.522,.631,.063,.254,metal)
 for(const s of [-1,1]){
  b(cooler+s*.158,high+.965,-28.548,.068,.082,.106,0x267aab)
  b(cooler+s*.158,high+.913,-28.476,.04,.099,.045,metal)
  for(let j=0;j<5;j++)b(cooler+s*.124,high+.128+j*.024,-28.598,.181,.011,.023,trim)
 }
 // The corridor opens at the yellow return, opposite the study room.
 for(let k=1;k<=3;k++){
  const y=study[k]
  if(k===1){
   slab(6.8,14.13,-37.8,-29.4,y+3.32,white)
   wall(6.73,6.84,-37.8,-29.4,y,3.17,white)
   wall(13.96,14.11,-37.8,-29.4,y,3.17,0xe5b326)
   xinyiStudy(b,scene,y)
  }else upperStudy(b,y,k,scene)
  b(13.67,y+.79,-36.3,.48,1.58,.76,metal)
  b(13.42,y+.98,-36.3,.05,.5,.52,0x394346)
  b(13.32,y+.76,-36.3,.25,.048,.55,white)
  slab(5.13,14.21,-41.18,-37.81,y+3.34,white)
  slab(14.21,27.4,-41.18,lip,y+3.34,white)
  wall(23.1,27.4,-41.31,-41.18,y,3.22)
  for(const x of [23.75,26.74])b(x,y+1.67,-41.12,1.16,1.37,.078,glass)
  rail(27.26,-41.18,27.26,lip,y)
  slab(-5.3,5.13,-41.18,lip,y+3.34,white)
  wall(-5.3,5.13,-41.31,-41.18,y,3.34,white)
  if(k===1)wall(5.13,6.75,-37.92,-37.8,y,3.34,tile)
  rail(-5.16,-41.18,-5.16,lip,y)
  for(const x of [-4.1,-1.12,1.86]){
   b(x,y+1.67,-41.12,2.24,1.46,.078,glass)
   b(x,y+1.67,-41.06,.048,1.46,.04,metal)
  }
  // 07:34–38 and 08:00–05. The near cabinet projects from the
  // stair return, before the opening to the chair-lined side gallery.
  if(k>1){
   wall(4.91,5.68,-41.18,-40.23,y,3.3,white)
   b(5.707,y+1.52,-41.04,.05,.83,.22,0xd3d2c6)
   b(5.739,y+.56,-41.055,.119,.52,.201,0xa6a599)
  }
  // Looking out of the last flight, the labelled face sits on the right
  // wall, with the external riser nearer the stairs (07:37 and 08:01).
  for(const west of [true,false]){
   const side=west&&k>1
   const part=(u,h,v,w,t,d,color)=>side?
    b(5.84+v,y+h,-40.56-u,d,t,w,color):
    b((west?4.55:14.36)+u,y+h,-41.02+v,w,t,d,color)
   part(0,1.12,0,.63,1.34,.31,red)
   part(0,1.49,.161,.614,.016,.018,0x661f23)
   for(const u of [-.196,.196]){
    part(u,1.638,.171,.112,.112,.035,0xaeb4b7)
    part(u,1.638,.195,.079,.079,.019,0x86161c)
   }
   for(let j=0;j<4;j++)part(0,1.58+j*.034,.167,.15,.012,.024,0x612831)
   part(.26,1.38,.171,.027,.036,.034,metal)
   const pipe=side?.369:-.369
   part(pipe,2.21,-.05,.054,2.31,.054,red)
   part(pipe*.89,1.08,-.05,.095,.055,.054,red)
   if(side){
    const label=document.createElement('canvas')
    label.width=384
    label.height=224
    const ctx=label.getContext('2d')
    ctx.fillStyle='#fff4e7'
    ctx.textAlign='center'
    ctx.font='bold 78px sans-serif'
    ctx.fillText('消防栓',192,89)
    ctx.font='bold 47px sans-serif'
    ctx.fillText('HYDRANT',192,154)
    const map=new CanvasTexture(label)
    map.colorSpace=SRGBColorSpace
    const words=new Mesh(new PlaneGeometry(.48,.28),new MeshStandardMaterial({map,transparent:true,depthWrite:false}))
    words.rotation.y=Math.PI/2
    words.position.set(6.001,y+1.03,-40.56)
    scene.add(words)
   }
  }
  wall(14.11,14.21,-37.66,-36.1,y,3.34,tile)
  // 06:32 and 07:10. The yellow corridor lines up with the first flight.
  wall(13.88,23.11,-41.31,-41.18,y,3.35,white)
  if(k===3){
   slab(11.94,13.88,-46.6,-41.2,y,0xbdb7a4)
   wall(11.82,11.94,-46.6,-42.78,y,2.91,white)
   wall(13.88,14,-46.6,-45.04,y,2.91,white)
   slab(11.94,13.88,-46.6,-45.22,15.58,white)
  }
  for(const x of [15.57,19.93]){
   b(x,y+1.09,-41.14,1.08,2.18,.08,0xb8c96c)
   b(x-.4,y+.99,-41.06,.054,.29,.08,metal)
   b(x,y+1.45,-41.086,.36,.44,.02,white)
  }
  for(const x of [17.68,21.98]){
   b(x,y+1.68,-41.12,2.34,1.38,.078,glass)
   b(x,y+1.68,-41.07,.046,1.38,.04,metal)
  }
  wall(7.62,11.94,-41.31,-41.18,y,3.35,white)
  wall(5.13,5.68,-41.31,-41.18,y,3.35,white)

  // 06:39, 06:42 and 07:09. A common shaft, with the stack on
  // the left of the doors and the call plate below the map on the right.
  const lift=9.69
  for(const sign of [-1,1]){
   b(lift+sign*.286,y+1.152,-41.145,.557,2.304,.063,0xadb0aa)
   b(lift+sign*.613,y+1.18,-41.076,.086,2.36,.206,metal)
  }
  b(lift,y+1.15,-41.136,.014,2.3,.031,0x383b42)
  b(lift,y+2.347,-41.074,1.312,.095,.212,metal)
  b(lift,y+.008,-41.065,1.12,.016,.222,metal)
  b(10.56,y+1.27,-41.146,.152,.69,.072,metal)
  b(10.56,y+1.48,-41.1,.094,.127,.024,0x233455)
  for(const h of [1.12,1.235])b(10.56,y+h,-41.096,.045,.045,.029,0xe6bd78)
  b(11.27,y+1.886,-41.14,.93,.546,.08,white)
  b(11.27,y+2.08,-41.091,.897,.115,.022,0x2b4050)
  for(let j=0;j<4;j++){
   b(10.945+j*.216,y+1.925,-41.09,.201,.123,.026,[0xb9ce88,0xcdada3,0x8fa6ab,0xdcb376][j])
   b(10.945+j*.216,y+1.75,-41.09,.19,.021,.026,metal)
  }
  if(k===1){
   for(let i=0;i<8;i++){
    b(8.31,y+.054+i*.085,-40.914,1.21,.06,.49,0x303437)
    for(const dx of [-.52,0,.52])b(8.31+dx,y+.044+i*.085,-40.91,.041,.085,.506,metal)
   }
   for(const x of [8.04,8.58])b(x,y+.35,-40.65,.065,.7,.038,0x575950)
   for(const x of [12.258,13.55])b(x,y+.007,-37.81,.042,.014,.18,metal)
   b(12.904,y+.006,-37.81,1.25,.012,.158,0x918c75)
  }
  for(const x of [11.3,15,19.9])b(x,y+3.135,-39.52,1.21,.062,.19,0xfff7d4)
  if(k===1){
   // Only the visible top of the descent is known. No invented 1F connection.
   for(let j=1;j<=5;j++)slab(5.68,7.62,-41.2-j*.316,-41.2-(j-1)*.316,y-j*.1754,blue,.18)
   slab(5.68,7.62,-45.04,-42.78,y-.877,blue)
   for(const x of [5.77,7.53])line(x,y+.91,-41.2,x,y+.033,-42.78,.044,metal)
  }
 }
 wall(5.54,5.68,-45.04,-41.2,study[1],15.3-study[1],white)
 wall(13.88,14.0,-45.04,-41.2,study[1],15.3-study[1],white)
 wall(7.62,11.94,-42.78,-41.29,study[1],15.3-study[1],white)
 // Keep the central stair wall intact. Cut each landing window at its own rise.
 wall(7.62,11.94,-45.19,-45.04,study[1],15.3-study[1],white)
 for(const [left,right,x,index,top] of [[5.54,7.62,6.65,1,15.3],[11.94,14,12.91,0,study[3]]]){
  const jamb=(a,b,lo,hi)=>wall(a,b,-45.19,-45.04,lo,hi-lo,white)
  jamb(left,x-.903,study[1],top)
  jamb(x+.903,right,study[1],top)
  let bottom=study[1]
  for(const k of [1,2]){
   const h=landings(k)[index]
   jamb(x-.903,x+.903,bottom,h+1.36)
   bottom=h+2.595
  }
  jamb(x-.903,x+.903,bottom,top)
 }
 for(let k=1;k<=2;k++){
  const [first,second]=landings(k)
  for(const [x,h] of [[12.91,first],[6.65,second]]){
   const light=new Mesh(new PlaneGeometry(1.806,1.235),new MeshBasicMaterial({color:0xfffcf6,transparent:true,opacity:.62,depthWrite:false,side:2}))
   light.position.set(x,h+1.978,-45.075)
   scene.add(light)
   // 07:46–48. The upper light reads as two broad panes.
   const half=k===1?7:1
   for(let i=-half;i<=half;i++)b(x+i*.903/half,h+1.978,-44.977,i%half?.022:.047,1.23,.048,metal)
   for(const dy of [1.36,2.595])b(x,h+dy,-44.983,1.86,.044,.095,metal)
   b(x,h+1.337,-45.042,1.89,.046,.296,white)
   for(const side of [-1,1])b(x+side*.903,h+1.978,-45.073,.047,1.235,.155,metal)
  }
  for(const h of [.65,.91]){
   line(12.031,first+h,-42.7,12.031,first+h,-42.871,.04,metal)
   line(12.031,first+h,-42.871,11.94,first+h,-42.871,.04,metal)
   line(7.62,second+h,-42.871,7.529,second+h,-42.871,.04,metal)
   line(7.529,second+h,-42.871,7.529,second+h,-42.78,.04,metal)
  }
  // Short vertical returns at the open ends of the lower rail.
  for(const [x,y] of [[12.031,study[k]],[7.529,study[k+1]]])b(x,y+.78,-41.2,.044,.26,.044,metal)
  for(const [x,z,u,v,h] of [[13.79,-42.7,13.79,-44.95,first],[13.79,-44.95,11.94,-44.95,first],[7.62,-44.95,5.77,-44.95,second],[5.77,-44.95,5.77,-42.78,second]]){
   line(x,h+.91,z,u,h+.91,v,.044,metal)
   for(const f of [.125,.375,.625,.875]){
    b(x+(u-x)*f,h+.864,z+(v-z)*f,.025,.093,.025,metal)
    b(x+(u-x)*f+(x===u?(x>10?.044:-.044):0),h+.82,z+(v-z)*f-(z===v?.044:0),x===u?.109:.025,.023,x===u?.025:.109,metal)
   }
  }
 }
 slab(5.5,14.02,-45.22,-41.18,15.58,white)
 wall(14.11,18.2,-32.52,-32.4,3.48,8.88)
 wall(18.09,18.2,-35.92,-32.46,3.48,8.88)
 studyWells(b,study.slice(1))
}

// Looking north over the dark rail. The return on the right is recessed
// below the awning windows. Only the portion visible from above is modeled.
function buildCarOpening(box,segment,wall){
 const enamel=0xe3e3da
 wall(-56.8,-53.36,35.91,36.045,-.76,4.31,enamel)
 wall(-53.59,-53.475,36.03,37.8,-5.75,9.3,enamel)
 wall(-53.5,-53.36,37.8,38.71,-.76,4.31,enamel)
 // 100416 01:05–08. The white rake is the return flight. The service
 // rack is visible through the opening beneath it, beyond the steel guard.
 wall(-56.91,-56.775,36.03,43.64,-.76,2.14,enamel)
 wall(-56.91,-56.775,36.03,lastRiser,1.38,2.18,enamel)
 wall(-56.91,-56.775,43.45,43.64,1.38,.7,enamel)
 const [fascia]=box(-56.808,2.74,43.64-returnRun/2,.065,.41,returnRun,enamel)
 fascia.elements[9]=-1.336
 wall(-53.59,-53.475,38.71,43.61,-.76,4.31,enamel)

 // Return the pipes into a solid partition under the first tread of
 // the upper flight. Stop above the vehicle ceiling, leaving the lane clear.
 const fire=0xc74332,back=lastRiser+.04
 wall(-59.18,carOpening.west,lastRiser-.08,back,.31,3.08,enamel)
 for(const z of [42.26,42.51,42.76]){
  const y=2.18-(z-42.26)*.5
  // Stagger the returns so each pipe enters the north partition.
  const elbow=-57.25+(z-42.26)*.72
  box((-59.19+elbow)/2,y,z,elbow+59.19,.073,.073,fire)
  box(elbow,y,(z+back)/2,.073,.073,z-back,fire)
  box(elbow,y,back+.024,.126,.126,.048,0x96302a)
  box(elbow,y,z,.103,.103,.103,fire)
  for(const x of [-58.64,-57.97,-57.42])box(x,y,z,.072,.114,.114,0x96302a)
 }
 for(const x of [-58.71,-57.76,-57.36]){
  for(const z of [42.08,42.89]){
   const soffit=2.364+(43.64-z)*1.336/returnRun-.24
   box(x,(1.76+soffit)/2,z,.025,soffit-1.76,.025,metal)
  }
  box(x,1.782,42.485,.062,.044,.85,metal)
  box(x,1.846,42.76,.033,.089,.042,grey)
  box(x,1.91,42.51,.033,.215,.042,grey)
  box(x,1.97,42.26,.033,.335,.042,grey)
 }
 for(let i=0;i<10;i++)box(-58.08,2.47,42.08+i*.078,2.21,.028,.039,0x65707a)
 for(const x of [-58.71,-57.76,-57.36])box(x,2.43,42.485,.051,.071,.83,metal)
 wall(-56.8,-53.48,43.635,43.71,-.75,.97,stone)
 // Recess above the car lane. The service tray turns into the side wall.
 // 00:42.50–43.25. Five full strip intervals are visible between jambs.
 const jamb=-56.46
 wall(jamb,jamb+.29,36.03,36.59,-5.4,8.95,enamel)
 // 170957 42.5 s: a narrow pier, inset face and a shadow gap behind
 // the pier. Leave the ramp surface visible right up to the return.
 wall(-54.01,-53.83,36.84,36.96,-5.72,3.08,enamel)
 wall(-54.01,-53.48,36.03,36.96,-2.64,6.19,enamel)
 wall(-53.89,-53.59,36.03,36.84,-5.72,3.08,0x827f78)
 wall(-54.01,-53.89,36.03,36.17,-5.72,3.08,enamel)
 wall(-54.01,-53.89,36.17,36.84,-5.72,.37,enamel)
 wall(-53.77,-53.59,36.96,37.8,-3.55,7.10,enamel)
 wall(-53.61,-53.59,37.01,37.78,-5.76,.32,0x98958c)
 wall(-56.8,jamb,36.03,36.57,-5.4,8.95,0x807e78)
 for(let j=0;j<34;j++)box((-56.8+jamb)/2,-5.1+j*.25,36.576,jamb+56.8,.014,.012,0x565650)
 rampServices(box,segment)
}
