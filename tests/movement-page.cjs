// Movement tests advance hundreds of frames synchronously. Keep all movement,
// collisions, cameras and map updates, but draw only the first frame per camera.
// The mobile suite separately loads and renders the shipped bundle unmodified.
module.exports=async function movementPage(page,probes=''){
 const source=require('node:fs').readFileSync('src/main.js','utf8')
 const contents=source+'\n'+probes+`
 const drawnCameras=new Set(),drawScene=r.render.bind(r)
 r.render=(world,camera)=>{
  if(!drawnCameras.has(camera)){
   drawScene(world,camera)
   drawnCameras.add(camera)
  }
 }
 `
 const js=require('esbuild').buildSync({stdin:{contents,resolveDir:require('node:path').resolve('src')},bundle:true,write:false}).outputFiles[0].text
 await page.route('**/campus.js',route=>route.fulfill({body:js,contentType:'application/javascript'}))
}
