const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:960,height:600}});p.on('pageerror',console.error)
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(600)
for(let name of ['0','1','2','3','4','5']){await p.selectOption('select',String(+name+4))
await p.waitForTimeout(300);await p.screenshot({path:'references/view'+name+'.jpg'})
}
}finally{await b.close()}})()
