import * as T from 'three'

// A walkable outdoor corridor alongside the courtyard face of 忠孝樓東棟.
// Positions and proportions are a playable approximation, not measured interiors.
const FLOOR_HEIGHT = 3.7
const FLOOR_COUNT = 5
const LEFT = [15.1, 17.6], RIGHT = [18.4, 21.0]
const TOP = 22.0, BOTTOM = 28.0, TURN_TOP = 21.4
const BALCONY = {minX:15.1,maxX:40,minZ:28,maxZ:31.15}
const EPS = 1e-7
const MAX_STEP = .48
const inRange = (v,lo,hi) => v >= lo-EPS && v <= hi+EPS
const inLeft = x => inRange(x,...LEFT)
const inRight = x => inRange(x,...RIGHT)
const inBalcony = (x,z) => inRange(x,BALCONY.minX,BALCONY.maxX) && inRange(z,BALCONY.minZ,BALCONY.maxZ)
const inStairs = (x,z) => inRange(x,LEFT[0],RIGHT[1]) && inRange(z,TURN_TOP,BOTTOM)

function buildStairsAndCorridors(scene) {
  const geometry = new T.BoxGeometry(1,1,1)
  const concrete = new T.MeshStandardMaterial({color:0xc3beb2, roughness:.96})
  const stairs = new T.MeshStandardMaterial({color:0xa29d94, roughness:.98})
  const rail = new T.MeshStandardMaterial({color:0x646c69, roughness:.75, metalness:.2})
  const slabs=[], steps=[], metal=[]
  const add=(target,x,y,z,w,h,d,tilt=0)=>target.push([x,y,z,w,h,d,tilt])
  for(let level=1;level<FLOOR_COUNT;level++) {
    const y=level*FLOOR_HEIGHT
    add(slabs,27.55,y-.12,29.55,24.9,.24,3.1)
    // Continuous outer railing with an opening for the stair tower.
    for(let x=22.4;x<=39.6;x+=1.3)add(metal,x,y+.56,28.08,.06,1.12,.06)
    add(metal,31,y+1.08,28.08,18.2,.06,.06)
    add(metal,39.95,y+.56,29.55,.06,1.12,3.1)
    add(metal,15.12,y+.56,29.55,.06,1.12,3.1)
    // Slim floor edge and support beams repeat at every storey.
    add(metal,27.55,y-.19,28.04,24.9,.12,.1)
  }
  for(let level=0;level<FLOOR_COUNT-1;level++) {
    const base=level*FLOOR_HEIGHT, half=FLOOR_HEIGHT/2, count=18, tread=(BOTTOM-TOP)/count
    for(let i=0;i<count;i++) {
      const a=(i+.5)/count, h1=base+half*(i+1)/count, h2=base+half+half*(i+1)/count
      const z1=BOTTOM-(i+.5)*tread,z2=TOP+(i+.5)*tread
      add(steps,(LEFT[0]+LEFT[1])/2,h1-.06,z1,LEFT[1]-LEFT[0],.12,tread+.015)
      add(steps,(RIGHT[0]+RIGHT[1])/2,h2-.06,z2,RIGHT[1]-RIGHT[0],.12,tread+.015)
      if(i%3===0) {
        add(metal,LEFT[0],base+half*a+.55,z1,.055,1.10,.055)
        add(metal,RIGHT[1],base+half+half*a+.55,z2,.055,1.10,.055)
      }
    }
    add(slabs,(LEFT[0]+RIGHT[1])/2,base+half-.12,(TURN_TOP+TOP)/2,RIGHT[1]-LEFT[0],.24,TOP-TURN_TOP+.12)
    const slope=Math.atan2(half,BOTTOM-TOP),length=Math.hypot(half,BOTTOM-TOP)
    for(const x of [LEFT[0],LEFT[1]])add(metal,x,base+half/2+1.1,(TOP+BOTTOM)/2,.065,.065,length,slope)
    for(const x of [RIGHT[0],RIGHT[1]])add(metal,x,base+half+half/2+1.1,(TOP+BOTTOM)/2,.065,.065,length,-slope)
    add(metal,(LEFT[0]+RIGHT[1])/2,base+half+1.1,TURN_TOP,RIGHT[1]-LEFT[0],.065,.065)
  }
  for(const x of [24,32,39.8])add(metal,x,7.4,31.1,.11,14.8,.11)
  function addInstances(material,parts) {
    const mesh=new T.InstancedMesh(geometry,material,parts.length),matrix=new T.Matrix4()
    const scale=new T.Vector3()
    parts.forEach(([x,y,z,w,h,d,tilt],index)=>{matrix.makeRotationX(tilt).scale(scale.set(w,h,d)).setPosition(x,y,z);mesh.setMatrixAt(index,matrix)})
    mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)
  }
  addInstances(concrete,slabs);addInstances(stairs,steps);addInstances(rail,metal)
  if(typeof document!=='undefined') {
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=144
    const context=canvas.getContext('2d');context.fillStyle='#24483e';context.fillRect(0,0,512,144)
    context.fillStyle='#fff9d9';context.font='bold 64px sans-serif';context.textAlign='center'
    context.fillText('樓梯 2–5 樓',256,97)
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
    const sign=new T.Mesh(new T.PlaneGeometry(3.6,1.0125),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}))
    sign.position.set(18,2.9,28.04);scene.add(sign)
  }
}

/**
 * Each actor keeps its own ground height. Multiple floor surfaces share the
 * same x/z footprint, so a global height map cannot distinguish floors.
 * A move succeeds only if a nearby continuous surface supports the next step.
 */
export function createUpperFloors({scene, groundFree, groundHeight}) {
  buildStairsAndCorridors(scene)
  function candidates(x,z) {
    if(!groundFree(x,z))return []
    if(inStairs(x,z)) {
      const surfaces=[]
      for(let level=0;level<FLOOR_COUNT-1;level++) {
        const base=level*FLOOR_HEIGHT
        if(z<=TOP+EPS) surfaces.push(base+FLOOR_HEIGHT/2)
        else if(inLeft(x)) surfaces.push(base+(BOTTOM-z)/(BOTTOM-TOP)*FLOOR_HEIGHT/2)
        else if(inRight(x)) surfaces.push(base+FLOOR_HEIGHT/2+(z-TOP)/(BOTTOM-TOP)*FLOOR_HEIGHT/2)
      }
      return surfaces
    }
    const h=groundHeight(x,z)
    return inBalcony(x,z)?[h,...Array.from({length:FLOOR_COUNT-1},(_,i)=>(i+1)*FLOOR_HEIGHT)]:[h]
  }
  function createActor(x,z,height=groundHeight(x,z)) {return {x,z,height}}
  function setActor(actor,x,z,height=groundHeight(x,z)) {actor.x=x;actor.z=z;actor.height=height;return actor}
  function canStand(x,z,atHeight) {return candidates(x,z).some(value=>Math.abs(value-atHeight)<=MAX_STEP)}
  function tryMove(actor,nx,nz) {
    // The original plaza contains neighboring rectangular treads whose floating
    // point edges can briefly report ground height 0. Preserve the original
    // ground-level movement there; floor isolation still applies at the stairs.
    if(actor.height<1.5&&!inStairs(actor.x,actor.z)&&!inBalcony(actor.x,actor.z)&&
       !inStairs(nx,nz)&&!inBalcony(nx,nz)&&groundFree(nx,nz)) {
      actor.x=nx;actor.z=nz;actor.height=groundHeight(nx,nz);return true
    }
    let selected,delta=Infinity
    for(const value of candidates(nx,nz)) {
      const change=Math.abs(value-actor.height)
      if(change<delta){selected=value;delta=change}
    }
    if(selected===undefined||delta>MAX_STEP)return false
    actor.x=nx;actor.z=nz;actor.height=selected;return true
  }
  function floor(actor) {return Math.max(1,Math.min(FLOOR_COUNT,Math.round(actor.height/FLOOR_HEIGHT)+1))}
  function height(actor) {return actor.height}
  function stairRoute(fromFloor,toFloor) {
    const from=Math.max(1,Math.min(FLOOR_COUNT,Math.round(fromFloor)))
    const to=Math.max(1,Math.min(FLOOR_COUNT,Math.round(toFloor)))
    const left=(LEFT[0]+LEFT[1])/2,right=(RIGHT[0]+RIGHT[1])/2,outer=29.2,turn=21.7
    const route=[]
    if(from<to)for(let level=from;level<to;level++)route.push({x:left,z:outer},{x:left,z:turn},{x:right,z:turn},{x:right,z:outer})
    else for(let level=from;level>to;level--)route.push({x:right,z:outer},{x:right,z:turn},{x:left,z:turn},{x:left,z:outer})
    return route
  }
  return {createActor,setActor,tryMove,canStand,floor,height,isStairs:inStairs,stairRoute,
    floorHeight:FLOOR_HEIGHT,floorCount:FLOOR_COUNT,balcony:{...BALCONY}}
}
