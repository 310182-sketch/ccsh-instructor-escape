// East bridge landing. Local y is measured from the finished floor.
// The fourth-floor turn is visible in 164050 00:16–23. The third-floor
// cabinet is visible in 163307 02:41–43, but the far limit is an estimate.
const cornerX=13.34
// Screen ends at the perforated bay. Passage behind the fins is provisional.
export const office={start:16.8,end:26.5,screenBack:39.352,wall:42.36}
const condensers=[20.15,24.8,32.35,34.52]
export function thirdOffice(box,north,south,height,right,stone){
 const {start,screenBack:end,wall}=office,span=end-start,x=(start+end)/2
 const body=(l,r,a,b,y,h)=>box((l+r)/2,y+h/2,(a+b)/2,r-l,h,b-a,stone)
 body(start,right,north,south,0,7.4)
 body(start,right,north,south,11.1,height-11.1)
 body(end,right,north,south,7.4,3.7)
 body(start,end,north,wall,7.4,3.7)
 box(x,9.36,wall+.06,span,1.55,.14,0x586262)
 box(x,9.84,wall+.15,span,.057,.08,0xd8d2c2)
 for(let i=0;i<=22;i++)box(start+i*span/22,9.36,wall+.16,.064,1.58,.09,0xd8d2c2)
}

// 3F: 162344 00:20 exterior fit from the street rail, not a measured clear run.
const endAt=(k,start)=>k===2?start+5.1:44.25
export const hasReturn=k=>k===2||k===3
export function onReturn(k,x,z,start){
 // Facing Jiankang Rd, turn LEFT (east) along the office windows.
 if(k===2&&x>14.3&&x<office.screenBack-.32&&z>office.wall+.43&&z<endAt(k,start)-.38){
  // The hall mesh index ends at x=18, before these condensers.
  return z<endAt(k,start)-.9||!condensers.some(u=>Math.abs(x-u)<.72)
 }
 return hasReturn(k)&&x>cornerX+.32&&x<15.25&&z>=start-.39&&z<endAt(k,start)-.38
}
export function streetReturn(b,k,left,start,end){
 const stone=0xada69a,rail=0x9082ad,red=0xa13533
 if(k===1){
  // 123342 00:14–16: open above the rail, solid behind the doorway.
  b((left+end)/2,.29,start+.06,end-left,.58,.21,stone)
  for(let n=0;n<4;n++)b((left+end)/2,.63+n*.171,start+.06,end-left,.035,.045,rail)
  for(let n=0;n<=4;n++)b(left+.04+n*(end-left-.08)/4,.86,start+.06,.05,.64,.05,rail)
  return
 }
 const run=cornerX-left
 b(left+run/2,.27,start,run,.54,.18,stone)
 for(const h of [.59,.78,.97,1.16])b(left+run/2,h,start,run,.042,.055,rail)
 for(let i=0;i<=2;i++)b(left+run*i/2,.85,start,.052,.66,.052,rail)
 // Continuous walking floor turns past the inner parapet. Its outside
 // edge remains separate from the lower non-walkable cover.
 const cornerEnd=endAt(k,start),outer=k===2?0xd5d1d2:rail
 const depth=cornerEnd-start,mid=(start+cornerEnd)/2
 b((cornerX+16.8)/2,-.12,mid,16.8-cornerX,.24,depth,0x585b61)
 b(cornerX,.27,mid,.16,.54,depth,stone)
 b(15.03,.27,cornerEnd,3.4,.54,.18,stone)
 for(let i=0;i<=7;i++)b(cornerX,.87,start+depth*i/7,.047,.67,.05,outer)
 for(let i=0;i<=4;i++)b(cornerX+.84*i,.87,cornerEnd,.05,.67,.05,outer)
 for(const h of (k===2?[.68,.93,1.17]:[.59,.82,1.17])){
  b(cornerX,h,mid,.05,.045,depth,outer)
  b(15.03,h,cornerEnd,3.4,.045,.05,outer)
 }
 if(k===2){
  for(const dz of [.12,1.02,1.14])b(cornerX,.86,cornerEnd-dz,.056,.66,.05,outer)
  b(cornerX+.12,.86,cornerEnd,.05,.66,.054,outer)
  // Jan 2025 east panorama: one rail outside the condensers, also
  // visible through the fins. No evidence for a door at the first fin.
  const span=office.screenBack-office.start,x=office.start+span/2
  b(x,.008,(office.wall+cornerEnd)/2,span,.016,cornerEnd-office.wall,0x585b61)
  b(x,.12,cornerEnd,span+.15,.24,.18,stone)
  for(const h of [.4,.69,.98,1.17])b(x,h,cornerEnd,span+.15,.042,.05,outer)
  for(let i=0;i<=22;i++)b(office.start+i*span/22,.69,cornerEnd,.05,.99,.05,outer)
  for(const u of condensers){
   const z=cornerEnd-.44
   for(const dx of [-.38,.38])b(u+dx,.09,z,.1,.15,.61,0x595953)
   b(u,.61,z,1.1,.89,.51,0xece8d9)
   b(u-.1,.6,z+.265,.74,.69,.04,0x575d61)
   for(let j=0;j<12;j++)b(u-.1,.29+j*.056,z+.29,.75,.024,.028,0xc2c4be)
   b(u+.42,.89,z+.26,.13,.07,.02,0x4e7294)
   for(const dx of [-.56,.56]){
    b(u+dx,.61,z,.022,.55,.39,0x777b78)
    for(let j=0;j<9;j++)b(u+dx,.37+j*.06,z,.028,.022,.39,0xd5d3cb)
   }
   b(u+.45,.31,z-.275,.08,.3,.06,0xdedbc9)
  }
  b(15.03,-.045,cornerEnd,3.44,.09,.27,0xc5bda9)
 }
 b(end,1.65,40.49,.25,3.3,1.52,stone)
 b(end-.23,1.03,39.41,.25,1.71,.92,0xe1dac4)
 b(end-.37,1.06,39.41,.025,.02,.87,0x695f54)
 for(const z of [39.12,39.7])b(end-.39,1.67,z,.06,.145,.15,red)
 if(k===3){
  b(12.36,-.33,start+1.28,1.91,.14,2.56,0x716e6a)
  for(let i=0;i<5;i++)b(12.36,-.25,start+.16+i*.54,1.89,.023,.03,0xc4c2bf)
  b(12.36,-.19,start+2.54,1.91,.3,.15,stone)
  b(13.81,.41,40.68,.56,.05,1.84,0x5d5a59)
  for(const z of [39.87,41.48])b(13.81,.2,z,.05,.4,.07,0x5d5a59)
  for(const z of [40.22,41.12]){
   b(13.81,.58,z,.47,.31,.78,0x99513a)
   b(13.81,.75,z,.4,.035,.7,0x534238)
  }
 }else{
  b(13.78,.42,39.58,.43,.84,.66,0xb7b9b6)
  b(13.78,.86,39.58,.44,.055,.69,0x777b7d)
 }
}
