const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 require('node:fs').mkdirSync('references/mobile',{recursive:true})
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 p.on('console',m=>{
  if(m.text().startsWith('touch-check'))console.log(m.text())
  // GPU program failures can leave a blank material without throwing a page error.
  if(m.type()==='error'&&/shader|WebGLProgram|feedback loop/i.test(m.text()))errors.push(m.text())
 })
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,translate=proto.translate,rotate=proto.rotate
  proto.translate=function(x,y){if(this.canvas.id==='map')window.pos=[x,y];return translate.call(this,x,y)}
  proto.rotate=function(a){if(this.canvas.id==='map')window.heading=a;return rotate.call(this,a)}
 })
 await p.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
 await p.click('#game-browse')
 const c=await p.context().newCDPSession(p)
 const touch=(type,...pts)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pts.map(([x,y],id)=>({x,y,id:id+1}))})
 const wait=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
 const shot=async name=>{await wait();await p.screenshot({path:'references/mobile/'+name+'.jpg',quality:85})}
 const tags=()=>p.evaluate(()=>[...document.querySelectorAll('.tag')].map(t=>[parseFloat(t.style.left),parseFloat(t.style.top)]))
 const state=()=>p.evaluate(()=>[...window.pos,window.heading])
 await shot('walk')
 const start=await state(),box=await p.locator('#pad').boundingBox()
 const joy=[box.x+box.width/2,box.y+10]
 await touch('Start',joy)
 await touch('Start',joy,[260,440])
 await touch('Move',joy,[320,430])
 await wait()
 await touch('End')
 await wait()
 const end=await state()
 assert.notEqual(start[1],end[1]);assert.notEqual(start[2],end[2])
 await wait();assert.deepEqual(await state(),end)
 const pinch=async()=>{
  await touch('Start',[145,410],[245,410])
  await touch('Move',[80,410],[310,410])
  await touch('End');await wait()
 }
 await pinch();assert.ok(await p.locator('#resetView').isVisible())
 await p.tap('#resetView');await p.waitForSelector('#resetView',{state:'hidden'});await p.tap('#mode');await p.waitForSelector('.air .tag');await wait()
 assert.equal(await p.locator('#pad').isVisible(),false)
 const initial=await tags()
 await pinch()
 const zoomed=await tags()
 assert.ok(Math.abs((zoomed[1][0]-zoomed[0][0])/(initial[1][0]-initial[0][0])-2.3)<.01)
 await touch('Start',[180,310]);await touch('Move',[220,375]);await touch('End');await wait()
 const pan=await tags()
 assert.ok(Math.abs((pan[0][0]-zoomed[0][0])*3.9-40)<1)
 assert.ok(Math.abs((pan[0][1]-zoomed[0][1])*8.44-65)<1)
 await shot('air')
 await p.evaluate(()=>{
  for(const type of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(type,e=>console.log('touch-check',type,e.target.id,e.clientX,e.clientY),true)
 })
 const resetBox=await p.locator('#resetView').boundingBox()
 await touch('Start',[resetBox.x+resetBox.width/2,resetBox.y+resetBox.height/2])
 await touch('End')
 // On software WebGL, two animation callbacks can run before the tap is
 // dispatched. Wait for the actual projected labels, not an arbitrary delay.
 await p.waitForFunction(expected=>[...document.querySelectorAll('.tag')].every((t,i)=>
  parseFloat(t.style.left)===expected[i][0]&&parseFloat(t.style.top)===expected[i][1]),initial).catch(async err=>{
  console.log('Reset mismatch',resetBox,initial,await tags(),await p.evaluate(()=>[innerWidth,innerHeight,visualViewport.scale]))
  throw err
 })
 assert.deepEqual(await tags(),initial)
 await p.tap('#angle');await p.waitForFunction(()=>document.querySelector('#angle').textContent==='切換正俯視');await pinch();await shot('tilt')
 await p.tap('#mode');await p.waitForSelector('#pad')
 await touch('Start',joy);await wait();await touch('Cancel');await wait()
 const stopped=await state();await wait();assert.deepEqual(await state(),stopped)
 await p.setViewportSize({width:844,height:390});await shot('landscape')
 for(const width of [320,360,430]){
  await p.setViewportSize({width,height:740});await wait()
  assert.equal(await p.locator('footer button:visible').count(),1)
  await p.tap('#more');await p.waitForSelector('.expanded select')
  assert.equal(await p.locator('footer button:visible').count(),5)
  assert.ok(await p.locator('select').isVisible())
  for(const button of await p.locator('footer button').all()){
   const rect=await button.boundingBox()
   assert.ok(rect.x>=0&&rect.x+rect.width<=width,JSON.stringify([width,rect,await p.evaluate(()=>[innerWidth,visualViewport.width,document.body.scrollWidth])]))
  }
  await p.tap("#more");await p.waitForSelector("select",{state:"hidden"})
 }
 assert.deepEqual(errors,[])
 console.log('Mobile multitouch, walking, pan, zoom, reset and layout passed')
 }finally{await browser.close()}
})()
