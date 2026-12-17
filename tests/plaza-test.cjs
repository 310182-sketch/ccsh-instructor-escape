// Tests manually advance animation frames, so bypass Playwright's frame-based actionability wait.
const chooseView = (page, value) => page.evaluate(id => {
  const picker = document.querySelector('select')
  picker.value = id
  if (picker.value !== id) throw new Error('Missing view ' + id)
  picker.dispatchEvent(new Event('change', {bubbles:true}))
}, value)
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:380,height:250}})
 const src=fs.readFileSync('src/main.js','utf8')+'\nwindow.sample=()=>[x,z,cam.position.y,free(x,z)];'
 const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:require('node:path').resolve('src')},bundle:true,write:false}).outputFiles[0].text
 await p.route('**/campus.js',r=>r.fulfill({body:js,contentType:'application/javascript'}))
 await p.addInitScript(()=>window.requestAnimationFrame=f=>window.tick=f)
 await p.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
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
