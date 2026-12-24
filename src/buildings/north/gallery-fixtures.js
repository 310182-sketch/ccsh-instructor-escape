import {Shape,Path,ExtrudeGeometry,CylinderGeometry,SphereGeometry} from 'three'

const upright=new CylinderGeometry(.5,.5,1,12),across=upright.clone().rotateZ(Math.PI/2),out=upright.clone().rotateX(Math.PI/2)
const leaf=new SphereGeometry(.5,7,5)
const stone=0x9c9990,steel=0xb1b6bb,tile=0xd8d2c2,grout=0x777670,dark=0x424744
export function galleryFixtures(b,x,holders){
 // 100912 #48–51, #66–71. Side cheeks continue to the ground. The
 // inside of the trough is lower than its lip, below the two taps.
 b(x,.635,-25.52,1.96,1.27,.16,stone)
 b(x,.565,-25.9,1.74,.105,.60,stone)
 b(x,.69,-26.146,1.74,.256,.086,stone)
 for(const s of [-1,1]){
  b(x+s*.925,.635,-25.83,.11,1.27,.78,stone)
  const u=x+s*.58
  b(u,1.065,-25.617,.13,.13,.04,0x47796e,out)
  b(u,1.065,-25.719,.048,.048,.193,steel,out)
  b(u,1.016,-25.802,.042,.115,.042,steel,upright)
  b(u,1.12,-25.697,.025,.1,.025,steel,upright)
  b(u,1.166,-25.697,.105,.021,.021,steel,across)
  b(u,.621,-25.78,.073,.008,.073,dark,upright)
 }
 b(x,1.06,-25.734,.36,.056,.269,steel)
 b(x,1.095,-25.74,.304,.02,.199,dark)
 b(x,.31,-25.78,.086,.62,.086,steel,upright)
 // #82–91. One circular aperture through the return, not a long slot.
 const panel=new Shape()
 panel.moveTo(-1.9,.754);panel.lineTo(1.9,.754);panel.lineTo(1.9,2.74);panel.lineTo(-1.9,2.74);panel.closePath()
 const hole=new Path()
 hole.absarc(0,1.68,.54,0,Math.PI*2,true);panel.holes.push(hole)
 b(30.8,0,-25.676,1,1,1,0xdcd6c8,new ExtrudeGeometry(panel,{depth:.265,curveSegments:40,bevelEnabled:false}))
 b(30.8,.377,-25.543,3.8,.754,.266,tile)
 for(let j=1;j<10;j++)b(30.8,j*.075,-25.682,3.8,.008,.012,grout)
 for(let j=-10;j<=10;j++)b(30.8+j*.155,.377,-25.682,.009,.754,.012,grout)
 for(const u of [29.03,32.57]){
  b(u,1.37,-25.614,.26,2.74,.41,stone)
  b(u,.377,-25.824,.26,.754,.008,tile)
  for(let j=1;j<=10;j++){
   b(u,j*.075,-25.831,.26,.008,.01,grout)
   for(const sign of [-1,1])b(u+sign*.132,j*.075,-25.614,.006,.008,.41,grout)
  }
  b(u,.377,-25.831,.007,.754,.01,grout)
 }
 // Two empty racks, a red planter past the opening, and a final empty rack.
 for(const u of holders){
  for(const y of [.35,.51,.68])b(u,y,-25.907,1.39,.024,.026,steel,across)
  for(const dz of [0,.14,.28])b(u,.35,-25.91+dz,1.39,.022,.026,steel,across)
  for(const offset of [-.68,0,.68]){
   b(u+offset,.52,-25.91,.027,.36,.027,steel,upright)
   for(const h of [.35,.68])b(u+offset,h,-25.745,.026,.026,.34,steel,out)
  }
  if(u===33.6){
   b(u,.5,-25.744,1.27,.27,.256,0xa54b38)
   b(u,.64,-25.744,1.31,.038,.268,0x853b2d)
   b(u,.663,-25.744,1.235,.018,.222,0x4c372d)
   for(let i=0;i<36;i++)b(u-.58+i*.033,.697+.037*Math.cos(i*3),-25.74+.065*Math.sin(i*4),.084,.086,.093,[0x678438,0x91a949,0x85414a,0x4b682c][i%4],leaf)
  }
 }
}

// 100912 #79–101. The wall steps back opposite the round opening.
// The strip in the floor is flush. No visible route through the back.
export function galleryRecess(b,finish){
 const cream=0xe3ded1,base=0x52504c,frame=0x888b87
 function jamb(x,z,d){
  b(x,1.35,z,.18,2.7,d,cream)
  b(x,.063,z,.19,.126,d+.012,base)
  for(let i=1;i<13;i++)b(x,i*.2,z,.183,.006,d+.003,grout)
 }
 // The visible return stops at a recessed wall. Its depth is estimated.
 b(30.75,-.11,-28.13,5.9,.22,.9,finish)
 b(30.75,2.87,-28.13,5.9,.15,.9,cream)
 b(30.75,1.36,-28.495,5.9,2.72,.17,cream)
 b(30.75,.067,-28.397,5.9,.134,.034,base)
 for(const x of [27.94,33.56])jamb(x,-28.04,.84)
 for(let j=1;j<13;j++)b(30.75,.2*j,-28.405,5.52,.005,.009,grout)
 for(let i=1;i<68;i++)b(28.03+.08*i,1.35,-28.404,.004,2.42,.01,grout)
 // Tiled knee wall and aluminium sliding lights beyond the planter.
 for(const [l,r] of [[22.11,27.59],[33.91,39.39],[39.81,44.04]]){
  const x=(l+r)/2,w=r-l
  b(x,.425,-27.635,w,.85,.09,cream)
  b(x,.869,-27.593,w,.038,.174,0xc6c4bb)
  b(x,1.58,-27.655,w,1.39,.044,0x445463)
  b(x,2.45,-27.631,w,.36,.09,cream)
  for(let i=1;i<=11;i++)b(x,i*.07,-27.585,w,.005,.008,grout)
  for(let u=l+.155;u<r;u+=.155)b(u,.425,-27.585,.004,.85,.008,grout)
  for(let i=0;i<=8;i++)b(l+w*i/8,1.58,-27.61,.043,1.4,.064,frame)
  for(const y of [.91,1.98,2.26])b(x,y,-27.611,w,.044,.062,frame)
 }
}
