import {CylinderGeometry} from 'three'
import {westBay} from './west-bay.js'

// 170957 01:00.5–01:02. Anchor the sill to the inside face of the
// street post. Six tile courses to the broad dispenser jamb.
const outer=westBay.postZ-westBay.pier/2
const inner=outer-6.2*westBay.tile
const jamb=45.41
const dispenser=jamb+.29
export const westSill={outer,inner,jamb,dispenser}

export function buildWestSill(b,wall,slab,stone,metal,red){
 const x=westBay.east,cap=1.055
 wall(x-.28,x+.28,jamb,inner,.36,2.98,stone)
 wall(x-.26,x+.26,inner,outer,.36,cap-.41,stone)
 slab(x-.28,x+.28,inner,outer,cap,0xbdbab0,.05)
 wall(x-.63,x+.28,inner,outer+.56,3,.28,stone)
 wall(x-.31,x+.31,38.47,inner,2.98,.33,stone)
 for(let j=1;j<=5;j++)b(x,.54*j,(inner+jamb)/2,.565,.013,inner-jamb,0x77736c)
 // Two small pots beside the jamb and one pale pot by the outer post.
 const pot=new CylinderGeometry(.52,.38,1,12)
 const leaf=new CylinderGeometry(.38,.54,1,6)
 for(const [u,v,d,h,c,green] of [
  [x-.10,inner+.14,.214,.18,0x34332d,0x83a140],
  [x+.105,inner+.31,.185,.16,0x9c5d42,0x758d35],
  [x,outer-.225,.26,.23,0xddd5ba,0x427139]
 ]){
  b(u,cap+h/2,v,d,h,d,c,pot)
  b(u,cap+h-.008,v,d+.013,.028,d+.013,c,pot)
  for(let j=0;j<12;j++){
   const a=j*2.4,r=d*(.24+.29*(j%3)/2),rise=d*(.59+.5*(j%4)/3)
   b(u+r*Math.cos(a),cap+h+.5*rise,v+r*Math.sin(a),d*.4,rise,d*.4,j%3?green:0x577b35,leaf)
  }
 }
 // Stainless dispenser, recessed basin, separate control panel and floor squeegee.
 const foot=.401,face=x-.664
 b(x-.47,foot+.78,dispenser,.38,1.56,.47,0x897971)
 b(face,foot+1.14,dispenser,.026,.74,.379,0x302b2b)
 for(const sign of [-1,1]){
  b(face-.009,foot+.78,dispenser+sign*.221,.044,1.56,.025,metal)
  b(face-.023,foot+1.13,dispenser+sign*.079,.045,.065,.031,metal)
  b(face-.024,foot+1.44,dispenser+sign*.044,.023,.02,.054,0xe43433)
 }
 for(const [i,c] of [0xd52621,0xce7b31,0x315aa6].entries())
  b(face-.021,foot+1.24,dispenser+(i-1)*.065,.02,.036,.051,c)
 b(face-.044,foot+.794,dispenser,.134,.079,.33,metal)
 b(face-.10,foot+.052,dispenser+.47,.085,.04,.48,0x393531)
 b(face-.10,foot+.62,dispenser+.47,.027,1.14,.026,red)
}
