// 100912 frames 120–319, 164050 00:59–01:07. Observed bay order,
// estimated spacing. Positive z goes south, the court is to the west.
import {CylinderGeometry} from 'three'
import {cornerEnd} from './renai-corner.js'
import {renaiPier,renaiWall,renaiFloor,galleryTube} from '../../materials/finishes.js'
const pipe=new CylinderGeometry(.5,.5,1,12),run=pipe.clone().rotateX(Math.PI/2),tap=pipe.clone().rotateZ(Math.PI/2)
// 164050 01:04–06, looking north. Two clear piers precede the cabinet.
// From the other end, 100912 #255–274 passes the table before the extinguisher.
const depth=53.45/15
const pier=i=>-25.45+i*depth
const cabinet=pier(12)+.84
export const southTrough=pier(12)-1.32
const sinks=[-5.6,southTrough]
const tables=[...sinks,27.65]
// #296–304. Only the eye moves. Fade out by the trough, post and landing.
export function galleryLean(k,x,z,yaw,pitch){
 if((k!==2&&k!==3)||x<46.34)return 0
 return .44*Math.max(0,Math.min(1,(46.74-x)/.32,(z-26.06)/.38,(27.9-z)/.45,
  (Math.sin(yaw)-.61)/.23,(-pitch-.36)/.62))
}
export function renaiObstacle(x,z){
 if(x<46||x>48.2)return false
 if(x>47.24&&Math.abs(z+8.65)<.68)return true
 if(x>47.32&&Math.abs(z+14.64)<.65)return true
 if(x>47.36&&Math.abs(z+21.89)<.55)return true
 if(x<46.94&&sinks.some(s=>Math.abs(z-s)<1.39))return true
 if(x>47.32&&tables.some(s=>Math.abs(z-s)<1.41))return true
 if(x>47.25&&z>pier(12)-.51&&z<cabinet+.74)return true
 if(x>47.39&&Math.abs(z-25.37)<.91)return true
 if(x>47.39&&[13,14].some(i=>Math.abs(z-pier(i))<.56))return true
 if(x>47.35&&Math.abs(z-14.2)<.62)return true
 return false
}
export function renaiGallery(box,y){
 const tile=0xe3dfd2,grout=0x77766f,metal=0xb1b6bb,black=0x383637,stone=0x9c9990
 const b=(x,h,z,w,t,d,c,g)=>box(x,y+h,z,w,t,d,c,g)
 // Keep the line of the windows recessed behind the piers.
 const bays=15
 for(let i=0;i<bays;i++){
  const p=pier(i)
  const start=i===14?26.005:p+(i===0?1.14:.19),end=p+depth-.19,z=(start+end)/2,w=end-start
  if(i===13){
   // Recess visible between tiled returns. No inferred interior route.
   b(48.26,1.37,z,.115,2.74,w,renaiWall)
   b(48.21,-.058,z,.08,.116,w,renaiFloor)
   b(48.19,.06,z,.035,.12,w,black)
   b(48.18,.735,start+.41,.044,.043,.67,metal,run)
   for(const offset of [.09,.73])b(48.105,.735,start+offset,.159,.045,.046,metal,tap)
   b(47.61,2.27,start,.51,.255,.036,0x242738)
   for(let j=0;j<3;j++){
    b(47.477+j*.13,2.29,start+.022,.035,.035,.013,tile)
    b(47.477+j*.13,2.216,start+.022,.049,.081,.013,tile)
   }
  }else{
   b(48.18,.46,z,.18,.92,w,renaiWall)
   b(48.18,2.53,z,.18,.42,w,renaiWall)
   b(48.03,.06,z,.22,.12,w,black)
   b(48.09,1.62,z,.065,1.39,w,0x526160)
   b(47.965,.936,z,.31,.07,w,tile)
   for(let j=0;j<=4;j++)b(48.02,1.65,z+(j-2)*w/4,.092,1.4,.043,metal)
   for(const h of [1,2.03,2.31])b(48.01,h,z,.091,.046,w,metal)
   for(let j=0;j<Math.floor(w/.32);j++)b(47.966,.973,start+.32*j,.31,.006,.009,grout)
  }
  if(i===0)continue
  b(47.95,1.37,p,.45,2.74,.39,renaiPier)
  b(47.95,.062,p,.47,.124,.41,black)
  b(47.08,2.64,p,2.19,.28,.32,tile)
  b(47.11,2.74,z,.19,.065,1.12,0xfffbed)
  if(i===13||i===14){
   b(47.71,1.37,p,.13,2.74,.39,renaiPier)
   b(47.699,.062,p,.144,.124,.41,black)
  }
  if(i===1){
   // #159–164. The cylinder is on the face looking back to the turn.
   b(47.91,.378,p-.29,.16,.51,.16,0xb23532,pipe)
   b(47.91,.65,p-.29,.073,.064,.073,black,pipe)
   b(47.91,.701,p-.29,.15,.028,.04,black)
   b(47.91,.36,p-.37,.097,.138,.008,0xe6ded0)
   b(47.811,.489,p-.297,.022,.307,.022,black,pipe)
   b(47.854,.642,p-.297,.102,.023,.024,black,tap)
   b(47.91,1.48,p-.204,.156,.41,.018,0xb13230)
   for(let j=0;j<4;j++)b(47.91,1.36+j*.08,p-.216,.069,.024,.007,0xe8c3af)
  }
  if(i===12){
   b(47.61,.34,p,.17,.55,.17,0xaf3431,pipe)
   b(47.61,.63,p,.087,.072,.087,black,pipe)
   b(47.61,.687,p,.052,.04,.176,black)
   b(47.706,1.47,p,.028,.42,.15,0xb13230)
  }
 }
 // 164050 00:59.6–01:04. The last table continues past the landing.
 // A tiled pier divides the two window groups behind it.
 b(47.93,1.37,28.88,.41,2.74,.36,renaiPier)
 b(47.93,.059,28.88,.43,.118,.38,black)
 b(47.71,1.56,28.88,.022,.235,.174,0xddd8c3)
 b(48.13,.46,29,.16,.92,1.98,renaiWall)
 b(48.115,.061,29,.21,.122,1.98,black)
 b(48.12,2.53,29,.17,.42,1.98,renaiWall)
 b(48.08,1.62,29,.06,1.4,1.98,0x586262)
 b(47.97,.933,29,.27,.058,1.98,tile)
 for(const z of [27.84,28.49,29.16,29.84])b(48,1.64,z,.087,1.4,.046,metal)
 for(const h of [.99,2.02,2.31])b(48,h,28.89,.09,.049,2.2,metal)
 for(const x of [47.3,47.61])b(x,2.485,27.4,.038,.078,5.04,grout)
 for(let i=0;i<24;i++)b(47.455,2.444,25+i*.21,.35,.025,.026,metal)
 for(const z of [25.4,27.88,29.54])b(47.455,2.61,z,.022,.34,.022,black)
 // #181–195. Red riser, hose cabinet, then dispenser before the tables.
 b(47.745,.99,-14.67,.29,1.28,.56,0x9d3033)
 b(47.59,1.38,-14.67,.026,.052,.37,tile)
 b(47.626,1.36,-14.28,.075,2.72,.075,0xa84651)
 b(47.79,.81,-8.65,.51,1.62,.76,metal)
 b(47.524,1.03,-8.65,.038,.49,.53,0x323c42)
 b(47.467,.768,-8.65,.19,.046,.55,metal)
 for(let j=0;j<6;j++)b(47.79,.18+.037*j,-9.039,.23,.015,.016,grout)
 // Court edge. The two troughs interrupt the upper rails.
 for(const [a,c] of [[cornerEnd,sinks[0]-1.06],[sinks[0]+1.06,sinks[1]-1.06],[sinks[1]+1.06,28.1]]){
  const z=(a+c)/2,d=c-a
  b(46.05,.36,z,.16,.72,d,renaiWall)
  b(46.05,.74,z,.19,.04,d,tile)
  for(const h of [.945,1.16])b(46.05,h,z,.053,.05,d,metal,galleryTube)
  const n=Math.ceil(d/1.28)
  for(let j=0;j<=n;j++){
   b(46.05,.95,a+j*d/n,.045,.46,.045,metal,pipe)
   if(j<n)b(46.05,1.054,a+(j+.5)*d/n,.034,.211,.034,metal,pipe)
  }
 }
 for(const z of sinks){
  if(z===sinks[1]){
   // #273. Red containers under the open trough, exposed supply line.
   for(const dz of [-.57,.55]){
    b(46.39,.205,z+dz,.425,.41,.425,0x9c3027,pipe)
    b(46.39,.41,z+dz,.454,.038,.454,0xc44a38,pipe)
    b(46.39,.431,z+dz,.397,.009,.397,0x582724,pipe)
    b(46.24,.34,z+dz,.054,.68,.054,grout,pipe)
   }
   b(46.12,1.306,z,.038,.038,2.1,metal,run)
  }
  b(46.1,.625,z,.14,1.25,2.12,stone)
  b(46.37,.58,z,.56,.13,2.12,stone)
  b(46.37,.64,z,.4,.02,1.89,0x575753)
  b(46.62,.72,z,.1,.29,2.12,stone)
  for(const side of [-1,1]){
   b(46.36,.64,z+side, .63,1.28,.12,stone)
   const p=z+side*.54
   b(46.19,1.19,p,.037,.23,.037,0x465a6c,pipe)
   b(46.22,1.085,p,.08,.105,.105,metal,tap)
   b(46.39,.66,p,.079,.012,.079,black,pipe)
   b(46.13,1.3,p,.15,.034,.034,metal)
   b(46.29,1.09,p,.22,.048,.046,metal,tap)
   b(46.4,1.055,p,.045,.089,.045,metal,pipe)
   b(46.24,1.16,p,.028,.029,.136,0x597077)
   b(46.24,1.126,p,.028,.078,.028,metal)
  }
  if(z===sinks[0])b(46.182,1.11,z,.024,.16,.39,0x638e99)
 }
 for(const z of tables){
  if(z===sinks[0]){
   for(const d of [-.54,.54]){
    b(47.8,.77,z+d,.49,.049,1.046,0xaba9a0)
    b(47.8,.37,z+d,.066,.74,.06,black)
    b(47.8,.037,z+d,.47,.074,.052,black)
   }
  }else if(z===27.65){
   b(47.8,.77,z,.49,.049,1.94,0xaba9a0)
   for(const dz of [-.88,.88])b(47.8,.56,z+dz,.4,.033,.034,black)
   b(47.99,.24,z,.033,.033,1.76,black)
  }else b(47.8,.77,z,.49,.049,2.04,0xaba9a0)
  b(47.8,.706,z,.4,.076,1.97,black)
  if(z!==sinks[0])for(const s of [-1,1])for(const x of [47.61,47.99])b(x,.35,z+s*.88,.039,.7,.039,black)
 }
 // #253–269. Slatted seat with floor runners, cross-braced table,
 // extinguisher at the next pier and an upright metal cabinet beyond.
 for(let i=0;i<6;i++)b(47.625+.063*i,.46,14.2,.056,.034,.47,0xaf885d)
 for(const h of [.761,.839])b(47.99,h,14.2,.036,.069,.47,0xaf885d)
 for(const z of [14.02,14.38]){
  b(47.8,.024,z,.447,.039,.032,black)
  b(47.937,.423,z,.032,.793,.032,black)
  b(47.8,.427,z,.417,.034,.032,black)
 }
 for(const dz of [-.88,.88])b(47.8,.21,southTrough+dz,.39,.033,.033,black)
 b(47.99,.47,southTrough,.032,.032,1.76,black)
 b(47.79,.84,cabinet,.49,1.68,.78,0x9ca9ac)
 b(47.536,.96,cabinet,.026,.51,.56,0x364347)
 b(47.79,.086,cabinet,.51,.172,.8,black)
 b(47.79,1.37,cabinet+.396,.34,.34,.012,0xdddcd2)
 for(let i=0;i<6;i++)b(47.79,.204+i*.036,cabinet+.398,.22,.017,.016,grout)
 // Door jamb beside the last table, before the first projecting pier.
 b(48.12,1.37,25.31,.132,2.74,1.39,renaiWall)
 b(47.91,2.51,25.31,.316,.46,1.39,renaiWall)
 for(const z of [24.69,25.935])b(47.91,1.14,z,.338,2.28,.14,renaiPier)
 b(47.82,1.143,25.31,.045,2.28,1.115,0x504439)
 b(47.79,1.56,25.37,.025,.89,.67,0x637480)
 b(47.76,1.035,25.72,.058,.04,.172,metal)
 b(47.809,2.29,25.37,.062,.082,1.1,black)
 // #122 and #164. The racks hang outside the parapet, facing the court.
 for(const z of [-19.42,-16.82]){
  for(const h of [.36,.53,.69])b(45.695,h,z,.024,.024,1.16,metal,run)
  for(const x of [45.81,45.93])b(x,.36,z,.024,.024,1.16,metal,run)
  for(const u of [z-.58,z,z+.58]){
   for(const h of [.36,.69])b(45.84,h,u,.31,.023,.023,metal,tap)
   b(45.695,.525,u,.023,.33,.023,metal,pipe)
  }
 }
 // High ventilation screen is on the field side. Leave the eye-level slot open.
 b(46.1,2.67,(cornerEnd+28.1)/2,.25,.2,28.1-cornerEnd,tile)
 for(let z=-20.44;z<28;z+=3.56){
  const trough=sinks.find(s=>Math.abs(s-z)<1.15)
  const post=trough===undefined?z:trough+Math.sign(z-trough)*1.18
  b(46.12,1.36,post,.112,2.72,.13,tile)
 }
 b(46.12,1.36,28.035,.112,2.72,.13,tile)
 b(46.066,.35,28.13,.187,.7,.13,renaiWall)
 for(const h of [.945,1.16])b(46.095,h,28.07,.072,.072,.126,metal,galleryTube)
 b(46.12,1.77,26.05,.135,.051,4.05,tile)
 for(let i=0;i<10;i++){
  const [m]=b(46.1,1.96+.063*i,(cornerEnd+28.03)/2,.142,.028,28.03-cornerEnd,0xc5c3b5)
  m.elements[1]=.054
 }
 b(46.12,1.901,(cornerEnd-2.88)/2,.145,.052,-2.88-cornerEnd,tile)
 for(let i=-18;i<=28;i++)b(46.18,2.25,-2.88+1.1*i,.041,.671,.041,metal)
}
