// Keep the bridge opening specific to the second floor.
import {CylinderGeometry,SphereGeometry,Mesh,MeshPhongMaterial,PlaneGeometry} from 'three'
import {linkNorth,linkSouth} from '../../routes/east-link.js'
import {renaiWall,renaiPier} from '../../materials/finishes.js'
import {northLimit} from '../../routes/north-link.js'
export function secondRenai(box,y,scene){
 const tile=0xe3dfd2,base=0x343333,frame=0xbdb299,steel=0xbfc2bc
 const b=(x,h,z,w,t,d,c)=>box(x,y+h,z,w,t,d,c)
 const len=30.04-northLimit,mid=30.04-len/2
 b(47.1,2.97,mid,2.14,.14,len,tile)

 b(48.11,1.46,mid,.14,2.92,len,renaiWall)
 b(47.995,.064,mid,.12,.128,len,base)
 const span=len/15
 for(let i=0;i<15;i++){
  const p=30.04-i*span,z=p-span/2
  const door=i===0||i%2===1
  const w=span-(door?1.39:.52),center=z+(door?.47:0)
  b(47.94,1.65,center,.13,1.49,w,i===0?0x83746c:0x445463)
  for(let j=0;j<=4;j++)b(47.858,1.65,center+w*(j/4-.5),.047,1.52,.046,frame)
  for(const h of [.91,2.08,2.39])b(47.85,h,center,.055,.05,w+.05,frame)
  b(47.93,.88,center,.24,.062,w+.09,tile)
  if(door){
   const a=p-span+.71
   b(47.942,1.16,a,.142,2.32,.87,0x494136)
   b(47.862,1.39,a,.04,1.29,.59,frame)
   b(47.829,1.39,a,.028,1.21,.51,0x393739)
   b(47.789,1.04,a+.333,.087,.045,.045,steel)
   b(47.737,1.04,a+.275,.028,.027,.14,steel)
   b(47.801,1.45,a,.012,.26,.092,0xd7d5ce)
   if(i===1){
    b(47.66,2.29,a-.41,.34,.175,.034,0xb6a068)
    b(47.738,1.8,a-.44,.073,.38,.08,0xb83c32)
   }
   b(47.88,2.53,a,.136,.33,.86,0x34464a)
  }
  if(i===0){
   // Pleated curtain behind the window next to the display.
   for(let j=0;j<48;j++){
    const wave=Math.sin(j*.98)
    b(47.901+wave*.013,1.63,center+w*((j+.5)/48-.5),.058,1.34,w/48+.001,wave>.42?0x655251:wave<-.42?0x9f8983:0x8f7872)
   }
  }
  const post=p-.18
  b(47.892,1.45,post,.37,2.9,.34,renaiPier)
  b(47.887,.065,post,.386,.13,.35,base)
  b(47.08,2.75,post,2.09,.32,.34,tile)
  b(47.14,2.84,z,.16,.065,1.16,0xfff9db)
  if(i>0){
   b(46.16,1.44,post,.24,2.88,.24,renaiPier)
   b(46.16,.07,post,.26,.14,.26,base)
  }
 }
 function parapet(a,c){
  const z=(a+c)/2,d=c-a
  if(a===linkSouth){
   // 01:51–54. Two tubular rails finish beside the louver support.
   const tube=new CylinderGeometry(.028,.028,d,12).rotateX(Math.PI/2)
   const cap=new SphereGeometry(.029,12,8)
   b(46.12,.424,z,.19,.848,d,renaiWall)
   for(const h of [1.055,1.245]){
    box(46.106,y+h,z,1,1,1,steel,tube)
    box(46.106,y+h,c,1,1,1,steel,cap)
   }
   for(let j=a+.08;j<c;j+=1.2)b(46.106,1.04,j,.037,.40,.037,steel)
   return
  }
  b(46.12,.34,z,.16,.68,d,renaiWall)
  for(const h of [.86,1.13])b(46.17,h,z,.05,.048,d,0xb1b6bb)
  for(let j=a+.08;j<c;j+=1.2)b(46.17,.91,j,.043,.48,.043,steel)
 }
 // 01:13–15. A transverse top crosses the foreground. Keep the
 // black skirting and tiled wall visible under the curtained window.
 b(47.1,1.44,30,2.1,2.88,.08,renaiPier)
 b(47.075,.45,29.69,1.92,.9,.15,tile)
 b(47.055,.937,29.605,1.95,.074,.405,0x513b2c)
 b(47.055,.894,29.404,1.95,.019,.02,steel)
 b(47.956,.455,28.73,.15,.85,1.49,renaiWall)
 b(47.876,.085,28.73,.035,.17,1.49,base)
 // The diagonal trim is visible behind the ledge. Its far end is hidden.
 const [trim]=b(47.85,.21,29.42,.035,.135,.6,base)
 trim.elements[9]=.34
 b(47.89,1.44,27.76,.38,2.88,.19,renaiPier)
 b(47.88,.067,27.76,.4,.134,.2,base)
 b(47.805,1.39,27.188,.018,1.38,.62,0xbfa16a)
 b(47.79,1.39,27.188,.016,1.31,.55,0x484341)
 b(47.775,1.47,27.188,.01,.27,.105,0xe6e2d6)
 b(47.1,1.72,29.925,1.78,1.15,.064,0x795637)
 for(const x of [46.21,47.1,47.99])b(x,1.72,29.767,.042,1.15,.315,0x845b38)
 for(const h of [1.15,1.71,2.29])b(47.1,h,29.767,1.79,.032,.315,0xa57a52)
 const glass=new Mesh(new PlaneGeometry(1.76,1.1),new MeshPhongMaterial({
  color:0xcde1e3,transparent:true,opacity:.16,depthWrite:false,shininess:70
 }))
 glass.rotation.y=Math.PI
 glass.position.set(47.1,y+1.72,29.604)
 scene.add(glass)
 const cup=new CylinderGeometry(.066,.027,.124,9)
 const finial=new SphereGeometry(.033,7,5)
 for(let j=0;j<10;j++){
  const x=46.31+j*.175
  for(const h of [1.17,1.73]){
   const tone=[0xb79a57,0xc8bbaa,0x9e3840,0x3b5e74][j%4]
   const stem=.09+.038*(j%4)
   b(x,h+.025,29.75,.116,.05,.105,base)
   b(x,h+.05+stem/2,29.75,.026,stem,.026,frame)
   box(x,y+h+.11+stem,29.75,1,1,1,tone,cup)
   box(x,y+h+.202+stem,29.75,1,1,1,frame,finial)
  }
 }
 // 01:17. Dark stair rails turn onto the end of the tiled parapet.
 for(const h of [.56,.74,.92,1.055])b(46.05,h,28.145,.04,.032,.13,0x525051)
 b(46.05,.86,28.19,.04,.42,.04,0x525051)
 b(46.12,.865,27.16,.2,.032,1.88,renaiWall)
 parapet(northLimit,linkNorth)
 parapet(linkSouth,28.1)
 b(46.67,2.54,mid,.077,.077,len,0xa7573a)
 b(46.82,2.52,mid,.049,.049,len,steel)
 for(let i=0;i<15;i++){
  const z=29.6-i*span
  b(46.74,2.48,z,.29,.028,.041,steel)
  b(46.863,2.68,z,.021,.4,.021,steel)
 }
}
