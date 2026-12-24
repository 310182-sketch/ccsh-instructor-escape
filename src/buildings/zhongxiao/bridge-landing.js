// 123342 00:12–24. West-facing doorway and adjacent wall on 2F only.
// The recess is visual depth, not evidence of a route into the room.
import {CylinderGeometry,Mesh,MeshStandardMaterial,CanvasTexture,RepeatWrapping,DoubleSide,PlaneGeometry,TorusGeometry} from 'three'
const darkSteel=0x393939
export const entryCut=[15.6,17.46,3.735,6.88,37.45,38.98]
export function secondLanding(b,box,y){
 const wall=0x9c9990,trim=0xb1b6bb,pipe=0x9d232e,white=0xe7e5dc
 b(15.82,1.65,35.845,.24,3.3,3.21,wall)
 b(15.82,1.65,39.83,.24,3.3,1.70,wall)
 b(15.82,3.05,38.215,.24,.5,1.53,wall)
 for(let i=1;i<=6;i++)b(15.695,i*.47,39.83,.015,.009,1.70,0x736f68)
 // Perforated strip beyond the short wall to the right of the door.
 for(let i=0;i<=5;i++)b(15.82,1.78,40.68+i*.103,.21,2.5,.04,wall)
 for(let i=0;i<=24;i++)b(15.82,.56+i*.101,40.94,.21,.04,.55,wall)
 for(const z of [37.45,38.215,38.98])b(15.69,1.41,z,.13,2.82,.057,trim)
 for(const h of [.037,2.14,2.79])b(15.69,h,38.215,.13,.072,1.58,trim)
 b(15.72,2.46,38.215,.05,.58,1.46,0x575550)
 b(15.72,1.08,37.84,.05,2.1,.73,0x4a5554)
 for(let i=0;i<16;i++){
  b(15.67,2.47,37.51+i*.094,.036,.56,.026,0x8e8e82)
  b(15.67,1.06,37.5+i*.044,.036,2.04,.015,0x91918a)
 }
 b(15.635,1.02,37.84,.05,.085,.74,trim)
 b(15.62,1.55,37.86,.025,.57,.32,0xca3669)
 for(let i=0;i<6;i++)b(15.602,1.74-i*.07,37.86,.015,.032,.079,0x562641)
 b(16.6,.02,38.215,1.76,.04,1.54,0x766858)
 b(16.6,2.69,38.215,1.76,.08,1.54,wall)
 for(const z of [37.49,38.94])b(16.6,1.34,z,1.76,2.68,.08,0x635b52)
 b(17.42,1.34,38.215,.08,2.68,1.54,0x38332e)
 b(17.17,.51,38.3,.36,1.02,1.1,0x302b28)
 b(17.34,1.66,38.58,.05,.51,.51,0x5f5445)
 // Board with a separate header and alternating rows of crests.
 b(15.615,1.04,36.4,.14,2.03,2.06,white)
 for(let j=0;j<5;j++)for(let i=0;i<6;i++){
  const z=35.55+i*.34,h=.26+j*.342,odd=(i+j)%2
  b(15.539,h,z,.022,.343,.34,odd?0xe2e2e3:0x856897)
  for(let n=0;n<4;n++)b(15.523,h-.04+n*.029,z,.012,.029,.032+n*.034,odd?0x7a6085:0xe8e2e9)
 }
 b(15.53,1.925,36.4,.022,.04,1.03,0x67596a)
 b(15.54,1.62,34.33,.1,3.24,.1,pipe)
 for(const h of [.37,1.26,2.35])b(15.54,h,34.33,.14,.065,.16,0x5f5152)
 b(15.55,1.12,34.93,.245,1.37,.79,white)
 b(15.42,1.49,34.93,.025,.016,.76,trim)
 for(const z of [34.71,35.15])b(15.405,1.65,z,.052,.113,.113,pipe)
 b(15.416,1.31,34.93,.025,.06,.33,pipe)
 const pot=new CylinderGeometry(.194,.142,.61,14)
 for(const z of [34.46,35.36,38.94]){
  box(15.14,y+.32,z,1,1,1,z>38?white:pipe,pot)
  for(let i=0;i<14;i++)b(15.14+.157*Math.sin(i*2.4),.62+.032*i,z+.15*Math.cos(i*2.4),.124,.206,.142,i%3?0x376438:0x56804c)
 }
 // The chairs face the tables, clear of the turn into the corridor.
 const top=new CylinderGeometry(.42,.42,.035,28),seat=new CylinderGeometry(.195,.195,.04,18)
 const chairBack=new CylinderGeometry(.223,.202,.31,16,1,true,-Math.PI*.38,Math.PI*.76)
 const flowerpot=new CylinderGeometry(.094,.065,.132,12)
 for(const z of [32.98,35.08]){
  const x=12.18
  box(x,y+.746,z,1,1,1,0x393636,top)
  box(x,y+.83,z,1,1,1,0xb69879,flowerpot)
  for(let i=0;i<6;i++)b(x+.057*Math.sin(i),.92,z+.057*Math.cos(i),.058,.091,.075,0x476436)
  b(x,.38,z,.065,.74,.065,0x414345)
  for(const s of [-1,1]){
   b(x,.05,z+s*.18,.54,.038,.036,darkSteel)
   const cz=z+s*.645
   box(x,y+.436,cz,1,1,1,darkSteel,seat)
   box(x,y+.66,cz,1,1,1,0x716555,chairBack.clone().rotateY(s<0?Math.PI:0))
   for(const dx of [-.13,.13])for(const dz of [-.12,.12])b(x+dx,.22,cz+dz,.025,.44,.025,darkSteel)
   for(const dx of [-.18,.18])b(x+dx,.55,cz+s*.053,.026,.26,.026,darkSteel)
  }
 }
 b(13.12,.013,33.68,3.36,.019,.35,wall)
 for(let i=0;i<14;i++)b(11.54+i*.3,.005,36.49,.008,.009,5.29,0x626164)
 for(let i=0;i<18;i++)b(13.56,.005,33.91+i*.3,4.3,.009,.008,0x626164)
}

// 00:04 and 00:14 show the folded ends and the perforated sheet below.
export function bridgeRails(scene,y,west,east,north,south,panelOnly=false){
 const mid=(west+east)/2,length=east-west
 const steel=new MeshStandardMaterial({color:0xbebabb,metalness:.44,roughness:.29})
 const tube=new CylinderGeometry(.022,.022,length-.38,12).rotateZ(Math.PI/2)
 const turn=new TorusGeometry(.137,.022,8,20,Math.PI).rotateZ(-Math.PI/2)
 function add(shape,material,x,h,z){
  const mesh=new Mesh(shape,material)
  mesh.position.set(x,y+h,z)
  scene.add(mesh)
 }
 if(!panelOnly)for(const [z,side] of [[north,1],[south,-1]]){
  const inner=z+side*.085
  for(const h of [.584,.858])add(tube,steel,mid,h,inner)
  add(turn,steel,east-.19,.721,inner)
  add(turn.clone().rotateY(Math.PI),steel,west+.19,.721,inner)
 }
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=64
 const context=canvas.getContext('2d')
 context.fillStyle='white';context.fillRect(0,0,64,64)
 context.fillStyle='black'
 for(const i of [16,48])for(const j of [16,48]){
  context.beginPath();context.arc(i,j,10,0,2*Math.PI);context.fill()
 }
 const alphaMap=new CanvasTexture(canvas)
 alphaMap.wrapS=alphaMap.wrapT=RepeatWrapping
 alphaMap.repeat.set(230,18)
 const panel=new MeshStandardMaterial({color:0x9985ad,side:DoubleSide,alphaMap,alphaTest:.73})
 add(new PlaneGeometry(length,.86),panel,mid,.48,south-.008)
}
