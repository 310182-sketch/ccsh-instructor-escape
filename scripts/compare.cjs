const {chromium}=require('playwright-core')
;(async()=>{const b=await chromium.launch({channel:'chrome'});try{const p=await b.newPage({viewport:{width:1030,height:1000}})
for(const key of process.argv.slice(2)){await p.goto('file://'+process.cwd()+'/references/audit/index.html#'+key);await p.reload();await p.locator('#model').evaluate(m=>m.decode());await p.screenshot({path:'references/audit/'+key+'-overlay.jpg',clip:{x:0,y:0,width:1030,height:915}})}
}finally{await b.close()}})()
