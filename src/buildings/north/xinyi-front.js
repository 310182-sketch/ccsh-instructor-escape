import {Shape,Path,Mesh,ExtrudeGeometry,MeshStandardMaterial,CylinderGeometry} from 'three'
import {northLevels} from '../../routes/north-levels.js'
import {xinyiRails,westGalleryEnd,fieldEdge} from './study-gallery.js'
import {cornerStart,cornerZ} from '../renai/renai-corner.js'

// 140832 frame 174. Use the two round openings as vertical datums.
// Widths and roof depths are estimated from the court view.
export const xinyiRoof=northLevels[3]+2.96
export const westBore=-.085
const tile=0xd8d3c6,cap=0xe9e4d8,shadow=0x89867c
export function xinyiFront(box,scene,block){
 for(let k=1;k<=3;k++)xinyiRails(box,scene,northLevels[k],k===1?5.68:21.78,cornerStart)
 {
  const a=westGalleryEnd,b=cornerStart,z=fieldEdge
  const mid=(a+b)/2,w=b-a
  // The underside meets the actual corridor ceiling at each level.
  for(let k=1;k<=3;k++){
   const y=northLevels[k],base=k===1?3.68:northLevels[k-1]+(k===2?3.16:2.79)
   const start=k===1?Math.max(a,-22.5):a
   box((start+b)/2,(base+y)/2,z-.15,b-start,y-base,.34,tile)
   box((start+b)/2,base+.045,z+.012,b-start,.09,.058,shadow)
  }
  const depth=z+29.4
  box(mid,xinyiRoof-.09,z-depth/2,w,.18,depth,tile)
  box(mid,xinyiRoof+.42,z-.07,w,.91,.22,tile)
  box(mid,xinyiRoof+.9,z-.07,w+.06,.085,.34,cap)
  box(mid,xinyiRoof-.15,z-.07,w,.075,.3,shadow)
  const bays=Math.round(w/2.65)
  for(let j=0;j<bays;j++){
   const x=a+(j+.5)*w/bays
   box(x,xinyiRoof+.46,z+.049,w/bays-.34,.46,.035,0xafa99d)
   box(x,xinyiRoof+.46,z+.076,w/bays-.45,.36,.046,tile)
  }
 }
 // A continuous surround outside the gallery, clear of the walking line.
 for(const [x,z,width,radius] of [[westBore,fieldEdge,2.8,.7],[30.8,cornerZ,3.8,.54]]){
  block(x,z-.09,width+.24,.3)
  for(const sign of [-1,1])box(x+sign*(width/2+.055),8.7,z-.014,.13,15.2,.16,0xc4bdaf)
  for(let k=0;k<=3;k++){
   // Preserve the observed 2F west lining and upper east apertures.
   if(k===1&&x===westBore||k>=2&&x===30.8)continue
   const low=k===0?1.125:northLevels[k],top=northLevels[k+1]??xinyiRoof+.88
   const h=top-low,cy=k===0?1.22:1.56
   const s=new Shape(),hole=new Path()
   s.moveTo(-width/2,0);s.lineTo(width/2,0);s.lineTo(width/2,h);s.lineTo(-width/2,h);s.closePath()
   hole.absarc(0,cy,radius,0,Math.PI*2,true);s.holes.push(hole)
   if(k>=2)box(x,low+.373,z-.104,width,.746,.106,tile)
   if(!k)box(x,low+cy,z-.23,radius*2+.04,radius*2+.04,.04,0x292b29)
   const panel=new Mesh(new ExtrudeGeometry(s,{depth:.18,bevelEnabled:false,curveSegments:32}),new MeshStandardMaterial({color:tile}))
   panel.position.set(x,low,z-.13);panel.castShadow=panel.receiveShadow=true;scene.add(panel)
  }
 }
 for(const [x,z] of [[-10.05,fieldEdge],[35.04,cornerZ]]){
  box(x,xinyiRoof+1.29,z-2.71,4.6,2.58,4.86,tile)
  box(x,xinyiRoof+2.61,z-2.71,4.94,.16,5.13,cap)
  const disc=new Mesh(new CylinderGeometry(1.03,1.03,.14,48),new MeshStandardMaterial({color:0xd0a453}))
  disc.rotation.x=Math.PI/2
  disc.position.set(x+1.09,xinyiRoof+1.55,z-.19)
  scene.add(disc)
 }
}
