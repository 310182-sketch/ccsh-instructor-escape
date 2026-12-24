const {chromium}=require('playwright-core')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:640,height:400}})
 p.on('crash',()=>{console.error('Route renderer crashed');b.close().catch(console.error)})
 const src=fs.readFileSync('src/main.js','utf8')+`
 // Independent sampling of the final meshes, including places off the keyboard route.
 window.checkHall=()=>{
  // Cast into the final sloped terrain rather than checking only box meshes.
  const ray=new T.Raycaster()
  for(let u=-3.5;u<=3.5;u+=.25)for(let d=3;d<4.96;d+=.1){
   ray.set(new T.Vector3(coreX+u,2,coreZ-d),new T.Vector3(0,-1,0))
   const hit=ray.intersectObject(apron).length>0
   if(hit!==(d>4.75))throw Error('B1 terrain boundary '+[u,d,hit])
  }
  const counts=[]
  for(deck=1;deck<=4;deck++){
   const y=3.7*deck
   const boxes=solids.filter(([a,b,c,w,h,d])=>a-w/2<18.1&&c+d/2>28.5&&c-d/2<48.1)
   const obstacles=boxes.filter(([a,b,c,w,h])=>b+h/2>y+.25&&b-h/2<y+1.76)
   const floors=boxes.filter(([a,b,c,w,h,d])=>Math.abs(b+h/2-y)<.07&&w>.25&&d>.25)
   const grid=new Set()
   for(let i=deck===2?-203:-105;i<180;i++)for(let j=deck===2?285:299;j<480;j++){
    x=i/10;z=j/10
    if(!free(x,z))continue
    grid.add(i*1000+j)
    const inside=([a,b,c,w,h,d],margin)=>Math.abs(x-a)<w/2+margin&&Math.abs(z-c)<d/2+margin
    if(!floors.some(o=>inside(o,.01)))throw Error('Missing floor '+[deck,x,z])
    if(obstacles.some(o=>inside(o,.066)))throw Error('Solid intersection '+[deck,x,z])
   }
   if(deck===2){
    // The former gap alongside the counter let the player get behind the wall.
    for(let i=-91;i<=3;i++)for(let j=390;j<=442;j++){
     if(grid.has(i*1000+j))throw Error('Walkable inside lift-side room '+[i,j])
    }
    for(const [u,v] of [[-8.4,37.8],[-3.56,37.8],[.5,37.8]]){
     if(!grid.has(Math.round(u*10)*1000+Math.round(v*10)))throw Error('Blocked corridor '+[u,v])
    }
   }
   counts.push(grid.size)
   const start=5*10000+379
   if(!grid.delete(start))throw Error('Blocked bridge '+deck)
   const queue=[start]
   for(const pt of queue)for(const step of [-1000,1000,-1,1]){
    if(grid.delete(pt+step))queue.push(pt+step)
   }
   if(grid.size)throw Error('Disconnected landing '+[deck,grid.size,...Array.from(grid).slice(0,5)])
  }
  return counts
 }
 window.canWalk=(x,z)=>free(x,z)
 const solids=[],diagonal=[],slopes=[],rollingDoors=[]
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{
  if(o.name==='vehicle-shutter')rollingDoors.push(o)
  // The whole moving assembly is probed below in its live pose.
  if(o.parent?.name==='vehicle-shutter')return
  if(!o.isInstancedMesh||o.geometry.type!=='BoxGeometry')return
  for(let i=0;i<o.count;i++){
   const m=new T.Matrix4();o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)
   const e=m.elements
   if(e[2]&&!e[1]&&!e[6]&&Math.abs(e[12]-43)<9&&Math.abs(e[14]+24)<10){
    diagonal.push([m.clone().invert(),e[13],Math.abs(e[5])])
   }
   // Vertical shear changes the slab height at the walker’s position.
   if((e[1]||e[9])&&!e[2]&&!e[6]&&!e[4]&&!e[8]&&e[0]&&e[10]){
    slopes.push([e[12],e[13],e[14],Math.abs(e[0]),Math.abs(e[5]),Math.abs(e[10]),e[1]/e[0],e[9]/e[10]])
    continue
   }
   if(e[1]||e[2]||e[6])continue
   const [a,b,c]=[e[12],e[13],e[14]]
   const [w,h,d]=[e[0],e[5],e[10]].map(Math.abs)
   if(a+w/2< -86||a-w/2>49||c+d/2< -54||c-d/2>57)continue
   solids.push([a,b,c,w,h,d])
  }
 })
 // 121318 80–104 and 140832 118–138. Count the actual generated
 // piers, including any duplicates left over from the classroom grid.
 window.officeCrossing=()=>{
  const zone=solids.filter(([x,y,z])=>x-westShift> -55.5&&x-westShift< -44&&y>=7.4&&y<10.7)
  const piers=zone.filter(([,y,z,w,h,d])=>Math.abs(z-31.78)<.3&&h>2.6&&w>.35&&d>.32)
  if(piers.length!==2)throw Error('office piers '+JSON.stringify(piers))
  piers.sort((a,b)=>a[0]-b[0])
  for(const [i,[x]] of piers.entries()){
  if(Math.abs(x-westShift-[-53.48,-49.8][i])>.01)return false
  const aligned=(zTest)=>zone.some(([a,y,z,w,h,d])=>Math.abs(a-x)<.035&&zTest(y,z,w,h,d))
  if(!aligned((y,z,w,h,d)=>y<7.42&&d>2&&w>.38&&w<.6)||
     !aligned((y,z,w,h,d)=>y>10&&d>2&&h>.3&&w<.6)||
     !aligned((y,z,w,h,d)=>z>34.3&&h>2.4&&w<.08))return false
  }
  const x=piers[1][0]
  return zone.some(([a,y,z,w,h])=>a-x>.25&&a-x<.55&&z>34&&y<7.5&&Math.abs(w-.197)<.002)
 }
 // No second fence or deck across the court end of the through hall.
 window.courtCheck=()=>{
  const members=[...batches.values()].flat().map(([m])=>m.elements)
  const stray=members.filter(e=>[12,13,14].every(i=>e[i]===0)&&[0,5,10].every(i=>e[i]===1))
  const slope=members.filter(e=>Math.abs(e[1]-1.5)<.0001&&Math.abs(e[12]-(rampStart+rampEnd)/2)<.001)
  const saved=deck;deck=0
  const rampZ=(-24.03-25.32)/2
  const structure=slope.filter(e=>Math.abs(e[14]-rampZ)<.001&&Math.abs(e[2]+1.29)<.001)
  const frames=[-1,1].map(side=>slope.filter(e=>Math.abs(e[14]-rampZ-side*.855)<.001).length)
  const grips=scene.children.filter(o=>o.geometry?.type==='CylinderGeometry'&&
   Math.abs(o.geometry.parameters.height-Math.hypot(27.968,1.5,1.29))<.001&&Math.abs(Math.abs(o.position.z-rampZ)-.76)<.001)
  const checks=[stray.length,structure.length,slope.length,...frames,grips.length,goals.length,free(goals[0].bx,fieldZ),free(goals[0].bx-6,fieldZ)]
  deck=saved;return checks
 }
 window.courtObstructions=()=>solids.filter(([a,b,c,w,h,d])=>
  Math.abs(a-5)<w/2 && c+d/2>29 && c-d/2<34 && b+h/2>3.6 && b-h/2<15)
 // Check actual geometry, not just passability. The board's centre upright
 // must line up with the bridge screens at all three occupied levels.
 window.bridgeGuards=()=>{
  const highRail=solids.filter(([x,y,z,w,h,d])=>x>.5&&x<11.3&&y+h/2>5.15&&y-h/2<5.8&&
   (Math.abs(z-36.73)<.02||Math.abs(z-39.16)<.02))
  const wire=scene.children.filter(m=>m.material?.uniforms?.bays&&m.position.y===5.45)
  return [highRail.length,...wire.map(m=>Math.round(m.position.z*100)).sort()]
 }
 window.boardAlignment=()=>{
  const board=solids.find(([,y,,w,h,d])=>Math.abs(y-.13)<.001&&Math.abs(h-.26)<.001&&w>4.5&&d>.8&&d<1)
  const [x,,z]=board
  if(Math.abs(z-34.8)>.01||!solids.some(([a,b,c,w,h,d])=>Math.abs(a-x)<1.5&&Math.abs(b-1.23)<.01&&c>z+.2&&c<z+.3&&w>.5&&d<.02))return [false]
  return [2.95,5.54,9.24,12.94].map(level=>solids.some(([a,b,c,w,h,d])=>
   Math.abs(a-x)<.01&&Math.abs(c-z)<.01&&Math.abs(b-level)<.01&&h>1.4&&w<.1&&d<.1))
 }
 if(rollingDoors.length!==2)throw Error('Missing vehicle shutters')
 const doorBounds=new T.Box3(), hits=new Set()
 window.probe=()=>{
  const y=cam.position.y
  for(const door of rollingDoors){
   if(Math.abs(x-door.position.x)>1||Math.abs(z-door.position.z)>2)continue
   door.updateWorldMatrix(true,true)
   doorBounds.setFromObject(door)
   const {min,max}=doorBounds
   if(x>min.x-.07&&x<max.x+.07&&z>min.z-.07&&z<max.z+.07&&y+.1>min.y&&y-1.33<max.y)
    hits.add('vehicle shutter '+[x,y,z,min.y])
  }
  if(deck===3&&x>35&&z< -15)for(const [inv,cy,h] of diagonal){
   if(y+.1<=cy-h/2||y-1.33>=cy+h/2)continue
   const q=new T.Vector3(x,cy,z).applyMatrix4(inv)
   if(Math.max(Math.abs(q.x),Math.abs(q.z))<.5)throw Error('Library wall across route '+[x,z])
  }
  for(const [a,b,c,w,h,d,sx,sz] of slopes){
   if(Math.abs(x-a)>=w/2+.07||Math.abs(z-c)>=d/2+.07)continue
   const height=b+sx*Math.max(-w/2,Math.min(w/2,x-a))+sz*Math.max(-d/2,Math.min(d/2,z-c))
   if(y+.1>height-h/2&&y-1.33<height+h/2)hits.add('slope '+[x,y,z,a,b,c])
  }
  for(const [a,b,c,w,h,d] of solids){
   if(Math.abs(x-a)<w/2+.07&&Math.abs(z-c)<d/2+.07&&y+.1>b-h/2&&y-1.33<b+h/2)hits.add([a,b,c,w,h,d].map(n=>n.toFixed(2)).join(' '))
  }
 }
 window.obstacles=()=>[...hits]
 window.pose=()=>[x,z,cam.position.y,deck,active,free(x,z)]
 window.skipDraw=()=>{r.render=()=>{}}
 `
 const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:require('node:path').resolve('src')},bundle:true,write:false}).outputFiles[0].text
 await p.route('**/campus.js',r=>r.fulfill({body:js,contentType:'application/javascript'}))
 await p.addInitScript(()=>window.requestAnimationFrame=f=>window.tick=f)
 await p.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
 const report=await p.evaluate(()=>{
  const s=document.querySelector('select')
  let views=0
  for(const o of s.options){
   if(o.disabled)continue
   s.value=o.value;s.dispatchEvent(new Event('change'))
   if(!pose()[5])throw Error('Blocked viewpoint '+o.text)
   views++
  }
  return {views,hall:checkHall()}
 })
 console.log(report)
 // Start the continuous route from B1. Exercise real key handlers and the normal frame loop.
 await p.evaluate(()=>{
  const s=document.querySelector('select')
  s.value='44';s.dispatchEvent(new Event('change'))
  window.clock=performance.now()+500
  tick(clock);skipDraw()
 })
 assert.ok(await p.evaluate(()=>officeCrossing()))
 assert.deepEqual(await p.evaluate(()=>courtObstructions()),[])
 assert.deepEqual(await p.evaluate(()=>courtCheck()),[0,1,5,2,2,4,6,false,true])
 assert.deepEqual(await p.evaluate(()=>bridgeGuards()),[0,3480,3962])
 assert.ok(await p.evaluate(()=>boardAlignment().every(Boolean)))
 let pos=await p.evaluate(()=>pose()),maxRise=0
 async function walk(key,metres){
  await p.keyboard.down(key)
  const path=await p.evaluate(distance=>{
   const samples=[],n=Math.ceil(distance/.12)
   for(let i=0;i<n;i++){tick(window.clock+=distance/n/4.8*1000);samples.push(pose());probe()}
   return samples
  },metres)
  await p.keyboard.up(key)
  const start=pos
  for(const q of path){
   maxRise=Math.max(maxRise,Math.abs(q[2]-pos[2]))
   assert.ok(q[5],JSON.stringify(q))
   pos=q
  }
  const actual=Math.hypot(start[0]-pos[0],start[1]-pos[1])
  assert.ok(Math.abs(actual-metres)<.01,JSON.stringify({start,key,metres,pos}))
 }
 // 162848 02:57–03:39. Descend left, turn right, exit into the B2 lane.
 await walk('a',5.44);await walk('w',5.28);await walk('d',5.44);await walk('s',5.28)
 assert.equal(pos[3],-2)
 await walk('s',4.55);await walk('a',35);await walk('d',35);await walk('w',4.55)
 await walk('w',5.28);await walk('a',5.44);await walk('s',5.28)
 assert.equal(pos[3],-1)
 await walk('s',11.55);await walk('a',35);await walk('d',35);await walk('w',11.55)
 await walk('d',5.44)
 for(let k=0;k<4;k++){
  await walk('w',5.28)
  const landing=pos[2]
  await walk('a',5.44)
  const rise=k===0?3.1/19:3.7/22
  assert.ok(Math.abs(pos[2]-landing-rise*(k===0?7:8))<1e-5)
  await walk('s',5.28)
  console.log('arrived',pos)
  assert.equal(pos[3],k)
  assert.equal(pos[4],null)
  assert.ok(Math.abs(pos[2]-1.65-3.7*k)<1e-5)
  if(k===0){
   assert.deepEqual(await p.evaluate(()=>[canWalk(-9.45,38),canWalk(-9.8,42.15),canWalk(-8.5,38)]),[false,false,true])
   assert.deepEqual(await p.evaluate(()=>[canWalk(-6.01,38.53),canWalk(-6.01,40.55),canWalk(-6.28,37.72),canWalk(-4.08,38.53),canWalk(-7.21,39.08)]),[false,false,true,true,true])
   // 162848: service counter, recess between window and pier, brick lane.
   assert.deepEqual(await p.evaluate(()=>[canWalk(-12.23,43.73),canWalk(-12.7,45.49),canWalk(-12,42.34),canWalk(-6.65,43.66)]),[true,false,false,true])
   await walk('a',2.14);await walk('s',7.48);await walk('a',3.81)
   await walk('d',3.81);await walk('s',4.87);await walk('a',11.58)
   await walk('d',11.58);await walk('w',12.35);await walk('d',2.14)
   // Walk from the stair landing to the court past the board and retrace.
   assert.deepEqual(await p.evaluate(()=>[canWalk(2.15,34.8),canWalk(4.7,34.8),canWalk(7.4,34.8),canWalk(9.25,34.8)]),[true,false,false,true])
   await walk('d',15.53);await walk('w',12);await walk('s',12);await walk('a',15.53)
  }
  if(k===1){
   // From the lift to the court parapet, then back past the study area.
   await walk('a',2.22);await walk('w',5.4)
   assert.equal(await p.evaluate(()=>canWalk(-8.5,29.99)),false)
   // 140600 #158–189. Walk around the pier, beside both sinks and
   // back through the same landing without stepping into the notch.
   assert.deepEqual(await p.evaluate(()=>[[-7.87,32.2],[-9.46,32.25],[-9.35,35.08],
    [-10.22,31.61],[-13.5,32.23],[-16.4,32.29],[-16.4,32.84],[-19.1,32.01]]
    .map(([u,v])=>canWalk(u,v))),[false,true,true,false,false,false,true,false])
   await walk('s',2.78);await walk('a',10.85)
   // Second pair in the reverse order, 140600 #200–232. The player
   // can approach each rim but cannot walk through it or the extinguisher.
   assert.deepEqual(await p.evaluate(()=>[[-36.5,32.28],[-36.5,32.64],
    [-38.51,31.99],[-39.68,32.23],[-39.68,32.72],[-37.33,34.08],
    [-37.33,33.73],[-41.83,32.08],[-43.23,31.99],[-45,32.05],[-45,32.61]].map(([u,v])=>canWalk(u,v))),
    [false,true,false,false,true,false,true,true,false,false,true])
   await walk('w',.51);await walk('a',30)
   await walk('d',30);await walk('s',.51)
   await walk('d',10.85);await walk('s',2.62);await walk('d',2.22)
   // Approach the street-facing guardrail, look over the void, return to the lift.
   await walk('d',1.78);await walk('s',3.78)
   assert.deepEqual(await p.evaluate(()=>[canWalk(-4.5,40.03),canWalk(-4.5,42),canWalk(-8.87,39.55)]),[true,false,false])
   // 163307 00:41–45: one chair at the west table. Walk past the
   // near ends of all four benches and turn toward the bridge.
   assert.deepEqual(await p.evaluate(()=>[-9.03,-8.38,-7.90,-7.25,-6.61,-6.08].map(u=>canWalk(u,39.31))),
    [false,false,false,false,false,true])
   assert.deepEqual(await p.evaluate(()=>[-9.03,-8.38,-7.90,-7.25,-6.61].map(u=>canWalk(u,38.08))),
    [false,true,true,true,true])
   assert.ok(await p.evaluate(()=>Array.from({length:101},(_,i)=>canWalk(-8.89+i*.081,37.62)).every(Boolean)))
   await walk('w',3.78);await walk('a',1.78)
  }
  if(k===2){
   // 163307 01:39–02:07. Pass the display, turn at the table and leave
   // along the west corridor. Use actual key movement, including the return.
   const lounge=[['a',7.52],['w',1.15],['a',3.95],['w',1.84],['a',10.65]]
   for(const [key,d] of lounge)await walk(key,d)
   for(const [key,d] of lounge.reverse())await walk(key==='w'?'s':'d',d)
  }
  if(k>=1){
   assert.deepEqual(await p.evaluate(()=>[canWalk(14.55,40.5),canWalk(12,40.5),canWalk(14.55,44.6)]),[k>1,false,false])
   if(k===3)assert.deepEqual(await p.evaluate(()=>[canWalk(13.81,40.27),canWalk(14.55,40.27),canWalk(15.22,40.27)]),[false,true,false])
   if(k===2)assert.deepEqual(await p.evaluate(()=>[canWalk(14.55,43.8),canWalk(14.55,44.26)]),[true,false])
   if(k>1){
    await walk('s',1.695);await walk('d',20.83)
    await walk('s',5)
    if(k===2){
     // Turn east at the white rail and continue behind the office, not north.
     assert.deepEqual(await p.evaluate(()=>[canWalk(16.25,37.94),canWalk(18,42),canWalk(18,44.26),canWalk(18,43.5)]),[false,false,false,true])
     assert.deepEqual(await p.evaluate(()=>[canWalk(20.15,43.1),canWalk(20.15,43.82),canWalk(24.8,43.82),canWalk(27,43.1)]),[true,false,false,true])
     assert.deepEqual(await p.evaluate(()=>[canWalk(32.35,43.82),canWalk(34.52,43.82),canWalk(38.9,43.1),canWalk(39.4,43.1),canWalk(38.9,42.1)]),[false,false,true,false,false])
     await walk('d',24.35);await walk('s',.58)
     await walk('w',.58);await walk('a',24.35)
    }
    await walk('w',5)
    await walk('a',20.83);await walk('w',1.695)
   }
   assert.deepEqual(await p.evaluate(()=>[canWalk(5,32),canWalk(5,37.94),canWalk(-8.5,32),canWalk(13,33)]),[false,true,k!==2,true])
   // The outside steel shelf can be seen but is not a second walking lane.
   assert.deepEqual(await p.evaluate(()=>[canWalk(6,35.2),canWalk(6,37.94),canWalk(6,39.45)]),[false,true,false])
   if(k<3){
    await walk('s',1.695);await walk('d',19.28)
    await walk('a',19.28);await walk('w',1.695)
   }
  }
  if(k<3)await walk('d',5.44)
 }
 // Exit lift lobby at 36.25, walk to the low wall, turn toward the yellow strip,
 // cross to the seating platform, return to the fire cabinet and lift.
 const filmed=[['d',5.44],['s',1.695],['d',14.34],['w',4.3]]
 for(const [key,d] of filmed)await walk(key,d)
 for(const [key,d] of filmed.reverse())await walk(({s:'w',w:'s',a:'d',d:'a'})[key],d)
 assert.deepEqual(await p.evaluate(()=>[canWalk(.21,35.66),canWalk(.21,37.95),canWalk(-4.37,38.72)]),[false,true,false])
 const route=[['s',1.695],['d',19.28],['w',4.645],['d',31.94],['w',3.93],['d',2.18],['w',54.85],['a',2.5],['w',1.1],['a',1.12],['w',1.37],['a',30.62],['w',22.63]]
 for(const [key,d] of route)await walk(key,d)
 console.log('north',pos)
 assert.ok(Math.abs(pos[2]-14.10)<1e-5)
 for(const [key,d] of route.reverse())await walk(({s:'w',w:'s',a:'d',d:'a'})[key],d)
 // Retrace 16:33:07 up to the signed fifth floor and cross the open bridge.
 await walk('d',5.44)
 await walk('w',5.28);await walk('a',5.44);await walk('s',5.28)
 assert.equal(pos[3],4)
 assert.equal(await p.evaluate(()=>canWalk(14.55,40.5)),false)
 assert.ok(Math.abs(pos[2]-16.45)<1e-5)
 // 03:58–04:05. Round the end of the cases and return from the west corridor.
 await walk('w',.91);await walk('a',2.22);await walk('w',2.23);await walk('a',4)
 await walk('d',4);await walk('s',2.23);await walk('d',2.22);await walk('s',.91)
 // 03:55 to 04:15. Reach the display cases and the south rail, then return.
 await walk('s',3.4);await walk('a',.84);await walk('d',2.22)
 await walk('s',1.63)
 assert.deepEqual(await p.evaluate(()=>[canWalk(-4.9,41.28),canWalk(-4.9,43),canWalk(-8,40.31)]),[true,false,false])
 await walk('w',1.63);await walk('a',1.38);await walk('w',3.4)
 await walk('s',1.695);await walk('d',18.61)
 await walk('s',1.98);await walk('w',1.98)
 // Provisional 5F route around the display. No shortcut through the board.
 assert.deepEqual(await p.evaluate(()=>[canWalk(13.7,37.94),canWalk(14.46,37.94),canWalk(15.22,37.94)]),[false,true,false])
 await walk('w',3.52);await walk('d',2.13);await walk('s',5.4)
 await walk('w',5.4);await walk('a',2.13);await walk('s',3.52)
 await walk('d',.67);await walk('a',19.28);await walk('w',1.695)
 for(let k=3;k>=-1;k--){
  await walk('w',5.28);await walk('d',5.44);await walk('s',5.28)
  assert.equal(pos[3],k)
  if(k===2){
   // 100912 frames 514–542: pass the window on the right before
   // turning north. The old turn at x=-8.49 would cross its plinth.
   await walk('a',7.65)
   assert.equal(await p.evaluate(()=>canWalk(-8.49,35.09)),false)
   // Turn beyond the round tables. Go all the way to the projecting rail.
   await walk('a',4.87);await walk('w',4.17)
   assert.deepEqual(await p.evaluate(()=>[canWalk(-11,33.74),canWalk(-13.36,31.78)]),[false,false])
   assert.equal(await p.evaluate(()=>canWalk(-9.8,31.55)),false)
   await walk('s',4.17);await walk('d',12.52)
  }
  if(k> -1)await walk('a',5.44)
 }
 console.log('B1 return',pos,'max rise',maxRise)
 // Follow 162848 01:27–01:46 through the corner, then test both
 // Yongfu Road approaches. The same coordinates must work in reverse.
 for(const [id,level,distance] of [[100,-1,41.1],[105,-2,48]]){
  pos=await p.evaluate(id=>{
   const s=document.querySelector('select')
   s.value=String(id);s.dispatchEvent(new Event('change'))
   tick(window.clock+=20)
   return pose()
  },id)
  if(id===100){
   // Match the straight sections exactly.
   await walk('w',8.1);await walk('d',5.18)
   await walk('s',distance)
  }else await walk('w',distance)
  console.log('entry',id,pos)
  assert.equal(pos[3],level)
  assert.ok(Math.abs(pos[2]-(1.65+3.1*level))<.01)
  await walk(id===100?'w':'s',distance)
  assert.equal(pos[3],0)
 }
 assert.ok(maxRise<.19)
 assert.deepEqual(await p.evaluate(()=>obstacles()),[])
 }finally{await b.close()}
})()
