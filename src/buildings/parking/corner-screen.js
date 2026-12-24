import * as T from 'three'
import {cornerArc,pathGrade,streetDrop} from '../../environment/west-bay.js'

// 100416 00:17.85–19.32. Twelve fins wrap from the door to the long
// straight return. Distances follow the centre line of the sill.
const {x,z,r,slot,extension}=cornerArc
const run=z-slot,arc=r*Math.PI/2,length=run+arc+extension
const sill=.421,top=1.86
function station(s,inset=0){
 const a=Math.max(0,Math.min(s-run,arc))/r
 return [x-(r-inset)*Math.cos(a)+Math.max(0,s-run-arc),
  z+(r-inset)*Math.sin(a)+Math.min(0,s-run),a]
}
export function cornerScreen(scene,b,stone,steel){
 function panel(s,inset,w,y,h,d,color){
  const [u,v,a]=station(s,inset)
  const [m]=b(u,y,v,w,h,d,color)
  if(a<Math.PI/2)m.makeRotationY(a-Math.PI/2).scale(new T.Vector3(w,h,d)).setPosition(u,y,v)
 }
 const pitch=length/13
 for(let i=1;i<=12;i++)panel(i*pitch,0,.153,(sill+top)/2,top-sill,.154,stone)
 const segments=20
 for(let i=0;i<segments;i++){
  const s=run+arc*(i+.5)/segments
  panel(s,0,(r+.13)*Math.PI/(2*segments)+.002,.246,.35,.252,stone)
  for(const y of [.174,.229])panel(s,.18,(r-.16)*Math.PI/(2*segments)+.002,y,.03,.033,steel)
 }
 panel(run/2,0,run,.246,.35,.252,stone)
 for(const y of [.174,.229])panel(run/2,.18,run,y,.03,.033,steel)
 // Straight sill and paired conduits beyond the tangent come from westFence.
 const rails=[.78,1.12,1.46]
 for(const y of rails){
  panel(run/2,.09,run,y,.016,.015,steel)
  for(let i=0;i<segments;i++)panel(run+arc*(i+.5)/segments,.09,(r-.08)*Math.PI/(2*segments)+.002,y,.016,.015,steel)
  panel(run+arc+extension/2,.09,extension,y,.016,.015,steel)
 }
 // One diamond-net surface, with holes in the weave rather than a solid sheet.
 const n=32,pixels=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
  const u=i%n,v=Math.floor(i/n)
  pixels.fill(255,4*i,4*i+3)
  pixels[4*i+3]=((u+v)%n<2||(u-v+n)%n<2)?255:0
 }
 const map=new T.DataTexture(pixels,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.needsUpdate=true
 const points=[],uv=[],indices=[]
 const stops=[0,...Array.from({length:segments+1},(_,i)=>run+arc*i/segments),length]
 for(const [i,s] of stops.entries()){
  const [u,v]=station(s,.081)
  for(const h of [sill,1.55]){
   points.push(u-x,h+pathGrade(u)+streetDrop,v-z)
   uv.push(s/.054,h/.054)
  }
  const j=i*2
  if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices)
 const net=new T.Mesh(g,new T.MeshBasicMaterial({map,color:0x393732,side:T.DoubleSide,transparent:true,depthWrite:false}))
 net.name='west-corner-net'
 net.position.set(x,0,z)
 scene.add(net)
}
