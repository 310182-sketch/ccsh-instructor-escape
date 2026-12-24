// 140322 and 100416 00:11–16. The roll-up door is narrower than
// the ramp behind it. Coordinates are jamb faces in world z.
const track=.105
function opening(lo,hi,height){
 return {lo,hi,z:(lo+hi)/2,span:hi-lo,width:hi-lo-2*track,height}
}
export const carDoors=[opening(37.05,40.68,3.04),opening(40.92,44.55,3.04)]
export const bikeDoor=opening(46.38,48.62,3.04)
export const bays=[...carDoors,bikeDoor]
export const jambs=[[36.7,carDoors[0].lo],[carDoors[0].hi,carDoors[1].lo],
 [carDoors[1].hi,bikeDoor.lo],[bikeDoor.hi,49.51]]
export const head=3.69,soffit=5.98
export function portalClear(z){
 return bays.some(d=>Math.abs(z-d.z)<d.width/2-.26)
}
