import {bays,bikeDoor,jambs,head,portalClear} from './portal.js'
import {westBay,cornerArc,streetDrop,turningGrade,terraceParts} from '../../environment/west-bay.js'
import * as T from 'three'
import {cornerScreen} from './corner-screen.js'

// World metres. 162848 01:27–01:46 shows the narrow ramp, drain and
// railing. 03:20 and 140322 constrain the car lane, not its gradient.
// 162848 01:34–42, 100416 00:10–17. Set out both runs from the
// inner portal. The level street approach is provisional, not part of either run.
export const portalX=westBay.portal
const carLip=portalX+1.5
const {walkStart,padStart,mirrorBase}=westBay,padEnd=mirrorBase.end
// 162848 01:41.25. The worn apron precedes the two steel grates.
export const bikeDrain={apron:.14,depth:.28,half:1.18}
function thresholdDrain(b,x,y,z){
 const {apron,depth,half}=bikeDrain
 const center=x+apron+depth/2,iron=0x474640
 b(x+apron/2,y-.08,z,apron,.16,half*2,0xaaa69d)
 b(x+.018,y+.001,z,.036,.002,half*2,0x726456)
 b(center,y-.116,z,depth,.088,half*2,0x1a1b19)
 for(const side of [-1,1]){
  b(center+side*(depth/2-.009),y-.036,z,.018,.072,half*2,iron)
  b(center,y-.036,z+side*(half-.009),depth,.072,.018,iron)
  const pitch=(half-.028)/32
  for(let i=0;i<32;i++)
   b(center,y-.026,z+side*(.01+(i+.5)*pitch),depth-.036,.052,.009,iron)
  for(const offset of [-.05,.05])
   b(center+offset,y-.013,z+side*half/2,.009,.022,half-.036,0x89877c)
 }
 b(center,y-.036,z,depth,.072,.02,0x858278)
}
// Set the approach in finished site elevations. At the B1 grate the
// terrain correction ends, and the shallow run visible from B1 begins.
const carEnd=-50.10
export const ramps=[
 {level:-1,z:47.8,half:1.35,start:padStart,end:westBay.drain,drop:3.1},
 {level:-2,z:40.8,half:3,start:carLip,end:carEnd,drop:6.2,lowerRun:carEnd-westBay.drain,lowerGrade:.15}
]
// Shared opening below the west stair. Only the exposed shoulder is
// wider here. Keep the existing through lane and its driving limits.
export const carOpening={west:-56.8,east:-53.48,north:36.03,south:43.64}
export function rampY(r,x){
 if(r.lowerRun){
  const split=r.end-r.lowerRun,rise=r.lowerRun*r.lowerGrade
  if(x>=split)return -r.drop+Math.max(0,r.end-x)*r.lowerGrade
  // westGrade is added once later to the mesh and the walker. Subtract
  // its rise here, otherwise a second slope break appears under the stairs.
  const t=Math.max(0,(x-r.start)/(split-r.start))
  const terrainGain=streetDrop*Math.max(0,(x-walkStart)/(split-walkStart))
  return -(r.drop-rise-streetDrop)*t-terrainGain
 }
 return -r.drop*Math.max(0,Math.min(1,(x-r.start)/(r.end-r.start)))
}
// The upper car ramp needs an independent opening until the slab soffit
// clears the lane. The B1 landing extends alongside that opening.
// The striped B2 lane has its own roof and markings, independent of the hedge.
const stripeEnd=-59.76
const breakHeight=rampY(ramps[1],walkStart)
const roofFraction=(-2.86-breakHeight)/(rampY(ramps[1],westBay.drain)-breakHeight)
export const carRoofStart=Math.max(walkStart+roofFraction*(westBay.drain-walkStart),stripeEnd+.3)
export function rampAt(x,z){
 return ramps.find(r=>x>=r.start&&x<=r.end&&Math.abs(z-r.z)<r.half-.24)
}
export function entryFree(level,x,z){
 // Return from the low walkway around the blue mirror.
 if(level===0){
  if(Math.abs(x-portalX)<.49&&z>=36.7&&z<=49.51)return portalClear(z)
  if(x>portalX-.4&&x<cornerArc.x&&z>cornerArc.z&&z<54.6&&
    Math.hypot(x-cornerArc.x,z-cornerArc.z)>cornerArc.r-.46)return false
  if(x<portalX+.64&&x>portalX-.4&&z>49.12&&z<54.6)return false
  if(x>=padStart-.24&&x<padEnd&&z>mirrorBase.lane-.24&&z<mirrorBase.path+.24)return false
  if(x>=portalX+.64&&x<padStart&&z>47.45&&z<53.53)return true
  if(x>=padStart&&x<padEnd-.24&&z>=mirrorBase.path+.24&&z<53.53)return true
  if(x>=padStart&&x<westBay.drain&&z>49.1&&z<51.93)return false
  if(x>=padStart&&x<westBay.drain&&z>=51.93&&z<53.53)return true
  if(x>portalX-.4&&x< -48.6&&z>=53.53&&z<54.6)return false
  if(Math.abs(x-portalX)<.46&&Math.abs(z-40.8)<.38)return false
 }
 for(const r of ramps){
  if(level===r.level&&x<r.end+.15){
   return x>=r.start-.16&&Math.abs(z-r.z)<r.half-.24
  }
  if(level!==0)continue
  if(x> -84.9&&x<r.start&&Math.abs(z-r.z)<r.half-.24){
   return true
  }
  if(x>=r.start&&x<r.end&&Math.abs(z-r.z)<r.half+.2)return false
 }
 // Keep the lower planter and its piers out of the raised walkway.
 if(level===0&&x>=ramps[0].start-.3&&x<=westBay.rampPier+.3&&z>49.11&&z<50.43)return false
 return null
}
export function entranceGeometry(scene,b,block){
 const grey=0x9c9990,steel=0x777363,ivory=0xe6e2db,violet=0x65578b
 // Use the same world-scale aggregate across both slabs and the grip strips.
 const pixels=new Uint8Array(256*256*4)
 let seed=173
 function noise(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return seed/4294967296
 }
 const coarse=Array.from({length:256},noise)
 for(let i=0;i<256*256;i++){
  const u=i%256/16,v=Math.floor(i/256)/16,x=Math.floor(u),y=Math.floor(v)
  const at=(a,b)=>coarse[(a%16)+16*(b%16)]
  const row=b=>at(x,b)*(1-u+x)+at(x+1,b)*(u-x)
  const stain=row(y)*(1-v+y)+row(y+1)*(v-y)
  const value=Math.min(255,100+95*noise()+90*stain-(noise()<.025?90:0))
  pixels.fill(value,i*4,i*4+3)
  pixels[i*4+3]=255
 }
 const grit=new T.DataTexture(pixels,256,256)
 grit.wrapS=grit.wrapT=T.RepeatWrapping
 grit.magFilter=T.LinearFilter
 grit.minFilter=T.LinearMipmapLinearFilter
 grit.generateMipmaps=grit.needsUpdate=true
 // Continuous sloping slab. Its top centre line shares the walking plane.
 function slope(r,x1,x2,z,width,offset,height,color){
  const split=r.lowerRun&&[walkStart,westBay.drain].find(u=>x1<u&&u<x2)
  if(split){
   slope(r,x1,split,z,width,offset,height,color)
   slope(r,split,x2,z,width,offset,height,color)
   return
  }
  const dy=rampY(r,x2)-rampY(r,x1),angle=Math.atan2(dy,x2-x1)
  const segments=1+[r.level===-2?walkStart:padStart,westBay.drain].filter(x=>x1<x&&x<x2).length
  const mesh=new T.Mesh(new T.BoxGeometry(Math.hypot(x2-x1,dy),height,width,segments),
    new T.MeshStandardMaterial({color,roughness:.87}))
  mesh.userData.driveSurface={lo:x1,hi:x2}
  mesh.rotation.z=angle
  mesh.position.set((x1+x2)/2+Math.sin(angle)*height/2,(rampY(r,x1)+rampY(r,x2))/2+offset-Math.cos(angle)*height/2,z)
  if(r.level===-2&&(color===0x908b82||color===0x534e51)){
   // 170957 00:42.75. Local daylight fades under the lip, without
   // lightening the entire underground lane or moving the driving plane.
   mesh.material.customProgramCacheKey=()=> 'rampOpening'
   mesh.material.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 rampPoint;\n'+s.vertexShader.replace('#include <worldpos_vertex>',`
     #include <worldpos_vertex>
     rampPoint=(modelMatrix*vec4(position,1.)).xyz;`)
    s.fragmentShader='varying vec3 rampPoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 p=rampPoint.xz;
     float spill=smoothstep(-56.85,-55.85,p.x)*(1.-smoothstep(-54.26,-53.37,p.x))
       *smoothstep(36.03,36.83,p.y)*(1.-smoothstep(43.33,44.1,p.y));
     outgoingLight+=spill*(diffuseColor.rgb*.46+vec3(.023,.021,.018));
     #include <opaque_fragment>`)
   }
  }
  if(color===0xaaa59b||color===0x908b82||color===0x534e51){
   const {position,uv}=mesh.geometry.attributes
   for(let i=0;i<uv.count;i++){
    const u=(x1+x2)/2+position.getX(i)*Math.cos(angle)
    uv.setXY(i,u/3,(z+position.getZ(i))/3)
   }
   mesh.material.map=grit
  }
  mesh.receiveShadow=mesh.castShadow=true
  scene.add(mesh)
 }
 for(const r of ramps){
  const {start:a,end:e,half:w,z,drop}=r,mid=(a+e)/2,len=e-a,car=r.level===-2
  slope(r,a,e,z,w*2,0,.16,car?0x908b82:0xaaa59b)
  b((portalX-.22+a)/2,-.07,z,a-portalX+.22,.14,2*w,car?grey:0xb1ada4)
  const {west,east,north:openNorth}=carOpening
  const edge=z-w
  if(car){
   slope(r,west,east,(openNorth+edge)/2,edge-openNorth,0,.16,0x908b82)
   slope(r,west,east,openNorth+.08,.16,.09,.1,0xc1b9aa)
   b((west+east)/2,-drop/2,openNorth-.09,east-west,drop,.18,ivory)
   for(const x of [west-.09,east+.09])b(x,-drop/2,(openNorth+edge)/2,.18,drop,edge-openNorth,ivory)
  }
  for(const s of [-1,1]){
   const side=z+s*(w+.09)
   if(car&&s===-1){
    for(const [l,h] of [[a,west],[east,e]]){
     b((l+h)/2,1.52-drop/2,side,h-l,drop+3.08,.18,grey)
     slope(r,l,h,z-w+.08,.16,.09,.1,0xc1b9aa)
    }
    continue
   }
   if(car){
    // The last run is open to the B1 guard. Only the low curb below
    // follows the slope here (162848 01:43 and 01:48).
    const end=ramps[0].end
    b((a+end)/2,-drop/2-.01,side,end-a,drop+.07,.18,grey)
    // Close the underside only. Keep the B1 sightline over the curb.
    const points=new T.Shape()
    points.moveTo(end,-drop-.1)
    for(const u of [end,e])points.lineTo(u,rampY(r,u))
    points.lineTo(e,-drop-.1)
    points.closePath()
    b(0,0,side-.09,1,1,1,grey,new T.ExtrudeGeometry(points,{depth:.18,bevelEnabled:false}))
   }
   if(car)slope(r,a,e,z+s*(w-.08),.16,.09,.1,0xc1b9aa)
   if(car)b(mid,1.52,side,len,3.08,.18,grey)
  }
  if(car){
   b(e+.12,-drop-.018,z,.24,.036,2*w,0x373839)
   for(let i=-w+.06;i<w;i+=.047)b(e+.12,-drop-.005,z+i,.24,.017,.014,steel)
   // 01:43: dark transverse strips end immediately before the drain.
   // The visible bands cover approximately 35% of the pitch.
   const pitch=.42,grip=pitch*.35
   for(let x=e-.51;x>a+.12;x-=pitch){
    const extra=x>=west&&x+grip<=east?edge-openNorth:0
    slope(r,x,x+grip,z-extra/2,5.68+extra,.007,.01,0x534e51)
   }
   for(let x=a+.5;x<stripeEnd-1.2;x+=2.4)slope(r,x,x+1.2,z,.09,.014,.012,0xebe1ad)
   for(const s of [-1,1])slope(r,a,stripeEnd,z+s*2.64,.08,.017,.012,ivory)
   for(let x=a+3.85;x< -41.16;x+=2.65){
    // The beam grid continues over the flat aisle beyond the drain.
    // The covered approach meets the garage soffit at the B1 landing.
    // The B1 drain is not the headroom datum for the car lane.
    const underside=rampY(r,x-.14)>-2.86?3.12:-.285
    const h=underside-.145
    const trim=x>=west&&x<=east?carOpening.south-edge:0
    b(x,h,z+trim/2,.28,.29,5.96-trim,grey)
    b(x,h-.17,z,.12,.065,1.24,0xfffce7)
   }
   // Daylight spilling through the street opening along the upper ramp.
   const daylight=new T.PointLight(0xffeedc,46,18,1.7)
   daylight.position.set(a+10,rampY(r,a+10)+2.24,z)
   scene.add(daylight)
   // Close the underground ceiling beyond the entrance building.
   const ceilingEnd=carRoofStart
   b((portalX+ceilingEnd)/2,3.23,z,ceilingEnd-portalX,.22,6.02,grey)
   continue
  }
  // 162848 01:29–01:36. A deep horizontal reveal with a perforated
  // back ends at a solid web. Only the second reveal contains a pipe.
  // 170957 02:09.85: slot spans ~4.5 open leaves (west343-span.py).
  const north=z-w,gate=portalX,leafEnd=gate+1.45
  const firstEnd=leafEnd+4.95,web=firstEnd+.35,screenEnd=web+.35
  const span=(l,h,y,depth,height,thickness,color=grey)=>
   b((l+h)/2,y,north-depth,h-l,height,thickness,color)
  function holes(l,h,bottom,top,depth){
   const cols=Math.round((h-l)/.162),rows=Math.round((top-bottom)/.162)
   for(let i=0;i<=cols;i++)b(l+i*(h-l)/cols,(top+bottom)/2,north-depth,.062,top-bottom,.148,grey)
   for(let i=0;i<=rows;i++)span(l,h,bottom+i*(top-bottom)/rows,depth,.063,.15)
  }
  span(gate,a,.17,.18,.34,.36)
  span(gate,a,.945,.18,.57,.36)
  // 170957 02:07–10. One course of grille behind the recess, from
  // the open leaf across the turning apron and down the first run.
  span(gate,leafEnd,.5,.18,.32,.36)
  holes(gate,web-.275,1.23,3.21,.15)
  span(gate,screenEnd,3.31,.23,.2,.5)
  span(gate,screenEnd,1.65,.61,3.35,.08,0x252421)
  for(let j=0;j<3;j++)span(leafEnd,screenEnd,1.25+j*.029,-.012,.024,.029,steel)
  // 170957 02:14–17. Leave the last bay above the drain open.
  const arcadeStart=web
  span(screenEnd,e-2.48,1.95,.295,2.82,.33)
  span(e-2.48,e,.76,.295,.44,.33)
  const seam=westBay.rampPier-westBay.pier/2
  b((firstEnd+seam)/2,3.55,z,seam-firstEnd,.3,3.66,grey)
  // The ladder tray is visible through the upper bay, above the low lintel.
  for(const offset of [-.16,.16])b((arcadeStart+e)/2,2.85,z+offset,e-arcadeStart,.085,.045,steel)
  for(let u=arcadeStart;u<e;u+=.24)b(u,2.82,z,.029,.036,.33,steel)
  for(let u=arcadeStart+.42;u<e;u+=1.8)
   for(const offset of [-.16,.16])b(u,3.12,z+offset,.018,.56,.018,steel)
  // Deep reveal under the long coping, with a return at the first post.
  const pipeEnd=e-1.14
  // A continuous four-sided section avoids visible steps at grazing angles.
  function wall(l,h,centerZ,thick,lower,upper,color=grey){
   const shape=new T.BoxGeometry()
   const pos=shape.attributes.position
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)<0?l:h
    pos.setY(i,pos.getY(i)<0?lower(x):upper(x))
   }
   shape.computeVertexNormals()
   b((l+h)/2,0,centerZ,h-l,1,thick,color,shape)
  }
  const floor=x=>rampY(r,x)-.16
  // 100416 00:12–14. Check the opposite post independently from the reveal.
  // The upper and lower edges follow the break in grade at the mirror pad.
  const grade=x=>rampY(r,x)
  wall(a,firstEnd,north-.095,.19,floor,x=>grade(x)+.34)
  wall(a,firstEnd,north-.095,.19,x=>grade(x)+.66,()=>1.23)
  wall(a,firstEnd,north-.61,.08,floor,()=>.66,0x252421)
  for(const [l,h,count] of [[leafEnd,a,6],[a,firstEnd,21]]){
   for(let i=0;i<count;i++){
    const u=l+i*(h-l)/count
    b(u,grade(u)+.50,north-.236,.067,.32,.09,0x676460)
   }
   for(const y of [.38,.62])
    wall(l,h,north-.236,.09,x=>grade(x)+y-.04,x=>grade(x)+y+.04,0x676460)
  }
  wall(firstEnd,screenEnd,north-.21,.42,floor,()=>1.23)
  // 162848 01:34.4. The second opening is taller. The main is mostly
  // hidden by the near lip, with the return visible at the downhill end.
  const sill=x=>grade(x)+.36+.42*(x-screenEnd)/(e-screenEnd)
  const pipeY=x=>sill(x)-.23+.22*(x-screenEnd)/(pipeEnd-screenEnd)
  wall(screenEnd,e,north-.16,.32,floor,sill)
  // A continuous coping under both signs, without a step at the divider.
  const capY=x=>1.23-.59*(x-screenEnd)/(e-screenEnd)
  wall(screenEnd,e,north-.21,.42,x=>grade(x)+1.22,capY)
  wall(screenEnd,e,north-.61,.08,floor,()=>.64,grey)
  for(const x of [screenEnd+.08,e-.12])
   b(x,grade(x)+.79,north-.28,.15,.92,.56,grey)
  for(let u=screenEnd+.42;u<pipeEnd;u+=.88)
   b(u,pipeY(u),north-.505,.046,.166,.13,steel)
  const pipe=new T.CylinderGeometry(.068,.068,1,12)
  const joint=new T.Vector3(pipeEnd,pipeY(pipeEnd),north-.405)
  function tube(p,q){
   const v=q.clone().sub(p),c=p.clone().lerp(q,.5)
   const m=b(c.x,c.y,c.z,1,v.length(),1,0xb73928,pipe)[0]
   m.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())).scale(new T.Vector3(1,p.distanceTo(q),1)).setPosition(c)
  }
  tube(new T.Vector3(screenEnd,pipeY(screenEnd),north-.405),joint)
  tube(joint,joint.clone().setZ(north-.59))
  b(pipeEnd,joint.y,north-.557,.186,.186,.046,steel,new T.CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2))
  b(e-.6,rampY(r,e-.6)+1.02,north-.54,.18,.15,.09,ivory)
  b(gate+.11,.77,north+.05,.24,1.54,.12,steel)
  // 01:36.35: the portal has a low upstand, with an open arcade behind.
  // The warning sign belongs on the left pier, clear of the opening.
  const pier=north+.015
  b(e-.05,.14,z,.46,.56,2.94,grey)
  b(e+.12,.425,z,.17,.018,2.95,steel)
  block(e-.05,z,.46,2.94)
  // The south edge shares the west bay pier, not a second arcade.
  for(const [x,pier] of [[arcadeStart,north-.285],[e,north+.015]]){
   b(x,1.72,pier,.55,3.44,.56,grey)
   block(x,pier,.55,.56)
   b(x,3.14,z,.54,.43,3.68,grey)
   for(let j=1;j<6;j++)b(x,j*.565,pier,.556,.012,.566,steel)
  }
  for(let i=0;i<3;i++)
   wall(screenEnd,e-.27,north+.012,.029,x=>capY(x)+.008+i*.029,x=>capY(x)+.032+i*.029,steel)
  b(e-.37,1.98,north-.038,.043,2.81,.043,steel)
  const notice=document.createElement('canvas')
  notice.width=192;notice.height=512
  const pen=notice.getContext('2d')
  pen.fillStyle='#efce52';pen.fillRect(0,0,192,512)
  pen.fillStyle='#953737';pen.font='bold 50px sans-serif';pen.textAlign='center'
  for(const [i,words] of ['學習生活秩序','重視交通安全'].entries()){
   Array.from(words).forEach((ch,j)=>pen.fillText(ch,137-i*82,62+j*57))
  }
  pen.fillStyle='#373239'
  for(const x of [52,137])pen.fillRect(x-16,445,32,30)
  pen.fillRect(48,417,94,22);pen.fillRect(43,385,21,45)
  const texture=new T.CanvasTexture(notice);texture.colorSpace=T.SRGBColorSpace
  const panel=new T.Mesh(new T.PlaneGeometry(.43,1.15),new T.MeshBasicMaterial({map:texture}))
  panel.position.set(e-.283,1.34,pier);panel.rotation.y=-Math.PI/2;scene.add(panel)
  // 170957 02:14.8. The near notice faces the lane, not the shutter.
  const placard=document.createElement('canvas')
  placard.width=192;placard.height=512
  const ink=placard.getContext('2d')
  ink.fillStyle='#e5c445';ink.fillRect(0,0,192,512)
  ink.fillStyle='#394438';ink.font='bold 59px sans-serif';ink.textAlign='center'
  for(const [i,words] of ['學生行路單行走','不並肩來不攜手'].entries())
   Array.from(words).forEach((ch,j)=>ink.fillText(ch,136-i*81,62+j*66))
  const print=new T.CanvasTexture(placard);print.colorSpace=T.SRGBColorSpace
  const warning=new T.Mesh(panel.geometry,new T.MeshBasicMaterial({map:print}))
  warning.position.set(web,2.01,north+.002)
  scene.add(warning)
  // The coping ends near the midpoint of the opening at 01:38.95.
  // 170957 02:14–18 and 162848 01:35–38: the south post stays
  // in front after passing the north sign. The bed starts beyond it.
  const post=westBay.rampPier,bed=post+westBay.pier/2
  // The raised mirror pad forms the upper return. Only the lower
  // side of the post carries the planted trough (100416 00:12–16).
  const corner=post-westBay.pier/2
  const coping=x=>grade(x)+1.02
  // The street bed stays high behind the low coping approaching the post.
  const lipY=x=>.36-(x-padEnd)*.26
  wall(padEnd,corner,z+w+.48,.96,floor,lipY)
  wall(padEnd,corner,z+w+.10,.20,lipY,x=>lipY(x)+.025)
  wall(padEnd,corner,z+w+.88,.16,lipY,()=>.36)
  wall(corner,bed,z+w+.27,.54,floor,()=>coping(post))
  wall(bed,e,z+w+.085,.17,floor,coping)
  wall(bed,e,z+w+.195,.39,x=>coping(x)-.085,x=>coping(x)+.02)
  wall(bed,e,z+w+.56,.76,x=>coping(x)-.48,coping,0x554735)
  wall(bed,e,z+w+.97,.15,x=>coping(x)-.48,()=>.42)

  b(post,3.19,z+.76,.52,.47,2.14,grey)
  for(const x of [post,e]){
   b(x,(3.44+coping(x))/2,49.42,westBay.pier,3.44-coping(x),westBay.pier,grey)
   block(x,49.42,westBay.pier,westBay.pier)
   for(let j=-2;j<=5;j++)if(j*.565>coping(x))b(x,j*.565,49.42,westBay.pier+.006,.012,westBay.pier+.006,steel)
  }
  // Bed below the field-side edge of the street walk.
  const clump=new T.IcosahedronGeometry(1,1)
  for(let i=0;bed+.23+i*.22<e-.44;i++){
   const x=bed+.23+i*.22
   for(let j=0;j<7;j++){
    const phase=i*7+j
    b(x+.105*Math.cos(phase*3.12),coping(x)+.23+.12*Math.sin(phase*3.7),z+w+.59+.14*Math.cos(phase*2.4),.24,.213,.22,[0x425d38,0x567a41,0x58703e,0x63804b][phase%4],clump)
   }
  }
  for(const s of [-1,1])b(e,-1.44,z+s*1.31,.46,3.4,.22,grey)
  const crown=2.66-drop
  b(e,crown+.135,z,.52,.27,2.75,0xb3aba0)
  b(e-.28,crown+.135,z,.07,.25,2.73,steel)
  for(const side of [-1,1]){
   b(e-.29,crown-1.33,z+side*1.302,.063,2.66,.055,steel)
   b(e-.296,crown+.024,z+side*.73,.07,.043,1.1,ivory)
  }
  b(e-.32,crown+.135,z,.019,.24,.216,0xd4cbb9)
  thresholdDrain(b,e,-drop,z)
  // Solid cheeks bridge the gap from the jambs to the underground slab.
  const run=bikeDrain.apron+bikeDrain.depth
  for(const side of [-1,1])
   b(e+run/2,-drop-.08,z+side*(w+bikeDrain.half)/2,run,.16,w-bikeDrain.half,grey)
  for(const s of [-1,1])b(e-.322,crown+.135,z+s*1.356,.026,.25,.043,ivory)
  b(e-.34,crown+.135,z,.026,.2,.33,ivory)

  // 170957 02:22–02:30. A bright first bay beyond the drain.
  const lamp=new T.PointLight(0xfff3da,16,8,2)
  lamp.position.set(e+1.5,-.95,z)
  scene.add(lamp)
  // Longitudinal fluorescent fixtures are mounted on the garage side.
  // Slab and portal past the low lintel.
  b(e+1,-.14,z,2,.26,2.75,grey)
  b(e+1,-1.56,z+1.36,2,3,.18,0xbec5b8)
 }
 // The B1 curtain moves independently. Retain fascia, jambs, upper bars.
 for(const [lo,hi] of jambs){
  const z=(lo+hi)/2
  b(portalX,head/2,z,.45,head,hi-lo,grey)
  block(portalX,z,.45,hi-lo)
  if(hi-lo>.5)for(let i=1;i<7;i++)b(portalX-.227,i*.58,z,.009,.012,hi-lo,0x696861)
 }
 for(const {z,span,width,height} of bays){
  b(portalX,(head+height)/2,z,.37,head-height,span,0xb7b9b5)
  b(portalX-.22,3.51,z,.07,.25,.42,0x332e34)
  for(const side of [-1,1]){
   b(portalX-.05,height/2,z+side*(span+width)/4,.29,height,(span-width)/2,steel)
   b(portalX-.262,3.51,z+side*.045,.013,.112,.014,0xdd4947)
   b(portalX-.262,3.51+side*.056,z,.013,.014,.10,0xdd4947)
  }
  for(let j=1;j<3;j++)b(portalX-.19,height+j*.21,z,.016,.014,span,steel)
 }
 const panelZ=(jambs[2][0]+jambs[2][1])/2
 b(portalX-.23,1.93,panelZ,.05,.78,1.14,ivory)
 const sign=document.createElement('canvas');sign.width=512;sign.height=288
 const ctx=sign.getContext('2d')
 ctx.fillStyle='#eeeae5';ctx.fillRect(0,0,512,288)
 ctx.textAlign='center';ctx.fillStyle='#253e65';ctx.font='bold 83px sans-serif'
 ctx.fillText('車輛出入口',256,108);ctx.fillText('請勿停車',256,210)
 ctx.font='41px sans-serif';ctx.fillText('家齊高中',394,267)
 const tex=new T.CanvasTexture(sign);tex.colorSpace=T.SRGBColorSpace
 const board=new T.Mesh(new T.PlaneGeometry(1.10,.74),new T.MeshBasicMaterial({map:tex}))
 board.position.set(portalX-.265,1.93,panelZ);board.rotation.y=-Math.PI/2;scene.add(board)
 b(portalX-.26,1.29,panelZ,.09,.34,.25,steel)
 b(portalX-.31,1.29,panelZ,.04,.22,.14,ivory)
 b(portalX-.35,2.81,panelZ+.17,.26,.46,.52,0xc9bc8c)
 b(portalX-.24,2.88,49.06,.027,.46,.06,steel)
 b(portalX-.33,2.79,49.06,.17,.19,.2,0xaf2128)
 b(portalX-.24,1.81,49.03,.028,.28,.36,ivory)
 // Build after the overhead clearance cut so the walking surface,
 // drainage bars and the low fence plinth stay above the original paving.
 // 170957 02:03. The mirror is on the inside of the two right turns.
 const entryEdge=portalX+.23,apron=padStart-entryEdge
 b((entryEdge+walkStart)/2,.035,51.72,walkStart-entryEdge,.07,4.44,grey)
 const turn=new T.BoxGeometry()
 const vertices=turn.attributes.position
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i)>0?padStart:walkStart,z=vertices.getZ(i)>0?mirrorBase.path:49.5
  vertices.setY(i,(vertices.getY(i)>0?.07:0)+turningGrade(x,z))
 }
 turn.computeVertexNormals()
 const [patch]=b((walkStart+padStart)/2,0,(49.5+mirrorBase.path)/2,padStart-walkStart,1,mirrorBase.path-49.5,grey,turn)
 b((walkStart+padEnd)/2,.035,(mirrorBase.path+51.84)/2,padEnd-walkStart,.07,51.84-mirrorBase.path,grey)
 terraceParts.add(patch)
 const [threshold]=b((entryEdge+padStart)/2,0,49.15,apron,.07,.7,grey)
 threshold.elements[9]=.07
 const grateStart=portalX+.51,grateEnd=padStart-.16
 const bars=Math.round((grateEnd-grateStart)/.043)
 b((grateStart+grateEnd)/2,.073,49.56,grateEnd-grateStart,.015,.31,0x443f38)
 for(let j=0;j<bars;j++)b(grateStart+(j+.5)*(grateEnd-grateStart)/bars,.088,49.56,.018,.019,.3,steel)
 // 162848 01:28. Two drops from the door jamb to the first fin.
 // The sill projects on the footpath side all the way to the return.
 const reveal=bikeDoor.hi+1.06,slotStart=cornerArc.slot
 b(portalX+.33,.246,(reveal+slotStart)/2,.252,.35,slotStart-reveal,grey)
 for(const [lo,hi,h] of [[49.51,50.12,2.29],[50.12,50.73,2.08],[50.73,slotStart,1.91]]){
  const jamb=lo<reveal
  const base=jamb?0:.421
  b(portalX+(jamb?.205:.33),(base+h)/2,(lo+hi)/2,jamb?.36:.24,h-base,hi-lo,grey)
 }
 cornerScreen(scene,b,grey,steel)
 // One level plinth across both grades. The ramp drops away from
 // its lane face, while the pedestrian paving climbs on the other side.
 const {lane,path,pole,top}=mirrorBase
 const padX=(padStart+padEnd)/2
 block(padX,(lane+path)/2,padEnd-padStart,path-lane)
 const offset=top-.36-streetDrop
 function fixed(x,y,...args){
  const item=b(x,y+offset,...args)
  terraceParts.add(item[0])
  return item
 }
 // Extend the footing below the downhill end of the lane slab.
 const depth=top+.16+(ramps[0].drop-streetDrop)*(padEnd-padStart)/(westBay.drain-padStart)
 fixed(padX,.36-depth/2,(lane+path)/2,padEnd-padStart,depth,path-lane,grey)
 fixed(padX,.361,(lane+path)/2,padEnd-padStart-.22,.009,path-lane-.25,0x85827b)
 fixed(padStart+.34,.374,path-.33,.42,.025,.288,steel)
 for(let j=0;j<10;j++)fixed(padStart+.16+j*.04,.39,path-.33,.017,.008,.281,grey)
 // 100416 00:15.70: a rounded skirt carries the flared post.
 // Radius and height in metres from the plinth surface.
 const shoe=new T.LatheGeometry([[.405,0],[.40,.023],[.38,.053],[.34,.074],
  [.28,.081],[.212,.081],[.20,.095],[.164,.115],[.10,.14],[.077,.168],
  [.068,.21],[.068,.69],[0,.69]].map(([r,y])=>new T.Vector2(r,y)),32)
 fixed(westBay.mirror,.36,pole,1,1,1.1,0x91afca,shoe)
 const round=new T.CylinderGeometry(1,1,1,24)
 for(const dx of [-.12,.12])for(const dz of [-.12,.12])
  fixed(westBay.mirror+dx,.48,pole+dz,.023,.024,.023,steel,round)
 fixed(westBay.mirror,1.98,pole,.13,1.96,.13,0x93a9b0,round)
 const disk=round.clone().rotateZ(Math.PI/2)
 fixed((westBay.mirror),2.96,pole,.14,.5,.5,grey,disk)
 fixed((westBay.mirror+.08),2.96,pole,.022,.445,.445,0x91a3a5,disk)
 // 170957 02:12–18. Looking downhill the screen is on the left.
 // The mirror stands beside the open hedge, without a second screen.
 // 170957 02:05–10. The north leaf rests against the grille.
 const hinge=portalX+.35,edge=portalX+1.45,plane=bikeDoor.lo+.127
 b((hinge+edge)/2,1.12,plane,edge-hinge,2.2,.058,0x202d39)
 for(const x of [hinge,edge])b(x,1.12,plane,.038,2.22,.069,0x152431)
 for(const y of [.025,2.215])b((hinge+edge)/2,y,plane,edge-hinge,.035,.069,0x152431)
 for(const y of [.21,1.12,2.03])b(hinge-.026,y,plane+.025,.032,.115,.036,steel)
 b(edge-.11,1.065,plane+.043,.062,.18,.032,steel)
 b(edge-.17,1.055,plane+.084,.17,.021,.025,0xb2b0aa)
 // 100416 00:15.8. The blue panel directly abuts the shutter guide.
 const leaf=bikeDoor.hi+.53,face=westBay.door
 b(face,1.17,leaf,.08,2.2,1.06,0x303c49)
 b(face+.048,1.51,leaf-.06,.014,.19,.35,ivory)
 for(const side of [-1,1])b(face+.02,1.17,leaf+side*.53,.103,2.25,.055,0x202c38)
 b(face+.012,2.28,leaf,.096,.065,1.1,0x202c38)
 b(face+.048,1.26,leaf+.24,.038,.69,.036,steel)
 b(face+.064,1.85,leaf+.64,.12,.21,.19,0x88826a)
 b(face+.045,1.01,leaf+.64,.037,1.51,.038,steel)
 // Paired conduit elbows enter the wall below the switch box.
 for(const [h,offset] of [[.174,.65],[.229,.74]]){
  const end=leaf+offset
  b(portalX+.51,(h+.52)/2,end,.033,.52-h,.033,steel)
  b(portalX+.51,h,(end+slotStart)/2,.033,.03,slotStart-end,steel)
 }
}
