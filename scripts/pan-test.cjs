const {chromium}=require('playwright-core')
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process')
async function run(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const results=[]
 try{
  for(const mobile of [false,true])for(const version of [process.env.CAMPUS_BASELINE||'fb77252','current']){
   const viewport=mobile?{width:390,height:740}:{width:960,height:540}
   const p=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1})
   const body=version==='current'?fs.readFileSync('campus.js'):execFileSync('git',['show',version+':campus.js'],{maxBuffer:5e6})
   await p.route('**/campus.js',q=>q.fulfill({body,contentType:'application/javascript'}))
   await p.addInitScript(()=>window.addEventListener('pointerdown',e=>window.pointer=e.pointerId,true))
   await p.goto('file://'+path.resolve('index.html'),{timeout:120000})
   // The app registers its first RAF before navigation completes.
   const firstFrameMs=await p.evaluate(async()=>{
    await new Promise(requestAnimationFrame)
    const gl=document.querySelector('canvas:not(#map)').getContext('webgl2')
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    return Math.round(performance.now())
   })
   await p.mouse.move(viewport.width/2,viewport.height/2)
   await p.mouse.down()
   const measurement=await p.evaluate(async()=>{
    const canvas=document.querySelector('canvas:not(#map)')
    if(!canvas.hasPointerCapture(window.pointer))throw Error('Pointer did not reach the canvas')
    const times=[]
    for(let i=0;i<201;i++){
     const time=await new Promise(requestAnimationFrame)
     if(i>=20)times.push(time)
     canvas.dispatchEvent(new PointerEvent('pointermove',{pointerId:window.pointer,clientX:innerWidth/2+Math.sin(i*.08)*120,clientY:innerHeight/2,buttons:1}))
    }
    const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
    return {frames:intervals.length,over20ms:intervals.filter(dt=>dt>20).length,fps:+(180000/(times[180]-times[0])).toFixed(2),p95ms:+intervals[170].toFixed(2)}
   })
   await p.mouse.up()
   results.push({version,mobile,firstFrameMs,...measurement})
   console.log(results.at(-1))
   await p.close()
  }
 }finally{await browser.close()}
 fs.writeFileSync('docs/performance/pan'+(process.env.CAMPUS_SUFFIX||'')+'.json',JSON.stringify(results,null,2)+'\n')
}
run().catch(e=>{console.error(e);process.exitCode=1})
