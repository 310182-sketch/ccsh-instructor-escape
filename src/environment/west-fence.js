import {cornerArc} from './west-bay.js'

// 140232, 140236 and the reverse shot 170957 00:56.
// Two straight openings after the curved return. The second has a high sill.
const start=cornerArc.x,returnEnd=start+cornerArc.extension
// At 00:20 the solid cheek spans about six and a half fin pitches.
// Keep the first seat under the steps visible from outside in 140232.
const opening=returnEnd+2.47
export const fenceBays=[
 {left:returnEnd,right:opening},
 {left:opening,right:opening+4.25,count:11,sill:.421},
 {left:opening+4.25,right:-55.4},
 {left:-55.4,right:-50.35,count:13,sill:.78}
]
export const seats=[returnEnd+.79,opening+4.56,-52.86]
export function westFence(b,stone,metal,grey,white){
 const end=-48.62,len=end-start,mid=(start+end)/2
 b(mid,.246,53.99,len,.35,.252,stone)
 for(const {left,right,count,sill} of fenceBays){
  const width=right-left,x=(left+right)/2
  if(left===returnEnd){
   // The plinth projects further inward than the stepped wall.
   b(x,.461,53.99,width,.08,.36,stone)
   for(const [lo,hi,h] of [[0,.24,1.91],[.24,.49,2.08],[.49,1,2.25]]){
    b(left+width*(lo+hi)/2,(.501+h)/2,54.02,width*(hi-lo),h-.501,.235,stone)
   }
   continue
  }
  if(!count){
   b(x,1.285,54.02,width,1.73,.28,stone)
   continue
  }
  if(sill>.5){
   b(x,.575,54.02,width,.31,.32,stone)
   b(x,sill-.025,54.045,width,.05,.37,white)
  }
  const top=sill>.5?1.86:2.05
  for(let j=1;j<=count;j++)
   b(left+j*width/(count+1),(sill+top)/2,54.02,.155,top-sill,.152,stone)
 }
 // Paired pipes rise into the end of the wall at the first opening.
 const riser=fenceBays[1].left
 b(riser-.07,.29,53.82,.03,.38,.035,metal)
 b(riser-.035,.47,53.82,.10,.03,.035,metal)
 for(const h of [.174,.229])b(mid,h,53.81,len,.03,.033,metal)
 for(let j=0;j*1.47+.55<len;j++)b(start+.55+j*1.47,.20,53.8,.041,.109,.06,grey)
 for(let j=0;j*1.86+.6<len;j++)b(start+.6+j*1.86,.072,52.86,.012,.005,1.98,0x79746c)
}
