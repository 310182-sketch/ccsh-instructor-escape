// Run after all architectural cuts, never during construction. The builders
// modify matrices in place and use their own arrays for navigation.
export function removeExactCopies(batches,materials){
 let removed=0
 for(const [geometry,items] of batches){
  if(items.length<2||materials.get(geometry)?.transparent)continue
  const buckets=new Map()
  let write=0
  for(const item of items){
   const [matrix,color]=item,e=matrix.elements
   // Hash collisions only increase comparisons. Never round for equality.
   const key=e[12]*319+e[13]*47+e[14]+e[0]*17+e[5]*11+e[10]*7
   let candidates=buckets.get(key)
   if(!candidates)buckets.set(key,candidates=[])
   if(candidates.some(([other,tint])=>other.equals(matrix)&&tint.equals(color))){
    removed++
    continue
   }
   candidates.push(item)
   items[write++]=item
  }
  items.length=write
 }
 return removed
}
