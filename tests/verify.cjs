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
await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.tick=f;const tr=CanvasRenderingContext2D.prototype.translate;CanvasRenderingContext2D.prototype.translate=function(x,z){window.pos=[x,z];tr.call(this,x,z)}})
await p.goto('file://'+process.cwd()+'/index.html')
await p.keyboard.down('Shift');await p.keyboard.down('w')
const samples=await p.evaluate(()=>{let t=performance.now();tick(t); const out=[];for(let i=1;i<=170;i++){tick(t+=76);if([72,160,170].includes(i))out.push(pos)}return out})
const assert=require('node:assert/strict')
assert.ok(samples[0][1]<26&&samples[0][1]>20)
assert.ok(samples[1][1]>-28.5&&samples[1][1]<-27)
assert.deepEqual(samples[1],samples[2])
await chooseView(p,"27")
const stop=await p.evaluate(()=>{let t=performance.now()+20000;for(let i=0;i<40;i++)tick(t+=76);return pos[1]})
console.log("west stair",stop);assert.ok(stop>-26.5&&stop<-25)
await p.keyboard.up('w')
await p.keyboard.press('m')
assert.equal(await p.locator('#mode').innerText(),'回到步行')
await p.keyboard.press('m')
assert.equal(await p.locator('#mode').innerText(),'鳥瞰')
console.log(samples)
}finally{await b.close()}})()
