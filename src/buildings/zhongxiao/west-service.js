import {Euler,Vector3} from 'three'
// 121318 frames 57–85, reversed in 140832 frames 127–145.
// Local u increases eastward. The pier separates the two basins.
export function westService(face,p,depth){
 const stone=0x9c9990,dark=0x55534e,metal=0xb1b6bb
 const b=(u,y,v,w,h,d,c=stone)=>face(p+u,y,depth-v,w,h,d,c)
 function tap(u,y,v){
  b(u,y,v+.08,.045,.045,.18,metal)
  b(u,y-.04,v+.16,.045,.11,.04,metal)
  b(u,y+.05,v+.06,.09,.023,.03,metal)
 }
 // 121318 48–68: three open racks continue across the floor band.
 // Work from the glazing face rather than the edge of the railing.
 const cabinet=0xcebfa1
 for(const u of [2.91,4.57,6.23]){
  b(u,.31,depth-.399,1.63,.55,.038,0x827968)
  for(const side of [-1,1])b(u+side*.81,.32,depth-.56,.04,.566,.36,cabinet)
  for(let k=0;k<=3;k++){
   b(u,.063+k*.18,depth-.56,1.65,.031,.36,cabinet)
   b(u,.063+k*.18,depth-.746,1.65,.026,.016,0xeee3cd)
   if(k<3)b(u,.084+k*.18,depth-.55,1.56,.009,.31,0x87785e)
  }
  for(const dx of [-.74,.74])b(u+dx,.051,depth-.54,.06,.073,.28,dark)
 }
 b(1.49,.91,depth-.337,.39,.16,.086,0xede8da)
 b(1.72,.91,depth-.36,.062,.17,.06,dark)
 // 121318 62–76. Continuous deep trough with an open pair of bays.
 b(1.89,1.03,.206,2.7,.93,.134)
 b(1.89,.591,.543,2.65,.076,.55)
 b(1.89,.636,.54,2.48,.018,.515,0x454440)
 b(1.89,.718,.836,2.7,.32,.087)
 b(1.89,.88,.836,2.7,.012,.091,0xbdbab0)
 b(1.89,.426,.278,2.42,.054,.053,metal)
 b(2.51,.351,.44,.065,.4,.065,metal)
 b(1.24,.351,.44,.065,.4,.065,metal)
 b(1.89,.085,.539,2.77,.092,.73)
 b(1.89,.142,.53,2.54,.025,.59,dark)
 b(1.89,.34,.23,2.59,.43,.075,0x48453d)
 for(const u of [.595,1.89,3.185]){
  const divider=u===1.89
  b(u,divider?.345:.498,.54,.11,divider?.46:.76,.66)
 }
 for(const u of [1.06,1.89,2.72])tap(u,1.018,.274)
 for(const [u,w,h,color] of [[1.54,.31,.19,0xd4d9d8],[1.87,.22,.27,0xb9bbae],[2.21,.38,.226,0xa5c5cb],[2.64,.4,.2,0x98bdca]]){
  b(u,1.33,.28,w,h,.015,color)
  for(const dy of [-.037,.031])b(u,1.33+dy,.29,w*.77,.017,.01,0x526e87)
 }
 for(const [u,v,h,color] of [[.6,.41,.22,0x323443],[.6,.565,.17,0xedeee4],[3.18,.46,.236,0xd8be53],[3.18,.61,.196,0xdd5928]]){
  b(u,.878+h/2,v,.084,h,.095,color)
  b(u+.043,.878+h*.47,v,.006,h*.51,.063,0xe5dfcf)
  b(u,.9+h,v,.039,.055,.04,0xdcd8d1)
  b(u,.931+h,v+.016,.039,.018,.088,0x49454a)
 }
 // Separate floor-level mop sink beyond the column.
 // 140832 136–146: recessed low basin on a plinth before the pier.
 b(-.79,.65,.17,1.24,1.3,.15)
 b(-.79,.056,.51,1.3,.112,.79,0xbdbab0)
 b(-.79,.13,.51,1.08,.04,.52,dark)
 b(-.79,.305,.784,1.21,.4,.09)
 for(const u of [-1.35,-.23])b(u,.305,.5,.09,.4,.55)
 tap(-.82,.805,.245)
 for(const [y,h,r] of [[1.63,3.19,.087],[.42,.06,.112],[1.73,.06,.112],[2.92,.06,.112]])
  b(-.232,y,.138,r,h,r,0xe4e1d7)
 for(const y of [.52,1.17,1.82,2.47])b(.16,y,.09,.686,.012,.696,0x726d66)
 b(.16,.095,.09,.699,.128,.704,0x807e79)
}

// 100912 #577–600. First wash bay encountered from the reading room.
// Origin at the pier carrying the broom clips. Positive v faces the windows.
export function readingWash(face,p,depth){
 const stone=0x9c9990,steel=0x969798,white=0xe4e3dc,ink=0x57575b
 const b=(u,y,v,w,h,d,c=stone)=>face(p+u,y,depth-v,w,h,d,c)
 // The handrail ends against the high stone return before the column.
 b(1.095,.665,0,1.55,1.33,.19)
 b(1.095,1.345,0,1.55,.045,.205)
 b(1.09,1.219,.096,1.52,.038,.012,0x746e64)
 b(.567,.94,.18,.43,.068,.09,ink)
 for(let i=0;i<3;i++){
  const x=.422+i*.128
  b(x,.827,.242,.032,1.42-i*.11,.034,[0x82363b,0x794064,ink][i])
  b(x,.103,.25,.118,.147,.15,0x68645e)
  b(x,.94,.25,.075,.067,.06,steel)
 }
 // Low basin and hose reel beside the mop clips.
 b(1.402,.055,.41,1.01,.077,.79,0xbeb8a9)
 b(1.402,.105,.406,.83,.035,.58,ink)
 b(1.402,.29,.727,.88,.4,.075)
 for(const u of [1,1.802])b(u,.29,.41,.078,.4,.578)
 b(1.44,.874,.181,.052,.055,.2,steel)
 b(1.44,.77,.26,.046,.21,.044,steel)
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16
  b(1.44+.153*Math.cos(a),.571+.153*Math.sin(a),.28,.047,.045,.16,0x393e43)
  b(1.44+.097*Math.cos(a),.571+.097*Math.sin(a),.38,.038,.034,.055,0x50748b)
 }
 b(1.44,.572,.279,.086,.087,.29,ink)
 for(const x of [.84,1.05,1.75]){
  const h=x===.84?.025:.49
  b(x,h+.063,.39,.125,.126,.133,0x807262)
  for(let i=0;i<5;i++)b(x+.056*Math.sin(2.4*i),h+.162+.024*i,.39+.053*Math.cos(i*2.4),.067,.094,.042,0x56734a)
 }
 // Deep open-front basin with a central support, supply pipe and two taps.
 b(-.405,.665,0,.17,1.33,.19)
 b(-1.8,.069,.48,2.64,.074,.91)
 b(-1.8,.355,.226,2.56,.53,.092,0x292827)
 b(-1.8,.61,.51,2.62,.095,.78)
 b(-1.8,.66,.52,2.42,.018,.56,0x555755)
 b(-1.8,.759,.868,2.62,.272,.107)
 b(-1.8,.899,.868,2.62,.018,.111,0xbeb9ae)
 for(const u of [-2.37,-1.25]){
  b(u,.248,.596,.31,.28,.31,0x535b5a)
  b(u,.384,.596,.329,.03,.329,0x323837)
 }
 b(-1.8,.331,0,2.62,.662,.19)
 b(-1.8,1.074,.054,2.62,.824,.09)
 b(-1.8,1.046,.163,2.62,.88,.129)
 for(const x of [-3.06,-1.8,-.54]){
  const top=x===-1.8?.57:.89
  b(x,(top+.1)/2,.51,.103,top-.1,.79)
 }
 for(const x of [-2.37,-1.25]){
  b(x,.332,.365,.073,.46,.073,steel)
  b(x,1.054,.325,.042,.043,.23,steel)
  b(x,1.014,.43,.043,.106,.04,steel)
  b(x,1.108,.281,.106,.028,.04,steel)
  b(x+.13,1.322,.235,.31,.201,.012,white)
  b(x+.13,1.354,.244,.23,.033,.009,0x548297)
  b(x+.13,1.277,.244,.17,.021,.009,0xa26d50)
 }
 for(const [x,y,v,c] of [[-2.94,.668,.36,0xbac94e],[-2.74,.668,.39,white],[-.54,.89,.56,white],[-2.71,.108,.71,white],[-2.55,.108,.7,0xceae7c]]){
  b(x,y+.108,v,.09,.211,.099,c)
  b(x,y+.23,v,.048,.046,.049,steel)
  b(x,y+.261,v+.02,.034,.024,.085,0x4a596b)
 }
 // #582–591. White cubbies end immediately before the glazed door.
 for(let i=0;i<4;i++)b(-3.32+i*.75,.41,depth-.586,.036,.76,.425,white)
 for(let i=0;i<=3;i++)b(-2.195,.049+i*.245,depth-.586,2.28,.032,.425,white)
 b(-2.195,.42,depth-.393,2.27,.73,.03,0xb4b7b7)
 b(-2.195,.807,depth-.58,2.3,.027,.45,0xb8b4ab)
 for(let i=0;i<4;i++){
  const x=-4.21+i*.287
  b(x,.17,.32,.222,.308,.235,0x834d39)
  for(let j=0;j<6;j++)b(x+.087*Math.cos(j*2.4),.43+j*.028,.32+.07*Math.sin(j*2.4),.077,.29,.073,j%2?0x54703f:0x788c4b)
 }
}

// 140600 #158–169 and 163307 00:24–32. A narrow notch keeps the
// landing clear of the stair screen. The third rail turns into its jamb.
export const courtNotch={x:-7.96,z:33.46}
export function secondCourt(b,left){
 const {x,z}=courtNotch,north=29.99,wall=-7.34,stone=0x9c9990
 const slab=(l,r,n,s)=>b((l+r)/2,-.095,(n+s)/2,r-l,.19,s-n,0x585b61)
 slab(left,x+.09,29.9,z-.09)
 slab(left,-7.68,z-.09,33.94)
 slab(-7.68,wall,z-.09,34.8)
 function guard(a,c,d,e){
  const dx=d-a,dz=e-c,length=Math.hypot(dx,dz)
  const strip=(y,t,w,color)=>b((a+d)/2,y,(c+e)/2,dx?length:w,t,dz?length:w,color)
  strip(.285,.57,.18,stone)
  strip(.575,.035,.2,0xb8b4aa)
  const paint=0x514565
  for(const y of [.765,.965,1.18])strip(y,y>1?.046:.025,y>1?.055:.028,paint)
  const count=Math.ceil(length/1.6)
  for(let i=0;i<=count;i++){
   for(const offset of i>0&&i<count?[-.056,.056]:[0]){
    const t=i/count+offset/length
    b(a+dx*t,.881,c+dz*t,.033,.59,.033,paint)
   }
  }
 }
 guard(left,north,x,north)
 guard(left,north,left,31.65)
 guard(x,north,x,z)
 guard(x,z,wall,z)
 b(left+.09,1.73,31.62,.49,3.46,.55,stone)
 for(let i=1;i<=6;i++)b(left+.09,.48*i,31.62,.495,.01,.556,0x716d69)
 for(const u of [left+.76,left+1.43]){
  b(u,.098,30.24,.64,.17,.24,0x814735)
  b(u,.183,30.24,.66,.035,.26,0x96513d)
  b(u,.202,30.24,.59,.013,.19,0x403933)
  for(let j=-1;j<=1;j++)b(u+j*.2,.236,30.24,.092,.071,.1,0x546431)
 }
 foliage(b,left+.37,30.66,.035)
 b(left+.37,.105,30.66,.35,.21,.36,0x674131)
 // Red riser and extinguisher against the solid part of the west cheek.
 b(-7.505,1.75,34.47,.098,3.5,.097,0xa32d3c)
 for(const h of [.23,1.99,3.04])b(-7.465,h,34.47,.2,.038,.115,0x555054)
 b(-7.513,1.2,34.47,.102,.37,.101,0xf0eee6)
 b(-7.439,1.21,34.02,.041,.32,.133,0xe4e3dd)
 b(-7.57,.293,33.87,.178,.58,.175,0x992232)
 b(-7.57,.618,33.87,.075,.07,.073,0xb1b6bb)
 b(-7.57,.675,33.87,.056,.044,.163,0x393838)
}
function foliage(b,x,z,y){
 for(let j=0;j<32;j++){
  const a=2.4*j,r=.055+.044*(j%5),height=.26+.08*(j%4)
  const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r
  const item=b(u,y+height,v,.087,.012,.188,[0x537737,0x375127,0x739347,0x3b5e2c][j%4])
  if(!item?.[0]?.makeRotationFromEuler)continue
  const p=new Vector3().setFromMatrixPosition(item[0])
  item[0].makeRotationFromEuler(new Euler(.32+.23*(j%4),a,.21*Math.sin(a),'YXZ'))
   .scale(new Vector3(.087,.012,.188)).setPosition(p)
  const stem=b((u+x)/2,y+(height+.14)/2,(v+z)/2,.009,height-.14,.009,0x4c6736)
  const centre=new Vector3().setFromMatrixPosition(stem[0])
  stem[0].makeRotationFromEuler(new Euler(Math.atan2(r,height-.14),a,0,'YXZ'))
   .scale(new Vector3(.009,Math.hypot(r,height-.14),.009)).setPosition(centre)
 }
}

// 140600 #169–184, #204–218. The low tub is east of the first pier
// and west of the second. Local v is measured inward from the parapet.
export function secondWash(face,start,width,depth,low,western=false){
 const stone=0x9c9990,metal=0xb1b6bb
 const b=(x,y,v,w,h,d,c=stone)=>face(start+(western?width-x:x),y,depth-v,w,h,d,c)
 if(low&&western){
  // #220: suspended planter before the last open bay.
  const pot=width-.79
  b(pot,.427,.247,.191,.254,.186,0x807698)
  b(pot,.551,.247,.211,.034,.207,0x9f91ac)
  for(const x of [pot-.069,pot+.069])b(x,.661,.137,.016,.309,.025,0x736d79)
  foliage(b,pot,.247,.39)
 }
 if(low&&!western){
  b(width-.53,.162,.358,.35,.324,.35,0x453e34)
  foliage(b,width-.53,.358,.165)
 }
 const a=low?.5:width-(western?3.52:3.26),end=low?(western?1.94:2.04):width-.23
 const u=(a+end)/2,w=end-a,top=low?.5:.84
 const l=low?end:0,r=low?width:a
 b((l+r)/2,.275,0,r-l,.55,.2)
 for(const y of [.76,.965,1.19])b((l+r)/2,y,0,r-l,y>1?.047:.026,.044,0x65578b)
 for(let j=0;j<=2;j++)for(const offset of j===1?[-.058,.058]:[0])
  b(l+(r-l)*j/2+offset,.87,0,.033,.65,.036,0x65578b)
 b(u,.675,0,w,1.35,.2)
 b(u,1.351,0,w+.015,.032,.22,0xb8b4aa)
 const left=low?a+.49:a+.04,right=end-.04,mid=(left+right)/2,length=right-left
 b(mid,top-.21,.407,length,.075,.655)
 b(mid,top-.169,.408,length-.16,.012,.48,0x5a5954)
 b(mid,top-.121,.706,length,.242,.082)
 b(mid,top+.004,.706,length,.008,.086,0xc4c2ba)
 b(mid,top-.228,.659,length-.16,.037,.016,0x534f4d)
 for(const x of [left+.042,right-.042])b(x,top/2,.396,.084,top,.644)
 if(low){
  b(mid,.147,.706,length,.294,.082)
  b(a+.236,.334,.41,.36,.668,.36,0x40403e)
  foliage(b,a+.236,.41,.6)
  if(western){
   for(const x of [end+.29,end+.6]){
    b(x,.109,.32,.23,.218,.234,0x904735)
    foliage(b,x,.32,.06)
   }
   b(mid+.19,.585,.69,.12,.17,.11,0xc2a64c)
  }else{
   b(mid+.33,.578,.695,.163,.157,.17,0xc07541)
   b(mid+.33,.698,.695,.105,.102,.12,0x476328)
   b(mid-.27,.406,.44,.18,.145,.18,0xd1cbc0)
   b(mid-.27,.522,.44,.12,.088,.13,0x41603b)
  }
 }else{
  if(!western)for(const x of [.68,.96]){
   b(x,.188,.306,.231,.368,.213,0xd4d1be)
   b(x,.417,.306,.154,.07,.076,0xe2decd)
   b(x+.076,.379,.306,.078,.05,.066,0x4a4841)
  }
  b(mid,.331,.397,.081,.662,.633)
  b(mid,.064,.406,length,.124,.67)
  // Recessed bays remain open at the front below the basin.
  b(mid,.351,.137,length-.09,.454,.051,0x242627)
  b(mid,.134,.402,length-.16,.016,.524,0x464340)
  for(const offset of [-.69,.69]){
   b(mid+offset,.355,.294,.056,.442,.056,0x777875)
   b(mid+offset,.547,.294,.124,.069,.124,0x514f52)
  }
  if(!western)for(let i=0;i<5;i++){
   const x=mid+(i-2)*.401
   b(x,1.218,.112,.38,.168,.018,i%2?0xddd2bb:0xb1c1c2)
   for(let j=-1;j<=1;j++)b(x,1.218+j*.032,.125,.206,.009,.009,0x475c6b)
  }
  if(western){
   for(const dx of [-.91,.06,.96])b(mid+dx,1.235,.117,.31,.14,.034,0xd3d4c9)
   for(const [dx,c] of [[.64,0x417666],[1.17,0x6e647a],[-.54,0x8f4d48]]){
    b(mid+dx,.946,.167,.067,.201,.082,c)
    b(mid+dx,1.064,.167,.04,.046,.045,metal)
   }
   b(right-.28,.937,.68,.118,.198,.12,0x56596d)
  }else{
   b(right-.22,.93,.694,.072,.18,.074,0x734672)
   b(right-.22,1.04,.694,.036,.041,.04,metal)
  }
 }
 for(const x of low?[mid-.23,mid+.14]:[mid-.96,mid,mid+.96]){
  const h=low?.87:1.063
  b(x,h,.19,.042,.046,.208,metal)
  b(x,h-.042,.285,.046,.114,.044,metal)
  b(x,h+.05,.166,.102,.04,.046,metal)
 }
}

// 140600 #190–203 and #218–230. Paired posts between piers.
// The fourth, low bar on the old generic railing is absent.
export function westCourtRail(face,start,width,depth,j){
 // At the last bay the guard runs in front of the timber bridge
 // and is installed with its pier after the deck cuts.
 if(j===5)return
 const mid=start+width/2,paint=0x65578b
 face(mid,.275,depth,width,.55,.20,0x9c9990)
 face(mid,.556,depth,width,.024,.215,0xc4c2ba)
 for(const h of [.76,.955,1.18])face(mid,h,depth,width,h>1?.046:.026,.044,paint)
 for(const pos of [1/3,2/3])for(const d of [-.058,.058])
  face(start+width*pos+d,.868,depth,.034,.64,.038,paint)
 for(let i=1;i<=6;i++){
  face(start+.16,i*.52,depth-.09,.683,.009,.693,0x726e69)
 }
 if(j===10){
  // #190. Narrow dark box suspended from the top rail.
  const hook=start+1.47
  face(hook,.927,depth-.13,.12,.431,.136,0x373638)
  face(hook,.956,depth-.206,.064,.262,.022,0x52504f)
  for(const off of [-.045,.045])face(hook+off,1.163,depth-.066,.014,.121,.017,0x343033)
  face(hook,1.226,depth-.038,.108,.013,.088,0x373638)
 }

}

// 140600 #206–222. The extinguisher precedes paired leaves; the next
// doorway has a red notice and a visible dark recess at the left edge.
export function westClassBay(face,start,notice){
 const b=(x,y,z,w,h,d,c)=>face(start+x,y,z,w,h,d,c)
 const frame=0xc6c7be
 b(.64,1.36,.316,1.16,2.72,.073,frame)
 b(.64,2.512,.36,1.044,.276,.026,0x64737a)
 if(notice){
  b(.64,1.16,.361,1.05,2.32,.025,0x343a3c)
  b(.43,1.16,.395,.626,2.32,.052,frame)
  b(.43,1.65,.428,.535,1.21,.022,0x586262)
  b(.43,1.82,.445,.32,.588,.018,0xaf3435)
  b(.43,1.82,.456,.141,.16,.01,0xd1a254)
  b(.68,1.02,.455,.04,.202,.046,0x555552)
  for(const h of [.31,.67])b(.96,h,.385,.34,.051,.029,0x766e68)
  for(const x of [.873,1.04])b(x,.488,.392,.124,.28,.038,x<1?0x644a76:0x4f666c)
 }else{
  for(const x of [.38,.9]){
   b(x,1.14,.37,.508,2.28,.044,0xbcbeb6)
   b(x,1.63,.404,.429,.996,.034,0x879595)
   b(x<.5?.556:.724,1.04,.46,.032,.315,.078,0x787d7d)
  }
  b(1.335,.273,.485,.173,.49,.172,0xad2328)
  b(1.335,.553,.485,.084,.077,.08,0x313335)
  b(1.335,.61,.485,.175,.038,.037,0x423b3a)
  b(1.335,.878,.339,.124,.453,.022,0xe3dfd2)
  b(1.335,.029,.485,.228,.058,.228,0x6e2021)
 }
 b(.64,2.83,.341,.33,.109,.021,0x454347)
}
