import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {basementStone,basementStrip} from '../materials/finishes.js'
import * as T from 'three'
// The deck numbers are internal: -1 B1, 0 ground, 1 second floor, etc.
// Both meshes and collision heights use these same dimensions.
export const decks=[-6.2,-3.1,0,3.7,7.4,11.1,14.8]
export const floorY=k=>decks[k+2]
export const floorName=k=>k<0?'B'+(-k):(k+1)+'F'
const count=10,run=2.55,back=4.75,cross=1.36
export const span=2.72
export const wellHalf=3.76,wellDepth=back
export const levels=[-2,-1,0,1,2,3]
// Estimated riser counts. The existing survey datums determine the two landings.
const profiles=new Map(levels.map(k=>{
 // 162848 03:04–03:13. Going down: long first and transverse runs,
 // then only two visible drops before the interior warning strip.
 const lower=k===-2?2:k===-1?6:7,upper=k===-2?7:lower
 const mid=k===-2?10:lower+1,total=lower+upper+mid
 return [k,{lower,upper,mid,total,rise:(floorY(k+1)-floorY(k))/total}]
}))
// 162700 00:40–00:48. Different horizontal setbacks at the two 1F doors.
function apron(k,s){return k===-2?(s>0?1.91:.59):k===-1&&s<0?.94:k===0&&s>0?.36:0}
export function tread(k,u,d){
 const {lower,upper,mid,total,rise}=profiles.get(k),side=u>0?lower:upper
 const start=apron(k,u)
 const i=Math.max(0,Math.ceil(side*(d-start)/(run-start)))
 const n=d<run?(u>0?i:total-i):lower+Math.max(0,Math.min(mid,Math.ceil(mid*(cross-u)/(2*cross))))
 return floorY(k)+n*rise
}
export function stairStep(k,active,u,d){
 if(d<0)return active===null?null:{deck:active+(u<0?1:0),active:null}
 if(d>back-.45||Math.abs(u)>span+.62)return false
 if(d<run+.38&&Math.abs(u)<span-.61)return false
 if(active===null){
  const next=k-(u<0?1:0)
  if(d>.26||!levels.includes(next))return false
  return {deck:k,active:next}
 }
 return {deck:k,active}
}
function flights(put,scene){

 const steel=new T.MeshStandardMaterial({color:0xbcc3c5,metalness:.32,roughness:.31})
 const brushed=steel.clone();brushed.color.setHex(0x74716e)
 // Batch by flight to preserve independent floor culling and every tube segment.
 const tubes=[]
 function tube(points,r=.032){
  const path=new T.CatmullRomCurve3(points.map(([u,h,d])=>new T.Vector3(coreX+u,h,coreZ-d)))
  tubes.push(new T.TubeGeometry(path,points.length*6,r,8,false))
 }
 for(const k of levels){
  const railMaterial=k<=0?brushed:steel
  const stone=k<=0?basementStone:0x9c9990,edge=k<0?0x928981:0x78766e
  const {lower,upper,mid,rise}=profiles.get(k),b=2*cross/mid
  const rear=(run+back)/2
  if(k!==-2)put(-span,floorY(k+1)+.017,-.17,2.02,.02,.34,0xd3cec0)
  for(const s of [1,-1]){
   const side=s>0?lower:upper,u=s*span,start=apron(k,s),a=(run-start)/side
   // Same elevation as the garage, with a material joint at the door.
   if(k===-2){
    // 162848 03:02–03:04 and 03:11–03:13. Level thresholds at both doors.
    const top=floorY(s<0?k+1:k)
    put(u,top-.12,start/2,2.02,.24,start,stone)
    if(s<0)put(u,top+.002,.31,1.46,.004,.28,basementStrip)
   }
   if(start&&k!==-2){
    put(u,-.096,start/2,2.02,.2,start,stone)
    if(s<0){
     put(u,.006,.66,1.38,.012,.31,0xc09c54)
     for(let i=-10;i<=10;i++)for(let j=-2;j<=2;j++)put(u+i*.063,.016,.66+j*.058,.027,.009,.027,0xd8b866)
    }
   }
   for(let i=0;i<side;i++){
    const d=start+(i+.5)*a,h=tread(k,u,d)
    put(u,h-.115,d,2.02,.23,a,stone)
    put(u,h-.004,d-s*(a/2-.035),2,.012,.034,edge)
   }
   const w=3.73-cross
   put(s*(cross+w/2),tread(k,u,rear)-.115,rear,w,.23,back-run,stone)
  }
  for(let i=0;i<mid;i++){
   const u=cross-(i+.5)*b,h=tread(k,u,rear)
   put(u,h-.115,rear,b,.23,back-run,stone)
   put(u+b/2-.035,h-.004,rear,.034,.012,back-run-.02,edge)
  }
  for(const outer of [true,false]){
   const x=outer?3.59:1.84,z=outer?back-.23:run+.13
   const low=floorY(k)+.92,high=floorY(k+1)+.92
   const l=low+lower*rise,h=high-upper*rise
   // 100912 #480–505. Run each rail round BOTH corners. A flat
   // section bridges each landing before the transverse flight.
   if(k===2||k===0){
    // 140600 #69–89 and 163307 6–14 s: the grip follows both landings.
    const path=[]
    function bracket(u,y,d,du,dd){
     tube([[u+du,y-.103,d+dd],[u,y-.103,d],[u,y,d]],.017)
    }
    for(const s of [-1,1]){
     const start=s<0?high:low,end=s<0?h:l
     const flat=apron(k,s)
     const points=[[s*x,start-.16,.22],[s*x,start-.15,.116],
      [s*x,start-.074,.068],[s*x,start,.136],[s*x,start,.19],
      [s*x,end,run-.04],[s*x,end,run]]
     if(flat)points.splice(5,0,[s*x,start,flat])
     if(outer){
      points.push([s*x,end,run+.15],[s*x,end,z-.14],
       [s*(x-.04),end,z-.04],[s*(x-.14),end,z],[s*cross,end,z])
      for(const d of [3.08,4.12])bracket(s*x,end,d,s*.16,0)
      for(const u of [1.81,2.67,3.26])bracket(s*u,end,z,0,k===0?.24:.17)
     }else{
      points.push([s*(x-.038),end,z-.038],[s*(x-.13),end,z],[s*cross,end,z])
     }
     for(const d of [.29,1.26,2.23]){
      const y=start+(end-start)*Math.max(0,d-(flat||.19))/(run-.04-(flat||.19))
      if(k===2&&outer&&s>0&&d<1.26)tube([[s*x,tread(k,s*x,d),d],[s*x,y,d]],.021)
      else bracket(s*x,y,d,s*(outer?.16:-.15),0)
     }
     if(s<0)path.push(...points,[0,(l+h)/2,z])
     else path.push(...points.reverse())
    }
    tube(path,.026)
    for(const u of [-1.12,0,1.12])bracket(u,(l+h)/2-u*(h-l)/(2*cross),z,0,outer?.17:-.2)
    continue
   }
   // Separate returns leave the perforated walls open at both landings.
   for(const s of [1,-1]){
    const start=s>0?low:high,end=s>0?l:h
    const side=s>0?lower:upper,flat=apron(k,s),step=(run-flat)/side
    const y0=start+s*rise*.25
    // A level extension over the B1 warning strip before the downward run.
    const extension=flat>.6?[[s*x,y0,.36],[s*x,y0,.65]]:[]
    const corner=outer&&k<0
    const leaf=k===-2&&(s>0?outer:!outer)||k===-1&&s>0&&outer
    const head=leaf?[[s*x,y0-.13,1.22],[s*x,y0,1.16]]:[
     [s*x,y0-.14,.31],[s*x,y0-.20,.19],[s*x,y0-.13,.105],
     [s*x,y0,.14],...extension]
    if(k===-1&&leaf){
     for(const p of head)p[1]=start+p[2]*rise/step+(p===head[0]?-.13:0)
    }
    const landing=k===-1&&leaf?[[s*x,start+3*rise,3*step]]:leaf&&s<0?[[s*x,start-3*rise,flat+3*step]]:[
     [s*x,y0,Math.max(.18,flat)],[s*x,start+s*rise,flat+step]]
    if(leaf&&s<0)for(const p of head)p[1]-=(p[2]-flat)*rise/step
    tube([...head,...landing,
     [s*x,end-s*rise*.5,run-.18],[s*x,end,run],...(corner?[
     [s*x,end,run+.32],[s*x,end,z-.12],[s*(x-.12),end,z],[s*(x-.38),end,z],
     [s*(cross+.26),end,z],[s*cross,end,z]
    ]:[[s*x,end-.14,run+.06]])])
    if(corner){
     for(const d of [run+.4,z-.25])tube([[s*3.73,end-.11,d],[s*x,end-.11,d],[s*x,end,d]],.018)
     for(const u of (k===-2&&s<0?[1.72]:[1.72,2.54,3.23]))tube([[s*u,end-.12,back+.04],[s*u,end-.12,z],[s*u,end,z]],.018)
    }
    if(k===-2&&s>0)for(const d of [.42,1.38]){
     if(leaf&&d<1.1)continue
     tube([[s*(outer?3.73:1.7),start-.11,d],[s*x,start-.11,d],[s*x,start,d]],.018)
    }
    for(let i=0;i<side;i+=3){
     const d=flat+(i+.5)*step,y=start+s*(i+.5)*rise
     if(leaf&&d<1.1)continue
     if(outer&&k>=0&&d>1.22){
      tube([[s*x,tread(k,s*x,d),d],[s*x,y,d]],.021)
     }else{
      const wall=s*(outer?3.73:1.7)
      tube([[wall,y-.1,d],[s*x,y-.1,d],[s*x,y,d]],.019)
      put(wall,y-.10,d,.048,.086,.086,0x717473)
     }
    }
   }
   if(outer&&k<0)tube([[cross,l,z],[0,(l+h)/2,z],[-cross,h,z]])
   else tube([[cross+.08,l-.14,z],[cross+.08,l,z],[cross,l,z],[0,(l+h)/2,z],
    [-cross,h,z],[-cross-.08,h,z],[-cross-.08,h-.14,z]])
   for(const u of [-cross,0,cross]){
    const y=(l+h)/2-u*(h-l)/(2*cross)
    if(outer&&k>=0)tube([[u,tread(k,u,z),z],[u,y,z]],.021)
    else tube([[u,y-.1,outer?back+.05:run-.04],[u,y-.1,z],[u,y,z]],.02)
   }
  }
  const flight=new T.Mesh(mergeGeometries(tubes),railMaterial)
  // Retain the source centerlines for continuity checks, not the old meshes.
  flight.userData.railPaths=tubes.map(t=>t.parameters.path)
  scene.add(flight)
  tubes.length=0
 }
}

// 123342 00:00–01.4. Blue leaves recessed between the stone returns.
// Model the vision panels as openings with the interior sill behind them.
function secondLift(b,h,scene){
 const granite=0x9c9990,blue=0x6ed4eb,steel=0xb1b6bb,edge=0x434542
 for(const sign of [-1,1]){
  const center=sign*.298
  b(sign*1.18,h/2,-.025,1.06,h,.19,granite)
  for(let i=1;i<=6;i++)b(sign*1.18,i*.56,-.123,1.048,.009,.008,0x78736b)
  b(sign*.626,1.14,-.033,.048,2.28,.166,steel)
  b(center,.43,.011,.59,.86,.066,blue)
  b(center,2.07,.011,.59,.34,.066,blue)
  for(const dx of [-.209,.209])b(center+dx,1.38,.011,.172,1.04,.066,blue)
  b(center,1.38,.052,.25,1.04,.014,0x263b43)
  for(const dx of [-.12,.12])b(center+dx,1.38,-.023,.018,1.04,.022,edge)
  for(const height of [.86,1.90])b(center,height,-.023,.25,.021,.022,edge)
  b(center,1.405,.032,.202,.75,.012,0x526770)
  for(const height of [1.02,1.09,1.16])b(center,height,.004,.23,.014,.019,0x242c36)
  b(center-.055,1.39,.016,.018,.72,.013,steel)
 }
 b(0,2.265,-.03,1.28,.055,.163,steel)
 b(0,(h+2.3)/2,-.025,1.31,h-2.3,.19,granite)
 b(0,.013,-.07,1.32,.026,.21,steel)
 b(1.249,1.263,-.138,.128,.83,.032,steel)
 b(1.249,1.515,-.159,.079,.195,.014,0x2e2a39)
 for(const height of [.937,1.034,1.19,1.29]){
  b(1.249,height,-.164,.069,.071,.023,edge)
  b(1.249,height,-.18,.04,.043,.01,0xb8ae99)
 }
 b(1.124,1.069,-.159,.082,.157,.067,0xede3c8)
 liftSigns(scene,1)
}
function liftSigns(scene,k){
 if(!scene||typeof document==='undefined')return
 function plate(x,y,size,background,paint){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const c=canvas.getContext('2d')
  c.fillStyle=background;c.fillRect(0,0,128,128);paint(c)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const panel=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map}))
  panel.position.set(coreX+x,floorY(k)+y,coreZ+(k===3?.404:.13))
  scene.add(panel)
 }
 plate(k===3?-1.429:.902,1.49,.196,k===3?'#e5dfcf':'#bba984',c=>{
  c.fillStyle='#211d18';c.font='112px sans-serif';c.textAlign='center';c.fillText(String(k+1),64,104)
 })
 plate(k===3?1.4:1.245,2.244,.226,'#25457d',c=>{
  c.strokeStyle=c.fillStyle='white';c.lineWidth=8;c.lineCap='round'
  c.beginPath();c.arc(45,17,10,0,Math.PI*2);c.fill()
  c.beginPath();c.arc(48,81,32,-.1,Math.PI*1.39);c.stroke()
  c.beginPath();c.moveTo(45,33);c.lineTo(50,67);c.lineTo(83,67);c.lineTo(99,100);c.lineTo(113,95)
  c.moveTo(48,45);c.lineTo(77,45);c.stroke()
 })
}
export function lift(put,scene){
 for(const k of [-2,-1,0,1,2,3,4]){
  const stone=k<0?0xe6e2db:0x9c9990
  const base=floorY(k),h=(floorY(k+1)??18.5)-base
  const b=(u,y,d,w,t,l,c)=>put(u,base+y,d,w,t,l,c)
  b(0,h/2,1.29,3.42,h,2.44,stone)
  if(k===1){
   secondLift(b,h,scene)
   b(3.677,1.32,.566,.044,.11,.223,0xddd1ad)
   for(const d of [.47,1.45,2.17]){
    const height=.92+lowerRise(d)
    b(3.655,height-.08,d,.15,.034,.038,0x626464)
    b(3.59,height-.04,d,.032,.11,.033,0x626464)
   }
   function lowerRise(d){
    const profile=profiles.get(k)
    return profile.rise*(.25+(profile.lower-.75)*(d-.18)/(run-.36))
   }
  }
  for(const side of [-1,1]){
   if(k!==1){
    b(side*.293,1.12,.006,.58,2.24,.09,k<0?0x3299bd:k===3?0x45b6d2:0x77d1e5)
    b(side*.294,1.47,-.043,k<0?.235:.18,k<0?.98:.82,.02,0x19393e)
    b(side*.636,1.15,-.005,.08,2.30,.14,0x74797b)
   }
   if(k===1&&side===1){
    // Stone return behind the rail, stopping at the lobby opening.
    b(3.78,h/2,.655,.16,h,1.31,stone)
    for(let j=1;j<=6;j++)b(3.695,j*.56,.655,.011,.009,1.31,0x78736b)
   }else if(k>1&&side===1){
    // B1 108–116: the court is visible across the low wall at the east return.
    b(3.78,.34,.68,.16,.68,1.36,stone)
    for(let j=0;j<3;j++)b(3.78,.76+j*.2,.68,.045,.046,1.36,0x65578b)
    for(let j=0;j<3;j++)b(3.78,1,.12+j*.58,.05,.65,.05,0x65578b)
   }else if(side===1&&k===0){
    b(3.78,h/2,.61,.15,h,1.22,stone)
   }else if(k===0){
    b(-3.78,h/2,.63,.15,h,1.26,stone)
    // 140600 frame 31: square cells with a recessed joint around each block.
    // The first row sits just above the flat handrail on the upper turn.
    // The last two full rows and a partial row remain below the rail.
    const cap=3.18,width=back-1.26,pitch=width/14,web=.089
    b(-3.78,(cap+h)/2,1.26+width/2,.17,h-cap,width,stone)
    b(-3.78,.019,1.26+width/2,.16,.038,width,stone)
    for(let j=0;j<=14;j++){
     const d=1.26+j*pitch
     b(-3.78,cap/2,d,.15,cap,web,stone)
     b(-3.703,cap/2,d,.008,cap,.009,0x716d69)
    }
    for(let j=0;j<=13;j++){
     const y=.04+j*.241
     b(-3.78,y,1.26+width/2,.15,web,width,stone)
     b(-3.702,y,1.26+width/2,.009,.008,width,0x716d69)
    }
   }else if(side<0&&k===1){
    // 140600 #158 and 163307 00:24. The screen starts just past
    // the red riser, with the first row above the landing band.
    const jamb=1.08,length=back-jamb,centre=jamb+length/2
    b(-3.78,h/2,jamb/2,.16,h,jamb,stone)
    b(-3.78,.22,centre,.16,.44,length,stone)
    // Pale outer rims and shaded reveals retain an open centre.
    for(const [u,t,c] of [[-3.775,.108,0x606164],[-3.835,.012,0xdeddd5]]){
     for(let j=0;j<=14;j++)b(u,.44+j*.23,centre,t,.083,length,c)
     for(let j=0;j<=15;j++)b(u,2.07,jamb+j*length/15,t,3.26,.083,c)
    }
   }else if(side<0&&(k===2||k===3)){
    // West cheek, #481. A short solid jamb, then cells alongside
    // the first flight as well as the landing.
    const start=1.21,width=back-start
    b(-3.78,h/2,start/2,.14,h,start,stone)
    for(let i=0;i<=14;i++)b(-3.78,h/2,start+width*i/14,.15,h,.082,stone)
    for(let i=0;i<=15;i++)b(-3.78,h*i/15,start+width/2,.15,.082,width,stone)
   }else if(k===4){
    for(let j=0;j<11;j++)b(side*3.78,.14+j*.34,2.39,.15,.11,4.78,stone)
    for(let j=0;j<=14;j++)b(side*3.78,h/2,j*.34,.15,h,.11,stone)
   }else if(k>0){
    b(side*3.78,h/2,1.49,.12,h,2.98,stone)
    for(let j=0;j<11;j++)b(side*3.78,.14+j*.34,3.87,.15,.11,1.78,0xbdbab0)
    for(let j=0;j<6;j++)b(side*3.78,h/2,3+j*.34,.15,h,.11,0xbdbab0)
   }else b(side*3.78,h/2,2.39,.12,h,4.78,stone)
   if(k!==-2||side>0)b(side*2.72,h-.22,.09,2.06,.44,.18,stone)
  }
  if(k===0){
   // Metal jambs, landing switches and horizontal stone joints.
   for(const side of [-1,1])for(const j of [-1,1]){
    b(side*span+j*.97,1.44,.02,.06,2.88,.105,0xa4a09b)
    for(let i=1;i<=4;i++)b(side*span+j*.986,i*.62,.63,.048,.012,1.22,0x746f69)
   }
   b(3.678,1.28,.46,.055,.17,.13,0xe0d7c2)
   b(3.678,1.28,.62,.055,.09,.12,0xd8c9a9)
   b(-1.13,1.11,-.085,.54,.53,.08,0xd7e8b3)
   b(-1.13,1.11,-.14,.23,.16,.03,0x599078)
  }
  if(k===1){
   for(const side of [-1,1])b(side*2.72,h-.54,.04,2.01,.2,.35,stone)
   continue
  }
  if(k===3){
   liftSigns(scene,3)
   b(-3.78,1.65,.13,.49,3.3,.53,stone)
   for(let j=1;j<6;j++)b(-3.78,j*.55,.13,.495,.012,.535,0x78736b)
   // #478. A small illuminated sign faces the west approach.
   b(-3.78,1.08,-.164,.45,.162,.055,0x494e49)
   if(scene&&typeof document!=="undefined"){
    const c=document.createElement('canvas');c.width=384;c.height=126
    const g=c.getContext('2d')
    g.fillStyle='#d6ecd2';g.fillRect(0,0,384,126)
    g.textAlign='center';g.fillStyle='#26372d';g.font='bold 64px sans-serif'
    g.fillText('避 難 器 具',192,74)
    g.font='26px sans-serif';g.fillText('Fire Escape Equipment',192,112)
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
    const sign=new T.Mesh(new T.PlaneGeometry(.426,.14),new T.MeshBasicMaterial({map}))
    sign.position.set(coreX-3.78,base+1.08,coreZ+.194);scene.add(sign)
   }
   b(0,1.123,-.046,.013,2.23,.011,0x277384)
   b(.945,1.23,-.11,.1,.145,.046,0xe9dfc1)
  }
  b(0,2.28,-.005,1.36,.08,.16,0x74797b)
  b(.83,1.19,-.025,.14,.65,.12,0xb1b6bb)
  b(0,.016,-.067,1.33,.032,.19,0x777b7d)
  for(const side of [-1,1]){
   b(side*1.66,h/2,-.037,.11,h,.18,stone)
   b(side*2.72,h-.54,.04,2.01,.2,.35,stone)
   for(let j=0;j<4;j++)b(side*1.16,.68+j*.69,-.004,1,.008,.16,0x77756e)
  }
  for(const y of [1.06,1.17])b(.83,y,-.093,.076,.072,.012,0x555752)
  b(.83,1.28,-.09,.07,.07,.03,0xeae7da)
  b(k===0||k===4?1.31:-1.04,1.82,-.02,.47,.78,.08,0x4a4577)
  for(let i=0;i<5;i++)b(k===0||k===4?1.31:-1.04,2.05-i*.1,-.067,.35,.016,.017,0xc6c1de)
  b(.73,1.65,-.01,.26,.34,.09,0x515254)
  const glyph=['cdefg','bc','abged','abgcd','fgbc','afgcd'][k+1]
  if(k!==-2)for(const [seg,x,y] of [['a',0,1],['g',0,0],['d',0,-1],['b',1,.5],['c',1,-.5],['f',-1,.5],['e',-1,-.5]]){
   if(glyph.includes(seg))b(.73+x*.068,1.65+y*.118,-.062,x?.02:.14,x?.12:.02,.012,0xeeeecc)
  }
  if(k<0){
   // 02:57 and 03:19. The B2 door is directly below the lift.
   for(const side of [-1,1]){
    b(side*1.18,1.24,-.104,1,2.48,.045,0xe6e2db)
    if(k===-2&&side===-1)continue
    for(const edge of [-.91,.91])b(side*span+edge,1.15,-.04,.09,2.3,.12,0x333639)
    b(side*span,2.32,-.04,1.91,.09,.12,0x333639)
    b(side*span,2.49,-.053,.49,.15,.13,0xd7f8ce)
   }
   if(k===-1){
    // Open leaf on the right-hand ascent and recessed tiled jambs.
    b(3.58,1.1,.55,.055,2.2,1.04,0x34383c)
    b(3.58,2.18,.26,.055,.049,.4,0x20242b)
    b(3.55,2.19,.09,.17,.07,.12,0x3a3d42)
    // Broad grey courses on the return between the blue and open doors.
    for(const y of [.5,1.08,1.66,2.24]){
     b(1.18,y,-.131,1,.24,.008,0xc9c6bf)
     b(3.69,y,-.066,.12,.24,.13,0xc9c6bf)
    }
    b(3.51,1.02,.93,.095,.05,.18,0x878583)
    for(const side of [-1,1]){
     b(side*1.724,1.2,-.13,.08,2.4,.24,0xd2d0ca)
     b(side*1.18,.065,-.135,1,.13,.018,0xadaaa3)
    }
    // 03:01. Two-panel floor marker, call station and stair-side fittings.
    b(1.25,1.78,-.14,.47,.265,.04,0x294256)
    for(const [x,y,w,t] of [[1.09,1.78,.021,.19],[1.19,1.78,.02,.16],[1.14,1.865,.105,.02],[1.14,1.78,.105,.02],[1.14,1.695,.105,.02],[1.33,1.78,.023,.19],[1.307,1.857,.045,.018]])
     b(x,y,-.164,w,t,.012,0xe2edf2)
    b(-.876,1.64,-.18,.31,.225,.019,0xbfc5c3)
    for(const [i,num] of ['abcdefg','bc'].entries()){
     for(const [seg,x,y] of [['a',0,1],['g',0,0],['d',0,-1],['b',1,.5],['c',1,-.5],['e',-1,-.5],['f',-1,.5]])
      if(num.includes(seg))b(-.95+i*.114+x*.043,1.64+y*.077,-.194,x?.013:.09,x?.08:.014,.008,0x242a30)
    }
    b(-1.59,1.58,-.22,.12,.36,.14,0x9e2726)
    b(-1.59,1.81,-.22,.08,.1,.09,0x343235)
    b(-1.59,1.57,-.295,.102,.16,.018,0xe8e3cd)
    for(let i=0;i<3;i++)for(let j=0;j<4;j++)
     b(-1.363+i*.05,1.32+j*.041,-.28,.032,.025,.018,0x554e48)
    b(-1.31,1.13,-.19,.029,.22,.028,0x59554e)
    b(-1.31,1.83,-.19,.035,.41,.035,0x827e74)
    for(let j=0;j<5;j++)b(-1.31,1.35+j*.038,-.267,.155,.013,.01,0x635950)
    b(0,.008,-.48,1.36,.016,.42,0xb8aa92)
    for(let j=-9;j<=9;j++)for(let i=-2;i<=2;i++)b(j*.066,.019,-.48+i*.071,.025,.008,.025,0xd5caae)
   }
   if(k===-2){
    // 03:19. The blue door is recessed, with controls on the returns.
    for(const side of [-1,1])b(side*1.19,1.39,-.245,1,2.78,.26,stone)
    b(0,2.555,-.245,1.4,.51,.26,stone)
    b(-1.37,1.44,-.447,.218,.34,.15,0xaaa8a1)
    b(-1.37,2.18,-.415,.03,1.17,.039,0x6b6b67)
    b(-1.37,1.19,-.44,.03,.2,.04,0x6b6b67)
    b(-.96,1.47,-.389,.354,.157,.035,0x32353c)
    for(const [i,num] of ['abcdefg','abged'].entries()){
     for(const [seg,x,y] of [['a',0,1],['g',0,0],['d',0,-1],['b',1,.5],['c',1,-.5],['e',-1,-.5],['f',-1,.5]])
      if(num.includes(seg))b(-1.025+i*.138+x*.039,1.47+y*.056,-.412,x?.012:.084,x?.055:.01,.01,0xe6e6dd)
    }
    b(.86,1.36,-.396,.147,.88,.05,0x494949)
    b(.86,1.636,-.43,.11,.026,.03,0xb52729)
    for(const y of [1.1,1.22])b(.86,y,-.43,.07,.07,.027,0xbcbab8)
    b(.88,2.03,-.39,.235,.236,.04,0x384877)
    b(0,2.81,-.43,7.59,.065,.066,0x727273)
   }else{
    b(-1.32,1.43,-.19,.28,.42,.14,0xc7ad85)
    b(-1.48,1.45,-.27,.07,.39,.09,0x505151)
    b(-.87,1.64,-.151,.3,.21,.045,0x435367)
    b(.91,1.42,-.155,.14,.67,.058,0x777875)
    for(let i=0;i<4;i++)b(.91,1.22+.11*i,-.195,.072,.056,.025,i?0xddd9bb:0xd24545)
   }
  }
  if(k===-2){
   // The blind wall below the B1 entrance stops at the underside of step 1.
   const height=tread(k,-span,.1)-base-.23
   b(-span,height/2,.1,2.06,height,.18,stone)
  }
  // 16:33:07 + 04:21. An upward flight is visible, but its exit is unknown.
  if(k===4){
   b(-span,3.27,.08,2.06,.44,.22,stone)
   b(0,3.44,2.38,7.68,.28,4.84,stone)
   b(-1.34,1.39,-.04,.14,.42,.1,0xe8e0cb)
   b(-1.34,1.44,-.11,.082,.085,.046,0x963930)
  }
  if(k===4)for(let j=0;j<count;j++){
   b(span,.185*j+.0925,.15+j*.3,1.99,.185,.3,0xbdbab0)
   b(span,.185*(j+1),.035+j*.3,1.99,.013,.042,0x575753)
  }

 }
}

// Transform between the elevator-centred plan and the campus axes.
export const coreX=-3.56,coreZ=34.8
export function installCore(box,scene,garage){
 const put=(u,h,d,w,t,l,c)=>box(coreX+u,h,coreZ-d,w,t,l,c)
 flights(put,scene)
 lift(put,scene)
 const parking=garage()
 parking.rotation.y=-Math.PI/2
 parking.position.set(coreX,floorY(-2),coreZ+6)
 scene.add(parking)
 // Basement retaining wall and open-work rear wall.
 put(0,-4.65,back+.11,7.7,3.1,.12,0xe6e2db)
 // 162848 03:04–03:13: sill on the first turn, dark strip before B2.
 const sill=tread(-2,-span,back-.4)+.065
 // The lower turn window is below the continuous metal handrail.
 put(-span,sill+.67,back-.125,1.72,1.34,.06,0x404943)
 for(const offset of [-1,0,1]){
  put(-span+offset*.85,sill+.67,back-.16,.043,1.37,.04,0xbebcb1)
  put(-span,sill+.67+offset*.67,back-.16,1.74,.04,.04,0xbebcb1)
 }
 put(-span,sill-.03,back-.15,1.78,.06,.19,0xbcbab0)
 // High pane visible over the far return from the B2 drive aisle.
 put(span,-3.915,back-.025,1.52,.83,.05,0x696f70)
 for(const u of [-.76,0,.76])put(span+u,-3.915,back-.064,.038,.85,.05,0xababaa)
 put(span,-4.354,back-.065,1.62,.058,.148,0xbebcb4)
 const base=floorY(-2)
 put(span,base+.002,1.42,1.39,.004,.34,basementStrip)
 for(const side of [-1,1])put(span+side*.99,base+.045,.955,.025,.09,1.91,0x898077)
 // Open leaf against the outside wall, stop at floor level.
 put(3.57,base+1.1,.53,.055,2.2,1.02,0x343f43)
 put(3.49,base+.028,.92,.115,.055,.24,0x82594b)
 // West descent. Small wall fitting then the purple notice at the turn.
 put(-3.69,-1.73,1.43,.096,.22,.13,0xb7ac93)
 put(-3.65,-1.67,1.43,.046,.087,.069,0x968977)
 put(-2.21,-1.95,back-.115,.24,.25,.025,0x53426d)
 for(let j=0;j<3;j++)put(-2.21,-1.89-j*.05,back-.132,.15,.014,.012,0xeee7ed)
 put(-1.87,floorY(-1)+1.1,.53,.055,2.2,1.02,0x343f43)
 put(0,-1.55,back+.11,7.7,3.1,.12,0xe6e2db)
 // Keep the plaster face flush at the court retaining beam.
 put(0,-1.4,back-.045,7.53,3.54,.06,0xe6e2db)
 put(-span,.014,-.02,1.88,.026,.083,0xb5b6b2)
 // 140600 frames 34–39. Stone reveals and the brushed threshold.
 for(const side of [-1,1]){
  put(-span+side*.946,1.12,.58,.051,2.24,1.12,0x9c9990)
  put(-span+side*.952,1.14,.006,.054,2.28,.095,0x454444)
 }
 for(const y of [.17,.245,.33])put(-span,.025,-y,1.83,.009,.012,0x6a6760)
 put(0,18.43,2.38,7.68,.22,4.84,0x9c9990)
 for(let i=-2;i<4;i++){
  const y=(floorY(i)+floorY(i+1))/2
  put(0,y+2.25,back-.18,1.38,.08,.09,0xfff7dd)
  for(const u of [-.54,.54])put(u,y+2.25,back-.085,.07,.11,.12,0x807f79)
 }
}

// Cut only horizontal slabs crossing the stairwell. The ground and garage
// remain in one scene; no scene swap or teleport at a landing.
export function slab(box,x,y,z,w,h,d,color){
 const l=x-w/2,r=x+w/2,n=z-d/2,s=z+d/2
 const a=Math.max(l,coreX-wellHalf),b=Math.min(r,coreX+wellHalf)
 const c=Math.max(n,coreZ-back),e=Math.min(s,coreZ)
 if(a>=b||c>=e)return box(x,y,z,w,h,d,color)
 if(l<a)box((l+a)/2,y,z,a-l,h,d,color)
 if(b<r)box((b+r)/2,y,z,r-b,h,d,color)
 if(n<c)box((a+b)/2,y,(c+n)/2,b-a,h,c-n,color)
 if(e<s)box((a+b)/2,y,(e+s)/2,b-a,h,s-e,color)
}
