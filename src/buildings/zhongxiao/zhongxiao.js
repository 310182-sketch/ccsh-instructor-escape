import {office} from './east-return.js'
// Roof outlines constrain the overall depth, not the room or gallery widths.
// 163307 00:32–38 / 03:25 and 164050 00:31–50 show opposite gallery runs.
export function wingPlan(buildings,campus){
 function wing(name,walk,setback){
  const {boundsPx:[left,top,right,bottom]}=buildings.find(b=>b.name==='忠孝樓·'+name)
  const z=v=>(v-campus.originPixel[1])*campus.metersPerPixel
  const north=z(top),south=z(bottom)
  const width=(right-left)*campus.metersPerPixel
  return {north,south,bay:width/Math.round(width/4.9),right:(right-campus.originPixel[0])*campus.metersPerPixel,walk,setback,aisle:north+walk/2,body:south-north-walk-setback}
 }
 return {west:wing('西棟',2.95,0),east:wing('東棟',3.15,1.28)}
}

// Transverse beams repeat at the column bays. Trays track the glazing;
// the red service line follows the open side, also on the return journey.
export function galleryCeiling(face,u,span,d,transverse=true){
 const steel=0x66676a
 face(u,3.04,d/2,span,.10,d-.02,0xe4e0d8)
 if(transverse)face(u-span/2+.16,2.89,d/2,.38,.43,d,0xaca79e)
 face(u,2.94,d-.14,span,.58,.38,0xa39c90)
 for(const z of [.48,1.02])face(u,2.58,z,span,.115,.042,steel)
 for(let n=0;n<18;n++)face(u+span*((n+.5)/18-.5),2.53,.75,.034,.038,.58,steel)
 for(const z of [.59,.72,.86])face(u,2.6,z,span,.057,.064,0x444447)
 face(u,2.62,d-.6,span,.091,.091,0x913730)
 for(const dx of [-.27,.27]){
  for(const z of [.49,1.01,d-.6])face(u+span*dx,2.79,z,.024,.47,.024,steel)
  face(u+span*dx,2.56,d-.6,.056,.026,.18,steel)
 }
 face(u,2.96,1.5,1.24,.08,.19,steel)
 for(const z of [1.45,1.55])face(u,2.91,z,1.19,.045,.052,0xfffae8)
}

// Local facade coordinates start at the recessed glazing, facing Jiankang Road.
export function eastFacade(face,width,k,floors,depth){
 const edge=-width/2,screen=edge+office.end-office.start,end=edge+office.screenBack-office.start
 const trim=0xd8d2c2,rail=0x9296ae,steel=0x576468
 // Third-floor office glazing is recessed behind the street-side passage.
 // East end, January 2025 and November 2011. A perforated panel
 // replaces the visible rail here. No opening to a stair has been identified.
 if(k===2){
  const w=width/2-end,mid=end+w/2
  face(0,-.16,depth/2,width,.32,depth,trim)
  face(mid,1.84,.04,w,3.4,.08,0x393b39)
  for(const u of [end,width/2-.11])face(u,1.85,depth/2,.22,3.7,depth,trim)
  for(const y of [.28,3.42])face(mid,y,depth-.16,w,.56,.32,trim)
  for(let j=0;j<=12;j++)face(end+.1+j*(w-.2)/12,1.85,depth-.16,.079,2.62,.22,trim)
  for(let j=0;j<=13;j++)face(mid,.55+j*.2,depth-.16,w,.077,.22,trim)
  // Fins remain outside the handrail, with air between them and the windows.
  for(let i=0;i<=20;i++){
   const u=screen+i*(end-screen)/20
   face(u,1.85,depth+.13,.21,3.7,.8,trim)
   face(u,1.85,depth-.49,.19,3.7,.46,0xb3ac9d)
  }
  return
 }
 const first=edge,run=width
 face(first+run/2,1.96,.06,run,1.55,.14,0x586262)
 face(first+run/2,2.44,.15,run,.057,.08,trim)
 for(let u=first;u<width/2;u+=1.04)face(u,1.96,.16,.064,1.58,.09,trim)
 if(depth<.45)return
 // Repeated projections behind the screen are inferred, with no pedestrian access.
 for(const u of [edge+.24,screen,end,width/2-.24])
  face(u,1.85,depth/2,.44,3.7,depth,trim)
 if(k===0)return
 face(0,-.16,depth/2,width,.32,depth,trim)
 face(0,.1,depth-.09,width,.21,.18,trim)
 if(k===floors-1){
  // Leave the recessed pair of condensers visible above the service ledge.
  face(edge+4.85,.23,depth-.11,9.7,.46,.22,trim)
  for(const h of [.64,.83,1.04])face(edge+4.85,h,depth-.11,9.7,.045,.055,rail)
  for(let j=0;j<9;j++)face(edge+.2+j*1.16,.73,depth-.11,.05,.63,.055,steel)
  face((screen+width/2)/2,.53,depth-.11,width/2-screen,.99,.22,trim)
 }else{
  for(const h of [.4,.7,1.04])face(first+run/2,h,depth-.11,run,.055,.055,rail)
  for(let i=0;i<=24;i++)if(edge+.25+i*(width-.5)/24>=first)face(edge+.25+i*(width-.5)/24,.58,depth-.11,.06,1.05,.06,rail)
  for(let i=0;i<21;i++){
   const u=screen+i*(end-screen)/20
   face(u,1.85,depth+.13,.21,3.7,.8,trim)
  }
 }
 for(const u of [edge+3.35,edge+8.0,end+1.28]){
  for(const dx of [-.34,.34])face(u+dx,.085,.66,.11,.17,.56,steel)
  face(u,.55,.66,1.04,.76,.49,0xf4f1df)
  face(u-.09,.55,.915,.68,.61,.035,steel)
  for(let j=0;j<10;j++)face(u-.09,.28+j*.06,.94,.68,.022,.025,0xcad0cd)
  face(u+.39,.72,.92,.12,.055,.025,0x517895)
 }
}

// 123342 00:26–00:51. Align the threshold bands, basins and rail breaks
// with the same piers as the ceiling beams. Distances are inferred.
export function eastSecondBay(face,u,span,d,j){
 const f=(x,h,z,w,t,l,c)=>face(u-span/2+x,h,z,w,t,l,c)
 const m=span/2,stone=0xaba99e,metal=0xbabdbb,rail=0x625485
 f(m,.014,d*.53,span,.035,d-.15,0x585b61)
 f(.2,.032,d/2,.39,.006,d-.23,0xb9b5ac)
 f(.16,1.85,d-.09,.68,3.7,.69,stone)
 f(m,.285,d,span,.57,.21,stone)
 f(m,.58,d,span,.045,.24,0xd1ccc2)
 const basin=j===1||j===3
 const start=basin?2.36:.47
 for(let i=0;i<3;i++)f((span+start)/2,1.2-i*.215,d,span-start,.045,.055,rail)
 for(let i=0;i<=3;i++)f(start+i*(span-start)/3,.9,d,.05,.64,.055,rail)
 // A recessed door reveal at the end of the frosted glazing.
 const end=j===0?span-1.15:span,mid=end/2
 f(mid,1.47,.19,end,2.88,.2,0xd9d7cb)
 f(mid,1.83,.31,end-.11,1.66,.04,j===0?0xc4d3cd:0x74868a)
 const panes=Math.round(end/.92)
 for(let i=0;i<=panes;i++)f(.055+i*(end-.11)/panes,1.83,.35,.045,1.7,.06,metal)
 for(const h of [.99,2.65])f(mid,h,.35,end,.049,.09,metal)
 if(!j){
  f(end+.575,1.32,.08,1.15,2.58,.016,0x403c38)
  for(const dx of [0,1.11])f(end+dx,1.32,.24,.064,2.6,.33,metal)
  f(end+.56,2.76,.21,1.16,.34,.18,stone)
  for(let i=0;i<3;i++)f(end+.36,.52+i*.34,.105,.6,.045,.04,0x987856)
 }else{
  for(const i of [1,3]){
   f(i,1.8,.39,.56,.76,.02,i===1?0xc7b692:0x7293a6)
   f(i,1.83,.405,.47,.56,.014,0xebe5cf)
  }
 }
 if(basin){
  f(1.42,.92,d,1.9,.68,.14,stone)
  f(1.42,.72,d-.36,1.86,.13,.59,stone)
  f(1.42,.79,d-.36,1.68,.016,.41,0x535957)
  f(1.42,.81,d-.64,1.87,.13,.09,stone)
  for(const a of [.54,2.29])f(a,.45,d-.36,.105,.83,.59,stone)
  for(const a of [.93,1.8]){
   f(a,1.07,d-.2,.04,.05,.29,metal)
   f(a,1.03,d-.34,.04,.11,.045,metal)
  }
  f(1.48,.19,d-.41,.34,.3,.34,0x9d4037)
  f(2.19,.99,d-.36,.14,.25,.14,0xdc8995)
  f(2.19,1.14,d-.36,.087,.056,.08,metal)
 }
 if(!j||j===1){
  const a=j?2.78:1.06
  if(!j){
   f(a,.12,d-.4,.92,.18,.59,stone)
   f(a,.4,d-.12,.92,.74,.1,stone)
   f(a,.22,d-.66,.92,.23,.08,stone)
   for(const dx of [-.42,.42])f(a+dx,.21,d-.39,.09,.32,.6,stone)
   f(a,.57,d-.26,.045,.05,.24,metal)
  }
  for(let i=0;i<3;i++){
   const x=a+(j?0:1.17)+i*.49
   f(x,.22,d-.33,.41,.39,.4,0x8b745a)
   for(let n=0;n<10;n++)f(x+.18*Math.sin(n*4),.49+.14*Math.cos(n),d-.35+.16*Math.cos(n*4),.125,.25,.115,n%2?0x537448:0x719456)
  }
 }
 if(j===1){
  f(4.53,.48,d-.2,.28,.9,.29,0x777c7e)
  f(4.46,.96,d-.21,.45,.12,.36,metal)
  f(4.56,1.07,d-.21,.09,.12,.09,metal)
  f(4.18,.12,d-.25,.39,.15,.36,0xd6d2c5)
  f(4.5,.34,.51,.17,.58,.17,0xaf262b)
  f(4.5,.67,.51,.11,.08,.09,0x333637)
 }
}
