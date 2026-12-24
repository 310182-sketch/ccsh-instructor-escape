import {CylinderGeometry,BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,DoubleSide,MeshStandardMaterial,PlaneGeometry} from 'three'

// 100416 08:27–46 & 100912 frames 20–55. Shared set-out from the
// west return to the first basin. Column spacing is estimated.
// Xinyi west roof line (365 - 430) × 0.368. The six western bays are estimated.
export const westGalleryEnd=-23.92
// Register the filmed upper bays against the second-floor step and ramp.
export const xinyiFloor=0x9c9990
export const roomEdge=-29.4,fieldEdge=-26.51
const left=westGalleryEnd,right=19.82,edge=fieldEdge-.06
const westPosts=Array.from({length:6},(_,i)=>left+.26+i*(-7.64-left-.26)/6)
const posts=[...westPosts,-7.64,-4.79,-1.94,.91,3.76,6.72,9.66,11.72,14.11,16.66,19.54]
const vertical=new CylinderGeometry(.5,.5,1,12)
const tube=vertical.clone().rotateZ(Math.PI/2)
const tile=0xe2dfd4,grout=0x777670,steel=0xbcc1c3,trim=0x555858
export function galleryBlocked(x,z){
 if(x>3.52&&x<4.51&&z> -27.52&&z< -26.45)return true
 return z< -28.73&&z> -29.63&&(posts.some(p=>Math.abs(x-p)<.43)||Math.abs(x-6.22)<.33)
}
function galleryRail(b,level,scene,left,right,edge){
 // The campus-wide shadow texture cannot resolve a 32 mm rail.
 // Project the two horizontal pipes and their connectors along the sun.
 const verts=[]
 function shadow(x,y,u,h,t){
  const a=x-y*51/112,c=u-h*51/112,z=edge-y*72/112,v=edge-h*72/112
  const f=t*.5/Math.hypot(c-a,v-z),dx=(z-v)*f,dz=(c-a)*f
  const corners=[[a-dx,z-dz],[a+dx,z+dz],[c+dx,v+dz],[c-dx,v-dz]]
  for(const i of [0,1,2,0,2,3])verts.push(corners[i][0],level+.003,corners[i][1])
 }
 const width=right-left,mid=(left+right)/2
 b(mid,.377,edge,width,.754,.17,0xe0dac8)
 b(mid,.763,edge,width,.026,.187,tile)
 for(let j=1;j<15;j++)b(mid,.05*j,edge-.088,width,.004,.006,grout)
 for(let x=left+.205;x<right;x+=.205){
  b(x,.377,edge-.088,.005,.75,.006,grout)
  b(x,.778,edge,.005,.005,.18,grout)
 }
 // Main uprights anchor to the coping, with shorter posts between rails.
 // 08:28 and 100912 00:01. Two short ties between full uprights.
 const first=left+.06,last=right-.06
 const n=Math.ceil((last-first)/1.78),pitch=(last-first)/n
 for(let i=0;i<=n;i++){
  const x=first+i*pitch
  shadow(x,.78,x,1.16,.035)
  b(x,.97,edge,.04,.39,.04,steel,vertical)
  b(x,.787,edge,.074,.027,.074,trim,vertical)
  if(i<n)for(const f of [1/3,2/3]){
   shadow(x+pitch*f,.961,x+pitch*f,1.16,.026)
   b(x+pitch*f,1.06,edge,.031,.202,.031,steel,vertical)
  }
 }
 for(const [h,t] of [[.961,.043],[1.16,.055]]){
  b(mid,h,edge,width,t,t,steel,tube)
  b(mid,h+t*.24,edge-t*.426,width,.006,.006,0xf9f8ed,tube)
  shadow(left+.54,h,right,h,t)
 }
 const projected=new BufferGeometry()
 projected.setAttribute('position',new Float32BufferAttribute(verts,3))
 scene.add(new Mesh(projected,new MeshBasicMaterial({color:0x22232a,opacity:.36,transparent:true,side:DoubleSide,depthWrite:false})))
}
// 100912 02.33–03.11: the two racks and the circular wall share one axis.
export function xinyiRails(box,scene,level,start,end){
 const b=(x,y,...args)=>box(x,level+y,...args)
 for(const [l,r] of [[start,28.9],[32.7,end]])galleryRail(b,level,scene,l,r,edge)
}
export function galleryServices(box,level,start,end,z,h,ceiling=2.8,riseAtEnd=false){
 const width=end-start,mid=(start+end)/2
 for(const dz of [0,.115])box(mid,level+h,z+dz,width,.044,.046,0x636462)
 if(riseAtEnd)for(const dz of [0,.115]){
  box(end-.022,level+(h+ceiling)/2,z+dz,.044,ceiling-h,.046,0x636462)
  box(end-.022,level+ceiling-.022,z+dz,.085,.044,.085,trim)
 }
 const count=Math.ceil(width/1.24)
 for(let i=0;i<=count;i++){
  const x=start+.05+(width-.1)*i/count
  box(x,level+h-.032,z+.057,.026,.025,.252,trim)
  for(const dz of [-.054,.168])box(x,level+(h+ceiling)/2,z+dz,.016,ceiling+.04-h,.016,trim)
 }
}
export function studyGallery(box,level,scene){
 const b=(x,y,z,w,h,d,c,g)=>box(x,y+level,z+(z< -26.45?-1.72:-1.06),w,h,d,c,g)
 const width=right-left,mid=(left+right)/2
 // End the handrails at the two jambs so they never cross the round opening.
 for(const [a,b] of [[left,-1.485],[1.315,right]]){
  galleryRail((x,h,...args)=>box(x,level+h,...args),level,scene,a,b,edge)
 }
 // Return the guard at the roof edge until the Siwei connection is confirmed.
 box(left+.08,level+.377,-27.955,.16,.754,2.89,tile)
 for(const h of [.961,1.16])box(left+.08,level+h,-27.955,.044,.044,2.89,steel)
 for(const z of [-29.2,-27.95,edge])box(left+.08,level+.96,z,.04,.42,.04,steel)
 // The roof stops short of the parapet. Maintain headroom at the door.
 // The opening already has a head beam in studyBay.
 // A square support interrupts the low wall on the west return.
 b(3.94,1.73,-25.67,.286,1.96,.285,tile)
 b(3.94,.414,-25.746,.326,.828,.159,0x9c9990)
 // The low stone return comes farther into the walkway than the post.
 b(4.123,.542,-25.86,.147,1.084,.605,0x9c9990)
 b(4.123,1.092,-25.86,.163,.025,.631,0xb3aa99)
 box(3.94,level+2.627,-27.96,.344,.32,2.72,tile)
 for(let j=1;j<13;j++)b(3.94,.202*j,-25.815,.286,.006,.008,grout)
 // Cover the entire west bay up to the outside beam. The adjoining
 // ceiling is generated by xinyiDeck, with the same underside height.
 box(mid,level+2.87,(roomEdge+fieldEdge)/2,width,.15,fieldEdge-roomEdge,tile)
 box(mid,level+2.61,fieldEdge-.05,width,.4,.18,tile)
 galleryServices(box,level,left,44.04,-28.925,2.487,2.8,true)
 for(const x of posts){
  b(x,1.38,-27.48,.39,2.76,.4,tile)
  b(x,.061,-27.48,.43,.122,.437,0xb3aa99)
  b(x,.135,-27.48,.407,.026,.42,0xcec9bd)
  box(x,level+2.67,(roomEdge+fieldEdge)/2,.34,.26,fieldEdge-roomEdge,tile)
  for(let i=1;i<6;i++){
   b(x-.195+i*.065,1.38,-27.276,.007,2.6,.009,grout)
   for(const d of [-1,1])b(x+d*.198,1.38,-27.68+i*.066,.008,2.6,.007,grout)
  }
  for(let j=1;j<=12;j++){
   b(x,j*.202,-27.275,.39,.009,.009,grout)
   for(const d of [-1,1])b(x+d*.198,j*.202,-27.48,.008,.009,.4,grout)
  }
 }
 const glass=new MeshStandardMaterial({color:0x637d8b,roughness:.17,transparent:true,opacity:.38,side:DoubleSide,depthWrite:false})
 const westWindows=westPosts.map((p,i)=>[p+.19,posts[i+1]-.19])
 for(const [l,r] of [...westWindows,[-7.45,-4.98],[-4.6,-2.13],[-1.75,.72],[1.1,3.57],[3.95,6.53],[6.91,9.47],[9.85,11.53],[14.3,16.47],[16.85,19.35],[19.73,21.69]]){
  const x=(l+r)/2,w=r-l
  b(x,.405,-27.646,w,.81,.076,tile)
  b(x,.835,-27.62,w,.05,.136,0xc7c4bb)
  b(x,2.495,-27.62,w,.59,.14,tile)
  for(let j=1;j<16;j++)b(x,.05*j,-27.603,w,.004,.007,grout)
  for(let a=l+.205;a<r;a+=.205)b(a,.405,-27.603,.005,.81,.008,grout)
  // Keep the glazed study window open to views from inside.
  if(l>14||l<3.5)b(x,1.53,-27.651,w,1.34,.046,0x445463)
  else{
   const pane=new Mesh(new PlaneGeometry(w,1.34),glass)
   pane.position.set(x,level+1.53,-29.37)
   scene.add(pane)
  }
  for(let j=0;j<=3;j++)b(l+w*j/3,1.53,-27.63,.032,1.34,.047,trim)
  b(x,1.94,-27.618,w,.038,.05,trim)
  for(const h of [.881,2.173])b(x,h,-27.617,w,.044,.065,trim)
  for(const u of [l+w/3,r-w/3]){
   b(u+.034,1.405,-27.597,.024,1.043,.052,0xb2aea2)
   b(u+.053,1.376,-27.555,.018,.148,.03,trim)
   b(u+.066,1.437,-27.55,.026,.031,.047,steel)
  }
  b(x,2.68,-27.35,w,.06,.057,trim)
  b(x,2.746,-26.87,.97,.074,.17,0xfffae2)
 }
 // 08:41–43. A narrow sash projects out of the first bay east of
 // the door. The gathered curtain is behind the opening.
 const tilt=.195
 for(const h of [.926,1.905]){
  const [m]=b(14.68,h,-27.521,.676,.03,.032,trim)
  m.makeRotationY(-tilt).scale({x:.676,y:.03,z:.032}).setPosition(14.68,level+h,-29.241)
 }
 for(const sign of [-1,1]){
  b(14.68+sign*.331,1.416,-27.521+sign*.065,.033,1.006,.032,trim)
 }
 for(let i=0;i<7;i++){
  const height=.97/7,u=14.823+.081*Math.cos(i*.85)
  b(u,.93+(i+.5)*height,-27.594,.132,height+.004,.018,0xcecbbe)
  b(u-.046,.93+(i+.5)*height,-27.58,.03,height+.004,.019,0xe7e4d7)
 }
 // Poster facing the entrance on the second pier towards the basin.
 b(16.458,1.516,-27.473,.012,.51,.331,0xf6ede1)
 b(16.448,1.501,-27.473,.01,.094,.226,0xd88856)
 b(16.448,1.699,-27.473,.01,.049,.25,0xae5751)
 b(6.22,.307,-27.47,.164,.51,.164,0xb72f33,vertical)
 b(6.22,.584,-27.47,.05,.081,.05,trim,vertical)
 b(6.2,.64,-27.47,.135,.036,.04,0xbe3531)
}
