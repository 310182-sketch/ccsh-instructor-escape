import * as T from 'three'

// 100912 #409–430. The return beside the opening has a short stack
// of hollow blocks. Keep both the stack and the chair off the path.
export function fourthAbutment(b){
 const rock=0x9c9990
 // #405–409. The tall plant is in front of the pier, not inside it.
 const pot=new T.CylinderGeometry(.167,.123,.39,16)
 const leaf=new T.SphereGeometry(.5,7,5)
 for(const [x,z,h] of [[11.84,32.96,.58],[12.11,32.61,.79],[12.49,32.33,1.64],[15.97,32.48,1.08]]){
  b(x,.2,z,1,1,1,0x723d34,pot)
  b(x,h/2+.18,z,.032,h-.36,.032,0x645343)
  for(let j=0;j<17;j++){
   const a=j*2.4
   b(x+.133*Math.cos(a),.41+(h-.41)*j/16,z+.143*Math.sin(a),.167,.147,.154,j%2?0x486e3a:0x355830,leaf)
  }
 }
 // Freestanding rack at the east end of the uninterrupted guard.
 for(const x of [14.53,15.81]){
  b(x,.61,32.14,.031,1.22,.031,0x393738)
  b(x,.061,32.14,.185,.12,.234,0x66635b)
 }
 b(15.17,1.22,32.14,1.32,.034,.04,0x373839)
 for(let j=0;j<5;j++){
  const x=14.68+j*.245
  b(x,.61,32.18,.024,1.20,.024,0xbcb7ac)
  for(let i=-2;i<=2;i++){
   const h=.21+.03*((i+j+2)%3)
   b(x+i*.042,1.24-h/2,32.18,.04,h,.096,j%2?0x82776d:0x777470)
  }
 }
 for(let j=0;j<3;j++){
  const x=11.86+j*.012,y=.095+.187*j,z=36.46
  for(const s of [-1,1])b(x,y+s*.078,z,.264,.032,.438,rock)
  for(const t of [-.199,0,.199])b(x,y,z+t,.264,.126,.04,rock)
  for(const t of [-.1,.1])b(x-.082,y,z+t,.008,.124,.151,0x3c3834)
 }
 for(let i=0;i<3;i++)b(12.21,.055+.09*i,36.5,.24-i*.04,.093,.19,0x827867)
 // Hanging pot and stand, red cylinder and squeegees against the north rail.
 b(12.12,1.22,31.776,.028,.225,.182,0x555555)
 b(12.12,1.12,31.87,.242,.184,.21,0x966f58)
 for(let i=0;i<8;i++)b(12.12+.105*Math.sin(i),1.23+i*.009,31.87+.092*Math.cos(i),.111,.096,.111,0x45613b)
 b(12.76,.35,32.26,.165,.66,.175,0xa32f2c)
 b(12.76,.706,32.26,.186,.05,.074,0x434542)
 for(const x of [15.93,16.2]){
  b(x,.714,32.25,.026,1.38,.028,0x746154)
  b(x,.051,32.25,.269,.086,.139,0x484646)
 }
 // #414. Store the wheeled stand alongside the road-side opening.
 for(const x of [14.99,15.45]){
  for(const z of [39.96,40.58]){
   b(x,.113,z,.068,.167,.095,0x363839)
   b(x,.644,z,.028,.98,.028,0xb1b6bb)
  }
  b(x,1.133,40.27,.034,.032,.646,0xb1b6bb)
 }
 for(const h of [.205,.749])b(15.22,h,40.27,.54,.052,.688,0xb1b6bb)
 b(15.22,.396,40.27,.46,.33,.55,0xdedbd1)
}

// #425–454. The open grating on the court side is beyond the inner
// railing. Project the narrow bars locally; they are thinner than a
// pixel in the campus-wide directional shadow map.
export function fourthSpan(b,scene,y,left,right,north,south){
 const length=right-left,mid=(left+right)/2
 for(let j=0;j<6;j++)b(mid,.014,north-.18-j*.31,length,.039,.045,0x9182ad)
 for(let i=0;i<=20;i++)b(left+length*i/20,.013,north-.965,.048,.042,1.86,0x897c9e)
 const points=[]
 function strip(x,z,u,v,w){
  const f=w*.5/Math.hypot(x-u,z-v),dx=(z-v)*f,dz=(u-x)*f
  const p=[[x+dx,z+dz],[x-dx,z-dz],[u-dx,v-dz],[u+dx,v+dz]]
  for(const j of [0,1,2,0,2,3])points.push(p[j][0],y+.003,p[j][1])
 }
 const project=h=>[51*h/112,72*h/112]
 for(let j=0;j<=9;j++){
  const x=left+j*length/9,[dx,dz]=project(1.12)
  if(x-dx>left)strip(x,south,x-dx,south-dz,.036)
 }
 for(let i=1;i<=5;i++){
  const [dx,dz]=project(.22+(i-1)*.225)
  strip(left,south-dz,right-dx,south-dz,.027)
 }
 for(let j=1;j<=10;j++){
  const x=left+j*length/10
  const a=.46*51/72,d=Math.min(3.5*51/112,x-left)
  strip(x-a,south,x-d,south+.46-d*72/51,.062)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const shade=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x2a2031,transparent:true,opacity:.33,depthWrite:false,side:T.DoubleSide}))
 scene.add(shade)
}
