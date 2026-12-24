import * as T from 'three'
import {difficulties,treasureSpots} from './game-settings.js'
import {createGuardNavigation} from './guard-navigation.js'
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

export function createGame({scene,free,elevation,heightAt,freeAt,walker,stairCore,gate,onChange,onEnd}) {
  const instructor=createInstructor();instructor.group.name='game-instructor';scene.add(instructor.group)
  const navigation=createGuardNavigation(walker,stairCore)
  let difficulty='normal',settings=difficulties.normal,reason=null
  const allItems=treasureSpots.map(spec=>({...spec,y:heightAt(spec.deck,spec.x,spec.z),...createItem(),collected:false}))
  let items=allItems.slice(0,settings.treasureCount)
  for(const item of allItems){scene.add(item.group);item.group.name='treasure-'+item.deck;item.group.position.set(item.x,item.y,item.z)}
  const exit=new T.Mesh(new T.TorusGeometry(2.5,.16,10,48),new T.MeshBasicMaterial({color:0x67ff95}))
  exit.rotation.x=Math.PI/2;exit.position.set(gate,elevation(gate,75)+.08,75);scene.add(exit)
  let phase='idle',mode='patrol',count=0,px=gate,pz=77,playerDeck=0,guardX=10,guardZ=17,guardDeck=0,guardActive=null,heading=0
  let waypoint=1,path=[],pathTimer=0,lostTime=0,searchTime=0,lastSeen=null,elapsed=0
  let pathComplete=false,plannedTarget=null,blockedTime=0,searchHeading=0
  let lastSignature=''
  function notify(){
    const s=state(),signature=[s.phase,s.mode,s.count,s.remaining,s.player.deck,s.difficulty].join(',')
    if(signature!==lastSignature){lastSignature=signature;onChange(s)}
  }
  function state(){return {phase,mode,count,total:items.length,difficulty,label:settings.label,remaining:settings.seconds?Math.max(0,Math.ceil(settings.seconds-elapsed)):null,reason,player:{x:px,z:pz,deck:playerDeck},instructor:{x:guardX,z:guardZ,deck:guardDeck,active:guardActive,height:walker.height(guardDeck,guardActive,guardX,guardZ),heading},lastSeen:lastSeen&&{...lastSeen},items:items.map(({name,x,y,z,deck,collected})=>({name,x,y,z,deck,collected}))}}
  function end(result){
    if(phase!=='playing')return
    phase=result;notify();onEnd(result)
  }
  function start(level='normal'){
    difficulty=Object.hasOwn(difficulties,level)?level:'normal';settings=difficulties[difficulty]
    items=allItems.slice(0,settings.treasureCount)
    phase='playing';mode='patrol';count=0;px=gate;pz=77;playerDeck=0;reason=null
    guardX=patrol[0][0];guardZ=patrol[0][1];guardDeck=0;guardActive=null;heading=-Math.PI/2;waypoint=1
    path=[];pathTimer=0;pathComplete=false;plannedTarget=null;blockedTime=0;searchHeading=0;lostTime=0;searchTime=0;lastSeen=null;elapsed=0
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
    const guardY=walker.height(guardDeck,guardActive,guardX,guardZ)
    const sameSurface=player.active==null&&guardActive==null&&playerDeck===guardDeck ||
      player.active!=null&&player.active===guardActive ||
      player.active!=null&&guardActive==null&&(guardDeck===player.active||guardDeck===player.active+1) ||
      guardActive!=null&&player.active==null&&(playerDeck===guardActive||playerDeck===guardActive+1)
    const visibleLine=sameSurface&&Math.abs(playerY-guardY)<1.2&&navigation.advance(
      {x:guardX,z:guardZ,deck:guardDeck,active:guardActive}, {x:px,z:pz})
    const clearView=!!visibleLine&&visibleLine.deck===playerDeck&&visibleLine.active===(player.active??null)
    const seen=dist<settings.sight&&dot>=Math.cos(settings.halfAngle)&&clearView
    if(seen){
      if(mode!=='chase'){mode='chase';path=[];pathTimer=0;notify()}
      lostTime=0;searchTime=0
      lastSeen={x:px,z:pz,deck:playerDeck,active:player.active??null,y:playerY}
    } else if(mode==='chase'){
      lostTime+=dt
      const arrived=lastSeen&&!path.length&&pathComplete&&guardDeck===lastSeen.deck&&guardActive===lastSeen.active&&Math.hypot(guardX-lastSeen.x,guardZ-lastSeen.z)<.5
      if(lostTime>settings.memory||arrived){mode='search';searchTime=0;blockedTime=0;notify()}
    }
    const target=mode==='patrol'?{x:patrol[waypoint][0],z:patrol[waypoint][1],deck:0,active:null}:lastSeen
    if(mode==='patrol'&&guardDeck===0&&guardActive===null&&Math.hypot(guardX-target.x,guardZ-target.z)<1){
      waypoint=(waypoint+1)%patrol.length;path=[];pathTimer=0;plannedTarget=null
    }
    const destination=mode==='patrol'?{x:patrol[waypoint][0],z:patrol[waypoint][1],deck:0,active:null}:lastSeen
    pathTimer-=dt
    const changed=plannedTarget&&destination&&(plannedTarget.deck!==destination.deck||plannedTarget.active!==destination.active||Math.hypot(plannedTarget.x-destination.x,plannedTarget.z-destination.z)>1.5)
    const searchArrived=mode==='search'&&!path.length&&pathComplete&&!changed
    if(!searchArrived&&(!path.length||pathTimer<=0&&changed&&guardActive===null)&&pathTimer<=0&&destination){
      const planned=navigation.plan({x:guardX,z:guardZ,deck:guardDeck,active:guardActive},destination)
      path=planned?.waypoints||[];pathComplete=!!planned?.complete;plannedTarget={...destination};pathTimer=mode==='chase'?.8:2
    }
    let budget=dt*(mode==='chase'?settings.chaseSpeed:mode==='search'?settings.patrolSpeed+.5:settings.patrolSpeed)
    while(budget>0&&path.length){
      const {x:tx,z:tz}=path[0],mx=tx-guardX,mz=tz-guardZ,d=Math.hypot(mx,mz)
      if(d<.01){path.shift();continue}
      const move=Math.min(d,budget),nx=guardX+mx/d*move,nz=guardZ+mz/d*move
      const next=navigation.advance({x:guardX,z:guardZ,deck:guardDeck,active:guardActive},{x:nx,z:nz})
      if(!next){path=[];pathTimer=.5;break}
      guardX=next.x;guardZ=next.z;guardDeck=next.deck;guardActive=next.active;heading=Math.atan2(mx,mz);budget-=move
      if(move>=d)path.shift()
    }
    if(mode==='search'&&!seen&&!path.length&&!pathComplete)blockedTime+=dt
    if(mode==='search'&&!seen&&(!path.length&&pathComplete||blockedTime>=12)){
      if(searchTime===0)searchHeading=heading
      searchTime+=dt
      heading=searchHeading+Math.sin(searchTime*Math.PI*2/Math.max(1,settings.search))*Math.PI*.65
      if(searchTime>settings.search){mode='patrol';path=[];pathTimer=0;plannedTarget=null;lastSeen=null;notify()}
    }
    instructor.group.position.set(guardX,walker.height(guardDeck,guardActive,guardX,guardZ),guardZ)
    instructor.group.rotation.y=heading
    instructor.cone.material.color.setHex(mode==='chase'?0xff5f55:0xf9df5b)
    instructor.leftArm.rotation.x=Math.sin(elapsed*8)*.25
    instructor.rightArm.rotation.x=-instructor.leftArm.rotation.x
    syncTransforms()
    const capturePath=sameSurface&&Math.hypot(px-guardX,pz-guardZ)<1.25&&navigation.advance(
      {x:guardX,z:guardZ,deck:guardDeck,active:guardActive},{x:px,z:pz})
    if(capturePath&&capturePath.deck===playerDeck&&capturePath.active===(player.active??null)&&
      Math.abs(playerY-walker.height(guardDeck,guardActive,guardX,guardZ))<1.2){reason='caught';end('lost')}
    notify()
  }
  function drawMap(ctx){
    if(phase!=='playing')return
    for(const item of items)if(!item.collected&&settings.map!=='none'&&(settings.map==='all'||item.deck===playerDeck)){
      ctx.beginPath();ctx.arc(item.x,item.z,2,0,Math.PI*2);ctx.fillStyle=item.deck===playerDeck?'#ffd65a':'#b7a9ff';ctx.fill()
      ctx.font='bold 8px sans-serif';ctx.fillText((item.deck+1)+'F',item.x,item.z-4)
    }
    ctx.beginPath();ctx.arc(guardX,guardZ,2.5,0,Math.PI*2);ctx.fillStyle=mode==='chase'?'#ff574b':'#157941';ctx.fill()
    ctx.fillStyle='#ffffff';ctx.font='bold 8px sans-serif';ctx.fillText(guardDeck<0?'B'+(-guardDeck):(guardDeck+1)+'F',guardX,guardZ-4)
    if(count===items.length){ctx.beginPath();ctx.arc(gate,75,3,0,Math.PI*2);ctx.strokeStyle='#52e88a';ctx.lineWidth=1.5;ctx.stroke()}
  }
  function setInstructor(x,z,h=heading,deck=0,active=null){guardX=x;guardZ=z;guardDeck=deck;guardActive=active;heading=h;path=[];pathTimer=0;plannedTarget=null;instructor.group.position.set(x,walker.height(deck,active,x,z),z);instructor.group.rotation.y=h;syncTransforms()}
  function investigate(position){
    if(phase!=='playing')return
    lastSeen={...position};mode='search';path=[];pathTimer=0;pathComplete=false;plannedTarget=null;blockedTime=0;searchTime=0;searchHeading=heading;notify()
  }
  function setCollected(n){count=0;items.forEach((item,i)=>{item.collected=i<n;item.group.visible=!item.collected;if(item.collected)count++});exit.visible=count===items.length;notify()}
  instructor.group.visible=false;allItems.forEach(item=>item.group.visible=false);exit.visible=false
  return {start,stop,update,state,drawMap,setInstructor,setCollected,investigate}
}
