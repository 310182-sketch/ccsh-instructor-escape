import {CanvasTexture,Mesh,MeshStandardMaterial,PlaneGeometry,SRGBColorSpace} from 'three'

// 100912 frame 514. Keep the illustrated panels schematic where dates and
// individual captions cannot be read. Facing south reverses the world X axis.
export function timeline(scene,base,front){
 const paper=document.createElement('canvas')
 paper.width=1024;paper.height=350
 const ctx=paper.getContext('2d')
 ctx.fillStyle='#eae7dc';ctx.fillRect(0,0,1024,350)
 ctx.fillStyle='#643862';ctx.fillRect(0,0,1024,92)
 ctx.fillStyle='#fcf7ed';ctx.font='bold 30px sans-serif'
 ctx.fillText('國立臺南家齊高級中等學校校史大事記',185,46)
 ctx.font='bold 19px sans-serif'
 for(const [i,year] of [1924,1927,1931,1933,1934].entries())ctx.fillText(String(year),15+i*68,84)
 for(let j=5;j<15;j++)ctx.fillRect(18+j*68,74,42,4)
 ctx.fillStyle='#76547e';ctx.font='bold 38px sans-serif'
 ctx.fillText('TIMELINE',19,315)
 for(let j=0;j<9;j++){
  const x=213+j*89,h=54+(j%3)*15
  ctx.fillStyle=j%3?'#716f66':'#999486'
  ctx.fillRect(x,111,71,h)
  ctx.fillStyle='#766e66'
  for(let i=0;i<5+j%4;i++)ctx.fillRect(x,125+h+i*10,i===4?39:68,3)
 }
 const texture=new CanvasTexture(paper)
 texture.colorSpace=SRGBColorSpace
 const board=new Mesh(new PlaneGeometry(3.33,1.14),new MeshStandardMaterial({map:texture}))
 board.rotation.y=Math.PI
 board.position.set(-1.61,base+1.64,front-.119)
 scene.add(board)
}
