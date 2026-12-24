import * as T from 'three'
import {difficulties,treasureSpots} from './game-settings.js'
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

export function createGame({scene,free,elevation,heightAt,freeAt,gate,onChange,onEnd}) {
  const instructor=createInstructor();instructor.group.name='game-instructor';scene.add(instructor.group)
  let difficulty='normal',settings=difficulties.normal,reason=null
  const allItems=treasureSpots.map(spec=>({...spec,y:heightAt(spec.deck,spec.x,spec.z),...createItem(),collected:false}))
  let items=allItems.slice(0,settings.treasureCount)
  for(const item of allItems){scene.add(item.group);item.group.name='treasure-'+item.deck;item.group.position.set(item.x,item.y,item.z)}
  const exit=new T.Mesh(new T.TorusGeometry(2.5,.16,10,48),new T.MeshBasicMaterial({color:0x67ff95}))
  exit.rotation.x=Math.PI/2;exit.position.set(gate,elevation(gate,75)+.08,75);scene.add(exit)
  let phase='idle',mode='patrol',count=0,px=gate,pz=77,playerDeck=0,guardX=10,guardZ=17,heading=0
  let waypoint=1,path=[],pathTimer=0,lostTime=0,searchTime=0,lastSeen=null,elapsed=0
  let lastSignature=''
  function notify(){
    const s=state(),signature=[s.phase,s.mode,s.count,s.remaining,s.player.deck,s.difficulty].join(',')
    if(signature!==lastSignature){lastSignature=signature;onChange(s)}
  }
  function state(){return {phase,mode,count,total:items.length,difficulty,label:settings.label,remaining:settings.seconds?Math.max(0,Math.ceil(settings.seconds-elapsed)):null,reason,player:{x:px,z:pz,deck:playerDeck},instructor:{x:guardX,z:guardZ,heading},items:items.map(({name,x,y,z,deck,collected})=>({name,x,y,z,deck,collected}))}}
  function end(result){
    if(phase!=='playing')return
    phase=result;notify();onEnd(result)
  }
  function start(level='normal'){
    difficulty=Object.hasOwn(difficulties,level)?level:'normal';settings=difficulties[difficulty]
    items=allItems.slice(0,settings.treasureCount)
    phase='playing';mode='patrol';count=0;px=gate;pz=77;playerDeck=0;reason=null
    guardX=patrol[0][0];guardZ=patrol[0][1];heading=-Math.PI/2;waypoint=1
    path=[];pathTimer=0;lostTime=0;searchTime=0;lastSeen=null;elapsed=0
    for(const item of allItems){item.collected=false;item.group.visible=items.includes(item)}
    const vertices=instructor.cone.geometry.attributes.position
    for(let i=0;i<=32;i++){
      const angle=-settings.halfAngle+2*settings.halfAngle*i/32
      vertices.setXYZ(i+1,Math.sin(angle)*settings.sight,.035,Math.cos(angle)*settings.sight)
    }
    vertices.needsUpdate=true;instructor.cone.geometry.computeBoundingSphere()
    instructor.group.visible=true;exit.visible=false
    instructor.group.position.set(guardX,elevation(guardX,guardZ),guardZ);instructor.group.rotation.y=heading
    lastSignature='';syncTransforms();notify()
  }
  // The upstream renderer freezes static world matrices. Refresh only game objects.
  function syncTransforms(){
    instructor.group.updateMatrixWorld(true)
    for(const item of allItems)item.group.updateMatrixWorld(true)
    exit.updateMatrixWorld(true)
  }
  function stop(){
    phase='idle';instructor.group.visible=false;allItems.forEach(item=>item.group.visible=false);exit.visible=false;notify()
  }
  function update(dt,player,clockDt=dt){
    px=player.x;pz=player.z;playerDeck=player.deck??0
    if(phase!=='playing')return
    dt=Math.min(Math.max(0,dt),.075);elapsed+=Math.max(0,clockDt)
    if(settings.seconds&&elapsed>=settings.seconds){reason='timeout';end('lost');return}
    const onGround=(player.deck??0)===0&&player.active==null
    const playerY=player.y??elevation(px,pz)
    const sameHeight=(u,v)=>onGround&&Math.abs(playerY-elevation(u,v))<1.2
    for(const item of items)if(!item.collected){
      item.diamond.rotation.y+=dt*1.6;item.diamond.position.y=1.25+Math.sin(elapsed*2)*.15
      if(playerDeck===item.deck&&player.active==null&&Math.abs(playerY-item.y)<1.2&&
        Math.hypot(px-item.x,pz-item.z)<settings.pickupRadius&&
        clearLine((u,v)=>freeAt(item.deck,u,v),px,pz,item.x,item.z)){
        item.collected=true;item.group.visible=false;count++;exit.visible=count===items.length;notify()
      }
    }
    if(sameHeight(gate,75)&&count===items.length&&Math.hypot(px-gate,pz-75)<3.3){end('won');return}
    const dx=px-guardX,dz=pz-guardZ,dist=Math.hypot(dx,dz)
    const dot=dist?(dx*Math.sin(heading)+dz*Math.cos(heading))/dist:1
    const seen=sameHeight(guardX,guardZ)&&dist<settings.sight&&dot>=Math.cos(settings.halfAngle)&&clearLine(free,guardX,guardZ,px,pz)
    if(seen){
      if(mode!=='chase'){mode='chase';path=[];pathTimer=0;notify()}
      lostTime=0;lastSeen=[px,pz]
    } else if(mode==='chase'){
      lostTime+=dt
      if(lostTime>settings.memory){mode='search';searchTime=0;path=[];pathTimer=0;notify()}
    } else if(mode==='search'){
      searchTime+=dt
      if(searchTime>settings.search){mode='patrol';path=[];pathTimer=0;lastSeen=null;notify()}
    }
    const target=mode==='chase'&&lastSeen?lastSeen:mode==='search'&&lastSeen?lastSeen:patrol[waypoint]
    if(mode==='patrol'&&Math.hypot(guardX-target[0],guardZ-target[1])<1){waypoint=(waypoint+1)%patrol.length;path=[];pathTimer=0}
    pathTimer-=dt
    if(pathTimer<=0){
      const destination=mode==='patrol'?patrol[waypoint]:lastSeen||patrol[waypoint]
      path=findPath(free,guardX,guardZ,destination[0],destination[1]);pathTimer=mode==='chase'?.6:2
    }
    let budget=dt*(mode==='chase'?settings.chaseSpeed:mode==='search'?settings.patrolSpeed+.5:settings.patrolSpeed)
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
    instructor.leftArm.rotation.x=Math.sin(elapsed*8)*.25
    instructor.rightArm.rotation.x=-instructor.leftArm.rotation.x
    syncTransforms()
    if(sameHeight(guardX,guardZ)&&Math.hypot(px-guardX,pz-guardZ)<1.25){reason='caught';end('lost')}
    notify()
  }
  function drawMap(ctx){
    if(phase!=='playing')return
    for(const item of items)if(!item.collected&&settings.map!=='none'&&(settings.map==='all'||item.deck===playerDeck)){
      ctx.beginPath();ctx.arc(item.x,item.z,2,0,Math.PI*2);ctx.fillStyle=item.deck===playerDeck?'#ffd65a':'#b7a9ff';ctx.fill()
      ctx.font='bold 8px sans-serif';ctx.fillText((item.deck+1)+'F',item.x,item.z-4)
    }
    ctx.beginPath();ctx.arc(guardX,guardZ,2.5,0,Math.PI*2);ctx.fillStyle=mode==='chase'?'#ff574b':'#157941';ctx.fill()
    if(count===items.length){ctx.beginPath();ctx.arc(gate,75,3,0,Math.PI*2);ctx.strokeStyle='#52e88a';ctx.lineWidth=1.5;ctx.stroke()}
  }
  function setInstructor(x,z,h=heading){guardX=x;guardZ=z;heading=h;path=[];pathTimer=0;instructor.group.position.set(x,elevation(x,z),z);instructor.group.rotation.y=h;syncTransforms()}
  function setCollected(n){count=0;items.forEach((item,i)=>{item.collected=i<n;item.group.visible=!item.collected;if(item.collected)count++});exit.visible=count===items.length;notify()}
  instructor.group.visible=false;allItems.forEach(item=>item.group.visible=false);exit.visible=false
  return {start,stop,update,state,drawMap,setInstructor,setCollected}
}
