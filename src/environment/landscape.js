import {fenceBays} from './west-fence.js'
import {westStart} from '../routes/west-link.js'
import * as T from 'three'
import {northApron,apronBranches} from '../environment/north-apron.js'
import {streetWalk} from '../environment/walk-details.js'
import {southwest,westOutlook,yongfu} from '../environment/southwest.js'

export function buildLandscape({box,batches,finish,block,grade,scene,light}){
 let seed=31
 function rand(){return (seed=seed*16807%2147483647)/2147483647}
 const plantingBeds=new T.CylinderGeometry(.69,.72,.065,24)
 const edging=new T.TorusGeometry(.71,.047,6,28).rotateX(Math.PI/2)
 function root(x,z,base=0){
  // 04:42. Two trunks rise directly from rectangular soil beds.
  if(!(z===-20.19&&(x===-20||x===-12))){
   box(x,base+.023,z,1,1,1,0x584739,plantingBeds)
   box(x,base+.062,z,1,1,1,0x978e7e,edging)
  }
  for(let i=0;i<5;i++){
   const a=1.257*i+x
   limb(new T.Vector3(x+.54*Math.sin(a),base+.05,z+.54*Math.cos(a)),new T.Vector3(x,base+.45,z),.2)
  }
 }
 const foliage=[]
 batches.set(finish.sprig,foliage)
 function crown(x,y,z,radius,minX=-Infinity,maxZ=Infinity){
  for(let j=0;j<9;j++){
   const angle=j*2.4+rand()*.68,up=rand()*1.8-.75,spread=.62*radius
   const size=radius*(1.15+rand()*.66)
   const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(-up,angle,rand()*3,'YXZ'))
   mat.scale(new T.Vector3(size,size*.85,1))
   // Clip the spread against the outer face of the white tiled gallery.
   // Include the rotated plane half-width so corners stay outside as well.
   const halfX=(Math.abs(mat.elements[0])+Math.abs(mat.elements[4]))*.5
   const halfZ=(Math.abs(mat.elements[2])+Math.abs(mat.elements[6]))*.5
   const galleryEdge=x>=-24.3&&x<=4.2&&z>=-24&&z<=-16&&y>2.6&&y<8?-23.05:
    z>=-25&&z< -18&&x> -5&&x<34&&y>7?-25.31:-Infinity
   const leafZ=Math.max(galleryEdge+halfZ,Math.min(maxZ-halfZ,z+Math.cos(angle)*spread))
   mat.setPosition(Math.max(minX+halfX,x+Math.sin(angle)*spread),y+up*spread*.84,leafZ)
   foliage.push([mat,new T.Color([0x618057,0x91ad66,0x447252,0x799856][j%4]).multiplyScalar(.9+up*.28)])
  }
 }
 function tree(x,z,minX=-Infinity,base=0){
  const tall=4.7+rand()*2.6
  block(x,z,.5,.5);root(x,z,base)
  const fork=new T.Vector3(x+.26,x===-31?2.6:tall*.48,z-.14)
  limb(new T.Vector3(x,base,z),fork,.56)
  for(let i=0;i<10;i++){
   const a=i*2.4,dist=i<7?1.6+rand()*.82:rand()*1.12
   const end=new T.Vector3(x+dist*Math.cos(a),tall+rand()*1.4-dist*.57,z+dist*Math.sin(a))
   const mid=fork.clone().lerp(end,.57);mid.y-=.48
   limb(fork,mid,.23);limb(mid,end,.13)
   crown(end.x,end.y,end.z,1.32+rand()*.75,minX)
  }
 }
 for(let i=0;i<8*12*5;i++)rand()
 // High, pruned crowns along the east court. Preserve the random sequence elsewhere.
 const branch=new T.CylinderGeometry(.32,.5,1,8)
 function limb(a,b,d){
  const v=b.clone().sub(a)
  const m=new T.Matrix4().compose(a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),new T.Vector3(d,v.length(),d))
  if(!batches.has(branch))batches.set(branch,[])
  batches.get(branch).push([m,new T.Color(0x685346)])
 }
 const savedSeed=seed
 // #360–366. Tree rings must clear both the painted bend and the
 // sloped edge of the apron. Keep the view through to the three poles.
 const eastTrees=[-5.6,-1.48,15.96,19.94].map(z=>[42.69,z])
 for(const [x,z] of [...eastTrees,...[-31,-20,-12,2.5,9,18,26,32].map(x=>[x,x===-31?-16.21:x<=2.5?-20.19:-22])]){
  const nearStudy=z===-22&&x>=0&&x<=26
  // 08:28–46. The two study trees frame the tower and partly veil the
  // court. Raise the branch tips without moving the trunks or the beds.
  const lift=nearStudy&&x===9 ? .94 : nearStudy&&x===18 ? .24 : x===2.5&&z===-20.19 ? 1.04 : 0
  const h=(nearStudy?(x<=9?9.55:8.64):z===-22||z===-20.19?8.8:9.6)+rand()*2.55+lift
  const base=z===-22?0:grade(x,z)
  // The Siwei bed has one trunk. Its upper crown continues the lower fork.
  if(x===-31)limb(new T.Vector3(x+.26,2.6,z-.14),new T.Vector3(x,6,z),.4)
  else{
   block(x,z,.62,.62);root(x,z,base)
   limb(new T.Vector3(x,base,z),new T.Vector3(x,6,z),.64)
  }
  for(let j=0;j<6;j++){
  const a=j*2.4+(x===2.5?0:x)*.6,v=new T.Vector3(x+Math.cos(a)*(1.3+rand()*1.6),h+rand()*2.1,z+Math.sin(a)*2.1)
  // 164050 01:05–06. Keep the eastern tips outside the louver line.
  if(x===42.69&&z>0){
   v.x=Math.min(v.x,43.52)
   v.y-=.84
  }
  const split=new T.Vector3(x+(v.x-x)*.52,6.9+rand(),z+(v.z-z)*.53)
  limb(new T.Vector3(x,4+rand()*2,z),split,.31)
  limb(split,v,.22)
  const tip=v.clone().add(new T.Vector3(1.48*Math.sin(a),-1.15,-1.48*Math.cos(a)))
  if(x===42.69&&z>0)tip.x=Math.min(tip.x,44.5)
  if(nearStudy)tip.z=Math.max(-24.96,tip.z)
  limb(split,tip,.124);crown(tip.x,tip.y,tip.z,z===-22?1.52:1.06)
  crown(v.x,v.y,v.z,(z===-22?2.26:1.75)+rand()*.68)
  if(lift&&j%2===0){
   const keep=seed
   const twig=v.clone().add(new T.Vector3(.86*Math.cos(a),.68,.47*Math.sin(a)))
   limb(v,twig,.068)
   crown(twig.x,twig.y,twig.z,1.1)
   seed=keep
  }
  }
 }
 // 100416 05:32–34. Two low forks frame the moving view through the west bore.
 // Retain the surveyed bases and the random sequence of the rest of the campus.
 const beforeForks=seed
 for(const [x,z,dir] of [[2.5,-20.19,1],[9,-22,-1]]){
  const base=new T.Vector3(x,3.46,z)
  if(x===2.5){
   // Several nearly vertical stems enter the bore together at 05:33.2.
   for(const dx of [.48,.92,1.36]){
    const shoulder=new T.Vector3(x+dx*.68,4.26,z+dx*.16)
    const end=new T.Vector3(x+dx,7.42,z+dx*.43)
    limb(base,shoulder,.27);limb(shoulder,end,.23)
    crown(end.x,end.y,end.z,1.28)
   }
  }
  for(const [dx,dz,dy] of [[1.15,.36,6.45],[2.38,.92,5.81],[2.95,-.35,6.54],[1.42,-.46,7.23]]){
   const joint=new T.Vector3(x+dir*dx*.42,4.94,z+dz*.42)
   const tip=new T.Vector3(x+dir*dx,dy,z+dz)
   limb(base,joint,.24);limb(joint,tip,.14)
   crown(tip.x,tip.y,tip.z,1.37)
  }
 }
 seed=beforeForks
 // Open central axis to the library, with a smaller flowering tree by the pergola.
 root(37.6,-13.85);block(37.6,-13.85,.42,.42)
 limb(new T.Vector3(37.6,0,-13.85),new T.Vector3(37.7,3.6,-13.85),.31)
 for(let j=0;j<8;j++){
  const u=37.7+1.42*Math.cos(j*2.4),v=-13.85+Math.sin(j*2.4)*1.3,h=4.4+rand()*1.55
  limb(new T.Vector3(37.7,2.45,-13.85),new T.Vector3(u,h,v),.11)
  crown(u,h,v,1.23)
 }
 // Round crowns flanking the Siwei entrance, 140832 frames 149–155.
 for(const [x,z,h] of [[-42.77,-14.91,8.6],[-31,-16.21,7.4]]){
  const bridgeEdge=x===-42.77?-45.55:-Infinity
  tree(x,z,bridgeEdge,x===-31?grade(x,z)+.43:0)
  for(let i=0;i<7;i++){
   const a=i*2.4,tip=new T.Vector3(x+1.52*Math.sin(a),h+Math.sin(3*a),z+1.47*Math.cos(a))
   limb(new T.Vector3(x,3,z),tip,.21)
   crown(tip.x,tip.y,tip.z,2.04,bridgeEdge)
  }
 }
 const galleryTreeLimit=-46.38
 // Foreground tree beside the western bend, outside the lane envelope.
 {
  const x=-45.18,z=17.2
  block(x,z,.46,.46)
  limb(new T.Vector3(x,grade(x,z),z),new T.Vector3(x,4,z),.48)
  for(let i=0;i<12;i++){
   const tip=new T.Vector3(x+Math.cos(i*2.4)*1.86,5.01+Math.sin(i*1.7),z+Math.sin(i*2.4)*1.7)
   tip.x=Math.max(tip.x,galleryTreeLimit+.16)
   limb(new T.Vector3(x,3,z),tip,.18)
   crown(tip.x,tip.y,tip.z,2.05,galleryTreeLimit)
  }
 }
 // Foreground canopy between the roller shutters and the lane start.
 {
  const {treeX:x,treeZ:z}=westStart,base=grade(x,z)
  // Soil stops short of the straight and tapers toward the bend.
  for(let j=0;j<10;j++){
   const width=2.1+j*.21
   box(x-.87+width/2,base+.034,z-1.36+j*.25,width,.03,.252,0x897b61)
   box(x-.87+width,base+.053,z-1.36+j*.25,.22,.055,.254,0xbab6a7)
  }
  box(x-.87,base+.05,z-.24,.08,.05,2.5,0xbab6a7)
  box(x+1.15,base+.05,z+1.02,4.14,.05,.08,0xbab6a7)
  block(x,z,.42,.42)
  limb(new T.Vector3(x,base,z),new T.Vector3(x,2.35,z),.32)
  for(let i=0;i<11;i++){
   const dir=i*2.4,tip=new T.Vector3(x+1.23*Math.cos(dir),4.48+Math.sin(i*1.67),z+1.6*Math.sin(dir))
   tip.x=Math.max(tip.x,galleryTreeLimit+.16)
   limb(new T.Vector3(x,1.64,z),tip,.115)
   crown(tip.x,tip.y,tip.z,1.6,galleryTreeLimit)
  }
  crown(x-.32,base+.81,z,.46)
 }
 // 121318 #6 and 140832 #158: two lower rounded canopies in front
 // of the pergola. Keep their trunks outside the outer lane.
 for(const [x,z] of [[29,-15.4],[34.4,-12.5]]){
  const y=grade(x,z)
  block(x,z,.36,.36)
  limb(new T.Vector3(x,y,z),new T.Vector3(x,y+2.5,z),.28)
  for(let j=0;j<10;j++){
   const tip=new T.Vector3(x+1.7*Math.cos(j*2.4),y+2.85+Math.sin(j*1.7)*.63,z+1.67*Math.sin(j*2.4))
   limb(new T.Vector3(x,y+1.38,z),tip,.098)
   crown(tip.x,tip.y,tip.z,1.84)
  }
  crown(x,y+4.33,z,1.86)
 }
 northApron(scene,grade,box,block,limb,crown)
 {
  const beforeBranches=seed
  apronBranches(limb,crown)
  seed=beforeBranches
 }
 // 123342 00:42 and 01:20–26. Two trunks just outside the steel link.
 for(const [x,z] of [[42.12,23.56],[42.92,23.24],[39.97,27.02]]){
  const base=grade(x,z)
  block(x,z,.45,.45)
  // 01:38–40. The trunk appears after the parapet ends. Keep it
  // in the gap between the steel walkway and the stair landing.
  const byLanding=z===27.02
  const fork=new T.Vector3(x-.22,7.62,z-.08)
  limb(new T.Vector3(x,base,z),fork,.59)
  for(let j=0;j<8;j++){
   const a=j*2.4+x,h=8.35+(j%4)*.82
   const tip=new T.Vector3(x+Math.cos(a)*(byLanding?1.66:2.06),h,z+Math.sin(a)*(byLanding?.42:1.46))
   limb(new T.Vector3(x-.16,5.84+j*.22,z),tip,.16)
   crown(tip.x,tip.y,tip.z,byLanding?1.21:1.62,-Infinity,byLanding?28.04:Infinity)
  }
 }
 // 100912 #274–295. The canopy reaches the fourth-floor sightline.
 for(let j=0;j<10;j++){
  const a=2.4*j,tip=new T.Vector3(41.83+1.37*Math.cos(a),12.1+.82*(j%4),23.54+1.63*Math.sin(a))
  limb(new T.Vector3(41.9,7.62,23.48),tip,.135)
  crown(tip.x,tip.y,tip.z,1.49,-Infinity,26.84)
 }
 // 100416 03:07–03:21. A forked crown fills the side view just before
 // the lift. Keep both trunks west of the painted bend and clear of the deck.
 {
  const canopySeed=seed
  const vec=(x,y,z)=>new T.Vector3(x,y,z)
  const x=-46.7,z=-4.12
  block(x,z,.62,.68)
  const base=vec(x,grade(x,z),z),split=vec(x+.07,2.15,z)
  limb(base,split,.69)
  for(const [dz,dx] of [[-.71,-.32],[.66,.19],[1.74,-.31]]){
   const elbow=vec(x+dx,3.86,z+dz*.71)
   const fork=vec(x+dx+.13,5.02,z+dz)
   limb(split,elbow,.37)
   limb(elbow,fork,.33)
   for(let j=0;j<4;j++){
    const a=j*1.57+dz,tip=vec(fork.x+1.24*Math.cos(a),5.74+.65*Math.sin(2*a),fork.z+1.56*Math.sin(a))
    limb(fork,tip,.18)
    crown(tip.x,tip.y,tip.z,1.53,-48.98)
   }
  }
  // A lower branch crosses the view of the track when turning right.
  limb(vec(x+.16,3.64,z+.42),vec(x+.78,4.09,z-.87),.18)
  crown(x+.86,4.28,z-1.29,1.12,-48.98)
  seed=canopySeed
 }
 {
  const x=-47.65,z=1.08
  block(x,z,.48,.48)
  const fork=new T.Vector3(x+.15,3.48,z)
  limb(new T.Vector3(x,grade(x,z),z),fork,.56)
  for(let j=0;j<10;j++){
   const tip=new T.Vector3(x+1.17*Math.cos(j*2.4),5.52+.83*Math.sin(j*1.7),z+2.08*Math.sin(j*2.4))
   limb(fork,tip,.19)
   crown(tip.x,tip.y,tip.z,1.74,-48.98)
  }
 }
 // 100416 03:28–32. Low branches reach the east rail of the timber
 // landing from the Siwei tree. Keep both the deck and lane unobstructed.
 {
  const fork=new T.Vector3(-43.82,5.12,-13.75)
  limb(new T.Vector3(-42.77,3.16,-14.91),fork,.26)
  for(let i=0;i<9;i++){
   const tip=new T.Vector3(-43.92+.78*Math.sin(i*2.4),4.55+.78*Math.cos(i*1.7),-13.9+i*.56)
   limb(fork,tip,.115)
   crown(tip.x,tip.y,tip.z,1.62,-45.55)
  }
 }
 seed=savedSeed
 for(let i=0;i<4*12*5;i++)rand()
 // Three parking levels in the 114 handbook. The two bays follow the 115 schematic.
 const parking=[[-4.35,8.7],[12.6,15.8]]
 for(const [z,d] of parking){
  block(74,z,7,d)
  if(z>0)for(let j=0;j<3;j++)box(77,8.16,z+(j-1)*5.6,6.2,.16,5.43,0xe2e5d6)
  for(let j=0;j<=3;j++){
   const y=j*2.65
   box(74,y+.12,z,7.35,.24,d+.25,j===3?0x899a8b:0xbdbbb1)
   if(j===3)continue
   for(const x of [70.6,77.4]){
    for(let i=-2;i<=2;i++)box(x,y+1.4,z+i*(d-.26)/4,.22,2.65,.22,0x586a68)
    for(let i=0;i<5;i++)box(x,y+.4+i*.19,z,.09,.06,d,0xb9c3bd)
   }
   for(const side of [-1,1])box(74,y+.68,z+side*d/2,7,.94,.16,0xb5b8af)
  }
 }
 for(let i=-51;i<50;i+=9){if(i< -11&&i%3===0&&Math.abs(i+24)>5&&Math.abs(i-39)>5&&Math.abs(i-9)>5)tree(73,i);if(Math.abs(i-5)>6&&i<35)tree(yongfu.kerb+.75,i)}
 streetWalk(box,block)
 for(let i=-60;i<60;i+=10)if(Math.abs(i)>15&&i!==-60)tree(i,i<=-50?55.1:55)
 const streetSeed=seed
 for(let i=-55;i< -14;i+=10){
  tree(i===-45?-42.7:i,i< -50?55.25:55.3)
  for(let j=0;j<7;j++)if(i+j*.84> -34.55)crown(i+j*.84,.64,56.5,.63)
 }
 // 162848 00:54 and 01:14, limbs reach over the pavement from the street.
 for(const [x,z] of [[-55,55.25],[-35,55.3]]){
  const fork=new T.Vector3(x+.23,2.9,z-.12)
  const bend=new T.Vector3(x-.47,7.1,z-2.68)
  limb(fork,bend,.34)
  for(let j=0;j<7;j++){
   const tip=new T.Vector3(x+Math.cos(j*2.4)*2.13,9.5+Math.sin(j*1.4),z-4.62+Math.sin(j*2.4)*1.75)
   limb(bend,tip,.155)
   crown(tip.x,tip.y,tip.z,1.87)
  }
 }
 seed=streetSeed
 southwest(box,block)
 westOutlook(box)
 // Wide shade canopy and aerial roots on the southwest pedestrian corner.
 const {west,kerb,axis}=yongfu
 for(const [u,v] of [[fenceBays[1].left+.88,55.34],[west-2.12,57.1],[west-2.85,35.15]]){
  root(u,v);block(u,v,.68,.68)
  const foot=new T.Vector3(u,0,v),fork=new T.Vector3(u-.12,3.4,v)
  limb(foot,fork,.95)
  for(let i=0;i<13;i++){
   const a=i*2.4, dx=Math.cos(a), dz=Math.sin(a)
   const joint=new T.Vector3(u+dx*2,4.4+rand(),v+dz*2)
   const tip=new T.Vector3(u+dx*4.3,5.7+rand()*2,v+dz*4.3)
   limb(fork,joint,.36);limb(joint,tip,.18)
   crown(tip.x,tip.y,tip.z,2.45)
   crown(joint.x,joint.y+1.6,joint.z,2)
   for(let j=0;j<5;j++){
    const t=joint.clone().lerp(tip,j*.08)
    limb(t,t.clone().add(new T.Vector3(.07,-.45-rand()*1.92,.04)),.021+rand()*.022)
   }
  }
 }
 // Street corner reference: aerial roots, striped pole, curb and round traffic mirror.
 for(let i=0;i<120;i++){
  const z=61.5-i
  const h=z>37&&z<50?.027:.13
  box(kerb,h/2,z,.17,h,.984,0xbdbab0)
 }
 for(let i=0;i<19;i++)box(kerb+.5+i,.067,61.94,.984,.13,.17,0xbdbab0)
 const pole=new T.CylinderGeometry(.052,.065,3.9,12)
 box(west-1.0,1.95,50.42,1,1,1,0x737871,pole)
 for(const [radius,depth,col] of [[.49,.12,0x984a36],[.439,.14,0x859ba1]]){
  const disk=new T.CylinderGeometry(radius,radius,depth,40).rotateZ(1.46).rotateY(.4)
  box(west-1.0,3.34,50.42,1,1,1,col,disk)
 }
 block(west-1.0,50.42,.14,.14)
 box(kerb+.38,1.95,59,1,1,1,0x878884,pole)
 const band=new T.CylinderGeometry(.069,.069,.21,10)
 for(let i=0;i<9;i++)box(kerb+.38,.37+i*.21,59,1,1,1,i%2?0x343332:0xe6b142,band)
 block(kerb+.38,59,.14,.14)
 // Public street viewpoints, estimated spacing
 box(axis,-.026,0,14,.05,162,0x646464)
 box(axis,.003,3,.1,.01,154,0xe4c78b)
 // Exposed footing on the lower street side of the existing wall.
 box(west,-.94,6.015,.32,1.88,60.03,0x99978e)
 box(west,1,-10.65,.32,2,94.7,0xaaa69d)
 block(west,-10.65,.32,94.7)
 box(90,-.026,0,18,.05,162,0x646464)
 box(90,.003,3,.1,.01,154,0xe4c78b)
 box(81,1,0,.32,2,116,0xbcae90)
 block(81,0,.32,116)
 for(let i=-56;i<58;i+=4){
  box(81.18,1,i,.1,2.1,.3,light)
  if(i+4>58)break
  for(const v of [.37,1.64])box(81.19,v,i+2,.1,.11,3.42,light)
  for(const u of [.3,3.7])box(81.19,1,i+u,.1,1.34,.11,light)
 }
 box((kerb+81)/2,-.025,-71,81-kerb,.045,18,0x636362)
 box((kerb+81)/2,.002,-71,81-kerb,.009,.1,0xe4c78b)
 box((west-15.5)/2,1,-59,-15.5-west,2,.35,0xaaa69d);block((west-15.5)/2,-59,-15.5-west,.35)
 return {parking,foliage,crown,branch}
}
