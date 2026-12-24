// 123342 00:42, 00:57, 01:16 and 01:20–21. Grating outside the
// shared stair. The bend and grade are fitted between the two thresholds.
const west=37.56,east=39.06,north=24.72,south=26.22,start=32,end=46.04
export const linkNorth=north,linkSouth=south
const run=start-south+end-east
export const linkOpening=[west,east,3.74,6.04,31.6,32.58]
export function outsideLink(low,high){
 const height=(x,z)=>low+(high-low)*(Math.max(0,start-z)-Math.max(0,south-z)+Math.max(0,x-east))/run
 const inside=(x,z)=>x>=west&&x<=end&&z>=north&&z<=start&&(x<=east||z<=south)
 function move(x,z,u,v){
  if(!inside(x,z)&&!inside(u,v)){
   // Allow a shoulder's clearance through either doorway.
   if(u>west+.31&&u<east-.31&&v>start&&v<33.28)return 1
   if(u>end&&u<46.45&&v>north+.31&&v<south-.31)return 1
   return null
  }
  if(u<west+.31||v<north+.31||u>east-.31&&v>south-.31)return false
  return 1
 }
 function build(b,grade,block){
  const white=0xd7d9d8,iron=0x909598
  function segment(x,z,u,v,w,h,t,color){
   const dx=u-x,dz=v-z
   const [m]=b((x+u)/2,(height(x,z)+height(u,v))/2+h,(z+v)/2,dx?Math.abs(dx):w,t,dz?Math.abs(dz):w,color)
   m.elements[dx?1:9]=(height(u,v)-height(x,z))*Math.sign(dx||dz)
  }
  function fence(x,z,u,v){
   const n=Math.ceil(Math.hypot(u-x,v-z)/.118)
   for(const h of [.08,.91,1.1])segment(x,z,u,v,.046,h,.045,white)
   for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,c=z+(v-z)*i/n,w=i%10&&i!==n?.017:.049
    b(a,height(a,c)+.55,c,w,1.1,w,white)
   }
   segment(x,z,u,v,.105,-.145,.25,iron)
   for(const h of [-.036,-.266])segment(x,z,u,v,.15,h,.027,white)
  }
  function deck(x,z,u,v){
   segment(x,z,u,v,1.5,-.074,.13,0x484a49)
   for(let j=-17;j<=17;j++){
    const a=x===u?j*.04:0,c=z===v?j*.04:0
    segment(x+a,z+c,u+a,v+c,.012,-.005,.014,iron)
   }
  }
  deck(38.31,south,38.31,start)
  deck(west,25.47,east,25.47)
  deck(east,25.47,end,25.47)
  for(const x of [west,east])fence(x,south,x,start)
  fence(west,north,west,south)
  fence(west,north,east,north)
  for(const z of [north,south])fence(east,z,end,z)
  // Keep foundations clear of the six lanes. Brace the projecting corner.
  for(const [x,z] of [[west,29.1],[east,29.1],[41.83,north],[41.83,south],[45.48,north],[45.48,south]]){
   const base=grade(x,z),top=height(x,z)-.16
   b(x,(base+top)/2,z,.15,top-base,.15,white)
   b(x,base+.91,z,.26,1.82,.26,0x26785b)
   block(x,z,.26,.26)
   const along=x<=east
   const [m]=b(x-(along?0:1.28),top-.69,z-(along?1.28:0),along?.105:2.56,.14,along?2.56:.105,white)
   m.elements[along?9:1]=-1.26
  }
 }
 return {build,move,y:(x,z)=>inside(x,z)?height(x,z):undefined}
}
