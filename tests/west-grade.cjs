const assert=require('node:assert/strict')
const api={}
const {outputFiles}=require('esbuild').buildSync({stdin:{resolveDir:process.cwd(),contents:`
 export {applyWestGrade,streetDrop} from './src/environment/west-grade.js'
 export {entranceGeometry,ramps} from './src/buildings/parking/vehicle-entry.js'
 export {streetBay,westBay} from './src/environment/west-bay.js'
 export {navigation} from './src/core/navigation.js'
 export {Mesh,Scene,Raycaster,Vector3,Matrix4} from 'three'
`},platform:'node',bundle:true,write:false,format:'cjs'})
new Function('module','document',outputFiles[0].text)(api,{createElement:()=>({getContext:()=>({fillText(){},fillRect(){}})})})
const {applyWestGrade,streetDrop,entranceGeometry,ramps,navigation,Scene,Raycaster,Vector3,Matrix4}=api.exports
const scene=new Scene(),walker=navigation({westShift:0,elevation:()=>0})
let turn
const patches=[],plinth=[]
entranceGeometry(scene,(x,y,z,w,h,d,c,g)=>{
 const item=[new Matrix4().makeScale(w,h,d).setPosition(x,y,z),c]
 if(Math.abs(x-(api.exports.westBay.padStart+api.exports.westBay.mirrorBase.end)/2)<1e-6&&Math.abs(d-2.11)<1e-6)
  plinth.push(item)
 if(g&&Math.abs(z-50.275)<1e-5&&Math.abs(d-1.55)<.001){
  patches.push(item)
  turn=new api.exports.Mesh(g)
  turn.matrixAutoUpdate=false
  turn.matrix=item[0]
  scene.add(turn)
 }
 return item
},()=>{})
const sidewalk=[[new Matrix4().makeScale(20.75,.16,2.03).setPosition(-56.275,-.01,52.855)]]
applyWestGrade(new Map([[null,sidewalk],['turn',patches],['plinth',plinth]]),scene)
scene.updateMatrixWorld(true)
assert.equal(patches.length,1)
assert.equal(plinth.length,1)
const baseMatrix=plinth[0][0].elements
assert.equal(baseMatrix[1],0)
assert.equal(baseMatrix[9],0)
assert.ok(Math.abs(baseMatrix[13]+baseMatrix[5]/2+streetDrop-.49)<1e-6)
const lowEnd=walker.height(-1,null,api.exports.westBay.mirrorBase.end,47.8)
assert.ok(baseMatrix[13]-baseMatrix[5]/2<lowEnd-.15)
const landing=navigation({westShift:0,elevation:()=>.07})
for(let i=0;i<20;i++)for(let j=0;j<20;j++){
 const {walkStart,padStart}=api.exports.westBay
 const x=walkStart+(padStart-walkStart)*(i+.5)/20,z=49.5+1.55*(j+.5)/20
 const hit=new Raycaster(new Vector3(x,3,z),new Vector3(0,-1,0)).intersectObject(turn,false)[0]
 assert.ok(hit&&Math.abs(hit.point.y-landing.height(0,null,x,z))<1e-6,`turn ${x},${z}: ${hit?.point.y} vs ${landing.height(0,null,x,z)}`)
}
const slabs=scene.children.filter(m=>m.userData.driveSurface&&m.geometry.parameters.height===.16)
let samples=0,maxError=0
for(const r of ramps){
 let last=-streetDrop
 for(let i=0;i<400;i++){
  const x=r.start+(r.end-r.start)*(i+.5)/400
  const y=walker.height(r.level,null,x,r.z)
  const ray=new Raycaster(new Vector3(x,3,r.z),new Vector3(0,-1,0))
  const hit=ray.intersectObjects(slabs,false)[0]
  assert.ok(hit,'missing road at '+x)
  maxError=Math.max(maxError,Math.abs(y-hit.point.y))
  assert.ok(y<last&&last-y<.02)
  last=y
  samples++
 }
 assert.ok(Math.abs(last+r.drop)<.02)
}
assert.ok(maxError<.00001,maxError)
for(const [m] of sidewalk){
 for(const u of [-.49,0,.49]){
  const p=new Vector3(u,.5,0).applyMatrix4(m)
  assert.ok(Math.abs(p.y-walker.height(0,null,p.x,p.z))<.001)
 }
}
const eye=walker.height(-1,null,-46.5,47.8)+1.65
const sight=eye+(-streetDrop+3.04-eye)*(55.05-46.5)/(69.30-46.5)
assert.ok(sight< -3.10+2.66)
console.log('West ramp samples',samples,'max error (mm)',maxError*1000,'lintel margin (m)',-3.1+2.66-sight)

// The high wall is level with the red terrace. Its base follows the path
// past the drain without penetrating the garage roof.
const {westBay,streetBay}=api.exports
const bed=[]
streetBay((x,y,z,w,h,d,c)=>{
 const item=[new Matrix4().makeScale(w,h,d).setPosition(x,y,z),c]
 bed.push(item)
 return item
},()=>{})
applyWestGrade(new Map([[null,bed]]),new Scene())
const {edge,planterEnd,wall,drain}=westBay
const face=bed.map(([m])=>m.elements).filter(e=>Math.abs(e[14]-edge+.1)<.001&&e[0]>3&&e[5]>.5)
assert.equal(face.length,1)
assert.equal(face[0][1],0)
assert.ok(Math.abs(face[0][13]+face[0][5]/2-1.13)<1e-6)
const panels=bed.filter(([,c])=>c===0x898680)
assert.equal(panels.length,4)
for(const [m] of panels){
 const e=m.elements
 for(const sign of [-1,1]){
  const path=walker.height(0,null,e[12]+sign*e[0]/2,52.44)
  const base=e[13]-e[5]/2
  assert.ok(base<=path&&base>path-.125)
  assert.ok(Math.abs(e[13]+e[5]/2-.418)<1e-6)
 }
}
const at=x=>walker.height(0,null,x,52.44)
assert.ok(at(planterEnd)<at(drain)&&at(drain)<at(wall))
assert.ok(Math.abs(at(wall)+.384)<.002)
assert.ok(Math.abs(at(-49)-.07)<1e-6)
const terrace=navigation({westShift:0,elevation:()=>.416})
for(let i=0;i<100;i++){
 const x=wall+(-49-wall)*(i+.5)/100
 const path=walker.height(0,null,x,52.44)
 for(const v of [51.2,edge-.03,edge])assert.ok(Math.abs(terrace.height(0,null,x,v)-.416)<1e-6)
 const sections=bed.map(([m])=>m.elements).filter(e=>Math.abs(e[14]-edge+.07)<.001&&Math.abs(e[12]-x)<e[0]/2)
 assert.equal(sections.length,1)
 const e=sections[0],bottom=e[13]-e[5]/2
 assert.ok(bottom<path&&bottom>path-.125)
 assert.ok(Math.abs(e[13]+e[5]/2-.343)<.0001)
}

// The car lane passes the B1 drain without dropping onto a steeper grade.
// Sample finished elevations on both sides of each terrain break.
{
 const car=ramps[1],split=westBay.drain
 const approach=(car.drop-streetDrop-car.lowerGrade*(car.end-split))/(split-car.start)
 const at=x=>walker.height(-2,null,x,car.z)
 for(const x of [car.start+.10,westBay.walkStart-.01,westBay.walkStart+.01,
   split-.01,split+.01,car.end-.01]){
  const grade=(at(x-.005)-at(x+.005))/.01
  assert.ok(Math.abs(grade-(x<split?approach:car.lowerGrade))<1e-6,[x,grade])
 }
 // Top faces of the extended stripes must match the same ramp as the
 // walker, particularly where the north shoulder changes inclination.
 const strips=scene.children.filter(o=>o.userData.driveSurface&&o.geometry.parameters.height===.01&&o.geometry.parameters.depth>5.68)
 assert.ok(strips.length>=6)
 for(const strip of strips){
  const pos=strip.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   if(pos.getY(i)<0)continue
   const p=new Vector3().fromBufferAttribute(pos,i).applyMatrix4(strip.matrixWorld)
   assert.ok(Math.abs(p.y-at(p.x)-.007)<1e-5,[p.x,p.y,p.z])
  }
 }
}
