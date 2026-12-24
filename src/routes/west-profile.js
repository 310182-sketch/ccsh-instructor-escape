// 170957 01:21–01:41. Provisional continuous grade from the ramp mouth
// to the high-window bay. Shared by the walk surface and the B1 ceiling.
export const approach={left:-48.56,right:-43.64,toe:30.34,low:-1.035,crest:39.67,high:.36,skin:.068}
export function approachY(z){
 const {toe,low,crest,high}=approach
 return low+(high-low)*(z-toe)/(crest-toe)
}
