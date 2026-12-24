// 100416 06:33–07:02. Measure outward from the two ends of the lobby.
// The outer ends are provisional. No walkable floor inside either light well.
export const wells=[{x:14.21,d:1,end:27.4},{x:5.13,d:-1,end:-5.3}]
export const lip=-38.93
export const wellCuts=wells.map(({x,end})=>[Math.min(x,end),Math.max(x,end),.21,19.8,-41.32,-35.92])

export function studyWells(box,levels){
 const stone=0x9c9990,cap=0x9c9990,tile=0xd5cfb8,grille=0x373c40,steel=0x969897,ivory=0xe9e7dc
 for(const {x,d,end} of wells){
  const len=Math.abs(end-x)
  const b=(u,y,z,w,h,t,c)=>box(x+d*u,y,z,w,h,t,c)
  // Recessed drainage floor and the two long faces.
  b(len/2,.25,-37.5,len,.1,2.86,cap)
  const underside=levels[0]-.16
  b(len/2,(underside+.3)/2,lip-.08,len,underside-.3,.16,stone)
  b(len/2,7.99,-36.02,len,15.5,.2,tile)
  b(len-.08,(levels[0]+.3)/2,-37.53,.16,levels[0]-.3,2.84,tile)
  for(let i=1;i<levels.length;i++){
   const soffit=levels[i-1]+3.18
   b(len/2,(levels[i]+soffit)/2,lip-.086,len,levels[i]-soffit,.172,stone)
  }
  b(.08,(levels[0]+.25)/2,-37.53,.16,levels[0]-.25,2.84,stone)
  for(let i=0;i<2;i++){
   b(len*(.27+i*.44),.46,-37.94,.58,.32,.42,steel)
   b(len*(.27+i*.44),.63,-37.94,.61,.035,.45,cap)
  }
  // Continuous brackets below the barred windows, with the fan grilles
  // on the narrow faces visible when looking lengthwise along the well.
  b(len/2,2.55,-36.47,len,.086,.7,steel)
  for(let u=1.18;u<len-.62;u+=1.93){
   b(u,3.035,-36.47,1.07,.84,.49,ivory)
   b(u-.54,3.03,-36.47,.021,.68,.4,grille)
   for(let j=0;j<9;j++)b(u-.558,2.73+j*.075,-36.47,.018,.016,.41,steel)
   b(u,3.02,-36.725,.92,.62,.026,steel)
   for(const offset of [-.39,.39]){
    b(u+offset,2.38,-36.17,.05,.38,.07,steel)
    b(u+offset,2.468,-36.49,.05,.067,.73,steel)
   }
   b(u+.43,2.02,-36.25,.047,1.06,.052,ivory)
  }
  for(const y of levels){
   b(len/2,y+.49,lip-.086,len,.98,.172,stone)
   b(len/2,y+1.036,lip-.086,len,.112,.203,cap)
   b(.086,y+.49,-37.5,.172,.98,2.86,stone)
   b(.086,y+1.036,-37.5,.2,.112,2.86,cap)
   b(.09,y+2.19,-37.11,.24,2.21,1.14,tile)
   b(.09,y+2.19,-38.276,.14,2.21,.037,grille)
   b(.09,y+.98,-37.5,.189,.015,2.86,grille)
   b(len/2,y+.98,lip-.086,len,.015,.189,grille)
   b(.09,y+2.19,-36.46,.24,2.21,.16,tile)
   for(let i=0;i<7;i++)b(.061,y+1.12+i*.317,-37.11,.257,.015,1.14,steel)
   for(let i=0;i<16;i++)b(.09,y+1.13+i*.138,-37.977,.14,.071,.596,grille)
   for(let u=1.17;u<len-.89;u+=2.17){
    b(u,y+1.41,-36.135,1.66,1.72,.028,0xb6c7bf)
    b(u,y+.5,-36.247,1.84,.093,.26,tile)
    for(const offset of [-.86,.86])b(u+offset,y+1.45,-36.206,.093,1.89,.176,tile)
    for(let j=0;j<5;j++)b(u,y+.71+j*.335,-36.303,1.73,.033,.046,grille)
    b(u,y+1.42,-36.2,.051,1.76,.07,steel)
   }
   for(let j=0;j<19;j++)b(len/2,y-.78+j*.196,-36.122,len,.009,.004,0x898276)
   for(let j=0;j<len;j+=.115)b(j,y+1,-36.122,.007,3.53,.004,0x898276)
  }
 }
}
