import {courtNotch,secondCourt} from './west-service.js'
import {fourthAbutment,fourthSpan} from './fourth-bridge.js'
import {washFree} from './east-wash.js'
import {secondLanding,bridgeRails} from './bridge-landing.js'
import {timeline} from '../../controls/timeline.js'
import {streetReturn,onReturn} from './east-return.js'
import {fourthFront,fifthLanding} from './upper-landing.js'
import {officeEdge,thirdRoom,thirdRoomShell,readingBay,readingObstacle,onOverlook,overlook,secondStudy,eastStudy} from '../../environment/walk-details.js'
import {coreZ} from '../../routes/stairway.js'
// The board's centre upright and the bridge mesh share one post line.
// Lift alignment and clear width are estimates, not survey dimensions.
export const courtEdge=coreZ+1.93,bridgeWidth=2.43,bridgeZ=courtEdge+bridgeWidth/2,streetEdge=courtEdge+bridgeWidth
// Shared threshold lines from 164050, fitted in scripts/fit-4f.py.
export const bridgeWest=.38,bridgeEast=11.4
// South-facing slab edges follow the sign bay and the recessed upper facade.
export const signEdge=thirdRoom.back,upperEdge=42.97
const deckEdge=k=>k<4?signEdge:upperEdge
const length=bridgeEast-bridgeWest,mid=(bridgeEast+bridgeWest)/2
export const boardX=.38+5*9.68/9
const postX=i=>bridgeWest+i*length/9
export function noticeBoard(box,block){
 // B1 53: fit the plinth separately from the bridge width.
 const x=boardX,z=coreZ,w=5.4
 // 162344 00:46–49. Slatted timber plinth with inset feet.
 box(x,.13,z,w,.26,.92,0x28272b)
 for(let i=0;i<8;i++)box(x,.266,z-.4025+i*.115,w,.012,.109,i%2?0x514d47:0x464340)
 for(let j=-2;j<=2;j++){
  const u=x+j*.988
  for(const a of [-.25,.25]){
   box(u+a,.27,z,.14,.018,.22,0x969598)
   for(const d of [-.08,.08])box(u+a,.286,z+d,.024,.018,.024,0x575652)
  }
 }
 block(x,z,w,.92)
 for(let i=0;i<3;i++)box(x,.04+.083*i,z+.461,w,.012,.01,0x191b21)
 // 16:27 at 19s: five yellow pads and five lavender rear panels.
 const pitch=(w-.46)/5,frame=0x9187b4
 for(let i=0;i<5;i++){
  const u=x+(i-2)*pitch
  box(u,.334,z,.63,.1,.47,0xe2be6f)
  box(u,1.56,z-.20,pitch-.05,1.49,.055,0x867cac)
  for(const side of [-1,1])box(u+side*.25,.51,z,.045,.38,.045,0x777363)
 }
 for(let i=0;i<=5;i++){
  const u=x+(i-2.5)*pitch
  box(u,1.98,z-.32,.05,3.46,.05,frame)
  box(u,1.53,z+.19,.052,1.58,.05,frame)
  for(const y of [.67,2.29,3.49])box(u,y,z-.065,.05,.05,.57,frame)
 }
 box(x,2.94,z,.075,1.52,.075,0x65578b)
 for(const h of [.67,2.29,3.49])box(x,h,z-.32,w-.4,.052,.052,frame)
 for(let i=0;i<61;i++)box(x+(i-30)*.081,2.06,z-.34,.008,2.79,.009,frame)
 for(let i=0;i<33;i++)box(x,.74+i*.083,z-.34,w-.46,.008,.009,frame)
 box(x,1.52,z+.21,w-.42,1.55,.046,0x287158)
 for(const h of [.74,2.31])box(x,h,z+.24,w-.32,.052,.062,0x65578b)
 for(let i=-2;i<=2;i++)box(x+i*1.11,1.52,z+.24,.025,1.56,.04,0xaa926a)
 for(let j=0;j<4;j++){
  const u=x+[-1.52,-.34,.48,1.41][j],h=[1.62,1.23,1.28,1.52][j]
  box(u,h,z+.255,.52,.72,.012,j===1?0xe8cea1:0xe2e3dd)
  for(let n=0;n<4;n++)box(u,h+.2-n*.092,z+.27,.35,.013,.008,0x868882)
 }
}
// Local model metres. The strips overlap so a walk can continue through both bridge ends.
export function galleryFree(x,z,wings,deck){
 if(deck===1){
  if(x>courtNotch.x-.24&&x< -7.3&&z<courtNotch.z+.24)return false
  // 163307 00:27–33. Use the landing and all four wash bays up to the
  // actual obstructions checked by hallCollision, including the pier.
  const {right,north}=wings.west
  if(x>right+.49&&x< -7.62&&z>=34.02&&z<35.96)return true
  if(x> -47.6&&x< -43.235&&z<32.48)return false
  if(x> -47.6&&x< -7.62&&z<34.02&&z>north+.29)return true
  if(x>right+.28&&x<courtNotch.x-.24&&z>30.56&&z<=north+.29)return true
 }
 if(deck===3&&x>14.61&&x<15.82&&z>39.59&&z<40.95)return false
 if(deck===3&&x>13.19&&x<14.41&&z>39.43&&z<41.93)return false
 if(onReturn(deck,x,z,streetEdge))return true
 if(deck===1&&x<bridgeWest&&z>officeEdge-.3)return false
 // Exclude the isolated strips behind the Jiankang Road facade.
 if(deck===2&&readingObstacle(x,z))return false
 if(deck===2&&onOverlook(x,z))return true
 if(deck===2&&x>=thirdRoom.west-.2&&x<=thirdRoom.east+.2&&z>=thirdRoom.front-.2)return false
 if(x<bridgeWest&&z>=(deck>=3?upperEdge-.83:signEdge-.4))return false
 if(deck===3&&x< -7.78&&x> -9.82&&z<31.73&&z>29.95)return false
 if(deck===4&&x< -7.61&&z>35.57)return false
 if(deck===3){
  if(x<bridgeWest&&z>=streetEdge-.32)return false
  if(x< -6.73&&x> -8&&z>37.63&&z<38.36)return false
  if(x< -7.42&&x> -9.7&&z>36.28&&z<38.4)return false
  if(x> -4.9&&x< -3.6&&z>streetEdge-1.02)return false
  if(x>=bridgeWest&&x<.7&&z>streetEdge-.32)return false
 }
 if(x> -9.12&&x<bridgeWest-.62&&z>coreZ+.32&&z<47.8)return true
 if(x> -9.12&&x<(deck===4?13.14:14.72)&&z>courtEdge+.34&&z<streetEdge-.34)return true
 if(deck===4){
  // Provisional court-side turn. The passage is reported, the entry side is unknown.
  const dz=z-bridgeZ
  if(x>11.74&&x<13.14&&dz> -3.83&&dz<2.56)return true
  if(x>12&&x<14.81&&dz> -3.83&&dz< -3.21)return true
  if(x>14.12&&x<14.81&&dz> -3.83&&dz<2.47)return true
  // 163307 03:58–04:05. The gap north of the display cases turns west.
  if(x< -9.05&&x> -69)return Math.abs(z-wings.west.aisle)<.39
  return x> -9.12&&x< -8.02&&z>32.63&&z<35.97
 }
 if(z>30.56&&x> -9.12&&x< -7.98&&z<47.6)return true
 if(deck===3&&x>11.4&&x<13.22&&z<33.46&&z>31.5){
  if(Math.hypot(x-11.84,z-32.96)<.49||Math.hypot(x-12.11,z-32.61)<.49||
     Math.hypot(x-12.49,z-32.33)<.49||Math.hypot(x-12.76,z-32.26)<.42)return false
 }
 if(deck===3&&x>=15.57&&x<16.8&&z<32.92)return false
 if(deck===3&&x>14.57&&x<15.78&&z>34.03&&z<36.85)return false
 if(deck===3&&x<12.59&&x>bridgeEast&&z>36.16&&z<37.04)return false
 if(deck===1&&x>11.4&&x<12.94&&z>31.71&&z<36.22)return false
 if(x>bridgeEast+.39&&x<14.72&&z>32.5&&z<streetEdge-.36)return true
 if(x<=-69||x>=40)return false
 if(deck===2){
  // 140832 146–170: step up to the railing west of the mop sink.
  const {north,bay,right}=wings.west
  const dx=x-(right-6*bay)
  // #579–592. From the first sink to the white cubbies.
  const wash=x-overlook.west
  if(wash> -3.34&&wash< -.26&&z<north+1.13)return false
  if(wash> -3.54&&wash< -.86&&z>north+1.95)return false
  if(((dx> -bay+.8&&dx< -1.63)||(wash> -bay*2+.65&&wash< -bay-.4))&&z>=north+.395&&z<north+1.5)return true
  // 121318 54–76: leave shoulder room between rack and trough.
  if(dx> .22&&dx<3.6&&z<north+1.23)return false
  if(dx>1.74&&dx<7.4&&z>north+1.86)return false
  if(dx> -1.63&&dx< .22&&z<north+1.24)return false
  // No aisle between the sloped rack and the glass-front cabinet.
  if(x< -18.54&&x> -19.9&&z>34.45&&z<38.62)return false
  // The gap between two tucked-in chairs is not a walking lane.
  if(Math.abs(x+15.04)<.9&&z>37.31)return false
  if(x> -19.72&&x< -8.12&&z>(x< -15.2?32.98:32.53)&&z<37.98)return true

 }
 if(x< -10.6)return Math.abs(z-wings.west.aisle)<.44
 if(x< -7.95)return z>32.56&&z<33.5
 if(x<bridgeEast+.39)return false
 if(deck===3&&x>=16.8&&x<39)return washFree(x,z)
 if(x<16.8)return z>32.74&&z<34.12
 return Math.abs(z-wings.east.aisle)<.44
}

export function galleryDetails(box,wings,scene){
 const iron=0x574a6c,stone=0x9c9990,purple=0x9182b3,steel=0xb1b6bb
 for(let k=1;k<=4;k++){
  const y=k*3.7
  function b(x,h,z,w,t,d,c,g){return box(x,y+h,z,w,t,d,c,g)}
  // Health Road side: lift opens south, the bridge crosses the entrance.
  const edge=k===1?officeEdge:deckEdge(k),westEnd=wings.west.right
  const lobbyWest=k===2?-7.3:westEnd
  b((lobbyWest+bridgeWest)/2,-.12,(coreZ+edge)/2,bridgeWest-lobbyWest,.24,edge-coreZ,stone)
  // Butt the three slabs together instead of coplanar overlapping faces.
  if(k!==2)b((westEnd-7.68)/2,-.12,(33.94+coreZ)/2,-7.68-westEnd,.24,coreZ-33.94,stone)
  if(k===3){
   b(14.1,-.14,(31.57+streetEdge)/2,5.4,.22,streetEdge-31.57,stone)
   b(14.1,-.015,(31.57+streetEdge)/2,5.4,.03,streetEdge-31.57,0x65666a)
   fourthSpan(b,scene,y,bridgeWest,bridgeEast,courtEdge,streetEdge)
  }else b(14.1,-.11,(31.57+streetEdge)/2,5.4,.22,streetEdge-31.57,0x494950)
  // 123342 00:01–04. Slate runs to the up flight. A narrow stone
  // perimeter returns at the lift jamb and widens at the bridge threshold.
  if(k===1){
   // 163307 00:16–20. Pale border separates the lobby and study tiles.
   const depth=edge-.16-35.09,centre=35.09+depth/2
   b(-2.96,.004,centre,6.04,.008,depth,0x55565a)
   b(-6.182,.004,centre,.404,.008,depth,0xcfc7b6)
   b(-8.227,.004,centre,3.686,.008,depth,0x585b61)
   b(-3.56,.011,35.08,3.72,.014,.38,stone)
   b(-.012,.012,35.83,.255,.014,1.85,stone)
   b(.085,.012,37.96,.55,.014,2.48,stone)
   b(.49,.021,37.945,.08,.014,2.41,0x514e4b)
   for(let j=0;j<59;j++)b(.49,.03,36.76+j*.041,.077,.006,.009,0x99918b)
  }
  if(k===3)fourthLobby(b)
  else b(bridgeWest,3.02,bridgeZ,.55,.72,bridgeWidth+1.76,stone)
  if(k===4){
   fifthLanding(b,upperEdge,scene,y)
   b(-3.56,3.35,37.04,8.18,.24,4.41,stone)
   for(const x of [-6.55,-2.02])b(x,3.18,37.1,.18,.105,1.34,0xfffae9)
   b(bridgeWest,3.12,bridgeZ,.62,.69,6.06,stone)
   for(const z of [courtEdge,streetEdge]){
    b(.38,1.5,z+(z<bridgeZ?-.68:.64),.55,3,.48,stone)
    b(.13,.51,z+(z<bridgeZ?-.92:.92),.33,1.02,1.84,stone)
   }

  }
  {
   // Non-walkable steel shelf separates handrail from the vertical mesh.

   for(const z of [coreZ,streetEdge+.46])b(mid,-.15,z,length,.26,.12,iron)
   for(let i=0;i<=20;i++){
    b(bridgeWest+length*i/20,-.155,(coreZ+streetEdge+.46)/2,.059,.16,streetEdge+.46-coreZ,iron)
   }
   for(let i=0;i<4;i++){
    b(mid,-.195,courtEdge+.25+i*.59,length,.19,.08,iron)
    b(mid,-.105,coreZ+.22+i*.45,length,.065,.038,0x878399)
   }
   for(let i=1;i<5;i++)b(bridgeWest+length*i/5,-.31,bridgeZ,.15,.16,.15,0xe2daba)
  }
  if(k===1){
   // Exposed lower flanges and transverse joists over the board.
   for(const z of [coreZ+.06,courtEdge,streetEdge]){
    b(mid,-.33,z,length,.24,.066,iron)
    b(mid,-.46,z,length,.034,.21,iron)
   }
   for(let i=0;i<=9;i++){
    const u=postX(i)
    b(u,-.32,bridgeZ-.73,.11,.24,4.49,iron)
    b(u,-.45,bridgeZ-.73,.22,.028,4.49,iron)
   }
  }
  b(mid,-.09,bridgeZ,length+.08,.18,bridgeWidth+.13,0xb3aa99)
  b(mid,-.19,bridgeZ,length,.03,bridgeWidth,0x413750)
  // Looking west from the east wing, the court is on the right (lower Z).
  if(k<=3){
   // Continuous transverse parapet, clear of the up flight.
   const side=(courtEdge+coreZ)/2
   b(.21,.276,side,.26,.552,courtEdge-coreZ,stone)
   b(.17,.565,side,.29,.037,courtEdge-coreZ,0xc3c0b6)
   b(.25,1.56,coreZ-.2,.35,3.12,.36,stone)
   b(.34,1.53,streetEdge+.17,.36,3.06,.34,stone)
   if(k===1){
    for(const h of [.725,.899,1.073])b(.21,h,side,.027,.027,1.93,0x544e69)
   }else for(let n=0;n<4;n++)b(.21,.58+n*.18,side,.042,.042,1.93,purple)
   for(const z of [coreZ+.08,side,courtEdge-.08]){
    if(k===1)b(.21,.827,z,.033,.523,.033,0x544e69)
    else b(.21,.82,z,.05,.68,.05,purple)
   }
   if(k===2){thirdRoomShell(b);timeline(scene,y,thirdRoom.front)}
   for(const z of [courtEdge,streetEdge]){
    // The tall wire guard sits on the outer frame (entrance.js).
    // The inner bridge rail stops at hand height in 123342 00:04–14.
    const street=z===streetEdge
    const inner=street?-.075:.075
    for(let n=0;n<5;n++)b(mid,.22+n*.225,z,length,.028,.036,purple)
    for(let n=0;n<=9;n++)b(postX(n),.56,z,.038,1.12,.041,purple)
    if(k!==1)b(mid,.78,z+inner,length,.036,.038,steel)
    if(k===1){
     for(let n=1;n<9;n++)for(const height of [.584,.858])b(postX(n),height,z+inner/2,.035,.035,.109,steel)
    }else for(let n=0;n<=9;n++)b(postX(n),.76,z+inner/2,.045,.05,.17,steel)
    if(street&&k===2){
     for(let n=0;n<36;n++)b(mid,.05+n*.019,z+.035,length,.016,.025,0xb9a6c9)
    }
   }
   for(const x of [bridgeWest,bridgeEast]){
    b(x,.012,bridgeZ,.115,.024,bridgeWidth,0xe5b439)
    b(x+.1,.009,bridgeZ,.075,.018,bridgeWidth,0x454550)
   }
  }else{
   // Open to the sky, low perforated panels on BOTH edges.
   for(const z of [courtEdge,streetEdge]){
    for(let n=0;n<=9;n++)b(postX(n),.56,z,.052,1.12,.052,0x998aba)
    for(const h of [.12,.43,.76,1.1])b(mid,h,z,length,.046,.05,0xa79ac8)
    for(let n=0;n<27;n++)b(mid,.14+n*.023,z,length,.016,.02,0x998cb6)
    b(mid,.78,z+(z===courtEdge?.07:-.07),length,.044,.046,steel)
    // 04:13: the parapet turns away from the bridge at the threshold.
    const side=z===courtEdge?-1:1
    b(11.46,.52,z+side*.89,.18,1.04,1.8,stone)
    if(side>0)b(12.58,.52,bridgeZ+2.94,2.26,1.04,.18,stone)
    b(-.96,.51,z,2.68,1.02,.15,stone)
   }
   b(bridgeWest,.012,bridgeZ,.12,.024,bridgeWidth,0xe5b439)
   b(12.57,-.11,(streetEdge+bridgeZ+3)/2,2.34,.22,bridgeZ+3-streetEdge,stone)
   fifthEast(b,stone)
   b((westEnd+bridgeWest)/2,3.49,(coreZ+edge)/2,bridgeWest-westEnd,.27,edge-coreZ,stone)
  }
  if(k===2){
   const x=-7.67
   // Leave the west turn clear at the lift and at the seating alcove.
   for(let n=0;n<5;n++)b(x,.26+n*.22,(coreZ+overlook.back)/2,.068,.048,coreZ-overlook.back,purple)
   for(let n=0;n<3;n++)b(x,.59,overlook.back+n*.92,.064,1.18,.062,purple)
   // #502–514. The pale stair border turns toward the dark tile field.
   b(-3.5225,.006,37.02,7.555,.012,4.28,0x65666a)
   b(-.84,.016,34.994,2.02,.012,.388,stone)
   b(-1.59,.016,35.318,.52,.012,.26,stone)
   b(-1.61,.016,39.01,3.78,.012,.27,stone)
   b(-4.64,3.33,37,9.62,.22,4.46,0xd4cfc4)
   for(const x of [-7.87,-4.31,-.14])b(x,3.07,37,.36,.47,4.36,stone)
   b(-7.91,1.71,35.13,.11,3.36,.11,0x933534)
   b(-7.91,3.11,36.88,.11,.11,3.52,0x933534)
  }
  // 163307 00:46–54: the guardrail is set back from the street beams.
  if(k===1){
   b(-4.8,.22,edge-.08,10.26,.44,.16,stone)
   for(const h of [.53,.8,1.08])b(-4.8,h,edge-.08,10.26,.045,.052,iron)
   for(let j=0;j<=9;j++)b(-9.83+j*1.12,.76,edge-.08,.052,.67,.055,iron)
   for(const x of [-6.65,-.06])b(x,-.26,(edge+signEdge)/2,.48,.52,signEdge-edge,stone)
   b(-4.85,-.25,edge,10.45,.5,.46,stone)
   for(let j=0;j<4;j++)b(-4.9,.06+j*.044,signEdge-.26,10.4,.032,.04,0x514c49)
  }
  // Court-side landing.
  if(k===1)secondCourt(b,westEnd)
  else if(k!==2)b((westEnd-7.3)/2,-.095,31.92,-7.3-westEnd,.19,4.04,k===3?0x65666a:0x585b61)
  if(k>2){
   const l=westEnd,r=-7.32,m=(l+r)/2
   b(m,.27,29.99,r-l,.54,.20,stone)
   b(m,.54,29.99,r-l,.05,.25,0xd8d2c2)
   for(let i=0;i<4;i++)b(m,.71+.17*i,29.99,r-l,.046,.055,purple)
   for(let i=0;i<=3;i++)b(l+i*(r-l)/3,.89,29.99,.06,.71,.06,purple)
   b(l,.27,30.82,.18,.54,1.72,stone)
   for(let i=0;i<4;i++)b(l,.71+.17*i,30.82,.055,.046,1.72,purple)
   b(l,.89,31.65,.06,.71,.06,purple)
  }
  // 164050 00:18–00:31. Turn left off the bridge into a wider seating bay.
  if(k===1){
   secondStudy(b,scene,y)

  }
  if(k===2){
   readingBay(b,scene,y)
   // Close the narrow return along the lift stair.
   b(-7.53,1.62,(overlook.back+coreZ)/2,.15,3.24,coreZ-overlook.back,stone)
  }
  if(k===3){
   eastStudy(b,16.8,wings.east.right)
   bridgeRails(scene,y,bridgeWest,bridgeEast,courtEdge,streetEdge,true)
  }
  if(k<4){
   eastLanding(b,k)
   if(k===1){
    secondLanding(b,box,y)
    bridgeRails(scene,y,bridgeWest,bridgeEast,courtEdge,streetEdge)
   }else if(k===2){
    b(13.6,.006,37.94,4.37,.012,2.42,0x888780)
    // 02:43, pedestal table, chairs and notices below the high windows.
    for(let i=-5;i<=5;i++)b(15.13+i*.06,.73,37.54,.061,.047,2*Math.sqrt(.115-i*i*.0036),0x48514c)
    b(15.13,.37,37.54,.06,.72,.06,steel)
    for(const z of [37.01,38.11]){
     b(15.14,.44,z,.48,.056,.41,0xad8456)
     for(let j=0;j<5;j++)b(15.34,.69,z-.18+j*.09,.042,.46,.034,0xab895b)
     b(15.34,.92,z,.045,.04,.44,0xad8456)
     for(const dx of [-.17,.17])for(const dz of [-.15,.15])b(15.14+dx,.22,z+dz,.036,.44,.04,steel)
    }
    for(const z of [35,37.32,38.08]){
     b(15.64,1.23,z,.055,.78,.52,z===37.32?0x443831:0xdfdbc2)
     for(let j=0;j<6;j++)b(15.6,1.47-j*.095,z,.02,.018,.35,z===37.32?0xe1d7ba:0x817268)
    }
   }
  }
  // Corridor sinks, taps, extinguisher cabinets and contrasting floor strips.
  for(const x of [-45,-21,21,35]){
   if((k===1||k===3)&&x>0||k===2&&x<0)continue
   const z=(x<0?wings.west:wings.east).north+.17
   if(k===1||k===3){
    b(x-1.14,.2,z,.44,.4,.42,0x955639)
    for(let i=0;i<6;i++)b(x-1.14+Math.sin(i)*.16,.47+i*.043,z+Math.cos(i)*.14,.15,.25,.14,i%2?0x467248:0x638d45)
   }
   b(x,.81,z,1.62,.14,.63,stone)
   b(x,.89,z,1.45,.035,.46,0x4b5150)
   b(x,1.1,z-.29,1.62,.54,.1,stone)
   for(const s of [-1,1]){
    b(x+s*.73,.4,z,.11,.8,.6,stone)
    b(x+s*.4,1.21,z-.15,.043,.045,.26,steel)
    b(x+s*.4,1.17,z-.03,.044,.105,.044,steel)
   }
   b(x+1.65,.019,z+1.12,.27,.02,2.32,0xbdbab0)
   b(x+2.24,.72,z+2.17,.47,1.16,.19,0xd5d1c1)
   b(x+2.24,1.02,z+2.06,.12,.12,.04,0xae3926)
  }
 }
}

// 164050 00:02–00:08 and 01:43–01:50. Keep the overhead opening and
// threshold registered to the same local coordinate system as the tiles.
function fourthLobby(b){
 const wall=0x99958d, steel=0x888986, trim=0xbab2a4
 const z=streetEdge
 // The lift has recessed doors, with a full-height pier each side.
 for(const sign of [-1,1]){
  const x=-3.56+sign*1.43
  b(x,1.58,34.96,.49,3.16,.46,0x9c9990)
  for(let j=1;j<=5;j++)b(x,.51*j,35.195,.49,.014,.014,0x68645e)
 }
 b(-3.56,2.71,34.98,2.42,.72,.45,wall)
 b(-3.56,.018,34.99,2.54,.025,.39,trim)
 b(-4.65,.006,36.98,9.5,.012,4.34,0x65666a)
 b(.12,.015,bridgeZ,.5,.025,bridgeWidth,trim)
 b(.2,2.81,(coreZ+z)/2,.48,1.08,z-coreZ+.4,wall)
 b(-3.16,3.12,z-.04,6.86,.48,.37,wall)
 b(-4.45,3.43,37.01,9.46,.18,4.45,0xc5c0b5)
 for(const x of [-6.7,-1.8]){
  b(x,3.09,36.96,.39,.56,4.36,wall)
  b(x+1.22,3.26,37.04,1.34,.09,.17,0xfff6e1)
 }
 for(let i=0;i<3;i++)b(-4.08,2.84,z-.45-i*.13,8.51,.072,.072,0x666762)
 fourthFront(b,z)
 b(-4.43,.94,z-.43,.45,1.4,.8,0xb3ab96)
 b(-4.19,.94,z-.43,.038,1.26,.72,0xd5cdb9)
 for(let i=0;i<3;i++){
  b(-4.161,1.48,z-.65+i*.2,.039,.075,.075,0xd62825)
  b(-4.16,1.15-i*.09,z-.43,.027,.045,.23,0x6f5042)
 }
 b(-4.46,.57,z-.94,.13,1.14,.13,0xa43431)
 b(-4.37,.12,z-.42,.72,.24,.81,0x454646)
 // Recess leaves a sightline past the cabinets into the west corridor.
 b(-8.04,1.66,37.31,.24,3.32,1.53,wall)
 for(let i=0;i<5;i++)for(let j=0;j<9;j++){
  b(-7.82,.2+.19*j,36.65+.27*i,.25,.18,.258,0x756e62)
  b(-7.68,.21+.19*j,36.65+.27*i,.035,.054,.13,0xccc5b3)
 }
 b(-7.79,2.37,37.27,.1,.96,1.43,0x9da8a9)
 // #473–478. Cabinet return and folding table by the court windows.
 b(-8.9,.48,36.54,1.94,.96,.16,wall)
 b(-8.9,.96,36.54,1.94,.07,.22,0xdedbd2)
 b(-8.9,1.96,36.54,1.94,1.94,.07,0x99a7ab)
 for(let i=0;i<=4;i++)b(-9.84+i*.47,1.96,36.54,.03,1.94,.1,steel)
 b(-9.79,.48,35.45,.16,.96,2.16,wall)
 b(-9.79,.96,35.45,.22,.07,2.16,0xdedbd2)
 b(-9.79,1.96,35.45,.07,1.94,2.16,0x99a7ab)
 for(let i=0;i<=4;i++)b(-9.79,1.96,34.37+i*.54,.1,1.94,.03,steel)
 b(-8.8,.77,30.68,1.48,.062,.7,0xb4a893)
 for(const x of [-9.41,-8.19])for(const z of [30.42,30.94])b(x,.37,z,.04,.74,.04,0x383838)
 for(const x of [-9.19,-8.45]){
  b(x,.44,31.24,.41,.045,.4,0x493c32)
  b(x,.73,31.43,.41,.23,.04,0x51463d)
  for(const u of [-.18,.18])for(const v of [-1,1]){
   for(let j=0;j<16;j++)b(x+u,.015+j*.028,31.24+v*(.17-j*.022),.029,.036,.044,0x393738)
   if(v>0)b(x+u,.63,31.43,.03,.42,.03,0x393738)
  }
 }
 b(-7.46,1.41,38.04,.94,2.82,.1,0xbad3cf)
 for(let i=0;i<7;i++)b(-7.86+i*.13,1.86,37.97,.029,1.84,.045,steel)
 b(-7.46,.46,38,.94,.92,.18,wall)
 b(-7.44,.96,37.99,1,.068,.25,trim)
 for(let i=0;i<4;i++)b(-7.27,1.74+i*.19,37.94,.52,.012,.04,0xe9f1ee)
}

function eastLanding(b,k){
 const wall=0xada69a,rail=0x9a8eb3,end=15.82
 const x=(bridgeEast+end)/2,w=end-bridgeEast
 if(k!==1)b(end,1.7,37,.24,3.4,5.52,wall)
 b(bridgeEast,2.89,bridgeZ,.56,.86,4.94,wall)
 b(x,3.39,36.26,w,.21,6.79,0xc9c4b8)
 for(const z of [34.47,36.65,39.31])b(x,3.18,z,w,.37,.27,wall)
 b(bridgeEast,.27,34.2,.18,.54,5.06,wall)
 const span=k===3?16.365-bridgeEast:w,midpoint=bridgeEast+span/2
 b(midpoint,.27,31.71,span,.54,.18,wall)
 if(k===3){
  b(midpoint,3.38,32.20,span,.22,1.38,wall)
  b(midpoint,2.93,32.46,span,.074,.074,0x923531)
  for(const z of [32.63,32.75])b(midpoint,3.04,z,span,.054,.082,0x6e6d69)
  for(let i=0;i<4;i++)b(bridgeEast+.45+i*1.21,3.13,32.59,.028,.42,.034,0x555452)
 }
 streetReturn(b,k,bridgeEast,streetEdge,end)
 for(let i=0;i<4;i++){
  b(bridgeEast,.59+i*.18,34.2,.05,.045,5.06,rail)
  b(midpoint,.59+i*.18,31.71,span,.045,.045,rail)
 }
 for(let i=0;i<=4;i++){
  b(bridgeEast,.86,31.71+i*1.24,.052,.64,.052,rail)
  b(bridgeEast+i*span/4,.86,31.71,.052,.64,.052,rail)
 }
 if(k!==1)for(const z of (k===2?[35,37.43,39.52]:[35,37.34,39.55])){
  b(end-.15,2.36,z,.1,.63,.66,0xdedacc)
  b(end-.22,2.36,z,.06,.54,.55,0x586163)
 }
 if(k!==1)b(15.57,1.69,38.65,.1,3.38,.095,0x9d3632)
 if(k!==3)return
 // The parapet above already runs to the threshold.
 fourthAbutment(b)
 b(bridgeEast+.26,.005,bridgeZ,.24,.01,bridgeWidth,0xbcb4a7)
 b(15.28,.2,36.42,.52,.4,.49,0x896045)
 for(let i=0;i<5;i++){
  const h=[.32,.58,.24,.39,.51][i]
  b(15.32,h/2,36.87+i*.38,.34,h,.34,i===1?0xa96854:0xd4cdbb)
  for(let j=-1;j<=1;j++)b(15.32+j*.09,h+.12,36.87+i*.38+j*.06,.16,.2+.09*j+.024*i,.13,0x51704b)
 }
 for(const z of [34.74,35.98]){
  b(15.28,.32,z,.72,.4,.78,0xb97f58)
  b(15.23,.54,z,.66,.09,.64,0xc4875d)
  for(const dx of [-.26,.26])for(const dz of [-.28,.28])b(15.28+dx,.07,z+dz,.065,.14,.065,0x744e37)
  b(15.55,.76,z,.17,.68,.78,0xb27753)
  for(const dz of [-.37,.37])b(15.25,.61,z+dz,.65,.2,.12,0xad7353)
 }
 // 164050 00:25: one open table between the two seats. The
 // contrasting floor strip is already drawn at the first eastWash pier.
 for(const y of [.13,.52])b(15.18,y,35.36,.58,.05,.42,0x966342)
 for(const x of [14.94,15.42])for(const z of [35.2,35.52])b(x,.26,z,.042,.52,.042,0x815136)
 b(15.14,.61,35.36,.28,.13,.27,0xb33330)
 b(15.14,.68,35.36,.24,.018,.23,0x4e3d33)
 for(let j=0;j<6;j++)b(15.14+.071*Math.cos(j),.7+j*.013,35.36+.074*Math.sin(j),.06,.082,.067,0x466336)
}

// 163307 04:11–18. Offset from bridge centre, positive toward Jiankang Rd.
function fifthEast(b,stone){
 const part=(x,y,d,w,h,t,c=stone)=>b(x,y,bridgeZ+d,w,h,t,c)
 // Model a narrow strip behind the display without inventing an office interior.
 part(11.46,.52,-3.58,.18,1.04,1.38)
 part(13.32,.52,-4.24,3.9,1.04,.18)
 part(15.22,1.69,-.64,.2,3.38,7.36)
 part(14.46,1.69,2.94,1.52,3.38,.2)
 part(13.7,1.62,.06,.2,3.24,5.88)
 part(14.46,.006,1.36,1.34,.012,3.12,0x888681)
 part(13.46,3.25,-.44,4.1,.28,7.73)
 part(14.52,3.92,.1,.19,1.06,6.55)
 for(const d of [-3.08,3.28])part(15.63,3.92,d,2.26,1.06,.18)
 for(const d of [1.6,2.61])part(14.97,4.57,d,.055,.32,.055,0xbebbb0)
 part(14.97,4.73,2.1,.055,.055,1.07,0xbebbb0)
 for(const d of [-3.61,-1.95,-.22,1.54])part(11.33,3.18,d,.42,.16,.09,0x584875)
 part(11.29,3.34,-1.05,.19,.08,5.42,0xc9c0ad)
 part(13.51,1.37,-.33,.13,.99,2.76,0x48464b)
 part(13.43,1.37,-.33,.04,.87,2.64,0x8e8999)
 for(let i=0;i<12;i++)part(13.4,1.18+.38*(i%2),-1.39+.42*Math.floor(i/2),.02,.31,.22,i%3?0xe3d9bc:0xe8e8e6)
 part(13.37,1.55,1.34,.091,3.1,.091,0xaa3b32)
 part(13.31,1.45,1.34,.11,.05,.11,0x524848)
 part(13.31,.76,1.78,.26,1.32,.66,0xd0c6b2)
 for(const d of [1.6,1.94])part(13.16,1.31,d,.05,.1,.1,0xac3632)
 for(const d of [-2.07,.18,2.43]){
  part(13.54,2.19,d,.12,.57,.56,0xdedacc)
  for(let j=0;j<5;j++)part(13.46,2+j*.09,d,.04,.034,.46,0x938e84)
 }
}
