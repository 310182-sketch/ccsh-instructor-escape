// Local landmarks from 162700 00:40/47 and 100912 00:01–09.
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
function read(entry){
 const lib={exports:{}}
 Function('exports','module',buildSync({entryPoints:[entry],bundle:true,write:false,platform:'node'}).outputFiles[0].text)(lib.exports,lib)
 return lib.exports
}
const {tread,stairStep,levels,floorY,span}=read('src/routes/stairway.js')
const {eastFree}=read('src/routes/east-route.js')
assert.equal(tread(-1,-span,.8),0)
assert.ok(tread(-1,-span,1.01)<0)
assert.equal(tread(0,span,.29),0)
assert.ok(tread(0,span,.45)>0)
for(const k of levels){
 let y=floorY(k)
 const check=(u,d)=>{
  assert.ok(stairStep(k,k,u,d))
  const h=tread(k,u,d)
  assert.ok(h>=y-1e-6&&h-y<.19)
  y=h
 }
 for(let i=0;i<=380;i++)check(span,i/100)
 for(let i=272;i>=-272;i--)check(i/100,3.8)
 for(let i=380;i>=0;i--)check(-span,i/100)
 assert.ok(Math.abs(y-floorY(k+1))<1e-6)
 assert.equal(stairStep(k,k,0,2.5),false)
}
assert.equal(eastFree(20.8,-27.26),false)
assert.equal(eastFree(20.8,-27.64),true)
assert.equal(eastFree(47.65,-5.6),false)
assert.equal(eastFree(47.12,-5.6),true)
console.log('Six stair routes, two approach slabs and two corridor obstacles OK')
// 100912. Enter the seating bay through its north opening and return;
// a direct shortcut through the shelving must stay blocked.
const {eastRise,upperRise}=read('src/routes/east-route.js')
for(let i=0;i<=410;i++){
 const x=12.88-i*.01
 assert.ok(eastFree(x,-33.15))
 assert.equal(eastRise(x,-33.15),upperRise)
}
// 08:21–26 and 100912. Both closed ends, lattice and bench.
for(let j=0;j<=34;j++){
 const z=-32.84+j*.1
 for(const x of [11.61,11.9,12.14])assert.equal(eastFree(x,z),false)
 assert.ok(eastFree(12.38,z))
}
assert.equal(eastFree(10.82,-32.56),false)
assert.ok(eastFree(10.25,-32.56))
assert.equal(eastFree(11.9,-31),false)
assert.equal(eastFree(9,-29.2),false)
assert.equal(eastFree(12.88,-25.46),false)
for(const x of [24.4,27.2,33.6,41.67]){
 assert.equal(eastFree(x,-27.12),false)
 assert.equal(eastFree(x,-27.64),true)
}
for(const z of [-5.6,15.99]){
 assert.equal(eastFree(46.49,z),false)
 assert.equal(eastFree(47.12,z),true)
 assert.equal(eastFree(47.64,z),false)
}
const {galleryLean,renaiGallery}=read('src/buildings/renai/renai-gallery.js')
// 164050 01:05.85. Check actual pier / cabinet / trough order, not only hitboxes.
{
 const parts=[]
 renaiGallery((x,y,z,w,h,d,color)=>{
  assert.ok([x,y,z,w,h,d,color].every(Number.isFinite))
  parts.push({x,y,z,w,h,d})
  return [{elements:[]}]
 },0)
 const cabinet=parts.find(b=>b.x===47.79&&b.h===1.68)
 const trough=parts.find(b=>b.x===46.37&&b.y===.58&&b.z>0)
 const piers=parts.filter(b=>b.x===47.95&&b.h===2.74&&b.z>cabinet.z)
 assert.equal(piers.length,2)
 assert.ok(trough.z+trough.d/2<cabinet.z-cabinet.d/2)
 assert.ok(parts.some(b=>b.x===47.61&&b.y===.34&&b.z>trough.z&&b.z<cabinet.z))
}
for(const k of [2,3])assert.equal(galleryLean(k,46.41,26.7,2.1,-1.03),.44)
for(const args of [[1,46.41,26.7,2.1,-1],[3,46.41,26.7,2.1,0],[3,46.41,25.84,2.1,-1],[3,46.41,26.7,-2,-1],[3,47.12,26.7,2.1,-1]])
 assert.equal(galleryLean(...args),0)
// #253–284. Pass the chair and table, then move across after the sink.
for(const z of [14.2,15.99,17.31,18.15,20.87,24.43,25.27]){
 assert.equal(eastFree(47.6,z),false)
 assert.equal(eastFree(47.12,z),true)
}
assert.equal(eastFree(46.65,16.95),false)
assert.equal(eastFree(46.65,24.1),true)
for(const x of [46.65,47.6])assert.equal(eastFree(x,22.65),true)
for(const z of [-19.42,-16.82]){
 assert.equal(eastFree(46.52,z),true)
 assert.equal(eastFree(46.93,z),true)
}
assert.equal(eastFree(30,-29.68),true)
assert.equal(eastFree(30,-29.98),false)
assert.equal(eastFree(33.6,-29.58),false)
for(let x=-23.48;x<4;x+=.08)assert.equal(eastFree(x,-27.95),true)
assert.equal(eastFree(-23.62,-27.95),false)
for(let j=0;j<550;j++)assert.equal(eastFree(47.12,-26+j*.1),true)

// 100912 #114–162. Former rack is now in the diagonal landing.
assert.equal(eastFree(44.65,-26.06),true)
assert.equal(eastFree(47.12,-26.62),false)
// A centreline through the old diagonal must now stay outside.
for(let i=0;i<35;i++)assert.equal(eastFree(42.54+i*.1,-25.45+i*.1),false)
assert.equal(eastFree(46.36,-23.48),false)
assert.equal(eastFree(46.64,-23.48),true)
for(let i=0;i<20;i++){
 const x=44.04+i*.1
 assert.equal(eastFree(x,-25.45+i*.1),false)
 assert.equal(eastFree(x+.8,-25.45+i*.1),true)
}
for(const z of [-21.89,-14.64,-8.65])assert.equal(eastFree(47.53,z),false)

// 100912 #344–399. Rails, piers, both long troughs and low basins.
// 164050 00:25–34 and 01:25–30. Pass the rack, then turn into the aisle.
const {galleryFree}=read('src/buildings/zhongxiao/gallery.js')
assert.equal(galleryFree(15.95,32.8,{},3),false)
assert.equal(galleryFree(15.2,35.36,{},3),false)
for(let i=0;i<=180;i++)assert.equal(galleryFree(13.3+i*.05,33.55,{},3),true)
const {washFree,eastWash,doorCut}=read('src/buildings/zhongxiao/east-wash.js')
// 164050 00:34–36, 01:25–27. The visible recess is not a walkable room.
const corridor=[]
eastWash((x,y,z,w,h,d)=>corridor.push([x,y-11.1,z,w,h,d]))
function insideWash(u,v,t){
 return corridor.some(([x,y,z,w,h,d])=>Math.abs(x-u)<w/2&&Math.abs(y-v)<h/2&&Math.abs(z-t)<d/2)
}
assert.ok(doorCut[0]<19.69&&doorCut[1]>19.69&&doorCut[5]>36)
assert.equal(insideWash(19,1.4,34.77),true)
for(let i=0;i<25;i++)assert.equal(insideWash(19.69,1.4,34.77+i*.05),false)
assert.equal(washFree(19.69,34.85),false)
assert.equal(washFree(18.12,34.11),true)
assert.equal(insideWash(19.5,.83,32.42),false)
assert.equal(insideWash(19.5,.49,32.42),true)
assert.equal(insideWash(23.56,.52,32.52),false)
assert.equal(insideWash(23.56,.68,32.52),true)
for(const x of [37.61,35.44,32,27,25.23,23.56,21.02,19.87]){
 assert.equal(washFree(x,32.65),false)
 assert.equal(washFree(x,33.45),true)
}
assert.equal(washFree(33.24,32.55),true)
assert.equal(washFree(33.24,32.36),false)
assert.equal(washFree(35.38,34.14),false)

// 164050 00:53–55. Straight passage beyond the fourth-floor turn.
{
 const {sharedMove,sharedY}=read('src/routes/shared-stair.js')
 for(let i=0;i<170;i++){
  const x=45.2+i*.05
  assert.equal(sharedMove(3,x,33.45,x+.05,33.45),3)
  assert.equal(sharedY(3,x,33.45),11.1)
 }
 assert.equal(sharedMove(3,53.78,33.45,53.82,33.45),false)
 assert.equal(sharedMove(3,47.9,33.63,47.9,33.67),false)
 assert.equal(sharedMove(4,47.82,33.45,47.87,33.45),false)
 assert.equal(washFree(36.45,34.14),true)
 // 164050 00:58–64. Only the east edge of the landing steps up.
 assert.ok(Math.abs(sharedY(3,46.05,29)-sharedY(3,46.03,29)-.15)<1e-6)
 assert.equal(sharedMove(3,47.31,28.86,47.35,28.86),false)
 assert.equal(sharedMove(3,47.11,28.11,47.11,28.07),null)
 assert.equal(sharedMove(3,47.11,28.07,47.11,28.11),3)
}
// Aisle by the wash station. Keep the lens inside near the stone wall.
const {railLean}=read('src/routes/dec18-route.js')
assert.ok(railLean(2,-27.1,32.08,0,-.36)>.43)
for(const args of [[2,-27.1,32.08,0,0],[2,-27.1,32.08,1.57,-.36],
 [2,-23.48,32.08,0,-.36],[2,-22.52,33.26,0,-.36],[3,-27.1,32.08,0,-.36]])
 assert.equal(railLean(...args),0)

// 100912 #554–576. Projecting edge, stepped return, pillars, camera limits.
const {overlook,readingBay}=read('src/environment/walk-details.js')
const bayBoxes=[]
readingBay((...v)=>bayBoxes.push(v))
const {front,back,east,west}=overlook
assert.ok(back-front>1)
for(const [x,z] of [[east,front],[east,back],[west,front]])
 assert.ok(bayBoxes.some(([u,y,v,w,h,d])=>u===x&&v===z&&h>3&&w>.35&&d>.35))
assert.ok(bayBoxes.some(([x,y,z,w,h,d])=>z===front&&y>1&&w>=east-west-1.88))
assert.ok(bayBoxes.some(([x,y,z,w,h,d])=>x===east&&y>1&&d===back-front))
for(const yaw of [-.471,.012])assert.ok(Math.abs(railLean(2,-13.36,32.08,yaw,-.35)-.48)<.001)
for(const args of [[2,-13.36,32.08,0,0],[2,-13.36,32.08,1.57,-.35],[2,east,32.08,0,-.35],[3,-13.36,32.08,0,-.35]])
 assert.equal(railLean(...args),0)

// 163307 01:56–01:58. Both sinks must share the same pier as the rail.
const relative=(x,y,z,w,h,d)=>bayBoxes.some(([a,b,c,i,j,k])=>
 Math.abs(a-west-x)<.01&&Math.abs(b-y)<.01&&Math.abs(c-front-z)<.01&&
 Math.abs(i-w)<.01&&Math.abs(j-h)<.01&&Math.abs(k-d)<.01)
assert.ok(relative(-1.8,.61,.51,2.62,.095,.78))
assert.ok(relative(1.402,.29,.727,.88,.4,.075))
assert.ok(relative(.567,.94,.18,.43,.068,.09))
assert.ok(relative(1.095,.665,0,1.55,1.33,.19))
assert.ok(relative(1.44,.572,.279,.086,.087,.29))

// 162848 00:52–55. The opening spans the same two piers as the ground
// floor. A low condenser occupies its west end, with overhead bars on 3F.
const {westStreetFacade}=read('src/environment/walk-details.js')
for(const level of [1,2]){
 const parts=[]
 westStreetFacade((...args)=>parts.push(args),level,-70,-28.304,44.16)
 // The stair screen is built in westStair. No second exterior grid
 // or dark backboard may span the same 2F/3F openings.
 const centre=parts.filter(([x,y,z,w,h])=>x>-59.23&&x<-51.33&&z>45.7&&y>level*3.7+.02&&y<level*3.7+3.36)
 assert.equal(centre.length,0)
 for(const x of [-59.355,-51.205])assert.ok(parts.some(([u,,z,w,h,d])=>
  Math.abs(u-x)<.001&&h===3.36&&Math.abs(z-d/2-45.6)<.001))
 const posts=parts.filter(([x,,z,w,h])=>x>=-37.16&&x<=-30.59&&z>46&&w>.45&&h>3)
 assert.deepEqual(posts.map(([x])=>x),[-37.15,-30.6])
 const bay=parts.filter(([x])=>x> -36.9&&x< -30.85)
 assert.equal(bay.filter(([,y,,w,h])=>w===.98&&h===1.05&&y<5).length,level===1?1:0)
 assert.equal(bay.filter(([,,,w,h,d])=>w===.026&&h===.048&&d>1.4).length,level===2?21:0)
}

// 162848 01:13.6. The central screen stops at the fourth floor rail.
// The neighboring screened panels carry on above the same beam.
for(const level of [2,3]){
 const parts=[]
 westStreetFacade((...args)=>parts.push(args),level,-70,-28.304,44.16)
 const backs=parts.filter(([,y,z,,,d,color])=>color===0x232426&&z>46&&d===.12)
 assert.equal(backs.some(([x])=>Math.abs(x+46.1)<.01),level===2)
 for(const x of [-49.945,-40.27])assert.ok(backs.some(([u])=>Math.abs(u-x)<.01))
 assert.equal(parts.filter(([x,,,w])=>Math.abs(x+46.1)<.01&&w>4.9&&w<4.95).filter(p=>p[6]===0xada8b8).length,level===3?4:0)
}
