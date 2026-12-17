import * as T from 'three'

// These landmarks are on the open sports ground, reachable from the gate.
const landmarks = [
  {name:'操場西側', x:-20, z:12},
  {name:'操場東側', x:21, z:9},
  {name:'圖書館前', x:25, z:-10}
]
const patrol = [[10,17],[-12,15],[-21,0],[5,-13],[23,4]]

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
  const steps=Math.ceil(Math.hypot(x1-x0,z1-z0)/.4)
  for(let i=1;i<steps;i++) {
    const t=i/steps
    if(!free(x0+(x1-x0)*t,z0+(z1-z0)*t))return false
  }
  return true
}

// Find a short walkable path around walls instead of pushing indefinitely into them.
function findPath(free, fromX,fromZ,toX,toZ) {
  if(clearLine(free,fromX,fromZ,toX,toZ))return [[toX,toZ]]
  const step=2,minX=-98,minZ=-78,cols=99,rows=80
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
  while(heap.length&&visited++<5000) {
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

export function createGame({scene,free,elevation,gate,onChange,onEnd,onCapture=()=>{},upper=null}) {
  const instructor=createInstructor();scene.add(instructor.group)
  const places=upper?[landmarks[0],landmarks[1],{name:'忠孝樓三樓',x:34,z:29.5,height:7.4}]:landmarks
  const items=places.map(spec=>({...spec,...createItem(),collected:false}))
  for(const item of items){scene.add(item.group);item.group.position.set(item.x,Number.isFinite(item.height)?item.height:elevation(item.x,item.z),item.z)}
  const exit=new T.Mesh(new T.TorusGeometry(2.5,.16,10,48),new T.MeshBasicMaterial({color:0x67ff95}))
  exit.rotation.x=Math.PI/2;exit.position.set(gate,.08,75);scene.add(exit)
  let phase='idle',mode='patrol',count=0,px=gate,pz=77,guardX=10,guardZ=17,heading=0
  let waypoint=1,path=[],pathTimer=0,lostTime=0,searchTime=0,searchElapsed=0,lastSeen=null,elapsed=0
  let searchHeading=0,stairPlan=false,networkRole=null,localId='local',lastAppliedSequence=-1
  let playerHeight=elevation(px,pz),guardActor=upper?upper.createActor(guardX,guardZ):null
  const motion=new Map(),caught=new Set()
  let lastSignature=''
  function notify(){
    const s=state(),signature=[s.phase,s.mode,s.count,...s.caught].join(',')
    if(signature!==lastSignature){lastSignature=signature;onChange(s)}
  }
  const guardHeight=()=>upper?upper.height(guardActor):elevation(guardX,guardZ)
  function state(){return {phase,mode,count,player:{x:px,z:pz,height:playerHeight},instructor:{x:guardX,z:guardZ,height:guardHeight(),heading},items:items.map(({name,x,z,height,collected})=>({name,x,z,height:Number.isFinite(height)?height:elevation(x,z),collected})),caught:[...caught]}}
  function end(result){
    if(phase!=='playing')return
    phase=result;notify();onEnd(result)
  }
  function start(){
    phase='playing';mode='patrol';count=0;px=gate;pz=77
    guardX=patrol[0][0];guardZ=patrol[0][1];heading=-Math.PI/2;waypoint=1
    path=[];pathTimer=0;lostTime=0;searchTime=0;searchElapsed=0;lastSeen=null;elapsed=0;stairPlan=false
    playerHeight=elevation(px,pz);motion.clear();caught.clear();searchHeading=heading
    if(upper)upper.setActor(guardActor,guardX,guardZ,elevation(guardX,guardZ))
    for(const item of items){item.collected=false;item.group.visible=true}
    instructor.group.visible=true;exit.visible=false
    instructor.group.position.set(guardX,guardHeight(),guardZ);instructor.group.rotation.y=heading
    lastSignature='';notify()
  }
  function update(dt,player,otherPlayers=[]){
    px=player.x;pz=player.z
    playerHeight=Number.isFinite(player.height)?player.height:elevation(px,pz)
    if(phase!=='playing')return
    dt=Math.min(Math.max(0,dt),.075);elapsed+=dt
    const participants=[{...player,id:player.id||localId},...(Array.isArray(otherPlayers)?otherPlayers:[])]
      .filter((p,i,a)=>p&&p.id&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&a.findIndex(q=>q&&q.id===p.id)===i)
      .map(p=>({...p,height:Number.isFinite(p.height)?p.height:elevation(p.x,p.z)}))
    const active=participants.filter(p=>!p.caught&&!caught.has(p.id))
    for(const p of active){
      const previous=motion.get(p.id)||{x:p.x,z:p.z,vx:0,vz:0}
      if(dt>0){
        const vx=(p.x-previous.x)/dt,vz=(p.z-previous.z)/dt
        const scale=Math.min(1,10/Math.max(.001,Math.hypot(vx,vz))),blend=Math.min(1,dt*7)
        previous.vx+=(vx*scale-previous.vx)*blend;previous.vz+=(vz*scale-previous.vz)*blend
      }
      previous.x=p.x;previous.z=p.z;motion.set(p.id,previous)
    }
    for(const item of items)if(!item.collected){
      item.diamond.rotation.y+=dt*1.6;item.diamond.position.y=1.25+Math.sin(elapsed*2)*.15
      if(networkRole!=='guest'&&active.some(p=>Math.abs(p.height-item.group.position.y)<1.5&&Math.hypot(p.x-item.x,p.z-item.z)<2)){item.collected=true;item.group.visible=false;count++;exit.visible=count===items.length;notify()}
    }
    if(networkRole==='guest')return
    if(count===items.length&&active.some(p=>Math.abs(p.height-elevation(gate,75))<1.5&&Math.hypot(p.x-gate,p.z-75)<3.3)){end('won');return}
    const visible=active.map(p=>{
      const dx=p.x-guardX,dz=p.z-guardZ,dist=Math.hypot(dx,dz)
      const dot=dist?(dx*Math.sin(heading)+dz*Math.cos(heading))/dist:1
      return {p,dist,seen:Math.abs(p.height-guardHeight())<2&&dist<16&&dot>=Math.cos(Math.PI/4)&&clearLine(free,guardX,guardZ,p.x,p.z)}
    }).filter(v=>v.seen).sort((a,b)=>a.dist-b.dist)
    const seen=visible[0]?.p||null
    if(seen){
      if(mode!=='chase'){mode='chase';if(!stairPlan){path=[];pathTimer=0}notify()}
      lostTime=0;lastSeen={x:seen.x,z:seen.z,height:seen.height,id:seen.id}
    } else if(mode==='chase'){
      lostTime+=dt
      if(lostTime>3){mode='search';searchTime=0;searchElapsed=0;searchHeading=heading;if(!stairPlan){path=[];pathTimer=0}notify()}
    } else if(mode==='search'){
      searchElapsed+=dt
      if(!lastSeen||(Math.abs(guardHeight()-lastSeen.height)<1.5&&Math.hypot(guardX-lastSeen.x,guardZ-lastSeen.z)<1.3)){
        searchTime+=dt;heading=searchHeading+searchTime*Math.PI/2
      }
      if(searchTime>4||searchElapsed>40){mode='patrol';if(!stairPlan){path=[];pathTimer=0}lastSeen=null;notify()}
    }
    const target=mode==='patrol'||!lastSeen?{x:patrol[waypoint][0],z:patrol[waypoint][1],height:elevation(...patrol[waypoint])}:lastSeen
    if(mode==='patrol'&&!stairPlan&&Math.abs(guardHeight()-target.height)<1.5&&Math.hypot(guardX-target.x,guardZ-target.z)<1){waypoint=(waypoint+1)%patrol.length;path=[];pathTimer=0}
    pathTimer-=dt
    if(stairPlan&&!path.length){stairPlan=false;pathTimer=0}
    if(!stairPlan&&pathTimer<=0){
      const destination=mode==='patrol'?{x:patrol[waypoint][0],z:patrol[waypoint][1],height:elevation(...patrol[waypoint])}:{...target}
      const navFree=upper?(x,z)=>upper.canStand(x,z,guardHeight()):free
      if(mode==='chase'&&seen){
        const velocity=motion.get(seen.id)||{vx:0,vz:0},leadX=velocity.vx*.45,leadZ=velocity.vz*.45,scale=Math.min(1,2.5/Math.max(.001,Math.hypot(leadX,leadZ)))
        const candidate=[seen.x+leadX*scale,seen.z+leadZ*scale]
        if(navFree(candidate[0],candidate[1])&&clearLine(navFree,seen.x,seen.z,candidate[0],candidate[1])){destination.x=candidate[0];destination.z=candidate[1]}
      }
      if(upper&&upper.floor(guardActor)!==upper.floor({height:destination.height})){
        const route=upper.stairRoute(upper.floor(guardActor),upper.floor({height:destination.height}))
        if(route.length){
          const approach=findPath(navFree,guardX,guardZ,route[0].x,route[0].z)
          if(approach.length){path=approach.concat(route.slice(1).map(p=>[p.x,p.z]));stairPlan=true}
        }
      } else path=findPath(navFree,guardX,guardZ,destination.x,destination.z)
      pathTimer=mode==='chase'?.6:2
    }
    let budget=dt*(mode==='chase'?6.2:mode==='search'?4:2.5)
    while(budget>0&&path.length){
      const [tx,tz]=path[0],mx=tx-guardX,mz=tz-guardZ,d=Math.hypot(mx,mz)
      if(d<.01){path.shift();continue}
      const move=Math.min(d,budget,.2),nx=guardX+mx/d*move,nz=guardZ+mz/d*move
      if(upper?!upper.tryMove(guardActor,nx,nz):!free(nx,nz)){path=[];pathTimer=.2;stairPlan=false;break}
      guardX=nx;guardZ=nz;heading=Math.atan2(mx,mz);budget-=move
      if(move>=d)path.shift()
    }
    instructor.group.position.set(guardX,guardHeight(),guardZ)
    instructor.group.rotation.y=heading
    instructor.cone.material.color.setHex(mode==='chase'?0xff5f55:0xf9df5b)
    instructor.leftArm.rotation.x=Math.sin(elapsed*8)*.25
    instructor.rightArm.rotation.x=-instructor.leftArm.rotation.x
    for(const p of active)if(Math.abs(p.height-guardHeight())<2&&Math.hypot(p.x-guardX,p.z-guardZ)<1.25&&clearLine(free,guardX,guardZ,p.x,p.z)){
      if(networkRole==='host'){caught.add(p.id);onCapture(p.id);notify()}
      else {end('lost');return}
    }
    if(networkRole==='host'&&participants.length&&participants.every(p=>p.caught||caught.has(p.id)))end('lost')
  }
  function drawMap(ctx){
    if(phase!=='playing')return
    for(const item of items)if(!item.collected){ctx.beginPath();ctx.arc(item.x,item.z,2,0,Math.PI*2);ctx.fillStyle='#ffd65a';ctx.fill()}
    ctx.beginPath();ctx.arc(guardX,guardZ,2.5,0,Math.PI*2);ctx.fillStyle=mode==='chase'?'#ff574b':'#157941';ctx.fill()
    if(count===items.length){ctx.beginPath();ctx.arc(gate,75,3,0,Math.PI*2);ctx.strokeStyle='#52e88a';ctx.lineWidth=1.5;ctx.stroke()}
  }
  function setInstructor(x,z,h=heading,height=elevation(x,z)){guardX=x;guardZ=z;heading=h;path=[];pathTimer=0;stairPlan=false;if(upper)upper.setActor(guardActor,x,z,height);instructor.group.position.set(x,guardHeight(),z);instructor.group.rotation.y=h}
  function setCollected(n){count=0;items.forEach((item,i)=>{item.collected=i<n;item.group.visible=!item.collected;if(item.collected)count++});exit.visible=count===items.length;notify()}
  function setNetworkRole(role,id='local'){
    if(role!==null&&role!=='host'&&role!=='guest')throw new Error('Invalid network role')
    networkRole=role;localId=id||'local'
    if(role===null){lastAppliedSequence=-1;caught.clear()}
  }
  function getSnapshot(){return {phase,instructor:{x:guardX,z:guardZ,height:guardHeight(),heading,mode},items:items.map(item=>item.collected),caught:[...caught],sequence:0}}
  function applySnapshot(world){
    if(!world||!world.instructor||!Array.isArray(world.items)||world.items.length!==items.length)return false
    const seq=Number.isFinite(world.sequence)?world.sequence:0
    if(seq<lastAppliedSequence)return false
    const actor=world.instructor
    if(!Number.isFinite(actor.x)||!Number.isFinite(actor.z)||!Number.isFinite(actor.height)||!Number.isFinite(actor.heading))return false
    lastAppliedSequence=seq
    const previousPhase=phase,previousCaught=new Set(caught)
    phase=['playing','won','lost'].includes(world.phase)?world.phase:'playing'
    mode=['patrol','chase','search'].includes(actor.mode)?actor.mode:'patrol'
    setInstructor(actor.x,actor.z,actor.heading,actor.height)
    count=0;items.forEach((item,i)=>{item.collected=!!world.items[i];if(item.collected)count++;item.group.visible=phase==='playing'&&!item.collected})
    caught.clear();for(const id of Array.isArray(world.caught)?world.caught:[])if(typeof id==='string'){caught.add(id);if(!previousCaught.has(id))onCapture(id)}
    instructor.group.visible=phase==='playing';exit.visible=phase==='playing'&&count===items.length
    instructor.cone.material.color.setHex(mode==='chase'?0xff5f55:0xf9df5b)
    notify();if(previousPhase!==phase&&(phase==='won'||phase==='lost'))onEnd(phase)
    return true
  }
  instructor.group.visible=false;items.forEach(item=>item.group.visible=false);exit.visible=false
  return {start,update,state,drawMap,setInstructor,setCollected,setNetworkRole,getSnapshot,applySnapshot}
}
