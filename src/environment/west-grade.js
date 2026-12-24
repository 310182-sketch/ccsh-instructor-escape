import {Matrix4,Vector3} from 'three'
import {westBay,terraceParts,streetDrop,pathGrade,turningGrade} from './west-bay.js'
// Survey datum relative to the campus. The level street pad and the B1
// drain are separate anchors. 100416 00:08–15, see west344-fit.py.
const {padStart,walkStart,drain,wall,pathCrest,edge}=westBay
export {streetDrop}
const clamp=t=>Math.min(1,Math.max(0,t))
// Outside the west retaining wall the approach descends gradually along
// Yongfu Rd. Inside, preserve the surveyed southern end of Yanxiang.
const z0=31.46,z1=36.03,streetNorth=-24,wallFace=westBay.portal-.16
// Recess the ground cut into the 140 mm curb. A split right on its
// face exposes the flat ground below the tiles at grazing angles.
const groundCut=westBay.groundCut
const pathBack=50.21
export function westGrade(x,z){
 if(x<wallFace)return -streetDrop*clamp((z-streetNorth)/(z1-streetNorth))
 // 162848 01:16. The path rises past the high planter to the
 // far end of the red terrace. The terrace itself stays horizontal.
 if(x>walkStart&&x<padStart&&z>=49.5&&z<westBay.mirrorBase.path)return turningGrade(x,z)
 if(z>=pathBack)return pathGrade(x)
 const crest=z<45.78?walkStart:padStart
 return -streetDrop*clamp((drain-x)/(drain-crest))*clamp((z-z0)/(z1-z0))
}
export function siteOffset(x,y,z){
 if(x>=(z>edge?pathCrest:z>=pathBack?wall:drain)||z<=(x<wallFace?streetNorth:z0))return 0
 // Keep upper storeys level. On the street the detached shutter assembly
 // follows the pad as a rigid unit. Stretch only the plinths below the slab.
 if(x>=padStart&&z<=49.75){
  if(x>=-59.36&&z<=45.6&&y>=.3)return 0 // fixed stair tower
  return westGrade(x,z)*(1-clamp((y-.45)/2.9))
 }
 return westGrade(x,z)
}
function cuts(lo,hi,breaks){
 return [lo,...breaks.filter(x=>lo<x&&x<hi),hi]
}
// Bake into the instanced transforms once. Split long ground strips at
// grade changes, then shear each strip so adjacent top edges coincide.
export function applyWestGrade(batches,scene){
 for(const items of batches.values()){
  const count=items.length
  for(let i=0;i<count;i++){
   const [m,color]=items[i],e=m.elements
   const x=e[12],y=e[13],z=e[14],w=e[0],h=e[5],d=e[10]
   if(terraceParts.has(m))continue
   if(x-Math.abs(w)/2>=pathCrest||z+Math.abs(d)/2<=(x-Math.abs(w)/2<wallFace?streetNorth:z0)||x>=padStart&&z<=49.75&&y-Math.abs(h)/2>3.35)continue
   if(w<=0||d<=0||e[1]||e[2]||e[4]||e[6]||e[8]||e[9]){
    // Already tapered planter kerb and soil have a local pitch.
    if(w>0&&e[1]&&!e[2]&&!e[4]&&!e[6]&&!e[8]&&!e[9]&&z>50&&z<51.6)
     e[1]+=westGrade(x+w/2,z)-westGrade(x-w/2,z)
    e[13]+=siteOffset(x,y,z)
    continue
   }
   if(x>=-59.36&&z<=45.6&&y-h/2>=.3)continue
   const xs=cuts(x-w/2,x+w/2,[wallFace,walkStart,padStart,drain,wall,pathCrest])
   const split=y+h/2<=0?groundCut:edge
   const zs=cuts(z-d/2,z+d/2,[streetNorth,z0,z1,45.78,pathBack,split])
   for(let a=1;a<xs.length;a++)for(let b=1;b<zs.length;b++){
    const l=xs[a-1],r=xs[a],n=zs[b-1],s=zs[b],u=(l+r)/2,v=(n+s)/2
    // At the retaining face take the limit from the sloping side.
    const rightOffset=r===wall&&v>=pathBack&&v<=edge?pathGrade(r):siteOffset(r,y,v)
    const dy=siteOffset(u,y,v),dx=u<wallFace?0:rightOffset-siteOffset(l,y,v),dz=n>=z1?0:siteOffset(u,y,s)-siteOffset(u,y,n)
    const bottom=siteOffset(u,y-h/2,v),top=siteOffset(u,y+h/2,v)
    const part=new Matrix4().makeScale(r-l,h+top-bottom,s-n).setPosition(u,y+(h>.6?(top+bottom)/2:dy),v)
    part.elements[1]=dx
    part.elements[9]=dz
    if(a===1&&b===1)m.copy(part)
    else items.push([part,color])
   }
  }
 }
 for(const obj of scene.children){
  const {x,y,z}=obj.position
  if(obj.userData.driveSurface){
   // The B2 slab crosses both grade breaks. Bake the top edge at the
   // exact break coordinates, preserving the original stripe spacing.
   const {lo,hi}=obj.userData.driveSurface
   const stations=cuts(lo,hi,[z<45.78?walkStart:padStart,drain])
   const pos=obj.geometry.attributes.position
   const halfWidth=obj.geometry.parameters.width/2
   obj.updateMatrix()
   const local=obj.matrix.clone().invert(),pt=new Vector3()
   for(let i=0;i<pos.count;i++){
    pt.fromBufferAttribute(pos,i)
    const j=Math.round((pt.x/halfWidth+1)*.5*(stations.length-1))
    const u=stations[j]
    pt.x=halfWidth*(2*(u-lo)/(hi-lo)-1)
    pt.applyMatrix4(obj.matrix)
    pt.y+=westGrade(u,z)
    pt.applyMatrix4(local)
    pos.setXYZ(i,pt.x,pt.y,pt.z)
   }
   obj.geometry.computeVertexNormals()
  }else if(x<pathCrest&&z>streetNorth&&!obj.userData.staticGarage)obj.position.y+=siteOffset(x,y,z)
 }
}
