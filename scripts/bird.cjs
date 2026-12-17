const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:960,height:600}});p.on('pageerror',console.error)
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(600)
for(let name of ['air','tilt','mobile']){
if(name=='air')await p.keyboard.press('m')
if(name=='tilt')await p.click('#angle');if(name=='mobile'){await p.click('#angle');await p.setViewportSize({width:390,height:730})}
await p.waitForTimeout(300);await p.screenshot({path: 'references/'+name+'.jpg'})
}
}finally{await b.close()}})()
