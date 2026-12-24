const assert=require('node:assert/strict')
const code=require('esbuild').buildSync({entryPoints:['src/routes/stairway.js'],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text
const m={exports:{}}
new Function('module','exports',code)(m,m.exports)
const {stairStep,tread,span,floorY}=m.exports
const points=[[-span,-.1],[-span,3.55],[span,3.55],[span,-.1]]
for(const down of [true,false]){
 const path=down?points:points.slice().reverse()
 let deck=down?-1:-2,active=null,h=floorY(deck)
 const counts=[]
 for(let j=1;j<path.length;j++){
  let steps=0
  const [x,z]=path[j-1],[u,d]=path[j]
  for(let i=1;i<=300;i++){
   const a=x+(u-x)*i/300,b=z+(d-z)*i/300
   const next=stairStep(deck,active,a,b)
   assert.notEqual(next,false)
   if(next)({deck,active}=next)
   const y=active===null?floorY(deck):tread(active,a,b)
   if(Math.abs(y-h)>1e-6){
    assert.ok(Math.abs(y-h)<.17&&(down?y<h:y>h))
    steps++
   }
   h=y
  }
  counts.push(steps)
 }
 assert.deepEqual(counts,down?[7,10,2]:[2,10,7])
 assert.equal(active,null)
 assert.equal(deck,down?-2:-1)
}
// 03:02. Crossing the B1 door and warning strip does not drop the feet.
for(const d of [.01,.31,.58])assert.equal(tread(-2,-span,d),floorY(-1))
assert.ok(tread(-2,-span,.61)<floorY(-1))
for(const d of [.01,.6,1.42,1.9])assert.equal(tread(-2,span,d),floorY(-2))
// Compare foot height with the actual core boxes, including both turns.
// Offset samples avoid shared edges, where two tread boxes meet.
const {installCore,coreX,coreZ}=m.exports,faces=[]
installCore((x,y,z,w,h,l)=>{
 if(y+h/2< -3)faces.push([x-coreX,coreZ-z,w/2,l/2,y+h/2])
},{add(){}},()=>({rotation:{},position:{set(){}}}))
let worst=0,samples=0
function check(u,d){
 const feet=tread(-2,u,d)
 const top=Math.max(...faces.filter(([x,z,w,l,y])=>Math.abs(u-x)<w&&Math.abs(d-z)<l&&y<=feet+.5).map(b=>b[4]))
 worst=Math.max(worst,Math.abs(top-feet))
 assert.ok(Math.abs(top-feet)<.005,JSON.stringify({u,d,feet,top}))
 samples++
}
for(const offset of [-.48,0,.48]){
 for(let j=0;j<401;j++){
  const f=(j+.43)/401
  check(-span+offset,3.55*f)
  check(span+offset,3.55*f)
  check(-span+2*span*f,3.55+offset)
 }
}
console.log('B1–B2 tread samples',samples,'max surface offset (mm)',Math.round(1000*worst))

// Follow the same core up from the lobby. 140600 #69–89: one continuous
// outer grip crosses both landings. The high turn has a low window band.
const wall=[],paths=[]
function collect(x,y,z,w,h,l){wall.push([x-coreX,y,coreZ-z,w/2,h/2,l/2])}
installCore(collect,{add(mesh){
 if(mesh.userData?.railPaths){
  assert.ok(mesh.geometry.index.count>0)
  for(const path of mesh.userData.railPaths)paths.push(path.getPoints(250))
 }
 const curve=mesh.geometry?.parameters?.path
 if(curve)paths.push(curve.getPoints(250))
}},()=>({rotation:{},position:{set(){}}}))
const entry=require('esbuild').buildSync({entryPoints:['src/environment/entrance.js'],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text
const facade={exports:{}}
new Function('module','exports',entry)(facade,facade.exports)
facade.exports.tower(collect,coreX,coreZ)
const solid=(u,y,d)=>wall.some(([a,b,c,w,h,l])=>Math.abs(u-a)<w&&Math.abs(y-b)<h&&Math.abs(d-c)<l)
assert.ok(paths.some(points=>[-span,span].every(u=>points.some(p=>
 Math.abs(p.x-coreX-u)<.12&&p.y>1.9&&p.y<3.6&&coreZ-p.z>4.4))))
for(const y of [3.28,3.6]){
 assert.ok(solid(-3.78,y,3.63))
 assert.ok(solid(-2.28,y,4.75))
}
for(const y of [2.81,3.05])assert.ok(!solid(-3.78,y,3.63))
assert.ok(!solid(2.28,3.34,4.75))
console.log('1F–2F continuous grip, landing openings and solid upper return OK')
