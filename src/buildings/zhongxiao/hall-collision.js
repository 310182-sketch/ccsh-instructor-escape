// Build the index after the geometry cuts. Only index upright boxes inside
// the upper hall. Stair treads and the switchback use stairStep separately.
export function hallCollision(batches,shapes,floorY){
 const cells=new Map(),westLimit=-48
 const key=(floor,i,j)=>floor*10000+(i+20)*100+j
 for(const shape of shapes){
  for(const [matrix] of batches.get(shape)||[]){
   const m=matrix.elements
   if(m[1]||m[2]||m[4]||m[6]||m[8]||m[9])continue
   const w=Math.abs(m[0])/2+.16,d=Math.abs(m[10])/2+.16,h=Math.abs(m[5])/2
   const a=Math.max(westLimit,m[12]-w),b=Math.min(18,m[12]+w)
   const c=Math.max(28.5,m[14]-d),e=Math.min(48,m[14]+d)
   if(a>b||c>e)continue
   const bounds=[a,b,c,e]
   for(let floor=1;floor<=4;floor++){
    if(floor!==1&&b< -20.6)continue
    const base=floorY(floor)
    if(m[13]+h<=base+.23||m[13]-h>=base+1.8)continue
    for(let i=Math.floor(a);i<=b;i++)for(let j=Math.floor(c);j<=e;j++){
     const id=key(floor,i,j)
     if(!cells.has(id))cells.set(id,[])
     cells.get(id).push(bounds)
    }
   }
  }
 }
 return (floor,x,z)=>{
  if(x<(floor===1?westLimit:-20.6)||x>18||z<28.5||z>48)return false
  const list=cells.get(key(floor,Math.floor(x),Math.floor(z)))
  return !!list&&list.some(([a,b,c,e])=>x>=a&&x<=b&&z>=c&&z<=e)
 }
}
