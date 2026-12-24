// Compare the shipped bundles, including the real viewpoint picker and both
// aerial cameras. Chrome only. Store captures outside Git.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const {chromium}=require('playwright-core')
const baseline=process.env.CAMPUS_BASELINE||'fb77252',dir='references/performance/check'
fs.mkdirSync(dir,{recursive:true})
async function run(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const results=[],errors=[]
 try{
  for(const version of [baseline,'current']){
   const p=await browser.newPage({viewport:{width:480,height:270}})
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
   const body=version==='current'?fs.readFileSync('campus.js'):execFileSync('git',['show',baseline+':campus.js'],{maxBuffer:5e6})
   await p.route('**/campus.js',q=>q.fulfill({body,contentType:'application/javascript'}))
   await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.tick=f})
   await p.goto('file://'+path.resolve('index.html'),{timeout:120000})
   const ids=await p.evaluate(()=>Array.from(document.querySelector('select').options).filter(o=>!o.disabled).map(o=>o.value))
   if(ids.length<174)throw Error('Missing viewpoints')
   for(const id of [...ids,'aerial','tilt']){
    const png=await p.evaluate(id=>{
     if(id==='aerial'||id==='tilt')document.querySelector(id==='aerial'?'#mode':'#angle').click()
     else{
      const s=document.querySelector('select')
      s.value=id
      s.dispatchEvent(new Event('change'))
     }
     tick(performance.now())
     return Array.from(document.querySelectorAll('canvas')).find(c=>c.id!=='map').toDataURL().split(',')[1]
    },id)
    const file=dir+'/'+version+'-'+id+'.png'
    fs.writeFileSync(file,Buffer.from(png,'base64'))
    if(version===baseline)continue
    const old=fs.readFileSync(dir+'/'+baseline+'-'+id+'.png','base64')
    if(old===png){results.push({id,error:0,changed:0});continue}
    const diff=await p.evaluate(async pair=>{
     const [a,b]=await Promise.all(pair.map(async data=>{
      const i=new Image();i.src='data:image/png;base64,'+data;await i.decode()
      const c=document.createElement('canvas');c.width=i.width;c.height=i.height
      const ctx=c.getContext('2d');ctx.drawImage(i,0,0)
      return ctx.getImageData(0,0,i.width,i.height).data
     }))
     let total=0,changed=0
     for(let i=0;i<a.length;i+=4){
      const delta=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])
      total+=delta
      if(delta)changed++
     }
     return {error:total*4/(3*a.length),changed}
    },[old,png])
    results.push({id,...diff})
   }
   await p.close()
   console.log(version,ids.length)
  }
 }finally{await browser.close()}
 const report={baseline,checked:results.length,errors,changes:results.filter(r=>r.changed)}
 fs.writeFileSync('docs/performance/visual'+(process.env.CAMPUS_SUFFIX||'')+'.json',JSON.stringify(report,null,2)+'\n')
 console.log(report.checked,report.changes.length,errors.length,Math.max(...results.map(r=>r.error)))
 if(errors.length||results.some(r=>r.error>.01))process.exitCode=1
}
run().catch(e=>{console.error(e);process.exitCode=1})
