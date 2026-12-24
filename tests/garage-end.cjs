const assert=require('node:assert/strict')
const code=require('esbuild').buildSync({entryPoints:['src/buildings/parking/garage.js'],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text
const m={exports:{}}
new Function('module','exports','document',code)(m,m.exports,{createElement:()=>({getContext:()=>({fillText(){},fillRect(){},strokeRect(){},createRadialGradient:()=>({addColorStop(){}})})})})
const {garageFree,entryPier,pipePier}=m.exports
// Approach the rail and return along the centre of the aisle.
for(let u=-entryPier-4.4;u<=24.35;u+=.05)assert.ok(garageFree(-1,u,13))
for(let south=11.9;south<14.26;south+=.05){
 assert.ok(!garageFree(-1,24.45,south))
 assert.ok(!garageFree(-1,24.79,south))
}
for(let u=10;u<14;u+=.1){
 assert.ok(!garageFree(-1,u,10.6))
 assert.ok(!garageFree(-1,u,15.5))
}
for(let south=13;south>1;south-=.05)assert.ok(garageFree(-1,0,south))
// Approach the east face of the hydrant and pass the opposite cycle recess.
assert.equal(garageFree(-1,-entryPier+.66,11.65),false)
assert.equal(garageFree(-1,-entryPier+.66,13),true)
assert.equal(garageFree(-1,-entryPier+1.08,11.65),true)
assert.equal(garageFree(-1,-entryPier+1.08,14.35),false)
assert.equal(garageFree(-1,-entryPier-.25,13.76),false)
// Step out of the aisle at 02:01, stopping before the guard.
for(let south=13;south>9.5;south-=.05)assert.ok(garageFree(-1,-24,south))
for(const [u,south] of [[-24,9.47],[-22.02,10],[-26.2,10],[-36.8,10]])
 assert.equal(garageFree(-1,u,south),false)
for(const z of [5,10.5,16,21.5,27,32.5])assert.equal(garageFree(-1,-z,13.95),false)
for(const z of [7.75,13.25,18.75,24.25,29.75])assert.ok(garageFree(-1,-z,13.95))
// The first open railing is accessible from the B1 aisle only.
for(const u of [-(32.5+pipePier)/2,-(pipePier+entryPier)/2]){
 for(let south=13;south>11.18;south-=.05)assert.ok(garageFree(-1,u,south))
 assert.equal(garageFree(-1,u,11.16),false)
}
for(const u of [-entryPier,-pipePier,-32.5]){
 assert.equal(garageFree(-1,u,11.6),false)
 assert.equal(garageFree(-1,u,13.9),false)
 assert.equal(garageFree(-1,u,13),true)
}
for(const [u,south] of [[-43,9.3],[-45,10],[-50,10.84],[-39,11]])assert.ok(!garageFree(-1,u,south))
// B1 first guard extends 33 cm farther than the following two bays.
for(let u=-50.9;u< -entryPier-.60;u+=.05){
 assert.equal(garageFree(-1,u,10.84),false)
 assert.equal(garageFree(-1,u,10.86),true)
 assert.equal(garageFree(-1,u,11),true)
}
assert.equal(garageFree(-1,-51.2,11),false)
// Regression: the B2 wall formerly filled the entire B1 opening.
const entry=require('esbuild').buildSync({stdin:{contents:"export * from './src/buildings/parking/vehicle-entry.js'; export {Matrix4} from 'three'",resolveDir:process.cwd()},bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text
const r={exports:{}},boxes=[]
new Function('module','exports','document',entry)(r,r.exports,{createElement:()=>({getContext:()=>({fillText(){},fillRect(){}})})})
const pipes=[],surfaces=[]
r.exports.entranceGeometry({add(m){if(m.isMesh)surfaces.push(m)}},(...box)=>{
 boxes.push(box)
 const matrix=new r.exports.Matrix4()
 if(box[6]===0xb73928)pipes.push(matrix)
 return [matrix]
},()=>{})
// 170957 02:14–18. The right post remains ahead after the north sign.
// Count physical shafts only, excluding the fine horizontal joint strips.
const bike=r.exports.ramps[0]
{
const {apron,depth,half}=r.exports.bikeDrain
const grilleX=bike.end+apron+depth/2
const bars=boxes.filter(([x,y,z,w,h,d])=>Math.abs(x-grilleX)<1e-6&&d===.009&&w>.2)
for(const sign of [-1,1]){
 const panel=bars.filter(([,y,z])=>sign*(z-bike.z)>0)
 assert.equal(panel.length,32)
 for(const [,y,z,w,h] of panel){
  assert.ok(Math.abs(y+h/2+bike.drop)<1e-6)
  assert.ok(Math.abs(z-bike.z)<half)
 }
}
assert.ok(boxes.some(([x,y,z,w,h,d])=>Math.abs(x-grilleX)<1e-6&&d===2*half&&y+h/2<-bike.drop-.06))
}
const southPosts=boxes.filter(([x,y,z,w,h,d])=>
 x>bike.start&&x<=bike.end&&Math.abs(z-49.42)<.01&&h>3&&w>.4&&d>.4)
assert.equal(southPosts.length,2)
const [approach,threshold]=southPosts.map(b=>b[0]).sort((a,b)=>a-b)
assert.equal(threshold,bike.end)
// 170957 02:17.5: at 480 px wide the drain spans ~86 px and the
// post face ~72 px. Check relative depth instead of assuming constant speed.
const separation=threshold-(approach-.26)
// Measured 170957 interquartile focal length at 640 px is 522–540.
// Allow 4 px edge-pick variation on the grille and column.
assert.ok(separation>.75*522*(2.36/90-.52/68)&&separation<.75*540*(2.36/82-.52/76))
for(const post of southPosts)assert.ok(post[2]-post[5]/2>=bike.z+bike.half)
// First opening has no pipe. Its successor contains a sloping run and an elbow.
assert.equal(pipes.length,2)
const line=pipes[0].elements
for(const t of [-.5,.5]){
 const x=line[12]+t*line[4],y=line[13]+t*line[5]
 const height=y-r.exports.rampY(bike,x)
 if(t<0){
  assert.ok(Math.abs(x-r.exports.portalX-7.10)<.001&&x<approach)
  assert.ok(height>.10&&height<.18)
 }else{
  assert.ok(Math.abs(bike.end-x-1.14)<1e-6)
  assert.ok(height>.65&&height<.74)
 }
 assert.ok(line[14]<bike.z-bike.half-.32-.068)
}
assert.ok(Math.abs(pipes[1].elements[6])>.15)
const filled=(u,h)=>boxes.some(([x,y,z,w,t,d])=>Math.abs(x-u)<w/2&&Math.abs(h-y)<t/2&&Math.abs(z-43.89)<d/2)
// The ramp surface, controller and exposed side must agree on the grade.
const carRamp=r.exports.ramps[1]
const slabs=surfaces.filter(m=>m.geometry.parameters?.depth===6&&m.geometry.parameters.height===.16)
assert.equal(slabs.length,3)
const bikeRamp=r.exports.ramps[0]
assert.ok(Math.abs(carRamp.end-carRamp.start-17.70)<1e-6)
assert.ok(Math.abs(bikeRamp.end-r.exports.portalX-14.25)<1e-6&&Math.abs(bikeRamp.start-r.exports.portalX-3.72)<1e-6)
for(const ramp of [bikeRamp,carRamp]){
 assert.ok(Math.abs(r.exports.rampY(ramp,ramp.start))<1e-7)
 for(let x=ramp.end;x<ramp.end+4;x+=.05)assert.equal(r.exports.rampY(ramp,x),-ramp.drop)
}
// A view over the first B1 rail must look down onto the striped car lane.
for(let x=bikeRamp.end;x<=bikeRamp.end+4.44;x+=.05)
 assert.ok(r.exports.rampY(carRamp,x)<-bikeRamp.drop)
const share=(-55.45-carRamp.start)/(carRamp.end-carRamp.start)
assert.ok(share>.69&&share<.71)
assert.ok(Math.abs(carRamp.lowerGrade-.15)<.01)
for(const m of slabs){
 m.updateMatrix()
 const pos=m.geometry.attributes.position
 for(let i=0;i<pos.count;i++){
  if(pos.getY(i)<0)continue
  const x=pos.getX(i),h=pos.getY(i),mat=m.matrix.elements
  const u=mat[0]*x+mat[4]*h+mat[12]
  assert.ok(Math.abs(r.exports.rampY(carRamp,u)-(mat[1]*x+mat[5]*h+mat[13]))<1e-5)
 }
}
for(const u of [bikeRamp.end+.12,bikeRamp.end+.8,-53.2,-44.76]){
 assert.ok(!filled(u,-1.45))
 assert.ok(!filled(u,-4))
 assert.ok(u<carRamp.end?r.exports.rampAt(u,40.8)===carRamp:garageFree(-2,u+3.56,6))
}
assert.ok(filled(carRamp.start+0.54,-1.45))
assert.ok(r.exports.rampY(carRamp,-53.2)>-6.2)
// Both nose-in spaces must face the flat aisle without a retaining wall.
for(const center of [-48.84,-46.24]){
 for(const dx of [-.86,0,.86]){
  const u=center+dx
  assert.ok(u>carRamp.end+.24)
  assert.equal(r.exports.rampY(carRamp,u),-6.2)
  assert.ok(garageFree(-2,u+3.56,6))
  assert.ok(!boxes.some(([x,y,z,w,h,d])=>Math.abs(x-u)<w/2&&
   Math.abs(z-37.71)<d/2&&Math.abs(y+5.35)<h/2))
 }
}
assert.equal(r.exports.rampY(carRamp,-44.76),-6.2)
for(const box of boxes){
 const pos=box[7]?.attributes?.position
 if(pos)assert.ok(pos.array.every(Number.isFinite))
}
// B2: pass the former wall at u=15.8. The extent after the last
// visible columns is provisional and ends before the back wall.
for(let u=-40;u<34.8;u+=.05)assert.ok(garageFree(-2,u,6))
assert.ok(!garageFree(-2,35.5,6))
assert.ok(!garageFree(-2,-3,1.82))
assert.ok(garageFree(-2,2.72,.48))
assert.ok(garageFree(-2,0,1.5))
const beams=boxes.filter(([, ,z,w,h,d])=>z===40.8&&w===.28&&h===.29&&d===5.96)
assert.ok(beams.length>=6)
for(const [x,y] of beams){
 const {ramps,rampY}=r.exports
 assert.ok(Math.abs(y+.145-(rampY(ramps[1],x-.14)>-2.86?3.12:-.285))<1e-6)
 assert.ok(y-.203-rampY(ramps[1],x-.14)>2.2)
}
// Pedestrian return beside the ramp. The portal override must not
// allow walking through the two parallel parapets or their end caps.
for(const [x,z] of [[-63,51.9],[-63,53.93],[-68.9,52.98],[-69.15,51]])assert.equal(r.exports.entryFree(0,x,z),false)
for(const [x,z] of [[-63,52.93],[-68.1,52.93],[-68.1,51],[-68.1,47.8]])assert.equal(r.exports.entryFree(0,x,z),true)
for(const z of [49.44,47.8])assert.equal(r.exports.entryFree(0,-68.1,z),true)
assert.equal(r.exports.entryFree(0,r.exports.portalX,40.8),false)
// Ground passage over the garage, including the setback by the planters.
const passage={exports:{}}
new Function('module','exports',require('esbuild').buildSync({
 entryPoints:['src/routes/west-link.js'],bundle:true,platform:'node',format:'cjs',write:false
}).outputFiles[0].text)(passage,passage.exports)
const {linkX,half,linkFree,linkHeight}=passage.exports
const eastWall=[]
passage.exports.westLink((...box)=>{const elements=[];eastWall.push([...box,elements]);return [{elements}]},()=>0)
// The near pad is behind the low wall. Only the far pad follows the number line.
{
const {edge,line,postZ,treeX,treeZ}=passage.exports.westStart
const pads=eastWall.filter(([, , ,w,h,d,color])=>color===0x218762&&w===.51&&h===1.78&&d===.51)
assert.deepEqual(pads.map(([x,,z])=>[x,z]),[[line,postZ],[edge,29.69]])
assert.ok(line-edge>1 && edge>=-47.5)
assert.ok(treeX>line+.51 && treeZ<postZ && treeZ+1.06<28.5-6.67)
// Sample the rendered sloping box at each station, not its centre height.
for(let at=23;at<=39.67;at+=.02){
 const foot=passage.exports.trackRampHeight(-45.6,at)??linkHeight(-45.6,at)??-1.055
 let supported=false
 for(const [x,y,z,w,h,d,,e] of eastWall){
  if(Math.abs(at-z)>d/2+1e-7||Math.abs(x+45.6)>w/2+.24)continue
  const cy=y+(at-z)*(e[9]||0)/d
  if(Math.abs(cy+h/2-foot)<1e-5)supported=true
  assert.ok(cy-h/2>foot+1.9||cy+h/2<=foot+.01,[at,foot,x,y,z])
 }
 if(at>=30.34)assert.ok(supported,'missing deck '+at)
}
const roof=[]
// Reverse view at 00:12 and descent at 01:35. No slab edge in the recesses.
const sampleX=[-60.62,-58,-55.45,-54.75,-53.61,-53.4,-52,-50,-49.1],bedSamples=[]
const posts=[],innerPosts=[]
m.exports.garage().traverse(mesh=>{
 if(!mesh.isInstancedMesh)return
 const a=mesh.instanceMatrix.array
 for(let i=0;i<a.length;i+=16){
  if(Math.abs(a[i+12]-4.82)<.001&&Math.abs(a[i+5]-1.26)<.001)innerPosts.push(a[i+14])
  if(Math.abs(a[i+12]-4.49)<.001&&Math.abs(a[i+5]-1.26)<.001){
   assert.ok(Math.abs(a[i+13]+a[i+5]/2-4.41)<.001)
   posts.push(a[i+14])
  }
  if(Math.abs(a[i+5]-.23)<.001&&a[i+13]>4.6){
   for(const z of [51,51.63,51.74])for(const x of sampleX){
    const delta=-3.56-x-a[i+14]
    if(Math.abs(delta)>=a[i+10]/2||Math.abs(z-40.8-a[i+12])>=a[i]/2)continue
    const top=a[i+13]+a[i+5]/2+delta*a[i+9]/a[i+10]-6.2
    const slope=z===51&&x>=-53.35?0:-1.85*(-49-x)/(-49-r.exports.portalX-2.57)
    assert.ok(Math.abs(top-slope+.055)<.001,'garage roof at planter '+x)
    bedSamples.push([x,z])
   }
   for(const x of sampleX)if(x<bike.end&&Math.abs(-3.56-x-a[i+14])<a[i+10]/2)
    for(const z of [46.07,49.46])assert.ok(Math.abs(z-40.8-a[i+12])>=a[i]/2,'roof over slot or hedge '+x)
  }
  if(Math.abs(a[i+14]-42.54)<a[i+10]/2 && a[i+13]>5 && a[i+10]>4.8)
   roof.push(a.slice(i,i+16))
 }
})
// Four paired posts and a single at each concrete return.
for(const [lo,hi] of [[32.5,pipePier],[pipePier,entryPier]]){
 const row=innerPosts.filter(z=>z>lo&&z<hi).sort((a,b)=>a-b)
 assert.equal(row.length,8)
 assert.ok(row[7]-row[0]>5)
 for(const i of [1,3,5])assert.ok(Math.abs(row[i+1]-row[i]-.142)<.001)
}
assert.equal(posts.length,10)
posts.sort((a,b)=>a-b)
for(let i=1;i<posts.length;i++){
 const gap=posts[i]-posts[i-1]
 if(i%2)assert.ok(gap>1.21&&gap<1.32)
 else assert.ok(Math.abs(gap-.142)<.001)
}
assert.deepEqual(bedSamples.sort(),sampleX.flatMap(x=>[[x,51],[x,51.63],[x,51.74]]).sort())
for(let z=31.81;z<37.35;z+=.025){
 const parts=roof.filter(t=>Math.abs(z-40.8-t[12])<t[0]/2)
 assert.equal(parts.length,1,'overlapping roof '+z)
 const t=parts[0],top=t[13]+t[5]/2-6.2+t[1]*(z-40.8-t[12])/t[0]
 assert.ok(Math.abs(top-(linkHeight(linkX,z)-.068))<.001,[z,top])
 assert.ok(top-t[5]+3.1>1.95,'B1 clearance '+z)
}
}
// 170957 01:38.5. Rail brackets must stop on either side of the glazing.
const atRail=z=>eastWall.some(([x,y,v,w,h,d,color])=>Math.abs(x+44.04)<w/2 &&
 Math.abs(z-v)<d/2 && color===0xa6aba8)
assert.ok(atRail(30.7)&&atRail(33.93)&&atRail(36.14)&&atRail(49.75))
for(let v=34.16;v<35.84;v+=.025)assert.ok(!atRail(v))
assert.equal(passage.exports.trackRampMove(-44.61,30.5,-44.57,30.5),false)
assert.equal(passage.exports.trackRampMove(-44.41,29.5,-44.36,29.5),true)
const masonry=(h,v)=>eastWall.some(([x,y,z,w,a,d])=>Math.abs(x-(linkX+half-.08))<w/2&&Math.abs(y-h)<a/2&&Math.abs(z-v)<d/2)
assert.ok(masonry(2,43.8))
assert.ok(masonry(2,49.1))
assert.ok(eastWall.some(([x,y,z,w])=>w>5 && y===3.3 && z===49.25))
for(const z of [45,47,48.6]){
 assert.ok(masonry(linkHeight(linkX,z)+1.05,z))
 assert.ok(!masonry(2,z))
}
for(let z=30.34;z<50;z+=.025){
 assert.equal(linkFree(linkX,z),true)
 assert.ok(Math.abs(linkHeight(linkX,z)-linkHeight(linkX,z+.025))<.004)
}
assert.equal(linkFree(linkX-half-.75,42),false)
for(let z=43.7;z<45.1;z+=.1){
 assert.equal(linkFree(linkX-half-.75,z),true)
 assert.equal(linkHeight(linkX-half-.75,z),linkHeight(linkX,z))
}
assert.equal(linkFree(linkX-half-.75,46.11),false)
assert.equal(linkFree(linkX+half,44),false)

// 162848 01:15. From the diagonal threshold take the lower path west.
// The raised tile platform should be level, with both exposed edges solid.
const street={exports:{}}
new Function('module','exports',require('esbuild').buildSync({
 stdin:{contents:"export {streetBay,westBay} from './src/environment/west-bay.js'; export {streetWalk,pavingHeight} from './src/environment/walk-details.js'; export {Matrix4} from 'three'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',write:false
}).outputFiles[0].text)(street,street.exports)
const kerbs=[],streetParts=[],transforms=[]
for(const generate of [street.exports.streetWalk,street.exports.streetBay])generate((...args)=>{streetParts.push(args);const m=new street.exports.Matrix4();transforms.push(m);return [m]},(...args)=>kerbs.push(args))
const obstructed=(x,z)=>kerbs.some(([cx,cz,w,d])=>Math.abs(cx-x)<w/2+.34&&Math.abs(cz-z)<d/2+.34)
const {pavingHeight,westBay}=street.exports
// 170957 01:59, finite stretch of greenery from tall planter to mirror plinth.
const hedgeLength=westBay.planterEnd-westBay.mirrorBase.end
assert.ok(hedgeLength>=4.63&&hedgeLength<=8.90)
for(let x=westBay.mirrorBase.end+.17;x<westBay.planterEnd-.25;x+=.15){
 assert.ok(streetParts.some(([u,y,z,w,h,,color,g])=>g?.isBufferGeometry&&Math.abs(u-x)<=w*.85&&z>50.8&&z<51.4&&y>.11&&h===.168),'missing hedge near '+x)
 assert.ok(!obstructed(x,52.44))
}
const lip=streetParts.find(([,y,z,w,h])=>Math.abs(w-hedgeLength)<1e-6&&h===.02&&z>51)
assert.ok(lip)
// A tall return only on the hedge side. The tile-side cheek ends at floor level.
const cheek=x=>streetParts.some(([u,y,z,w,h,d])=>Math.abs(x-u)<w/2&&Math.abs(z-51)<d/2&&Math.abs(y-.78)<h/2)
assert.ok(cheek(westBay.planterEnd+.08))
assert.ok(!cheek(westBay.wall-.08))
const fall=transforms[streetParts.indexOf(lip)].elements[1]
assert.ok(lip[1]-fall/2>.35&&lip[1]+fall/2<.11&&lip[1]+fall/2>.07)
assert.ok(streetParts.some(([x,y,z,w,h])=>Math.abs(x-westBay.planterEnd)<.1&&z>51&&Math.abs(y+h/2-1.13)<1e-5&&y-h/2<-.6))
assert.ok(westBay.rampPier>westBay.mirrorBase.end)
assert.ok(Math.abs(approach+.26-westBay.portal-7.4)<1e-6)
assert.ok(westBay.west-westBay.drain>1.3&&westBay.west-westBay.drain<1.6)
// 162848 00:50–59. Raised condensers flank the bicycle pier.
const units=streetParts.filter(([x,,,w,h])=>x< -31&&w===1.16&&h===.88)
assert.equal(units.length,4)
assert.equal(units.filter(([x])=>x< -37.15).length,2)
for(const [x,y] of units)assert.ok(Math.abs(y-.44-pavingHeight(x)-.26)<1e-6)
for(const x of [-37.93,-38.57])assert.ok(obstructed(x,47.4))
assert.equal(pavingHeight(-38.27),pavingHeight(-34.85))
assert.ok(Math.abs(pavingHeight(-30.7)-.076)<1e-6)
assert.equal(pavingHeight(-50),pavingHeight(-59))
assert.ok(pavingHeight(-50)-pavingHeight(-48)>.25)
assert.ok(obstructed(-49,48.58))
for(let x=-49.2;x>-61.8;x-=.1){
 // 170957 01:51. The raised border and planter meet at the lane.
 assert.ok(obstructed(x,51.58))
 if(x> -53&&x< -49.6)assert.ok(!obstructed(x,50.78))
 if(x< -53.7)assert.ok(obstructed(x,50.78))
 assert.ok(!obstructed(x,52.44))
 if(x> -61.8&&x< -56.41)assert.ok(obstructed(x,51.5))
}

// A clear line above the low portal curb, with the hedge out of bounds.
const head=boxes.filter(([x,y,z,w,h,d])=>Math.abs(x-bikeRamp.end)<w/2&&Math.abs(z-47.8)<d/2)
assert.ok(head.some(([,y,, ,h])=>y-h/2<.3&&y+h/2>.3))
assert.ok(!head.some(([,y,, ,h])=>y-h/2<1.7&&y+h/2>.8))
for(let x=bikeRamp.start;x<bikeRamp.end;x+=.25){
 assert.equal(r.exports.entryFree(0,x,50.1),false)
 assert.equal(r.exports.entryFree(-1,x,47.8),true)
}
// Walk into the vacant stalls between the extinguisher and blue scooter.
for(let south=13;south>9.5;south-=.05)assert.ok(garageFree(-1,17,south))
for(const u of [10,14,15,19.12,20,22])assert.ok(!garageFree(-1,u,10.5))
assert.ok(!garageFree(-1,17,9.45))
// Extinguishers, pallet, terminal pier and small bicycle.
for(const [u,s] of [[5,11.94],[24,13.65],[24.3,11.85],[22.49,14.15]])assert.equal(garageFree(-1,u,s),false)
for(const [u,s] of [[5,12.25],[24,13],[24.3,12.34],[22.49,13]])assert.equal(garageFree(-1,u,s),true)
// 162848 03:19–03:25. Lift cheeks, storage, cone, trolley, stair.
for(const [u,s] of [[-1.42,.45],[.87,.39],[-2.46,2.13],[-3.25,2.4],[-3.12,3.1]])assert.equal(garageFree(-2,u,s),false)
for(let s=.05;s<6;s+=.05)assert.ok(garageFree(-2,2.72,s))
for(let u=-7;u<3;u+=.05)assert.ok(garageFree(-2,u,5.65))
for(const [u,s] of [[-2.46,2.87],[-1.4,1],[0,.93]])assert.ok(garageFree(-2,u,s))

// The opening below the west stair exposes the same graded car ramp.
// Check the north extension and the transverse strips against the driving surface.
const aperture=r.exports.carOpening
const width=carRamp.z-carRamp.half-aperture.north
const exposed=surfaces.filter(m=>m.geometry.parameters?.depth===width&&m.geometry.parameters.height===.16)
assert.equal(exposed.length,2)
assert.equal(exposed[0].userData.driveSurface.hi,bikeRamp.end)
assert.equal(exposed[1].userData.driveSurface.lo,bikeRamp.end)
const stripes=surfaces.filter(m=>m.geometry.parameters?.height===.01&&m.geometry.parameters.depth>5.68)
assert.ok(stripes.length>=6)
for(const [i,m] of stripes.entries()){
 const width=m.geometry.parameters.width*Math.cos(m.rotation.z)
 assert.ok(Math.abs(width-.147)<1e-5)
 // Compare the surface, as the lower face shifts when the pitch changes.
 const surfaceX=mesh=>mesh.position.x-Math.sin(mesh.rotation.z)*mesh.geometry.parameters.height/2
 if(i)assert.ok(Math.abs(surfaceX(stripes[i-1])-surfaceX(m)-.42)<1e-5)
}
for(const mesh of [...exposed,...stripes]){
 mesh.updateMatrix()
 const pos=mesh.geometry.attributes.position
 for(let i=0;i<pos.count;i++){
  if(pos.getY(i)<0)continue
  const pt=mesh.localToWorld(new mesh.position.constructor().fromBufferAttribute(pos,i))
  const offset=exposed.includes(mesh)?0:.007
  assert.ok(Math.abs(pt.y-r.exports.rampY(carRamp,pt.x)-offset)<1e-5)
  assert.ok(pt.x>=aperture.west-.001&&pt.x<=aperture.east+.001)
 }
}

// 162848 01:25–32. Mirror base stays inside the planter. No cross
// screen between the approaching viewer and the pole.
assert.equal(r.exports.entryFree(0,-66.54,51.85),true)
assert.equal(r.exports.entryFree(0,bike.start+.2,51.85),true)
assert.equal(r.exports.entryFree(0,bike.start+.2,51.15),false)
assert.equal(r.exports.entryFree(0,bike.start-.1,50.4),false)
assert.ok(Math.abs(westBay.mirror-westBay.door-4.37)<1e-6)
assert.equal(r.exports.entryFree(0,-66.54,52.44),true)
assert.ok(!boxes.some(([x,y,z,w,h,d])=>Math.abs(x+66.3)<w/2&&Math.abs(z-51.55)<d/2&&Math.abs(y-1.5)<h/2))
// Looking down the lane, no solid screen on the hedge side.
assert.ok(!boxes.some(([x,y,z,w,h])=>z>49.2&&z<49.9&&x> -65&&x< -59&&w>1.5&&h>1.6&&y>1))
// The first slot slopes with the road. Sample its physical faces at both ends.
for(const u of [bike.start+.4,line[12]-line[4]/2-1.05]){
 const faces=boxes.filter(([x,y,z,w,h,d])=>Math.abs(u-x)<w/2&&Math.abs(z-46.39)<d/2)
 const covered=height=>faces.some(([x,y,z,w,h,d,c,g])=>{
  if(!g?.attributes)return Math.abs(height-y)<h/2
  const p=g.attributes.position
  const side=sign=>Array.from({length:p.count},(_,i)=>i).filter(i=>p.getX(i)*sign>0).map(i=>p.getY(i))
  const f=(u-x)/w+.5
  const at=fn=>y+h*((1-f)*fn(...side(-1))+f*fn(...side(1)))
  return height>at(Math.min)&&height<at(Math.max)
 })
 const road=r.exports.rampY(bike,u)
 assert.ok(covered(road+.25)&&!covered(road+.5)&&covered(road+.85))
}
// 170957 02:05–10. The opened north leaf is along the wall and
// the two leaves must leave a clear passage at the shutter.
const ribs=boxes.filter(([x,y,z,w,h,d,c])=>c===0x676460&&w===.067&&h===.32)
assert.equal(ribs.length,27)
assert.ok(Math.abs(ribs[0][0]-r.exports.portalX-1.45)<.001)
const northLeaf=boxes.find(b=>b[6]===0x202d39&&b[4]===2.2)
assert.ok(northLeaf&&northLeaf[3]>1&&northLeaf[5]<.07)
assert.ok(northLeaf[2]+northLeaf[5]/2<bike.z-bike.half+.12)
assert.ok(northLeaf[0]+northLeaf[3]/2<bike.start)
for(let u=r.exports.portalX+.75;u<bike.start;u+=.025){
 assert.equal(r.exports.entryFree(0,u,51),u<bike.start-.24)
 assert.equal(r.exports.rampAt(u,47.8),undefined)
}
assert.equal(r.exports.rampAt(bike.start,47.8),bike)
const panel=boxes.find(b=>b[6]===0x303c49&&b[4]===2.2)
assert.ok(panel&&Math.abs(panel[2]-panel[5]/2-48.62)<.001)
assert.ok(!r.exports.entryFree(0,r.exports.portalX,48.51))
assert.ok(r.exports.entryFree(0,r.exports.portalX,47.8))

// 170957 01:54. The former second storey over the street approach
// projected above the mirror. Check the old roof and both floor levels.
const corner={}
new Function('module',require('esbuild').buildSync({
 entryPoints:['src/environment/southwest.js'],bundle:true,format:'cjs',write:false
}).outputFiles[0].text)(corner)
const {west,kerb,axis}=corner.exports.yongfu
assert.equal(west,r.exports.portalX)
assert.ok(kerb<west&&axis<kerb)
const sky=[],walls=[]
corner.exports.southwest((...b)=>sky.push(b),(...b)=>walls.push(b))
for(const [x,y,z,w,h,d] of sky){
 if(x+w/2> -67.3&&x-w/2< -60.3&&z+d/2>47&&z-d/2<50)
  assert.ok(y+h/2<3,'obsolete upper approach frame')
}
assert.ok(!walls.some(([x,z,w,d])=>Math.abs(x+64.3)<w/2&&Math.abs(z-47.8)<d/2))
for(const x of [-57.94,-53.61,-49.28]){
 const posts=streetParts.concat(boxes).filter(([u,y,v,w,h,d])=>
  Math.abs(u-x)<.35&&Math.abs(v-49.1)<.4&&w>.4&&d>.4&&h>3)
 assert.equal(posts.length,1,'one shared arcade pier at '+x)
}

// 140308 and 140322. Sidewalk meets the apron and end jamb.
for(const z of [38.865,42.735,47.5]){
 assert.ok(sky.some(([x,y,v,w,h,d])=>x<west&&x+w/2>west-.04&&Math.abs(v-z)<d/2+.02&&y+h/2<.1))
 assert.ok(boxes.some(([x,y,v,w,h])=>x===west&&Math.abs(v-z)<.001&&y+h/2>=3.69&&y-h/2>=2.4))
}
for(let z=49.52;z<51.79;z+=.045)
 assert.ok(boxes.some(([x,y,v,w,h,d])=>Math.abs(x-west-.28)<w/2&&Math.abs(y-1.3)<h/2&&Math.abs(z-v)<d/2))
// 100416 00:18.72. Two fins before the bend, five turning,
// five beyond the tangent. Check the centre-line spacing and the mesh.
const fins=boxes.filter(([x,y,z,w,h,d])=>z>51.79&&z<54&&w===.153&&d===.154&&Math.abs(h-1.439)<1e-6)
assert.equal(fins.length,12)
assert.equal(fins.filter(([x,,z])=>z<52.7).length,2)
assert.equal(fins.filter(([x])=>x> -67.68).length,5)
for(let i=1;i<fins.length;i++){
 const spacing=Math.hypot(fins[i][0]-fins[i-1][0],fins[i][2]-fins[i-1][2])
 assert.ok(spacing>.37&&spacing<.38)
}
const net=surfaces.find(m=>m.name==='west-corner-net')
assert.ok(net)
const pts=net.geometry.attributes.position
assert.ok(Math.abs(pts.getZ(0)+net.position.z-51.79)<1e-5)
assert.ok(Math.abs(pts.getX(pts.count-1)+net.position.x+65.73)<1e-5)
for(const y of [.78,1.12,1.46]){
 const rods=boxes.filter(([x,h,z,w,t,d])=>Math.abs(h-y)<.001&&t===.016&&d===.015)
 assert.equal(rods.length,22)
}
// 140232 shows one seat before the straight fins. 140236 shows two beyond.
assert.equal(walls.filter(([,z])=>z===54.52).length,3)
const fence={}
new Function('module',require('esbuild').buildSync({
 entryPoints:['src/environment/west-fence.js'],bundle:true,format:'cjs',write:false
}).outputFiles[0].text)(fence)
const screen=[]
fence.exports.westFence((...args)=>screen.push(args))
const covered=(u,v)=>screen.some(([x,y,z,w,h])=>Math.abs(x-u)<w/2&&Math.abs(y-v)<h/2)
const openings=fence.exports.fenceBays.filter(b=>b.count)
assert.equal(openings.length,2)
for(const [i,{left,right,count}] of openings.entries()){
 const pitch=(right-left)/(count+1)
 for(let n=1;n<=count;n++){
  assert.ok(covered(left+n*pitch,1.25))
  const gap=left+(n-.5)*pitch
  assert.ok(!covered(gap,1.25))
  assert.equal(covered(gap,.6),i===1)
 }
}
assert.ok(!walls.some(([x,z,w,d])=>x-w/2<west&&z+d/2>54.8))
// Rounded return at the inside of the street corner.
assert.equal(r.exports.entryFree(0,-68.59,53.45),false)
assert.equal(r.exports.entryFree(0,-68.10,53.10),true)
assert.ok(!covered(-66.65,1.25)&&covered(-65.5,1.25))
assert.ok(!covered(-65.5,2)&&covered(-64.1,2.2))
const cheekBay=fence.exports.fenceBays[0]
assert.ok(cheekBay.right-cheekBay.left>2.4)
assert.ok(fence.exports.seats[0]>cheekBay.left&&fence.exports.seats[0]<cheekBay.right)

// B1 threshold and the low B2 ceiling cannot share a cut plane.
const roofStart=r.exports.carRoofStart
assert.ok(roofStart<r.exports.carOpening.west&&roofStart<bikeRamp.end)
assert.ok(-.285-r.exports.rampY(carRamp,roofStart)>2.5)
for(let x=bikeRamp.end+.2;x<bikeRamp.end+4.44;x+=.05){
 assert.equal(garageFree(-1,x+3.56,13),true)
 assert.equal(garageFree(-1,x+3.56,14.5),false)
}

// Each car shutter clears its own lane on both approaches, then closes
// again. The movable panel and all horizontal strips count towards clearance.
{
 const bundle=require('esbuild').buildSync({stdin:{contents:"export {bikeShutter} from './src/buildings/parking/shutter.js'; export {Scene,Box3} from 'three'",resolveDir:process.cwd()},platform:'node',bundle:true,format:'cjs',write:false})
 const moduleRef={}
 new Function('module','document',bundle.outputFiles[0].text)(moduleRef,{
  createElement:()=>({style:{},blur(){}}),body:{append(){}}
 })
 const {bikeShutter,Scene,Box3}=moduleRef.exports
 const scene=new Scene(),controller=bikeShutter(scene)
 const doors=scene.children.filter(child=>child.name==='vehicle-shutter')
 assert.equal(doors.length,2)
 for(const door of doors){
  for(const direction of [-1,1]){
   for(const dx of [5,3.5,2.5,1,0,-1,-2.5,-3.5,-5]){
    controller.update(0,west+direction*dx,door.position.z,false)
    scene.updateMatrixWorld(true)
    const bottom=new Box3().setFromObject(door).min.y
    if(Math.abs(dx)>=5)assert.ok(bottom<.05)
    else if(Math.abs(dx)<=2.5)assert.ok(bottom>2.3)
    else assert.ok(bottom>.05&&bottom<2.3)
   }
  }
 }
}
