import assert from 'node:assert/strict'
import {BoxGeometry,InstancedMesh,Matrix4,Vector3} from 'three'
import {campusRegions} from '../src/core/regions.js'
const index=campusRegions([['西棟',-5,-5,5,5]],x=>x,z=>z)
const mesh=new InstancedMesh(new BoxGeometry(),undefined,3)
mesh.setMatrixAt(0,new Matrix4().makeScale(40,1,1))
mesh.setMatrixAt(1,new Matrix4().makeTranslation(0,4,0))
mesh.setMatrixAt(2,new Matrix4().makeTranslation(24,-3,0))
const layer=index.register(mesh)
assert.equal(index.regions.size,3)
assert.deepEqual(layer.cells.flatMap(c=>c.indices),[0,1,2])
assert.ok(layer.cells[0].region.box.containsPoint(new Vector3(-20,0,0)))
assert.equal(layer.cells[1].region.name,'西棟')
assert.equal(layer.cells[2].region.band,-1)
import {makeDraw} from '../src/core/visibility.js'
import {Color,PerspectiveCamera,Scene,OrthographicCamera} from 'three'
const group=new InstancedMesh(new BoxGeometry(),undefined,100)
for(let i=0;i<100;i++){
 group.setMatrixAt(i,new Matrix4().makeTranslation(i<40?0:100,0,-4))
 group.setColorAt(i,new Color(i))
}
const original=group.instanceMatrix
const registered=index.register(group)
let drawn
const draw=makeDraw({render(scene,camera){camera.updateMatrixWorld();scene.onBeforeRender();drawn=group.count}},new Scene(),index.regions,[registered])
for(const camera of [new PerspectiveCamera(70,1,.1,500),new OrthographicCamera(-2,2,2,-2,.1,500)]){
 draw(camera)
 assert.equal(drawn,40)
 camera.position.x=100
 draw(camera)
 assert.equal(drawn,60)
 assert.equal(group.count,100)
 assert.equal(group.instanceMatrix,original)
}
import {boxDetail} from '../src/core/detail.js'
const lod=boxDetail(group,registered.bounds)
const eye=new PerspectiveCamera()
assert.equal(lod(eye),group.geometry)
eye.position.set(120,40,40)
assert.equal(lod(eye).index.count,18)
assert.equal(lod(new OrthographicCamera()),group.geometry)

// A tiny pan should keep the same GPU attributes. Crossing to the other
// cluster, or changing projection must invalidate them.
const scene=new Scene(),versions=[]
const renderer={render(scene,camera){
 camera.updateMatrixWorld()
 scene.onBeforeRender(this,scene,camera)
 versions.push([group.count,group.instanceMatrix.version])
}}
const cached=makeDraw(renderer,scene,index.regions,[registered])
const cam=new PerspectiveCamera(70,1,.1,500)
cached(cam)
cam.rotation.y=.005
cached(cam)
assert.deepEqual(versions[0],versions[1])
cam.position.x=100
cached(cam)
assert.equal(versions[2][0],60)
assert.ok(versions[2][1]>versions[1][1])
cam.position.x=0
cam.fov=20
cam.updateProjectionMatrix()
cached(cam)
assert.equal(versions[3][0],40)
assert.equal(group.instanceMatrix,original)
