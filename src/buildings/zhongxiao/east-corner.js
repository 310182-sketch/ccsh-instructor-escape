// 162344 00:15–21. Gate-facing end of the east wing.
import {hasReturn,office} from './east-return.js'
export function eastCorner(box,block){
 const stone=0xb7afa0,cap=0xccc5b6,rail=0xd4d4ce,shade=0x676660
 const pier=12.7,edge=41.94
 box(pier,9.59,edge,1.13,19.18,1.28,stone)
 block(pier,edge,1.13,1.28)
 box(pier-.58,9.59,edge+.46,.044,19.18,.105,0x8b877e)
 for(let i=1;i<=30;i++)box(pier-.57,i*.62,edge,.015,.012,1.27,0x968f85)
 // Continuous east jamb and underside of the stepped return. Keep
 // the 3F walking strip clear on the north side of the white rail.
 box(16.93,9.24,45.13,.44,18.48,2.07,stone)
 block(16.93,45.13,.44,2.07)
 for(const k of [2,3,4,5]){
  const y=3.7*k
  box(16.71,y-.37,45.17,.44,.74,2.09,stone)
  box(17.19,y-.38,46.18,1.35,.76,.35,stone)
  box(14.98,y-.25,42.09,3.58,.14,4.29,cap)
  box(14.98,y-.12,44.27,3.77,.25,.34,stone)
  box(13.39,y-.13,42.32,.59,.26,4.19,stone)
  box(12.83,y-.38,42.15,1.34,.76,.8,stone)
 }
 // Beam returns from the bridge and west-facing gable.
 for(let k=1;k<=5;k++){
  const y=k*3.7
  box(14.1,y-.37,39.55,5.4,.64,.96,stone)
  box(pier,y-.4,40.7,.72,.72,3.08,stone)
  box(12.23,y-.4,40.07,2.14,.72,.39,stone)
  box(16.38,y-.25,35.62,.86,.49,7.64,stone)
  if(k===1){
   box(14.77,y-.27,41.1,3.81,.54,2.94,stone)
   box(14.77,y-.37,42.4,3.81,.74,.36,stone)
   box(14.77,y+.21,42.47,3.8,.42,.18,stone)
   for(const h of [.54,.79,1.04])box(14.77,y+h,42.47,3.8,.045,.055,rail)
   for(let j=0;j<=5;j++)box(12.92+j*.73,y+.73,42.47,.055,.65,.055,rail)
   continue
  }
  if(!hasReturn(k))box(14.96,y-.12,41.96,3.71,.24,4.86,cap)
  box(13.39,y-.39,42.3,.58,.7,4.18,stone)
  box(14.98,y-.39,44.18,3.76,.7,.51,stone)
  box(15.07,y-.39,41.1,3.41,.69,.32,stone)
  if(k===5)continue
  if(k===4){
   box(16.04,y+1.69,41.01,1.48,3.38,.22,stone)
   box(13.39,y+.49,42.3,.24,.98,4.18,stone)
   box(14.98,y+.49,44.26,3.76,.98,.24,stone)
   continue
  }

 }
 box(13.36,18.54,42.51,.36,.26,3.7,stone)
 box(14.98,18.54,44.22,3.45,.26,.28,stone)
 // Recessed lower corner, 4 columns of square vents above the louvred door.
 box(16.56,3.6,41.53,.42,7.2,3.95,stone)
 box(16.56,1.72,44.02,.42,3.44,1.22,stone)
 box(16.56,5.45,44.56,.42,3.9,.18,stone)
 box(16.56,3.75,44,.42,.62,1.15,stone)
 box(16.68,5.61,43.97,.18,3.08,1.09,0x272726)
 for(let j=0;j<=4;j++)box(16.56,5.61,43.47+j*.25,.1,3.12,.114,stone)
 for(let j=0;j<=12;j++)box(16.56,4.06+j*.26,43.97,.1,.117,1.1,stone)
 box(16.33,1.59,43.91,.09,3.07,1.05,0x504f4f)
 box(16.24,1.31,43.91,.12,2.48,1,0xc5beb1)
 for(let j=0;j<12;j++)box(16.16,1.32+j*.098,43.91,.062,.043,.95,0x858276)
 for(const z of [43.47,44.36])box(16.15,.73,z,.055,1.03,.04,shade)
 box(16.09,2.88,43.35,.28,.26,.36,cap)
 box(15.94,2.88,43.35,.04,.16,.21,shade)
 box(16.15,1.41,41.98,.15,.88,1.64,0x806649)
 box(16.04,1.41,41.98,.085,.76,1.53,0xe2d3af)
 box(15.9,.15,43.14,.96,.3,2.72,shade)
 block(15.9,43.14,.96,2.72)
 box(16.19,2.91,43.26,.086,1.27,.055,shade)
 box(16.19,3.48,42.86,.086,.06,.84,shade)
 // Folding tables below the open bridge landing.
 for(const z of [35.8,37.37,38.94]){
  box(15.31,.74,z,.73,.064,1.46,cap)
  for(const dx of [-.27,.27])for(const dz of [-.58,.58])
   box(15.31+dx,.37,z+dz,.041,.74,.04,shade)
  block(15.31,z,.73,1.46)
 }
 for(let k=2;k<5;k++){
  const y=3.7*k
  if(k===2){
   const from=39.765
   box(16.68,y+1.76,(from+office.wall)/2,.24,3.52,office.wall-from,stone)
   box(16.53,y+2.17,41.32,.08,1.07,1.78,0x586262)
   for(let j=0;j<4;j++)box(16.46,y+2.17,40.43+j*.59,.054,1.11,.052,cap)
   continue
  }
  box(16.68,y+1.76,42.04,.24,3.52,4.55,stone)
  if(k===4)continue
  box(16.53,y+2.17,41.87,.08,1.07,2.03,0x586262)
  for(let j=0;j<4;j++)box(16.46,y+2.17,40.86+j*.67,.054,1.11,.052,cap)
 }
}
