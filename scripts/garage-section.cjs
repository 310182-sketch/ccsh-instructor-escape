// Compare both lane heights at the same longitudinal stations.
// No mesh or route overrides. Positive delta means the car lane is higher.
const {buildSync}=require('esbuild')
const bundle=buildSync({entryPoints:['src/buildings/parking/vehicle-entry.js'],bundle:true,platform:'node',format:'cjs',write:false})
const mod={exports:{}}
new Function('module','exports',bundle.outputFiles[0].text)(mod,mod.exports)
const {ramps:[bike,car],rampY}=mod.exports
const level=-bike.drop
function crossing(){
 let a=car.start,b=car.end
 for(let i=0;i<40;i++){
  const x=(a+b)/2
  if(rampY(car,x)>level)a=x
  else b=x
 }
 return b
}
const same=crossing()
for(const x of [bike.end,bike.end+2.22,bike.end+4.44,same,bike.end+11.44]){
 const y=rampY(car,x)
 console.log('x',x.toFixed(2),'from grate',(x-bike.end).toFixed(2),'B1',level.toFixed(2),'car',y.toFixed(2),'delta',(y-level).toFixed(2))
}
