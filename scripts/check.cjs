const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:960,height:600}});p.on('pageerror',console.error)
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(600)
for(let name of ['gate','air','field']){
if(name=='air')await p.keyboard.press('m')
if(name=='field')await p.getByText('操場',{exact:true}).click()
await p.waitForTimeout(300);await p.screenshot({path:'/tmp/'+name+'.jpg'})
}
}finally{await b.close()}})()
