// Shared by flat landings, stair treads and continuous ramps. Overlaps keep
// construction order, including the small tolerances at flight boundaries.
export function surfaceGrid(epsilon){
 const floors=new Map(),cell=value=>Math.floor(value/4)
 function add(k,left,right,north,south,height){
  let grid=floors.get(k)
  if(!grid)floors.set(k,grid=new Map())
  const l=left-epsilon,r=right+epsilon,n=north-epsilon,s=south+epsilon
  const area={l,r,n,s,height}
  if(![l,r,n,s].every(Number.isFinite))throw Error('Non-finite floor boundary')
  for(let i=cell(l);i<=cell(r);i++){
   if(!grid.has(i))grid.set(i,new Map())
   const column=grid.get(i)
   for(let j=cell(n);j<=cell(s);j++){
    if(!column.has(j))column.set(j,[])
    column.get(j).push(area)
   }
  }
 }
 function at(k,x,z){
  const list=floors.get(k)?.get(cell(x))?.get(cell(z))
  if(!list)return
  for(const p of list)if(x>=p.l&&x<=p.r&&z>=p.n&&z<=p.s)
   return typeof p.height==='function'?p.height(x,z):p.height
 }
 return {add,at}
}
