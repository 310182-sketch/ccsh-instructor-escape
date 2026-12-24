import {IcosahedronGeometry} from 'three'
// Local layout fitted to 170957 01:51–02:04, 100416 00:20–40 and
// 162848 01:10–28. Tile pitch and walking speed are estimates.
const tile=.35, wall=-53.35, pier=.52, pathCrest=-49
const west=wall-pier/2, east=-49.28
// Street threshold, B1 landing and stair wall are independent survey anchors.
// 100416 00:08–15, 170957 02:17.5. See west344-fit.py. The post
// measurement uses its downhill face. Keep the red bay independent.
// 162848 01:26–29 and 100416 00:14.45–16.5. The door face is
// inside the shutter. The road and footpath have independent crests.
const portal=-69.3, drain=portal+14.25, door=portal+.43
const mirror=door+4.37,walkStart=portal+2.57
const rampPier=portal+7.40-pier/2, padStart=door+3.29
const planterEnd=west-8*tile, end=rampPier
// 170957 01:49.5–51. Grey edge about 1.7 pitches, clear path about six.
const courses=22,tileEnd=43.37+courses*tile,edge=tileEnd+1.7*tile
// 100416 00:17–21: tangent points on the two straight plinths.
export const cornerArc={x:portal+1.62,z:52.70,r:1.29,slot:51.79,extension:1.95}
// Relative to the door centre, 100416 00:15.7 and 162848 01:28.
const mirrorBase={lane:48.94,path:51.05,pole:50.03,top:.49,end:door+5.19}
export const westBay={groundCut:edge-.07,pathCrest,mirrorBase,padStart,walkStart,door,courses,tileEnd,postZ:49.1,beamZ:49.25,rampPier,drain,edge,end,tile,wall,pier,west,east,outer:2*west-east,planterEnd,mirror,portal}
// The planter returns to the level red terrace, independently of the
// lower kerb. Retain that datum when the neighbouring paving is graded.
export const terraceParts=new WeakSet()
export const streetDrop=1.85
export const pathGrade=x=>-streetDrop*Math.min(1,Math.max(0,(pathCrest-x)/(pathCrest-walkStart)))
// The extension of the landing meets the path in two planar triangles.
export function turningGrade(x,z){
 const t=(x-walkStart)/(padStart-walkStart)+(z-49.5)/(mirrorBase.path-49.5)-1
 return -streetDrop+Math.max(0,t)*(pathGrade(padStart)+streetDrop)
}
export function streetBay(b,block){
 const concrete=0x99978e,cap=0xb3afa5, soil=0x584838
 const span=(a,c,y,z,h,d,color)=>b((a+c)/2,y,z,c-a,h,d,color)
 const next=westBay.outer
 const postZ=x=>x<=next?49.42:westBay.postZ
 // The ramp module supplies the shared end column down to the coping.
 for(const x of [east,west,next]){
  const z=postZ(x)
  b(x,1.85,z,pier,3.7,pier,concrete)
  // The high landing turns through this bay. Stop the transverse beam at its cheek.
  const rear=x===next?45.58:43.64
  b(x,3.15,(rear+48.84)/2,pier,.50,48.84-rear,concrete)
  b(x,3.86,48.23,pier,.46,2.26,concrete)
  for(let i=1;i<6;i++)b(x,.54*i,z,pier+.006,.013,pier+.006,0x77736c)
  block(x,z,pier,pier)
 }
 for(const [a,c] of [[end,next],[next,west],[west,east]]){
  b((a+c)/2,3.31,46.83,1.22,.085,.23,0xe2ddd0)
  for(const z of [48.59,48.75])span(a,c,3.1,z,.085,.085,0x4f5253)
 }
 // The underside over the flight is the sloping stair soffit, not a flat canopy.
 span(end-pier/2,-59.36,3.55,46.50,.30,5.72,concrete)
 span(-59.36,wall,3.55,47.47,.30,3.78,concrete)
 span(wall,east+pier/2,3.55,46.50,.30,5.72,concrete)
 span(end-pier/2,east+pier/2,3.30,westBay.beamZ,.80,.84,0x827f77)
 span(end-pier/2,east+pier/2,3.10,49.675,.024,.016,0x514f49)
 // A single return behind the first column, then the recessed square grille.
 // The recess sits above the planted edge beside the last stretch of ramp.
 const a=next+1.41,c=west-pier/2
 span(next+pier/2,a,1.55,49.29,3.1,.19,concrete)
 // 100416 00:47.9. The inner reveal stops at the planter pier.
 const back=westBay.postZ-pier/2,face=back+.16
 for(const x of [a,c])b(x,1.66,(49.345+back)/2,.17,2.62,49.345-back,concrete)
 span(a,c,1.67,back+.05,2.64,.10,0x332f2d)
 span(a,c,.58,face+.03,.34,.2,concrete)
 for(let i=0;i<=17;i++)b(a+i*(c-a)/17,1.86,face,.063,2.25,.12,0x635e54)
 for(let i=0;i<=14;i++)span(a,c,.75+i*.159,face,.057,.12,0x635e54)
 // 100416 00:22–26. A slotted sill and a second perforated bay
 // above the low planting. The ramp clear width ends at z=49.15.
 const l=end+pier/2,r=next-pier/2
 span(l,r,.32,49.29,.64,.19,concrete)
 span(l,r,1.06,49.29,.41,.19,concrete)
 for(const x of [l+.08,r-.08])b(x,.75,49.29,.16,.22,.19,concrete)
 for(let i=0;i<=24;i++)b(l+(r-l)*i/24,2.09,49.29,.073,1.66,.15,0x777268)
 for(let j=0;j<=10;j++)span(l,r,1.26+.166*j,49.29,.064,.15,0x777268)
 streetPlanters(b,block,concrete,cap,soil)
}

function streetPlanters(b,block,concrete,cap,soil){
 // 162848 01:21 and 100416 00:26. A tapered kerb meets the
 // exposed end face. The high wall follows the red platform joint.
 const clump=new IcosahedronGeometry(1,1)
 const l=mirrorBase.end,r=planterEnd,front=edge-.16,rear=49.49
 const lip=x=>.36-.265*(x-l)/(r-l)
 const slope=(a,c,z,d,offset,h,color)=>{
  const [m]=b((a+c)/2,lip((a+c)/2)+offset,z,c-a,h,d,color)
  m.elements[1]=lip(c)-lip(a)
 }
 slope(l,r,front-.1,.2,-.175,.35,concrete)
 slope(l,r,front-.1,.2,.002,.02,cap)
 // Recess the soil clear of the ramp retaining wall and the upper bay.
 const bedBack=50.21
 slope(l,r,(bedBack+front-.21)/2,front-.21-bedBack,-.148,.18,soil)
 block((l+r)/2,(rear+front)/2,r-l,front-rear)
 for(let i=0;i<Math.floor((r-l)/.23);i++){
  const x=l+.13+i*.23
  for(let j=0;j<4;j++){
   const z=front-.43-j*.38
   if(z<50.4)continue
   const phase=7.16*i+13.61*j
   const rise=.13+.047*Math.sin(phase)+.033*Math.sin(4*x)
   b(x+.023*Math.sin(phase),lip(x)+rise,z+.039*Math.cos(phase),.192+.018*Math.cos(phase),.168,.229,
    [0x506e39,0x698748,0x405e35,0x789346][(i*3+j*7+Math.floor(i/4))%4],clump)
   for(const sign of [-1,1]){
    const t=phase+sign*1.31
    b(x+.09*sign,lip(x)+rise+.111+.036*Math.sin(t),z+.103*Math.cos(t),
     .123,.106,.13,[0x586e30,0x68843a,0x43622d,0x769140][(i+3*j+(sign+1))%4],clump)
   }
  }
 }
 terracePlanter((...args)=>{
  const [matrix]=b(...args)
  terraceParts.add(matrix)
  return [matrix]
 },block,concrete,soil,clump)
}

// 162848 01:18–21, 170957 01:57–59. The joint continues at the
// tile elevation while the exposed base grows deeper toward the hedge.
function terracePlanter(b,block,concrete,soil,clump){
 const r=planterEnd
 const span=(a,c,y,z,h,d,color)=>b((a+c)/2,y,z,c-a,h,d,color)
 const joint=.418,top=1.13,depth=edge-49.38
 const base=0x837f76
 // Each faced section starts at its low end. The 80 mm rise per
 // panel fits within the 125 mm between the finished path and garage deck.
 const w=(wall-r)/4
 for(let i=0;i<4;i++){
  const start=r+i*w,bottom=pathGrade(start)+.06
  span(start,start+w,(joint+bottom)/2,edge-.165,joint-bottom,.25,base)
  span(start+.006,start+w-.006,(joint+bottom)/2,edge-.024,joint-bottom,.048,0x898680)
 }
 span(r,wall,joint+.012,edge-.1,.024,.18,base)
 span(r,wall,(joint+.024+top)/2,edge-.1,top-joint-.024,.2,concrete)
 for(const x of [r+.089,wall-.089]){
  const bottom=pathGrade(x-.089)
  b(x,(joint+bottom)/2,edge-(depth+.29)/2,.178,joint-bottom,depth-.29,base)
  // 170957 01:54 shows the narrow end of the wall at the tiled edge.
  if(x<wall-.2)b(x,(joint+top)/2,edge-(depth+.2)/2,.178,top-joint,depth-.2,concrete)
 }
 const pipeBottom=pathGrade(r)+.085
 b(r-.011,(pipeBottom+top)/2,edge-.34,.026,top-pipeBottom,.026,0xb3964b)
 span(r+.18,wall-.18,.255,edge-(depth+.2)/2,.19,depth-.2,soil)
 block((r+wall)/2,edge-depth/2,wall-r,depth)
 // Exposed terrace face below the level border. Five sections follow
 // the rising footpath and finish above the sloping garage deck.
 const bay=(pathCrest-wall)/5
 for(let i=0;i<5;i++){
  const a=wall+i*bay,bottom=pathGrade(a)+.055
  span(a,a+bay,(bottom+.343)/2,edge-.07,.343-bottom,.14,base)
 }
 // Sparse flowering shoots and two taller clusters of strap leaves.
 for(let i=0;i<14;i++){
  const x=r+.32+(i%7)*.395,z=edge-.52-Math.floor(i/7)*.62
  if(i===1||i===5||i===7||i===13)continue
  const y=.927+.13*Math.sin(5*i)
  b(x,(.35+y)/2,z,.023,y-.35,.023,0x635e3c)
  b(x,.55,z,.215,.255,.244,0x486532,clump)
  b(x,y,z,.19,.244,.216,i%2?0x60813c:0x728c46,clump)
  if(i%3===1)b(x,y+.23,z,.049,.052,.055,0xa44e88,clump)
 }
 for(const x of [r+.53,wall-.64]){
  b(x,.895,49.94,.034,1.09,.034,base)
  for(let i=0;i<16;i++){
   const dx=.29*Math.cos(i*2.4),dz=.29*Math.sin(i*2.4),dy=.21*Math.sin(i*1.6)
   const [m]=b(x+dx/2,1.44+dy/2,49.94+dz/2,.028,dy,.028,i%3?0x82594b:0x647644,clump)
   m.elements[4]=dx/2
   m.elements[6]=dz/2
   m.elements[5]=Math.max(.012,Math.abs(dy)/2)
   if(dy<0){m.elements[4]*=-1;m.elements[6]*=-1}
  }
 }
}
