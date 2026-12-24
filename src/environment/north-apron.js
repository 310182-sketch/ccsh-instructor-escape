import * as T from 'three'

const seats={x:-25.86,z:-16.53}
const treeX=seats.x-.14,treeZ=-15.19
const treeFork=sign=>new T.Vector3(treeX+sign*.48,2.73,treeZ+.09+sign*.19)

// 140832 149–153,174 and 121318 5–10. Map onto the existing sloping
// triangles so the finish and the walking grade share the same surface.
export function northApron(scene,grade,box,block,limb,crown){
 const c=document.createElement('canvas')
 c.width=2048;c.height=256
 const g=c.getContext('2d')
 g.scale(c.width/86.5,c.height/7.9)
 g.translate(47.5,22)
 g.fillStyle='#afa18a';g.fillRect(-47.5,-22,86.5,7.9)
 const approach=g.createLinearGradient(-37,0,-27,0)
 approach.addColorStop(0,'#888377');approach.addColorStop(1,'#afa18a')
 g.fillStyle=approach;g.fillRect(-47.5,-22,20.5,7.9)
 // 04:38–45. Soil between the steps and a narrow brick walk.
 g.fillStyle='#ae967f';g.fillRect(-24.1,-18.47,30.8,1.54)
 g.fillStyle='#816856'
 for(let j=0;j<9;j++){
  const z=-18.47+j*.171
  g.fillRect(-24.1,z,30.8,.014)
  for(let i=0;i<90;i++)g.fillRect(-24.1+i*.34+j%2*.17,z,.014,.17)
 }
 for(const x of [-17.68,-9.7,-1.38]){
  g.fillStyle='#b99278';g.fillRect(x,-22,2.1,3.54)
  g.fillStyle='#96715d'
  for(let i=0;i<19;i++)g.fillRect(x,-22+i*.184,2.1,.015)
 }
 // 04:42–45. Backless slatted bench between the trees, parallel
 // to the steps. Both supports follow the grade below the level seat.
 const bx=-6.5,bz=-20.24,seat=grade(bx,bz)+.43
 for(const dz of [-.135,0,.135])box(bx,seat,bz+dz,1.86,.048,.118,0x8a553c)
 for(const dx of [-.68,.68]){
  box(bx+dx,seat-.049,bz,.074,.05,.402,0x3d4744)
  for(const dz of [-.124,.124]){
   const base=grade(bx+dx,bz+dz)-.018
   box(bx+dx,(base+seat-.074)/2,bz+dz,.067,seat-.074-base,.061,0x3d4744)
  }
 }
 block(bx,bz,1.86,.39)
 // 04:34–37. Concrete ends before the stools. The brick strip
 // continues past it between the bare soil and the covered pit.
 const west=-23.58,width=1.64
 g.fillStyle='#999486';g.fillRect(-28.85,-22,west+28.85,3.68)
 g.fillStyle='#b29a78';g.fillRect(-28.66,-18.32,west+28.66,4.22)
 g.fillStyle='#ad8971';g.fillRect(west,-22,width,7.9)
 g.fillStyle='#765740'
 for(let j=0;j<49;j++){
  const z=-22+j*.16
  g.fillRect(west,z,width,.018)
  for(let i=0;i<5;i++)g.fillRect(west+(i+j%2*.5)*width/5,z,.021,.16)
 }
 // Two flush drain lids and paired lifting slots. Follow the existing
 // slope so there is no step in the route or floating metal edge.
 function insert(x,z,w,d,h,color){
  const thickness=Math.max(.018,h+.004)
  const [m]=box(x,grade(x,z)+h-thickness/2,z,w,thickness,d,color)
  m.elements[9]=grade(x,z+d/2)-grade(x,z-d/2)
 }
 for(const z of [-18.81,-19.62]){
  const x=west-.55
  insert(x,z,.39,.81,.008,0x585550)
  insert(x,z,.365,.786,.011,0x848078)
  for(const dz of [-.29,.19,.29])insert(x,z+dz,.155,.027,.015,0x332e27)
 }
 // 04:41–44. Shallow borders end at the transverse brick paths.
 for(const [l,r] of [[-21.94,-17.68],[-15.58,-9.7]]){
  g.fillStyle='#ae9571';g.fillRect(l,-21.31,r-l,2.84)
  for(const x of [l+.035,r-.035])insert(x,-19.89,.07,2.84,.04,0x80745e)
 }
 g.fillStyle='#989080';g.fillRect(-21.94,-22,12.24,.69)
 for(let i=0;i<8;i++){
  const x=-21.18+i*1.53
  insert(x,-21.51,.69,.33,.007,0x6c6963)
  insert(x,-21.51,.665,.31,.01,0xa39a8a)
  for(const dx of [-.245,.16,.245])insert(x+dx,-21.51,.021,.14,.014,0x47433e)
 }
 let n=651
 const random=()=>((n=n*16807%2147483647)/2147483647)
 for(let i=0;i<32000;i++){
  g.fillStyle=i%2?'#52494125':'#ebe4c827'
  g.fillRect(random()*86.5-47.5,-22+random()*7.9,.04+random()*.13,.07)
 }
 for(const x of [-44,-31,-26,-20,-12,0,9,18,26,32]){
  const shade=g.createRadialGradient(x,-22,0,x,-22,4)
  shade.addColorStop(0,'#322c20a1');shade.addColorStop(1,'#322c2000')
  g.fillStyle=shade;g.fillRect(x-4,-22,8,4)
 }
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const plane=new T.PlaneGeometry(86.5,7.9).rotateX(-Math.PI/2)
 const pos=plane.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,grade(-3,pos.getZ(i)-18.05))
 plane.computeVertexNormals()
 const surface=new T.Mesh(plane,new T.MeshStandardMaterial({map:tex}))
 surface.position.set(-4.25,.003,-18.05);surface.receiveShadow=true
 scene.add(surface)

 // Carry the finish around the west wing on the sloping apron.
 const strip=new T.PlaneGeometry(2.1,21.3).rotateX(-Math.PI/2)
 const vertices=strip.attributes.position
 for(let i=0;i<vertices.count;i++)vertices.setY(i,grade(-48.55+vertices.getX(i),-5))
 strip.computeVertexNormals()
 const edge=new T.Mesh(strip,new T.MeshStandardMaterial({color:0x888377}))
 edge.position.set(-48.55,.003,-3.45);edge.receiveShadow=true;scene.add(edge)

 // Lower forks partly obscure the first-floor gallery in both views.
 for(const x of [-44,-31,-20,-12,0,9,18,26]){
  for(const s of [-1,1]){
   const end=new T.Vector3(x+s*1.58,6.55+Math.sin(x+s),(x<=-31?-17.6:-21.6)+s*.61)
   limb(new T.Vector3(x===-44?-42.77:x,3.75,x===-44?-14.91:x===-31?-16.21:x<=0?-20.19:-22),end,.154)
   crown(end.x,end.y,end.z,1.87)
  }
 }
 // 140832 frames 150–151 and 100416 04:14. East-facing curve.
 const cx=-32.04,cz=-16.86,rx=3.34,rz=1.54
 function bed(inset,height,color){
  const outline=new T.Shape()
  outline.absellipse(cx+inset,-cz,rx-2*inset,rz-inset,-Math.PI/2,Math.PI/2)
  outline.closePath()
  const geo=new T.ExtrudeGeometry(outline,{depth:height+.06,bevelEnabled:false,curveSegments:24})
  geo.rotateX(-Math.PI/2)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+grade(p.getX(i),p.getZ(i))-.06)
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color}))
  mesh.receiveShadow=true;mesh.castShadow=true;scene.add(mesh)
 }
 bed(0,.42,0x99968c)
 bed(.16,.43,0x554d37)
 for(let i=0;i<16;i++){
  const dz=rz*((i+.5)/8-1),w=rx*Math.sqrt(1-(dz/rz)**2)
  block(cx+w/2,cz+dz,w,rz/8)
 }
 for(let i=0;i<8;i++){
  const x=-30.84+.73*Math.sin(i*2.4),z=-16.4+.66*Math.cos(i*2.4)
  crown(x,grade(x,z)+.53,z,.43)
 }
 // 04:35–37. Broad uneven tabletop and four visible stools.
 // Keep the tops flat and extend the bases into the sloping grade.
 function rock(x,z,rx,rz,base,top,angle,scale){
  const points=[]
  for(let i=0;i<9;i++){
   const a=i*Math.PI*2/9,r=1+.12*Math.sin(3*a+.8)+.07*Math.cos(2*a)
   points.push(new T.Vector2(Math.cos(a)*rx*r,Math.sin(a)*rz*r))
  }
  const shape=new T.Shape(points)
  const geom=new T.ExtrudeGeometry(shape,{depth:top-base,bevelSize:.018,bevelThickness:.012,bevelSegments:2})
  geom.rotateX(-Math.PI/2)
  const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({color:scale,roughness:.84}))
  mesh.position.set(x,grade(x,z)+base,z)
  mesh.rotation.y=angle
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
 const {x:sx,z:sz}=seats
 rock(sx,sz,.24,.23,-.06,.64,0,0x51635d)
 rock(sx,sz,.61,.425,.61,.75,.72,0x779288)
 block(sx,sz,1,.78)
 for(const [dx,dz] of [[.88,-.14],[.59,.69],[-.82,.04],[.04,-.86]]){
  rock(sx+dx,sz+dz,.203,.187,-.05,.385,dx*2,0x849488)
  block(sx+dx,sz+dz,.4,.41)
 }
 const trunk=new T.Vector3(treeX,grade(treeX,treeZ)+.44,treeZ)
 limb(new T.Vector3(treeX,grade(treeX,treeZ),treeZ),trunk,.34)
 block(treeX,treeZ,.45,.46)
 for(const sign of [-1,1]){
  const tip=new T.Vector3(treeX+sign*.95,5.76,treeZ+.29)
  const fork=treeFork(sign)
  limb(trunk,fork,.236);limb(fork,tip,.176)
  crown(tip.x,tip.y,tip.z,1.73)
 }
 // Tall tree beside the west wing, distinct from the tree by the plaque.
 const tx=-43.83,tz=-15.68,base=grade(tx,tz)
 block(tx,tz,1.33,1.33)
 box(tx,base+.09,tz,1.32,.34,1.32,0x716b5e)
 const fork=new T.Vector3(tx,2.87,tz)
 limb(new T.Vector3(tx,base,tz),fork,.58)
 for(let j=0;j<14;j++){
  const end=new T.Vector3(tx+Math.sin(j*2.4)*1.66,5.84+Math.sin(j*1.17)*1.95,tz+Math.cos(j*2.4)*1.62)
  limb(fork,end,.184);crown(end.x,end.y,end.z,1.8,-45.39)
 }
 // 04:37.5–39. The cover has uneven edges and folds converging on
 // individual weights. Keep the margins clear of the brick walk.
 const weights=[
  [-14.94,-15.56,.35,.21,.34],[-15.64,-15.01,.43,.34,-.15],
  [-16.95,-15.77,.55,.32,.24],[-17.97,-15.04,.32,.13,-.18],
  [-18.82,-16.07,.29,.15,.35],[-19.63,-15.23,.38,.34,-.7],
  [-20.28,-15.98,.52,.12,-.32],[-20.95,-15.19,.54,.23,.43,0x9f6a54]
 ]
 const sheet=new T.PlaneGeometry(7.32,2.06,72,24).rotateX(-Math.PI/2)
 const points=sheet.attributes.position
 const clothHeight=(x,z)=>{
  let h=.038+.023*Math.abs(Math.sin(4*x+7*z))
  for(const [u,v] of weights){
   const dx=x-u,dz=z-v,r=Math.hypot(dx,dz)
   if(r<1)h+=(1-r)*(.038*Math.sin(9*Math.atan2(dz,dx)+r*3)-.018)
  }
  return grade(x,z)+Math.max(.014,h)
 }
 for(let i=0;i<points.count;i++){
  const x=points.getX(i)-18.07+.034*Math.sin(8*points.getZ(i))
  const z=points.getZ(i)-15.57+.047*Math.sin(7*x)
  points.setXYZ(i,x,clothHeight(x,z)+.014*random(),z)
 }
 sheet.computeVertexNormals()
 const cover=new T.Mesh(sheet,new T.MeshStandardMaterial({color:0xadb8c9,roughness:.54,flatShading:true}))
 cover.castShadow=cover.receiveShadow=true;scene.add(cover)
 block(-18.07,-15.57,7.32,2.06)
 for(const [x,z,w,d,angle,color=0x41494b] of weights){
  const y=clothHeight(x,z)+.02
  const [m]=box(x,y,z,w,.075,d,color)
  m.makeRotationY(angle).scale(new T.Vector3(w,.075,d)).setPosition(x,y,z)
  const slope=grade(x,z+1)-grade(x,z)
  m.elements[1]=slope*m.elements[2];m.elements[9]=slope*m.elements[10]
 }
 // The outer faces carry the lettering. Share one texture and draw call.
 const boards=[[-21.85,-15.58,true],[-20.4,-16.69],[-17.88,-16.69],[-15.55,-16.69],[-21,-14.43],[-17.43,-14.43],[-14.3,-15.31,true]]
 const sign=document.createElement('canvas')
 sign.width=384;sign.height=168
 const ink=sign.getContext('2d')
 ink.fillStyle='#e3b46e';ink.fillRect(0,0,384,168)
 ink.strokeStyle=ink.fillStyle='#883e21';ink.lineWidth=4;ink.strokeRect(6,6,372,156)
 ink.font='bold 74px sans-serif';ink.textAlign='center'
 ink.fillText('請勿靠近',192,106,354)
 const print=new T.CanvasTexture(sign);print.colorSpace=T.SRGBColorSpace
 const faces=new T.InstancedMesh(new T.PlaneGeometry(.76,.348),new T.MeshStandardMaterial({map:print}),boards.length*2)
 const foot=new T.TorusGeometry(.174,.014,6,22)
 const sideFoot=foot.clone().rotateY(Math.PI/2)
 const brass=0x986b2d
 boards.forEach(([x,z,turn],i)=>{
  const y=grade(x,z),side=turn?Math.sign(x+18.07):Math.sign(z+15.57)
  const part=(u,h,v,w,t,d,c)=>box(x+(turn?v:u),y+h,z+(turn?u:v),turn?d:w,t,turn?w:d,c)
  for(const u of [-.391,.391]){
   const a=x+(turn?0:u),v=z+(turn?u:0)
   box(a,grade(a,v)+.188,v,1,1,1,brass,turn?foot:sideFoot)
   const base=grade(a,v)-y+.35
   part(u,(base+.86)/2,0,.024,.86-base,.024,brass)
  }
  for(const h of [.355,.86])part(0,h,0,.804,.024,.024,brass)
  part(0,.59,0,.78,.364,.022,0xd4a465)
  for(const normal of [side,-side])faces.setMatrixAt(normal===side?i:i+boards.length,new T.Matrix4().makeRotationY(turn?normal*Math.PI/2:normal>0?0:Math.PI)
   .setPosition(x+(turn?normal*.013:0),y+.59,z+(turn?0:normal*.013)))
  block(x,z,turn?.38:.8,turn?.8:.38)
 })
 faces.receiveShadow=true;scene.add(faces)
 // 04:35. The smaller shrub is beyond the seats near the running track.
 for(const [x,v,h,r] of [[-24.91,-14.69,1.83,.84]]){
  const y=grade(x,v)
  block(x,v,.34,.34)
  for(const s of [-1,1]){
   const p=new T.Vector3(x+s*.34*r,y+h,v+s*.23)
   limb(new T.Vector3(x,y,v),p,h*.042)
   crown(p.x,p.y,p.z,r)
  }
 }
}

// 100416 04:33–35. The lower branches fill the eye-level view from 2F
// while the paving and stone table remain visible below them.
export function apronBranches(limb,crown){
 for(const sign of [-1,1]){
  const fork=treeFork(sign)
  for(let i=0;i<5;i++){
   const mid=new T.Vector3(fork.x+sign*(.21+.17*i),3.13+.33*i,fork.z+.54*Math.sin(i*2.4))
   const tip=new T.Vector3(mid.x+sign*(i%2?.19:.54),mid.y+.38,mid.z+.6*Math.cos(i*2.4))
   limb(fork,mid,.113);limb(mid,tip,.079)
   crown(tip.x,tip.y,tip.z,1.21)
  }
 }
}
