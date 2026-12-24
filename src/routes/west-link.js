import {approach,approachY} from './west-profile.js'
import {westBay} from '../environment/west-bay.js'
import {TorusGeometry} from 'three'
// 162848 01:11.65 looks directly past the east edge of Yanxiang at
// the bend. The offset is a fit to the tree/Siwei sightline, not a survey.
// 170957 01:28–33. The padded column lines up with the line after the numbers.
export const westStart={edge:-47.46,line:-46.16,postZ:21.43,treeX:-44.85,treeZ:20.72}
export const linkX=(approach.left+approach.right)/2,half=(approach.right-approach.left)/2
export const approachCut=[approach.left,approach.right,-1.11,.005,approach.toe,approach.crest]
export const linkCut=[linkX-half,linkX+half,.004,3.19,30,50.77]
export const recessCut=[linkX-half-1.57,linkX-half+.04,.004,3.19,41.26,46.31]
// 100416 00:35–40. One shared apron across the passage, level beside the pier.
export const returnCap=1.59
export const apronTop=50.05,apronFoot=51.84
export const sideGrade=z=>.07+.346*Math.min(1,Math.max(0,(apronFoot-z)/(apronFoot-apronTop)))
export function linkHeight(x,z){
 const inBay=z>=41.26&&z<=46.31&&x>=linkX-half-1.57&&x<linkX-half
 if((!inBay&&Math.abs(x-linkX)>half)||z<approach.toe||z>50.77)return null
 if(z>46.78)return z<49.4?.39+.026*(z-46.78)/2.62:sideGrade(z)
 if(z<approach.crest)return approachY(z)
 return .36+.03*Math.min(1,Math.max(0,(z-39.67)/5.13))
}
export function linkFree(x,z){
 if(z>=41.26&&z<=46.31&&x>=linkX-half-1.57&&x<linkX-half+.48)
  return z>43.65&&z<45.1&&x>linkX-half-1.19
 if(z<30||z>50.77||Math.abs(x-linkX)>half+.14)return null
 return Math.abs(x-linkX)<half-.48
}
// Only replace the ground-level screen. The upper white passage stays.
export const arcadeCut=[-49.29,-47.08,-1.08,2.69,11.15,30.02]
export function westLink(b,grade){
 const stone=0x9c9990,trim=0xbdbab0,metal=0xb1b6bb
 // 01:11.65, left of the tree. Shutters sit behind the padded pier.
 const z0=11.2,bay=3.92
 for(let j=0;j<2;j++){
  const z=z0+bay*j,mid=z+bay/2
  const base=grade(-48.32,z)
  b(-48.32,(base+2.79)/2,z,.31,2.79-base,.34,stone)
  b(-48.82,2.67,z,1.49,.32,.37,trim)
  b(-49.2,1.03,mid,.15,3.31,bay-.15,0x79796d)
  for(let k=0;k<25;k++)b(-49.11,-.4+k*.117,mid,.046,.039,bay-.24,0xabaa95)
  b(-48.9,-.46,mid,.81,.63,bay-.16,trim)
  b(-48.78,2.63,mid,1.12,.19,bay,trim)
 }
 b(-48.13,2.8,21,.22,.22,19.6,0x645a51)
 // Each change of slope gets one continuous deck, including the B1 overlap.
 const breaks=[approach.toe,approach.crest,44.8,46.78,49.4]
 for(let i=1;i<breaks.length;i++){
  const n=breaks[i-1],s=breaks[i],yn=linkHeight(linkX,n),ys=linkHeight(linkX,s)
  const [deck]=b(linkX,(yn+ys-approach.skin)/2,(n+s)/2,2*half,approach.skin,s-n,0xa9a8a3)
  deck.elements[9]=ys-yn
 }
 for(const sign of [-1,1]){
  const x=linkX+sign*(half-.082)
  if(sign>0){
   // 100416 00:36.7 and 170957 01:13. Two high windows between the
   // glass door and the AC recess. Keep the sill above the handrail.
   const start=30.7,end=44.55
   b(x,1.10,(start+end)/2,.164,4.34,end-start,stone)
   b(x,(returnCap-.05)/2,(end+49.93)/2,.164,returnCap-.05,49.93-end,stone)
   b(x,returnCap-.025,(end+49.93)/2,.22,.05,49.93-end,trim)
   for(let i=1;i<=4;i++)b(x-.082,i*.64,(start+end)/2,.016,.014,end-start,0x766f68)
  }
  else{
   // Continue the passage wall on the outer face of the planter.
   b(-49.09,1.10,37.035,.18,4.34,12.67,stone)
   b(-48.75,-.49,34.9,.5,1.12,9.12,stone)
   b(-48.79,1.05,32.31,.45,4.22,3.94,stone)
   b(-48.78,3.31,43.78,.44,.24,5.04,trim)
   b(-48.78,.15,41.26,.44,.38,10,trim)
   // Close the gap to the shared planter at the outer post.
   const [edge]=b(-48.78,.403-.095,48.09,.44,.19,2.62,trim)
   edge.elements[9]=.026
   b(-48.78,.295,46.52,.44,.19,.52,trim)
  }
  for(const z of (sign>0?[31,35.98,40.96,46.03]:[31,35.98,40.96]))b(sign<0?-49.195:x,z===31?1.21:1.74,z,.39,z===31?4.54:3.48,.55,stone)
 }
 for(const z of [31,35.98,40.96,46.03]){
  b(linkX,3.11,z,4.92,.4,.55,stone)
  if(z<45)for(const side of [-1,1])b(linkX+side*.94,3.15,z+2.48,1.27,.076,.21,0xfff7de)
 }
 // 170957 01:14–26: high awning windows and a glazed door beside the rail.
 const east=linkX+half-.18
 for(const z of [38.05,42.25]){
  b(east,2.52,z,.085,.75,1.06,trim)
  b(east-.05,2.52,z,.052,.61,.9,0x34464a)
  b(east-.086,2.56,z,.045,.038,.9,metal)
 }
 // Paired stiles and short pulls. The doors remain closed.
 for(const side of [-1,1]){
  const z=35+side*.42,base=linkHeight(linkX,35)
  b(east,1.31+base,z,.078,2.62,.82,0x445463)
  for(const dz of [-.4,.4])b(east-.056,1.31+base,z+dz,.078,2.69,.058,metal)
  b(east-.102,1.12+base,35+side*.113,.058,.34,.024,metal)
  for(const y of [1.07,1.37])b(east-.068,y+base-.1,35+side*.113,.092,.025,.024,metal)
  for(const y of [.25,1.03,2.21,2.7])b(east-.056,y+base-.1,z,.058,.058,.86,metal)
 }
 b(linkX,3.31,38.6,4.92,.24,15.4,0xbab6af)
 // 162848 01:12.78. Carry the outer beam across from the red terrace.
 // The AC recess remains open between its outer pier and the inner wall.
 const leftEdge=westBay.east+westBay.pier/2,rightEdge=linkX+half+.1
 const mid=(leftEdge+rightEdge)/2,width=rightEdge-leftEdge
 const beam=westBay.beamZ,tray=beam-.135
 b(mid,3.55,(46.3+beam)/2,width,.3,beam-46.3,stone)
 b(mid,3.30,beam,width,.8,.84,0x827f77)
 b(mid,3.10,beam+.425,width,.024,.016,0x514f49)
 b(rightEdge-.2,1.65,westBay.postZ,.4,3.3,.52,stone)
 for(const dx of [-.92,.92])b(mid+dx,3.35,47.6,1.27,.09,.21,0xfff7de)
 for(const z of [tray-.275,tray+.275]){
  b(mid,2.69,z,width-.48,.065,.05,0x565655)
  for(const dx of [-2.29,0,2.29])b(mid+dx,2.81,z,.043,.24,.04,stone)
 }
 for(let j=-10;j<=10;j++)b(mid+j*.235,2.74,tray,.035,.056,.64,0x757371)
 for(let j=0;j<4;j++)b(mid,2.81,tray-.175+j*.11,4.76,.072,.074,0x454349)
 // 170957 01:26–34. Keep the jambs, sill and screen on one bay grid.
 const tile=0xd8d2c2
 for(const z of [19.04,21.42,24,27.96,29.82]){
  b(-48.53,.92,z,.72,3.68,.34,tile)
  b(-48.56,2.43,z,1.42,.43,.39,trim)
 }
 b(-48.61,2.14,24.43,.84,.87,10.78,tile)
 b(-49.15,.37,24.43,.16,2.94,10.78,0x242928)
 // Recessed sliding leaves, central dark opening and two transom lights.
 for(const side of [-1,1]){
  const z=25.98+side*1.25
  b(-48.58,.22,z,.07,2.24,1.05,0x344c50)
  for(const edge of [-.52,.52])b(-48.53,.22,z+edge,.055,2.26,.052,metal)
  for(const y of [.04,.12])b(-48.53,y,z,.025,.048,1.01,0x7eaa9d)
  b(-48.58,1.54,25.98+side*.9,.08,.34,1.75,0x354448)
 }
 for(const y of [-.89,1.35,1.72])b(-48.52,y,25.98,.09,.065,3.64,metal)
 b(-48.04,-.927,25.98,.94,.065,3.62,stone)
 b(-48.56,.43,28.9,.61,2.86,1.56,tile)
 for(const z of [20.23,22.71]){
  b(-48.81,-.39,z,.46,1.09,2.25,tile)
  b(-48.98,1,z,.08,1.63,2.24,0x414444)
  for(let i=-7;i<=7;i++)b(-48.87,.98,z+i*.139,.043,1.6,.03,metal)
  for(const y of [.23,1.13,1.68])b(-48.86,y,z,.06,.053,2.22,metal)
  for(let i=-2;i<=2;i++){
   b(-48.56,-.32,z+i*.409,.055,.78,.386,trim)
   b(-48.52,-.16,z+i*.409,.033,.08,.15,metal)
  }
 }
 b(-48.2,-.8,20.23,1.46,.42,2.03,tile)
 for(let i=0;i<8;i++)b(-48.09+.035*Math.sin(i),-.54+i*.09,20.23+.052*Math.cos(i),1.01,.086,1.8,i%2?0x238465:0x306858)
 const {line,postZ}=westStart
 // 01:30. The near pad is behind the low wall, west of the lane numbers.
 const near=westStart.edge, floor=-1.04
 for(const [x,z,y] of [[line,postZ,-1.055],[near,29.69,floor]]){
  b(x,(3.08+y)/2,z,.37,3.08-y,.37,tile)
  b(x,y+.89,z,.51,1.78,.51,0x218762)
  for(const dx of [-.23,.23])b(x+dx,y+.89,z+.256,.019,1.74,.015,0x409a76)
  b((x-48.51)/2,2.73,z,x+48.91,.34,.42,stone)
 }
 b(line,2.87,(postZ+19.04)/2,.4,.36,postZ-19.04,stone)
 const cheekWidth=near+48.65
 b(near-cheekWidth/2+.21,floor+.55,30,cheekWidth,1.1,.22,stone)
 b(near-cheekWidth/2+.21,floor+1.13,30,cheekWidth,.06,.24,trim)
 // Projecting sill, rolled mats and mesh below the two barred bays.
 for(const z of [17.99,15.87]){
  b(-48.35,-.8,z,1.48,.42,2.05,tile)
  for(let j=0;j<6;j++)b(-48.13+.03*Math.sin(j),-.54+j*.088,z,1.01,.084,1.73,j%2?0x258d76:0x286858)
 }
 for(const z of [21.71,23.72]){
  b(-48.18,-.4,z,.06,1.16,.06,metal)
  b(-48.18,.13,z,.068,.25,.068,0xd3b753)
 }
 b(-48.18,.055,22.715,.055,.05,2.06,metal)
 for(const z of [24.74,27.22])for(const y of [.29,.365])b(-48.52,y,z,.018,.033,1.04,0x5cac98)
 b(-47.83,-.97,22.72,.59,.04,2.12,0x434340)
 for(let i=0;i<35;i++)b(-47.83,-.944,21.7+i*.06,.59,.021,.025,metal)
 // Fire cabinet and riser on the left, horizontal joints on both walls.
 const left=linkX-half
 b(left+.25,1.32,34.92,.114,3.64,.114,0x95362b)
 b(left+.28,.77,34.27,.25,1.41,.87,0xd6d2c4)
 for(const z of [34.05,34.43])b(left+.42,1.30,z,.04,.12,.13,0xab2e24)
 for(let i=1;i<=4;i++)b(linkX-half+.164,i*.64,35.98,.016,.014,10.56,0x766f68)
 // 170957 01:37.5–01:41. Return up the cheek, stop at both jambs.
 // Split at the grade changes so there are no free ends across the doors.
 const railX=linkX+half-.4, steel=0xa6aba8
 const top=z=>linkHeight(linkX,z)+.87
 const strip=(x,n,s,y1,y2,w,h,c)=>{
  const [m]=b(x,(y1+y2)/2,(n+s)/2,w,h,s-n,c)
  m.elements[9]=y2-y1
 }
 // The cheek closes the space between the louvres and the first full pier.
 const cheek=railX+.23
 const returnWidth=cheek+.11-start
 b(start+returnWidth/2,-.44,south+.13,returnWidth,1.19,.26,stone)
 b(start+returnWidth/2,.18,south+.13,returnWidth,.05,.26,trim)
 b(cheek,-.43,30.98,.22,1.27,1.28,stone)
 strip(cheek,30.34,31.46,top(30.34)-.50,top(31.46)-.50,.22,1.58,stone)
 strip(cheek,30.34,31.46,top(30.34)+.32,top(31.46)+.32,.24,.06,trim)
 strip(cheek,31.46,34.02,top(31.46)-.49,top(34.02)-.49,.22,1.56,stone)
 strip(cheek,31.46,34.02,top(31.46)+.32,top(34.02)+.32,.24,.06,trim)
 for(const [n,s] of [[30.34,31.46],[31.46,34.02],[36,39.67],[39.67,44.8],[44.8,46.78],[46.78,49.4],[49.4,49.8]]){
  strip(railX,n,s,top(n),top(s),.043,.043,steel)
  const count=Math.ceil((s-n)/.82)
  for(let i=0;i<count;i++){
   const z=n+(i+.5)*(s-n)/count
   b(railX,top(z)-.049,z,.021,.098,.023,steel)
   b(railX+.102,top(z)-.096,z,.225,.023,.028,steel)
  }
 }
 for(const z of [30.34,34.02,36]){
  b(railX,top(z)-.115,z,.043,.23,.043,steel)
  b(railX+.116,top(z)-.23,z,.274,.043,.043,steel)
 }
 for(const z of [39.66]){
  b(left+.206,2.18,z,.072,.74,1.59,0x637480)
  for(const y of [1.79,2.57])b(left+.273,y,z,.143,.058,1.7,trim)
 }
 for(const z of [37.8,35.8]){
  b(linkX-half+.21,1.31,z,.06,2.93,1.52,0x615d55)
  b(linkX-half+.26,2.14,z,.045,.71,1.32,0x637480)
 }
 b(linkX-half+.32,.29,36.92,.22,.65,.22,0xb43726)
 b(linkX-half+.32,.66,36.92,.13,.1,.11,0x4f5253)
}

// 170957 01:36. The return at the far end isn't filmed. Keep the rail
// closed there until the next landing is verified.
const start=-44.4,end=-29.4,north=28.64,south=approach.toe
export const trackRampY=x=>approach.low+(x-start)/(end-start)*1.12
export function trackRampMove(x,z,u,v){
 if(u>=start-.19&&u< -43.64&&v>=south&&v<31.46)return false
 const inside=(a,b)=>a>=start&&a<end&&b>=north&&b<=south
 if(!inside(x,z)&&!inside(u,v))return null
 if(u<start)return v>north+.25&&v<south-.25
 if(u>end-.24||v<north+.25||v>south-.25)return false
 return inside(x,z)||x<start
}
export function trackRampHeight(x,z){
 if(x>=start&&x<=end&&z>=north&&z<=south)return trackRampY(x)
 // The landing meets the start of the ramp with a 2 cm rise.
 if(x>=approach.left&&x<start&&z>=north&&z<south)
  return -1.055+(approach.low+1.055)*(z-north)/(south-north)
}
export function trackRamp(b){
 const rail=0xb1b6bb
 const sloped=(z,w,h,t,color)=>{
  const [m]=b((start+end)/2,trackRampY((start+end)/2)+h,z,end-start,t,w,color)
  m.elements[1]=1.12
 }
 sloped(29.49,1.7,-.09,.18,0x9c9990)
 const bend=new TorusGeometry(.14,.024,8,20,Math.PI).rotateZ(Math.PI/2)
 for(const z of [north+.05,south-.05]){
  b(start,trackRampY(start)+.82,z,1,1,1,rail,bend)
  for(const h of [.68,.96])sloped(z,.046,h,.048,rail)
  for(let i=0;i<=14;i++){
   const x=start+i*(end-start)/14
   b(x,trackRampY(x)+.48,z,.044,.96,.044,rail)
  }
 }
 for(const h of [.68,.96])b(end,h+.085,29.49,.05,.05,1.65,rail)
 // Recessed panels below the tiled platform, visible at the ramp mouth.
 b(-36.9,-.56,30.44,15,1.31,.18,0x9c9990)
 for(let i=0;i<12;i++){
  const x=start+.63+i*1.25
  b(x,-.52,30.33,1.22,1.17,.04,0x777363)
  for(let j=0;j<15;j++)b(x,-1.04+j*.073,30.302,1.16,.052,.019,0xb1b6bb)
  b(x-.61,-.52,30.31,.044,1.17,.046,0x464449)
 }
 for(let i=0;i<9;i++)b(start+.6+i*1.65,trackRampY(start+.6+i*1.65)+.002,29.49,.012,.006,1.58,0x696355)
 b((approach.right+end)/2,-.04,30.96,end-approach.right,.18,1.24,0xd4cbb9)
 sloped(28.69,.08,-.64,1.25,0x85837d)
}
