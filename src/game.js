import * as T from 'three'

// These landmarks are on the open sports ground, reachable from the gate.
const landmarks = [
  {name:'操場西側', x:-20, z:12},
  {name:'操場東側', x:21, z:9},
  {name:'圖書館前', x:25, z:-10}
]
const patrol = [[10,17],[-12,15],[-21,0],[5,-13],[23,4]]
const searchOffsets = [[0,0],[0,3.5],[3.5,3.5],[3.5,0],[3.5,-3.5],[0,-3.5],[-3.5,-3.5],[-3.5,0],[-3.5,3.5]]
const scanDuration=2.4

function box(parent, material, w, h, d, x, y, z) {
  const part = new T.Mesh(new T.BoxGeometry(w,h,d), material)
  part.position.set(x,y,z)
  parent.add(part)
  return part
}

function createInstructor() {
  const group = new T.Group()
  const polo = new T.MeshStandardMaterial({color:0x25834e, roughness:.9})
  const collar = new T.MeshStandardMaterial({color:0xb6e3a4, roughness:.9})
  const denim = new T.MeshStandardMaterial({color:0x315f96, roughness:.9})
  const skin = new T.MeshStandardMaterial({color:0xd4a27e, roughness:.95})
  const dark = new T.MeshStandardMaterial({color:0x262725, roughness:.9})
  box(group,dark,.20,.12,.34,-.15,.06,.04)
  box(group,dark,.20,.12,.34,.15,.06,.04)
  box(group,denim,.22,.73,.25,-.15,.46,0)
  box(group,denim,.22,.73,.25,.15,.46,0)
  box(group,polo,.58,.62,.3,0,1.10,0)
  box(group,polo,.18,.24,.25,-.38,1.23,0)
  box(group,polo,.18,.24,.25,.38,1.23,0)
  const leftArm=box(group,skin,.15,.40,.18,-.38,.91,0)
  const rightArm=box(group,skin,.15,.40,.18,.38,.91,0)
  box(group,skin,.16,.15,.16,0,1.48,0)
  box(group,skin,.38,.37,.32,0,1.72,0)
  box(group,dark,.4,.12,.34,0,1.93,0)
  box(group,dark,.05,.05,.02,-.09,1.75,.165)
  box(group,dark,.05,.05,.02,.09,1.75,.165)
  // Contrasting collar makes the green shirt recognisable as a polo shirt.
  const leftCollar=box(group,collar,.19,.04,.04,-.095,1.39,.17)
  const rightCollar=box(group,collar,.19,.04,.04,.095,1.39,.17)
  leftCollar.rotation.z=.34;rightCollar.rotation.z=-.34
  const positions=[0,.035,0]
  const half=Math.PI/4, radius=16
  for(let i=0;i<=32;i++) {
    const a=-half+(2*half*i/32)
    positions.push(Math.sin(a)*radius,.035,Math.cos(a)*radius)
  }
  const indices=[]
  for(let i=1;i<=32;i++)indices.push(0,i,i+1)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setIndex(indices);geometry.computeVertexNormals()
  const cone=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0xf9df5b,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}))
  group.add(cone)
  return {group,cone,leftArm,rightArm}
}

function createItem() {
  const group=new T.Group()
  const glow=new T.MeshStandardMaterial({color:0xffda65,emissive:0x845100,emissiveIntensity:.9,roughness:.35,metalness:.1})
  const diamond=new T.Mesh(new T.OctahedronGeometry(.7),glow)
  diamond.position.y=1.25;group.add(diamond)
  const ring=new T.Mesh(new T.TorusGeometry(1.15,.045,8,32),new T.MeshBasicMaterial({color:0xffd854}))
  ring.rotation.x=Math.PI/2;ring.position.y=.06;group.add(ring)
  return {group,diamond}
}

// Sample exactly the existing walking collision map, including diagonal walls.
function clearLine(free, x0,z0,x1,z1) {
  const steps=Math.ceil(Math.hypot(x1-x0,z1-z0)/.2)
  for(let i=1;i<steps;i++) {
    const t=i/steps
    if(!free(x0+(x1-x0)*t,z0+(z1-z0)*t))return false
  }
  return true
}

// Find a short walkable path around walls instead of pushing indefinitely into them.
function findPath(free, fromX,fromZ,toX,toZ,step=2) {
  if(!free(toX,toZ))return []
  if(clearLine(free,fromX,fromZ,toX,toZ))return [[toX,toZ]]
  const minX=-98,minZ=-78,cols=Math.floor(196/step)+1,rows=Math.floor(158/step)+1
  const point=(c,r)=>[minX+c*step,minZ+r*step]
  const inside=(c,r)=>c>=0&&r>=0&&c<cols&&r<rows
  const near=(x,z)=>{
    const c=Math.round((x-minX)/step),r=Math.round((z-minZ)/step)
    for(let radius=0;radius<5;radius++) {
      let best=null,bestD=Infinity
      for(let dc=-radius;dc<=radius;dc++)for(let dr=-radius;dr<=radius;dr++) {
        if(Math.max(Math.abs(dc),Math.abs(dr))!==radius||!inside(c+dc,r+dr))continue
        const [px,pz]=point(c+dc,r+dr),d=(x-px)**2+(z-pz)**2
        if(d<bestD&&free(px,pz)&&clearLine(free,x,z,px,pz)){best=[c+dc,r+dr];bestD=d}
      }
      if(best)return best
    }
    return null
  }
  const start=near(fromX,fromZ),goal=near(toX,toZ)
  if(!start||!goal)return []
  const id=(c,r)=>r*cols+c, startId=id(...start), goalId=id(...goal)
  const costs=new Float64Array(cols*rows);costs.fill(Infinity);costs[startId]=0
  const previous=new Int32Array(cols*rows);previous.fill(-1)
  const closed=new Uint8Array(cols*rows)
  const heap=[]
  function push(v){heap.push(v);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].f<=v.f)break;heap[i]=heap[p];i=p}heap[i]=v}
  function pop(){const top=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=last.f)break;heap[i]=heap[j];i=j}heap[i]=last}return top}
  const heuristic=(c,r)=>Math.hypot(c-goal[0],r-goal[1])
  push({id:startId,f:heuristic(...start)})
  let visited=0
  while(heap.length&&visited++<(step<2?18000:5000)) {
    const cur=pop(),key=cur.id
    if(closed[key])continue
    if(key===goalId) {
      const result=[]
      for(let k=key;k!==startId;k=previous[k])result.push(point(k%cols,Math.floor(k/cols)))
      result.reverse()
      // First reach the grid node from the actor's real position; skipping it
      // could cut a wall corner when an actor starts between grid cells.
      result.unshift(point(...start));result.push([toX,toZ]);return result
    }
    closed[key]=1
    const c=key%cols,r=Math.floor(key/cols),[x,z]=point(c,r)
    for(let dc=-1;dc<=1;dc++)for(let dr=-1;dr<=1;dr++) {
      if((!dc&&!dr)||!inside(c+dc,r+dr))continue
      const [nx,nz]=point(c+dc,r+dr),next=id(c+dc,r+dr)
      if(closed[next]||!free(nx,nz)||!clearLine(free,x,z,nx,nz))continue
      const cost=costs[key]+Math.hypot(dc,dr)
      if(cost<costs[next]){costs[next]=cost;previous[next]=key;push({id:next,f:cost+heuristic(c+dc,r+dr)})}
    }
  }
  return []
}

function route(free,fromX,fromZ,toX,toZ){
  let path=findPath(free,fromX,fromZ,toX,toZ)
  // Narrow passages can fall between nodes of the coarse grid.
  if(!path.length)path=findPath(free,fromX,fromZ,toX,toZ,1)
  return path
}

export function createGame({scene,free,visible=(x0,z0,x1,z1)=>clearLine(free,x0,z0,x1,z1),elevation,gate,onChange,onEnd,playerId='local',random=Math.random}) {
  const instructor=createInstructor();scene.add(instructor.group)
  const items=landmarks.map(spec=>({...spec,...createItem(),collected:false}))
  for(const item of items){scene.add(item.group);item.group.position.set(item.x,elevation(item.x,item.z),item.z)}
  const exit=new T.Mesh(new T.TorusGeometry(2.5,.16,10,48),new T.MeshBasicMaterial({color:0x67ff95}))
  exit.rotation.x=Math.PI/2;exit.position.set(gate,.08,75);scene.add(exit)
  let phase='idle',mode='patrol',count=0,px=gate,pz=77,guardX=10,guardZ=17,heading=0
  let players=[{id:playerId,name:'玩家 1',slot:1,x:px,z:pz,caught:false}],caughtPlayers=new Set()
  let waypoint=1,patrolDirection=1,path=[],pathTimer=0,lostTime=0,investigateTime=0,searchTime=0,searchStep=0,searchLegTime=0,scanRemaining=0,lastSeen=null,lastSeenVelocity=[0,0],visibleSample=null,lastNoiseTime=-Infinity,elapsed=0,failedRoutes=0,failedMode=''
  let lastSignature=''
  function notify(){
    const s=state(),signature=[s.phase,s.mode,s.count,s.players.map(player=>`${player.id}:${player.caught}`).join('|')].join(',')
    if(signature!==lastSignature){lastSignature=signature;onChange(s)}
  }
  function state(){return {phase,mode,count,player:{x:px,z:pz},players:players.map(player=>({...player})),instructor:{x:guardX,z:guardZ,heading},items:items.map(({name,x,z,collected})=>({name,x,z,collected}))}}
  function end(result){
    if(phase!=='playing')return
    phase=result;notify();onEnd(result)
  }
  function start(){
    phase='playing';mode='patrol';count=0;px=gate;pz=77;caughtPlayers=new Set()
    players=[{id:playerId,name:'玩家 1',slot:1,x:px,z:pz,caught:false}]
    patrolDirection=random()<.5?1:-1
    guardX=patrol[0][0];guardZ=patrol[0][1];heading=-Math.PI/2;waypoint=(patrol.length+patrolDirection)%patrol.length
    path=[];pathTimer=0;lostTime=0;investigateTime=0;searchTime=0;searchStep=0;searchLegTime=0;scanRemaining=0;lastSeen=null;lastSeenVelocity=[0,0];visibleSample=null;lastNoiseTime=-Infinity;elapsed=0;failedRoutes=0;failedMode=''
    for(const item of items){item.collected=false;item.group.visible=true}
    instructor.group.visible=true;exit.visible=false
    instructor.group.position.set(guardX,elevation(guardX,guardZ),guardZ);instructor.group.rotation.y=heading
    lastSignature='';notify()
  }
  function update(dt,player){
    const incoming=Array.isArray(player)?player:[{id:playerId,...player}]
    players=incoming.map((value,index)=>({
      id:String(value.id||`player-${index+1}`),name:String(value.name||`玩家 ${index+1}`),slot:Number(value.slot||index+1),floor:Number(value.floor)||0,
      x:Number(value.x)||0,z:Number(value.z)||0,running:Boolean(value.running),caught:Boolean(value.caught)||caughtPlayers.has(String(value.id||`player-${index+1}`))
    }))
    for(const value of players)if(value.caught)caughtPlayers.add(value.id)
    const local=players.find(value=>value.id===playerId)||players[0]
    if(local){px=local.x;pz=local.z}
    if(phase!=='playing')return
    const activePlayers=players.filter(value=>!value.caught)
    if(!activePlayers.length){end('lost');return}
    dt=Math.min(Math.max(0,dt),.075);elapsed+=dt
    for(const item of items)if(!item.collected){
      item.diamond.rotation.y+=dt*1.6;item.diamond.position.y=1.25+Math.sin(elapsed*2)*.15
      if(activePlayers.some(value=>Math.hypot(value.x-item.x,value.z-item.z)<2)){item.collected=true;item.group.visible=false;count++;exit.visible=count===items.length;notify()}
    }
    if(count===items.length&&activePlayers.some(value=>Math.hypot(value.x-gate,value.z-75)<3.3)){end('won');return}
    const spotted=activePlayers.map(value=>{
      const dx=value.x-guardX,dz=value.z-guardZ,dist=Math.hypot(dx,dz)
      const dot=dist?(dx*Math.sin(heading)+dz*Math.cos(heading))/dist:1
      return {value,dist,seen:dist<16&&dot>=Math.cos(Math.PI/4)&&visible(guardX,guardZ,value.x,value.z)}
    }).filter(value=>value.seen).sort((a,b)=>a.dist-b.dist)[0]
    const seen=Boolean(spotted)
    if(seen){
      if(mode!=='chase'){mode='chase';path=[];pathTimer=0;notify()}
      scanRemaining=0
      lostTime=0
      const player=spotted.value
      if(visibleSample&&visibleSample.id===player.id){
        const sampleTime=elapsed-visibleSample.time
        if(sampleTime>=.08&&sampleTime<=2.5){
          let vx=(player.x-visibleSample.x)/sampleTime,vz=(player.z-visibleSample.z)/sampleTime
          const speed=Math.hypot(vx,vz)
          if(speed>11){vx*=11/speed;vz*=11/speed}
          lastSeenVelocity=[lastSeenVelocity[0]*.35+vx*.65,lastSeenVelocity[1]*.35+vz*.65]
          visibleSample={id:player.id,x:player.x,z:player.z,time:elapsed}
        } else if(sampleTime>2.5){
          lastSeenVelocity=[0,0];visibleSample={id:player.id,x:player.x,z:player.z,time:elapsed}
        }
      } else {lastSeenVelocity=[0,0];visibleSample={id:player.id,x:player.x,z:player.z,time:elapsed}}
      lastSeen=[player.x,player.z]
    } else if(mode==='chase'){
      lostTime+=dt
      if(lostTime>3){mode='investigate';investigateTime=0;lastSeenVelocity=[0,0];visibleSample=null;path=[];pathTimer=0;notify()}
    } else {
      visibleSample=null
      // Sound gives a periodic location, not continuous knowledge of the player.
      const heard=activePlayers.filter(value=>value.running&&Math.hypot(value.x-guardX,value.z-guardZ)<10).sort((a,b)=>Math.hypot(a.x-guardX,a.z-guardZ)-Math.hypot(b.x-guardX,b.z-guardZ))[0]
      if(heard&&elapsed-lastNoiseTime>=1.5){
        lastNoiseTime=elapsed;lastSeen=[heard.x,heard.z];mode='investigate';investigateTime=0;scanRemaining=0;path=[];pathTimer=0;notify()
      } else if(mode==='investigate'){
        investigateTime+=dt
        if(Math.hypot(guardX-lastSeen[0],guardZ-lastSeen[1])<1.2||investigateTime>12){
          mode='search';searchTime=0;searchStep=0;searchLegTime=0;scanRemaining=scanDuration;path=[];pathTimer=0;notify()
        }
      } else if(mode==='search'){
        searchTime+=dt
        if(scanRemaining>0){
          const turn=Math.min(dt,scanRemaining)
          heading+=turn*(2*Math.PI/scanDuration);scanRemaining-=turn
          if(scanRemaining<=1e-9){scanRemaining=0;searchStep=(searchStep+1)%searchOffsets.length;searchLegTime=0;path=[];pathTimer=0}
        } else {
          searchLegTime+=dt
          const [ox,oz]=searchOffsets[searchStep]
          if(Math.hypot(guardX-(lastSeen[0]+ox),guardZ-(lastSeen[1]+oz))<1){scanRemaining=scanDuration;path=[];pathTimer=0}
          else if(searchLegTime>2.5){searchStep=(searchStep+1)%searchOffsets.length;searchLegTime=0;path=[];pathTimer=0}
        }
        if(searchTime>14){mode='patrol';scanRemaining=0;path=[];pathTimer=0;lastSeen=null;notify()}
      }
    }
    const offset=searchOffsets[searchStep]
    const velocitySpeed=Math.hypot(lastSeenVelocity[0],lastSeenVelocity[1])
    const chaseLookahead=seen&&velocitySpeed?Math.min(.45,4.5/velocitySpeed):0
    let target=mode==='chase'&&lastSeen?[lastSeen[0]+lastSeenVelocity[0]*chaseLookahead,lastSeen[1]+lastSeenVelocity[1]*chaseLookahead]:mode==='investigate'&&lastSeen?lastSeen:mode==='search'&&lastSeen?[lastSeen[0]+offset[0],lastSeen[1]+offset[1]]:patrol[waypoint]
    if(mode==='chase'&&lastSeen&&(!free(...target)||!clearLine(free,lastSeen[0],lastSeen[1],target[0],target[1])))target=lastSeen
    if(mode==='patrol'&&Math.hypot(guardX-target[0],guardZ-target[1])<1){waypoint=(waypoint+patrolDirection+patrol.length)%patrol.length;target=patrol[waypoint];path=[];pathTimer=0}
    pathTimer-=dt
    if(pathTimer<=0&&!(mode==='search'&&scanRemaining>0)){
      if(failedMode!==mode){failedMode=mode;failedRoutes=0}
      path=route(free,guardX,guardZ,target[0],target[1])
      if(!path.length&&mode==='chase'&&lastSeen)path=route(free,guardX,guardZ,lastSeen[0],lastSeen[1])
      if(path.length)failedRoutes=0
      else {
        failedRoutes++
        if(mode==='search'){searchStep=(searchStep+1)%searchOffsets.length;searchLegTime=0}
        else if(mode==='investigate'&&failedRoutes>=2){mode='search';searchTime=0;searchStep=0;searchLegTime=0;scanRemaining=scanDuration;failedRoutes=0;notify()}
        else if(mode==='patrol'&&failedRoutes>=2){waypoint=(waypoint+patrolDirection+patrol.length)%patrol.length;failedRoutes=0}
      }
      pathTimer=mode==='chase'?.6:mode==='search'||mode==='investigate'?.85:2
    }
    let budget=mode==='search'&&scanRemaining>0?0:dt*(mode==='chase'?6.2:mode==='search'||mode==='investigate'?3:2.5)
    while(budget>0&&path.length){
      const [tx,tz]=path[0],mx=tx-guardX,mz=tz-guardZ,d=Math.hypot(mx,mz)
      if(d<.01){path.shift();continue}
      const move=Math.min(d,budget),nx=guardX+mx/d*move,nz=guardZ+mz/d*move
      if(!free(nx,nz)){path=[];pathTimer=0;break}
      guardX=nx;guardZ=nz;heading=Math.atan2(mx,mz);budget-=move
      if(move>=d)path.shift()
    }
    instructor.group.position.set(guardX,elevation(guardX,guardZ),guardZ)
    instructor.group.rotation.y=heading
    instructor.cone.material.color.setHex(mode==='chase'?0xff5f55:0xf9df5b)
    instructor.leftArm.rotation.x=scanRemaining>0?0:Math.sin(elapsed*8)*.25
    instructor.rightArm.rotation.x=-instructor.leftArm.rotation.x
    let caught=false
    for(const value of activePlayers)if(Math.hypot(value.x-guardX,value.z-guardZ)<1.25&&clearLine(free,guardX,guardZ,value.x,value.z)){value.caught=true;caughtPlayers.add(value.id);caught=true}
    if(caught){notify();if(players.every(value=>value.caught)){end('lost');return}}
  }
  function applySnapshot(snapshot){
    if(!snapshot||typeof snapshot!=='object')return
    const wasPlaying=phase==='playing'
    phase=snapshot.phase||phase;mode=snapshot.mode||mode;count=Math.max(0,Math.min(items.length,Number(snapshot.count)||0))
    if(Array.isArray(snapshot.players))players=snapshot.players.map(value=>({...value,caught:Boolean(value.caught)}))
    for(const value of players)if(value.caught)caughtPlayers.add(value.id)
    const local=players.find(value=>value.id===playerId)||players[0]
    if(local){px=Number(local.x)||0;pz=Number(local.z)||0}
    if(snapshot.instructor){guardX=Number(snapshot.instructor.x)||0;guardZ=Number(snapshot.instructor.z)||0;heading=Number(snapshot.instructor.heading)||0}
    if(Array.isArray(snapshot.items))for(let i=0;i<items.length;i++){
      const value=snapshot.items[i]
      if(value){items[i].collected=Boolean(value.collected);items[i].group.visible=phase==='playing'&&!items[i].collected}
    }
    instructor.group.position.set(guardX,elevation(guardX,guardZ),guardZ);instructor.group.rotation.y=heading
    instructor.group.visible=phase==='playing';instructor.cone.material.color.setHex(mode==='chase'?0xff5f55:0xf9df5b)
    exit.visible=phase==='playing'&&count===items.length
    notify()
    if(wasPlaying&&phase!=='playing')onEnd(phase)
  }
  function drawMap(ctx){
    if(phase!=='playing')return
    for(const item of items)if(!item.collected){ctx.beginPath();ctx.arc(item.x,item.z,2,0,Math.PI*2);ctx.fillStyle='#ffd65a';ctx.fill()}
    ctx.beginPath();ctx.arc(guardX,guardZ,2.5,0,Math.PI*2);ctx.fillStyle=mode==='chase'?'#ff574b':'#157941';ctx.fill()
    if(count===items.length){ctx.beginPath();ctx.arc(gate,75,3,0,Math.PI*2);ctx.strokeStyle='#52e88a';ctx.lineWidth=1.5;ctx.stroke()}
    for(const player of players)if(player.id!==playerId&&!player.caught){ctx.beginPath();ctx.arc(player.x,player.z,2.2,0,Math.PI*2);ctx.fillStyle='#57c8ff';ctx.fill()}
  }
  function setInstructor(x,z,h=heading){guardX=x;guardZ=z;heading=h;path=[];pathTimer=0;instructor.group.position.set(x,elevation(x,z),z);instructor.group.rotation.y=h}
  function setCollected(n){count=0;items.forEach((item,i)=>{item.collected=i<n;item.group.visible=!item.collected;if(item.collected)count++});exit.visible=count===items.length;notify()}
  instructor.group.visible=false;items.forEach(item=>item.group.visible=false);exit.visible=false
  return {start,update,state,snapshot:state,applySnapshot,drawMap,setInstructor,setCollected}
}
