import {yanxiangRoof,siweiPanels} from '../core/oblique.js'
import {xinyiRoof} from './north/xinyi-front.js'
import {eastSecondBay} from '../buildings/zhongxiao/zhongxiao.js'
import {yanxiangCourt} from '../buildings/west/yanxiang.js'
import {secondWash,westService,westClassBay,westCourtRail} from '../buildings/zhongxiao/west-service.js'
import * as T from 'three'
import {thirdOffice} from '../buildings/zhongxiao/east-return.js'
import {eastFacade,galleryCeiling} from '../buildings/zhongxiao/zhongxiao.js'
import {westStreetFacade} from '../environment/walk-details.js'

export function buildFacades({roofs,wings,X,scale,Z,block,box,stone,cream,white,scene,light,metal,red,glass,originX,solar}){
 for(const [name,westPx,t,b,e,n,l=westPx] of roofs){
  const south=name.startsWith('忠孝樓')
  const wing=south?(name.endsWith("東棟")?wings.east:wings.west):null
  // East lower classroom starts beyond the open bay beside the steps.
  const left=wing===wings.east?16.8:X(westPx)
  const x=(left+X(b))/2,w=X(b)-left,d=wing?wing.body:(e-t)*scale,z=wing?wing.north+wing.walk+d/2:Z((t+e)/2),H=l===365?xinyiRoof:n*3.7
  if(wing===wings.west){
   block(x-1.9,z,w-3.8,d)
   block(left+w-1.9,(34.6+42.5)/2,3.8,42.5-34.6)
  }else block(x,z,w,d)
  if(wing===wings.east)thirdOffice(box,z-d/2,z+d/2,H,left+w,stone)
  else if(wing===wings.west){
   box(x,(H+3.7)/2,z,w,H-3.7,d,stone)
   box(x-1.9,1.85,z,w-3.8,3.7,d,stone)

  }
  else box(x,H/2,z,w,H,d,south?stone:cream)
  for(let k=0;k<n;k++){
  const y=k*3.7
  if(wing===wings.east)box(x+.225,y+3.55,z,w+.45,.32,d+.9,stone)
  else box(x,y+3.55,z,w+.9,.32,d+.9,white)
  for(const side of [-1,1])for(const vertical of [true,false]){
  if(wing===wings.east&&vertical&&side===-1)continue
  // Guard counter and 2F study wall replace the generic end windows here.
  if(wing===wings.west&&vertical&&side===1&&k<=1)continue
  const len=vertical?d:w,N=Math.round(len/4),step=len/N
  function face(u,v,f,a,h,c,col){const off=side*((vertical?w:d)/2+f);return box(x+(vertical?off:u),y+v,z+(vertical?u:off),vertical?c:a,h,vertical?a:c,col)}
  const west=name==='雁翔樓',hall=name==='四維樓',north=name==='信義樓'
  const library=name==='教資館',lab=name==='科實樓',dye=name==='印染大樓'
  const rear=name==='教資中心'
  const street=vertical?(side<0?west:!south&&!west&&!hall&&!rear):side<0&&(hall||rear)
  if(street){
  const tile=west?0xd5d3c9:hall?0xceb5a1:rear?0xaaa9a3:lab?0x939ca4:0xc8c9bf
  const frame=lab?0x56616e:hall?0x513b40:0xdad8ca
  face(0,1.85,.03,len,3.69,.06,hall?0xf2eee3:tile)
  face(0,3.49,.29,len,.38,.68,hall?white:tile)
  const count=Math.round(len/(hall?6:4.25)),bay=len/count
  function arch(u){
  const shape=new T.Shape(),b=bay/2-.19
  shape.moveTo(-b,0);shape.quadraticCurveTo(0,1.25,b,0);shape.lineTo(b,.67);shape.lineTo(-b,.67)
  const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.23,bevelEnabled:false}),new T.MeshStandardMaterial({color:tile}))
  mesh.position.set(vertical?x-w/2-1.03:x+u,y+2.78,vertical?z+u:z-d/2-.38)
  if(vertical)mesh.rotation.y=Math.PI/2
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
  }
  for(let j=0;j<count;j++){
  const u=(j+.5)*bay-len/2
  const post=u-bay/2+.15
  face(post,1.85,west?.52:.31,.31,3.7,west?1.1:.67,tile)
  if(rear&&Math.abs(u)<bay*.6){
  for(let i=1;i<=3;i++)face(u,i,.14,bay,.065,.19,tile)
  continue
  }
  if(library&&k===2){
  face(u,1.83,.32,bay-.18,3.2,.62,0xacaea4)
  const ring=new T.Mesh(new T.RingGeometry(1.04,1.15,48),new T.MeshStandardMaterial({color:0xe1e0d6}))
  ring.rotation.y=Math.PI/2;ring.position.set(x+w/2+.65,y+1.85,z+u);scene.add(ring)
  const pane=new T.Mesh(new T.CircleGeometry(1.05,48),new T.MeshStandardMaterial({color:0x394044}))
  pane.rotation.copy(ring.rotation);pane.position.copy(ring.position);scene.add(pane)
  continue
  }
  const ww=bay*(rear?.65:hall?.94:.84),height=hall&&k===2?1.05:west&&k>=3?1.23:1.9
  face(u,2,.1,ww,height,.08,j%3===1?0x637480:0x445463)
  for(let i=0;i<=4;i++)face(u+ww*(i/4-.5),2,.17,.058,height,.07,frame)
  face(u,2+height*.24,.18,ww,.067,.08,frame)
  if(west){
  face(u,.52,.55,bay,1.04,1.12,tile)
  if(k===3||k===2&&u<0)arch(u)
  if(k===1||k===2&&u>0)for(let i=1;i<4;i++)face(post+i*bay/4,1.89,.54,.12,3.12,1.15,tile)
  }
  if(hall&&k===1){
  face(u,.06,1,bay,.34,2.2,white)
  face(post,1.85,1.9,.35,3.7,.42,tile)
  face(u,.72,1.96,bay-.3,.85,.05,0xbac5c5)
  for(const v of [.26,1.12,1.31])face(u,v,2,bay,.065,.095,frame)
  for(let i=0;i<5;i++)face(post+i*bay/5,.76,2,.06,1.12,.09,frame)
  face(u,3.15,1.74,bay,.069,.069,0x993b32)
  }
  if(rear&&k===0&&Math.abs(u)>bay*1.6)arch(u)
  if(lab)for(let i=1;i<=2;i++)face(post+i*bay/3,1.85,.46,.135,3.7,.56,frame)
  if(rear||west&&k>=3||hall&&k===2||lab&&j%3===1){
  const ac=u+ww*.27
  face(ac,1.18,.65,.92,.7,.66,white)
  for(let i=0;i<7;i++)face(ac, .96+i*.073,1,.54,.044,.035,0x747879)
  }
  }
  if(rear&&k===1){
  const path=new T.CurvePath()
  const corners=[[-1.1,2.95],[1.1,2.95],[0,.93],[-1.1,2.95]].map(([u,v])=>new T.Vector3(x+u,y+v,z-d/2-.39))
  for(let i=1;i<4;i++)path.add(new T.LineCurve3(corners[i-1],corners[i]))
  const trim=new T.MeshStandardMaterial({color:0xe2e6ee})
  scene.add(new T.Mesh(new T.TubeGeometry(path,60,.068,8,true),trim))
  const circle=new T.Mesh(new T.TorusGeometry(.3,.053,8,24),trim)
  circle.position.set(x,y+2.46,z-d/2-.39);scene.add(circle)
  }
  if(rear)for(const s of [-1,1])for(let i=0;i<11;i++)face(s*(2.24+i*.16),1.85,.67,.069,3.7,.28,0x696e96)
  if(dye)for(let i=0;i<8;i++)face(0,.1+i*.11,.09,len,.012,.09,0x929489)
  continue
  }
  if(south&&side===1&&!vertical){
  if(wing===wings.west&&k===0)continue
  if(wing===wings.east){eastFacade(face,w,k,n,wing.setback);continue}
  westStreetFacade(box,k,left,left+w-18,wing.south)
  continue
  }
  // Faces towards the track. Local u runs east or south.
  const east=name==='仁愛樓'
  if(vertical?(west&&side===1||east&&side===-1):side===(south||lab?-1:1)&&(south||lab||hall||library||north)){
  // Upper Xinyi galleries are already built at their modelled route levels.
  if(north&&k>0)continue
  const wall=south||lab?0xb8b4aa:west?0xe1d7bb:north?0xd3ccb5:0xdad7c9
  const depth=south?wing.walk:west?1.32:east&&k===3?2.4:east?1.12:1.7
  // Retain the index of each verified room from the bridge end.
  const first=wing===wings.west?1:0
  const bays=first+Math.round(len/(west?4.3:north?5.6:4.9)),span=len/(bays-first)
  face(0,1.85,.035,len,3.69,.07,wall)
  face(0,3.52,depth/2,len,.32,depth+.25,wall)
  for(let j=first;j<bays;j++){
  const u=(j-first+.5)*span-len/2
  if(west&&(j<9||(k===2&&j<=10))){
   yanxiangCourt(face,u,span,k,j)
   continue
  }
  if(north){
  if(!k)block(x+u-span/2+.16,z+d/2+depth-.09,.34,.51)
  // The first floor is on the raised landing. Align sills and doors
  // with that surface instead of burying them in the nine front steps.
  const floor=k?0:1.125,clear=3.38-floor
  face(u,floor+clear/2,.14,span-.1,clear,.09,k?0x726e62:0xd5d1c3)
  const jamb=u-span/2+.16
  face(jamb,floor+clear/2,depth-.09,.38,clear,.51,wall)
  const door=u-span/2+1.03
  face(door,floor+clear*.45,.24,1.08,clear*.9,.12,0x393c37)
  if(j!==1||k){
   face(door,floor+clear*.44,.326,.91,clear*.86,.06,0x817971)
   face(door,floor+clear*.65,.373,.72,clear*.27,.048,0x565e5d)
  }
  const cx=u+.6,ww=span-1.94,wh=k?1.79:1.15,sill=floor+(k?1.03:.83)
  face(cx,sill+wh/2,.265,ww,wh,.084,0x465255)
  for(let i=0;i<=5;i++)face(cx+ww*(i/5-.5),sill+wh/2,.34,.05,wh,.05,0xb5b8af)
  for(const h of [0,wh*.74,wh])face(cx,sill+h,.34,ww,.052,.05,0xd5d3c6)
  face(cx,sill-.065,.36,ww+.16,.096,.32,wall)
  face(u,3.24,depth-.16,span,.082,.082,k?0x4b4943:0x874731)
  if(k){
  face(u,.37,depth,span,.74,.2,0xc3c2ad)
  for(let a=0;a<3;a++)face(u,.78+a*.16,depth,span,.039,.05,0x77786d)
  for(let a=0;a<6;a++)face(u+(a-2.5)*span/6,.93,depth,.038,.37,.05,0x77786d)
  }
  if(k===3)for(const q of [-1,1]){
  face(u+q*span/4,3.71,depth,span/2,.8,.23,wall)
  face(u+q*span/4,3.72,depth+.12,span/2-.4,.51,.05,0xaaa18d)
  face(u+q*span/4,3.72,depth+.16,span/2-.53,.4,.055,wall)
  }
  continue
  }
  if(east){
  face(u,1.65,.12,span,3.24,.1,0xbdb6a7)
  face(u,2.54,.31,span-1.35,.065,.074,white)
  face(u,1.27,.32,span-1.3,.092,.19,light)
  face(u-span*.39,2.17,.37,.64,.73,.055,0x475955)
  face(u-span*.39+.3,1.36,.37,.045,.2,.06,0xd5cdc0)
  if(k)for(let i=0;i<5;i++)face(u+(i-2)*span/5,1.13,depth,.043,.37,.06,metal)
  face(u,2.05,.2,span-1.42,1.53,.09,0x495954)
  for(let i=0;i<5;i++)face(u+(i-2)*.79,2.05,.27,.067,1.53,.08,white)
  face(u-span*.39,1.61,.28,.91,2.95,.13,0x6f5844)
  face(u-span/2+.16,1.85,depth,.35,3.7,.39,wall)
  if(k){
  face(u,.49,depth,span,.97,.2,wall)
  for(let h=0;h<3;h++)face(u,1+h*.13,depth,span,.04,.05,metal)
  }
  // Maps, May 2023: light tiled fascia, two screened floors above open corridor.
  face(u,3.5,depth+.13,span,.39,.16,0xbab6af)
  face(u,3.28,depth+.14,span,.065,.17,0x706c69)
  if(k){
  face(u,.96,depth+.12,span,.095,.13,white)
  for(let i=0;i<8;i++)face(u+(i-3.5)*span/8,.48,depth+.105,.015,.89,.018,0xb0aba4)
  }
  if(k>=2){
  for(const dx of [-.5,0])face(u+dx*span,2.54,depth+.36,.083,1.81,.12,white)
  for(let h=k===3?5:0;h<16;h++)face(u,1.74+h*.107,depth+.22,span-.03,.078,.27,0xeeeae4)
  face(u,k===3?2.22:1.69,depth+.22,span,.065,.35,white)
  }
  if(k===3){
  face(u,4.08,depth,span,.8,.31,0xc7c3ba)
  face(u,4.5,depth,span,.09,.45,metal)
  face(u-span/2,4.09,depth+.16,.026,.78,.023,0x84817d)
  }
  continue
  }
  // The office has a single pier between the landing and the sinks.
  const officeBay=wing===wings.west&&k===2&&(j===5||j===6)
  if(south){
   galleryCeiling(face,u,span,depth,!officeBay)
   if(k===1&&wing===wings.east&&j<5){eastSecondBay(face,u,span,depth,j);continue}
   if(!k&&wing===wings.east){
    face(u,.94,depth,span,4,.24,0xaaa599)
    face(u,1.64,depth+.14,span-.29,1.78,.09,0x586467)
    for(let f=0;f<=4;f++)face(u+(f/4-.5)*(span-.29),1.64,depth+.21,.065,1.8,.07,white)
    face(u,1.98,depth+.22,span,.066,.06,white)
    for(const dx of [-.24,.24]){
     face(u+dx*span,-.48,depth+.17,span*.41,.64,.08,0x47433d)
     for(let q=0;q<6;q++)face(u+dx*span,-.73+q*.1,depth+.2,span*.41,.045,.08,0xaaa397)
    }
    face(u-span/2+.15,1.38,depth+.18,.35,4.84,.38,wall)
    continue
   }
  }
  const tower=west&&(j===0||j===bays-1||j===Math.floor(bays/2))
  const closed=west&&k===2||tower
  const off=closed?depth:.13
  face(u,1.85,off,span-.1,3.3,.12,closed?wall:0x736f62)
  const ww=tower?1.7:span-.55,wh=tower?3.22:closed?1.34:1.85
  face(u,1.95,off+.09,ww,wh,.07,closed?0x627583:0x34464a)
  const bars=tower?2:closed?6:4
  for(let b=0;b<=bars;b++)face(u+ww*(b/bars-.5),1.95,off+.14,.065,wh,.06,white)
  face(u,2.32,off+.15,ww,.065,.06,white)
  if(!officeBay)face(u-span/2+.16,1.85,depth-.09,south?.68:.34,3.7,south?.69:.51,wall)
  // The bridge-side section after the change of level has open purple rails.
  if(south&&k){
   const officeRun=wing===wings.west&&k===2&&j>=6&&j<=8
   const washRun=wing===wings.west&&k===2&&(j===9||j===10)
   // 140832 4–10: the polished hall continues past the transverse band.
   const westSecond=wing===wings.west&&k===1
   face(u,officeBay||westSecond?-.0175:.014,depth*.53,span,.035,depth-.15,westSecond||washRun||officeRun?0x65666a:officeBay?0x918c85:k===4&&wing===wings.west?0xbcb7ae:0x585b61)
   // 3F 47 and 2F 120: alternating doors, windows and short shoe racks.
   face(u,1.44,.24,span-.03,2.86,.06,westSecond?0xd8d4ca:0xaca99e)
   const service=wing===wings.west&&k===2
   if(service&&j===7)westService(face,u-span/2,depth)
   const eastDoor=washRun&&j===9
   const westPair=westSecond&&(j===6||j===7)
   const door=westSecond&&j>=5&&j<=10?westPair:(washRun||j%2===0&&!(service&&(j===6||j===8)))
   const inset=eastDoor?.65:washRun&&door?.2:0
   const ww=span-(door?1.38+inset:.36),wx=u+(door?(eastDoor?-1:1)*(.54+inset/2):0)
   face(wx,1.92,.289,ww,1.49,.062,0x627583)
   const panes=Math.round(ww/.75)
   for(let q=0;q<=panes;q++)face(wx+ww*(q/panes-.5),1.92,.33,.048,1.55,.062,white)
   for(const h of [1.16,2.32,2.67])face(wx,h,.33,ww+.07,.045,.095,white)
   if(westPair){
    westClassBay(face,u-span/2,j===6)
   }else if(door){
    const dx=eastDoor?u+span/2-.59-inset:u-span/2+.59+inset
    face(dx,1.33,.305,1.05,2.66,.08,white)
    face(dx,1.32,.36,.91,2.44,.06,0x799198)
    for(const h of [.42,1.02,2.22])face(dx,h,.4,.94,.065,.04,white)
    face(dx+.36,1.13,.43,.13,.04,.065,metal)
    if(eastDoor){
     face(dx+.84,1.59,.29,.31,.45,.056,0x655c50)
     face(dx+.84,1.59,.324,.284,.416,.024,0xe8e4da)
     face(dx+.84,1.08,.316,.174,.157,.079,0xcdbd97)
     face(dx+.84,1.08,.359,.066,.081,.018,white)
    }else if(!washRun&&!(westSecond&&j>=bays-2)){
     const rack=.72
     face(wx,.32,.435,ww*rack,.59,.31,0xcabf9e)
     for(let h=0;h<3;h++)face(wx,.13+.18*h,.596,ww*(rack-.03),.137,.015,0x817862)
    }
   }
   if(officeRun){
    if(!officeBay)face(u-span/2+.16,.036,depth/2,.49,.01,depth-.24,0xb6b1a6)
    face(wx,1.72,.33,ww,.78,.015,0xaebbbd)
    face(wx,1.215,.33,ww,.16,.015,0x91a6ac)
   }else if(!officeBay)face(u-span/2,westSecond?-.003:.036,depth/2,westSecond?.47:.28,.01,depth-.24,westSecond?0x9c9990:0xb6b1a6)


   face(u,3.22,depth-.11,span,.12,.22,0x918c85)
   if(k===4&&wing===wings.west){
    face(u,.59,depth,span,1.18,.19,wall)
    face(u,1.18,depth,span,.062,.24,stone)
    continue
   }
   if(westSecond&&j>=bays-2){
    secondWash(face,u-span/2,span,depth,j===bays-1)
    continue
   }
   if(westPair){
    secondWash(face,u-span/2,span,depth,j===6,true)
    continue
   }
   if(westSecond&&j>=5){
    westCourtRail(face,u-span/2,span,depth,j)
    continue
   }
   if(washRun){
    const start=u-span/2,end=u+span/2-(j===10?3.32:0)
    const posts=Math.ceil((end-start)/1.2)
    face((start+end)/2,.27,depth,end-start,.54,.2,0x9c9990)
    for(const h of [.76,.97,1.22])face((start+end)/2,h,depth,end-start,h===1.22?.068:.04,.062,0x554b71)
    for(let i=0;i<posts;i++)face(start+.12+i*(end-start)/posts,.88,depth,.05,.69,.05,0x554b71)
    continue
   }
   if(k<=3){
    if(wing===wings.west&&k===2&&j===bays-1)continue
    const base=.54,paint=0x65578b
    face(u,base/2,depth,span,base,.21,0x9c9990)
    face(u,base,depth,span,.05,.25,light)
    for(let q=0;q<4;q++)face(u+(q/4-.5)*span,(1.23+base)/2,depth,.057,1.23-base,.066,paint)
    const bars=service?3:4
    for(let q=0;q<bars;q++)face(u,1.23-q*(1.23-base)/bars,depth,span,q?.043:.075,q?.055:.092,paint)
    continue
   }
  }
  if(!closed&&k){
  const solid=west||north||library
  if(solid)face(u,.46,depth,span,.92,.19,wall)
  for(let h=solid?3:0;h<=4;h++)face(u,.14+h*.255,depth,span,.052,.08,0xa4a69e)
  for(let b=0;b<4;b++)face(u+span*(b/4-.5),.61,depth,.049,1.16,.055,0x888c85)
  }
  if(!k&&west){
  face(u,1.55,depth,span-.3,2.93,.09,0x675f51)
  for(let h=0;h<13;h++)face(u,.17+h*.23,depth+.07,span,.078,.12,wall)
  for(let i=0;i<17;i++)face(u+span*(i/17-.5),1.55,depth+.07,.068,2.91,.12,wall)
  }
  }
  if(!k&&wing===wings.west)block(x-1.9,z-depth/2,len-3.8,depth+.4)
  else if(!k)block(x+(vertical?side*depth/2:0),z+(vertical?0:side*depth/2),vertical?depth+.4:len,vertical?len:depth+.4)
  continue
  }
  face(0,.55,.03,len,.95,.09,red)
  for(let j=0;j<N;j++){
  let u=(j+.5)*step-len/2
  face(u,2.05,.06,step-.48,1.97,.12,glass)
  face(u,2.05,.14,.08,2,.07,white)
  face(u,2.58,.14,step-.4,.065,.07,white)
  face(u-step/2,1.8,.18,.31,3.6,.38,cream)
  face(u,1.05,.18,step-.35,.15,.4,white)
  }
  }}
  // Roof outlines use the same pixel grid as the footprint table.
  const frontWing=l===235||l===463
  const deck=l===242?0xc4ccb4:l===234?0x97a29a:frontWing?0xa5a39c:0xbcbab1
  function slab(a,c,f,g,v,h,col){
   box(X((a+f)/2),H+v,Z((c+g)/2),(f-a)*scale,h,(g-c)*scale,col)
  }
  function rim(a,c,f,g,h){
   const cx=X((a+f)/2),cz=Z((c+g)/2),sx=(f-a)*scale,sz=(g-c)*scale
   for(const sign of [-1,1])for(const cap of [false,true]){
    const thick=cap?.31:.19,v=H+.24+(cap?h:h/2),height=cap?.085:h,col=cap?0xe5dfce:0xc6c1af
    box(cx+sign*sx/2,v,cz,thick,height,sz+thick,col)
    box(cx,v,cz+sign*sz/2,sx,height,thick,col)
   }
  }
  const roofLeft=wing===wings.east?originX+left/scale:westPx
  slab(roofLeft-1,t-1,b+1,e+1,.1,.3,deck)
  rim(roofLeft,t,b,e,frontWing?.52:l===365?.43:.73)
  // Roof access volumes are schematic. Heights are not survey measurements.
  function head(a,c,f,g,h){
   slab(a,c,f,g,.25+h/2,h,0xd0ccbb)
   slab(a-.7,c-.7,f+.7,g+.7,h+.18,.15,0x918e84)
   slab(a-1,c-1,f+1,g+1,h+.34,.18,white)
   const u=X((a+f)/2),v=Z(g)+.04
   box(u,H+1.31,v,1.18,2.12,.09,0x626b69)
   for(let j=0;j<5;j++)box(u,H+1.68+j*.08,v+.06,.91,.044,.08,0x9ea49b)
  }
  if(l===387)head(453,66,466,82,2.1)
  if(l===235)head(250,310,279,335,2.65)
  const yan=name==='雁翔樓'?yanxiangRoof(H,[roofLeft,t,b,e]):null
  if(yan)head(...yan.head,2.55)
  if(l===242){
   slab(343,66,364,149,.32,.13,0x67998b)
   slab(344,80,354,91,.64,.55,0xd3d8c4)
   slab(344,98,354,108,.64,.55,0xd3d8c4)
  }
  if(yan)slab(roofLeft+1,yan.panels[3],b-1,e,.37,.22,0x78988a)
  if(l===365){
   head(388,96,399,122,1.45)
   head(526,97,536,127,2.35)
   slab(366,101,385,137,.42,.35,0x989b95)
  }
  if(l===560)head(565,130,598,148,2.65)
  if(l===562){
   head(567,155,588,173,2.6)
   head(566,274,593,292,2.75)
   slab(561,294,600,302,.03,.42,light)
   // Infill visible immediately behind the bright roof seam.
   for(let k=1;k<=3;k++){
    slab(562,294,600,301,k*3.7-H,.23,light)
    for(const a of [562,599])for(const v of [.95,1.17])slab(a,294,a+.24,301,k*3.7-H+v,.06,metal)
   }
  }
  if(l===547){
   head(552,316,576,341,2.85)
   slab(548,302,599,313,.45,.4,0xe5e3d4)
   slab(582,321,598,345,.34,.18,0x81897e)
   // Southeastern projecting end, distinguish the pale south apron from dark strips.
   slab(601,351,644,363,-H/2,H,0xbab9ac)
   slab(600,351,645,364,.1,.3,0x879576)
   rim(601,351,644,363,.52)
   block(X(622.5),Z(357),43*scale,12*scale)
   slab(601,302,619,351,.31,.09,0x809567)
   for(let j=0;j<4;j++){
    slab(601,362.9,644,363.3,2+3.7*j-H,1.67,glass)
    slab(601,363,644,364,3.4+3.7*j-H,.23,light)
    for(let u=601;u<644;u+=4)slab(u,363,u+.34,363.7,2+3.7*j-H,1.85,white)
   }
   // Narrow return along Zhongyi Road, offset from the main laboratory.
   slab(601,281,641,301,-H/2,H,0xb5b6ae)
   slab(600,280,642,301,.1,.3,deck)
   rim(601,281,641,301,.62)
   block(X(621),Z(291),40*scale,20*scale)
   for(let k=0;k<4;k++){
    box(X(641),k*3.7+2,Z(291),.14,1.85,6.4,glass)
    for(let j=0;j<8;j++)box(X(641)+.1,k*3.7+2,Z(291)+(j-3.5)*.9,.21,2,.09,white)
    box(X(641),k*3.7+3.48,Z(291),.85,.25,7.5,light)
   }
  }
  const arrays={
   387:[[421,65,449,82,2,1],[488,65,536,84,3,1]],
   235:[[282,313,390,335,3,1]],463:[[466,316,530,338,1,2]],
   242:siweiPanels(H),
   365:[[410,98,520,110,2,1],[410,116,520,130,2,1]],560:[[564,83,619,134,4,1]],
   562:[[568,183,595,264,2,6]],601:[[603,157,643,197,1,1]],
   547:[[604,284,635,299,2,1],[619,305,636,362,1,2]]
  }
  for(const [a,c,f,g,nx,nz] of yan?[[...yan.panels,1,5]]:arrays[l]||[]){
   const lift=frontWing?1.55:l===234?.98:.5
   for(let i=0;i<nx;i++){
    const mid=X(a+(i+.5)*(f-a)/nx)
    for(const sign of [-1,1]){
     const u=mid+sign*(f-a)*scale/nx*.38
     box(u,H+lift+.02,Z((g+c)/2),.13,.16,(g-c)*scale-.55,metal)
     for(let j=0;j<=nz;j++)box(u,H+.125+lift/2,Z(yan?yan.cuts[j]:c+(g-c)*j/nz)-.42*(2*j/nz-1),.12,lift-.25,.12,metal)
    }
   }
   const sx=(f-a)*scale/nx,cols=Math.ceil(sx/1.7)
   for(let j=0;j<nz;j++){
    const start=yan?yan.cuts[j]:c+j*(g-c)/nz
    const sz=yan?(yan.cuts[j+1]-start)*scale:(g-c)*scale/nz
    const rows=Math.ceil(sz/2.2)
    for(let i=0;i<nx;i++)
     for(let m=0;m<cols;m++)for(let q=0;q<rows;q++)
      box(X(a)+(i+(m+.5)/cols)*sx,H+lift+.19,Z(start)+(q+.5)/rows*sz,(sx-.48)/cols-.035,.23,(sz-.48)/rows-.035,solar)
   }
  }


 }
}
