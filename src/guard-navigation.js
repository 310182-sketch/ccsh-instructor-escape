// Route NPCs using the same collision and floor transitions as the player.
// `walker` is the campus navigation object; `origin` is the lift stair core.
export function createGuardNavigation(walker, origin) {
  const {x:coreX, z:coreZ}=origin
  const entry={lower:{x:coreX+2.72,z:coreZ+1.45},upper:{x:coreX-2.72,z:coreZ+1.45}}
  const turn={lower:{x:coreX+2.72,z:coreZ-3.83},upper:{x:coreX-2.72,z:coreZ-3.83}}

  // Substeps are necessary: a single long resolve call can cross a thin wall.
  function advance(from, destination, sameFloor=false) {
    const n=Math.max(1,Math.ceil(Math.hypot(destination.x-from.x,destination.z-from.z)/.075))
    let pose={...from}
    for(let i=1;i<=n;i++) {
      const x=from.x+(destination.x-from.x)*i/n, z=from.z+(destination.z-from.z)*i/n
      const result=walker.resolve(pose.deck,pose.active,pose.x,pose.z,x,z)
      if(!result || (sameFloor && (result.deck!==from.deck || result.active!==null)))return null
      pose={x,z,...result}
    }
    return pose
  }

  // A floor's narrow passages need a 0.5m grid; the open ground can use 1m.
  // Every edge is swept through walker.resolve rather than only checking its end.
  function floorPath(from, destination) {
    if(from.active!==null)return null
    if(advance(from,destination,true))return [destination]
    const size=from.deck===0?1:.5, minX=-98,minZ=-79
    const cols=Math.floor(196/size)+1, rows=Math.floor(160/size)+1
    const point=(col,row)=>({x:minX+col*size,z:minZ+row*size})
    const key=(col,row)=>row*cols+col
    const candidates=target=>{
      const c=Math.round((target.x-minX)/size),r=Math.round((target.z-minZ)/size),found=[]
      for(let radius=0;radius<=3;radius++){
        for(let dc=-radius;dc<=radius;dc++)for(let dr=-radius;dr<=radius;dr++){
          if(Math.max(Math.abs(dc),Math.abs(dr))!==radius)continue
          const col=c+dc,row=r+dr
          if(col<0||row<0||col>=cols||row>=rows)continue
          const p=point(col,row),pose={...p,deck:from.deck,active:null}
          if(advance(pose,p,true))found.push({col,row,key:key(col,row),p})
        }
        if(found.length>=8)break
      }
      return found
    }
    const starts=candidates(from).filter(node=>advance(from,node.p,true))
    const goals=candidates(destination).filter(node=>advance({...node.p,deck:from.deck,active:null},destination,true))
    if(!starts.length||!goals.length)return null
    const goalKeys=new Set(goals.map(node=>node.key)), distance=new Float64Array(cols*rows)
    distance.fill(Infinity)
    const previous=new Int32Array(cols*rows);previous.fill(-1)
    const closed=new Uint8Array(cols*rows), heap=[]
    const heuristic=p=>Math.hypot(p.x-destination.x,p.z-destination.z)
    function push(node){
      heap.push(node);let i=heap.length-1
      while(i){const parent=(i-1)>>1;if(heap[parent].priority<=node.priority)break;heap[i]=heap[parent];i=parent}
      heap[i]=node
    }
    function pop(){
      const top=heap[0],last=heap.pop()
      if(heap.length){let i=0;while(i*2+1<heap.length){let child=i*2+1;if(child+1<heap.length&&heap[child+1].priority<heap[child].priority)child++;if(heap[child].priority>=last.priority)break;heap[i]=heap[child];i=child}heap[i]=last}
      return top
    }
    for(const node of starts){distance[node.key]=Math.hypot(node.p.x-from.x,node.p.z-from.z);push({...node,priority:distance[node.key]+heuristic(node.p)})}
    let count=0,goal=null
    while(heap.length && count++<30000){
      const node=pop()
      if(closed[node.key])continue
      if(goalKeys.has(node.key)){goal=node;break}
      closed[node.key]=1
      for(let dc=-1;dc<=1;dc++)for(let dr=-1;dr<=1;dr++){
        if(!dc&&!dr)continue
        const col=node.col+dc,row=node.row+dr
        if(col<0||row<0||col>=cols||row>=rows)continue
        const id=key(col,row)
        if(closed[id])continue
        const p=point(col,row),cost=distance[node.key]+Math.hypot(dc,dr)*size
        if(cost>=distance[id] || !advance({...node.p,deck:from.deck,active:null},p,true))continue
        distance[id]=cost;previous[id]=node.key
        push({col,row,key:id,p,priority:cost+heuristic(p)})
      }
    }
    if(!goal)return null
    const path=[]
    for(let id=goal.key;id!==-1;id=previous[id])path.push(point(id%cols,Math.floor(id/cols)))
    path.reverse();path.push(destination)
    return path
  }

  function simulate(from, points) {
    let pose=from
    for(const point of points){pose=advance(pose,point);if(!pose)return null}
    return pose
  }

  // When replanning in the middle of a staircase, find a valid route out
  // rather than resetting its `active` transition or teleporting floors.
  function exitFlight(from,targetDeck) {
    const side=targetDeck>from.active?'upper':'lower',opposite=side==='upper'?'lower':'upper'
    const choices=[[entry[side]],[turn[side],entry[side]],[turn[opposite],turn[side],entry[side]]]
    for(const points of choices){
      const end=simulate(from,points)
      if(end&&end.active===null&&end.deck===(side==='upper'?from.active+1:from.active))return {points,end}
    }
    return null
  }

  function nearestDeck(target){
    if(target.active===null || target.active===undefined)return target.deck
    const low=target.active, high=low+1, y=target.y??walker.height(target.deck,target.active,target.x,target.z)
    const lowY=walker.height(low,null,entry.lower.x,entry.lower.z)
    const highY=walker.height(high,null,entry.upper.x,entry.upper.z)
    return Math.abs(y-lowY)<Math.abs(y-highY)?low:high
  }

  // Return a single same-floor route or a single stair flight. The caller can
  // replan after finishing it; this avoids replanning mid-flight each frame.
  function plan(from,target){
    const targetDeck=nearestDeck(target)
    if(from.active!==null){
      const direct=advance(from,target)
      if(direct&&direct.deck===target.deck&&direct.active===(target.active??null))return {waypoints:[target],complete:true}
      // Keep pursuing a target on this same flight.  Do not leave and
      // circle back around the stairs when a direct route is available.
      if(target.active===from.active){
        const candidates=[
          [target],
          [turn.lower,target],
          [turn.upper,target],
          [turn.lower,turn.upper,target],
          [turn.upper,turn.lower,target]
        ]
        for(const waypoints of candidates){
          const end=simulate(from,waypoints)
          if(end&&end.active===target.active)return {waypoints,complete:true}
        }
      }
      const exit=exitFlight(from,targetDeck)
      return exit?{waypoints:exit.points,complete:false}:null
    }
    if(from.deck!==targetDeck){
      const goingUp=from.deck<targetDeck,side=goingUp?'lower':'upper',other=goingUp?'upper':'lower'
      const floor=floorPath(from,entry[side])
      if(!floor)return null
      const start=simulate(from,floor)
      if(!start)return null
      const flight=[turn[side],turn[other],entry[other]],end=simulate(start,flight)
      if(!end || end.active!==null || end.deck!==from.deck+(goingUp?1:-1))return null
      return {waypoints:[...floor,...flight],complete:false}
    }
    if(target.active!==null && target.active!==undefined){
      const side=targetDeck===target.active?'lower':'upper',other=side==='upper'?'lower':'upper'
      const floor=floorPath(from,entry[side])
      if(!floor)return null
      const start=simulate(from,floor)
      for(const tail of [[target],[turn[side],target],[turn[side],turn[other],target]]){
        const end=simulate(start,tail)
        if(end&&end.active===target.active)return {waypoints:[...floor,...tail],complete:true}
      }
      return null
    }
    const waypoints=floorPath(from,target)
    return waypoints?{waypoints,complete:true}:null
  }
  return {plan,advance}
}
