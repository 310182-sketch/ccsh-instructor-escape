import {platformPost} from './guard-elevation.js'
import * as T from 'three'
// 163307 03:12–03:33. The curtain and the display case are on the
// approach to the fourth-floor bridge. Room use and rear depth are unknown.
export function fourthFront(b,z){
 const trim=0xd4d1c6
 b(-4.7,1.68,z+.12,9.98,3.36,.24,0xa6a198)
 for(const x of [-7.41,-5.13])b(x,1.65,z-.05,.26,3.3,.34,0x968f86)
 for(let i=0;i<27;i++)b(-7.23+i*.074,1.49,z-.057,.075,2.94,.055,i%2?0xb8a69a:0x99887a)
 for(const x of [-7.25,-6.26,-5.27])b(x,1.5,z-.12,.082,3,.098,trim)
 for(const y of [.08,1.13,2.06,2.97])b(-6.26,y,z-.12,2.05,.088,.105,trim)
 b(-5.79,1.64,z-.19,.29,.42,.014,0xe3e7db)
 b(-4.17,2.14,z-.03,1.52,1.04,.065,0x87857c)
 for(const x of [-4.94,-4.17,-3.4])b(x,2.14,z-.081,.05,1.08,.058,trim)
 for(const h of [1.61,2.67])b(-4.17,h,z-.081,1.6,.054,.058,trim)
 b(-.24,2.38,z-.05,.83,.76,.08,0x637480)
 for(const x of [-.64,-.24,.16])b(x,2.38,z-.11,.05,.82,.066,trim)
 for(const x of [-2.02,-1.69])b(x,2.44,z-.11,.14,.14,.19,0xc6b89c)
 b(-1.84,1.61,z-.07,2.97,1.16,.13,0x825e45)
 b(-1.84,1.61,z-.15,2.84,1.03,.036,0xc0aa86)
 for(let i=0;i<7;i++){
  const x=-3.02+i*.39
  b(x,1.62,z-.18,.36,.92,.012,i%2?0xebe6d3:0xd2d9d7)
  b(x,1.96,z-.19,.31,.13,.01,i%3?0xae514c:0x648577)
  for(let j=0;j<6;j++)b(x,1.31+j*.1,z-.19,.26,.018,.01,0x787b78)
 }
 for(const x of [-4.01,-3.34]){
  b(x,.16,z-.39,.65,.068,.63,0x888c8c)
  for(const s of [-1,1])b(x+s*.27,.08,z-.39,.06,.16,.55,0x696e6d)
  for(let j=0;j<6;j++)b(x,.2,z-.63+j*.092,.6,.014,.038,0x525956)
 }
}

// 03:52–04:18. South side is open to Jiankang Road. The solid return
// behind the display cases is distinct from the rail facing the road.
export function fifthLanding(b,edge,scene,y){
 const stone=0xaca69b,rail=0x645476,trim=0xdddcd4
 const post=platformPost
 b(-4.95,.008,38.87,10.46,.016,8.12,0x565657)
 for(let j=0;j<20;j++)b(-4.95,.019,34.92+j*.41,10.46,.005,.012,0x797977)
 for(let j=0;j<25;j++)b(-9.96+j*.41,.019,38.87,.012,.005,8.12,0x797977)
 for(const z of [36.84,39.37,41.78])b(-3.22,3.17,z,1.25,.064,.13,0xfff4dc)
 b(-4.94,3.12,edge-.24,10.63,.58,.49,stone)
 for(const x of [post,.04,-9.9]){
  b(x,1.7,edge-.27,.49,3.4,.53,stone)
  b(x,3.18,38.91,.43,.48,7.9,stone)
 }
 b(-7.84,.54,edge-.14,4.5,1.08,.28,stone)
 b(-2.74,.21,edge-.14,5.61,.42,.28,stone)
 for(const h of [.51,.79,1.11,1.35])b(-2.74,h,edge-.14,5.61,.045,.052,rail)
 for(let i=0;i<9;i++)b(-5.3+i*.64,.88,edge-.14,.039,.93,.045,rail)
 b(.17,.52,41.06,.29,1.04,3.82,stone)
 b(-8.79,1.67,39.52,.19,3.34,6.22,stone)
 const glazing=new T.MeshStandardMaterial({color:0xb2d4d9,transparent:true,opacity:.24,roughness:.12,side:T.DoubleSide,depthWrite:false})
 const pane=new T.PlaneGeometry(2.26,2.28)
 for(const z of [37.74,40.31]){
  const glass=new T.Mesh(pane,glazing)
  glass.rotation.y=Math.PI/2
  glass.position.set(-7.85,y+1.445,z)
  scene.add(glass)
  b(-8.65,1.44,z,.12,2.33,2.31,0x557074)
  for(const h of [.28,2.61])b(-8.29,h,z,.85,.08,2.37,trim)
  for(const s of [-1,1])b(-8.29,1.44,z+s*1.14,.85,2.32,.067,trim)
  for(let j=0;j<10;j++)b(-8.24,.41+(j%3)*.031,z-.95+j*.21,.21,.18,.18,[0x57694d,0xa44842,0xd7b762][j%3])
  for(const s of [-1,1]){
   b(-8.52,1.36,z+s*.46,.13,1.44,.63,0x37434b)
   b(-8.51,2.15,z+s*.46,.14,.18,.36,0xb8b8ae)
  }
  b(-7.89,1.44,z,.042,2.31,.041,trim)
 }
 // 03:59–04:04, the small case and fire riser mark the turn.
 b(-8.79,1.67,36.11,.19,3.34,.62,stone)
 b(-8.62,1.17,36.17,.15,.77,.75,trim)
 b(-8.53,1.17,36.17,.05,.67,.65,0x738689)
 b(-8.62,1.79,36.03,.15,.52,.36,0xe0ded0)
 b(-8.91,.76,35.89,.1,1.52,.1,0xa43e38)
 for(const h of [.63,.76])b(-8.91,h,35.89,.18,.08,.18,0x922e32)
 for(let i=0;i<6;i++)b(-10.17-i*.84,.05,32.29,.064,.009,1.04,[0xd3b346,0xa43c48,0xd17851][i%3])
 b(-9.02,.59,31.66,2.56,1.18,.17,stone)
 b(-9.02,1.2,31.66,2.57,.062,.21,stone)
 b(-8.5,.49,36.18,.21,.72,.2,0x9f3434)
}
