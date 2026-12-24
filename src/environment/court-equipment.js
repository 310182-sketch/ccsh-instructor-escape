import * as T from 'three'

// 121318 frames 5–10: white target frames on transparent boards,
// diagonal stays and a single volleyball net across the west court.
export function courtEquipment(goals,mid,drop,box,block,scene){
 const white=0xecebe2,steel=0x929896,blue=0x215888
 const rim=new T.TorusGeometry(.227,.019,8,32).rotateX(Math.PI/2)
 const panel=new T.BoxGeometry(1.8,1.06,.027)
 const acrylic=new T.MeshStandardMaterial({color:0xcedbdd,transparent:true,opacity:.21,roughness:.21,depthWrite:false})
 const bar=(a,b,t,color)=>{
  const v=b.clone().sub(a),c=a.clone().lerp(b,.5)
  const [m]=box(c.x,c.y,c.z,t,v.length(),t,color)
  m.compose(c,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()),new T.Vector3(t,a.distanceTo(b),t))
 }
 for(const {bx,bz,dir,split} of goals){
  const p=(x,y,z)=>new T.Vector3(bx+x,y-drop,bz+dir*z)
  const b=(x,y,z,w,h,d,c)=>box(bx+x,y-drop,bz+dir*z,w,h,d,c)
  const post=split?-.43:-.88
  b(0,1.84,post,.113,3.68,.113,steel)
  if(!split)b(0,1.05,post,.195,2.1,.195,dir<0&&bx>0?0x394550:blue)
  block(bx,bz+dir*post,.17,.17)
  const board=new T.Mesh(panel,acrylic)
  board.position.copy(p(0,3.47,1.18));scene.add(board)
  for(const [w,h,y,t] of [[1.8,1.06,3.47,.052],[.59,.45,3.285,.038]]){
   for(const s of [-1,1]){
    b(s*w/2,y,1.21,t,h+t,.045,white)
    b(0,y+s*h/2,1.21,w,t,.045,white)
   }
  }
  for(const s of [-1,1]){
   bar(p(0,3.59,post),p(s*.78,3.95,1.15),.038,steel)
   bar(p(0,3.59,post),p(s*.78,2.99,1.15),.029,steel)
  }
  bar(p(0,2.3,post),p(0,3,1.17),.06,split?steel:blue)
  b(0,3.04,1.27,.145,.045,.16,0xb44c29)
  box(bx,3.05-drop,bz+dir*1.51,1,1,1,0xd54d24,rim)
 }
 const x=goals[0].bx
 for(const s of [-1,1]){
  box(x+5*s,1.29-drop,mid,.085,2.58,.085,blue)
  block(x+5*s,mid,.09,.09)
 }
 box(x,2.32-drop,mid,10,.054,.025,white)
 for(let i=0;i<10;i++)box(x,1.37-drop+i*.096,mid,9.52,.008,.01,0x565956)
 for(let i=0;i<=95;i++)box(x-4.75+i*.1,1.84-drop,mid,.008,.94,.01,0x565956)
 block(x,mid,9.5,.01)
}

// 100912 #360–366. Silver finials above the east bend, centre pole higher.
// Drape the cloth downward, as seen from the fourth floor.
export function eastFlags(box,block,scene,grade){
 const x=43.29,z=13.32,pipe=new T.CylinderGeometry(.5,.5,1,12)
 const cap=new T.SphereGeometry(.5,12,8)
 for(const i of [-1,0,1]){
  const p=z+i*1.62,h=i?8.7:9.64,y=grade(x,p)
  box(x,y+.14,p,.37,.28,.37,0x9c9990)
  box(x,y+h/2,p,.074,h,.074,0xb1b6bb,pipe)
  box(x,y+h,p,.18,.18,.18,0xb1b6bb,cap)
  block(x,p,.37,.37)
 }
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=256
 const c=canvas.getContext('2d')
 c.fillStyle='#e00018';c.fillRect(0,0,384,256)
 c.fillStyle='#092481';c.fillRect(0,0,192,128)
 c.translate(96,64)
 c.fillStyle='#fff';c.beginPath()
 for(let i=0;i<24;i++){
  const r=i%2?24:48
  c.lineTo(r*Math.cos(i*Math.PI/12),r*Math.sin(i*Math.PI/12))
 }
 c.closePath();c.fill()
 c.beginPath();c.arc(0,0,26,0,Math.PI*2);c.fillStyle='#092481';c.fill()
 c.beginPath();c.arc(0,0,23,0,Math.PI*2);c.fillStyle='#fff';c.fill()
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const cloth=new T.PlaneGeometry(1,1,24,16),a=cloth.attributes.position
 for(let i=0;i<a.count;i++){
  const u=a.getX(i)+.5,v=.5-a.getY(i)
  a.setXYZ(i,x-u*(.57+.24*v+.097*Math.sin(10*v)),grade(x,z)+9.32-v*1.46-u*(1.86-.47*v),z+u*(.49+.24*Math.cos(13*v+2*u)))
 }
 cloth.computeVertexNormals()
 const mesh=new T.Mesh(cloth,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.9}))
 mesh.castShadow=true;scene.add(mesh)
}
