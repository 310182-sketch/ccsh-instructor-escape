// 100912 #114–123 and the reverse pan at #155–162. Coordinates in
// metres are estimates. Both runs meet a diagonal open metal guard.
import {fieldEdge,roomEdge,xinyiFloor} from '../north/study-gallery.js'
import {Shape,ExtrudeGeometry,Matrix4,CylinderGeometry} from 'three'
import {renaiWall,renaiPier} from '../../materials/finishes.js'
// #118–122, #157–161: the white return post is encountered before
// the extinguisher pier. Extend the same diagonal back to the straight Xinyi parapet.
export const cornerZ=fieldEdge,cornerX=46.04
const z0=cornerZ,x1=cornerX,span=-23.45-z0
export const cornerStart=x1-span,cornerEnd=z0+span
const edge=cornerStart-z0,door=73.72
export function cornerFree(x,z){
 if(x<cornerStart-.4||x>48.2||z<roomEdge||z>cornerEnd+.4)return null
 // Round the clearance around the post corners so the diagonal
 // approach does not run into the corner of an inflated rectangle.
 if(Math.hypot(Math.max(0,Math.abs(x-x1-.142)-.069),Math.max(0,Math.abs(z-cornerEnd)-.101))<.30)return false
 if(x-z>door-.43)return false
 if(x>=43.64&&z<=z0-.32)return z>roomEdge+.59
 if(x>cornerStart-.32&&x<46.45&&z>z0-.32&&z<cornerEnd+.32)return x-z>edge+.47
 return null
}
const pipe=new CylinderGeometry(.5,.5,1,12)
const rail=pipe.clone().rotateZ(Math.PI/2)
export const cornerRoomX=48.17
// Keep the straight deck, the return and the bevel on the same datum.
export function renaiCorner(b,west,soffit){
 function deck(a,c,n,s){
  const x=(a+c)/2,z=(n+s)/2
  b(x,-.11,z,c-a,.22,s-n,xinyiFloor)
  b(x,2.87,z,c-a,.15,s-n,soffit)
 }
 deck(west,cornerRoomX,roomEdge,z0)
 deck(x1,cornerRoomX,z0,cornerEnd)
 const steel=0xb1b6bb,white=0xe8e9e1
 const triangle=new Shape()
 triangle.moveTo(0,0);triangle.lineTo(span,0);triangle.lineTo(span,span);triangle.closePath()
 const slab=new ExtrudeGeometry(triangle,{depth:1,bevelEnabled:false}).rotateX(Math.PI/2).translate(0,.5,0)
 // Use the same world-aligned floor material across all three pieces.
 const paving=slab.clone()
 paving.userData.useBoxFinish=true
 b(cornerStart,-.11,z0,1,.22,1,xinyiFloor,paving)
 b(cornerStart,2.87,z0,1,.15,1,soffit,slab)
 // A local frame parallel to the bevel. Keep the same basis for
 // guard rails, pickets and the recessed opposite doorway.
 const basis=new Matrix4().makeRotationY(-Math.PI/4)
 function along(x,y,z,length,height,depth,color,geom){
  const [m]=b(x,y,z,length,height,depth,color,geom)
  const pos=m.elements.slice(12,15)
  m.copy(basis).scale({x:length,y:height,z:depth}).setPosition(...pos)
 }
 const cx=cornerStart+span/2,cz=z0+span/2,len=Math.SQRT2*span
 for(const h of [.755,.945,1.16]){
  along(cx,h,cz,len,.055,.055,steel,rail)
  along(cx-.016,h+.016,cz+.016,len,.006,.006,white,rail)
 }
 // Join the inset straight rails to the bevel post at both heights.
 for(const h of [.961,1.16])b(cornerStart,h,z0-.03,.055,.055,.11,steel)
 const divisions=32
 for(let i=0;i<=divisions;i++){
  const u=i*span/divisions,post=i%8===0
  b(cornerStart+u,post?.58:.3775,z0+u,post?.046:.023,post?1.16:.755,post?.046:.023,steel,pipe)
  if(!post&&i%4===0)b(cornerStart+u,1.052,z0+u,.033,.215,.033,steel,pipe)
  b(cornerStart+u,.017,z0+u,.062,.034,.062,steel,pipe)
 }
 // The upright is on the walking side of the tiled end cap.
 b(x1+.142,1.39,cornerEnd,.137,2.78,.201,white)
 b(x1,.36,cornerEnd,.167,.72,.092,renaiWall)
 for(let j=1;j<=10;j++)b(x1,.07*j,cornerEnd-.049,.167,.005,.007,0x77766f)
 for(const h of [.755,.945,1.16])b(x1,h,cornerEnd,.083,.08,.087,steel,pipe)
 // #109–116. The dark central gap has a reveal behind the sliding
 // leaves. Coordinates along the bevel and towards the walking side.
 const x=47.06,z=x-door
 function face(u,h,v,w,t,d,c){
  along(x+(u-v)*Math.SQRT1_2,h,z+(u+v)*Math.SQRT1_2,w,t,d,c)
 }
 const frame=0xe3e6e3,shadow=0x23292e
 // 100912 03.33–03.83: tiled jamb, then the angled glazing.
 // Extend the bevel to the classroom line without a transverse window.
 const start=(roomEdge-z)*Math.SQRT2
 const join=-2.92
 face((start+join)/2,1.4,0,join-start,2.8,.18,renaiPier)
 face((start+join)/2,.06,.099,join-start,.12,.025,0x353535)
 b(44.16,1.4,roomEdge+.10,.32,2.8,.21,renaiPier)
 const mid=(join-1.53)/2,width=-1.53-join
 face(mid,1.375,.054,width,2.75,.046,0x34464a)
 for(const u of [join,mid,-1.53])face(u,1.37,.087,.052,2.74,.068,frame)
 for(const h of [.055,.91,2.235,2.72])face(mid,h,.09,width,.065,.07,frame)
 face(-.44,1.14,-.48,.88,2.28,.06,shadow)
 face(-.44,.015,-.22,.88,.03,.52,0x686863)
 for(const u of [-.88,0])face(u,1.14,-.21,.055,2.28,.48,0x737a7a)
 for(const [l,r] of [[-1.53,-.88],[0,.67]]){
  const a=(l+r)/2,w=r-l
  face(a,1.12,.054,w,2.24,.046,0x34464a)
  for(const u of [l,r])face(u,1.13,.087,.052,2.26,.068,frame)
  for(const h of [.055,.91,2.235])face(a,h,.09,w,.065,.07,frame)
 }
 face(.26,1.29,.134,.03,1.86,.041,frame)
 face(.36,1.44,.139,.18,.31,.015,0xd4d8cc)
 face(.075,1.25,.157,.027,.32,.046,steel)
 face(-.43,2.49,.05,2.21,.47,.055,0x34464a)
 for(const u of [-1.53,-.43,.67])face(u,2.48,.08,.05,.47,.061,frame)
 face(-.43,2.721,.08,2.25,.055,.073,frame)
 face(1.11,1.36,.094,.86,2.72,.18,renaiPier)
 face(1.11,.059,.19,.86,.118,.031,0x353535)
 face(.984,1.52,.198,.272,.552,.021,0x75468e)
 for(let i=0;i<5;i++)face(.984,1.685-i*.064,.211,.18,.009,.007,0xb9aaca)
 face(-.43,.023,.137,2.21,.046,.22,0x918c85)
 b(47.99,1.35,-25.36,.22,2.7,.39,renaiPier)
 b(47.99,.06,-25.36,.24,.12,.41,0x353535)
 b(48.07,1.23,-24.78,.09,2.46,.83,0x252424)
 b(48,1.24,-24.34,.15,2.48,.065,0x554841)
 b(48.04,2.59,-24.78,.15,.3,.95,renaiWall)
}
