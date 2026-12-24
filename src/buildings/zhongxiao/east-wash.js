// 100912 #344–399. Westbound along Zhongxiao East. The order of the
// openings is observed, 5 m bay spacing is an estimate.
import {CylinderGeometry} from 'three'
const piers=[17,22,27,32,37],troughs=[35.44,23.56]
const stone=0x9c9990,metal=0xb1b6bb,paint=0x65578b,black=0x38373a
const pipe=new CylinderGeometry(.5,.5,1,12),spout=pipe.clone().rotateX(Math.PI/2)
export const washCut=[16.8,39,11.101,13.93,31.8,35.08]
// 164050 00:34 and 01:26. Only the visible depth behind the sliding leaf.
export const doorCut=[18.64,20.04,11.119,13.72,35.06,36.32]
export function washFree(x,z){
 if(x<16.8||x>=39)return null
 const sink=troughs.some(p=>Math.abs(x-p)<1.59)||x>18.35&&x<22||x>37.18&&x<38.26||x>24.78&&x<25.68
 const outer=sink?33.09:piers.some(p=>Math.abs(x-p)<.58)?32.82:32.49
 const inner=(x>33.16&&x<35.6||x>24.87&&x<27.86)?33.89:34.26
 return z>outer&&z<inner
}
export function eastWash(box){
 const b=(x,y,z,w,h,d,c,g)=>box(x,11.1+y,z,w,h,d,c,g)
 // 164050 00:32, 01:23. Restore services clipped by the wash cut.
 for(const z of [33.98,34.48])b(27.9,2.58,z,22.2,.094,.04,0x565657)
 for(let j=0;j<82;j++)b(16.91+j*.271,2.536,34.23,.031,.036,.54,0x646465)
 for(const z of [34.08,34.24,34.37])b(27.9,2.593,z,22.2,.055,.063,black)
 b(27.9,2.62,32.46,22.2,.086,.086,0x893531)
 for(let j=0;j<11;j++){
  for(const z of [33.98,34.48,32.46])b(17.6+2*j,2.78,z,.024,.403,.024,metal)
 }
 // One slab per dark field. No stacked joint grid over the band.
 let left=16.8
 for(const x of [...piers,39.2]){
  if(x-.2>left)b((left+x-.2)/2,.017,33.49,x-.2-left,.034,3.14,0x65666a)
  // Joints terminate at the transverse stone bands.
  const width=x-.2-left
  if(width>.2){
   for(let j=1;j<8;j++)b(left+width/2,.035,31.92+j*.3925,width,.002,.009,0x828286)
   const count=Math.round(width/.4)
   for(let j=1;j<count;j++)b(left+j*width/count,.035,33.49,.008,.002,3.14,0x828286)
  }
  if(x<39)b(x,.017,33.49,.4,.034,3.14,stone)
  left=x+.2
 }
 for(const x of piers){
  b(x,1.43,32.19,.54,2.8,.57,stone)
  for(const h of [.53,1.08,1.63,2.18,2.73])b(x,h,32.478,.54,.009,.009,0x625e58)
 }
 function guard(l,r){
  const x=(l+r)/2,w=r-l,n=Math.ceil(w/1.2)
  b(x,.299,32.035,w,.53,.19,stone)
  b(x,.579,32.035,w,.03,.22,0xbdbab0)
  for(const h of [.72,.88,1.04,1.23])b(x,h,32.035,w,h===1.23?.058:.027,.044,paint)
  for(let i=0;i<=n;i++){
   b(l+w*i/n,.91,32.035,.043,.66,.048,paint)
   if(i<n)b(l+w*(i+.5)/n,1.134,32.035,.028,.18,.027,paint)
  }
 }
 guard(17.27,19.16);guard(21.36,21.73);guard(24.85,26.73)
 guard(27.27,31.73);guard(32.27,34.15)
 b(37.345,.65,32.036,.15,1.24,.19,stone)
 // Deep basins interrupted by drain openings and three taps per bay.
 function tap(x,h){
  b(x,h,32.265,.052,.052,.25,metal,spout)
  b(x,h-.04,32.38,.049,.105,.049,metal,pipe)
  b(x,h+.05,32.22,.028,.09,.028,metal,pipe)
  b(x,h+.102,32.22,.132,.026,.03,metal)
 }
 for(const x of troughs){
  b(x,.681,32.075,2.58,1.3,.155,stone)
  b(x,.649,32.442,2.58,.104,.593,stone)
  b(x,.706,32.394,2.39,.008,.458,0x605d59)
  b(x,.775,32.697,2.58,.26,.094,stone)
  const near=x===23.56
  b(x,.065,32.43,2.58,.06,.62,0x3b3835)
  for(const dx of [-1.237,0,1.237]){
   if(dx||!near)b(x+dx,.461,32.43,.106,.86,.62,stone)
   const u=x+dx*.72
   tap(u,1.073)
   b(u,.715,32.435,.081,.009,.081,metal,pipe)
   b(u,.72,32.435,.062,.006,.062,black,pipe)
  }
  for(const dx of [-.18,.18])b(x+dx,1.234,32.162,.327,.154,.018,dx<0?0xc5ccc8:0x6695a6)
 }
 // 164050 00:46.7 and 01:15. Open shelves under the eastern trough.
 for(const x of [34.88,36.01]){
  b(x,.244,32.39,.61,.288,.429,x<35?0x724236:0x384c40)
  b(x,.39,32.39,.638,.026,.46,0x696454)
 }
 b(36.51,1.012,32.415,.226,.216,.21,0x79726b,pipe)
 for(const x of [36.47,36.54])b(x,1.197,32.415,.038,.255,.04,0xc0984b)
 // #388–396. Storage and table only at the second trough.
 for(const x of [33.75,33.9,25.12,25.31]){
  b(x,.643,32.247,.027,1.14,.027,metal,pipe)
  b(x,1.198,32.247,.045,.137,.045,0xb55c36,pipe)
 }
 // Open orange crate at the end of the trough.
 b(25.23,.067,32.41,.55,.06,.53,0xad461d)
 for(const sign of [-1,1]){
  for(const h of [.13,.26,.36]){
   b(25.23,h,32.41+sign*.25,.55,.052,.026,0xc35424)
   b(25.23+sign*.26,h,32.41,.026,.052,.5,0xc35424)
  }
  for(let j=-2;j<=2;j++)b(25.23+j*.123,.226,32.41+sign*.25,.027,.316,.027,0xba5222)
 }
 for(let i=0;i<5;i++)b(25.23+.14*Math.cos(i),.267,32.41+.126*Math.sin(i),.126,.34+i*.024,.107,0xe3ded1,pipe)
 for(const x of [23,24.1])b(x,.25,32.47,.69,.413,.41,x===23?0xadac9d:0x91472c)
 b(22.77,.889,32.41,.313,.36,.313,metal,pipe)
 b(22.77,1.08,32.41,.335,.044,.335,black,pipe)
 b(21.02,.185,32.43,.93,.044,.58,metal)
 b(21.02,.32,32.43,.69,.22,.47,0x364e6b)
 b(21.02,.72,32.43,.93,.055,.58,metal)
 for(const x of [20.6,21.44])for(const z of [32.2,32.66])b(x,.38,z,.034,.69,.034,metal)
 for(let i=0;i<4;i++){
  const x=20.75+i*.18
  b(x,.885,32.47,.13,.29,.129,0xe4e1d3,pipe)
  b(x,1.044,32.47,.061,.054,.061,i%2?0x376d69:0x992c2b,pipe)
 }
 b(20.26,.67,32.075,2.2,1.27,.15,stone)
 b(20.21,.154,32.42,.74,.245,.628,stone)
 b(20.21,.28,32.42,.59,.017,.49,black)
 for(const sign of [-1,1]){
  b(20.21+sign*.33,.373,32.42,.082,.202,.628,stone)
  b(20.21,.373,32.42+sign*.274,.59,.202,.08,stone)
 }
 tap(20.19,.88)
 b(19.5,.266,32.42,.68,.451,.56,0xbbb6a9)
 b(19.5,.497,32.42,.712,.029,.58,0xe4e5df)
 for(const side of [-1,1]){
  b(19.5+side*.33,.718,32.42,.035,.44,.54,0xe4e5df)
  b(19.5,.718,32.42+side*.255,.64,.44,.03,0xe4e5df)
  b(19.5+side*.35,.389,32.42,.024,.05,.21,black)
 }
 for(const side of [-1,1]){
  b(19.5+side*.35,.817,32.42,.026,.034,.21,black)
  for(const dz of [-.093,.093])b(19.5+side*.35,.855,32.42+dz,.026,.084,.026,black)
 }
 b(18.86,.167,32.52,.32,.29,.32,0xdcd4b9,pipe)
 b(18.86,.317,32.52,.334,.023,.334,0xefe6cb,pipe)
 b(18.86,.331,32.52,.28,.009,.28,0x968974,pipe)
 // Classroom side. Low windows and two pale doors, without shoe racks.
 const [l,r]=doorCut
 for(const [a,c] of [[16.8,l],[r,39]])b((a+c)/2,1.43,34.95,c-a,2.8,.24,0xd8d2c2)
 b(19.34,2.725,34.95,1.4,.21,.24,0xd8d2c2)
 b(19.34,.037,35.53,1.4,.032,1.58,0x77736c)
 b(19.34,1.33,36.29,1.4,2.6,.06,0x353637)
 for(const u of [l,r]){
  b(u,1.33,35.56,.048,2.6,1.47,0xc6c3b9)
  b(u,1.33,34.79,.078,2.6,.115,metal)
 }
 b(19.34,2.31,34.79,1.4,.59,.071,0x758283)
 for(const h of [2.02,2.59])b(19.34,h,34.74,1.4,.044,.09,metal)
 b(18.998,1.039,34.77,.69,1.96,.053,0x647775)
 for(const u of [18.68,19.32])b(u,1.039,34.716,.049,1.96,.066,metal)
 for(const h of [.09,.91,1.99])b(19,h,34.716,.68,.058,.066,metal)
 b(19.24,1.06,34.66,.033,.31,.061,black)
 b(19,.591,34.73,.55,.46,.04,0x9ab5be)
 b(19,1.543,34.73,.29,.43,.04,0xe1dfd6)
 b(19.69,.68,35.97,.67,.07,.46,0x787366)
 for(const u of [19.42,19.94])b(u,.36,35.8,.041,.64,.041,black)
 for(const [l,r] of [[17.2,18.55],[20.15,23.58],[25.15,26.86],[27.27,29.6],[32.36,35.64],[37.21,38.99]]){
  const w=r-l,x=(l+r)/2,n=Math.ceil(w/.83)
  b(x,1.805,34.804,w,1.46,.066,0x586262)
  b(x,1.065,34.754,w+.09,.061,.168,0xe6e5df)
  for(let i=0;i<=n;i++)b(l+w*i/n,1.805,34.753,.046,1.49,.053,metal)
  for(const h of [2.17,2.54])b(x,h,34.75,w,.043,.056,metal)
 }
 for(const x of [24.38,36.43]){
  b(x,1.315,34.76,1.28,2.57,.11,metal)
  b(x,1.29,34.691,1.15,2.42,.044,0x97b5c4)
  b(x,1.17,34.65,1.15,.051,.051,metal)
  b(x+.43,1.08,34.6,.144,.031,.092,black)
 }
 b(36.43,1.08,34.642,.325,.095,.014,0xcd99b6)
 b(37.64,1.685,34.731,.62,.738,.014,0xe5e4dd)
 for(let j=0;j<7;j++)b(37.64,1.97-j*.089,34.72,.52,.024,.011,j?0x8c969c:0x447791)
 for(const u of [20.38,21.13])b(u,1.78,34.761,.112,1.28,.018,0xb54546)
 for(const x of [34.36,25.93]){
  b(x,.17,34.45,1.47,.27,.315,0xac5447)
  for(let i=0;i<21;i++)b(x+.66*Math.cos(i*2.4),.355+.059*(i%4),34.45+.085*Math.sin(i*2.4),.165,.205,.146,i%2?0x40653a:0x567d46,pipe)
 }
 for(const x of [30.25,31.21]){
  b(x,1.595,34.802,.79,1.05,.064,0xeae5d3)
  for(let j=0;j<6;j++)b(x,1.91-j*.107,34.766,.52,.022,.009,j?0x989794:0xb45744)
 }
 b(27.53,.361,34.49,.184,.657,.184,0xaf332c,pipe)
 b(27.53,.72,34.49,.186,.054,.055,black)
}
