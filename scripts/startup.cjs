const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('child_process')
async function run(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const results=[]
 try{
  for(let pass=0;pass<4;pass++){
   const versions=['bc34d2a','current']
   if(pass%2)versions.reverse()
   for(const version of versions){
    const p=await browser.newPage({viewport:{width:960,height:540}})
    const body=version==='current'?fs.readFileSync('campus.js'):execFileSync('git',['show',version+':campus.js'],{maxBuffer:5e6})
    await p.route('**/campus.js',q=>q.fulfill({body,contentType:'application/javascript'}))
    await p.addInitScript(()=>{
     const raf=window.requestAnimationFrame.bind(window)
     window.requestAnimationFrame=f=>raf(t=>{
      f(t)
      if(window.firstFrameMs)return
      const gl=document.querySelector('canvas:not(#map)').getContext('webgl2')
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
      window.firstFrameMs=Math.round(performance.now())
     })
    })
    await p.goto('file://'+path.resolve('index.html'),{timeout:120000})
    await p.waitForFunction(()=>window.firstFrameMs>0,{},{polling:100})
    const firstFrameMs=await p.evaluate(()=>window.firstFrameMs)
    results.push({pass,version,firstFrameMs})
    console.log(results.at(-1))
    await p.close()
   }
  }
 }finally{await browser.close()}
 fs.writeFileSync('docs/performance/startup-11.json',JSON.stringify(results,null,2)+'\n')
}
run().catch(e=>{console.error(e);process.exitCode=1})
