// 123342 01:56.5–02:02.5. Looking south from the stairs, the red
// riser is to the right (west). Room interiors are shallow sightlines.
import {CanvasTexture,MeshPhongMaterial,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,CylinderGeometry} from 'three'
export const officeCut=[38.35,48.17,7.395,10.6,34.55,38.45]
export function officeLanding(box,y,scene){
 const stone=0x9c9990,frame=0xb1b6bb,red=0xb42430,white=0xe3e1d9
 const b=(x,h,z,w,t,d,c)=>box(x,y+h,z,w,t,d,c)
 const wall=(l,r)=>b((l+r)/2,1.52,34.64,r-l,3.04,.16,stone)
 // 123342 01:29–01:38. The escape sign is fixed to a solid pier.
 wall(38.35,39);wall(40.62,41.14);wall(41.14,42.72);
 b(39.81,.43,34.64,1.62,.86,.16,stone)
 b(39.81,2.68,34.64,1.62,.72,.16,stone)
 for(const h of [.46,1.08,1.7,2.32]){
  b(40.88,h,34.55,.52,.012,.022,0x6a6862)
  if(h<.86)b(39.81,h,34.55,1.62,.012,.022,0x6a6862)
 }
 b(39.81,.86,34.56,1.64,.065,.26,frame)
 for(const h of [.91,2.29])b(39.81,h,34.61,1.62,.05,.12,frame)
 for(const x of [39.02,39.27,39.72,40.17,40.61])b(x,1.6,34.61,.03,1.4,.09,frame)
 // Leave the sliding opening clear between the two centre stiles.
 // 01:35–37. Clear upper glass and film at desk height. The
 // sliding opening is on the viewer's right when facing south.
 const film=new MeshPhongMaterial({color:0xcbd4ce,transparent:true,opacity:.59,depthWrite:false})
 const clear=new MeshPhongMaterial({color:0xddeeea,transparent:true,opacity:.14,depthWrite:false})
 for(const x of [39.145,39.945,40.39]){
  const width=x<39.2?.22:.415
  for(const [h,t,material] of [[1.18,.49,film],[1.86,.87,clear]]){
   const pane=new Mesh(new PlaneGeometry(width,t),material)
   pane.rotation.y=Math.PI
   pane.position.set(x,y+h,34.61)
   scene.add(pane)
  }
  if(x<39.2)continue
  const paper=x>40?.30:.33
  b(x,1.65,34.57,paper,.49,.016,0xf0eee7)
  b(x,1.81,34.55,paper*.89,.108,.012,x>40?0xc9b59b:0xd7c5a8)
  for(let j=0;j<7;j++)b(x,1.727-j*.043,34.55,paper*(j%2?.61:.84),.012,.01,j%3?0x6b7681:0x326969)
 }
 b(41.61,1.11,34.54,.87,2.22,.054,0x443d3d)
 for(const h of [.58,1.63]){
  b(41.61,h,34.496,.78,.91,.018,0xf4f2ea)
  for(let j=0;j<8;j++)b(41.61,h+.31-j*.087,34.48,j%3?.58:.33,.024,.009,j%3?0x565364:red)
 }
 for(let j=0;j<5;j++)b(40.22+j*.067,1.055,34.75,.061,.29,.14,j%2?0x486092:0x364467)
 b(40.85,.76,34.499,.43,.14,.08,0xfff5b1)
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=124
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#fff5b1';ctx.fillRect(0,0,384,124)
 ctx.fillStyle='#212221';ctx.font='bold 56px sans-serif';ctx.textAlign='center'
 ctx.fillText('避 難 器 具',192,67)
 ctx.font='bold 23px sans-serif';ctx.fillText('Fire Escape Equipment',192,104)
 const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace
 const sign=new Mesh(new PlaneGeometry(.43,.14),new MeshBasicMaterial({map}))
 sign.rotation.y=Math.PI;sign.position.set(40.85,y+.76,34.457);scene.add(sign)
 b(39.6,1.04,35.2,.32,.37,.25,0x354477)
 b(39.59,1.52,35.57,.39,.28,.06,0x35343a)
 box(40.85,y+.37,34.37,1,.58,1,red,new CylinderGeometry(.079,.089,1,16))
 b(39.82,.78,35.06,1.6,.067,.76,0xd7ccab)
 b(39.64,1.14,35.57,.41,.32,.084,0x323434)
 b(39.64,.95,35.57,.04,.29,.05,frame)
 b(39.68,1.6,37.88,1.22,.92,.04,0xeae6c5)
 for(let j=0;j<9;j++)b(39.1+j*.145,1.6,37.84,.038,.94,.05,stone)
 for(let j=0;j<6;j++)b(39.68,1.15+j*.18,37.84,1.22,.04,.05,stone)
 b(41.18,1.52,36.55,.11,3.04,3.8,white)
wall(43.86,45.66);wall(47.75,48.2)
 for(let j=1;j<=6;j++)b(44.76,.43*j,34.555,1.8,.009,.012,0x77736d)
 for(const [l,r] of [[42.72,43.86],[45.66,47.75]]){
  b((l+r)/2,2.83,34.64,r-l,.42,.16,stone)
  b((l+r)/2,2.415,34.635,r-l,.395,.052,0xc1c7b0)
  for(const h of [2.19,2.61])b((l+r)/2,h,34.63,r-l,.052,.095,frame)
  for(const x of [l,r])b(x,1.31,34.63,.06,2.62,.11,frame)
  b((l+r)/2,.012,34.62,r-l,.024,.19,frame)
 }
 // Fixed frosted panel and an inward-open leaf on the east jamb.
 for(const open of [false,true]){
  function panel(d,h,w,t,c){
   if(open)b(47.68,h,34.68+d,.056,t,w,c)
   else b(45.69+d,h,34.64,w,t,.056,c)
  }
  panel(.482,1.09,.936,2.12,0xbec2a6)
  for(const d of [.021,.943])panel(d,1.09,.055,2.18,frame)
  for(const h of [.044,.6,.94,2.15]){
   if(open)b(47.68,h,35.162,.092,.066,.96,frame)
   else b(46.172,h,34.64,.96,.066,.092,frame)
  }
 }
 b(46.54,1.08,34.577,.13,.035,.081,frame)
 b(47.614,1.05,35.45,.105,.05,.128,frame)
 b(42.91,1.22,34.59,.32,1.91,.055,white)
 for(let j=0;j<9;j++)b(42.91,1.93-j*.134,34.556,.242,.018,.012,j<2?red:0x737476)
 b(44.35,1.51,34.424,.093,3.02,.093,red)
 for(const h of [.47,1.49,2.56])b(44.35,h,34.44,.122,.06,.17,0x8b2431)
 b(44.84,.922,34.422,.76,1.39,.247,0xe6e8e6)
 b(44.84,1.355,34.294,.738,.015,.013,0x747877)
 const button=new CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2)
 for(const x of [44.64,45.04]){
  const d=x<44.8?.132:.076
  box(x,y+1.49,34.28,d,d,.042,red,button)
 }
 b(44.84,1.49,34.274,.045,.095,.026,frame)
 const label=document.createElement('canvas')
 label.width=320;label.height=96
 const c=label.getContext('2d')
 c.fillStyle='#b82734';c.fillRect(0,0,320,96)
 c.fillStyle='white';c.font='bold 73px sans-serif';c.textAlign='center'
 c.fillText('消防栓',160,74)
 const decal=new CanvasTexture(label)
 decal.colorSpace=SRGBColorSpace
 const plate=new Mesh(new PlaneGeometry(.34,.102),new MeshBasicMaterial({map:decal}))
 plate.rotation.y=Math.PI;plate.position.set(44.85,y+1.11,34.283);scene.add(plate)
 for(let i=0;i<6;i++)b(44.85,.99-i*.041,34.284,i%2?.19:.28,.013,.014,i%2?red:0x53657a)
 b(44.84,.74,34.288,.015,1.12,.018,0x9c9990)
 b(44.84,1.91,34.54,.43,.28,.055,white)
 for(const x of [44.74,44.94])b(x,1.93,34.509,.055,.125,.014,x<44.8?red:0x49576a)
 // Visible depth only. No assumption of a through route behind the doors.
 b(43.26,-.034,36.51,9.82,.068,3.88,0x917c62)
 b(43.26,3.06,36.51,9.82,.12,3.88,white)
 b(43.26,1.5,38.4,9.82,3,.1,0xbeb8a5)
 for(const x of [38.39,48.12])b(x,1.5,36.52,.08,3,3.86,white)
 // Visible storage on the far side of the doorway. Keep the
 // sightline across the jamb unobstructed during the return.
 for(const h of [.12,.52,.92,1.32,1.72,2.12])b(41.99,h,38.12,1.4,.041,.42,frame)
 for(let i=0;i<16;i++){
  const x=41.4+i*.081
  b(x,1.525,38.08,.065,.352,.3,[0xdab67c,0x486477,0x96786b,0xb9c5be][i%4])
  b(x,1.94,38.08,.065,.36,.3,[0x67827a,0xc7a38d,0xd8d3c3][i%3])
 }
 for(const h of [2.42,2.55,2.68,2.81])
  for(let j=0;j<17;j++)b(39.11+j*.14,h,38.34,.092,.086,.032,0xf7f6da)
 // 01:57–59. Clear the entrance and keep the desk to one side.
 b(44.36,.38,35.89,.68,.73,1.47,0xb6ab91)
 b(44.36,.77,35.89,.73,.055,1.52,0xd5d3bc)
 for(let j=0;j<4;j++)b(44.36,.18+j*.14,35.146,.56,.012,.019,0x625746)
 b(44.36,1.01,35.62,.052,.47,.057,0x3c3e3d)
 b(44.36,1.21,35.62,.51,.32,.054,0x3c3e3d)
 for(const x of [43.84,45.56,47.16]){
  b(x,.38,36.97,1.24,.73,.63,0xb29e79)
  b(x,.77,36.97,1.33,.054,.73,0xdad3bf)
  b(x,.99,36.94,.062,.4,.07,0x393839)
  b(x,1.18,36.94,.584,.32,.048,0x373839)
  for(let i=0;i<4;i++)b(x+.28,.16+i*.154,36.636,.38,.012,.024,0x635948)
  for(let j=0;j<5;j++)b(x-.51+j*.061,1.02,36.96,.055,.44,.27,j%2?0x59776a:0x888b86)
 }
}

// 123342 01:36.25–01:40. Replace only the first two bays west of
// the third-floor landing. The recesses do not establish a through route.
export const counterCuts=[
 [34.92,38.35,7.443,9.84,34.02,34.49],
 [34.92,38.35,7.443,10.36,34.49,36.42],
 [26.86,39,7.448,8.72,31.81,32.21],
 [37.44,38.98,7.448,8.86,32.21,32.82]
]
export function counterGallery(box,y){
 const b=(x,h,z,w,t,d,c)=>box(x,y+h,z,w,t,d,c)
 const stone=0x9c9990,frame=0xb1b6bb,white=0xe7e5dc,dark=0x555459
 // Solid field-side parapet. Restore the bases of columns intersecting the cut.
 b(32.93,.55,32.016,12.14,1.04,.21,stone)
 b(32.93,1.08,32.016,12.14,.049,.235,0x716d69)
 for(const x of [27.021,32.051,37.082])b(x,.684,32.01,.68,1.272,.4,stone)
 // Shallow open trough on the approach side of the column.
 b(38.13,.107,32.37,1.4,.13,.45,stone)
 for(const z of [32.17,32.57])b(38.13,.25,z,1.4,.35,.06,stone)
 for(const x of [37.46,38.8])b(x,.25,32.37,.06,.35,.36,stone)
 b(38.13,.176,32.37,1.26,.02,.32,0x4e4b46)
 // Two inset entries, high lights and a common pier.
 b(36.635,2.81,34.66,3.43,.30,.20,stone)
 b(36.635,.031,35.39,3.43,.04,2.06,0x8f8982)
 b(36.635,1.49,36.38,3.43,2.94,.08,0x847e72)
 b(36.635,2.91,35.53,3.43,.10,1.76,white)
 for(const x of [35.045,36.55,38.23])b(x,1.45,35.49,.24,2.86,1.85,stone)
 for(const [l,r] of [[35.16,36.43],[36.67,38.11]]){
  const w=r-l,m=(l+r)/2
  for(const x of [l,r])b(x,1.34,34.64,.058,2.65,.13,frame)
  b(m,2.44,34.65,w,.41,.046,0x7d8b87)
  for(const h of [.064,2.218,2.65])b(m,h,34.64,w,.048,.13,frame)
  b(l+.06,1.125,35.27,.061,2.12,1.11,0xb0b4aa)
  b(l+.107,1.08,35.72,.043,.045,.15,dark)
  b(m,.77,36.12,w-.15,1.45,.23,0x605f56)
  b(m,1.7,36.15,w-.21,.42,.13,0x4b504a)
 }
 b(38.67,.86,34.53,.43,.18,.052,frame)
 b(38.67,.86,34.5,.39,.132,.014,0x7cc26e)
 b(38.67,.86,34.49,.24,.029,.011,white)
 for(const s of [-1,1])for(let j=0;j<5;j++)b(38.78-j*.012,.86+s*j*.012,34.489,.022,.022,.012,white)
 // Restore the outer stringer cut away above the door recesses.
 b(36.635,2.58,34.686,3.43,.115,.042,dark)
 b(36.635,2.6,34.576,3.43,.056,.064,0x48474a)
 for(let j=0;j<12;j++)b(35.104+j*.2794,2.53,34.598,.034,.038,.216,dark)
 // Continue the window-side tray through the gap to the landing.
 for(const z of [34.146,34.686])b(39.91,2.58,z,1.82,.115,.042,dark)
 for(let j=0;j<7;j++)b(39.13+j*.255,2.53,34.416,.034,.038,.58,dark)
 for(const z of [34.30,34.45,34.58])b(39.91,2.6,z,1.82,.056,.063,0x48474a)
}
