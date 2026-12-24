import {northLevels} from '../../routes/north-link.js'
import * as T from 'three'

export function buildLibrary({finish,cube,box,walls,glass,white,metal,cream,scene,stone,light,terrace,block,slopingRun,rampStart,rampEnd}){
 // The library faces south-west. Coordinates along the facade and out towards the court.
 const L=Math.SQRT1_2,libraryX=43.25,libraryZ=-24.25
 const plazaSurface=[]
 function localPoint(u,v){return [libraryX+(u-v)*L,libraryZ+(u+v)*L]}
 // Split the rotated facade in its own coordinate system. All three
 // diagonal landings need the same clear view across the field.
 function localBox(u,y,v,w,h,d,color,tilt=0){
  if(tilt)return libraryPart(u,y,v,w,h,d,color,tilt)
  const top=y+h/2
  let bottom=y-h/2
  for(const k of [1,2,3]){
   const base=northLevels[k]-.04,ceiling=k===3?15.24:northLevels[k]+3.03
   if(top<=base||bottom>=ceiling)continue
   if(bottom<base)libraryPart(u,(bottom+base)/2,v,w,base-bottom,d,color)
   const low=Math.max(base,bottom),high=Math.min(ceiling,top)
   function segment(left,right){
    const a=Math.max(left,u-w/2),b=Math.min(right,u+w/2)
    if(b>a)libraryPart((a+b)/2,(low+high)/2,v,b-a,high-low,d,color)
   }
   const back=-29.4
   segment(-Infinity,(back-libraryZ)/L-v-d/2)
   bottom=high
  }
  if(top>bottom)libraryPart(u,(top+bottom)/2,v,w,top-bottom,d,color)
 }
 function libraryPart(u,y,v,w,h,d,color,tilt=0){
  const [x,z]=localPoint(u,v)
  const geom=finish.kind(color,w,h,d,cube)
  const item=box(x,y,z,w,h,d,color,geom)
  if(color===yellow)item[1].multiplyScalar(1.65)
  const mat=item[0]
  mat.makeRotationY(-Math.PI/4).multiply(new T.Matrix4().makeRotationX(tilt))
  mat.scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
 }
 function localBlock(u,v,w,d){
  const [x,z]=localPoint(u,v)
  walls.push([x,z,w/2+.34,d/2+.34,true])
 }
 function localStep(v,w,d,h,color){
  localBox(0,h/2,v,w,h,d,color)
  plazaSurface.push([v,w/2,d/2,h])
 }
 function plazaHeight(x,z){
  const u=(x-libraryX+z-libraryZ)*L,v=(z-libraryZ-x+libraryX)*L
  let h=0
  for(const [c,w,d,t] of plazaSurface)if(Math.abs(u)<=w&&Math.abs(v-c)<=d)h=Math.max(h,t)
  return h
 }
 const yellow=0xffb515,trim18=0xdddacf,rail18=0x8f9694
 // Close the original rectangular corner with a diagonal entry and recessed glazing.
 localBox(0,7.4,-.25,12.6,14.8,.48,0xdad7c9)
 localBlock(0,-.5,12.5,1.16)
 localBox(0,2.25,.09,5.1,2.45,.19,yellow)
 localBox(0,2.03,.205,3.64,1.87,.065,glass)
 for(const u of [-1.8,-.9,0,.9,1.8])localBox(u,2.04,.262,.052,1.86,.06,trim18)
 for(const y of [1.2,2.66,2.94])localBox(0,y,.27,3.65,.05,.06,white)
 for(const s of [-1,1]){
  localBox(s*.11,1.98,.323,.038,.48,.06,metal)
  localBox(s*2.53,2.28,.24,.16,2.49,.49,yellow)
  localBox(s*3.54,2.07,.05,1.22,1.99,.11,0x594d46)
  localBox(s*3.54,2.38,.15,.98,.74,.07,glass)
  localBox(s*4.34,1.83,.17,.36,3.65,.47,cream)
 }
 localBox(0,3.19,.245,5.18,.49,.26,yellow)
 // Transoms, wall tile trims and recessed lights above the door.
 for(const s of [-1,1]){
  localBox(s*2.04,2.03,.215,.38,1.85,.085,0x4d5b60)
  for(let i=0;i<6;i++)localBox(s*2.04,1.45+i*.2,.27,.32,.025,.02,white)
  localBox(s*2.92,2.12,.17,.24,.42,.08,0x8b2923)
  localBox(s*2.92,2.12,.22,.14,.065,.02,white)
 }
 for(let i=-2;i<=2;i++)localBox(i*1.83,3.31,1.06,.7,.055,.13,0xfffbe3)
 const sign18=document.createElement('canvas');sign18.width=1024;sign18.height=128
 const letters18=sign18.getContext('2d')
 letters18.fillStyle='#fffce8';letters18.font='600 82px Georgia,serif';letters18.textAlign='center'
 letters18.fillText('Y O U R   L I B R A R Y',512,92,982)
 const signMap=new T.CanvasTexture(sign18);signMap.colorSpace=T.SRGBColorSpace
 const sign18Mesh=new T.Mesh(new T.PlaneGeometry(3.56,.43),new T.MeshBasicMaterial({map:signMap,transparent:true}))
 sign18Mesh.rotation.y=-Math.PI/4
 sign18Mesh.position.set(libraryX-.39*L,3.2,libraryZ+.39*L);scene.add(sign18Mesh)
 for(let k=1;k<=4;k++){
  const y=k*3.7
  localBox(0,y-.15,.84,11.8,.3,2.02,cream)
  localBox(0,y-.36,1.7,11.85,.13,.22,stone)
  if(k===4)break
  localBox(0,y+1.93,.07,8,1.65,.14,glass)
  for(let j=-5;j<=5;j++)localBox(j*.79,y+1.93,.16,.06,1.68,.06,white)
  localBox(0,y+.44,1.75,10.52,.9,.19,0xdad7c9)
  for(let j=0;j<3;j++)localBox(0,y+.94+j*.14,1.76,10.5,.04,.052,rail18)
  for(let j=-6;j<=6;j++)localBox(j*.84,y+1.05,1.76,.046,.46,.06,metal)
  for(const s of [-1,1]){
   localBox(s*4.81,y+.47,1.7,.34,.96,.26,light)
   localBox(s*4.33,y-.19,.88,.23,.49,1.82,light)
  }
  for(const u of [-3.8,3.8])localBox(u,y+1.84,.42,.28,3.68,.37,cream)
 }
 // Wrap the steps around both wings, with the same rise on the diagonal.
 const rise18=.125, tread18=.33,landing18=1.125
 for(let j=0;j<9;j++){
  const off=(8.5-j)*tread18,h=(j+1)*rise18
  // 04:40–48. West of the planter the apron extends beyond the
  // overhead ramp. A stepped planting bed separates the two runs.
  const apronZ=-26.27+(8.5-j)*.47
  terrace(-9,apronZ,30,.471,h,0x928f87)
  box(-9,h+.004,apronZ+.201,30,.01,.057,0xd4cebc)
  terrace(23.7,-26.5+off,35.4,tread18+.001,h,0x8f8a81)
  terrace(47-off,2.1,tread18+.001,48.2,h,0x928e85)
  const v=1.5+off,w=9.7-.82*v
  localStep(v,w,tread18+.003,h+.004,0xb2aba2)
  localBox(0,h+.009,v+.128,w,.011,.044,0xddd6c8)
  box(23.7,h+.005,-26.36+off,35.4,.012,.04,trim18)
  box(46.86-off,h+.005,2.1,.04,.012,48.2,trim18)
 }
 localStep(.75,10.55,1.51,landing18+.004,0xb2aba2)
 terrace(-9,-26.385,30,.23,landing18,stone)
 terrace(10,-27.62,68,2.27,landing18,stone)
 terrace(47.84,1,1.68,51,landing18,stone)
 for(const u of [-1.55,1.55]){
  for(let j=0;j<4;j++)localBox(u,1.57-j*.375,1.45+j*.99,.056,.98,.056,rail18)
  for(const y of [1.45,1.7,1.95])localBox(u,y-.54,2.93,.057,.057,3.35,rail18,Math.atan(rise18/tread18))
  localBlock(u,2.9,.06,3.1)
 }
 for(const x of [21,37.35]){
  for(let j=0;j<4;j++)box(x,.51+j*.36,-23.61-j*.96,.057,.97,.057,rail18)
  for(const y of [.45,.72,.96]){
   const [rail]=box(x,0,0,.055,.055,3.25,rail18)
   rail.makeRotationX(.355).scale(new T.Vector3(.055,.055,3.25)).setPosition(x,y+.565,-25.07)
  }
  block(x,-25.07,.06,3.07)
 }
 for(const z of [-11,3,17]){
  for(let j=0;j<4;j++)box(44.12+j*.96,.51+j*.36,z,.057,.97,.057,rail18)
  for(const y of [.45,.72,.96])slopingRun(44.06,47.1,y,y+1.13,z,.054,.054,rail18)
  block(45.58,z,3.08,.06)
 }
 // Timber pergola parallel to the east wing, clear of the curved track.
 const wood=0x674932
 for(const x of [39.25,42.5]){
  box(x,3.08,-12,.19,.26,8.4,wood)
  for(const z of [-16,-12,-8]){
   box(x,1.52,z,.17,3.04,.17,wood);block(x,z,.17,.17)
   box(x,.16,z,.29,.32,.29,metal)
  }
 }
 for(let j=0;j<21;j++)box(40.88,3.28,-16.35+j*.435,4.07,.16,.105,0x795b3b)
 for(const z of [-14,-10]){
  box(42.12,.47,z,.57,.12,2.84,wood)
  for(const side of [-1,1])box(42.12,.21,z+side*1.1,.41,.42,.24,metal)
  block(42.12,z,.57,2.84)
 }
 // 100416 04:41.5–45. Three uninterrupted lower nosings visible
 // below the first planted tier. Keep the end divider at the change
 // of tread depth. Use the same edges for soil, shrubs and collision.
 const apronBeds=[]
 const piers=[1,2,3,4].map(i=>rampStart+(rampEnd-rampStart)*i/4)
 for(const x of [...piers,-23.39,6]){
  // Leave the 0.34 m collision radius clear of the third tread centre.
  const rear=x===6?-26:-26.27,front=x===6?-22.04:rear+6*.47-.14
  const split=x===6?-24.02:rear+3*.47
  for(const [a,b,h] of [[split,front,1.015],[rear,split,1.56]]){
   const z=(a+b)/2,d=b-a
   apronBeds.push({x,z,h,d})
   box(x,h/2,z,1.29,h,d,0x928f87)
   box(x,h+.038,z,1.32,.076,d,0xbdbab0)
   box(x,h+.082,z,1.155,.018,d-.16,0x493c2b)
   for(const side of [-1,1]){
    box(x+side*.62,h+.11,z,.079,.1,d,0xbdbab0)
    box(x,h+.11,z+side*(d-.075)/2,1.17,.1,.075,0xbdbab0)
   }
  }
  block(x,(rear+front)/2,1.32,front-rear)
 }
 for(const x of [16,29]){
  box(x,.55,-24.8,2.5,1.1,1.25,light)
  box(x,1.34,-24.8,2.35,.49,1.13,0x538235)
  block(x,-24.8,2.5,1.25)
 }
 return {plazaHeight,apronBeds,L}
}
