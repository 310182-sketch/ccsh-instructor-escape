import {band,fourthTurn} from '../buildings/zhongxiao/fourth-turn.js'
// 123342 01:01–01:53. The levels and left turns are confirmed. Counts
// on 2F/3F are visual estimates, 4F retains the prior 8 + sill survey.
import {officeCut,officeLanding,counterCuts,counterGallery} from '../buildings/zhongxiao/east-office.js'
import {DataTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,PointLight,TorusGeometry} from 'three'
import {renaiObstacle,renaiGallery} from '../buildings/renai/renai-gallery.js'
import {renaiFloor,sideTile} from '../materials/finishes.js'
import {floorY} from './stairway.js'
import {northLimit,northLevels} from './north-link.js'
const rises=[.42,...[1,2,3].map(k=>northLevels[k]-floorY(k))], counts=[0,4,7,8]
import {secondRenai} from '../buildings/renai/lower-renai.js'
import {outsideLink,linkOpening} from './east-link.js'
export const outside=outsideLink(floorY(1),floorY(1)+rises[1])
const limit=k=>k===3?28.1:k===0?21:northLimit
// Last visible frame of 123342. No verified connection past this landing.
// 01:41–46 and 01:58. The return projects into the landing.
const screenEnd=33.06,screenX=46.11
const sideStart=54.1,sideCount=12,sideRise=.155,sideRun=sideCount*.27
const sideTop=sideStart+sideRun,sideEnd=sideTop+1.52
import {surfaceGrid} from '../core/surfaces.js'
const surfaces=surfaceGrid(1e-7),pieces=[],soffits=[]
const stone=0x9c9990,tile=0xd8d2c2,iron=0xb1b6bb,ink=0x585b61,glass=0x445463
const inside=(x,z,a,b,c,d)=>x>=a&&x<=b&&z>=c&&z<=d
function flat(k,a,b,c,d,y,color=stone){
 surfaces.add(k,a,b,c,d,y)
 pieces.push([(a+b)/2,y-.1,(c+d)/2,b-a,.2,d-c,color])
}
// Both the walk surfaces and the parapets use the same landing datum.
function bend(h,next){
 const n=Math.round((next-h)/.166),split=Math.round(n*.55)
 return {n,split,mid:h+(next-h)*split/n}
}
function flight(k,x,z,dx,dz,w,start,end,n){
 soffits.push({x,z,dx,dz,w,start,end})
 const sx=dx/n,sz=dz/n,wx=dx?Math.abs(sx):w,wz=dz?Math.abs(sz):w
 for(let i=0;i<n;i++){
  const u=x+sx*(i+.5),v=z+sz*(i+.5),h=start+(end-start)*(i+1)/n
  // 01:22–01:31. The outer margin follows the treads around
  // the left turn. Split each tread so the strip remains flush.
  if(k===1&&x!==44.94){
   const l=u-wx/2,r=u+wx/2,a=v-wz/2,c=v+wz/2
   const edge=.31
   if(dx){
    flat(k,l,r,a,a+edge,h,0x928b80)
    flat(k,l,r,a+edge,c,h,0xbeb5ab)
   }else{
    flat(k,l,l+edge,a,c,h,0x928b80)
    flat(k,l+edge,r,a,c,h,0xbeb5ab)
   }
   const A=dx?u-sx*.5:u+edge/2,B=dz?v-sz*.5:v+edge/2
   pieces.push([A,h-.012,B,dx?.019:w-edge,.024,dz?.019:w-edge,0x928b80])
   pieces.push([A+sx*.13,h+.001,B+sz*.13,dx?.023:w-edge,.002,dz?.023:w-edge,0xb1b6bb])
   continue
  }
  const landingFlight=(k===2||(k===1||k===3)&&x===44.94)&&x!==sideStart
  flat(k,u-wx/2,u+wx/2,v-wz/2,v+wz/2,h,landingFlight?0x928b80:0xbeb5ab)
  if(landingFlight){
   // 01:46 and 01:55. The dark riser sits back under a projecting lip.
   const step=(end-start)/n
   pieces.push([u-sx*.5,h-step*.5,v-sz*.5,dx?.008:w,step,dz?.008:w,0x766f65])
   pieces.push([u-sx*.5,h-.013,v-sz*.5,dx?.026:w,.026,dz?.026:w,0x494541])
  }
  pieces.push([u-sx*.39,h+.002,v-sz*.39,dx?.028:w-.06,.005,dz?.028:w-.06,0xcac6bb])
 }
}
for(let k=0;k<=4;k++){
 const y=floorY(k)
 if(k===2){
  // 01:31.5. Transverse threshold and a perpendicular strip
  // to the pier under the escape-equipment sign.
  flat(k,39,48.2,32.28,32.49,y,0xbeb5ab)
  flat(k,39,40.63,32.49,34.56,y,ink)
  flat(k,40.63,41.12,32.49,34.56,y,0xbeb5ab)
  flat(k,41.12,48.2,32.49,34.56,y,sideTile)
 }else if(k===3){
  flat(k,39,band-.21,32.28,34.56,y,ink)
  flat(k,band-.21,band+.21,32.28,34.56,y,stone)
  flat(k,band+.21,48.2,32.28,34.56,y,ink)
  // 164050 00:51–55. Straight ahead beyond the left turn.
  flat(k,48.2,sideStart,32.28,34.56,y,0x434647)
 }else if(k)flat(k,39,48.2,32.28,34.56,y,ink)
 if(k===4)break
 const high=y+rises[k],h=high-(k===3?.15:0)
 if(k){
  const start=29.88+counts[k]*.30
  if(start<32.28)flat(k,43.84,46.04,start,32.28,y,ink)
  flight(k,44.94,start,0,29.88-start,2.2,y,h,counts[k])
  if(k===2){
   flat(k,48.2,sideStart,32.28,34.56,y,sideTile)
   const top=y+sideCount*sideRise
   flight(k,sideStart,33.42,sideRun,0,1.68,y,top,sideCount)
   flat(k,sideTop,sideEnd,32.58,34.26,top,stone)
  }
 }
 flat(k,43.84,46.04,28.1,29.88,h)
 flat(k,46.04,48.17,limit(k),30.04,high,k?renaiFloor:stone)
 const next=floorY(k+1),{n,split,mid}=bend(h,next)
 flight(k,43.84,28.99,-2.74,0,1.78,h,mid,split)
 if(k===1){
  flat(k,39.3,41.1,28.1,28.41,mid,0x928b80)
  flat(k,39.3,39.61,28.41,29.88,mid,0x928b80)
  flat(k,39.61,41.1,28.41,29.88,mid,0xbeb5ab)
 }else flat(k,39.3,41.1,28.1,29.88,mid)
 flight(k,40.2,29.88,0,2.4,1.8,mid,next,n-split)
}
export function sharedY(k,x,z){
 if(k===1){const y=outside.y(x,z);if(y!==undefined)return y}
 if(x<39||x>sideEnd||z<northLimit||z>34.56)return
 return surfaces.at(k,x,z)
}
export function sharedMove(k,x,z,u,v){
 if(k===1){const cross=outside.move(x,z,u,v);if(cross!==null)return cross}
 if(k<0||Math.max(x,u)<38.9||Math.min(z,v)>34.7)return null
 // Hand off at exactly the same plane in either direction.
 const northDoor=(k===1||k===2)&&u>=46.42&&u<=47.77&&Math.min(z,v)<northLimit&&Math.max(z,v)>=northLimit
 if(northDoor&&v<northLimit)return null
 const a=sharedY(k,x,z)
 let j=k
 if(u>39.3&&u<41.1){
  if(z<32.28&&v>=32.28&&k<4)j++
  if(z>=32.28&&v<32.28&&k>0)j--
 }
 const b=sharedY(j,u,v)
 if(b===undefined){
  if(a!==undefined&&!(k>0&&k<4&&u<39&&v>32.65&&v<34.17)&&!(k===3&&v<28.1&&u>46.36&&u<47.82))return false
  if(inside(u,v,39,48.16,28.1,34.56)||k!==3&&inside(u,v,46.04,48.17,21,28.1))return false
  return null
 }
 if(!northDoor&&a===undefined&&!(k>0&&k<4&&x<39&&v>32.65&&v<34.17)&&!(k===3&&z<28.1&&u>46.36&&u<47.82))return false
 if(a!==undefined&&Math.abs(a-b)>.205)return false
 if(k===1&&(u>41.08&&u<43.92&&v<33.05&&v>32||u>47.37&&v>27.54&&v<30.06||v>29.11&&v<30.06&&u>45.79))return false
 if(v<28.42&&u<46.35||u<39.6&&v<32.62||u>47.8&&v<31||v<28.42&&(u<46.38||k===0&&v<limit(k)+.35))return false
 if((k===2||k===3)&&v>=northLimit&&v<=30.04&&renaiObstacle(u,v))return false
 if(k===3&&Math.abs(u-41.16)<.38&&v>33.83)return false
 if(k===4&&u<39.34)return false
 if(v>34.21||v<32.65&&v>=32.28&&(u<39.64||u>40.81&&u<44.16||u>45.73))return false
 if(v>=29.58&&v<32.28&&(u>40.8&&u<44.15||u>45.73&&u<46.36))return false
 if(u>41.08&&u<43.12&&v>32&&v<33.05||u>44.15&&u<45.6&&v>33.95)return false
 if(k===2&&u>screenX-.38&&u<48.5&&v>=32.28&&v<screenEnd+.33)return false
 if(k===2&&u>sideStart-.32&&(u>sideEnd-.36||v<32.92||v>33.92))return false
 if(k===3&&u>45.75&&v>=32.28){
  if(u>sideStart-.31||v<33.02||v>34.12||u>47.15&&u<48.68&&v>33.64)return false
 }else if(k!==2&&u>47.84)return false
 return j
}
// Match the fourth-floor window recesses and the open sightline above the rail.
const third=northLevels[2]
export const sharedCuts=[
 [43.9,46.05,third+.72,third+2.47,northLimit,28.1],
 [48.16,48.35,third,third+2.79,northLimit,28.1],
 [37.42,39,11.14,12.49,31.87,32.17],...counterCuts,officeCut,[38.35,39,7.41,10.55,34.07,34.56],linkOpening,[45.95,48.18,4.09,11.64,northLimit,21],[39,48.2,.21,17.7,28.1,34.56],[46.04,48.17,.21,12.42,21,28.1],[48.2,sideEnd,7.18,14.48,32.28,34.56]]
export function sharedStair(b,scene){
 for(const args of pieces)b(...args)
 // Tie the individual treads together with a continuous sloping slab.
 for(const {x,z,dx,dz,w,start,end} of soffits){
  const [matrix]=b(x+dx/2,(start+end)/2-.13,z+dz/2,Math.abs(dx)||w-.02,.2,Math.abs(dz)||w-.02,stone)
  matrix.elements[dx?1:9]=(end-start)*Math.sign(dx||dz)
 }
 // The parapet and handrail share the same slope as the tread run.
 function rail(x,z,u,v,h,end,highWall=false){
  const dx=u-x,dz=v-z,span=Math.hypot(dx,dz)
  function run(offset,t,w,color){
   const [matrix]=b((x+u)/2,(h+end)/2+offset,(z+v)/2,dx?span:w,t,dz?span:w,color)
   matrix.elements[dx?1:9]=(end-h)*Math.sign(dx||dz)
  }
  run(.14,.53,.15,stone)
  if(highWall)run(.582,.36,.15,stone)
  for(const dy of (highWall?[.92]:[.56,.74,.92]))run(dy,.028,.032,iron)
  run(1.055,.046,.05,iron)
  const n=Math.ceil(span/1.18)
  for(let i=0;i<=n;i++){
   const t=i/n,base=.4
   b(x+dx*t,h+(end-h)*t+(base+1.05)/2,z+dz*t,.04,1.05-base,.04,iron)
  }
 }
 // 123342 01:26.6–30.2. The inside handrail returns around the
 // end of the wall. Its upper run is supported by wall brackets only.
 const turn=new TorusGeometry(.115,.023,8,16,Math.PI).rotateZ(Math.PI/2).rotateY(-Math.PI/2)
 const foot=turn.clone().rotateY(Math.PI)
 function hand(x,z,u,v,h,end,side){
  const dx=u-x,dz=v-z
  const [m]=b((x+u)/2,(h+end)/2+.88,(z+v)/2,Math.abs(dx)||.046,.046,Math.abs(dz)||.046,iron)
  m.elements[dx?1:9]=(end-h)*Math.sign(dx||dz)
  for(const t of [.12,.55,.91]){
   const a=x+dx*t,c=z+dz*t,y=h+(end-h)*t+.81
   b(a,y+.03,c,.028,.091,.028,iron)
   b(a+(dz?side*.068:0),y,c+(dx?side*.068:0),dz?.15:.032,.03,dx?.15:.032,iron)
  }
 }
 for(let k=0;k<4;k++){
  const y=floorY(k),r=y+rises[k],h=r-(k===3?.15:0),next=floorY(k+1)
  const {mid}=bend(h,next)
  rail(43.84,28.19,41.1,28.19,h,mid,k===3)
  rail(41.1,28.19,39.39,28.19,mid,mid)
  rail(39.39,28.19,39.39,29.88,mid,mid)
  rail(39.39,29.88,39.39,32.28,mid,next)
  if(k===1){
   // 01:25–26. Narrow seams on both edges of the landing.
   b(40.35,mid+.001,28.41,1.5,.002,.012,0x595451)
   b(39.61,mid+.001,29.14,.012,.002,1.48,0x595451)
   for(const [x,z] of [[39.39,28.19],[39.39,29.88],[41.1,28.19]]){
    b(x,mid+.414,z,.103,.018,.103,iron)
   }
  }
  b(41.2,y+1.85,31.1,.2,3.7,2.38,stone)
  hand(40.98,29.88,40.98,32.28,mid,next,1)
  b(40.98,mid+.765,29.88,1,1,1,iron,turn)
  b(40.98,mid+.65,30.04,.046,.046,.32,iron)
  b(41.04,mid+.65,30.2,.14,.046,.046,iron)
  // The inner parapet above the first flight opens up near the turn.
  const join=h+(mid-h)*.41
  rail(41.1,29.8,42.7166,29.8,mid,join)
  hand(42.7166,29.8,43.84,29.8,join,h,1)
  rail(43.84,28.19,46.05,28.19,h,h)
  // Ribbed threshold between the landing and Renai corridor.
  for(let i=0;i<6;i++)b(46.06+i*.036,r+.006,28.99,.017,.012,1.74,ink)
  if(k===1||k===2){
   // Cross-ribbed strip remains flush with the sill.
   for(let i=0;i<36;i++)b(46.15,r+.007,28.14+i*.048,.197,.01,.009,0x797776)
  }
  if(k===3){
   b(46.047,h+.075,28.99,.022,.15,1.78,stone)
   b(46.044,r-.009,29,.036,.018,1.74,iron)
   // 164050 01:07–08. Top rail on the closed stair stringer.
   b(40.245,mid+.477,28.19,1.71,.164,.15,stone)
   b(39.39,mid+.477,29.035,.15,.164,1.69,stone)
  }
  // Inside corner at the intermediate landing.
  b(41.055,mid+.14,29.835,.18,.53,.18,stone)
  b(41.055,mid+.73,29.835,.05,.68,.05,iron)
  b(43.268,y+1.85,30.01,1.104,3.7,.19,stone)
  const [infill]=b(41.9083,(mid+join)/2-.18,30.01,1.6166,.36,.19,stone)
  infill.elements[1]=join-mid
  b(43.76,y+2.1,31.14,.16,4.2,2.28,stone)
  if(k>=1){
   // 01:55.25–56.5. Return around the exposed corner at landing level.
   // Both inclined handrails terminate at h+.88.
   b(43.90,h+.88,29.8,.166,.046,.046,iron)
   b(43.96,h+.88,29.84,.046,.046,.08,iron)
  }
  if(k===2){
   for(const dy of [.48,1.03,1.58,2.13]){
    b(43.845,h+dy,30.44,.013,.008,.84,0x6f6b65)
    b(43.27,h+dy,29.91,1.095,.008,.013,0x6f6b65)
   }
   b(43.26,h+1.72,29.896,.19,.39,.02,0x315744)
   // End the wall at the top riser rather than leaving a slot at the turn.
   b(46.11,y+1.01,29.94,.14,2.02,.12,0xe2dfd6)
   b(46.11,y+2.05,29.94,.196,.06,.12,iron)
   const length=screenEnd-30
   b(screenX,y+1.01,30+length/2,.14,2.02,length,0xe2dfd6)
   b(screenX,y+2.05,30+length/2,.196,.06,length,iron)
   b(47.18,y+1.01,screenEnd-.07,2,2.02,.14,0xe2dfd6)
   b(47.18,y+2.05,screenEnd-.07,2,.06,.18,iron)
   // Recess behind the low wall, with glazing above the cap.
   b(47.19,y+1.04,32.19,2.02,2.08,.13,stone)
   b(47.19,y+2.55,32.19,2.02,.93,.09,glass)
   for(const a of [46.2,46.68,47.19,47.7,48.16])b(a,y+2.55,32.26,.041,.94,.05,iron)
   for(const h of [2.1,2.89])b(47.19,y+h,32.26,2.02,.05,.06,iron)
  }else b(46.11,y+2.1,31.14,.14,4.2,2.28,0xe2dfd6)
  if(k!==2)b(47.16,y+1.71,32.18,2.13,3.42,.18,tile)
  if(k){
   const bottom=29.88+counts[k]*.30
   if(k===3){
    b(44.0225,h+.88,29.88,.171,.046,.046,iron)
    hand(44.085,29.88,44.085,31.95,h,y+.16,-1)
    b(44.085,y+1.04,32.08,.046,.046,.26,iron)
    b(44.04,y+1.04,32.21,.112,.046,.046,iron)
   }else{
    hand(43.96,29.88,43.96,bottom,h,y,-1)
    b(43.96,y+.765,bottom,1,1,1,iron,foot)
    b(43.96,y+.65,bottom-.09,.046,.046,.18,iron)
    b(43.9,y+.65,bottom-.18,.14,.046,.046,iron)
   }
   b(43.84,y+1.47,32.13,.32,2.94,.3,stone)
  }
  if(k===2||k===3){
   if(k===2){
    // The shared stair already supplies this floor up to the northern turn.
    b(47.105,r+2.87,(northLimit+28.1)/2,2.13,.15,28.1-northLimit,tile)
    renaiGallery(b,r)
   }
   // 164050 00:59–01:02. Metal coping below the classroom windows.
   b(47.12,r+.51,29.97,2.12,1.02,.12,0xe2dfd6)
   b(47.12,r+1.042,29.97,2.17,.044,.165,iron)
   b(47.11,r+2.8,29.06,2.12,.16,1.94,tile)
   // Only the visible return behind the half wall is modelled.
   b(47.11,r+2.8,30.78,2.12,.16,1.5,tile)
   b(47.11,r+1.36,31.48,2.12,2.72,.1,tile)
   b(48.12,r+1.36,30.76,.1,2.72,1.54,tile)
   b(48.04,r+1.66,30.76,.067,1.31,1.48,glass)
   for(const dz of [-.71,0,.71])b(47.99,r+1.66,30.76+dz,.048,1.34,.042,iron)
   b(47.99,r+2.04,30.76,.048,.044,1.48,iron)
   b(47.11,r-.08,30.76,2.12,.16,1.54,stone)
  }else if(k){
   secondRenai(b,r,scene)
  }else{
   b(47.1,r+2.94,25.53,2.14,.13,9.06,tile)
   b(47.1,r+1.45,21,2.14,2.9,.1,tile)
   rail(46.14,21,46.14,28.1,r,r)
   for(let i=0;i<3;i++){
    const z=22.52+i*3.01
    b(48.1,r+1.42,z,.13,2.84,2.99,tile)
    b(48,r+1.59,z,.07,1.4,2.45,glass)
    for(const d of [-1.21,0,1.21])b(47.95,r+1.59,z+d,.07,1.44,.044,iron)
    b(46.2,r+1.45,z-1.44,.3,2.9,.24,tile)
   }
  }

 }
 for(let k=1;k<=4;k++){
  const y=floorY(k)
  if(k===2){officeLanding(b,y,scene);counterGallery(b,y)}
  else b(43.6,y+1.6,34.63,9.2,3.2,.15,stone)
  b(43.6,y+3.07,33.42,9.2,.13,2.28,tile)
  if(k===3)fourthTurn(b,y)
  if(k!==2){
   if(k!==3){
    for(let i=0;i<30;i++)b(39.1+i*.31,y+.003,33.42,.009,.006,2.27,0x66676a)
    for(let i=0;i<7;i++)b(43.6,y+.003,32.47+i*.31,9.2,.006,.008,0x66676a)
   }
   const end=k===3?41.6:42.69,width=end-39.11,mid=end-width/2
   b(mid,y+1.61,34.49,width,1.46,.09,glass)
   for(let j=0;j<5;j++)b(39.13+j*(width-.04)/4,y+1.61,34.43,.046,1.5,.05,iron)
   b(mid,y+.86,34.43,width,.08,.26,tile)
  }
  // 01:29–32. Facing south, the extinguisher is left of centre on 3F.
  if(k!==3){
   const fireX=k===2?40.85:39.45
   if(k!==2)b(fireX,y+.37,34.37,.18,.65,.18,0xb42b28)
   b(fireX,y+.39,34.275,.12,.19,.014,0xeee8df)
   b(fireX,y+.73,34.37,.19,.065,.06,ink)
   b(fireX,y+.69,34.37,.058,.12,.058,iron)
   b(fireX+.11,y+.48,34.37,.032,.44,.032,ink)
  }
  if(k!==2){
   b(45.26,y+1.53,34.42,.1,3.06,.1,0xa22e23)
   b(44.75,y+1.19,34.46,.75,1.07,.16,tile)
   for(const x of [44.55,44.98])b(x,y+1.53,34.36,.08,.08,.04,0xaa3030)
  }
  if(k===1)secondTurn(b,y)
  else if(k===2){
   // 01:40–43. Recess the machine between stone piers.
   for(const x of [41.45,42.84]){
    b(x,y+1.5,32.26,.43,3,.51,stone)
    for(let j=1;j<6;j++)b(x,y+j*.5,32.52,.43,.012,.012,0x706d68)
   }
   b(42.13,y+1.47,31.99,1.04,2.94,.15,stone)
   b(42.05,y+.804,32.37,.61,1.608,.56,0x878889)
   b(42.05,y+1.61,32.37,.64,.04,.585,iron)
   b(42.05,y+1.15,32.66,.41,.73,.03,0x373739)
   b(42.05,y+1.244,32.681,.365,.37,.022,0x686766)
   b(42.05,y+1.465,32.681,.124,.044,.013,0xce3022)
   for(const x of [41.94,42.05,42.16])b(x,y+1.235,32.695,.052,.104,.012,0x302e2c)
   b(42.05,y+.812,32.72,.43,.055,.19,iron)
   b(42.05,y+1.145,32.26,.078,2.29,.078,0xda4c21)
   for(const h of [1.78,2.18]){
    b(42.05,y+h,32.26,.104,.06,.104,0xbc401a)
    b(42.05,y+h,32.16,.025,.025,.22,iron)
   }
  }else if(k!==3){
  b(42.1,y+.85,32.32,.72,1.7,.52,iron)
  b(42.1,y+1.12,32.6,.57,.7,.05,ink)
  b(42.1,y+.85,32.68,.52,.05,.22,iron)
  }
  // Openings stop at the respective terminal platforms.
  if(k===4){
   b(44.65,y+1.55,32.24,7.1,3.1,.15,tile)
   b(39,y+1.55,33.42,.12,3.1,2.28,tile)
  }
  if(k===1){
   for(const dx of [-1,0,1])b(40.82+dx,y+1.48,34.41,.59,.67,.025,dx===1?0xd3c8ae:0xcfcfcb)
   for(let i=0;i<6;i++)b(40.82,y+1.71-i*.072,34.39,.42,.015,.02,glass)
  }
  b(47.83,y+2.65,33.42,.96,.06,.18,0xf8eed3)
  if(k!==2&&k!==3)b(48.18,y+1.5,33.42,.12,3,2.28,tile)
 }
 // East side corridor. Split the frosted window from its upper lights.
 const floor=floorY(2),midX=(48.2+sideStart)/2,len=sideStart-48.2
 for(const z of [32.31,34.53])b(midX,floor+1.51,z,len,3.02,.09,z<33?0xe3dfd2:stone)
 b(midX,floor+3.07,33.42,len,.12,2.28,stone)
 b(50.29,floor+1.51,32.39,4.08,1.52,.08,0x288352)
 for(const h of [.75,2.27])b(50.29,floor+h,32.44,4.12,.037,.035,iron)
 for(const x of [48.26,52.32])b(x,floor+1.51,32.44,.034,1.5,.035,iron)
 // 02:02–02:03.47. Stone jamb, patterned privacy film below clear
 // upper panes, then a narrow leaf immediately before the flight.
 b(48.69,floor+1.5,34.39,.75,3,.24,stone)
 b(50.79,floor+1.7,34.43,3.42,1.88,.075,0xf5efcb)
 const pixels=new Uint8Array(128*128*4)
 let seed=154
 for(let i=0;i<pixels.length;i+=4){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  const grain=(seed>>>24)*.54
  pixels.set([119+grain*.74,126+grain*.66,90+grain*.55,255],i)
 }
 const film=new DataTexture(pixels,128,128)
 film.colorSpace=SRGBColorSpace
 film.needsUpdate=true
 const pane=new Mesh(new PlaneGeometry(.855,1.04),new MeshBasicMaterial({map:film}))
 for(let i=0;i<4;i++){
  const panel=pane.clone()
  panel.rotation.y=Math.PI
  panel.position.set(49.08+.855*(i+.5),floor+1.31,34.385)
  scene.add(panel)
 }
 for(const h of [.76,2.27,2.65])b(50.79,floor+h,34.37,3.48,.046,.081,iron)
 for(let j=0;j<=4;j++)b(49.08+j*.855,floor+1.7,34.368,.039,1.92,.08,iron)
 b(50.79,floor+.73,34.33,3.49,.056,.21,0x666259)
 for(const h of [.42,.71,2.76])b(midX,floor+h,34.48,len,.012,.02,ink)
 b(53.05,floor+1.14,34.41,.98,2.28,.07,0xbfc6b2)
 for(const x of [52.56,53.54])b(x,floor+1.14,34.34,.064,2.28,.11,0x413e3c)
 for(const h of [.23,2.27])b(53.05,floor+h,34.34,1.04,.07,.11,0x413e3c)
 for(let i=0;i<sideCount;i++){
  const x=sideStart+i*sideRun/sideCount,h=floor+(i+1)*sideRise
  b(x-.004,h-sideRise/2,33.42,.012,sideRise,1.675,0x756a60)
  b(x-.012,h-.018,33.42,.027,.028,1.675,0x443d39)
 }
 // Daylight reaches the upper run from the open side of the well.
 const daylight=new PointLight(0xdceaff,12,5.4)
 daylight.position.set(39.68,floor+1.43,30.55)
 scene.add(daylight)
 for(const [x,y,z,intensity] of [[50.8,floor+1.95,33.67,1.2],[53.11,floor+2.41,33.42,6],[sideTop,floor+sideCount*sideRise+1.82,33.42,5]]){
  const light=new PointLight(0xfff4dc,intensity,4)
  light.position.set(x,y,z)
  scene.add(light)
 }
 for(const z of [33.1,33.74])b(midX,floor+2.73,z,len,.064,.031,ink)
 for(let j=0;j<25;j++)b(48.31+j*.236,floor+2.72,33.42,.036,.03,.68,iron)
 for(const x of [49.15,51.53,53.51])b(x,floor+2.89,33.42,.025,.32,.024,ink)
 const top=floor+sideCount*sideRise
 // 164050 00:53.5. A white return screens the north side. The
 // upstairs destination is unseen. Keep the far flight visual only.
 const fourth=floorY(3),end=sideEnd
 b(47.12,fourth+1.5,32.449,2.16,3,.342,0xe5e5db)
 b(46.1,fourth+1.5,32.33,.12,3,.58,0xe5e5db)
 b(47.91,fourth+.26,34.21,.84,.49,.48,0xb1aa97)
 b(47.91,fourth+.54,34.21,.89,.074,.51,0x645749)
 for(const z of [32.48,34.36])b((sideStart+end)/2,10.92,z,end-sideStart,7.04,.2,stone)
 for(const z of [32.55,34.49])b((48.2+sideStart)/2,fourth+1.56,z,sideStart-48.2,3.12,.14,z<33?0xc3c1b8:0x85857f)
 b((48.2+end)/2,14.36,33.42,end-48.2,.21,2.28,stone)
 for(let i=0;i<15;i++)b(48.33+i*.39,fourth+.002,33.51,.009,.004,1.77,0x57595a)
 for(let i=0;i<5;i++)b(midX,fourth+.002,32.76+i*.38,len,.004,.008,0x57595a)
 // Sloping underside leaves headroom over the existing third-floor flight.
 b(sideStart,10.69,33.42,.11,.44,2.26,stone)
 const [slab]=b((sideStart+sideTop)/2,fourth+.66,33.42,sideRun,.19,1.77,stone)
 slab.elements[1]=1.62
 for(let i=0;i<10;i++){
  const x=sideStart+(i+.5)*sideRun/10,h=fourth+(i+1)*.162
  b(x,h-.116,33.42,sideRun/10,.232,1.76,0x565754)
  b(x-.15,h-.012,33.42,.035,.024,1.76,0xaaa89b)
 }
 b((sideTop+end)/2,fourth+1.5,33.42,end-sideTop,.24,1.76,stone)
 b(end-.063,fourth+1.64,33.42,.126,3.28,1.9,0x454643)
 b(end-.14,fourth+2.52,33.42,.05,.98,1.43,0xbec9c7)
 for(const z of [33.08,33.76])b(end-.18,fourth+2.52,z,.044,1,.033,iron)
 hand(sideStart,32.69,sideTop,32.69,floor,top,-1)
 b(sideTop+.72,top+.88,32.69,1.44,.046,.046,iron)
 // 02:03.47. Only the head of the stairs is visible. The dark
 // recess and lighter vertical frames do not establish an exit.
 b(sideEnd-.055,top+1.42,33.42,.11,2.87,1.82,0x6d6b62)
 for(const z of [32.67,33.11,33.9,34.18]){
  b(sideEnd-.16,top+1.25,z,.12,2.5,.063,iron)
 }
 b(sideEnd-.17,top+2.48,33.42,.11,.074,1.65,iron)
 b(sideEnd-.13,top+1.21,34.04,.03,2.42,.21,0xe1decd)
 b(sideEnd-.13,top+1.21,32.88,.03,2.42,.36,0x454542)
 b(sideEnd-.19,top+.27,33.51,.085,.54,.19,0x978448)
 // A thin cap above the green board, skirting below the windows,
 // and a jamb at the change from frosted glazing to the stair.
 b(50.29,floor+2.34,32.43,4.14,.06,.12,iron)
 b(midX,floor+.059,34.45,len,.118,.083,0x353434)
 b(52.5,floor+1.42,34.381,.13,2.84,.17,stone)
 b(53.89,floor+1.46,32.47,.25,2.92,.23,0xe3dfd2)
 for(const h of [1.06,1.71])for(const x of [48.51,49.83,51.61])b(x,floor+h,32.488,.024,.024,.041,iron)
 b(53.11,floor+2.53,33.42,1.76,.07,.15,0xfff6de)
 b(sideStart+.09,floor+2.85,33.42,.28,.28,1.83,stone)
}

// 123342 00:56–01:07. The white link fence and the descending
// flight are separated by a solid return. The cooler faces east.
function secondTurn(b,y){
 const put=(x,h,z,w,t,d,c)=>b(x,y+h,z,w,t,d,c)
 const dark=0x39383b
 put(39.19,.55,31.95,.24,1.1,.87,stone)
 put(39.19,1.11,31.95,.26,.035,.89,tile)
 put(41.31,1.48,32.24,.44,2.96,.27,stone)
 put(41.06,1.49,32.315,.062,2.98,.064,0x656668)
 put(40.98,.88,32.34,.046,.046,.16,iron)
 put(41.14,.88,32.42,.36,.046,.046,iron)
 put(41.32,.88,32.397,.045,.046,.081,iron)
 for(const x of [41.025,41.45])put(x,1.36,32.39,.084,.124,.035,0xeee0c3)
 put(41.07,.008,33.43,.22,.016,2.24,0xbbb8af)
 // Cabinet, recessed fill bay and drip tray. Keep the corridor clear.
 put(41.89,.89,32.32,.66,1.78,.64,0x818487)
 put(42.234,1.12,32.32,.035,.97,.55,dark)
 put(42.26,1.37,32.32,.04,.22,.49,0xbbbcbb)
 put(42.284,1.49,32.32,.02,.045,.25,0xc23230)
 for(const z of [32.16,32.32,32.48]){
  put(42.29,1.36,z,.02,.06,.066,dark)
  put(42.295,1.22,z,.044,.08,.04,iron)
 }
 put(42.32,.8,32.32,.24,.09,.53,dark)
 put(42.32,.85,32.32,.19,.018,.47,iron)
 put(42.53,1.51,32.02,.09,3.02,.09,0xd45c20)
 for(const h of [.44,.68,.92,1.16])put(43.08,h,32.12,1.19,.035,.045,dark)
 put(43.64,.59,32.12,.05,1.18,.05,iron)
 for(let i=0;i<3;i++)put(43.45+i*.083,.55,32.29,.07,1.1,.35,i===1?iron:tile)
 for(const [x,z] of [[42.94,32.49],[36.42,32.42]]){
  put(x,.17,z,.32,.34,.32,x<39?dark:0x963c27)
  for(let i=0;i<8;i++){
   const a=i*2.4
   for(let j=1;j<=5;j++)put(x+j*.061*Math.sin(a),.32+j*(.09+i*.009),z+j*.046*Math.cos(a),.093,.119,.079,j%2?0x426137:0x638440)
  }
 }
}
