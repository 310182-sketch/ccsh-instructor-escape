const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1200,height:675}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
require('node:fs').mkdirSync('references/v025',{recursive:true})
await p.addStyleTag({content:'body>*:not(canvas),body:before{display:none!important}'})
for(let n of [44,45,46,48,49,50,51,52,53,54,55,56,57]){
await p.selectOption('select',String(n),{force:true});await p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>res(true)))))
if(errors.length)throw Error(errors.join('\n').slice(0,1500))
await p.screenshot({path:'references/v025/view'+n+'.jpg'});console.log(n)}
}finally{await b.close()}})()
