import * as T from 'three'
import {rampAxis,northRamp} from '../routes/dec18-route.js'

export function buildGalleries({scale,X,Z,box,metal,stone,block,light,elevation,cream}){
 // Visible secondary roofs, no assumption of occupied rooms underneath.
 const covers=[
  [618,128,642,153,3.2],
  [361,86,388,95,10.9], [539,88,561,99,10.9],
  [603,199,616,268,3.32], [557,298,597,315,15.85]
 ]
 for(const [a,c,f,g,h] of covers){
  const w=(f-a)*scale,d=(g-c)*scale,u=X((a+f)/2),v=Z((c+g)/2)
  box(u,h,v,w,.23,d,h>10?0xd8d5c9:0xb8baa8)
  for(const side of [-1,1]){
   box(u,h-.16,v+side*d/2,w,.19,.13,metal)
   if(h>10)continue
   const count=Math.ceil(Math.max(w,d)/5)
   for(let i=0;i<=count;i++){
    const x=u+(w>d?i/count-.5:side*.43)*w,z=v+(w>d?side*.43:i/count-.5)*d
    box(x,h/2,z,.22,h,.22,stone);block(x,z,.22,.22)
   }
  }
 }
 // West inclined gallery in the 00:16 shot. Exterior only.
 function slopingRun(x0,x1,y0,y1,z,h,d,color){
  const [matrix]=box(0,0,0,Math.hypot(x1-x0,y1-y0),h,d,color)
  matrix.makeRotationZ(Math.atan2(y1-y0,x1-x0)).scale(new T.Vector3(Math.hypot(x1-x0,y1-y0),h,d)).setPosition((x0+x1)/2,(y0+y1)/2,z)
 }
 // Structural support only. The wearing surface and both guards are
 // built after the facade cuts, using the same ramp dimensions.
 const {start:rampStart,end:rampEnd}=northRamp
 const rampBottom=northRamp.low-.11,rampTop=northRamp.high-.11
 const [rampSlab]=box((rampStart+rampEnd)/2,(rampBottom+rampTop-northRamp.board)/2,
  rampAxis((rampStart+rampEnd)/2),rampEnd-rampStart,.22-northRamp.board,1.82,light)
 rampSlab.elements[1]=rampTop-rampBottom
 rampSlab.elements[2]=rampAxis(rampEnd)-rampAxis(rampStart)
 for(let j=0;j<=4;j++){
  const u=rampStart+(rampEnd-rampStart)*j/4,v=rampBottom+(rampTop-rampBottom)*j/4
  box(u,v/2,rampAxis(u)+.57,.255,v,.26,light);block(u,rampAxis(u)+.57,.255,.26)
  box(u,v-.18,rampAxis(u),.31,.18,1.91,stone)
 }
 // Clearance under the slope decreases toward Siwei. Include the
 // cross-beams and existing step height before allowing a ground walk.
 function lowGallery(u,v){
  if(u<rampStart-.2||u>rampEnd+.2||Math.abs(v-rampAxis(u))>1.12)return false
  const t=(u-rampStart)/(rampEnd-rampStart)
  const underside=rampBottom+(rampTop-rampBottom)*t-(Math.abs(t*4-Math.round(t*4))<.06?.27:.11)
  return underside-elevation(u,v)<1.93
 }
 // Return gallery at the north-east corner. Deck levels estimated from adjacent floors.
 function gallery(x,z,w,d,levels){
  for(let i=1;i<=levels;i++){
   const y=3.7*i-.15
   box(x,y,z,w,.3,d,light)
   if(i===levels)continue
   for(let sign of [-1,1]){
    box(x,y+.57,z+sign*d/2,w,.85,.15,cream)
    box(x,y+1.15,z+sign*d/2,w,.055,.065,metal)
   }
  }
  for(let a of [-1,1])for(let c of [-1,1]){
   const u=x+a*(w/2-.16),v=z+c*(d/2-.16)
   box(u,levels*1.85,v,.31,levels*3.7,.31,light);block(u,v,.31,.31)
  }
 }

 gallery(X(580),Z(297.5),37*scale,7*scale,4)
 // Central connection on the accessibility plan. End roofs do not establish through access.
 gallery(X(465),Z(92),5.9,1.53,4)
 box(X(465),14.96,Z(92),6.35,.31,2.38,stone)
 return {lowGallery,covers,slopingRun,rampStart,rampEnd}
}
