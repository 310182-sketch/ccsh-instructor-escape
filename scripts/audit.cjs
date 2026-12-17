const {chromium}=require('playwright-core'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1350,height:990}})
const src=fs.readFileSync(process.argv[2]||'src/main.js','utf8').replace('const unit=Math.max(178/innerWidth,150/Math.max(1,innerHeight-94))','const unit=scale/3').replace('tilted?83:4','Z(217)')
const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:require('node:path').resolve('src')},bundle:true,write:false}).outputFiles[0].text
await p.route('**/campus.js',r=>r.fulfill({body:js,contentType:'application/javascript'}))
await p.goto('file://'+process.cwd()+'/index.html')
await p.addStyleTag({content:'body>*:not(canvas),body:before{display:none!important}'})
await p.keyboard.press('m');await p.waitForTimeout(950)
await p.screenshot({path:'references/audit/'+(process.argv[3]||'after')+'.png'})
}finally{await b.close()}})()
