import {removeExactCopies} from "../core/geometry-audit.js"

export function buildFinalize({crown,apronBeds,batches,finish,walls}){
 for(const u of [16,29])for(let i=-2;i<=2;i++)crown(u+i*.46,1.53,-24.8,.47)
 for(const {x,z,h,d} of apronBeds){
  for(let j=-1;j<=1;j++)crown(x,h+.302,z+j*d*.245,.51)
 }
 removeExactCopies(batches,finish.mats)
 finish.bakeContacts(walls)
}
