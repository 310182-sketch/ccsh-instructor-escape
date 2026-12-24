import {bikeDoor,carDoors} from './portal.js'
import * as T from 'three'
import {portalX} from './vehicle-entry.js'

export function bikeShutter(scene){
 const {z:center,width,height}=bikeDoor,half=width/2
 const curtain=new T.Group()
 curtain.position.set(portalX,0,center)
 curtain.visible=false
 const box=new T.BoxGeometry()
 function part(y,h,depth,color){
  const mesh=new T.Mesh(box,new T.MeshStandardMaterial({color}))
  mesh.scale.set(depth,h,width)
  mesh.position.y=y
  curtain.add(mesh)
 }
 part((height+.03)/2,height-.03,.046,0xc4c7c7)
 part(.04,.08,.085,0x53595b)
 const seams=new T.InstancedMesh(box,new T.MeshStandardMaterial({color:0x727a7a}),20)
 for(let i=0;i<20;i++)seams.setMatrixAt(i,new T.Matrix4().makeScale(.063,.013,width).setPosition(0,(i+.5)*height/20,0))
 curtain.add(seams)
 scene.add(curtain)
 // 140322 shows two vehicle shutters separated by the centre post.
 // Roll each up into its lintel on approach from either side.
 const doors=carDoors.map(({z,height,width})=>{
  const door=new T.Group()
  door.name="vehicle-shutter"
  door.position.set(portalX,height,z)
  const leaf=new T.Mesh(box,new T.MeshStandardMaterial({color:0xc8c8c2}))
  leaf.position.y=-(height-.03)/2
  leaf.scale.set(.064,height-.03,width)
  door.add(leaf)
  const strips=new T.InstancedMesh(box,seams.material,20)
  for(let i=0;i<20;i++)strips.setMatrixAt(i,new T.Matrix4().makeScale(.078,.013,width).setPosition(0,-height*(i+.5)/20,0))
  door.add(strips)
  scene.add(door)
  return door
 })
 const button=document.createElement('button')
 button.hidden=true
 button.style.cssText='position:fixed;left:50%;top:28%;transform:translateX(-50%);background:#102d29dd;color:white;border-radius:1rem;padding:10px 14px'
 document.body.append(button)
 function toggle(){
  if(button.hidden)return
  curtain.visible=!curtain.visible
  button.textContent=curtain.visible?'開啟機車捲門':'關閉機車捲門'
  button.blur()
 }
 button.textContent='關閉機車捲門'
 button.onclick=toggle
 return {
  get closed(){return curtain.visible},
  update(deck,x,z,air){
   const dx=Math.abs(x-portalX)
   for(const door of doors){
    const distance=Math.max(dx,Math.abs(z-door.position.z)+.35)
    door.scale.y=air||deck!==0?1:Math.max(.012,Math.min(1,(distance-2.7)/1.45))
   }
   button.hidden=air||deck!==0||dx<.38||dx>2.5||Math.abs(z-center)>half
  },
  blocks(deck,x,z,u,v){
   if(!curtain.visible||deck!==0||Math.min(x,u)>portalX+.26||Math.max(x,u)<portalX-.26)return false
   const t=u===x?1:Math.min(1,Math.max(0,(portalX-x)/(u-x)))
   return Math.abs(z+(v-z)*t-center)<half+.24
  },toggle
 }
}
