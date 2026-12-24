// Image axes are east and south. The two strips are approximate apparent
// widths, not matched survey points. Treat the result as a sensitivity model.
export const relief={east:296-283,south:354-338,referenceHeight:18.5}
export function correction(height){
 const f=height/relief.referenceHeight
 return [relief.east*f,relief.south*f]
}
export function groundEstimate({name,boundsPx,floors}){
 const height=name==='信義樓'?15.41:floors*3.7
 const [dx,dy]=correction(height)
 const [l,t,r,b]=boundsPx
 const east=name==='雁翔樓'?283:r
 return {name,height,dx,dy,ground:[l+dx,t+dy,east+dx,b+dy]}
}
// Retain measured gallery stations. Only the western edge has a shared
// court-side reference. Never use the roof displacement for a basement.
export function westEdge(record){
 return groundEstimate(record).ground[0]
}

// Visible panel edges and roof head in the 850 x 700 oblique image.
// Clamp to the current parapet until the southern junction is surveyed.
export function yanxiangRoof(height,bounds){
 const [l,t,r,b]=bounds
 function fit([a,c,f,g],above){
  const [dx,dy]=correction(height+above)
  return [Math.max(l+1,a+dx),Math.max(t+1,c+dy),
          Math.min(r-1,f+dx),Math.min(b-1,g+dy)]
 }
 // Dark green roof and its shadow continue to row 289, beyond the modules.
 const panels=fit([236,175,279,279],1.285)
 const cuts=[175,200,221,241,261,279].map(y=>panels[1]+(y-175)*(panels[3]-panels[1])/104)
 return {panels,cuts,head:fit([236,153,259,169],2.98)}
}

// Four banks separated by three visible roof strips on each row.
export function siweiPanels(height){
 const [dx,dy]=correction(height+.805)
 const banks=[[247,275],[277,296],[298,315],[317,334.5]]
 return [[76,86],[88,102],[106,123]].flatMap(([c,g])=>
  banks.map(([a,f])=>[a+dx,c+dy,f+dx,g+dy,1,1]))
}
