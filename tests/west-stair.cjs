const assert=require('node:assert/strict')
const code=require('esbuild').buildSync({stdin:{contents:'export * from "./src/buildings/zhongxiao/west-stair.js"; export {Raycaster,Vector3} from "three"',resolveDir:process.cwd()},bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text
const m={exports:{}}
new Function('module','exports',code)(m,m.exports)
const {westMove,westY,westStair}=m.exports
const boxes=[],officeGlazing=[],sections=new Map()
const doorLights=[],covers=[]
const cheeks=[] ,seats=[],slopes=[], rails=[], bends=[], posts=[]
westStair((...b)=>boxes.push(b),{add(mesh){
 if(mesh.name.startsWith("west-")){mesh.updateMatrixWorld();sections.set(mesh.name,mesh)}
 if(mesh.material.transparent&&mesh.position.z>17.75&&mesh.position.z<20.25&&mesh.geometry.type==='BoxGeometry')doorLights.push(mesh)
 if(mesh.geometry.type==='PlaneGeometry'&&mesh.material.color.getHex()===0xcb46bd)covers.push(mesh)
 if(mesh.geometry.type==='BoxGeometry'&&mesh.material.color.getHex()===0xc4c2ba)cheeks.push(mesh)
 if(mesh.geometry.type==='BoxGeometry'&&mesh.material.transparent&&mesh.position.z===34.43){
  const {width,height,depth}=mesh.geometry.parameters
  officeGlazing.push([...mesh.position.toArray(),width,height,depth])
 }
 assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
 assert.ok(mesh.position.toArray().every(Number.isFinite))
 if(mesh.geometry.type==='BoxGeometry'&&Math.abs(mesh.geometry.parameters.width-2.565)<1e-5)slopes.push(mesh)
 if(mesh.geometry.type==='TorusGeometry'&&mesh.geometry.parameters.arc===Math.PI)bends.push(mesh)
 if(mesh.geometry.type==='LatheGeometry'&&mesh.isInstancedMesh)posts.push(mesh)
 if(mesh.geometry.type==='CylinderGeometry'&&mesh.geometry.parameters.radiusTop<.08)rails.push(mesh)
 if(mesh.geometry.type==="CylinderGeometry"&&mesh.geometry.parameters.radiusTop===.199)seats.push(mesh)
}})
assert.equal(posts.length,1)
assert.equal(posts[0].count,36)
assert.ok(posts[0].instanceMatrix.array.every(Number.isFinite))
assert.equal(bends.length,2)
for(const [i,r] of bends.entries()){
 assert.ok(Math.abs(r.position.y-(3.027272727+.88+i*1.85))<1e-6)
 assert.ok(Math.abs(r.position.x-[-59.475,-62.715][i])<1e-6)
 assert.equal(r.position.z,29)
 const apex=r.position.clone().set(0,.058,0).applyQuaternion(r.quaternion)
 assert.ok(Math.abs(apex.x-(i?-.058:.058))<1e-6)
}
assert.ok(rails.some(r=>Math.abs(r.position.z-31.57)<.01&&r.position.y>7.4&&r.geometry.parameters.height>1))
const crossRail=rails.find(r=>Math.abs(r.position.x+63.72)<.01&&Math.abs(r.position.z-43.52)<.001&&r.geometry.parameters.height>1)
assert.ok(crossRail)
const vector=crossRail.position.clone().set(0,crossRail.geometry.parameters.height,0).applyQuaternion(crossRail.quaternion)
assert.ok(Math.abs(vector.y+4*3.7/22)<1e-6&&Math.abs(vector.z-1.14)<1e-6)
for(const x of [-63.55,-63,-62.1]){
 let h=westY(1,x,42.52),drops=0
 for(let i=1;i<=200;i++){
  const z=42.52+i*.01,y=westY(1,x,z)
  assert.equal(westMove(1,x,z-.01,x,z),z<43.52?2:1)
  if(h!==y){assert.ok(Math.abs(h-y-3.7/22)<1e-6);drops++}
  assert.ok(boxes.some(([a,b,c,w,t,d])=>Math.abs(a-x)<w/2&&Math.abs(c-z)<d/2&&Math.abs(b+t/2-y)<.005))
  h=y
 }
 assert.equal(drops,4)
}
for(const [lower,upper] of [[30,28],[44.52,42.52]]){
const route=[[-56,33.26],[-58,33.26],[-58,lower],[-63,lower],[-63,upper],[-58,upper],[-58,33.26],[-56,33.26]]
for(const dir of [1,-1]){
 let k=dir===1?1:2
 const path=dir===1?route:[...route].reverse()
 let [x,z]=path[0],y=k*3.7,steps=0,down=0
 for(const [tx,tz] of path.slice(1)){
  const a=x,b=z,n=Math.ceil(Math.hypot(tx-x,tz-z)/.041)
  for(let i=1;i<=n;i++){
   const u=a+(tx-a)*i/n,v=b+(tz-b)*i/n
   k=westMove(k,x,z,u,v)
   assert.ok(k,[u,v])
   const h=westY(k,u,v)
   if(Math.abs(h-y)>.001)steps++
   if((h-y)*dir<-.001)down++
   assert.ok(((h-y)*dir>=-1e-6||lower===30&&u===-58&&v>30.95&&v<32.2&&k===1)&&Math.abs(h-y)<.17,[u,v,h,y])
   const under=boxes.filter(([p,q,r,w,t,d])=>Math.abs(p-u)<w/2+.0001&&Math.abs(r-v)<d/2+.0001)
   assert.ok(under.some(([,q,,,t])=>Math.abs(q+t/2-h)<.005),['no slab',u,v,h])
   assert.ok(!under.some(([,q,,,t])=>q+t/2>h+.18&&q-t/2<h+1.9),['ceiling',u,v,h])
   x=u;z=v;y=h
  }
 }
 assert.equal(steps,lower===30?30:22)
 assert.equal(down,lower===30?4:0)
 assert.equal(k,dir===1?2:1)
}
for(const [k,v] of (lower===30?[[2,lower]]:[[1,upper],[2,lower]]))assert.equal(westMove(k,-58.7,v,-58.74,v),0)
const divider=(lower+upper)/2
assert.equal(westMove(1,-60,divider-.29,-60,divider-.24),0)
}
// 140600 235–254. Approach the recessed wood fronts across the
// previous stop and verify the level floor right up to the cabinet.
for(let i=0;i<44;i++){
 const x=-57.04-i*.04
 assert.equal(westMove(1,x+.04,33.26,x,33.26),1)
 assert.equal(westY(1,x,33.26),3.7)
 assert.ok(boxes.some(([a,b,c,w,t,d])=>Math.abs(a-x)<w/2&&Math.abs(c-33.26)<d/2&&Math.abs(b+t/2-3.7)<.001))
}
for(const z of [32.26,32.27,32.28,32.46,33.26,33.86]){
 assert.equal(westMove(1,-58.70,z,-58.76,z),1)
 assert.equal(westMove(1,-58.76,z,-58.78,z),0)
 assert.equal(westMove(1,-59.02,z,-59.1,z),0)
}
assert.equal(westMove(2,-58.58,33.26,-58.62,33.26),0)
for(const [ax,az,bx,bz] of [[-58,30,-55.3,30],[-55.3,30,-55.3,12]]){
 for(let i=0;i<=300;i++){
  const x=ax+(bx-ax)*i/300,z=az+(bz-az)*i/300
  assert.equal(westMove(1,x,z,x,z),1)
  const h=westY(1,x,z)
  assert.ok(Math.abs(h-3.7*18/22)<1e-5)
  assert.ok(boxes.some(([u,y,v,w,t,d])=>Math.abs(y+t/2-h)<.005&&Math.abs(x-u)<=w/2&&Math.abs(z-v)<=d/2))
 }
}
assert.equal(westMove(1,-55.3,30.52,-55.3,30.58),0)
console.log('Both west stairs, lower threshold, side passage and guards OK')
// Same footprint, separate lower descent and upper return.
for(let i=0;i<=200;i++){
 const x=-58-5*(1-Math.abs(i-100)/100)
 const prev=-58-5*(1-Math.abs(i-101)/100)
 assert.equal(westMove(1,prev,28,x,28),1)
 const h=westY(1,x,28)
 assert.ok(Math.abs(westY(2,x,28)-h-3.7)<1e-6)
 assert.ok(Math.abs(h-westY(1,prev,28))<.17)
 const at=boxes.filter(([u,y,v,w,t,d])=>Math.abs(u-x)<w/2+1e-6&&Math.abs(v-28)<d/2)
 assert.ok(at.some(([,y,,,t])=>Math.abs(y+t/2-h)<.005))
 assert.ok(!at.some(([,y,,,t])=>y+t/2>h+.18&&y-t/2<h+1.9))
}
assert.equal(westMove(1,-63,28.69,-63,28.74),0)
// 140832: the rear handrail ends at the tiled recess. The opening
// behind the table starts above the guard rail and has no glass.
for(const [x,y,z] of [[-64.1,5.76,28.38],[-54.25,8.32,28.17]]){
 assert.ok(!boxes.some(([u,v,w,a,b,c])=>Math.abs(x-u)<a/2&&Math.abs(y-v)<b/2&&Math.abs(z-w)<c/2))
}
assert.equal(westMove(2,-56.01,28,-55.96,28),0)
for(let x=-58;x< -56;x+=.025){
 assert.equal(westMove(2,x-.025,28,x,28),2)
 assert.ok(boxes.some(([u,y,z,w,t,d])=>Math.abs(x-u)<=w/2&&Math.abs(z-28)<=d/2&&Math.abs(y+t/2-westY(2,x,28))<.001))
}
assert.equal(westMove(1,-63.8,28.45,-63.85,28.45),0)
assert.equal(westMove(2,-57.9,35,-57.85,35),2)
assert.equal(westMove(2,-57.58,35,-57.54,35),0)
assert.equal(westMove(2,-57.85,35.46,-57.8,35.46),0)
for(let i=0;i<8;i++){
 const x=-56.87+(i+.5)*3.39/8
 assert.equal(boxes.some(([u,y,z,w,t,d])=>Math.abs(u-x)<w/2&&Math.abs(y-8.75)<t/2&&Math.abs(z-34.43)<d/2),i!==3&&i!==6)
}
// Corner to classroom. Keep the glazed corner closed and the door recess clear.
for(const [x,solid] of [[-56.4,true],[-52.48,false],[-51.62,true],[-50.32,false]]){
 assert.equal([...boxes,...officeGlazing].some(([u,y,z,w,t,d])=>Math.abs(u-x)<w/2&&Math.abs(y-8.9)<t/2&&Math.abs(z-34.43)<d/2),solid)
}
// 140832: step forward from the aisle, stop at the rail. Both basins
// and the column remain outside this viewing area.
const plan=require('esbuild').buildSync({stdin:{contents:"export {galleryFree} from './src/buildings/zhongxiao/gallery.js';export {wingPlan} from './src/buildings/zhongxiao/zhongxiao.js'",resolveDir:process.cwd()},bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text
const g={exports:{}}
new Function('module','exports',plan)(g,g.exports)
const wings=g.exports.wingPlan(require('../data/buildings/roofs.json'),require('../data/campus.json'))
const {north,right,bay}=wings.west
const canView=(dx,dz)=>g.exports.galleryFree(right-6*bay+dx,north+dz,wings,2)
for(let dz=.41;dz<1.7;dz+=.02)assert.ok(canView(-1.65,dz))
for(const dx of [-bay,-1.62,-1.35,-.46,.16,1.86])assert.ok(!canView(dx,.53))
assert.ok(!canView(-1.65,.31))
// 121318: approach the rail beside the reading bay, without entering the table.
const readingFree=(x,z)=>g.exports.galleryFree(x,z,wings,2)
for(let z=32.07;z<33.26;z+=.02)assert.ok(readingFree(-27.1,z))
assert.ok(!readingFree(-27.1,31.81))
for(const x of [-21.4,-22.52]){
 assert.ok(!readingFree(x,32.08))
 assert.ok(!readingFree(x,32.58))
 assert.ok(!readingFree(x,33.76))
 assert.ok(readingFree(x,33.26))
}
for(const [x,z] of [[-15.82,33.38],[-16.86,33.38],[-14.78,33.38],[-15.82,32.55],[-15.82,34.21],[-13.36,31.87],[-12.4,32.12],[-18.6,32.2]])assert.ok(!readingFree(x,z))
for(let z=32.08;z<35.15;z+=.04)assert.ok(readingFree(-13.36,z))
for(const x of [-9.05,-11.05]){
 for(const offset of [-.72,0,.72])assert.ok(!readingFree(x+offset,33.74))
 assert.ok(readingFree(x,36.1))
}
assert.ok(!readingFree(-9.69,35.42))
assert.ok(readingFree(-9.69,36.3))
for(let x=-28;x< -18.4;x+=.05)assert.ok(readingFree(x,33.26))
for(let x=-17.72;x< -11;x+=.05)assert.ok(readingFree(x,35.1))
// 140600 and 140832: the sloping cheek separates the wooden strip
// from the stairs. The central path and the lower sightline stay clear.
for(const z of [31.09,31.46,31.92,32.12]){
 assert.equal(westMove(1,-56.61,z,-56.58,z),0)
 assert.equal(westMove(1,-57.3,z,-57.35,z),1)
}
for(const x of [-57.9,-57.5,-57.1]){
 for(let i=0;i<170;i++){
  const z=30.65+(i+.37)*.012,y=westY(1,x,z)
  const faces=boxes.filter(([a,b,c,w,t,d])=>Math.abs(x-a)<w/2&&Math.abs(z-c)<d/2&&b-t/2<y+1.8)
  const high=Math.max(...faces.map(([,b,,,t])=>b+t/2))
  assert.ok(Math.abs(high-y)<.005,[x,z,y,high])
 }
}
for(const x of [-63.91,-64.1,-64.52]){
 assert.ok(!boxes.some(([a,b,c,w,t,d])=>Math.abs(x-a)<w/2&&Math.abs(b-2.06)<t/2&&Math.abs(c-27.71)<d/2))
}
// Check both legs and both landings at the centre and +/- 40 cm.
for(const [lower,upper] of [[30,28],[44.52,42.52]]){
 for(const delta of [-.4,0,.4]){
  for(const [level,z] of [[1,lower+delta],[2,upper+delta]]){
   for(let i=0;i<200;i++){
    const x=-59-(i+.29)*4.6/200,h=westY(level,x,z)
    const surfaces=boxes.filter(([a,b,c,w,t,d])=>Math.abs(x-a)<w/2&&Math.abs(z-c)<d/2&&b-t/2<h+1.85)
    const floor=Math.max(...surfaces.map(([,b,,,t])=>b+t/2))
    assert.ok(Math.abs(floor-h)<.007,[level,x,z,h,floor])
   }
  }
 }
}
// 140832 97–100: test the four upper risers separately from the
// provisional lower one. Check both sides of the upper walking path.
for(const x of [-58.12,-57.55,-56.94]){
 let last=westY(2,x,30.72),rises=0
 for(let i=1;i<=180;i++){
  const z=30.72+i*.009
  const h=westY(2,x,z)
  assert.equal(westMove(2,x,z-.009,x,z),2)
  if(h>last+.001)rises++
  assert.ok(h>=last-.00001&&h-last<.17)
  const surfaces=boxes.filter(([a,b,c,w,t,d])=>Math.abs(x-a)<w/2&&Math.abs(z-c)<d/2&&b-t/2<h+1.85)
  const floor=Math.max(...surfaces.map(([,b,,,t])=>b+t/2))
  assert.ok(Math.abs(floor-h)<.005,[x,z,h,floor])
  last=h
 }
 assert.equal(rises,4)
 assert.equal(last,7.4)
}
// Allow the court-side approach past the 3F column, keep 2F independent.
assert.equal(westMove(2,-56.28,32.72,-56.23,32.72),2)
assert.equal(westMove(1,-56.28,32.72,-56.23,32.72),0)
assert.equal(westMove(2,-56.28,32.56,-56.23,32.56),0)

// Both directions through the service bay, with clearance at each edge.
for(let dx=-1.5;dx<7.42;dx+=.05)assert.ok(canView(dx,1.47))
assert.ok(!canView(1.9,1.18))
assert.ok(!canView(4.5,1.88))
assert.ok(!canView(-.8,1.16))
// 121318 96–125. Parapet, return and fire cabinet stay outside the lane.
assert.equal(westMove(2,-58.58,33.26,-58.61,33.26),0)
assert.equal(westMove(2,-58.2,31.95,-58.25,31.95),2)
assert.equal(westMove(2,-58.54,31.95,-58.59,31.95),0)
assert.equal(westMove(2,-58.4,35,-58.46,35),0)
assert.ok(!boxes.some(([x,y,z,w,t,d])=>Math.abs(z-33.26)<d/2&&x< -59.3&&x> -64&&Math.abs(y+t/2-7.4)<.01))
for(let x=-58.18;x<=-56.84;x+=.05)for(let z=31.4;z<=31.61;z+=.02){
 const y=westY(2,x,z)
 if(z<31.56)assert.ok(boxes.some(([a,b,c,w,t,d])=>Math.abs(x-a)<w/2&&Math.abs(z-c)<d/2&&b-t/2>y+1.9&&b-t/2<y+2.8))
 assert.ok(!boxes.some(([a,b,c,w,t,d])=>Math.abs(x-a)<w/2&&Math.abs(z-c)<d/2&&b+t/2>y+.18&&b-t/2<y+1.9))
}

// 121318 157–179. Follow the lower partition and check the turn out.
for(const z of [34.7,35.38,36.5,37.1,38.17,38.52]){
 assert.equal(westMove(1,-57.56,z,-57.51,z),z<36.04?1:0)
 for(const x of [-58.16,-57.92]){
  assert.equal(westMove(1,x,z,x,z-.03),1)
  assert.ok(!boxes.some(([u,y,v,w,h,d])=>Math.abs(u-x)<w/2+.19&&Math.abs(v-z)<d/2+.19&&y+h/2>3.73&&y-h/2<5.55),[x,z])
 }
}
// 121318 211–214 / 140600 257–259. A continuous wall ends at
// the curtain doors. No exposed desk partition or walkable notch.
for(let z=36.5;z<39.15;z+=.04){
 assert.equal(westMove(1,-57.60,z,-57.56,z),1)
 assert.equal(westMove(1,-57.56,z,-57.54,z),0)
 for(const y of [4.04,5.2,6.33])
  assert.ok(boxes.some(([x,h,v,w,t,d])=>Math.abs(x+57.2)<w/2&&Math.abs(y-h)<t/2&&Math.abs(z-v)<d/2))
}
const flank=boxes.find(([x,h,z,w,t])=>z===36.57&&t===3.24&&x< -56.22)
assert.ok(flank&&flank[3]/1.88>.45&&flank[3]/1.88<.60)
// Facing south, the three-column strip is east of the solid panel.
const narrowRibs=boxes.filter(([x,y,z,w,h])=>z>45.55&&z<45.62&&w===.087&&h>3&&x>-57.7&&x<-56.89)
assert.equal(new Set(narrowRibs.map(([x])=>x)).size,4)
assert.ok(boxes.some(([x,y,z,w,h])=>Math.abs(x+58.27)<.01&&z>45.5&&w>1.15&&h>3.4))
const lights=boxes.filter(([x,y,z,w,h,d,c])=>x===-57.31&&c===0x55574e)
assert.equal(lights.length,2)
const faceWidth=lights[0][5]-.036
assert.ok(Math.abs((lights[1][2]-lights[0][2])/faceWidth-5.7)<.01)
assert.ok(Math.abs((44.10-lights[1][2])/faceWidth-8)<.01)
for(let x=-61.25;x< -59;x+=.03){
 assert.equal(westMove(1,x-.03,44.05,x,44.05),1)
 assert.equal(westMove(1,x-.03,43.8,x,43.8),0)
}
assert.equal(westMove(1,-57.56,34.4,-57.51,34.4),1)
assert.equal(westMove(1,-57.51,34.4,-57.46,34.4),0)

// 121318 207–214 / 140832 0–4: approach the sink and back out.
for(const x of [-56.34,-55.21,-54.48,-53.42]){
 for(let j=-13;j<36;j++){
  const z=34.15+j*.05
  assert.equal(westMove(1,x,z-.05,x,z),1)
  assert.ok(!boxes.some(([a,b,c,w,t,d])=>Math.abs(a-x)<w/2+.18&&Math.abs(c-z)<d/2+.18&&b+t/2>3.74&&b-t/2<5.55),[x,z])
 }
 assert.equal(westMove(1,x,36.02,x,36.07),0)
}
for(const z of [34.22,34.57,35.35,36]){
 assert.equal(westMove(1,-53.31,z,-53.26,z),0)
 // The 211–214 reverse angle exposes a common landing in front of the door.
 for(let i=0;i<=28;i++){
  const x=-56.84-.04*i
  if(z<34.58&&x-.04> -57.48+1e-8){
   assert.equal(westMove(1,x,z,x-.04,z),0)
   continue
  }
  assert.equal(westMove(1,x,z,x-.04,z),1)
  assert.ok(!boxes.some(([a,b,c,w,t,d])=>Math.abs(a-(x-.04))<w/2+.2&&Math.abs(c-z)<d/2+.2&&b+t/2>3.74&&b-t/2<5.55),[x,z])
 }
}

// 121318 212–214. The old perpendicular rail would block the landing.
// Test the actual crossing and final divider in tour.cjs after assembly.
for(let i=0;i<=48;i++){
 const z=41.33+i*.05
 assert.equal(westMove(1,-58.64,z,-58.69,z),0)
 assert.equal(westMove(1,-58.24,z,-58.3,z),1)
 if(z>41.54&&z<43.48){
  const across=boxes.filter(([x,y,v,w,t,d])=>Math.abs(x+58.96)<w/2&&Math.abs(v-z)<d/2)
  for(const h of [.18,.45,.68,.91])assert.ok(!across.some(([,y,,,t])=>Math.abs(y-3.7-h)<t/2))
  assert.ok(!across.some(([,y,,,t])=>Math.abs(y-5.35)<t/2))
 }
}
assert.equal(westMove(1,-58.84,44.52,-58.9,44.52),1)

// 121318 161–179 and 212–214 share the same extended approach.
// Check both floor support and headroom across the new landing.
for(let i=0;i<=32;i++){
 const z=34.98+i*.1
 for(const x of [-59.69,-59.13,-58.88,-58.25,-57.91]){
  if(x< -58.63&&z+.025<36.76){
   assert.equal(westMove(1,x,z,x,z+.025),0)
   continue
  }
  assert.equal(westMove(1,x,z,x,z+.025),1)
  assert.equal(westY(1,x,z),3.7)
  const under=boxes.filter(([a,b,c,w,t,d])=>Math.abs(x-a)<w/2+.0001&&Math.abs(z-c)<d/2+.0001)
  assert.ok(under.some(([,b,,,t])=>Math.abs(b+t/2-3.7)<.005))
  assert.ok(!under.some(([,b,,,t])=>b+t/2>3.75&&b-t/2<5.65))
 }
}
for(const x of [-59.65,-59.25,-58.94]){
 assert.equal(westMove(1,x,41.18,x,41.23),0)
}

// 140832 15–23, 50–60. The apron remains level up to the newel,
// and neither the guard nor the cabinet may be walked through.
for(const z of [28,30]){
 const y=westY(1,-58.35,z)
 for(let i=0;i<49;i++){
  const x=-58.36-i*.025
  assert.equal(westMove(1,x+.025,z,x,z),1)
  assert.ok(Math.abs(westY(1,x,z)-y)<1e-6)
  assert.ok(boxes.some(([a,b,c,w,t,d])=>Math.abs(x-a)<=w/2+.001&&Math.abs(z-c)<=d/2+.001&&Math.abs(b+t/2-y)<.005))
 }
 assert.ok(Math.abs(westY(1,-59.64,z)-y)>.16)
}
assert.equal(westMove(1,-58.05,31.5,-58.09,31.5),0)
// 100416 02:42. Reach the mat, keep clear of the jambs and chair.
assert.equal(westMove(1,-55.81,19.31,-55.86,19.31),1)
for(const z of [17.53,18.02,20.47,21.12])assert.equal(westMove(1,-55.73,z,-55.78,z),0)
// 100416 02:42 and 02:54. Open slot, three glazed panels and two high lights.
assert.equal(doorLights.length,5)
const leaves=doorLights.filter(m=>m.geometry.parameters.height>1).sort((a,b)=>a.position.z-b.position.z)
assert.equal(leaves.length,3)
assert.ok(leaves[1].position.x>leaves[0].position.x+.08)
assert.ok(leaves.every(m=>Math.abs(m.position.z-19.31)>.32))
assert.equal(westMove(1,-55.86,19.31,-56.09,19.31),0)
// 140832 39–46. Purple cabinet past the pier, not on its near side.
assert.equal(westMove(1,-55.74,23.48,-55.80,23.48),1)
for(const z of [22.34,22.96,26.88]){
 assert.equal(westMove(1,-55.74,z,-55.80,z),0)
 assert.equal(westMove(1,-55.29,z,-55.23,z),1)
}
assert.equal(westMove(1,-54.64,27.45,-54.59,27.45),0)
// 100416 02:33. Continuous fabric inside the two reveals, above the floor.
assert.equal(covers.length,1)
const cover=covers[0]
cover.updateMatrixWorld()
const bounds=cover.geometry.clone().applyMatrix4(cover.matrixWorld)
bounds.computeBoundingBox()
const {min,max}=bounds.boundingBox
assert.ok(min.z>20.69&&max.z<22.74&&max.z-min.z>1.95)
assert.ok(min.y>westY(1,-55.2,21.73)&&max.x< -55.74&&max.x-min.x>.04)
assert.ok(boxes.some(([x,y,z,w,h,d,c])=>c===0x29292b&&Math.abs(z-21.51)<.001&&x<min.x&&y-h/2>=max.y))
assert.ok(boxes.some(([x,y,z,w,h,d,c])=>c===0x606864&&z===21.73&&d>1.9))
// 140832 #46. Uppermost course meets the sill below the shorter glazing.
const joints=boxes.filter(([x,y,z,w,h,d])=>Math.abs(z-24.92)<.001&&h===.005&&d===3.48)
assert.equal(joints.length,24)
const glass=boxes.find(([x,y,z,w,h,d,c])=>Math.abs(z-24.92)<.001&&c===0x29333d)
assert.ok(Math.abs(glass[1]-glass[4]/2-joints.at(-1)[1]-.052)<1e-5)
// 140600 245–249: test both ends of each horizontal tube back
// to the solid reveals, and the clear opening between the posts.
// 100416 02:28. Rear bars are level, terminating on the two tiled posts.
const fixedBars=rails.filter(m=>m.position.x===-53.94&&m.geometry.parameters.height>3)
assert.equal(fixedBars.length,2)
for(const bar of fixedBars){
 assert.ok(Math.abs(bar.rotation.x-Math.PI/2)<1e-6)
 assert.ok(Math.abs(bar.geometry.parameters.height-3.48)<1e-6)
 for(const sign of [-1,1]){
  const z=bar.position.z+sign*1.75
  assert.ok(boxes.some(([x,y,d,w,h,l])=>h>3&&Math.abs(x-bar.position.x)<w/2&&Math.abs(d-z)<l/2))
 }
}
const upperTubes=rails.filter(r=>r.geometry.parameters.height>1.8&&Math.abs(r.position.z-31.206)<.001)
assert.equal(upperTubes.length,2)
for(const r of upperTubes){
 const {x,y,z}=r.position
 for(const sign of [-1,1]){
  const u=x+sign*r.geometry.parameters.height/2
  for(let d=30.94;d<z;d+=.01)
   assert.ok(boxes.some(([a,b,c,w,t,l])=>Math.abs(a-u)<w/2&&Math.abs(b-y)<t/2&&Math.abs(c-d)<=l/2+.0001),[u,d])
 }
}
for(const y of [3.25,4.7,5.8]){
 const covers=x=>boxes.some(([a,b,c,w,t,d])=>Math.abs(x-a)<w/2&&Math.abs(b-y)<t/2&&Math.abs(c-30.94)<d/2)
 assert.ok(covers(-55.53)&&covers(-56.26)&&!covers(-54.85))
}

// 140832 97–104. Both grips need clear space on the flight side.
// Check the entire rise, including the narrow seams between wall panels.
for(const x of [-56.27,-58.59]){
 for(let j=0;j<=114;j++){
  const z=31+j*.01,y=westY(2,-57.5,30)+.9+j/114*(7.4-westY(2,-57.5,30))
  assert.ok(!boxes.some(([a,b,c,w,h,d])=>h>.15&&Math.abs(a-x)<w/2+.055&&
   Math.abs(y-b)<h/2+.05&&Math.abs(z-c)<d/2),[x,y,z])
 }
}

// 121318 113–126. Signed return, clear turning pocket, closed inside corner.
assert.equal(westMove(2,-58.39,32.71,-58.43,32.71),0)
assert.equal(westMove(2,-58.39,33.16,-58.43,33.16),2)
for(let z=35.73;z<=36.13;z+=.01){
 assert.ok(boxes.some(([x,y,d,w,t,l])=>Math.abs(z-d)<=l/2&&Math.abs(8.68-y)<t/2&&x> -57.62&&x< -57.1&&w>.1))
}
assert.ok(!boxes.some(([x,y,z,w,h,d])=>Math.abs(z-33.24)<d/2&&x< -59.4&&x> -64&&y+h/2>8.5&&y-h/2<10.72))
// Short perforated return meets the screen on the descending flight.
for(let j=0;j<3;j++){
 const z=35.52+m.exports.southRunOffset-.96+.28*j
 const covered=d=>boxes.some(([x,y,u,w,t,l])=>Math.abs(x+58.99)<w/2&&Math.abs(y-8.70)<t/2&&Math.abs(u-d)<l/2)
 assert.ok(covered(z)&&!covered(z+.14))
}

// 121318 135–158. Confirm both ends of each inclined centre rail,
// not just its centre or the height of a nearby stair tread.
const railRuns=slopes.filter(o=>o.geometry.parameters.depth===.045&&o.geometry.parameters.height<.05)
// Test the actual faces of the extrusions from both sides. The top of
// the structural stair meets the underside of the 8 cm tread at every nose.
const {Raycaster,Vector3}=m.exports
function profileHit(name,x,z,up){
 const ray=new Raycaster(new Vector3(x,up?0:11,z),new Vector3(0,up?1:-1,0))
 const hit=ray.intersectObject(sections.get(name),false)[0]
 assert.ok(hit,[name,x,z,up])
 return hit.point.y
}
const lowerSoffit=slopes.find(o=>o.geometry.parameters.depth===1.99&&o.geometry.parameters.height===.23)
assert.ok(lowerSoffit&&lowerSoffit.position.z>43.52)
const positions=lowerSoffit.geometry.attributes.position
for(const sign of [-1,1]){
 const ends=[]
 for(let i=0;i<positions.count;i++)if(positions.getX(i)*sign>0)ends.push(positions.getY(i)+lowerSoffit.position.y)
 const surface=3.7+(sign<0?9*3.7/22:0)
 assert.ok(Math.min(...ends)<surface-.388)
 assert.ok(Math.max(...ends)>surface-(.388-3.7/22))
}
const startX=-59-9*.285
// 121318 156–159. Follow both arms and the supporting post of the
// low return. No solid end wall may project over the short treads.
const gripY=3.7+9*3.7/22+.92
function returnAt(x,y,z){
 return boxes.some(([u,h,v,w,t,d])=>Math.abs(x-u)<w/2&&Math.abs(y-h)<t/2&&Math.abs(z-v)<d/2)
}
for(let i=0;i<=10;i++){
 assert.ok(returnAt(startX-.0205*i,gripY,43.588))
 assert.ok(returnAt(startX-.205,gripY,43.588+.0188*i))
 assert.ok(returnAt(startX-.205,gripY-.045*i,43.588))
}
assert.ok(returnAt(-59.158,4.62,43.683)&&returnAt(-59.158,4.42,43.683))
assert.ok(!returnAt(startX+.045,5.985,43.88))
for(let i=0;i<9;i++)for(const f of [.01,.5,.99]){
 const x=startX+(i+f)*.285,h=westY(2,x,42.52)
 const top=profileHit('west-upper-soffit',x,42.52,false)
 const base=profileHit('west-upper-soffit',x,42.52,true)
 assert.ok(Math.abs(top+.08-h)<.00001&&top-base>.129,[i,f,top,h,base])
 assert.ok(boxes.some(([u,y,v,w,t,d])=>Math.abs(u-x)<w/2&&Math.abs(v-42.52)<d/2&&Math.abs(y-t/2-top)<.00001))
}
for(let j=0;j<200;j++){
 const z=41.521+j*.02,x=-62.7
 const top=profileHit('west-cross-soffit',x,z,false)
 assert.ok(Math.abs(top+.08-westY(2,x,z))<.00001,[z,top])
 assert.ok(top-profileHit('west-cross-soffit',x,z,true)>.129)
}
// 100416 72.95. Both tubes must lie below the soffit and on the
// stair side of the transom, with the metal housing directly above.
const twins=boxes.filter(([x,y,z,w,h,d,c])=>z>45&&z<45.4&&w===1.14&&c===0xfff7db)
assert.equal(twins.length,2)
for(const [x,y,z,w,h,d] of twins){
 const bottom=profileHit('west-cross-soffit',x,z,true)
 assert.ok(y+h/2<bottom&&z+d/2<45.399)
 assert.ok(boxes.some(([u,v,t,a,b,c])=>Math.abs(x-u)<.001&&Math.abs(t-z)<c/2&&
  a>w&&v<bottom&&Math.abs(v-b/2-y-h/2)<.002))
}
assert.ok(sections.has('west-upper-cheek')&&sections.has('west-cross-fascia'))
assert.ok(profileHit('west-cross-return',startX+.07,41.8,false)>profileHit('west-cross-return',startX+.07,42.9,false)+.55)
// The secondary pier must not bisect any of the 2F grille openings.
for(const y of [4.52,5.14,6.42]){
 assert.ok(!boxes.some(([x,h,z,w,t,d])=>Math.abs(x+59.94)<.01&&Math.abs(y-h)<t/2&&Math.abs(z-45.64)<.01&&w>.2))
}
assert.equal(railRuns.length,9)
for(const mesh of railRuns){
 const a=mesh.geometry.attributes.position
 const atEnd=sign=>{
  const ys=[]
  for(let i=0;i<a.count;i++)if(a.getX(i)*sign>0)ys.push(a.getY(i)+mesh.position.y)
  return (Math.min(...ys)+Math.max(...ys))/2
 }
 const lower=mesh.position.y<5.55
 const runRise=9*3.7/22
 assert.ok(Math.abs(atEnd(1)-atEnd(-1)-(lower||mesh.position.y>8?-runRise:runRise))<.0001)
 assert.ok((mesh.position.y>8?[.64,.78,.92]:[.56,.74,.92]).some(h=>Math.abs(atEnd(-1)-(mesh.position.y>8?7.4+runRise:lower?3.7+runRise:7.4-runRise)-h)<.0001))
}
assert.ok(slopes.some(o=>o.geometry.parameters.depth===1.99&&Math.abs(o.position.y-(7.4+9*3.7/44-.185))<1e-5))

// 121318 155–163. Straight entry from the stair landing, level grout
// under every tile, no walking through the partition, screen or tools.
for(const z of [44.49,44.77,45.11]){
 for(let x=-58.28;x< -56.95;x+=.025){
  assert.equal(westMove(1,x-.025,z,x,z),1)
  assert.equal(westY(1,x,z),3.7)
  const cross=boxes.filter(([u,y,v,w,t,d])=>Math.abs(u-x)<=w/2&&Math.abs(v-z)<=d/2)
  const h=Math.max(...cross.filter(([,y,,,t])=>y-t/2<3.9).map(([,y,,,t])=>y+t/2))
  assert.ok(Math.abs(h-3.7)<.015,[x,z,h])
  assert.ok(!cross.some(([,y,,,t])=>y+t/2>3.72&&y-t/2<5.58))
 }
 assert.equal(westMove(1,-56.95,z,-56.91,z),0)
}
for(const x of [-57.4,-57.1]){
 assert.equal(westMove(1,x,44.45,x,44.41),0)
 assert.equal(westMove(1,x,45.18,x,45.21),0)
}
assert.equal(westMove(2,-57.56,44.77,-57.53,44.77),0)

// 121318 175–188 and 140600 234–245. Approach from the stair,
// pass south of the shifted pier, then return around its north side.
assert.equal(westMove(1,-57.25,33.89,-57.25,33.93),0)
assert.equal(westMove(1,-56.48,34.43,-56.53,34.43),0)
for(const z of [33.3,35.33]){
 for(let i=0;i<=66;i++){
  const x=-57.9+i*.04
  // The main gallery handles the east part of the north crossing.
  assert.equal(westMove(1,x-.04,z,x,z),x> -56&&z<33.5?null:1,[x,z])
  assert.ok(!boxes.some(([a,b,c,w,h,d])=>Math.abs(a-x)<w/2+.2&&Math.abs(c-z)<d/2+.2&&b+h/2>3.75&&b-h/2<5.55))
 }
}
for(const z of [34.44,34.65,35.32,36.35]){
 assert.ok(boxes.some(([x,y,d,w,t,l,c])=>Math.abs(x+58)<w/2&&Math.abs(d-z)<l/2&&Math.abs(y+t/2-3.7)<.001&&c===0x65666a))
}
assert.equal(boxes.filter(([x,y,z,w,h,d])=>Math.abs(x+59.048)<.001&&Math.abs(d-.817)<.001&&h===.177).length,27)
// 140600 242. Paired high ends, west notice and clear lintel.
for(const x0 of [-58.53,-56.2]){
 assert.ok(boxes.some(([x,y,z,w,h])=>x===x0&&z>32&&z<32.15&&h===1.24))
}
assert.ok(boxes.some(([x,y,z,w,h])=>x===-57.53&&z===31.19&&y-h/2>=3.7+2.3))
assert.ok(boxes.some(([x,y,z])=>x===-58.427&&z===31.91))

assert.equal(cheeks.length,2)
for(const mesh of cheeks){
 const pos=mesh.geometry.attributes.position
 for(let i=0;i<pos.count;i++){
  const y=mesh.position.y+pos.getY(i)
  const expected=pos.getY(i)<0?3.7-4*3.7/22:pos.getZ(i)<0?4.58:4.94
  assert.ok(Math.abs(y-expected)<1e-5)
 }
}
// 140832 55. Both tails must end at the semicircle, clear of the riser.
for(const side of [-1,1])assert.ok(boxes.some(([x,y,z,w])=>
 Math.abs(x+w/2-bends[0].position.x)<1e-6&&Math.abs(x-w/2+59.58)<1e-6&&
 Math.abs(y-bends[0].position.y)<1e-6&&Math.abs(z-29-side*.058)<1e-6))
assert.ok(boxes.some(([x,y,z,w,h,d])=>x===-63.957&&d===1.97&&Math.abs(y-h/2-3.7)<1e-6))
for(let j=0;j<11;j++){
 const edge=-59.58-j*.285
 for(const dx of [-.001,.001]){
  const y=westY(1,edge+dx,30)
  const top=Math.max(...boxes.filter(([x,b,z,w,h,d])=>Math.abs(edge+dx-x)<w/2&&Math.abs(z-30)<d/2&&b-h/2<y+1.8).map(([,b,,,h])=>b+h/2))
  assert.ok(Math.abs(top-y)<.007,[edge,dx,y,top])
 }
}
// 140832 72–80. Guard the extinguisher, preserve the turn and
// verify the two wall returns terminate on opposite sides of the sill.
assert.equal(westMove(1,-63.44,30.59,-63.49,30.59),0)
assert.equal(westMove(1,-63.4,30.59,-63.43,30.59),1)
for(const z of [27.753,28.967])assert.ok(rails.some(r=>
 Math.abs(r.position.z-z)<1e-6&&Math.abs(r.position.x+63.955)<1e-6&&
 Math.abs(r.geometry.parameters.height-.09)<1e-6))
for(let i=0;i<=30;i++){
 const z=30.5-i*.1
 assert.ok(westMove(i<15?1:2,-63.26,z+.02,-63.26,z))
 assert.ok(Math.abs(westY(z>29?1:2,-63.26,z)-4.877272727)<1e-6)
}
// 140832 94. Stepped head and sill with a clear centre, on both sides.
const bayY=westY(2,-57.5,30)
for(const side of [-1,1]){
 for(const y of [.51,2.24]){
  const hit=z=>boxes.some(([a,b,c,w,h,d])=>Math.abs(a+54.25)<w/2&&
   Math.abs(b-bayY-y)<h/2&&Math.abs(c-z)<d/2)
  assert.ok(hit(28.62+side*1.54))
  assert.ok(!hit(28.62+side*1.14))
 }
}
assert.equal(seats.filter(r=>r.geometry.parameters.radiusTop===.199&&
 Math.abs(r.position.y-bayY-.44)<1e-6&&r.position.z<30).length,4)
assert.ok(boxes.some(([x,y,z,w,h,d,c])=>c===0xa9afb3&&Math.abs(z-d/2-31)<1e-6&&Math.abs(y+h/2-westY(2,-57.5,31.01))<1e-6))

// 140832 110. Transparent top over frosted band, two open sashes.
for(let i=0;i<8;i++){
 const x=-56.87+(i+.5)*3.39/8
 const hit=([u,y,z,w,t,d])=>Math.abs(u-x)<w/2&&Math.abs(y-8.92)<t/2&&Math.abs(z-34.43)<d/2
 assert.equal(boxes.some(hit),false)
 assert.equal(officeGlazing.some(hit),i!==3&&i!==6)
}

// 121318 104–116. Same cheek under the sign and the upper return.
for(const z of [31.7,32.17,32.45]){
 assert.ok(boxes.some(([a,y,d,w,h,l])=>Math.abs(a+58.74)<w/2&&Math.abs(z-d)<l/2&&Math.abs(y-7.99)<h/2))
 assert.equal(westMove(2,-58.35,z,-58.39,z),0)
 assert.equal(westMove(2,-58.29,z,-58.33,z),2)
}

// 3F south approach. The cabinet faces the corridor. Its front and
// the newel must not block the approach to the first descending tread.
assert.ok(boxes.some(([x,y,z,w,t,d])=>x===-58.73&&y>8&&Math.abs(z-43.479)<.001&&w>.45&&t>1.6&&d<.03))
assert.equal(westMove(2,-58.21,43.69,-58.25,43.69),0)
assert.equal(westMove(2,-58.16,43.69,-58.20,43.69),2)
assert.equal(westMove(2,-58.8,42.52,-58.85,42.52),2)

// 121318 155–164. The handle is behind the return, the tray projects past it.
const pan=boxes.find(([x,y,z,w,h,d,c])=>x===-56.53&&h===.036&&c===0xe63138)
const handle=boxes.find(([x,y,z,w,h,d,c])=>x===-56.53&&h===.91&&c===0xe63138)
assert.ok(pan&&handle&&pan[2]+pan[5]/2>44.18&&handle[2]<44.18)
assert.ok(boxes.some(([x,y,z,w,h,d])=>x===-56.08&&h>3&&z>45.2))
assert.ok(boxes.some(([x,y,z,w,h,d])=>Math.abs(handle[0]-x)<w/2&&Math.abs(handle[2]-z)<d/2&&Math.abs(y+h/2-3.7)<.001))
for(const z of [44.49,44.8,45.11]){
 for(let x=-58.35;x< -56.96;x+=.025){
  assert.equal(westMove(1,x,z,x-.025,z),1)
 }
}
// Horizontal and vertical ribs must be visible from inside the pocket.
for(const [y,z,hit] of [[5.105,44.725,false],[5.105,44.83,true],[5,44.725,true]]){
 const cover=boxes.filter(([a,b,c,w,t,d])=>a+w/2> -56.38&&a-w/2< -55.837&&Math.abs(b-y)<t/2&&Math.abs(c-z)<d/2)
 assert.equal(cover.length,Number(hit),JSON.stringify(cover))
}

// 140832 13–23. A continuous upper pane, two separate notices, and
// a floor transition that stays flush along the timber strip.
const upperPane=boxes.find(([x,y,z,w,t,d,c])=>x===-57.39&&c===0x627583)
assert.ok(upperPane&&upperPane[4]>1.25)
const notices=[0x564b82,0x57564c].map(color=>boxes.find(([x,y,z,w,t,d,c])=>c===color&&z<27.04&&y<6&&x< -58))
assert.ok(notices[0][0]+notices[0][3]/2<notices[1][0]-notices[1][3]/2)
assert.ok(notices[1][0]+notices[1][3]/2<upperPane[0]-.51)
for(const x of [-55.72,-55.33])for(const z of [31.66,31.86,32.14,32.32,33.18]){
 const under=boxes.filter(([a,b,c,w,t,d])=>Math.abs(a-x)<w/2&&Math.abs(c-z)<d/2&&b-t/2<4.6)
 assert.ok(Math.abs(Math.max(...under.map(([,b,,,t])=>b+t/2))-3.7)<.004)
}
// One rail with four bars reaches the actual pier. No extra post halfway.
for(const x of [-54.47,-53.96,-53.2]){
 const span=boxes.filter(([a,b,c,w,t,d])=>Math.abs(a-x)<w/2&&Math.abs(c-32.22)<d/2)
 assert.equal(span.filter(([,b,,,t,,color])=>color===0x65578b&&t===.035&&b>4.3&&b<5).length,4)
 assert.ok(!span.some(([,b,,,t])=>Math.abs(b-5.55)<t/2))
}
// 140600 and 121318: check both edges of the relocated pier.
const post134=boxes.find(([x,y,z,w,t])=>x===-57&&t===3.3&&w===.50)
assert.ok(Math.abs(post134[0]-post134[3]/2+58.90-1.65)<1e-6)
assert.ok(Math.abs(post134[2]+post134[5]/2-35.04)<1e-6)
assert.ok(Math.abs(post134[2]-post134[5]/2-34.14)<1e-6)
assert.equal(westMove(1,-57.25,33.89,-57.25,33.94),0)
assert.equal(westMove(1,-57.25,33.85,-57.25,33.89),1)
assert.equal(westMove(1,-56.30,34.62,-56.39,34.62),0)
assert.equal(westMove(1,-56.30,35,-56.39,35),1)

// 140600 252–253. Flat grip above the sign. The final nosing must
// terminate before the timber, even at the same elevation.
for(const x of [-58.31,-56.42]){
 assert.ok(rails.some(r=>Math.abs(r.position.x-x)<.001&&Math.abs(r.position.y-4.61)<.001&&
  Math.abs(r.position.z-31.9935)<.001&&Math.abs(r.geometry.parameters.height-.337)<.001))
}
for(const z of [31.1425,31.4275,31.7125,31.9975]){
 const tread=boxes.find(([,y,d,,t])=>Math.abs(z-d)<.0001&&y<3.7&&t===.21)
 assert.ok(tread&&Math.abs(tread[0]-tread[3]/2+58.44)<1e-5&&Math.abs(tread[0]+tread[3]/2+56.29)<1e-5)
}

// 140832 34–48. Keep the near cap clear above the tiled parapet.
// Replaced by the bypass in tests/tour.cjs. No floating duplicate rail.
assert.ok(!rails.some(r=>Math.abs(r.position.x+53.46)<.001&&r.geometry.parameters.height>7.8))
assert.ok(!boxes.some(([x,y,z,w,h,d])=>Math.abs(x+53.94)<.05&&z>20&&z<26&&y>4&&y<4.4&&h<.5))
for(const x of [-57,-55.25])assert.ok(boxes.some(([a,b,c,w,h,d,color])=>
 Math.abs(x-a)<w/2&&Math.abs(29-c)<d/2&&Math.abs(b+h/2-westY(1,x,29))<.001&&color===0xfffdf9))

// 140600 260–262 / 140832 0–3. Enter and return through the open leaf.
for(const direction of [1,-1])for(let i=0;i<=60;i++){
 const z=direction===1?35.9+i*.05:38.9-i*.05
 for(const x of [-55.02,-54.84,-54.68]){
  assert.equal(westMove(1,x,z-.05*direction,x,z),1)
  assert.equal(westY(1,x,z),3.7)
  assert.ok(!boxes.some(([a,b,c,w,t,d])=>Math.abs(a-x)<w/2+.17&&Math.abs(c-z)<d/2+.17&&b+t/2>3.74&&b-t/2<5.55),[x,z])
 }
}
assert.equal(westMove(1,-54.84,39,-54.84,39.05),0)
assert.equal(westMove(1,-55.4,38,-55.45,38),0)

// 100416 00:57, 170957 00:46. Enter via the grey threshold in both directions.
{
 const route={exports:{}}
 const js=require('esbuild').buildSync({entryPoints:['src/routes/dec18-route.js'],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text
 new Function('module','exports',js)(route,route.exports)
 const {tourHeight,tourMove}=route.exports
 let clearance=Infinity
 for(let j=0;j<280;j++){
  const z=41.521+j*.01,h=tourHeight(0,-57.68,z)
  assert.ok(Number.isFinite(h),z)
  clearance=Math.min(clearance,profileHit('west-cross-soffit',-62.4,z,true)-h)
 }
 assert.ok(clearance>1.95,clearance)
 console.log('Minimum sampled clearance to cross-flight soffit:',clearance.toFixed(3))

 for(const z of [44.17,44.57,44.79]){
  let y=.36,n=0
  for(let i=0;i<=400;i++){
   const x=-53-i*.01,h=tourHeight(0,x,z)
   assert.equal(tourMove(0,x+.01,z,x,z),0)
   assert.equal(tourMove(0,x,z,x+.01,z),0)
   if(x> -53.875)assert.equal(h,.36)
   if(h!==y){
    assert.ok(Math.abs(h-y-.167)<.0001,[x,z,h])
    n++
    y=h
   }
  }
  assert.equal(n,12)
  assert.ok(Math.abs(y-2.364)<.0001)
 }
}
