// Run from project root. Baseline pixels stay local.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core')
const stage=Number(process.argv[2]),mobile=process.argv.includes('--mobile')
if(!Number.isInteger(stage)||stage<1)throw Error('npm run bench -- <stage> [--mobile]')
const profile=mobile?'mobile':'desktop'
const dir='references/performance/'+profile
fs.mkdirSync(dir,{recursive:true})
async function measure(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:mobile?{width:390,height:740}:{width:960,height:540},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1})
  page.on('crash',()=>browser.close())
  page.on('pageerror',e=>console.error(e.message))
  await page.setContent(fs.readFileSync('index.html','utf8').replace('<script src="campus.js"></script>',''))
  const src=fs.readFileSync('src/main.js','utf8').trimEnd().replace(/requestAnimationFrame\(frame\)$/,'')+`
  window.bench=()=>{
   const gl=r.getContext(),px=new Uint8Array(4),rows=[]
   const flush=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
   flush()
   const load=Math.round(performance.now()-window.begin)
   const counts=[...batches.values()].map(items=>items.length)
   let duplicates=0
   for(const items of batches.values()){
    const seen=new Set()
    for(const [m,c] of items)seen.add([...m.elements,c.r,c.g,c.b].join(','))
    duplicates+=items.length-seen.size
   }
   for(const [name,u,h,v,a,d] of [['gate',gate,1.65,77,0,-.02],['turn',46.84,14.1,-23.93,-3.04,-.21],['study',12.86,14.1,-29,Math.PI,-.12],['court',0,1.65,10,0,0]]){
    cam.position.set(u,h,v)
    const ms=[]
    for(let i=-1;i<5;i++){
     cam.rotation.set(d,a+.01*(i-4),0,'YXZ')
     const t=performance.now()
     if(typeof drawCampus==='function')drawCampus(cam)
     else r.render(scene,cam)
     flush()
     if(i>=0)ms.push(+(performance.now()-t).toFixed(2))
    }
    const {calls,triangles}=r.info.render
    rows.push({name,calls,triangles,ms,png:r.domElement.toDataURL().split(',')[1]})
   }
   deck=3;active=null;x=47.12;z=-21
   const start=performance.now()
   for(let i=0;i<5000;i++)move(x,-21+.04*(i%100<50?i%100:99-i%100))
   return {load,walkMs:+(performance.now()-start).toFixed(2),instances:counts.reduce((a,b)=>a+b,0),duplicates,geometries:r.info.memory.geometries,textures:r.info.memory.textures,heapMB:Math.round(performance.memory.usedJSHeapSize/1048576),gpu:gl.getExtension('WEBGL_debug_renderer_info')?gl.getParameter(37446):'unknown',rows}
  }`
  const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:path.resolve('src')},bundle:true,write:false}).outputFiles[0].text
  await page.evaluate(()=>window.begin=performance.now())
  await page.addScriptTag({content:js})
  const data=await page.evaluate(()=>window.bench())
  for(const row of data.rows){
   const file=n=>dir+'/'+n+'-'+row.name+'.png'
   fs.writeFileSync(file(stage),Buffer.from(row.png,'base64'))
   if(stage!==1&&fs.existsSync(file(1))){
    row.meanPixelError=await page.evaluate(async pair=>{
     const [a,b]=await Promise.all(pair.map(async x=>{
      const i=new Image();i.src='data:image/png;base64,'+x;await i.decode()
      const c=document.createElement('canvas');c.width=i.width;c.height=i.height
      const ctx=c.getContext('2d');ctx.drawImage(i,0,0);return ctx.getImageData(0,0,i.width,i.height).data
     }))
     if(a.length!==b.length)throw Error('resolution mismatch')
     let sum=0;for(let i=0;i<a.length;i++)sum+=Math.abs(a[i]-b[i])
     return +(sum*4/(3*a.length)).toFixed(5)
    },[row.png,fs.readFileSync(file(1),'base64')])
   }
   delete row.png
  }
  const record={stage,profile,chrome:browser.version(),...data}
  fs.writeFileSync('docs/performance/'+stage+'-'+profile+'.json',JSON.stringify(record,null,2)+'\n')
  console.log(JSON.stringify(record))
 }finally{await browser.close()}
}
measure().catch(e=>{console.error(e);process.exitCode=1})
