const assert = require('node:assert/strict')
const Module = require('node:module')
const esbuild = require('esbuild')
const THREE = require('three')

// Exercise the real game logic in an isolated scene with controllable obstacles.
const source = esbuild.buildSync({entryPoints:['src/game.js'],bundle:true,platform:'node',format:'cjs',external:['three'],write:false}).outputFiles[0].text
const loaded = new Module(require('node:path').resolve('tests/.instructor-ai-bundle.cjs'), module)
loaded.filename = loaded.id
loaded.paths = module.paths
loaded._compile(source, loaded.filename)
const {createGame} = loaded.exports
function makeGame(free=()=>true,options={}) {
  const game=createGame({scene:new THREE.Scene(),free,elevation:()=>0,gate:0,onChange:()=>{},onEnd:()=>{},random:()=>0,...options})
  game.start()
  return game
}

// A wall blocks sight and even a very close capture.
const wallGame=makeGame((x,z)=>!(Math.abs(x)<.25&&Math.abs(z)<2))
wallGame.setInstructor(-.6,0,Math.PI/2)
wallGame.update(.01,{x:.6,z:0})
assert.equal(wallGame.state().mode,'patrol')
assert.equal(wallGame.state().phase,'playing')

// A blocked sound must lead around the obstacle without crossing it.
const detourGame=makeGame((x,z)=>!(Math.abs(x)<.45&&Math.abs(z)<3))
detourGame.setInstructor(-5,0,Math.PI)
detourGame.update(.01,{x:5,z:0,running:true})
// The hearing radius is strict; move slightly closer while staying behind the wall.
detourGame.update(.01,{x:4.5,z:0,running:true})
assert.equal(detourGame.state().mode,'investigate')
let arrived=false
for(let i=0;i<220;i++){
  detourGame.update(.075,{x:70,z:70})
  const guard=detourGame.state().instructor
  assert.ok(!(Math.abs(guard.x)<.45&&Math.abs(guard.z)<3),'guard crossed the obstacle')
  if(Math.hypot(guard.x-4.5,guard.z)<1.5){arrived=true;break}
}
assert.ok(arrived,'guard should walk around the wall to investigate')

// The only passage lies between coarse-grid rows: a finer retry must find it.
const narrowFree=(x,z)=>!(Math.abs(x)<1&&Math.abs(z)<8&&!(z>.55&&z<1.45))
const narrowGame=makeGame(narrowFree)
narrowGame.setInstructor(-5,0,Math.PI)
narrowGame.update(.01,{x:4,z:0,running:true})
assert.equal(narrowGame.state().mode,'investigate')
let crossed=false
for(let i=0;i<250;i++){
  narrowGame.update(.075,{x:70,z:70})
  const guard=narrowGame.state().instructor
  assert.ok(narrowFree(guard.x,guard.z),'guard cannot move into a wall')
  if(guard.x>1){crossed=true;break}
}
assert.ok(crossed,'guard should find the narrow opening')

// If the last heard position is enclosed, the guard abandons it and searches
// from the reachable side instead of repeatedly pursuing the same impossible route.
const enclosedFree=(x,z)=>!(x>1.8&&x<6.2&&z>1.8&&z<6.2&&!(x>2.2&&x<5.8&&z>2.2&&z<5.8))
const trappedGame=makeGame(enclosedFree)
trappedGame.setInstructor(0,0,Math.PI)
trappedGame.update(.01,{x:4,z:4,running:true})
assert.equal(trappedGame.state().mode,'investigate')
let searchStarted=false,movedAfterFailure=false,searchStart
for(let i=0;i<240;i++){
  trappedGame.update(.075,{x:70,z:70})
  const state=trappedGame.state(), guard=state.instructor
  assert.ok(enclosedFree(guard.x,guard.z),'guard cannot cross an enclosing wall')
  if(state.mode==='search'&&!searchStarted){searchStarted=true;searchStart={...guard}}
  if(searchStarted&&Math.hypot(guard.x-searchStart.x,guard.z-searchStart.z)>.5){movedAfterFailure=true;break}
}
assert.ok(searchStarted&&movedAfterFailure,'guard should search reachable alternatives')

// Running behind the guard is heard; a stationary or distant player is not.
const noiseGame=makeGame()
noiseGame.setInstructor(0,0,0)
noiseGame.update(.01,{x:0,z:-8,running:false})
assert.equal(noiseGame.state().mode,'patrol')
noiseGame.update(.01,{x:0,z:-11,running:true})
assert.equal(noiseGame.state().mode,'patrol')
noiseGame.update(.01,{x:0,z:-8,running:true})
assert.equal(noiseGame.state().mode,'investigate')
let visitedNoise=false, searched=false, returned=false
for(let i=0;i<400;i++) {
  noiseGame.update(.075,{x:70,z:70,running:false})
  const state=noiseGame.state()
  if(Math.hypot(state.instructor.x,state.instructor.z+8)<1.5)visitedNoise=true
  if(state.mode==='search')searched=true
  if(searched&&state.mode==='patrol'){returned=true;break}
}
assert.ok(visitedNoise,'guard must reach the sound location before searching')
assert.ok(searched&&returned,'guard must search and return to patrol')

// A real scan turns the view while standing still; spotting a player interrupts it.
const scanGame=makeGame()
scanGame.setInstructor(0,0,0)
scanGame.update(.01,{x:0,z:-2,running:true})
let scanStart
for(let i=0;i<60;i++){
  scanGame.update(.075,{x:70,z:70})
  if(scanGame.state().mode==='search'){scanStart=scanGame.state().instructor;break}
}
assert.ok(scanStart,'the instructor should begin searching')
for(let i=0;i<12;i++)scanGame.update(.075,{x:70,z:70})
const scanning=scanGame.state().instructor
assert.ok(Math.hypot(scanning.x-scanStart.x,scanning.z-scanStart.z)<.01,'the guard should stop while looking around')
assert.ok(Math.abs(scanning.heading-scanStart.heading)>1,'the guard should turn to look around')
scanGame.update(.01,{x:scanning.x+Math.sin(scanning.heading)*5,z:scanning.z+Math.cos(scanning.heading)*5})
assert.equal(scanGame.state().mode,'chase','spotting the player must interrupt a scan')

// Both patrol directions visit different neighbours from the same starting point.
const clockwise=makeGame(()=>true,{random:()=>0})
const counterclockwise=makeGame(()=>true,{random:()=>.99})
for(let i=0;i<20;i++){
  clockwise.update(.075,{x:70,z:70})
  counterclockwise.update(.075,{x:70,z:70})
}
assert.ok(clockwise.state().instructor.x<9&&counterclockwise.state().instructor.x>11,'patrol direction should vary across games')

// Lost sight leads the guard to the actual last sighting before the search.
const lostGame=makeGame()
lostGame.setInstructor(0,0,0)
lostGame.update(.075,{x:0,z:12})
assert.equal(lostGame.state().mode,'chase')
let nearLastSeen=false,enteredSearch=false
for(let i=0;i<300;i++) {
  lostGame.update(.075,{x:70,z:70})
  const state=lostGame.state()
  if(Math.hypot(state.instructor.x,state.instructor.z-12)<1.5)nearLastSeen=true
  if(state.mode==='search'){enteredSearch=true;break}
}
assert.ok(nearLastSeen&&enteredSearch,'guard investigates the last visible location before searching')

// Similar pursuit at 60 fps and 20 fps catches stale samples in velocity estimation.
function pursue(dt) {
  const game=makeGame()
  game.setInstructor(0,0,0)
  for(let t=0;t<.9;t+=dt)game.update(dt,{x:t*4,z:12})
  return game.state().instructor
}
const fast=pursue(1/60),slow=pursue(.05)
assert.ok(fast.x>.2,`guard moves toward the moving player: x=${fast.x}`)
assert.ok(Math.hypot(fast.x-slow.x,fast.z-slow.z)<.6,'pursuit should not depend strongly on frame rate')
const leadGame=makeGame()
leadGame.setInstructor(0,0,0)
let lead
for(let i=0;i<40;i++){
  const x=i/60*4
  leadGame.update(1/60,{x,z:12})
  lead={playerX:x,...leadGame.state().instructor}
}
assert.ok(Math.atan2(Math.sin(lead.heading),Math.cos(lead.heading))>Math.atan2(lead.playerX-lead.x,12-lead.z)+.04,'guard should aim ahead of a moving player')
console.log('Instructor hearing, investigation, search, wall capture, and frame-rate pursuit passed.')
