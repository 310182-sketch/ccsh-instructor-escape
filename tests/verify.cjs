// Tests manually advance animation frames, so bypass Playwright's frame-based actionability wait.
const chooseView = (page, value) => page.evaluate(id => {
  const picker = document.querySelector('select')
  picker.value = id
  if (picker.value !== id) throw new Error('Missing view ' + id)
  picker.dispatchEvent(new Event('change', {bubbles:true}))
}, value)
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:480,height:300}})
await require('./movement-page.cjs')(p)
await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.tick=f;const tr=CanvasRenderingContext2D.prototype.translate;CanvasRenderingContext2D.prototype.translate=function(x,z){window.pos=[x,z];tr.call(this,x,z)}})
await p.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
await p.keyboard.down('Shift');await p.keyboard.down('w')
// Turn around the low wall onto the stair flight.
await p.evaluate(()=>{window.t=performance.now();tick(t);for(let i=0;i<59;i++)tick(t+=76)})
await p.keyboard.up('w');await p.keyboard.down('d')
await p.evaluate(()=>{for(let i=0;i<10;i++)tick(t+=76)})
await p.keyboard.up('d');await p.keyboard.down('w')
const samples=await p.evaluate(()=>{ const out=[];for(let i=60;i<=72;i++){tick(t+=76);}out.push(pos);return out})
// Return to the original centre line once clear of the steps.
await p.keyboard.up('w');await p.keyboard.down('a')
await p.evaluate(()=>{for(let i=0;i<10;i++)tick(t+=76)})
await p.keyboard.up('a');await p.keyboard.down('w')
samples.push(...await p.evaluate(()=>{const out=[];for(let i=73;i<=170;i++){tick(t+=76);if(i===160||i===170)out.push(pos)}return out}))
const assert=require('node:assert/strict')
assert.ok(samples[0][1]<26&&samples[0][1]>20)
assert.ok(samples[1][1]>-28.5&&samples[1][1]<-27)
assert.deepEqual(samples[1],samples[2])
await chooseView(p,"27")
// The bench at (-6.5,-20.24) now intersects the old straight approach.
// Prove it stops the player, then pass its east end and rejoin the same line.
const advance=n=>p.evaluate(n=>{for(let i=0;i<n;i++)tick(t+=76);return [...pos]},n)
const bench=await advance(40)
console.log('bench',bench)
assert.ok(Math.abs(bench[0]+5.95)<.01&&bench[1]>-19.85&&bench[1]<-19.45)
assert.deepEqual(await advance(3),bench)
await p.keyboard.up('w')
for(const [key,n,x,z] of [['d',2,-4.45,-19.65],['w',3,-4.45,-21.9],['a',2,-5.95,-21.9]]){
 await p.keyboard.down(key)
 const point=await advance(n)
 assert.ok(Math.hypot(point[0]-x,point[1]-z)<.02,`bench bypass ${key} ${point}`)
 await p.keyboard.up(key)
}
await p.keyboard.down('w')
const stop=await advance(40)
console.log('west bay',stop)
assert.ok(Math.abs(stop[0]+5.95)<.01&&stop[1]>-28.5&&stop[1]<-28)
assert.deepEqual(await advance(40),stop)
await p.keyboard.up('w')
await p.keyboard.press('m')
assert.equal(await p.locator('#mode').innerText(),'回到步行')
await p.keyboard.press('m')
assert.equal(await p.locator('#mode').innerText(),'鳥瞰')
console.log(samples)
}finally{await b.close()}})()
