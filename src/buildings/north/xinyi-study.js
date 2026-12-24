// 100416, 06:04–06:32. Only the second floor has been traced here.
import {Matrix4,Mesh,PlaneGeometry,CanvasTexture,MeshStandardMaterial,SRGBColorSpace,TorusGeometry} from 'three'
const wood=0xc49b77,edge=0xe3bd94,steel=0x989996,ivory=0xe4e1d7,dark=0x353433
const shelf={x:11.60,from:-37.65,to:-30.94,height:2.684}
const colors=[0xeec851,0xe9e7db,0xd87539,0x94b0c6,0x37383b]
// 06:17–30. Coordinates are chair centres. The direction points toward the backrest.
const cross={x:9.05,z:-33.21,w:2.40,d:1.08}
const stem={x:cross.x,z:cross.z-cross.d/2-1.36,w:1.12,d:2.72}
const tables=[cross,stem]
const chairs=[
 [7.57,-32.33,-1,0,1],
 [8.45,-32.41,0,1,1],[9.65,-32.41,0,1,1],
 [10.45,-32.95,1,0,2],[10.44,-33.52,1,0,0],
 [7.67,-33.31,-1,0,0],
 [8.26,-34.09,-1,0,2],[8.26,-34.99,-1,0,4],[8.26,-35.93,-1,0,2],
 [9.87,-34.08,1,0,3],[9.87,-35.03,1,0,0],[9.87,-35.94,1,0,0],
 [8.76,-36.71,0,-1,0],[9.41,-36.71,0,-1,0]
]
// 06:29.5–31.5. The grey leaves are seen edge-on beside the frosted panel.
const dividerXs=[7.08,7.77,8.46,9.15]
const dividerNear=-37.31,dividerFar=-38.07
export function studyBlocked(x,z){
 if(z>dividerFar-.25&&z<dividerNear+.25&&x<9.53){
  for(const edge of dividerXs)if(Math.abs(x-edge)<.29)return true
 }
 if(x<6.75||x>14.13||z< -38.16||z> -29.04)return false
 if(z> -29.75&&x<12.1&&(x<7.064||x>7.47))return true
 if(z< -37.48&&x<12.14&&(x<10.26||x>11.14))return true
 if(x>11.12&&x<12.09&&z>shelf.from-.26&&z<shelf.to+.26)return true
 if(x>7.95&&x<11.15&&z> -30.22)return true
 if((x<7.17&&z< -30.45)||(x<7.76&&z< -31.04))return true
 for(const table of tables){
  if(Math.abs(x-table.x)<table.w/2+.25&&Math.abs(z-table.z)<table.d/2+.25)return true
 }
 for(const seat of chairs){
  if(Math.abs(x-seat[0])<.47&&Math.abs(z-seat[1])<.47)return true
 }
 return x>13.03&&z< -35.6&&z> -36.98
}

export function xinyiStudy(b,scene,y){
 const box=(x,h,z,w,t,d,c)=>b(x,y+h,z,w,t,d,c)
 // The open door swings inward alongside the west wall.
 box(7.26,.003,-29.418,.964,.006,.11,steel)
 // 06:04–06. A glazed transom shares the head of the door frame.
 box(7.265,2.717,-29.414,.908,.726,.046,0x445463)
 box(7.265,3.105,-29.42,1.032,.054,.17,steel)
 for(const x of [6.825,7.705])box(x,2.717,-29.365,.024,.726,.034,edge)
 box(7.265,2.373,-29.365,.9,.026,.034,edge)
 for(const x of [6.78,7.75])box(x,1.56,-29.43,.065,3.12,.16,steel)
 box(7.26,2.32,-29.43,1.01,.068,.16,steel)
 // 06:20.8. The wall returns to the board behind the open door.
 box(6.853,1.565,-30.08,.025,3.13,1.34,0xd9b02c)
 box(6.874,.067,-30.07,.04,.134,1.32,dark)
 box(6.903,2.665,-30.05,.096,.57,.56,ivory)
 box(6.954,2.665,-30.05,.012,.506,.496,0xbfb9a7)
 box(6.968,2.64,-29.879,.023,.062,.021,0xc79525)
 box(6.876,1.126,-30.55,.035,.114,.12,ivory)
 box(6.904,1.14,-29.97,.065,2.28,.99,0x76675c)
 for(const z of [-30.39,-29.55])box(6.947,1.14,z,.022,2.04,.022,edge)
 for(const h of [.12,2.16])box(6.947,h,-29.97,.022,.022,.86,edge)
 box(6.996,1.03,-30.3,.102,.058,.058,steel)
 box(9.67,.223,-29.78,2.44,.446,.521,wood)
 box(9.67,.457,-29.78,2.44,.034,.54,edge)
 for(const x of [9.05,10.28])box(x,.476,-29.78,.008,.004,.54,dark)
 box(10.63,.489,-29.76,.286,.024,.209,0x7a323b)
 // One frame through the wall, shared by the gallery and the study.
 const left=7.96,right=11.33,width=right-left,mid=(left+right)/2,bay=width/4
 const tile=0xd8d2c2,joint=0x807e78
 box(mid,.517,-29.25,width,1.034,.27,tile)
 box(mid,1.023,-29.225,width,.052,.322,tile)
 box(mid,2.872,-29.316,width,.45,.15,tile)
 for(let i=1;i<=12;i++)box(mid,i*.078,-29.111,width,.006,.01,joint)
 for(let i=0;i<6;i++)box(mid,2.66+i*.078,-29.237,width,.006,.01,joint)
 for(let x=left+.228;x<right;x+=.228){
  box(x,.52,-29.111,.005,1.04,.01,joint)
  box(x,1.051,-29.177,.005,.005,.224,joint)
  box(x,2.87,-29.237,.005,.44,.01,joint)
 }
 box(mid,.045,-29.104,width,.09,.028,0x827d74)
 box(mid,.005,-29.015,width,.01,.145,0x9c9990)
 for(const h of [1.076,2.214,2.278,2.648])box(mid,h,-29.287,width,.046,.145,steel)
 for(let j=0;j<=4;j++)box(left+j*bay,1.86,-29.287,.044,1.61,.145,steel)
 for(let j=0;j<4;j++){
  const x=left+(j+.5)*bay
  box(x,1.647,-29.285,bay-.044,1.10,.046,0x445463)
  // Top-hung vent. Swing its rails and glazing together around the same hinge.
  const hinge=new Matrix4().makeTranslation(0,y+2.625,-29.27)
   .multiply(new Matrix4().makeRotationX(j===1?-.31:0))
   .multiply(new Matrix4().makeTranslation(0,-y-2.625,29.27))
  function vent(u,h,w,t,c){
   const [m]=box(u,h,-29.27,w,t,.043,c)
   m.premultiply(hinge)
  }
  vent(x,2.46,bay-.10,.276,0x445463)
  for(const side of [-1,1])vent(x+side*(bay/2-.04),2.46,.032,.33,steel)
  for(const h of [2.312,2.607])vent(x,h,bay-.05,.03,steel)
 }
 // Narrow tiled jamb and the four fasteners beside the transom.
 for(const x of [7.824,7.914])for(const h of [2.33,2.51])box(x,h,-29.138,.017,.017,.023,dark)
 // Full-height chalk wall. Procedural chalk marks, no source pixels.
 const c=document.createElement('canvas');c.width=1024;c.height=432
 const g=c.getContext('2d')
 g.fillStyle='#302f2d';g.fillRect(0,0,c.width,c.height)
 let seed=190
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 // Clusters of chalk, interrupted by erasure bands and larger numerals.
 for(let j=0;j<14;j++)for(let i=0;i<39;i++){
  const u=i*26+6,v=j*29+12
  if(rnd()<.23)continue
  g.strokeStyle=rnd()<.2?'#ead69f80':'#e8e6d773'
  g.lineWidth=.6+rnd()*1.8
  g.beginPath();g.moveTo(u,v)
  for(let a=0;a<6;a++)g.lineTo(u+rnd()*22,v+rnd()*22)
  g.stroke()
 }
 for(let i=0;i<3200;i++){
  g.strokeStyle=i%5?'#deddd23b':'#ffdf883a'
  const x=rnd()*1024,v=rnd()*432
  g.beginPath();g.moveTo(x,v);g.lineTo(x+rnd()*20-7,v+rnd()*22-11);g.stroke()
 }
 g.fillStyle='#eee4bcad';g.font='46px sans-serif'
 for(const [s,x,v] of [['10',192,71],['44  16',425,172],['EVENT',536,242]])g.fillText(s,x,v)
 const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace
 const board=new Mesh(new PlaneGeometry(6.69,2.94),new MeshStandardMaterial({map}))
 board.rotation.y=Math.PI/2;board.position.set(6.855,y+1.55,-34.14);board.receiveShadow=true;scene.add(board)
 for(const z of [-30.665,-37.59])box(6.86,1.567,z,.055,3.134,.237,0xdcb82e)
 box(6.89,1.65,-32.42,.09,.34,1.66,0xd8af34)
 box(7.06,.435,-34.13,.404,.065,5.91,dark)
 for(const z of [-31.46,-33.85,-36.82])box(7.06,.214,z,.35,.427,.05,steel)
 box(7.37,.357,-31.58,.044,.71,.044,ivory)
 box(7.37,.03,-31.58,.36,.06,.36,ivory)
 // Open wire guard and static blades, all facing the table.
 for(const [r,t] of [[.248,.009],[.173,.003],[.09,.004]]){
  const ring=new Mesh(new TorusGeometry(r,t,5,40),new MeshStandardMaterial({color:steel}))
  ring.rotation.y=Math.PI/2;ring.position.set(7.427,y+.77,-31.58);scene.add(ring)
 }
 for(let i=0;i<16;i++){
  const [bar]=box(7.427,.77,-31.58,.005,.49,.004,steel)
  bar.makeRotationX(i*Math.PI/16).scale({x:.005,y:.49,z:.004}).setPosition(7.427,y+.77,-31.58)
 }
 for(let i=0;i<3;i++){
  const a=i*2*Math.PI/3
  const [blade]=box(7.37,.77,-31.58,.021,.18,.079,0xa29c87)
  blade.makeRotationX(a).scale({x:.021,y:.18,z:.079}).setPosition(7.37,y+.77+.126*Math.cos(a),-31.58+.126*Math.sin(a))
 }
 box(7.38,.77,-31.58,.129,.087,.087,ivory)
 box(7.115,.754,-32.384,.45,.044,.86,0xc7c2ae)
 for(const dz of [-.36,.36])for(const x of [6.951,7.281])box(x,.367,-32.384+dz,.025,.734,.025,dark)
 // T-shaped work surface and seats, leaving the east aisle clear.
 for(const {x,z,w,d} of tables){
  box(x,.751,z,w,.044,d,0xcac5af)
  for(const side of [-1,1])for(const end of [-1,1]){
   box(x+side*(w/2-.107),.365,z+end*(d/2-.107),.047,.73,.047,ivory)
  }
  for(const side of [-1,1]){
   box(x+side*(w/2-.107),.705,z,.037,.048,d-.192,ivory)
   box(x,.705,z+side*(d/2-.107),w-.192,.048,.037,ivory)
  }
  // Separate leaves, two recessed utility panels on each arm.
  const across=w>d
  box(x,.774,z,across?.006:w,.002,across?d:.006,0x887e6b)
  for(const f of [-.25,.25]){
   const a=x+(across?w*f:0),v=z+(across?0:d*f)
   box(a,.776,v,across?.30:.115,.006,across?.115:.30,ivory)
   box(a,.78,v,across?.245:.022,.003,across?.022:.245,steel)
   for(const k of [-1,1])box(a+(across?.124*k:0),.782,v+(across?0:.124*k),.017,.006,.017,dark)
  }
 }
 for(const [cx,cz,dx,dz,n] of chairs){
  const color=colors[n]
  // Local u spans the seat. v runs from the front toward the back.
  function part(u,h,v,w,t,d,c){
   return box(cx+dx*v-dz*u,h,cz+dz*v+dx*u,dx?d:w,t,dx?w:d,c)
  }
  part(0,.444,0,.418,.044,.42,color)
  for(const side of [-1,1]){
   part(.18*side,.523,.193,.023,.224,.023,steel)
   part(.17*side,.023,0,.023,.023,.36,steel)
   for(const end of [-1,1])part(.17*side,.221,end*.17,.023,.442,.023,steel)
  }
  part(0,.68,.204,.282,.265,.036,color)
  for(const side of [-1,1])part(side*.174,.665,.192,.067,.235,.035,color)
 }
 // Clip the two families of diagonals to a common rectangular frame.
 const {from,to,height,x}=shelf,pitch=height/4,span=(to-from)/pitch
 box(x,height/2,(from+to)/2,.024,height,to-from,0x855c41)
 for(const z of [from,to]){
  box(x,height/2,z,.435,height,.048,ivory)
  box(x,height/2,z,.4,height-.14,.052,0xa8aaa3)
 }
 for(const side of [-1,1]){
  const face=x+side*.218
  for(const z of [from,to])box(face,height/2,z,.036,height,.065,edge)
  for(const h of [.03,height])box(face,h,(from+to)/2,.035,.061,to-from,edge)
 }
 for(const h of [.027,height])box(x,h,(from+to)/2,.43,.054,to-from,wood)
 for(const s of [-1,1])for(let i=-Math.ceil(span);i<=Math.ceil(span)+4;i++){
  const a=Math.max(0,Math.min(-i/s,(4-i)/s)),d=Math.min(span,Math.max(-i/s,(4-i)/s))
  if(d<=a)continue
  const h=(i+s*(a+d)/2)*pitch,z=from+(a+d)/2*pitch,len=(d-a)*pitch*Math.SQRT2
  const [m]=box(x,h,z,.42,.034,len,wood)
  m.makeRotationX(-s*Math.PI/4).scale({x:.42,y:.034,z:len}).setPosition(x,y+h,z)
  for(const side of [-1,1]){
   const [rim]=box(x,h,z,.021,.039,len,0xf1cb9a)
   rim.makeRotationX(-s*Math.PI/4).scale({x:.021,y:.039,z:len}).setPosition(x+side*.215,y+h,z)
  }
 }
 // A single diamond is one pitch across. Align each insert with an
 // empty cell between the diagonals rather than their intersection.
 const side=pitch/Math.SQRT2-.037
 for(const [i,j,color] of [[1,2.5,0x84c4cb],[3,1.5,0x83c9cd],[5,2.5,0x96baba],[6.5,1,0x84c4cb],[8,1.5,0x83c9cd],[9.5,3,0x84c4cb]]){
  const [m]=box(x,0,0,.047,side,side,color)
  m.makeRotationX(Math.PI/4).scale({x:.047,y:side,z:side}).setPosition(x,y+j*pitch,from+i*pitch)
 }
 // 06:30–32. Frosted sidelight at the left of the clear opening,
 // the end of the diamond shelf and its jamb at the right.
 // No continuous glazing behind these strips. The lobby remains visible through the gaps.
 const centerZ=(dividerNear+dividerFar)/2,depth=dividerNear-dividerFar
 for(const u of dividerXs){
  box(u,.344,centerZ,.051,.62,depth,0xa6a5a0)
  box(u,1.375,centerZ,.052,1.442,depth,0x555755)
  box(u,2.516,centerZ,.051,.84,depth,0xbebeb9)
  for(const z of [dividerNear,dividerFar])box(u,1.483,z,.062,2.906,.026,ivory)
  for(const h of [.04,2.91])box(u,h,centerZ,.061,.035,depth,steel)
 }
 for(const z of [dividerNear+.009,dividerFar-.009])box(8.16,.006,z,2.73,.012,.039,steel)
 // The pale frame has broad translucent horizontal bands, not full-width metal bars.
 for(const u of [9.53,10.028])box(u,1.47,-37.78,.048,2.94,.15,ivory)
 for(const h of [.055,2.91])box(9.779,h,-37.78,.475,.065,.145,ivory)
 for(const [bottom,top,c] of [[.0875,1.10,0xabb2ad],[1.10,1.16,0xd0d4ce],[1.16,1.69,0xc3c6be],
   [1.69,1.76,0xe0ded2],[1.76,2.20,0xc4c6be],[2.20,2.27,0xdadbd4],[2.27,2.878,0xb3b9b9]]){
  box(9.779,(bottom+top)/2,-37.78,.451,top-bottom,.043,c)
 }
 box(11.39,1.48,-37.78,.059,2.96,.126,steel)
 box(11.621,1.47,-37.748,.43,2.94,.17,0x95979a)
 box(10.707,.004,-37.78,1.302,.008,.12,steel)
 box(9.34,3.029,-37.78,5.03,.278,.14,ivory)
 for(const z of [-30.24,-33.59,-36.97])box(10.39,2.941,z,7.18,.39,.225,ivory)
 for(const x of [8.04,10.46]){
  for(const z of [-31.12,-34.72]){
   box(x,3.114,z,1.62,.088,.29,steel)
   box(x,3.064,z,1.53,.018,.23,0xfff9db)
  }
 }
 for(const x of [12.49,13.42]){
  box(x,3.034,-33.61,.039,.041,7.92,steel)
  for(let i=0;i<7;i++)box(x,2.946,-30.53-i,.092,.145,.092,0xfff3cc)
 }
 box(13.94,.075,-33.6,.068,.15,8.4,dark)
}
