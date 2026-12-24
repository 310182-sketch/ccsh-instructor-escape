import {eastFree} from './east-route.js'
import {galleryServices,westGalleryEnd,roomEdge,fieldEdge} from '../buildings/north/study-gallery.js'
import {cornerFree,cornerStart,cornerEnd,cornerZ,cornerX,cornerRoomX,renaiCorner} from '../buildings/renai/renai-corner.js'
// The three levels share the same bend and guard. The straight bays
// towards Xinyi are estimates, matching the existing yellow return.
import {northLevels} from './north-levels.js'
export {northLevels}
export const northLimit=cornerEnd
export const galleryEnd=26.54
const north=roomEdge,south=fieldEdge,east=cornerRoomX
const second=northLevels[1]
const returnX=44.04,outer=-27.68
const third=northLevels[2]
export const northCuts=[
 [westGalleryEnd,east,third-.22,third+3.11,north,-25.39],
 [cornerStart,east,third-.22,third+3.11,cornerZ,cornerEnd],
 [11.74,14.11,third-.22,third+3.11,north,outer],
 [39.81,45.29,third,third+2.65,-27.95,outer],
 [27.8,33.7,third-.22,third+2.79,-30.30,north]
]
{
 const y=second
 northCuts.push([galleryEnd,east,y-.22,y+3.18,north,cornerZ],
  [cornerStart,east,y-.22,y+3.18,cornerZ,cornerEnd])
}
export function joinSurfaces(rect){
 const walk=(x,z)=>eastFree(x,z)?third:undefined
 rect(2,westGalleryEnd,east,north,cornerEnd,walk)
 rect(2,12.19,13.61,-29.76,-28.7,third)
 rect(2,28.36,33.14,-29.78,north,walk)
 {
  const y=second
  rect(1,galleryEnd-.42,returnX-.4,north+.59,south-.51,y)
  rect(1,cornerStart-.41,east,north+.59,cornerEnd,(x,z)=>{
   const bend=cornerFree(x,z)
   if(bend!==null)return bend?y:undefined
   if(x>east-.4)return
   if(z<=cornerZ-.32||x>=cornerX+.32)return y
  })
 }
}
export function northLink(box){
 const wall=0xddd9cd,trim=0xb1b6bb
 {
  const y=second,left=galleryEnd
  function span(a,b,n,s,h,t,c){
   box((a+b)/2,y+h,(n+s)/2,b-a,t,s-n,c)
  }
  renaiCorner((x,h,z,...args)=>box(x,y+h,z,...args),left,wall)
  // Continue the second-floor tiled piers and transoms from the classroom side.
  const pitch=(returnX-left)/4
  for(let j=0;j<4;j++){
   const x=left+(j+.5)*pitch-.22,w=pitch-.44
   box(x,y+.517,north+.165,w,1.034,.238,wall)
   box(x,y+1.83,north+.115,w,1.64,.055,0x445463)
   box(x,y+2.73,north+.115,w,.2,.17,wall)
   for(let i=1;i<=12;i++)box(x,y+i*.078,north+.289,w,.006,.012,0x777567)
   for(let i=1;i<=16;i++)box(x-w/2+i*w/17,y+.51,north+.291,.006,1.02,.012,0x777567)
   for(const h of [1.025,2.24,2.635])box(x,y+h,north+.181,w,.044,.076,trim)
   for(let i=-2;i<=2;i++)box(x+i*(w-.04)/4,y+1.83,north+.178,.047,1.64,.07,trim)
   box(x,y+1.023,north+.224,w,.052,.234,trim)
   box(x,y+2.75,-27.95,1.28,.09,.17,0xfffae2)
   const u=left+(j+1)*pitch-.22
   box(u,y+1.4,-29.09,.44,2.8,.563,wall)
   box(u,y+.062,-29.09,.46,.124,.575,0x4b4a45)
   box(u,y+2.63,-27.955,.41,.34,2.89,wall)
   for(let i=-2;i<=2;i++)box(u+i*.074,y+1.4,-28.802,.005,2.8,.008,0x777567)
   for(let i=1;i<13;i++)box(u,y+i*.22,-29.09,.45,.006,.575,0x777567)
  }
  box(left+.02,y+2.98,-27.955,.12,.39,2.89,wall)
  galleryServices(box,y,left,returnX,-28.52,2.4,2.8,true)
  span(east-.1,east,-24.3,cornerEnd,1.4,2.8,wall)
 }
}
