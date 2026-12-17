const {chromium}=require('playwright-core')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:600}})
 let errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
 const snap=async name=>{
  await p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>res(true)))))
  if(errors.length)throw Error(errors[0])
  await p.screenshot({path:'references/'+name+'.jpg',quality:92})
 }
 await snap('gate')
 await p.keyboard.down('w')
 console.log('12 RAF intervals (ms)',await p.evaluate(async()=>{const ts=[];for(let i=0;i<13;i++)ts.push(await new Promise(requestAnimationFrame));return ts.slice(1).map((t,i)=>Math.round(t-ts[i]))}))
 await p.keyboard.up('w')
 const count=await p.locator('option').count()
 for(let n=0;n<count-1;n++){
  await p.selectOption('select',String(n))
  await snap(n>=4&&n<=9?'view'+(n-4):'court'+n)
 }
 await p.keyboard.press('m');await snap('air')
 await p.click('#angle');await snap('tilt')
 await p.click('#angle');await p.setViewportSize({width:390,height:730});await snap('mobile')
 console.log(count-1,'views, bird modes and narrow viewport OK')
}finally{await b.close()}})()
