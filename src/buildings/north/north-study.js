import {DoubleSide,PlaneGeometry,Mesh,MeshStandardMaterial,Shape,ShapeGeometry,CanvasTexture,SRGBColorSpace} from 'three'

// 100912 frames 0–41. The threshold's plan position is provisional.
// Face south. The study bay is on the right, before the irregular shelving.
export const studyCut=[5.13,11.75,12.4,15.24,-34.3,-27.68]
const shelfStart=-32.84
export const passageEnd=shelfStart-.28
// 100416 shows the threshold at the lobby, without a second door frame here.
export function studyFree(x,z){
 // Opening between threshold and the near shelf jamb.
 if(z>-33.9&&z<passageEnd&&x>7.18&&x<12.22)return true
 return x>7.18&&x<10.44&&z>=passageEnd&&z<-31.11
}
export function studyBay(box,y,scene){
 // Keep the lobby threshold fixed and fit the study furniture into the shorter bay.
 const scale=4.9/6.62
 const fit=z=>-34.3+(z+34.3)*scale
 const b=(x,h,z,w,t,d,c,g)=>z< -34.3?box(x,h+y,z,w,t,d,c,g):box(x,h+y,fit(z),w,t,d*scale,c,g)
 const wood=0x815c3e,white=0xeae5d8,tile=0xd1caaf,steel=0xa5aaa8,dark=0x393c3e
 b(9.27,-.11,-30.99,4.94,.22,6.62,0xbdb7a4)
 b(9.27,2.87,-30.99,4.94,.15,6.62,white)
 b(12.88,.004,-30.875,2.28,.008,6.39,0xbdb7a4)
 // Seal the mismatch between the roof cut and the gallery soffit.
 b(14.01,2.46,-31.01,.12,.72,6.72,white)
 b(11.76,2.46,-35.47,.14,.72,2.65,white)
 b(14.01,2.46,-35.47,.14,.72,2.65,white)
 b(12.88,2.53,-27.69,2.3,.54,.18,tile)
 b(13.97,1.36,-27.82,.16,2.72,.26,tile)
 // Window facing the court, with a sill, transoms, and a low table.
 b(9.21,.36,-27.77,4.82,.72,.16,tile)
 b(9.21,.74,-27.8,4.82,.05,.27,white)
 // Exterior framing and glass are shared with studyGallery.
 b(8.95,.76,-28.55,3.36,.075,.76,wood)
 for(const x of [7.46,10.44])b(x,.36,-28.55,.065,.72,.59,dark)
 for(const x of [7.88,8.95,10.02]){
  b(x,.45,-29.28,.47,.06,.43,0xcda34b)
  b(x,.72,-29.49,.47,.45,.055,0xcda34b)
  for(const s of [-1,1])for(const t of [-1,1])b(x+s*.18,.22,-29.28+t*.17,.032,.44,.032,dark)
 }
 b(9.15,2.74,-31.15,1.36,.08,.21,0xfff7dc)
 // 100416 08:19–25, 100912 00:00–00:01. The timber bench
 // follows the inner face and terminates flush with the tall end panel.
 const benchEnd=-30.12,benchMid=(shelfStart+benchEnd)/2,benchLength=benchEnd-shelfStart
 b(10.99,.216,benchMid,.79,.432,benchLength,0x815537)
 b(10.99,.458,benchMid,.824,.052,benchLength,0xb68556)
 for(const u of [10.69,10.89,11.09,11.29])b(u,.485,benchMid,.007,.003,benchLength-.02,0x71492d)
 const axis=11.66,depth=.548,face=axis+depth/2
 const start=-32.22,stop=-28.36,L=stop-start
 const brown=0x714932,edge=0xe1d8c5
 for(const [a,d] of [[shelfStart,start],[stop,-27.74]]){
  const z=(a+d)/2
  b(axis,1.38,z,depth,2.76,d-a,dark)
  b(face+.009,1.38,z,.018,2.674,d-a-.066,0xbbbeb8)
  b(axis,1.38,a+.019,depth+.026,2.752,.038,dark)
  b(axis,1.38,d-.019,depth+.026,2.752,.038,dark)
 }
 for(const h of [.044,2.716])b(axis,h,(start+stop)/2,depth,.088,L,brown)
 // Coordinates run from the outside door towards the study. Each path
 // draws a full-depth board and a narrow light strip on its exposed edge.
 function board(...nodes){
  for(let i=1;i<nodes.length;i++){
   const [a,h]=nodes[i-1],[d,k]=nodes[i],len=Math.hypot((d-a)*scale,k-h)
   const z=fit(stop-(a+d)/2),H=(h+k)/2
   for(const [x,w,t,c] of [[axis,depth,.026,brown],[face+.006,.012,.026,edge]]){
    const [m]=box(x,y+H,z,w,t,len,c)
    m.makeRotationX(Math.atan2(k-h,(d-a)*scale)).scale({x:w,y:t,z:len}).setPosition(x,y+H,z)
   }
  }
 }
 board([0,.46],[.92,.83],[1.33,.39],[2.54,.84],[L,1.36])
 board([0,1.01],[.95,2.67])
 board([0,2.31],[.62,1.4],[1.12,.07])
 board([.29,.07],[.62,1.4],[.46,2.67])
 board([1.11,2.67],[.93,1.55],[1.33,.39])
 board([.93,1.55],[2.04,2.67])
 board([1.02,2.14],[1.94,1.26],[2.88,.07])
 board([1.48,.07],[1.94,1.26],[2.54,2.67])
 board([1.94,1.26],[3.15,2.67])
 board([2.54,.84],[2.31,.07])
 board([2.54,.84],[3.39,2.67])
 board([2.54,2.67],[3.27,1.12],[L,.55])
 board([3.27,1.12],[3.14,.07])
 board([3.14,.07],[L,.79])
 board([3.19,2.24],[L,1.63])
 // Only selected triangular compartments have coloured backs.
 const ochre=new MeshStandardMaterial({color:0xc5a238,side:DoubleSide,roughness:.84})
 for(const triangle of [[[.29,.07],[.62,1.4],[1.12,.07]],[[2.31,.07],[2.54,.84],[2.88,.07]],[[2.54,2.67],[3.39,2.67],[3.27,1.12]]]){
  const shape=new Shape()
  triangle.forEach(([u,h],i)=>i?shape.lineTo(u,h):shape.moveTo(u,h))
  shape.closePath()
  const back=new Mesh(new ShapeGeometry(shape),ochre)
  back.rotation.y=Math.PI/2
  back.scale.x=scale
  back.position.set(axis-depth/2+.022,y,fit(stop))
  back.castShadow=back.receiveShadow=true
  scene.add(back)
 }
 // The pale framed notice faces the shelf, above a dark skirting.
 const sheet=document.createElement('canvas')
 sheet.width=256;sheet.height=384
 const ctx=sheet.getContext('2d')
 ctx.fillStyle='#ebe5d5';ctx.fillRect(0,0,256,384)
 ctx.fillStyle='#514859';ctx.fillRect(13,17,230,245)
 ctx.fillStyle='#a36858';ctx.fillRect(24,32,137,209)
 ctx.fillStyle='#dfc6a7';ctx.fillRect(66,64,45,177)
 for(let i=0;i<7;i++){
  ctx.fillStyle='#736457';ctx.fillRect(22,280+10*i,198-i%3*25,3)
 }
 const print=new CanvasTexture(sheet)
 print.colorSpace=SRGBColorSpace
 const poster=new Mesh(new PlaneGeometry(.55,.825),new MeshStandardMaterial({map:print}))
 poster.rotation.y=-Math.PI/2
 poster.position.set(13.933,y+1.45,fit(-29.38))
 scene.add(poster)
 b(13.941,1.45,-29.38,.008,.866,.59,0xb6b5aa)
 b(13.936,.82,-28.79,.018,.098,.078,dark)
}
