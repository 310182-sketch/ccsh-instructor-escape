import {yongfu} from './southwest.js'
import {approach} from '../routes/west-profile.js'
import {westBay} from "./west-bay.js"
import {siwei,siweiHeight} from '../buildings/west/siwei.js'
import * as T from 'three'
import {coreX,coreZ,wellHalf,wellDepth} from '../routes/stairway.js'
import {courtEquipment,eastFlags} from '../environment/court-equipment.js'
import {pavingHeight} from '../environment/walk-details.js'
import {trackRampHeight,linkHeight,westStart} from '../routes/west-link.js'

export function buildCourt({deckBox,scene,front,light,box,white,block,plazaHeight,metal,stone}){
 // Keep the gate, hall and lift on one datum. Lower the entire playing surface.
 // Seven main risers and the shallow trackside lip seen in 16:27 at 10.2s.
 const stairCount=7,stepRise=.14,stepRun=.32,lip=.075,drop=stepRise*stairCount+lip
 const foot=28.64,stepStart=foot+.58,headZ=stepStart+stepRun*stairCount
 const stairLeft=8.2,stairRight=16.8,stairX=(stairLeft+stairRight)/2,stairW=stairRight-stairLeft
 const gradeX=[-52,-47.5,stairRight,stairRight+.04,41.9,42,43.5,44],gradeZ=[-22,-14.1,foot,headZ]
 function grade(x,z){
  if(x>stairRight&&x<42&&z>=foot&&z<headZ)return -drop
  return -drop*Math.max(0,Math.min(1,(x+52)/4.5,(44-x)/.5,(z+22)/7.9,(headZ-z)/(headZ-foot)))
 }
 // Split paving and joints around the lowered court, retaining the stairwell cut.
 function paving(x,y,z,w,h,d,col){
  const l=x-w/2,r=x+w/2,n=z-d/2,s=z+d/2
  function part(a,b,c,e){if(c>a&&e>b)deckBox((a+c)/2,y,(b+e)/2,c-a,h,e-b,col)}
  part(l,n,r,Math.min(s,-22));part(l,Math.max(n,headZ),r,s)
  part(l,Math.max(n,-22),Math.min(r,-52),Math.min(s,headZ))
  part(Math.max(l,44),Math.max(n,-22),r,Math.min(s,headZ))
 }
 paving(0,-.15,0,650,.15,650,0xbfcab0)
 const midX=(yongfu.kerb+81)/2,spanX=81-yongfu.kerb
 paving(midX,-.06,0,spanX,.11,124,0xd4cbb9)
 for(let i=-68;i<81;i+=3)paving(i,.002,0,.018,.003,124,0xa79f92)
 for(let i=-60;i<61;i+=3)paving(midX,.002,i,spanX,.003,.018,0xa79f92)
 const groundVertices=[]
 for(let i=0;i<gradeX.length-1;i++)for(let j=0;j<3;j++){
  const a=gradeX[i],b=gradeX[i+1],c=gradeZ[j],d=gradeZ[j+1]
  // Cut the sloping terrain under the steps so it cannot cover their noses.
  if(j===2&&i===1){
   const q=stairLeft
   // The court apron is a triangle mesh, so the box slab cutter cannot
   // remove its intersection with the B1 cross flight. Split at the well.
   const west=coreX-wellHalf,east=coreX+wellHalf,north=coreZ-wellDepth
   function slope(l,r,south){
    const y=grade(l,south)
    groundVertices.push(l,-drop,c,l,y,south,r,-drop,c,r,-drop,c,l,y,south,r,y,south)
   }
   // Split out the trackside ramp and taper the tunnel approach.
   for(const [l,r] of [[a,approach.right],[approach.right,-29.4]]){
    for(const [n,s] of [[c,approach.toe],[approach.toe,d]]){
     if(l===a&&n===approach.toe)continue // sloped deck owns this area
     const h=(x,z)=>l===a?(z===c?-drop:approach.low):z<d?-drop:grade(x,z)
     groundVertices.push(l,h(l,n),n,l,h(l,s),s,r,h(r,n),n,r,h(r,n),n,l,h(l,s),s,r,h(r,s),s)
    }
   }
   slope(-29.4,west,d)
   slope(west,east,north)
   slope(east,q,d)
   groundVertices.push(q,-drop,c,q,-drop,d,b,-drop,d,q,-drop,c,b,-drop,d,b,-drop,c)
   continue
  }
  if(j===2&&i===3){groundVertices.push(a,-drop,c,a,-drop,d,b,-drop,d,a,-drop,c,b,-drop,d,b,-drop,c);continue}
  if(i===0&&j===2){
   // End the side paving at the passage instead of cutting through its floor.
   const l=approach.left
   for(const [x,z] of [[a,c],[a,d],[l,d],[a,c],[l,d],[l,c],[l,c],[l,approach.toe],[b,approach.toe],[l,c],[b,approach.toe],[b,c]])
    groundVertices.push(x,x===a?-.005:z===c?-drop:approach.low,z)
   continue
  }
  const pts=[[a,c],[a,d],[b,d],[b,c]]
  if(i===gradeX.length-2&&j===0)pts.push(pts.shift())
  for(const id of [0,1,2,0,2,3]){
   const [u,v]=pts[id];groundVertices.push(u,grade(u,v)-.005,v)
  }
 }
 const courtBase=new T.BufferGeometry()
 courtBase.setAttribute('position',new T.Float32BufferAttribute(groundVertices,3))
 courtBase.computeVertexNormals()
 const apron=new T.Mesh(courtBase,new T.MeshStandardMaterial({color:0xd4cbb9}))
 apron.receiveShadow=true;scene.add(apron)
 front(0,.012,56,25,.014,12,0xb97e69)
 for(let i=-25;i<=25;i++)front(i*.5,.022,56,.012,.005,12,light)
 for(let i=0;i<24;i++)front(0,.023,50+i*.5,25,.005,.012,light)
 box(midX,-.02,72,spanX,.04,20,0x555554)
 for(let i=0;i<12;i++)front(12,.026,63+i*1.5,5,.01,.66,white)
 const track=document.createElement('canvas');track.width=2048;track.height=1024
 const a=track.getContext('2d')
 // Define the tangent points in metres. The texture has unequal X and Z texel scales.
 const fieldW=91,fieldD=42.6,fieldX=-2,fieldZ=7.2
 const radius=fieldD/2,tangent=fieldW/2-radius,px=track.width/fieldW,pz=track.height/fieldD
 // Six painted lanes, plus a narrow drain apron, and a south straight past both bends.
 // Metres are estimates, not certified race distances.
 const laneCount=6,laneWidth=1.03,outerMargin=.11,trackBand=outerMargin+laneCount*laneWidth+.38
 const straightWest=westStart.edge,straightEast=41
 const sx0=1024+(straightWest-fieldX)*px,sx1=1024+(straightEast-fieldX)*px
 // 121318 #6 and 140832 #158, joint ground-plane fit. Keep the
 // stadium independent: no evidence for changing its radii here.
 const courtHalf=13.05,sideHalf=7.461,shortGap=1.135
 const courtCenters=[-8.048,7.352,23.902].map(x=>1024+(x-fieldX)*px)
 function stadium(ctx,inset){
  const r=radius-inset
  ctx.beginPath();ctx.moveTo(-tangent,-r);ctx.lineTo(tangent,-r)
  ctx.arc(tangent,0,r,-Math.PI/2,Math.PI/2)
  ctx.lineTo(-tangent,r);ctx.arc(-tangent,0,r,Math.PI/2,3*Math.PI/2);ctx.closePath()
 }
 function oval(inset,col,fill=true){
  a.save();a.translate(track.width/2,track.height/2);a.scale(px,pz)
  stadium(a,inset);a.fillStyle=a.strokeStyle=col;a.lineWidth=.105
  fill?a.fill():a.stroke();a.restore()
 }
 function distanceToAxis(x,y){
  return Math.hypot(Math.max(0,Math.abs(x-1024)/px-tangent), (y-512)/pz)
 }
 // Northern half of the west curve. The outside is shaded paving,
 // with a strip of green immediately beside the first painted edge.
 a.save()
 a.translate(1024,512);a.scale(px,pz)
 const bendShade=a.createRadialGradient(-tangent,0,radius,-tangent,0,radius+9)
 for(const [stop,tone] of [[0,'#7d815b'],[.12,'#85845e'],[.16,'#817e69'],[.35,'#888377'],[1,'#888377']])
  bendShade.addColorStop(stop,tone)
 a.fillStyle=bendShade;a.fillRect(-fieldW/2,-radius,radius,radius)
 a.restore()
 oval(0,'#ac5050')
 oval(trackBand,'#918576')
 a.fillStyle='#ac5050'
 a.fillRect(sx0,1024-trackBand*pz,sx1-sx0,trackBand*pz)
 let grain=137
 function noise(){return (grain=grain*16807%2147483647)/2147483647}
 for(let i=0;i<60000;i++){
  const x=noise()*2048,y=noise()*1024
  if(distanceToAxis(x,y)<radius-trackBand){
  a.fillStyle=i%2?'#b39d84a0':'#70775280';a.fillRect(x,y,4,3)
  }}
 a.save()
 a.translate(1024,512);a.scale(px,pz);stadium(a,trackBand);a.clip()
 for(let i=0;i<410;i++){
  const x=noise()*78-39,y=noise()*30-15,r=.25+noise()*2.3
  const g=a.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,i%3?'#e3c9ad65':'#62705160');g.addColorStop(1,'#aa996000')
  a.fillStyle=g;a.fillRect(x-r,y-r,2*r,2*r)
 }
 // Thin grass fringe along the inside bend, fading into worn earth.
 for(let i=0;i<6;i++){
  a.strokeStyle='#65764c26';a.lineWidth=.4+i*.24;a.stroke()
 }
 a.restore()
 // 121318 0–17 and 140832 158–174: a continuous playing surface
 // follows the inside of the east bend, including the back-to-back goals.
 a.save()
 a.translate(1024,512);a.scale(px,pz);stadium(a,trackBand);a.clip()
 // 140832 #158: west apron extends beyond the end of the blue lines.
 const westApron=-18.74-fieldX
 a.fillStyle='#91b689';a.fillRect(westApron,-radius,fieldW,fieldD)
 a.beginPath();a.rect(westApron,-radius,fieldW,fieldD);a.clip()
 // Broad, irregular patches of wear on the green surfacing.
 for(const [x,z,size] of [[-2.69,12.43,1.3],[14.6,1.12,1.5],[-1.08,6.06,.75],[-10.63,-.23,.64],[3.26,17.41,.82]]){
  for(let j=0;j<11;j++){
   const u=x-fieldX+size*Math.sin(5*j)*.72,v=z-fieldZ+size*Math.sin(2*j)*.46,r=size*(.32+.06*(j%5))
   const wear=a.createRadialGradient(u,v,0,u,v,r)
   wear.addColorStop(0,'#473f4352');wear.addColorStop(1,'#65555400')
   a.fillStyle=wear;a.fillRect(u-r,v-r,2*r,2*r)
  }
 }
 a.restore()
 a.strokeStyle='#fbf3da';a.lineWidth=2
 const goals=[]

 for(const cx of courtCenters){
  const split=cx===courtCenters[2]
  for(const s of [-1,1]){
  const cy=split?512+s*shortGap*pz:512+s*courtHalf*pz
  const dir=split?s:-s
  a.save();a.translate(cx,cy);a.scale((split?.8:1)*sideHalf*px/170,dir)
  const length=split?210:courtHalf*pz

  a.fillStyle='#b95861';a.fillRect(-56,0,112,131)
  a.strokeRect(-170,0,340,length);a.strokeRect(-56,0,112,131)
  function arc(y,r,start,end){a.beginPath();a.arc(0,y,r,start,end);a.stroke()}
  arc(131,41,0,Math.PI*2);arc(36,150,0,Math.PI)
  for(const sign of [-1,1])a.strokeRect(sign*150,0,.5,36)
  if(!split){a.fillRect(-40,length,80,1);arc(length,41,Math.PI,Math.PI*2)}
  a.restore()
  const bx=fieldX+(cx-1024)*fieldW/2048,bz=fieldZ+(cy-512)*fieldD/1024
  goals.push({bx,bz,dir,split})
  }
  if(!split){a.fillStyle='#b95861';a.beginPath();a.arc(cx,512,40,0,Math.PI*2);a.fill();a.beginPath();a.moveTo(cx-sideHalf*px,512);a.lineTo(cx+sideHalf*px,512);a.stroke()}
 }
 // Yellow volleyball rectangle and blue auxiliary markings on the west court.
 a.save();a.translate(courtCenters[0],512);a.scale(px,pz)
 a.lineWidth=.052;a.strokeStyle='#f2db83'
 a.strokeRect(-4.5,-8.1,9,16.2)
 for(const z of [-3,0,3]){a.beginPath();a.moveTo(-4.5,z);a.lineTo(4.5,z);a.stroke()}
 a.strokeStyle='#507992';a.lineWidth=.04
 a.strokeRect(-5.24,-10.74,10.48,21.48)
 a.restore()
 // 121318 14–18 and 140832 158. Flush circular patch outside the
 // southwest corner of the green surface. Its intended use is unknown.
 a.save()
 const patchX=-20.68,patchZ=20.13
 a.translate(1024+(patchX-fieldX)*px,512+(patchZ-fieldZ)*pz)
 a.scale(px,pz);a.beginPath();a.arc(0,0,1.13,0,2*Math.PI)
 a.fillStyle='#817f7b';a.fill()
 a.strokeStyle='#454447';a.lineWidth=.075;a.stroke()
 a.strokeStyle='#cdc8bf';a.lineWidth=.026;a.setLineDash([.12,.18])
 a.beginPath();a.arc(0,0,.85,0,Math.PI*2);a.stroke();a.setLineDash([])
 a.strokeStyle='#eae4d4';a.lineWidth=.055
 a.beginPath();a.moveTo(-.97,.56);a.lineTo(.97,-.56);a.stroke()
 a.restore()
 // Small sideline markers and a weathered surface within the court.
 for(let i=0;i<95000;i++){
  const x=noise()*2048,y=noise()*1024
  if(distanceToAxis(x,y)<radius-.08||(x>sx0&&x<sx1&&y>1024-trackBand*pz)){
  a.fillStyle=i%2?'#ffffff12':'#00000014';a.fillRect(x,y,2,2)
  }}
 // Drain covers follow the inside edge and are not a seventh lane.
 const inner=radius-trackBand+.18
 a.save();a.translate(1024,512);a.scale(px,pz)
 a.fillStyle='#98948c'
 for(const side of [-1,1]){
  for(let u=-tangent+1;u<tangent;u+=3.1)a.fillRect(u-.29,side*inner-.13,.58,.26)
  for(let j=0;j<15;j++){
   const angle=(j+.5)*Math.PI/15-Math.PI/2
   a.save();a.translate(side*(tangent+Math.cos(angle)*inner),Math.sin(angle)*inner)
   a.rotate(side*angle);a.fillRect(-.13,-.29,.26,.58)
   a.fillStyle='#45494a'
   for(let n=-3;n<=3;n++)a.fillRect(-.105,n*.074,.21,.042)
   a.restore()
  }
 }
 a.restore()
 for(let i=0;i<=laneCount;i++){
  const offset=outerMargin+i*laneWidth
  oval(offset,'#fff2dc',false)
  a.fillStyle='#fff2dc';a.fillRect(sx0,1024-(offset+.0525)*pz,sx1-sx0,.105*pz)
 }
 const numberLine=sx0+(westStart.line-straightWest)*px
 for(const x of [sx0+1,numberLine,sx1-4])a.fillRect(x,1024-(trackBand-.38)*pz,2.5,laneWidth*laneCount*pz)
 // West straight: lane 6 is by the building.
 a.save()
 a.textAlign='center';a.textBaseline='middle';a.font='16px sans-serif'
 for(let i=0;i<laneCount;i++){
  a.save();a.translate((sx0+numberLine)/2,1024-(outerMargin+(i+.5)*laneWidth)*pz)
  a.rotate(Math.PI/2);a.fillText(String(laneCount-i),0,0);a.restore()
 }
 a.restore()
 const tex=new T.CanvasTexture(track);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 courtEquipment(goals,fieldZ,drop,box,block,scene)
 eastFlags(box,block,scene,grade)
 box(patchX-.91,.37-drop,patchZ-1.51,.052,.74,.052,0x57504a)
 box(patchX-.91,.055-drop,patchZ-1.51,.27,.1,.27,white)
 block(patchX-.91,patchZ-1.51,.08,.08)
 const field=new T.Mesh(new T.PlaneGeometry(fieldW,fieldD),new T.MeshStandardMaterial({map:tex,alphaTest:.5}))
 field.rotation.x=-Math.PI/2;field.position.set(fieldX,.018-drop,fieldZ);field.receiveShadow=true;scene.add(field)
 // Landings and treads share their geometry with the walking surface.
 const terraces=[]
 function terrace(x,z,w,d,h,color){
  box(x,h/2,z,w,h,d,color)
  terraces.push([x,z,w/2,d/2,h])
 }
 siwei(box,block,scene,grade)
 function elevation(x,z){
  const rampFloor=trackRampHeight(x,z)
  if(rampFloor!==undefined)return rampFloor
  const passage=linkHeight(x,z)
  if(passage!==null)return passage
  const entryY=siweiHeight(x,z)
  if(entryY!==null)return entryY
  // The mirror return meets a level threshold, outside the raised brick apron.
  if(x>=westBay.portal&&x<=westBay.padStart&&z>=46.46&&z<54)return .07*Math.max(0,Math.min(1,(z-48.8)/.7))
  const base=grade(x,z)
  if(x>=westBay.wall&&x<=-49&&z>=46.45&&z<=westBay.edge)return .416
  if(x>=-68&&x<=-10&&z>=(x<=-49?44.8:x>=-43.64&&x< -30.7?44.76:47.42)&&z<=(x<=-49?50.56:x>=-43.64&&x< -30.7?54.38:53.18))return pavingHeight(x)
  if(x<=-43.6&&x>=-66&&z>50.56&&z<=52.86||x< -66&&x>=westBay.portal+2.5&&z>=51.77&&z<=53.99)return .07
  if(base<0){
   if(x>=stairLeft&&x<=stairRight&&z>=foot&&z<headZ)return -drop+lip+stepRise*Math.max(0,1+Math.floor((z-stepStart)/stepRun))
   return base
  }
  let h=plazaHeight(x,z)
  for(const [cx,cz,w,d,y] of terraces)if(Math.abs(x-cx)<=w&&Math.abs(z-cz)<=d)h=Math.max(h,y)
  return h
 }
 box(stairX,-drop+.013,foot-.14,stairW,.026,.25,metal)
 for(let i=0;i<86;i++)box(stairLeft+.05+i*.1,-drop+.028,foot-.14,.042,.008,.19,0x34373c)
 box(stairX,-drop+lip/2,foot+.29,stairW,lip,.58,stone)
 for(let i=0;i<stairCount;i++){
  const h=lip+stepRise*(i+1),z=stepStart+(i+.5)*stepRun
  box(stairX,h/2-drop,z,stairW,h,stepRun,0x918c85)
  box(stairX,h-drop+.005,z-.13,stairW,.011,.045,0xccc8bf)
 }
 deckBox(6,-.065,(headZ+34.8)/2,21.6,.13,34.8-headZ,0xb2aba2)
 // Keep the top landing continuous across the exposed return.
 box(7.25,.072,31.34,1.88,.144,.24,0x9c9990)
 block(7.25,31.34,1.88,.24)
 for(let i=0;i<6;i++)deckBox(6,.003,headZ+i*.6,21.6,.007,.015,0x857c72)
 for(let i=0;i<28;i++)deckBox(.45+i*.6,.003,(headZ+34.8)/2,.014,.007,34.8-headZ,0x857c72)
 // Low purple-inlaid retaining wall ends at the first stair, not across it.
 const wallLeft=-10,wallW=stairLeft-wallLeft,wallMid=(wallLeft+stairLeft)/2
 deckBox(wallMid,-drop/2,29.94,wallW,drop,2.60,stone)
 box(wallMid,.07,28.95,wallW,.14,.62,0xb5aca1)
 // 162344 01:20 and 162700 00:14. Returned coping and inset purple tile.
 box(stairLeft-.13,.07,30.13,.26,.14,2.68,stone)
 for(let j=0;j<5;j++)box(stairLeft-.016,-.49,29.1+j*.51,.035,1.01,.498,0xaaa496)
 for(let j=0;j<3;j++)box(stairLeft-.011,-.23-j*.255,30.07,.04,.012,2.56,0x817d77)
 for(let j=0;j<9;j++)box(stairLeft-.4-j*.18,.076,29.23,.174,.154,.42,0xb1ada3)
 box(stairX,.008,headZ+.035,stairW,.014,.095,0xe8ad25)
 for(let i=0;i<stairCount;i++)for(const d of [.03,.065]){
  box(stairX,lip+stepRise*(i+1)-drop+.003,stepStart+i*stepRun+d,stairW,.006,.012,0x726f6a)
 }
 block(wallMid,29.94,wallW,2.60)
 for(let j=0;j<8;j++)box(stairLeft-1.18-j*2.08,-.6,28.62,1.34,.2,.045,0x573755)
 return {apron,goals,elevation,fieldX,fieldZ,straightWest,radius,trackBand,straightEast,stadium,courtCenters,fieldW,sideHalf,shortGap,pz,courtHalf,terrace,grade,drop,fieldD,track,laneCount,laneWidth,outerMargin,sx0,sx1,tangent,px}
}
