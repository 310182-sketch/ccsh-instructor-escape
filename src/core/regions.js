import {Box3,Matrix4,Vector3} from 'three'

// The roof map supplies labels, never clipping planes. Shared stairs, trees,
// tall columns and other cross-boundary objects keep their complete bounds.
export function campusRegions(roofs,X,Z){
 const sites=roofs.map(([name,l,t,r,b])=>({name,left:X(l),right:X(r),top:Z(t),bottom:Z(b)}))
 const regions=new Map()
 const matrix=new Matrix4(),box=new Box3(),point=new Vector3()
 function register(mesh){
  const {geometry,count}=mesh
  if(!geometry.boundingBox)geometry.computeBoundingBox()
  const local=new Map(),bounds=new Float64Array(count*6)
  for(let i=0;i<count;i++){
   mesh.getMatrixAt(i,matrix)
   matrix.premultiply(mesh.matrixWorld)
   const e=matrix.elements
   box.copy(geometry.boundingBox)
   // Axis-aligned instances with nonnegative scales preserve corner order.
   // Transform two corners instead of expanding all eight.
   if(e[0]>=0&&e[5]>=0&&e[10]>=0&&!e[1]&&!e[2]&&!e[4]&&!e[6]&&!e[8]&&!e[9]){
    box.min.applyMatrix4(matrix)
    box.max.applyMatrix4(matrix)
   }else box.applyMatrix4(matrix)
   box.expandByScalar(.002)
   box.min.toArray(bounds,i*6)
   box.max.toArray(bounds,i*6+3)
   box.getCenter(point)
   const {x,y,z}=point
   const site=sites.find(s=>s.left<=x&&x<=s.right&&s.top<=z&&z<=s.bottom)
   const name=site?.name??'戶外及連接區'
   // Vertical bands are for rendering only, independent of stair elevations.
   const band=Math.floor(y/3.7)
   const key=[name,band,Math.floor(x/12),Math.floor(z/12)].join('/')
   let cell=local.get(key)
   if(!cell){
    let region=regions.get(key)
    if(!region){
     region={name,band,box:new Box3(),count:0}
     regions.set(key,region)
    }
    cell={region,indices:[]}
    local.set(key,cell)
   }
   cell.region.box.union(box)
   cell.region.count++
   cell.indices.push(i)
  }
  return {mesh,bounds,cells:[...local.values()]}
 }
 return {regions,register}
}
