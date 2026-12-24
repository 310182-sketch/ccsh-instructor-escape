// Walk both directions through the December 18 route with the live move
// function. Catch jumps, unconnected thresholds and walls across the path.
const {chromium}=require('playwright-core')
const fs=require('fs')
const assert=require('node:assert/strict')
const route=[
 [-57,47.8],[-68.1,47.8],[-68.1,52.44],[-46.1,52.44],[-46.1,44.57],[-49.84,44.57],[-58,44.57],[-58,41.72],[-58,39.64],[-55.35,39.64],[-55.35,37.12],[-53.36,37.12],[-53.36,33.26],
 [-50.52,33.26],[-50.52,31.64],[-47.79,31.64],[-47.79,19],[-50.49,19],[-50.49,-10.57],[-46.73,-10.57],[-46.73,-18.65],[-35.55,-18.65],[-35.55,-21.85],[-25.42,-21.85],[-25.42,-24.03],[-21,-24.03],[-25.42,-24.03],[-25.42,-36.98],[-25.42,-30.04],[-21.3,-30.04],[-25.42,-30.04],[-25.42,-27.94],[12.85,-27.94],
 [12.85,-30.55],[10.96,-30.55],[10.96,-37.02],[10.8,-37.02],[10.8,-39.42],[6.66,-39.42],[26.5,-39.42],[12.91,-39.42],[12.91,-43.91],[6.65,-43.91],[6.65,-39.42],
 [12.91,-39.42],[12.91,-43.91],[6.65,-43.91],[6.65,-39.42],[12.95,-39.42],[12.95,-27.95],[5,-27.95],[18.1,-27.95]]
// One staircase: red-tile floor, toilet landing, grille turn, upper gallery.
// Walk past the corner on the landing itself, without detouring to the lockers.
const grille=[[-52.49,44.57],[-58,44.57],[-58,39.64],[-55.35,39.64],[-55.35,37.12],[-53.36,37.12],[-52.94,36.52],[-52.94,44.52],[-58.3,44.52],[-58.3,42.52],[-53.36,42.52]]
const routes=[[-1,route],[3,route.slice().reverse()],[1,[[-25.42,-24.03],[4.62,-25.32],[4.62,-27.93]]],[1,[[-52.76,33.26],[-52.76,29.58],[-50.54,29.58],[-50.54,19]]]]
routes.push([0,grille],[2,[...grille].reverse()],[0,grille.slice(0,3)],[1,[...grille.slice(2,4),[-55.35,42.12],[-52.94,42.12],grille[7]]])
const sideBay=[[-53,44.57],[-51,44.57],[-51,49.75],[-51,49.86],[-46.1,49.86],[-51,49.86],[-51,44.57],[-46.1,44.57],[-46.1,39.67],[-46.1,44.57],[-50,44.57],[-48.12,44.57]]
routes.push([0,sideBay],[0,[...sideBay].reverse()])
// Facing south (+z), the branch to the left (+x) climbs, the right descends.
const cabinet=[[-53.36,33.26],grille[5]]
assert.ok(grille[6][0]>cabinet[1][0]&&grille[2][0]<cabinet[1][0])
routes.push([1,[...cabinet,...grille.slice(6)]],[1,[...cabinet,...grille.slice(0,5).reverse()]])
routes.push([1,[[-53.36,33.26],[-53.36,37.12],[-55.35,37.12],[-55.35,39.64],[-58,39.64],[-58,38.92],[-60.14,38.92],[-58,38.92],[-58,44.57],[-53,44.57]]])
const siwei=[[-40,-18.65],[-35.55,-18.65],[-35.55,-19.66],[-27.35,-19.66]]
routes.push([1,siwei],[0,[...siwei].reverse()],[1,[...routes[2][1]].reverse()])
const gateReturn=[[-46.1,49],[-46.1,53.43],[-36.1,53.43],[-39.04,53.43],[-39.04,49.95]]
;(async()=>{
 for(const u of [-8.14,-6.00])routes.push([1,[[u,-27.94],[u,u===-8.14?-35.22:-34.14],[u,-27.94]]])
 const turn=[[0,-27.92],[3.96,-27.92],[4.62,-26.85],[4.62,-25.32],[1.2,-25.206]]
 routes.push([1,[...turn,...turn.slice(0,-1).reverse(),[10,-27.92],[1.56,-27.92]]])
 const yellowTurn=[[4.62,-27.95],[25.99,-27.95],[12.85,-27.95],[12.85,-34.12],[12.85,-27.95],[4.62,-27.95]]
 const doorPath=[[7.27,-27.91],[7.27,-30.55],[10.96,-30.55],[10.96,-38.43],[12.85,-38.43],[12.85,-27.91]]
 routes.push([1,doorPath],[1,[...doorPath].reverse()])
 for(const level of [2,3]){
  const path=[[2,-39.83],[6.65,-39.83],[6.65,-30.25],[6.65,-36.82],[10.6,-36.82],[10.6,-33.52],[12.86,-33.52],[12.86,-39.83],[20,-39.83]]
  routes.push([level,[...path,...path.slice(0,-1).reverse()]])
 }
 routes.push([3,[[12.86,-29],[12.86,-27.95],[4.05,-27.95],[-7.43,-27.95],[19.18,-27.95],[12.86,-27.95],[12.86,-29]]])
 routes.push([3,[[17,-27.95],[28,-27.95],[29,-27.95],[29,-29.68],[32.7,-29.68],[32.7,-27.95],[42,-27.95],[43.62,-26.62],[47.12,-23.12],[47.12,-2.8],[47.12,-23.12],[43.62,-26.62],[42,-27.95],[28,-27.95],[17,-27.95]]])
 const bikeRoute=[[-27,50.57],[-36,50.57],[-37.7,53.05],[-39.04,53.43],[-46.1,53.43]]
 routes.push([0,bikeRoute],[0,[...bikeRoute].reverse()])
 routes.push([0,gateReturn],[0,[...gateReturn].reverse()])
 const eastParking=[[-14,47.8],[13.44,47.8],[13.44,44.36],[13.44,47.8],[20.74,47.8]]
 routes.push([-1,eastParking],[-1,[...eastParking].reverse()])
 const vacantBay=[[-49,47.8],[-27.56,47.8],[-27.56,44.36],[-27.56,47.8],[-32,47.8]]
 routes.push([-1,vacantBay],[-1,[...vacantBay].reverse()])
 const stairExit=[[-.84,35.15],[-.84,40.8],[-9.2,40.8]]
 routes.push([-2,stairExit],[-2,[...stairExit].reverse()])
 const lowerEast=[[-9.2,40.8],[14,40.8],[22,40.8],[27,40.8],[30.95,40.8]]
 routes.push([-2,lowerEast],[-2,[...lowerEast].reverse()])
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:512,height:288}})
 const src=fs.readFileSync('src/main.js','utf8').trimEnd().replace(/requestAnimationFrame\(frame\)$/,'')+`
 import {portalX} from "./buildings/parking/vehicle-entry.js"
 import {pipePier as westPipe} from "./buildings/parking/garage.js"
 scene.updateMatrixWorld(true)
 // 162848 01:48–50. Both drops stand on the approach face of
 // one pier. Inspect the assembled instances after the garage rotation.
 // 162848 01:48.5. Probe the underside of the exit beam across
 // the B2 lane in world space. Do not count the B1 floor as clearance.
 window.exitBeam=[]
 const beamMeshes=[]
 scene.traverse(o=>{if(o.isInstancedMesh&&o.geometry.type==='BoxGeometry'&&o.parent!==scene)beamMeshes.push(o)})
 // The 02:21–02:36 route must also clear the rendered B2 pier tops.
 window.eastObstructions=[]
 for(const off of [-.32,0,.32])for(const height of [.25,1.1,1.85]){
  const origin=new T.Vector3(coreX+4,floorY(-1)+height,coreZ+13+off)
  const hit=new T.Raycaster(origin,new T.Vector3(1,0,0),0,20.38).intersectObjects(beamMeshes,false)[0]
  if(hit)window.eastObstructions.push(hit.point.toArray())
 }
 // B2 east aisle, looking back from the 02:39 opening.
 for(const off of [-1.3,0,1.3])for(const height of [.34,1.6,2.05]){
  const origin=new T.Vector3(-9.2,floorY(-2)+height,coreZ+6+off)
  const ray=new T.Raycaster(origin,new T.Vector3(1,0,0),0,40.15)
  const hit=ray.intersectObjects(beamMeshes,false)[0]
  if(hit)window.eastObstructions.push(hit.point.toArray())
 }
 // 03:14.5 and 03:24.5. A clear view to the rear wall at 14,
 // and cars in both neighbouring numbered spaces beside the lift.
 const parkingMeshes=[]
 scene.traverse(o=>{if(o.isInstancedMesh&&o.parent!==scene)parkingMeshes.push(o)})
 // 03:35. From B2, sightlines pass between rail bars to four scooter headlamps.
 window.scooterViews=[]
 for(const [i,x] of [4.23,4.36,4.25,4.31].entries()){
  const origin=new T.Vector3(coreX+9.12-i*1.08,floorY(-2)+1.65,coreZ+6)
  const delta=new T.Vector3(0,4.01-1.65,x-.754)
  const ray=new T.Raycaster(origin,delta.clone().normalize(),0,delta.length()+.12)
  const hit=ray.intersectObjects(parkingMeshes,false)[0]
  window.scooterViews.push(hit?.object.geometry.type==='SphereGeometry'?delta.length()-hit.distance:null)
 }
 window.stalls=[]
 for(const [z,dir] of [[-3.57,1],[-1.25,1],[6.38,-1],[8.5,-1]]){
  const origin=new T.Vector3(coreX-z,floorY(-2)+.75,coreZ+6)
  const ray=new T.Raycaster(origin,new T.Vector3(0,0,dir),0,10)
  window.stalls.push(ray.intersectObjects(parkingMeshes,false)[0]?.distance)
 }
 for(const off of [-2,0,2]){
  const origin=new T.Vector3(ramps[1].end+.51,floorY(-2)+.1,coreZ+6+off)
  const hit=new T.Raycaster(origin,new T.Vector3(0,1,0),0,3).intersectObjects(beamMeshes,false)[0]
  window.exitBeam.push(hit?.distance+.1)
 }
 window.riserOffsets=[]
 scene.traverse(o=>{
  if(!o.isInstancedMesh||o.geometry.type!=='CylinderGeometry')return
  const m=new T.Matrix4()
  for(let j=0;j<o.count;j++){
   o.getMatrixAt(j,m)
   const e=m.premultiply(o.matrixWorld).elements
   if(Math.abs(e[12]-(coreX-westPipe-.38))<.01&&Math.abs(e[13]-e[5]/2-floorY(-1))<.01&&e[5]>.75)
    window.riserOffsets.push(Math.round((e[14]-coreZ-6)*100))
  }
 })
 window.walkTour=([k,points])=>{
  active=null;deck=k;[x,z]=points[0]
  let count=0,max=0
  const errors=[]
  const solids=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>!m[1]&&!m[2]&&!m[4]&&!m[6]&&!m[8]&&!m[9])
  const obstacles=solids.filter(m=>m[13]+m[5]/2>0)
  if(k===0){
   const hit=(x,y,z)=>solids.some(m=>Math.abs(x-m[12])<m[0]/2&&Math.abs(y-m[13])<m[5]/2&&Math.abs(z-m[14])<m[10]/2)
   // 170957 02:05–11. No brick-platform height at the scooter lip.
   for(let j=0;j<=32;j++){
    const u=portalX+.7+(ramps[0].start-portalX-.7)*j/32
    if(Math.abs(elevation(u,47.8))>.001)errors.push(['scooter apron',u,elevation(u,47.8)])
   }
   // B1: detect intrusions even when the decorative mesh has no collider.
   const bike=ramps[0]
   for(let i=1;i<20;i++){
    const u=bike.start+(bike.end-bike.start)*i/20,y=walker.height(-1,null,u,bike.z)
    const obstruction=solids.find(m=>Math.abs(u-m[12])<m[0]/2&&Math.abs(bike.z-m[14])<.62+m[10]/2&&m[13]+m[5]/2>y+.15&&m[13]-m[5]/2<y+2)
    if(obstruction)errors.push(['bike clearance',u,...obstruction.slice(12,15)])
   }
   // 04:14.5. The two fixed panels extend outward from the foot,
   // leaving the centre line and both sides of the passage clear.
   for(const sign of [-1,1]){
    const z=-19.66+sign*1.353
    if(!hit(-27.72,1.273,z)||!hit(-27.72,.553,z)||hit(-28.85,.6,z)||
       !hit(-28.28,.32,-19.66+sign*.923)||
       tourMove(0,-27.41,z,-27.45,z)!==false)errors.push(['Siwei screen',sign])
    for(const x of [-28.85,-28.28,-27.72])for(const h of [.27,1.12,1.76])if(hit(x,h,-19.66+sign*.59))errors.push(['Siwei passage',sign,h])
   }
   if(hit(-27.84,1.64,-20.94)||!hit(-27.72,1.64,-21.553)||
      tourMove(0,-27.3,-21.55,-27.36,-21.55)!==false)errors.push(['Siwei pier alignment'])
   // The gate is on the far side of the low path, not across the apron.
   for(let i=0;i<14;i++){
    const x=-48.3+(i+.5)*4.4/14
    if(!hit(x,.82,54.40)||hit(x+.124,.82,54.40)||!hit(x,.82,54.09)||
     !hit(x-2.2/14,.82,54.09)||hit(x+.07,.82,54.09)||!hit(x,.171,54.24))
     errors.push(['gate blade and cross ties',i])
   }
   // The fence follows the sloping footpath. Query the sheared boxes
   // in local coordinates, at the same heights relative to the paving.
   const fenceBoxes=[...batches.values()].flat().map(([m])=>m.elements).filter(e=>
    !e[2]&&!e[4]&&!e[6]&&!e[8]&&!e[9]&&Math.abs(e[14]-54.02)<e[10]/2)
   const fenceHit=(u,h)=>fenceBoxes.some(e=>{
    const dx=(u-e[12])/e[0],y=h+walker.height(0,null,u,52.44)-.07
    return Math.abs(dx)<.5&&Math.abs(y-e[13]-dx*e[1])<e[5]/2
   })
   if(!hit(-46.1,1.389,54.058)||hit(-46.1,1.94,54.09)||
      !fenceHit(-49.63,1.26)||!fenceHit(-52.42,.63)||
      fenceHit(-52.425,1.36)||!fenceHit(-52.514,1.36)||hit(-51.46,1.26,44.72))errors.push(['side gate'])
   if(!hit(-53.12,.77,47.5)||!hit(-53.05,.866,48.14)||!hit(-53.05,1.226,48.69)||
      !hit(-52.27,.99,43.66))errors.push(['red bay furniture'])
   // 100416 00:44–47. The tray crosses the bay below a beam and
   // turns toward the left of a six-pane transom.
   for(let i=0;i<=6;i++)if(!hit(-53.1+i*.63,2.5,43.38))errors.push(['transom',i])
   for(let i=0;i<6;i++)if(!hit(-53.1+(i+.5)*.63,2.5,43.32+.03*(i%2)))errors.push(['pane',i])
   if(!hit(-50.85,1.89,43.45)||!hit(-50.85,.44,43.94)||hit(-50.85,2.13,43.45)||
      !hit(-50.85,2.08,43.31))errors.push(['rack clearance'])
   const trayRail=v=>[...batches.values()].some(group=>group.some(([m])=>{
    const e=m.elements
    return Math.abs(e[14]-v)<.001&&Math.abs(e[13]-2.988)<.001&&Math.abs(e[0])>2.6
   }))
   if(!trayRail(46.16)||!trayRail(46.62))errors.push(['west tray rails'])
   for(const u of [-51.91,-50.38]){
    if(!hit(u,3.24,46.03)||
       hit(u,2.6,46.16))errors.push(['west tray',u])
   }
   // 100416 00:47.9. The eye line crosses the low sill to the shutter.
   for(const v of [47.45,47.8,48.1]){
    if(!hit(-53.6,.83,v)||tourMove(0,-52.44,v,-52.5,v)!==false)errors.push(['sill guard',v])
    for(let i=0;i<=170;i++){
     const t=i/170
     if(hit(-51.5+(portalX+.34+51.5)*t,2.066+(walker.height(0,null,portalX,47.8)+1.506-2.066)*t,v)){
      errors.push(['shutter sightline',v,t]);break
     }
    }
   }
   // 162848 01:10.45 and 170957 01:00. Two piers, one open sill.
   if(!hit(-49.28,1.64,45.67)||!hit(-49.28,1.64,49.1)||
      !hit(-49.28,.86,47.4))errors.push(['planter support'])
   if(!hit(-49.28,1.64,46.62)||hit(-49.28,1.64,46.71)||
      !hit(-49.28,1.03,47.7)||!hit(-49.72,1.2,45.7)||
      tourMove(0,-50.27,46.33,-50.24,46.33)!==false)errors.push(['sill jamb and dispenser'])
   for(let z=46.69;z<48.83;z+=.09)for(let x=-50.64;x< -48.99;x+=.08)
    if(hit(x,1.78,z))errors.push(['obstructed planter',x,z])
   if(hit(-51.46,.66,51.61)||!hit(-51.46,.31,50.45))errors.push(['platform drop'])
   for(const x of [-52.8,-51.46,-49.25]){
    if(!hit(x,.31,51.58)||hit(x,.31,51.78)||hit(x,.48,51.58))errors.push(['street curb',x])
   }
   // Look through each aperture to the light backing. A second lattice
   // with a different pitch used to block the openings behind the first.
   for(let col=0;col<15;col++){
    const z=41.865+col*.25
    for(let row=0;row<11;row++){
     const y=4.115+row*.25
     if(!hit(-59.24,y-.125,z)||!hit(-59.24,y,z-.125))errors.push(['grille bar',col,row])
     if(col>=7&&row===0){
      if(!hit(-59.24,y,z)||hit(-59.2,y,z))errors.push(['missing recessed sill',col])
      continue
     }
     for(const x of [-59.2,-59.3,-59.34,-59.375])if(hit(x,y,z))errors.push(['grille obstruction',col,row,x])
    }
   }
   // 170957 00:28.5 resolves the high transom above the solid return.
   for(let i=0;i<10;i++)for(let j=0;j<3;j++){
    const x=-59.044+i*.232,y=4.395+j*.24
    if(hit(x,y,45.46)||!hit(x-.116,y,45.46)||!hit(x,y-.12,45.46))errors.push(['south grille',i,j])
    if(!hit(x,4.12,45.46))errors.push(['missing wall below grille',i])
   }
   if(hit(-58.25,5.56,43.55))errors.push(['old divider at stair turn'])
   for(const z of [42.26,42.51,42.76]){
    const y=2.18-(z-42.26)*.5
    const elbow=-57.25+(z-42.26)*.72
    if(!hit(elbow,y,41.35)||!hit(elbow,y,41.50))errors.push(['unsupported elbow',z])
    // Probe the former wall plane in front of the projecting elbow.
    if(hit(-56.8,y,z)||!hit(-57.58,y,z))errors.push(['obscured or missing pipe',z])
   }
   // Level stone at the doorway, first tread inside the stairwell.
   for(const x of [-53.39,-53.60,-53.84]){
    if(tourHeight(0,x,44.57)!==.36||!hit(x,.32,44.57)||hit(x,.46,44.57))errors.push(['stone threshold',x])
   }
   if(!hit(-53.92,.48,44.57)||!hit(-53.33,1.5,43.655)||!hit(-53.33,1.5,45.195)||hit(-53.32,1.5,43.87))errors.push(['stair return'])
   for(const y of [1.32,2.4,3.02]){
    if(!hit(-54.77,y,43.61)||hit(-55.45,y,43.61))errors.push(['stairwell opening',y])
   }
   // Open steelwork over the car ramp, including the shared corner.
   if(!hit(-56.877,3.08,43.707))errors.push(['missing corner upright'])
   const rods=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>
    Math.abs(m[12]+55.3375)<.001&&Math.abs(m[14]-43.707)<.001&&m[13]>1.8&&m[13]<2.4&&Math.abs(m[0]+2.925)<.001)
   rods.sort((a,b)=>a[13]-b[13])
   if(rods.length!==3||Math.abs(rods[0][10])>.02||Math.abs(rods[1][10])>.02||Math.abs(rods[2][10])<.03)errors.push(['well guard profile',rods.length])
   for(const h of [-5,-4,-3]){
    if(!hit(-53.94,h,36.9)||!hit(-53.74,h,36.5))errors.push(['missing ramp pier or inset',h])
    if(hit(-53.94,h,36.5)||hit(-53.74,h,36.9))errors.push(['blocked ramp recess',h])
   }
  }
  // Test the assembled 2F landing after all arcade and stair cuts.
  if(k===1){
   const solid=(x,y,z)=>solids.some(m=>Math.abs(x-m[12])<m[0]/2&&Math.abs(y-m[13])<m[5]/2&&Math.abs(z-m[14])<m[10]/2)
   // Check real treads after cutting the street arcade and the 1F well.
   if(points[0][0]===-53.36&&points.at(-1)[1]===44.52){
    for(const [floor,level] of [[44.52,1],[42.52,2]])for(let j=0;j<9;j++){
     const local=-59-(j+.5)*.285,u=local+westShift
     const y=westY(level,local,floor)
     for(const v of [floor-.39,floor,floor+.39]){
      if(!solid(u,y-.02,v)||solid(u,y+.08,v))errors.push(['missing tread or infill',u,y,v])
     }
    }
    if(tourMove(1,-58,38.65,-58,38.61)!==false||!solid(-58,4.9,38.4))errors.push(['louvre return'])
   }
   // 04:29. Left frosted panel, open bars on right, no passage through the guard.
   if(!solid(-24.38,3.17,-22.48)||solid(-24.38,3.17,-21.7)||!solid(-24.38,3.17,-21.77))errors.push(['gallery guard'])
   if(tourMove(1,-24.66,-21.86,-24.6,-21.86)!==false||tourMove(1,-24.83,-22.8,-24.77,-22.8)!==false)errors.push(['gallery edge'])
   // 04:30–32. Around the corner, pickets precede the frosted light.
   if(!solid(-25.36,3.17,-20.775)||solid(-25.30,3.17,-20.775)||
      !solid(-26.03,3.17,-20.775))errors.push(['court return sequence'])
   for(const u of [-30.76,-26.72]){
    if(!solid(u,4.58,-20.79)||solid(u,4.58,-21.3)||
       tourMove(1,u,-21.27,u,-21.22)!==false)errors.push(['banner pier',u])
   }
   if(!solid(-29.45,4.5,-23.105)||solid(-29.45,4.5,-22.94))errors.push(['inset sash'])
   // The frosted return now lies between the steps and the timber ramp.
   if(!solid(-24.38,3.31,-25.8)||tourMove(1,-24.71,-25.4,-24.66,-25.4)!==false)errors.push(['gallery return rail'])
   if(!solid(-24.61,2.91,-25.8)||solid(-24.61,2.91,-24.03)||
      tourMove(1,-25.13,-25.4,-25.06,-25.4)!==false)errors.push(['raised return edge'])
   // 04:49–05:10. No walkable surface or wall bridging the slot.
   if(!solid(-26.32,3.91,-23.86)||!solid(-26.43,4.64,-25.6))errors.push(['fire cabinet wall'])
   for(let u=-23.8;u<3.6;u+=.38){
    const axis=-24.03-1.29*(u+24.288)/27.968,slot=(axis-.91-26.51)/2
    if(tourHeight(1,u,slot)!==undefined||solid(u,3.3,slot))errors.push(['ramp void',u])
    if(tourMove(1,u,axis-.52,u,axis-.57)!==false||tourMove(1,u,axis+.53,u,axis+.59)!==false)errors.push(['ramp edge',u])
   }
   for(let i=0;i<10;i++){
    const u=-25.2+(i+.5)*.27,y=2.79+(i+1)*.15
    if(Math.abs(tourHeight(1,u,-27.95)-y)>.001||!solid(u,y-.02,-27.95))errors.push(['Xinyi tread',i])
   }
   for(const side of [-1,1]){
    const z=-27.95+side*1.273
    if(!solid(-24.81,3.04,z)||solid(-25.1,3.04,z))errors.push(['short stair plinth',side])
    for(const u of [-24.82,-24.11,-22.65]){
     const inside=-27.95+side*.79
     if(tourMove(1,u,inside,u,inside+side*.09)!==false)errors.push(['short stair rail',u,side])
    }
   }
   for(let v=-30.59;v>=-37;v-=.17){
    if(solid(-25.4,4.25,v)||tourHeight(1,-25.4,v)!==2.79)errors.push(['lower aisle',v])
   }
   if(tourMove(1,-25.26,-29.2,-25.22,-29.2)!==false||tourMove(1,-25.4,-37.12,-25.4,-37.16)!==false||
    tourMove(1,-24.93,-34,-24.89,-34)!==false)errors.push(['lower aisle guard'])
   const floorY=4.29
   for(const [base,rise] of [[4.29,3.775],[8.065,4.385]])for(const [x,f] of [[12.91,.2],[6.65,.8]]){
    const y=base+rise*f+1.978
    if(solid(x,y,-45.11)||!solid(x,y-.72,-45.11)||!solid(x,y+.72,-45.11))errors.push(['landing window',x,y])
   }
   for(const [u,v] of [[-22.5,-27.95],[3.68,-25.32],[4.62,-27.95],[7.27,-29.42],[10.8,-37.8],[12.91,-41.2]]){
    if(!(Math.abs(tourHeight(1,u,v)-floorY)<.001))errors.push(['Xinyi floor',u,v])
   }
   for(const sign of [-1,1])for(let j=0;j<11;j++){
    const x=-7.07+sign*1.07,z=(sign<0?-31.683:-30.603)-j*.306,y=floorY+sign*(j+1)*.161
    if(!solid(x,y-.05,z)||Math.abs(tourHeight(1,x,z)-y)>.001)errors.push(['split tread',sign,j])
    for(let h=.15;h<=2.01;h+=.05)if(solid(x,y+h,z))errors.push(['split stair ceiling',sign,j,h])
   }
   for(let z=-30.49;z> -31.52;z-=.08){
    if(tourHeight(1,-8.14,z)!==floorY||!solid(-8.14,floorY-.05,z)||!(tourHeight(1,-6.00,z)>floorY))errors.push(['staggered entry',z])
   }
   if(!solid(-7.144,floorY+.46,-30.855)||solid(-8.15,4.72,-34.46)||!solid(-8.15,4.72,-35.565))errors.push(['landing rail or rear window'])
   // 05:13–27. Open court side, guard at waist level and split stair.
   for(let u=-22.36;u< -5.33;u+=.2){
    if(!solid(u,floorY+0.88,-26.6)||solid(u,floorY+1.57,-26.63))errors.push(['Xinyi parapet',u])
   }
   const sight=new T.Raycaster(new T.Vector3(-5.6,floorY+1.65,-27.94),new T.Vector3(0,0,1),0,2.1)
   const panels=scene.children.filter(o=>o.geometry?.type==='ExtrudeGeometry')
   if(sight.intersectObjects(panels,false).length)errors.push(['legacy round wall'])
   sight.ray.origin.x=-1.24
   if(!sight.intersectObjects(panels,false).length)errors.push(['round window surround missing'])
   if(!solid(-8.15,floorY+2.4,-31.27)||solid(-6.00,floorY+2.4,-31.27)||tourMove(1,-7.44,-31,-7.39,-31)!==false)errors.push(['split stair'])
   for(const u of [-3.9,-.74]){
    for(let z=-29.12;z> -29.81;z-=.02){
     if([.35,1.4,2.05].some(dy=>solid(u,floorY+dy,z)))errors.push(['door recess',u,z])
    }
    if(!solid(u,floorY+.6,-29.83))errors.push(['post-stair doorway',u])
   }
   for(const u of [-3.22,-2,.38]){
    if(!solid(u,floorY+.6,-29.22)||!solid(u,floorY+1.6,-29.285)||tourHeight(1,u,-30)!==undefined)errors.push(['missing bay after stair',u])
   }
   // Oblique stone lining must not fill the circular opening.
   sight.ray.origin.set(-.085,floorY+1.48,-27.94)
   const lining=scene.children.filter(o=>o.geometry?.type==='CylinderGeometry'&&o.geometry.parameters.radiusTop===.697)
   if(lining.length!==1||Math.abs(lining[0].geometry.parameters.height-.414)>.001||
    !solid(0,floorY+.45,-26.96)||tourMove(1,0,-27.3,0,-27.25)!==1||sight.intersectObjects([...panels,...lining],false).length)errors.push(['round window bore'])
   const turnGrips=scene.children.filter(o=>o.geometry?.type==='CylinderGeometry'&&
    Math.abs(o.geometry.parameters.height-1.95)<.001&&Math.abs(o.position.x-5.515)<.001)
   for(const h of [.628,1.078])if(turnGrips.filter(o=>Math.abs(o.position.y-floorY-h)<.001).length!==1)errors.push(['turn grip',h])
   for(const [u,v,du,dv] of [[5.24,-25,.04,0],[4.5,-24.85,0,.04],[3.96,-26.11,-.04,0]]){
    if(tourMove(1,u,v,u+du,v+dv)!==false)errors.push(['timber turn edge',u,v])
   }
   if(!solid(2.53,floorY+.674,-27.02)||solid(2.53,floorY+.73,-27.02))errors.push(['basin bed'])
   // 05:33–51. Trough is hollow with a protected lip and a passage opposite the cooler.
   if(!solid(2.46,floorY+0.62,-27.04)||solid(2.46,floorY+0.8,-27.04)||!solid(2.46,floorY+0.8,-27.36))errors.push(['trough'])
   if(!solid(1.56,floorY+0.87,-28.85)||solid(8.69,floorY+0.87,-28.85))errors.push(['cooler placement'])
   for(const [u,v,dv] of [[1.56,-28.17,-.04],[2.6,-27.7,.05],[0,-27.25,.05]]){
    if(tourMove(1,u,v,u,v+dv)!==false)errors.push(['fixture boundary',u,v])
   }
   for(const u of [5.73]){
    if(!solid(u,floorY+0.43,-29.28)||solid(u,floorY+0.43,-29.15))errors.push(['blocked door reveal',u])
   }
   // 06:10–14. Walk straight beyond the yellow turn. No court-side piers.
   for(let u=14.28;u<26.08;u+=.12){
    if(!solid(u,floorY+.55,-26.59)||solid(u,floorY+1.65,-26.59)||solid(u,floorY+1.55,-27.95))errors.push(['east gallery',u])
   }
   // The first tiled pier faces the west jamb. Its former location must be clear.
   if(!solid(-1.46,floorY+1.49,-26.83)||solid(-.44,floorY+1.49,-29.02)||
    tourMove(1,-.44,-28.54,-.44,-28.58)!==1)errors.push(['round window alignment'])
   for(const u of [-1.46,2.13,6.44,11.55,14.18,18.3,22.42]){
    if(!solid(u,floorY+1.49,-29.02)||tourMove(1,u,-28.54,u,-28.58)!==false)errors.push(['window pier',u])
   }
   if(!solid(14.18,floorY+1.43,-28.785)||!solid(13.99,floorY+1.7,-31.2)||
    tourMove(1,17,-27.03,17,-26.99)!==false||tourMove(1,26.11,-27.95,26.15,-27.95)!==1)errors.push(['yellow corner'])
   // 06:04–32. Entrance, table, two ends of the shelving and rear threshold.
   const studyGlass=batches.get(finish.pane).map(([m])=>m.elements).filter(m=>m[12]>6.78&&m[12]<11.34&&m[13]>floorY+1&&m[13]<floorY+3.1&&Math.abs(m[14]+29.3)<.2)
   if(!studyGlass.some(m=>Math.abs(m[12]-7.265)<.01&&m[13]>floorY+2.6)||
      studyGlass.filter(m=>Math.abs(m[6])>.05).length!==1)errors.push(['study transom and vent'])
   if(!solid(7.13,floorY+.75,-32.38)||!solid(7.366,floorY+.67,-32.33)||
      !solid(6.903,floorY+2.66,-30.05))errors.push(['fan chair and cabinet'])
   if(solid(7.27,floorY+1.32,-29.42)||solid(10.8,floorY+1.32,-37.8)||!solid(9.05,floorY+.75,-33.21)||solid(9.26,floorY+.75,-32.29))errors.push(['study openings and table'])
   if(tourMove(1,11.1,-30.48,11.15,-30.48)!==1||tourMove(1,11.1,-38.43,11.15,-38.43)!==1)errors.push(['shelf passage'])
   for(const z of [-31.1,-34,-36.83,-37.51]){
    if(tourMove(1,11.1,z,11.15,z)!==false||!solid(11.6,floorY+1.27,z))errors.push(['shelf side',z])
   }
   if(!solid(9.779,floorY+1.27,-37.78)||!solid(11.62,floorY+1.27,-37.78)||solid(10.71,floorY+1.27,-37.78))errors.push(['sidelight or rear exit'])
   if(tourMove(1,7.99,-32.33,7.95,-32.33)!==false)errors.push(['fan chair'])
   if(tourMove(1,11.1,-34,11.15,-34)!==false||tourMove(1,10.94,-32.95,10.9,-32.95)!==false)errors.push(['study furniture'])
   // 06:18–30. The window aisle is clear. Test both ends of the T and the shelf bypass.
   for(const u of [8.45,9.65]){
    if(!solid(u,floorY+.444,-32.41)||tourMove(1,u,-31.92,u,-31.96)!==false||
       tourMove(1,u,-31.48,u,-31.52)!==1)errors.push(['window chair',u])
   }
   for(const u of [8.76,9.41]){
    if(!solid(u,floorY+.444,-36.71)||tourMove(1,u,-37.2,u,-37.16)!==false)errors.push(['end seat',u])
   }
   for(let z=-31;z>=-37.7;z-=.1){
    if(tourMove(1,10.96,z,10.96,z-.05)!==1)errors.push(['shelf aisle',z])
   }
   for(const u of [7.08,7.77,8.46,9.15]){
    if(!solid(u,floorY+1.4,-37.36)||!solid(u,floorY+1.4,-38.02)||
       solid(u+.31,floorY+1.4,-37.78)||tourMove(1,u,-38.35,u,-38.30)!==false)errors.push(['study divider',u])
   }
   // 04:02–07. Wider blank wall on the west, gold panels and soffit.
   for(const u of [-37.94,-34.63]){
    if(!solid(u,4.01,-24.18)||solid(u,4.01,-24.035))errors.push(['portal reveal',u])
   }
   for(const u of [-36.52,-35.5]){
    if(!solid(u,4.01,-24.035)||solid(u,4.01,-23.72))errors.push(['double doors',u])
   }
   for(const u of [-39.8,-42.4,-45]){
    if(!solid(u,8.53,-20.98)||!solid(u,7.25,-20.81)||!solid(u,5.1,-21.64))errors.push(['west ribbon',u])
   }
   if(!solid(-36,5.87,-22.43)||solid(-36,5.4,-22.43))errors.push(['portal header'])
   // Bridge centreline reaches the solid return. Turn left for the
   // covered gallery, or line up on the other side of the stair pier.
   if(!solid(-34.03,3.4,-18.55)||solid(-38.43,3.4,-18.55)||!solid(-38.43,3.4,-21.85))errors.push(['apron alignment'])
   if(tourMove(1,-34.45,-18.55,-34.4,-18.55)!==false||tourMove(1,-38,-21.85,-38.05,-21.85)!==false)errors.push(['apron returns'])
   const cheeks=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>
    Math.abs(m[12]+31.4)<.001&&Math.abs(m[1]+2.997)<.001&&m[5]>.8)
   if(cheeks.length!==2||!cheeks.some(m=>m[14]<-19.66)||!cheeks.some(m=>m[14]>-19.66))errors.push(['inclined side walls'])
   for(const m of cheeks)for(const f of [-.5,0,.5]){
    const h=m[13]+m[5]/2+f*m[1]
    if(Math.abs(h-(2.79+.75-(f+.5)*2.997))>.001)errors.push(['cheek height',f,h])
   }
   // 100416 04:14. The stair runs alongside the level gallery.
   for(let i=0;i<17;i++){
    const u=-33.95+(i+.5)*.3
    const y=tourHeight(1,u,-19.66)
    const expected=2.79-2.997*(i+1)/17
    if(Math.abs(y-expected)>.001||!solid(u-.14,expected-.01,-19.66)||solid(u,expected+.02,-19.66))errors.push(['Siwei tread height',i,y])
    if(!solid(u,y-.04,-19.66)||Math.abs(tourHeight(1,u,-21.85)-2.79)>.001)errors.push(['Siwei parallel paths',u])
    if(tourMove(1,u,-20.30,u,-20.35)!==false)errors.push(['Siwei guard',u])
   }
   if(solid(-49.9,4.6,-13.35)||solid(-48.1,4.65,-13.35)||!solid(-48.1,3.46,-13.35)||
      solid(-49.3,4.5,-15.49)||!solid(-49.3,3.6,-15.49))errors.push(['bridge sightline and sill'])
   // 03:36. Two transverse beams flank the clear centre of the ceiling.
   for(const v of [-16,-17.5,-18.4]){
    if(!solid(-48.92,5.75,v)||!solid(-50.67,5.75,v)||solid(-49.58,5.76,v))errors.push(['landing beams',v])
   }
   if(!solid(-50.13,4.45,-15.5)||!solid(-50.56,4.6,-18.73))errors.push(['stair jambs'])
   for(const v of [-19.723,-17.597]){
    if(!solid(-45.66,3.3,v)||solid(-45.66,4.15,v))errors.push(['east timber guard',v])
   }
   // 100416 03:35–45. Landing precedes the two flights behind the grille.
   for(const z of [-16.35,-17.88])for(let u=-48.52;u> -50.46;u-=.1){
    if(!solid(u,3.01,z)||solid(u,3.42,z)||solid(u,4.52,z))errors.push(['stair lobby',u,z])
   }
   for(const sign of [-1,1])for(let j=0;j<10;j++){
    const u=-50.52-(j+.5)*.293,v=sign>0?-17.895:-16.3
    const h=3.7-4*3.7/22+sign*.157*(j+(sign>0?1:0))
    if(!solid(u,h-.04,v)||solid(u,h+.045,v))errors.push(['behind grille',sign,j])
   }
   if(!solid(-49.3,3.59,-20.01)||solid(-49.3,4.59,-20.01))errors.push(['blocked upper return'])
   if(tourMove(1,-47.38,-17,-47.43,-17)!==false)errors.push(['bridge side exit'])
   // 100416 03:15–27. Side cladding, recessed lift doors and bridge mouth.
   for(const h of [3.42,4.58,5.02]){
    if(!solid(-49.38,h,-6.52)||!solid(-49.16,h,-8.12)||solid(-49.39,h,-8.12))errors.push(['lift reveal',h])
    for(let x=-49.7;x<=-46.45;x+=.05)if(solid(x,h,-10.54))errors.push(['bridge obstruction',x,h])
   }
   for(const [u,v,du,dv] of [[-49.85,-6.63,.05,0],[-48.9,-11.32,0,-.05],[-47.37,-15,-.05,0],[-46.09,-16.8,.05,0]]){
    if(tourMove(1,u,v,u+du,v+dv)!==false)errors.push(['lift or bridge edge',u,v])
   }
   // 100416 03:02–11. Enclosed high window between two open spans.
   if(solid(-51.5,3.09,11.431)||solid(-49.55,4.6,11.423))errors.push(["orphaned pier trim"])
   for(const z of [8.8,4.8,2.8,1.3,-.4]){
    if(!solid(-49.22,3.72,z))errors.push(['missing parapet',z])
    for(let x=-49.35;x<-47.15;x+=.05)if(solid(x,4.63,z))errors.push(['blocked tree view',x,z])
   }
   if(!solid(-49.22,4.45,12.96)||!solid(-49.22,5.28,12.73))errors.push(['missing high window bay'])
   // 03:01–03:08. The window ends are clear below the projected
   // returns. The column opposite the bottle extends down to the floor.
   for(const z of [10.8,15.12]){
    if(solid(-49.44,3.47,z)||!solid(-49.44,4.47,z))errors.push(['window return',z])
   }
   if(!solid(-49.58,3.47,6.8)||tourMove(1,-49.92,6.8,-49.87,6.8)!==false)errors.push(['court pier foot'])
   const westTrunks=[...batches.get(branch)].map(([m])=>m.elements).filter(m=>m[12]<-45&&m[14]>-6&&m[14]<4&&m[13]<2&&m[13]>0)
   if(westTrunks.length<2)errors.push(['missing lift-side canopy'])
   for(const m of westTrunks){
    if(Math.hypot(m[12]+26.2,m[14]-7.2)<21.75)errors.push(['trunk in curve',m[12],m[14]])
   }
   for(const z of [10.8,6.8,2.8,-1.2]){
    if(tourMove(1,-51.04,z,-51.08,z)!==false||!solid(-51.42,4.52,z))errors.push(['gallery pier',z])
   }
   // 100416 02:39–44. The opening must survive final scene cuts.
   for(const h of [3.39,4.19,5.11]){
    for(let x=-52.76;x<=-51.3;x+=.05)if(solid(x,h,19.31))errors.push(['blocked door',x,h])
    for(const z of [17.53,20.47])if(!solid(-51.52,h,z))errors.push(['missing reveal',z,h])
   }
   // Check all four lines of sight after the campus opening cuts.
   for(const v of [18.0625,18.6875,19.3125,19.9375]){
    for(let u=-54.41;u<=-51.86;u+=.1){
     if(solid(u,4.91,v)||solid(u,5.42,v))errors.push(['door backing',u,v])
    }
    if(!solid(-54.62,4.91,v))errors.push(['missing interior return',v])
   }
   for(const [u,v,du,dv] of [[-48.43,19.72,-.05,0],[-47.79,18.49,0,-.05],[-47.12,19,.05,0]]){
    if(tourMove(1,u,v,u+du,v+dv)!==false)errors.push(['lower landing edge',u,v])
   }
   // 07:12–34 and 07:44–59. Equal counts, independent rises.
   const railCenters=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>m[5]>.039&&m[5]<.041)
   for(const [floor,base,rise] of [[1,4.29,.151],[2,8.065,.1754]]){
    for(const [u,v,du,dv,n,offset] of [[12.91,-41.2,0,-.3,5,0],[11.94,-43.91,-.288,0,15,5],[6.65,-42.78,0,.316,5,20]]){
     for(let i=0;i<n;i++){
      const x=u+(i+.5)*du,z=v+(i+.5)*dv,y=base+(offset+i+1)*rise
      if(!(Math.abs(tourHeight(floor,x,z)-y)<.001)||!solid(x,y-.01,z)||solid(x,y+.03,z)||solid(x,y+2.1,z))errors.push(['lift tread',floor,offset+i+1])
     }
    }
    const first=base+5*rise,second=base+20*rise
    for(const [x,z,y] of [[12.031,-42.7855,first],[11.9855,-42.871,first],[7.5745,-42.871,second],[7.529,-42.8255,second]]){
     for(const d of [.65,.91])if(!railCenters.some(m=>Math.hypot(m[12]-x,m[13]-y-d,m[14]-z)<.001))errors.push(['inner rail turn',floor,x,d])
    }
    for(const [x,y] of [[12.91,first],[6.65,second]]){
     if(!solid(x,y+1.32,-44.92)||!solid(x,y+1.98,-44.98)||solid(x+.387,y+1.98,-44.98)!==(floor===1))errors.push(['landing window',floor,x])
     if(!(Math.abs(tourHeight(floor,x,-43.91)-y)<.001))errors.push(['landing rise',floor,x])
    }
   }
   // 06:46 and 06:56. Keep the equipment below the sightline in both wells.
   for(const [origin,dir] of [[14.21,1],[5.13,-1]]){
    const eye=origin+dir*1.18
    for(const pitch of [-.89,1.25]){
     if(railLean(1,eye,-39.4,Math.PI,pitch)>-.6||railLean(1,eye,-39.4,0,pitch)!==0||
        railLean(1,origin,-39.4,Math.PI,pitch)!==0||railLean(1,eye,-40.2,Math.PI,pitch)!==0)errors.push(['well sightline',eye,pitch])
    }
    for(let h=3.56;h<floorY;h+=.06){
     if(!solid(origin+dir*1.18,h,-39.02)||!solid(origin+dir*.08,h,-37.53))errors.push(['well return',origin,h])
    }
    for(let j=0;j<5;j++){
     const u=origin+dir*(1.18+j*1.93)
     if(!solid(u,3.1,-36.47)||!solid(u,4.44,-39.02))errors.push(['unit or parapet missing',u])
     for(const h of [1,3.68,5.04,7,9,13.4,16])if(solid(u,h,-37.58))errors.push(['blocked light well',u,h])
     if(tourMove(1,u,-39.4,u,-39.35)!==false)errors.push(['entered equipment void',u])
    }
   }
   for(const y of [8.065,12.45]){
    for(let z=-37.46;z< -30;z+=.12)if(solid(8.61,y+1.53,z))errors.push(['study sightline',y,z])
    const level=y===8.065?2:3
    for(let z=-37.26;z< -30.16;z+=.09){
     if(solid(6.65,y+1.42,z)||!solid(6.65,y-.05,z)||tourHeight(level,6.65,z)!==y)errors.push(['window aisle',level,z])
    }
    if(tourMove(level,5.31,-39.88,5.31,-39.93)!==false||tourMove(level,4.45,-40.55,4.45,-40.6)!==level)errors.push(['cabinet return',level])
    if(tourMove(level,6.27,-40.56,6.23,-40.56)!==false||tourMove(level,6.65,-40.55,6.65,-40.5)!==level)errors.push(['hydrant side',level])
    if(!solid(10.35,y+1.33,-37.4)||solid(6.65,y+1.33,-37.4))errors.push(['study opening',level])
    if(!solid(8.61,y+.75,-35.54)||!solid(5.84,y+1.06,-40.38)||!solid(6.035,y+1.638,-40.756)||solid(4.55,y+1.06,-41.02))errors.push(['upper study fixtures',y])
   }
   // The old freestanding stair front was an extrusion, invisible to
   // the axis-aligned box tests. Probe both directions and the new aperture.
   const crosses=(origin,direction,length)=>new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...direction),0,length).intersectObjects(panels,false).length>0
   for(const z of [-27.92,-27.7,-27.44])for(const y of [12.55,13.24,14.08,14.45]){
    if(crosses([28,y,z],[1,0,0],10)||crosses([38,y,z],[-1,0,0],10))errors.push(['old wall in gallery',y,z])
   }
   for(const [dx,dy] of [[0,0],[.48,0],[0,-.48],[.42,.42],[-.61,0],[0,-.66]]){
    if(crosses([30.8+dx,14.13+dy,-27.66],[0,0,1],1.38)!==(Math.hypot(dx,dy)>.54))errors.push(['round opening',dx,dy])
   }
   if(!solid(20.8,13.02,-26.98)||solid(20.8,13.29,-26.98))errors.push(['basin depth'])
   // 140832 #174. Openings line up vertically on the field side.
   for(const [x,z,ys] of [[-.085,-26.51,[2.345,5.77,9.625,14.01]],[30.8,-26.51,[2.345,5.85,9.745,14.13]]]){
    for(const y of ys){
     if(crosses([x,y,z-.62],[0,0,1],.94)||!crosses([x+.85,y,z-.62],[0,0,1],.94))errors.push(['Xinyi circular window',x,y])
    }
   }
   // 100912 #118–160. Check the actual rendered surfaces. The old library
   // wall was rotated, so it escaped the axis-aligned collider checks.
   const cornerRay=(x,y,z,dx,dy,dz,far)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz).normalize(),0,far).intersectObjects(scene.children,false)
   for(const level of [4.29,8.065,12.45]){
    for(let j=1;j<=5;j++){
     const u=44.04+.31*j,v=-25.45+.31*j
     const hits=cornerRay(u+.4,level+.33,v,0,-1,0,.45)
     if(!hits.length||Math.abs(hits[0].point.y-level)>.01)errors.push(['diagonal slab',level,u,v])
    }
    if(cornerRay(45.5,level+1.65,-24.6,-1,-.35,.5,4).length)errors.push(['blocked field view',level])
    for(const h of [.755,.945,1.16]){
     if(!cornerRay(45.5,level+h,-24.6,-1,0,1,.65).length)errors.push(['missing corner rail',level,h])
    }
    // Include non-instanced extrusions, especially the old circular stair panel.
    if(cornerRay(43.5,level+1.65,-27.14,-1,0,0,12).length)errors.push(['stair panel across gallery',level])
    // Inspect ceiling coverage and the two service runs on both sides of each join.
    for(const u of [-17,8,11.73,11.75,19.81,19.83,26.53,26.55,31,40]){
     const low=level<5&&u<26.54
     if(!solid(u,level+(low?3.2:2.87),-26.94))errors.push(['Xinyi soffit',level,u])
     for(const dz of [0,.115])if(!solid(u,level+(level<5?2.4:2.487),(level<5?-28.52:-28.925)+dz))errors.push(['Xinyi pipes',level,u])
    }
    for(const h of [.42,1.65,2.12]){
     const hit=cornerRay(43.4,level+h,-27.95,1,0,0,3)[0]
     if(!hit||hit.distance<2.05||hit.distance>2.55)errors.push(['diagonal door approach',level,h,hit?.distance])
    }
    for(const h of [.961,1.16]){
     if(!solid(42.98,level+h,-26.54))errors.push(['Xinyi handrail elbow',level,h])
    }
    for(const dz of [0,.115]){
     if(!solid(44.018,level+2.65,(level<5?-28.52:-28.925)+dz))errors.push(['Xinyi pipe end',level,dz])
    }
    // From the sink to the round opening the coping and both rails stay straight.
    for(const u of [23,26.54,27.1,28.67,35,40]){
     for(const h of [-.32,.44,.76])if(!solid(u,level+h,-26.57)||solid(u,level+h,-25.51))errors.push(['Xinyi edge',level,h,u])
    }
    for(const h of [.961,1.16]){
     if(!cornerRay(27.12,level+h,-26.9,0,0,1,.4).length)errors.push(['Xinyi rail',level,h])
    }
    for(const u of [-18,-10,16,23]){
     if(!solid(u,level+.48,-26.59)||solid(u,level+.48,-26.36)||!solid(u,level-.06,-29.25))errors.push(['Xinyi alignment',u,level])
    }
    if(level>8&&cornerRay(31,level+1.65,-27.95,-1,0,0,54).length)errors.push(["Xinyi gallery",level])
    if(cornerRay(28,level+1.65,-27.95,1,0,0,15).length)errors.push(['library wall across gallery',level])
   }
   if(!solid(46.18,14,-23.45)||solid(46.18,14,-21.95))errors.push(['corner post setback'])
   const gapRay=cornerRay(46.38,13.85,-26.61,1,0,-1,1.1)
   if(!gapRay.length||gapRay[0].distance<.74)errors.push(['sliding door recess',gapRay[0]?.distance])
   for(const level of [8.065,12.45]){
    for(const rack of [-19.42,-16.82]){
     if(!cornerRay(45.45,level+.53,rack+.15,1,0,0,.4).length||cornerRay(46.63,level+.53,rack+.15,-1,0,0,.44).length)errors.push(['rack side',level,rack])
    }
    if(!cornerRay(46.55,level+1.96,-19.1,-1,0,0,.8).length||cornerRay(46.55,level+1.62,-19.1,-1,0,0,.8).length)errors.push(['north screen or sightline',level])
    if(cornerRay(46.44,level+1.674,27.87,-1,0,0,.88).length)errors.push(['orphan louver',level])
    if(!solid(47.79,level+.85,18.15)||solid(47.79,level+.85,22.65))errors.push(['south cabinet and clear recess',level])
    if(!solid(46.37,level+.58,15.99)||solid(46.37,level+.58,22.65))errors.push(['south trough',level])
    if(!solid(47.79,level+.85,-8.65)||!solid(47.74,level+1,-14.67))errors.push(['renai fittings',level])
   }
   // The ends are solid, while the central cells use angled boards.
   for(const z of [-33.02,-29.65]){
    if(!solid(11.66,13.89,z)||!solid(11.943,13.89,z))errors.push(['shelf end',z])
   }
   if(!solid(10.99,12.91,-33.08)||solid(10.99,12.91,-33.45))errors.push(['short bench'])
   const trims=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>
    Math.abs(m[12]-11.94)<.001&&m[14]>-32.77&&m[14]<-29.90&&Math.abs(m[9])>.01)
   if(trims.length<20||new Set(trims.map(m=>Math.round(m[9]/m[10]*10))).size<8)errors.push(['irregular shelf',trims.length])
   for(let z=-33.5;z<-27.7;z+=.09)if(solid(12.47,13.98,z)||!solid(12.47,12.41,z))errors.push(['exit lane',z])
   // 08:28–43. End supports, projecting sill and cables must survive
   // the campus cuts without sealing either side of the through aisle.
   if(!solid(3.94,14.31,-26.73)||!solid(4.123,13.31,-27.16)||!solid(21.51,14.45,-26.65))errors.push(['outer supports'])
   if(!solid(14.68+.331,13.87,-29.176)||!solid(9.3,14.937,-28.925))errors.push(['sash and cable'])
   if(tourMove(3,4.11,-27.54,4.11,-27.5)!==false)errors.push(['west return collision'])
   for(const centre of [0,9,18]){
    const heights=foliage.map(([m])=>m.elements).filter(a=>Math.abs(a[12]-centre)<4&&a[14]<-17&&a[14]>-25&&a[13]>7)
     .map(a=>a[13]+Math.hypot(a[1],a[5])/2)
    const tip=Math.max(...heights)
    if(!(tip>14.8&&tip<16))errors.push(['study crown',centre,tip])
   }
   // 08:27–08:46. Test the whole length, including the two previous seams.
   for(let u=28.4;u<33.14;u+=.15){
    if(!solid(u,12.4,-29.68)||solid(u,13.8,-29.68)||!solid(u,13.8,-30.21))errors.push(['recess',u])
   }
   for(const y of [8.065,12.45]){
    if(!solid(-23.84,y+.45,-27.95)||solid(-23.84,y+1.45,-27.95))errors.push(["west boundary",y])
    if(solid(-7.83,y+1.45,-27.95))errors.push(["old west wall",y])
   }
   for(let u=-23.48;u<19.8;u+=.13){
    if(!solid(u,12.95,-26.57)||!solid(u,12.41,-27.95))errors.push(['gallery gap',u])
    if(solid(u,13.9,-27.95))errors.push(['gallery obstruction',u])
   }
   for(const u of [-4.79,-1.94,.91,6.22,6.72,9.66,11.72,14.11,16.66,19.54]){
    if(tourMove(3,u,-28.72,u,-28.77)!==false)errors.push(['gallery pier',u])
   }
   for(const [m] of foliage){
    const a=m.elements
    if(a[12]>3.5&&a[12]<20&&a[13]>10&&a[14]>-25.01&&a[14]-(Math.abs(a[2])+Math.abs(a[6]))/2< -25.32)errors.push(['leaf in gallery',a[12],a[14]])
   }
   // 06:32 and 07:34. Both axes must remain clear after all scene cuts.
   for(const [x,y,n,s] of [[12.91,5.23,-42,-38],[6.65,9.6,-41.2,-36.72]]){
    for(let z=n;z<s;z+=.1)if(solid(x,y,z))errors.push(['lift lobby obstruction',x,z])
   }
   if(tourMove(1,14.36,-40.54,14.36,-40.59)!==false||tourMove(1,10.55,-40.64,10.55,-40.69)!==false)errors.push(['lobby fixtures'])
   if(!solid(8.31,4.60,-40.91)||solid(10.55,4.60,-40.91)||!solid(9.41,5.32,-41.14))errors.push(['lift stack and door order'])
   if(tourMove(1,8.31,-40.35,8.31,-40.4)!==false||tourMove(1,10.55,-40.35,10.55,-40.4)!==1)errors.push(['stack clearance'])
   // 100416 02:14–23. One purple parapet, a supported pier and a clear turn.
   for(const y of [3.94,4.47,5.39,6.15]){
    if(!solid(-47.96,y,32.44))errors.push(['missing turn pier',y])
    if(solid(-49.1,y,32.04))errors.push(['duplicate gallery guard',y])
   }
   for(const [u,v,du,dv] of [[-50.4,31.47,0,-.05],[-47.13,31.55,.05,0],[-48.45,26,-.05,0],[-47.13,23,.05,0]]){
    if(tourMove(1,u,v,u+du,v+dv)!==false)errors.push(['timber edge',u,v])
   }
   // 140600 #226. Continuous purple sill between landing piers.
   for(const [x,z] of [[-47.26,32.22],[-46.35,32.22],[-45.1,32.22],[-43.84,32.22]]){
    if(!solid(x,4.02,z)||!solid(x,4.88,z)||solid(x,4.55,z))errors.push(['east parapet',x,z])
   }
   // 100416 01:56. Looking south, the east leaf opens into the room.
   for(const y of [4.15,5.2]){
    if(!solid(-51.435,y,36.54)||!solid(-49.66,y,37.1))errors.push(['missing door leaf',y])
    for(let z=36.4;z<38.4;z+=.05)if(solid(-50.05,y,z))errors.push(['blocked sightline',y,z])
   }
   // 140600 233–255. Verify the three cupboard bays, the short
   // cheek and the collision stop after all room and gallery cuts.
   for(const z of [32.74-.832,32.74,32.74+.832]){
    for(let j=0;j<9;j++)if(!solid(westShift-59.048,3.855+j*.202,z))errors.push(['wood face',z,j])
   }
   for(let i=0;i<10;i++){
    if(!solid(westShift-59.01+i*.042,4.58,31.94))errors.push(['cheek gap',i])
   }
   // Check both sides of the measured pier in the assembled lobby.
   for(const y of [4.08,5.01,6.11]){
    for(const dx of [-.23,.23])if(!solid(westShift-57+dx,y,34.32))errors.push(['pier width',dx,y])
    if(solid(westShift-57.35,y,34.32))errors.push(['old pier edge',y])
   }
   // 140600 257–259. The desk partition must stay behind the
   // continuous right-hand corner when viewed from the stair.
   for(const y of [4.16,5.30,6.48]){
    for(const z of [36.55,36.72,37.54,38.83,39.16]){
     if(!solid(westShift-57.2,y,z)||solid(westShift-57.9,y,z))errors.push(['stair flank',y,z])
    }
    for(const dx of [.05,.5,.99])if(!solid(westShift-57.28+dx,y,36.57))errors.push(['door flank',y,dx])
   }
   // Test the assembled room after all crop passes, not only westStair.
   const door=westShift-55.28
   const roomBoxes=solids.filter(m=>Math.abs(m[12]-door)<m[0]/2+1&&Math.abs(m[14]-37.5)<m[10]/2+2.5)
   const roomHit=(x,y,z)=>roomBoxes.some(m=>Math.abs(x-m[12])<m[0]/2&&Math.abs(y-m[13])<m[5]/2&&Math.abs(z-m[14])<m[10]/2)
   for(const [dx,y,z] of [[-.38,4.6,38.24],[.47,4.84,39.69],[.47,6.01,39.90]]){
    if(!solid(door+dx,y,z))errors.push(['lost office interior',dx,y,z])
   }
   for(const dx of [.26,.44,.60])for(let i=0;i<=60;i++){
    const u=door+dx,v=35.9+i*.05
    if(!roomHit(u,3.69,v)||[3.98,4.44,4.73,5.2].some(y=>roomHit(u,y,v)))errors.push(['room path',u,v])
   }
   // 121318 174–182. Check the assembled scene after the arcade
   // trim, not just the uncut wall in the stair builder.
   for(const y of [4.03,4.83,5.71,6.35]){
    for(const u of [-56.49,-55.35,-54.28]){
     if(!solid(u,y,36.43)||tourMove(1,u,36.76,u,36.72)!==false)errors.push(['switch return',u,y])
     if(solid(u,y,37.12))errors.push(['blocked turn around switch',u,y])
    }
    if(!solid(-54.25,y,36.12)||solid(-53.36,y,36.43))errors.push(['cabinet reveal',y])
   }
   if(!solid(-54.6226,4.81,36.519))errors.push(['switch plate'])
   // Check the finished sill on both sides of the former crop.
   for(let j=0;j<16;j++){
    const u=-54.12+j*.1
    for(const z of [36.374,36.435,36.496])if(!solid(u,3.703,z))errors.push(['short sill',u,z])
    if(!solid(u,3.69,36.31)||!solid(u,3.69,36.55))errors.push(['unsupported sill',u])
   }
   for(const z of [35.13,35.46])if(!solid(-54.143,5.45,z))errors.push(['missing cabinet',z])
   if(!solid(-53.95,4.71,34.46))errors.push(['missing fire box'])
   for(const [u,v,du,dv] of [[-60.14,38.92,-.05,0],[-59.81,38.66,0,-.05],[-59.81,39.08,0,.05]]){
    if(tourMove(1,u,v,u+du,v+dv)!==false)errors.push(["vestibule boundary",u,v])
   }
   // 170957 20.65–23.3. Sign wall, short rail and the opening
   // toward the toilet must all coexist after the arcade cut.
   if(!solid(-56.71,5.12,41.57)||!solid(-56.587,4.76,41.57))errors.push(['sign wall'])
   if(solid(-56.71,5.12,39.64)||solid(-56.71,5.12,42.1)||!solid(-56.71,4.34,41.765))errors.push(['rail return'])
   if(!solid(-55.5,7.14,40.4))errors.push(['return ceiling'])
   for(const u of [-56.05,-55.35,-54.31]){
    for(let v=39.64;v<42.21;v+=.1){
     if(!solid(u,3.68,v)||tourHeight(1,u,v)!==3.7||solid(u,4.61,v))errors.push(['landing',u,v])
    }
    if(!solid(u,4.61,42.50)||solid(u,5.13,42.50))errors.push(['divider',u])
    for(let v=42.7;v<43.5;v+=.1){
     if(solid(u,3.68,v)||tourMove(1,u,v-.05,u,v)!==false)errors.push(['well',u,v])
    }
   }
   for(let v=41.8;v<45.25;v+=.1){
    if(!solid(-53.65,3.68,v))errors.push(['east edge',v])
   }
  }
  const seen=new Set()
  // Check the actual transformed top face along the gate ramp.
  const incline=[...batches.values()].flat().map(([m])=>m.elements).find(m=>
   Math.abs(m[12]+41.795)<.001&&Math.abs(m[14]-53.47)<.001&&Math.abs(m[0]-3.69)<.001)
  if(k===0){
   if(!incline)errors.push(['missing side ramp'])
   else for(let u=-43.64;u< -39.95;u+=.05){
    const top=incline[13]+incline[5]/2+(u-incline[12])*incline[1]/incline[0]
    if(Math.abs(top-tourHeight(0,u,53.43))>.001)errors.push(['ramp grade',u,top])
   }
   for(const [u,v] of [[-43.75,51.5],[-42.1,52.43],[-41.5,54.15]]){
    if(tourMove(0,u,v-.05,u,v)!==false)errors.push(['gate wall',u,v])
   }
  }
  // The longitudinal shear gives the timber deck a continuous grade.
  const inclineBoards=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>m[14]>=-25.32&&m[14]<=-24.03&&m[10]===1.74&&m[5]===.024)
  const timber=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>
   m[10]>.08&&m[5]===.135&&((m[12]===-47.79&&m[14]>19.96&&m[14]<30.14)||(m[12]===-46.73&&m[14]>-17.53&&m[14]<-11.73)))
  if(k===1){
   if(inclineBoards.length!==153)errors.push(['north ramp boards',inclineBoards.length])
   for(const m of inclineBoards)for(const f of [-.5,0,.5]){
    const u=m[12]+m[0]*f,h=m[13]+m[5]/2+m[1]*f
    const z=m[14]+m[2]*f
    if(Math.abs(z-(-24.03-1.29*(u+24.288)/27.968))>.0001||!(Math.abs(h-tourHeight(1,u,z))<.0001))errors.push(['north ramp grade',u,h])
   }
   if(timber.length!==153||timber.filter(m=>m[12]===-46.73).length!==56)errors.push(['wood plank count',timber.length])
   for(const m of timber)for(const f of [-.5,0,.5]){
    const tz=m[14]+m[10]*f,ty=m[13]+m[5]/2+m[9]*f
    if(Math.abs(ty-tourHeight(1,m[12],tz))>.0001)errors.push(['wood slope',tz,ty])
   }
  }
  // Sample the actual sheared slabs at the walker, including the two
  // grades either side of the planter.
  const apronSlopes=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>
   (Math.abs(m[12]+51.175)<.001&&Math.abs(m[14]-45.625)<.001&&m[9])||
   (Math.abs(m[12]+46.305)<.001&&Math.abs(m[14]-50.945)<.001&&m[0]>5.38&&m[9]<0))
  if(k===0&&apronSlopes.length!==2)errors.push(['missing apron slope'])
  // Sample the actual tilted slab at the foot, not its centre elevation.
  const slabs=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>
   !m[2]&&!m[4]&&!m[6]&&!m[8]&&m[5]>0&&m[5]<.35&&m[0]>.08&&m[10]>.08)
  const gaps=[]
  for(const [u,v] of points.slice(1)){
   const a=x,c=z,n=Math.ceil(Math.hypot(u-a,v-c)/.052)
   for(let j=1;j<=n;j++){
    const h=walkHeight(),tx=a+(u-a)*j/n,tz=c+(v-c)*j/n
    move(tx,tz)
    if(Math.hypot(tx-x,tz-z)>.001)return {block:[x,z,deck,u,v,h],errors}
    const y=walkHeight()
    max=Math.max(max,Math.abs(y-h))
    if(Math.abs(y-h)>.205)errors.push(['jump',x,z,h,y])
    const onRamp=incline&&deck===0&&Math.abs(x-incline[12])<=incline[0]/2+.001&&
     Math.abs(z-incline[14])<=incline[10]/2&&Math.abs(incline[13]+incline[5]/2+(x-incline[12])*incline[1]/incline[0]-y)<.001
    const onNorth=deck===1&&inclineBoards.some(m=>Math.abs(x-m[12])<=m[0]/2+.0001&&Math.abs(z-m[14]-(x-m[12])*m[2]/m[0])<=m[10]/2&&
     Math.abs(m[13]+m[5]/2+(x-m[12])*m[1]/m[0]-y)<.0001)
    const onTimber=deck===1&&timber.some(m=>Math.abs(x-m[12])<=m[0]/2&&Math.abs(z-m[14])<=m[10]/2+.0001&&
     Math.abs(m[13]+m[5]/2+(z-m[14])*m[9]/m[10]-y)<.0001)
    const onApron=deck===0&&apronSlopes.some(m=>Math.abs(x-m[12])<=m[0]/2+.001&&Math.abs(z-m[14])<=m[10]/2+.001&&
     Math.abs(m[13]+m[5]/2+(x-m[12])*m[1]/m[0]+(z-m[14])*m[9]/m[10]-y)<.035)
    if(tourHeight(deck,x,z)!==undefined&&count%3===0&&!onApron&&!onRamp&&!onNorth&&!onTimber&&!slabs.some(m=>
     Math.abs(x-m[12])<m[0]/2+.008&&Math.abs(z-m[14])<m[10]/2+.008&&Math.abs(m[13]+m[5]/2+(x-m[12])*m[1]/m[0]+(z-m[14])*m[9]/m[10]-y)<.035)){
     if(!gaps.length||Math.hypot(x-gaps.at(-1)[0],z-gaps.at(-1)[1])>.8)gaps.push([x,z,y])
    }
    if(count++%3===0&&deck>=0)for(const m of obstacles){
     if(Math.abs(x-m[12])>m[0]/2+.06||Math.abs(z-m[14])>m[10]/2+.06||m[13]+m[5]/2<y+.35||m[13]-m[5]/2>y+1.76||seen.has(m))continue
     seen.add(m);errors.push(['clip',x,z,y,m[12],m[13],m[14],m[0],m[5],m[10]])
    }
   }
  }
  return {deck,count,max,errors,gaps}
 }
 `
 const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()+'/src'},bundle:true,write:false}).outputFiles[0].text
 await p.route('**/campus.js',q=>q.fulfill({body:js,contentType:'application/javascript'}))
 await p.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
 const views=await p.evaluate(()=>window.scooterViews)
 assert.equal(views.length,4)
 for(const gap of views)assert.ok(gap>.04&&gap<.065,"view from B2 to headlamp "+gap)
 const [empty,...cars]=await p.evaluate(()=>window.stalls)
 assert.ok(empty>8.6&&empty<8.9,'Stall 14 back wall '+empty)
 for(const d of cars)assert.ok(d>3.6&&d<4.5,'B2 parked car '+d)
 assert.deepEqual(await p.evaluate(()=>window.eastObstructions),[])
 for(const h of await p.evaluate(()=>window.exitBeam))assert.ok(h>=2.50&&h<2.56,"B2 beam "+h)
 assert.deepEqual(await p.evaluate(()=>window.riserOffsets.sort()),[504,525])
 routes.push([1,[[-50.14,33.26],[-50.14,38.86],[-50.14,33.26],[-52.61,33.26],[-52.61,30.43]]])
 routes.push([1,yellowTurn],[1,[...yellowTurn].reverse()])
 const logs=await p.evaluate(r=>r.map(window.walkTour),routes)
 console.log(JSON.stringify(logs,(k,v)=>typeof v==='number'?+v.toFixed(3):v))
 for(const [i,t] of logs.entries()){
  if(i===7)assert.equal(t.max,0)
  assert.equal(t.block,undefined)
  assert.equal(t.deck,[3,-1,1,1,2,0,1,1,0,0,2,0,0,0,1,1,1,1,1,1,1,2,3,3,3,0,0,0,0,-1,-1,-1,-1,-2,-2,-2,-2,1,1,1][i])
  assert.deepEqual(t.errors,[])
  assert.deepEqual(t.gaps,[])
 }
 }finally{await browser.close()}
})()
