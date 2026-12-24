import {boundedLights} from './detail.js'
import {makeDraw} from "./visibility.js"
import {InstancedMesh,MeshStandardMaterial} from 'three'
import {campusRegions} from './regions.js'

export function buildCampusScene(scene,batches,finish,westShift,renderer,roofs,X,Z){
 boundedLights(scene)
 const {register,regions}=campusRegions(roofs,X,Z)
 const layers=[]
 let windows
 for(const [geometry,items] of batches){
  if(!items.length)continue
  const mesh=new InstancedMesh(geometry,finish.mats.get(geometry)||new MeshStandardMaterial(),items.length)
  if(geometry===finish.pane)windows=mesh
  items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
  layers.push(register(mesh))
 }
 scene.updateMatrixWorld(true)
 // Only the independent cameras move after construction.
 scene.matrixWorldAutoUpdate=false
 scene.traverse(object=>{
  if(object.userData.staticGarage)for(const mesh of object.children){
   if(mesh.isInstancedMesh&&mesh.count>=64&&mesh.instanceColor)layers.push(register(mesh))
  }
 })
 finish.capture(renderer,scene,windows,westShift)
 const draw=makeDraw(renderer,scene,regions,layers)
 return {regions,layers,draw}
}
