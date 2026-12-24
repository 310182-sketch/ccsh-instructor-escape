// Tests manually advance animation frames, so bypass Playwright's frame-based actionability wait.
const chooseView = (page, value) => page.evaluate(id => {
  const picker = document.querySelector('select')
  picker.value = id
  if (picker.value !== id) throw new Error('Missing view ' + id)
  picker.dispatchEvent(new Event('change', {bubbles:true}))
}, value)
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:380,height:250}})
 await require('./movement-page.cjs')(p,'window.sample=()=>[x,z,cam.position.y,free(x,z)];window.allowed=free;')
 await p.addInitScript(()=>window.requestAnimationFrame=f=>window.tick=f)
 await p.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
 await chooseView(p,'11')
 for(const [key,sign] of [['w',-1],['s',1]]){
  await p.keyboard.down(key)
  const samples=await p.evaluate(()=>{
   window.hallClock??=performance.now()+500
   tick(window.hallClock+=40)
   return Array.from({length:94},()=>{tick(window.hallClock+=40);return sample()})
  })
  await p.keyboard.up(key)
  const heights=samples.map(q=>q[2])
  console.log('hall',key,[...new Set(heights.map(v=>v.toFixed(2)))],samples.at(-1))
  assert.ok(samples.every(q=>q[3]))
  assert.ok(samples.every(q=>q[1]<31.46||Math.abs(q[2]-1.65)<1e-5))
  assert.ok(sign*(heights.at(-1)-heights[0])>.8)
  for(let i=1;i<heights.length;i++){
   const dh=sign*(heights[i]-heights[i-1])
   assert.ok(dh>=-1e-6&&dh<.16)
  }
 }
 for(const [id,height] of [[45,9.05],[46,12.75]]){
  await chooseView(p,String(id))
  await p.keyboard.down('w')
  const [before,after,crossRail]=await p.evaluate(()=>{
   const t=performance.now()+500
   tick(t)
   const start=sample()
   for(let i=1;i<=8;i++)tick(t+i*76)
   return [start,sample(),allowed(start[0],29.9)]
  })
  await p.keyboard.up('w')
  assert.ok(after[0]>before[0]&&after[3]&&!crossRail)
  assert.equal(after[2],height)
 }
 for(const id of [47,48,49,50,51,52,53,54,55,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80]){
  await chooseView(p,String(id))
  const valid=await p.evaluate(()=>{tick(performance.now());return sample()[3]})
  assert.ok(valid,'invalid spawn '+id)
 }
 await chooseView(p,'48')
 await p.keyboard.down('w')
 await p.keyboard.down('Shift')
 const traverse=await p.evaluate(()=>{
  const t=performance.now()+500
  const path=[]
  for(let i=0;i<40;i++){tick(t+i*76);path.push(sample())}
  return path
 })
 await p.keyboard.up('Shift')
 await p.keyboard.up('w')
 assert.ok(traverse.every(q=>q[3]&&q[2]===12.75))
 // The straight view now ends at the glass return. Reach the west corridor
 // by passing the end of the cabinet, toward the court, then heading west.
 assert.ok(traverse[0][0]>9&&traverse.at(-1)[0]<-6&&traverse.at(-1)[0]>-7.1)
 for(const [key,metres] of [['d',2.51],['w',2.1]]){
  await p.keyboard.down(key)
  const end=await p.evaluate(distance=>{
   let t=performance.now()+20000
   window.corridorTime??=t
   for(let j=0;j<25;j++)tick(window.corridorTime+=distance/25/4.8*1000)
   return sample()
  },metres)
  await p.keyboard.up(key)
  console.log('west turn',end)
  assert.ok(end[3]&&end[2]===12.75)
  if(key==='w')assert.ok(end[0]<-8)
 }
 for(const id of [40,41,42,43]){
  await chooseView(p,String(id))
  const [pose,canCross,canExit]=await p.evaluate(()=>{
   tick(performance.now())
   return [sample(),allowed(0,0),allowed(sample()[0],13)]
  })
  assert.ok(pose[3])
  if(id>=42){
   assert.ok(Math.abs(pose[2]-(id===42?-1.45:-4.55))<1e-6)
   assert.ok(!canCross&&!canExit)
   await p.keyboard.down('w')
   const moved=await p.evaluate(()=>{tick(performance.now()+100);return sample()})
   assert.ok(moved[1]<pose[1]&&moved[3])
   await p.keyboard.up('w')
  }
 }
 await chooseView(p,'44')
 await p.keyboard.down('w')
 const climb=await p.evaluate(()=>{
  let t=performance.now()+500
  for(let i=0;i<18;i++)tick(t+=76)
  return sample()
 })
 await p.keyboard.up('w')
 // B1 first landing follows six of the nineteen estimated risers.
 assert.ok(Math.abs(climb[2]-(-3.1+6*3.1/19+1.65))<1e-6)
 assert.ok(climb[3])
 const back=await p.evaluate(()=>{
  document.querySelector('footer button:not(#mode)').click()
  tick(performance.now())
  return sample()
 })
 assert.equal(back[1],77)
 assert.ok(back[3])
 for(let i=32;i<37;i++){
  await chooseView(p,String(i))
  const pose=await p.evaluate(()=>{tick(performance.now());return sample()})
  console.log(i,pose);assert.ok(pose[3])
 }
 await chooseView(p,'32')
 await p.keyboard.down('w')
 const path=await p.evaluate(()=>{let t=performance.now();tick(t);return Array.from({length:62},()=>{tick(t+=46);return sample()})})
 const heights=Array.from(new Set(path.map(q=>q[2].toFixed(3))))
 console.log(heights,path.at(-1));assert.ok(heights.length>=10);assert.ok(path.at(-1)[2]>2.74);assert.deepEqual(path.at(-1),path.at(-3))
 await p.keyboard.up('w');await p.keyboard.down('s')
 const end=await p.evaluate(()=>{let t=performance.now()+4000;for(let i=0;i<40;i++)tick(t+=46);return sample()})
 assert.ok(end[2]<1.7)
 }finally{await b.close()}
})()
