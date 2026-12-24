import {BoxGeometry,PlaneGeometry,TubeGeometry,CatmullRomCurve3,Vector3,CylinderGeometry,Mesh,MeshStandardMaterial} from 'three'
import {basementRiser} from '../../materials/finishes.js'
// 140832 frames 9–50 and 140600 frames 244–248.
// The short timber strip overlooks a separate, lower passage. Only the
// visible portion is traversable; no destination has been established.
const north=11.2,outer=-53.94,inner=-56.55,railZ=30.88
const pitch=3.92, bend=north+4*pitch, pierFace=inner+.54
// 100416 02:42. Opening between two reveals, under the original beam.
const reveals=[17.53,20.47]
export function passageCut(y){
 return [inner-.13,-49.28,y-.13,y+3.44,north,31.02]
}
export function passageMove(x,z){
 if(z>=31.06||x< -56.69||x> -53.3)return null
 if(z<north+.42||z>railZ-.34||x>outer-.33)return false
 // Include body clearance at the reveals and projecting parapet.
 const bay=Math.round((z-north)/pitch)
 if(z<bend+.48&&bay!==2&&Math.abs(z-north-bay*pitch)<.48&&x<pierFace+.24)return false
 if(reveals.some(d=>Math.abs(z-d)<.48)&&x<pierFace+.24)return false
 if(z>17.7&&z<18.38&&x<inner+1.07)return false
 if(z>bend-.47&&z<bend+1.13&&x>outer-.68)return false
 if(z>20.47&&z<22.99&&x<inner+1.01)return false
 if(z>26.98)return x> -56.52||z>27.96
 return x>inner+.5&&x<outer-.54
}
export function whitePassage(b,y,scene){
 const tile=0xe6e1d6,steel=0xb4b7b2,dark=0x77746a
 const box=(x,h,z,w,t,d,c)=>b(x,y+h,z,w,t,d,c)
 const len=railZ-north,z=(railZ+north)/2
 // Join to the white stair landing without a second coplanar slab.
 box((outer+inner)/2,-.091,(north+26.99)/2,outer-inner,.182,26.99-north,basementRiser)
 box((outer-55.8)/2,-.091,(26.99+railZ)/2,outer+55.8,.182,railZ-26.99,basementRiser)
 for(const [a,b] of [[north,17.75],[20.25,27]])box(inner-.04,1.7,(a+b)/2,.17,3.4,b-a,tile)
 box(inner-.04,3.05,19,.17,.7,2.5,tile)
 box((inner+outer)/2,3.33,z,outer-inner,.22,len,tile)
 // The high window bay from the next pier north is built with the lift gallery.
 const sillStart=north+pitch,sillLength=railZ-sillStart
 box(outer,.42,sillStart+sillLength/2,.2,.84,sillLength,tile)
 box(outer,.86,sillStart+sillLength/2,.25,.055,sillLength,0xf2eee4)
 // 140832 30–39. A recessed stone skirting follows the short
 // dogleg beyond the column, with horizontal courses on both faces.
 function courses(x,start,end){
  const d=end-start,c=(start+end)/2
  box(x,.065,c,.019,.13,d,0x928f87)
  for(let i=0;i<11;i++)box(x,.134+i*.066,c,.009,.008,d,dark)
  for(let i=.09;i<d;i+=.19)box(x,.49,start+i,.011,.71,.008,dark)
 }
 courses(outer-.104,sillStart,railZ)
 const face=outer-.42
 box(outer-.24,.42,bend+.55,.36,.84,.66,tile)
 box(outer-.26,.856,bend+.56,.385,.055,.67,0xf2eee4)
 courses(face-.005,bend+.22,bend+.88)
 box(outer-.26,.065,bend+.884,.32,.13,.016,0x928f87)
 for(let j=0;j<11;j++)box(outer-.26,.134+j*.066,bend+.884,.32,.008,.008,dark)
 box(outer-.24,.49,bend+.884,.008,.71,.01,dark)
 // 100416 02:14–02:42: the full exterior deck and its two
 // sloping guards now belong to dec18-route, not this level parapet.
 for(let i=1;i<84;i++)box(outer,.889,sillStart+i*sillLength/84,.247,.004,.005,0x898879)
 // 100416 02:24–02:29. The rear pair stays level between tiled
 // posts while the front handrails descend independently with the deck.
 const start=bend+.22,stop=north+5*pitch-.22
 const steelFinish=new MeshStandardMaterial({color:0xaab6c1,metalness:.44,roughness:.28})
 for(const h of [1.39,1.85]){
  const bar=new Mesh(new CylinderGeometry(.024,.024,stop-start,12),steelFinish)
  bar.rotation.x=Math.PI/2
  bar.position.set(outer,y+h,(start+stop)/2)
  scene.add(bar)
  for(const z of [start,stop])box(outer,h,z,.096,.096,.032,steel)
 }
 for(let j=0;j<=5;j++){
  const d=north+j*pitch
  // 140832 39–45. Open span over the outer parapet at the two
  // nearest classroom bays. Keep the overhead cross beams.
  for(const x of (j===5?[outer]:j===2?[]:j<=3?[inner]:[inner,outer])){
   const projection=x===inner&&j<=4?pierFace-inner-.2:0
   box(x+projection/2,1.65,d,.4+projection,3.3,.44,tile)
   const side=x===inner?x+.2+projection:x-.2
   box(side,.068,d,.021,.136,.44,0x928f87)
   for(let i=-2;i<=2;i++)box(side,1.7,d+i*.085,.012,3.12,.007,dark)
   for(let i=1;i<13;i++)box(side,i*.25,d,.012,.007,.44,dark)
   // Both faces are seen while turning back to the stair.
   const width=.4+projection,center=x+projection/2,divisions=Math.round(width/.081)
   for(const sign of [-1,1]){
    for(let i=1;i<divisions;i++)box(x-.2+i*width/divisions,1.65,d+sign*.222,.005,3.3,.008,dark)
    for(let i=1;i<13;i++)box(center,i*.25,d+sign*.223,width,.006,.008,dark)
    box(center,.067,d+sign*.224,width,.134,.018,0x928f87)
   }
   if(j===4&&x===inner){
    box(center,1.76,d+.233,.335,.59,.018,0x305e49)
    for(let k=0;k<4;k++)box(center-.105+.07*k,1.76,d+.245,.009,.424,.007,0xaab584)
    box(side+.013,1.13,d,.026,.122,.162,0xcac2a8)
    for(const dz of [-.035,.035])box(side+.029,1.13,d+dz,.008,.061,.047,0xf3e9d3)
   }
  }
  box((inner+outer)/2,3.12,d,outer-inner,.32,.43,tile)
  if(j===3){
   // 140832 #46 and 100416 02:27. About 24 horizontal courses
   // below the sliding sash, with the vertical tiles on the return.
   const center=d+pitch/2,rows=24,skirt=.12,sill=skirt+rows*.052
   const head=2.48,sash=(head+sill)/2
   box(inner+.06,sash,center,.09,head-sill,3.46,0x29333d)
   for(let k=-2;k<=2;k++)box(inner+.117,sash,center+k*.856,.055,head-sill,.038,steel)
   for(const h of [sill,head])box(inner+.126,h,center,.13,.044,3.49,steel)
   box(inner+.055,sill/2,center,.019,sill,3.48,0xf0eee3)
   box(inner+.066,skirt/2,center,.023,skirt,3.48,0x928f87)
   for(let k=0;k<rows;k++)box(inner+.066,skirt+k*.052,center,.007,.005,3.48,dark)
   for(let k=-8;k<=8;k++)box(inner+.067,(sill+skirt)/2,center+k*.197,.009,sill-skirt,.005,dark)
  }else if(j===0){
   // 100416 02:59. The first recess is a high window with a tiled sill.
   box(inner+.095,1.88,d+1.96,.08,1.24,3.42,0x74776b)
   for(let i=-3;i<=3;i++)box(inner+.15,1.88,d+1.96+i*.56,.06,1.25,.036,steel)
   for(const h of [1.26,2.5])box(inner+.14,h,d+1.96,.135,.05,3.44,tile)
   for(let j=1;j<16;j++)box(inner+.052,j*.079,d+1.96,.009,.005,3.46,dark)
   for(let j=-8;j<=8;j++)box(inner+.052,.64,d+1.96+j*.2,.009,1.28,.005,dark)
  }
 }
 // Longitudinal beams above the window bays.
 for(let j=0;j<4;j++){
  const d=north+1.97+j*3.92
  box(inner+.16,2.92,d,.63,.43,3.92,tile)
  box(inner+.16,2.68,d,.65,.05,3.92,0xb3b19e)
 }
 // The red mat faces the ramp. The second panel from the south is open.
 for(const d of reveals){
  box(inner+.17,1.48,d,.74,2.96,.44,tile)
  for(let j=-2;j<=2;j++)box(pierFace,1.48,d+j*.086,.012,2.96,.006,dark)
  for(const sign of [-1,1])for(let j=1;j<9;j++)box(inner-.2+j*.082,1.48,d+sign*.22,.005,2.96,.008,dark)
  for(let j=1;j<12;j++)box(inner+.17,j*.245,d,.75,.006,.45,dark)
  box(inner+.17,.065,d,.76,.13,.46,0x928f87)
 }
 // 100416 02:42 and 02:54. A common backdrop is visible through
 // the entrance, sliding panes and transom. Depth is not surveyed.
 const back=inner-2.8
 for(const d of [17.775,20.225])box(inner-1.4,1.35,d,2.8,2.7,.05,0x625f57)
 for(const h of [.012,2.68])box(inner-1.4,h,19,2.8,.024,2.5,0x595854)
 box(back,1.35,19,.06,2.7,2.5,0x454744)
 for(let i=0;i<10;i++){
  const d=17.92+i*.24
  box(back+.04,2.09,d,.016,.42,.207,0xd5d5bd)
  box(back+.04,1.52,d,.016,.49,.207,0x929a8a)
 }
 const paneMat=new MeshStandardMaterial({color:0x61767a,transparent:true,opacity:.43,roughness:.24,depthWrite:false})
 function glass(x,h,z,height,width){
  const pane=new Mesh(new BoxGeometry(.014,height,width),paneMat)
  pane.position.set(x,y+h,z)
  scene.add(pane)
 }
 // The ribbed sliding leaf sits in front of the fixed panels.
 const bottom=1.02,header=2.13
 for(const z of [18.0625,18.6875,19.9375]){
  const sliding=z===18.6875,x=inner+(sliding?.175:.084)
  box(x,bottom/2,z,.043,bottom,.616,0xb4bbc2)
  if(sliding)for(let j=-7;j<=7;j++)box(x+.023,.51,z+j*.036,.009,.884,.006,0x838994)
  glass(x,(bottom+header)/2,z,header-bottom,.59)
  for(const h of [.056,bottom,header])box(x+.015,h,z,.064,.068,.626,steel)
  for(const side of [-1,1])box(x+.015,header/2,z+side*.294,.063,header,.037,steel)
 }
 for(const x of [inner+.085,inner+.18])box(x,.018,19,.026,.036,2.5,steel)
 for(const z of [18.375,19.625])glass(inner+.096,2.39,z,.47,1.225)
 for(const d of [17.75,19,20.25])box(inner+.134,2.39,d,.064,.506,.042,steel)
 for(const h of [header,2.645])box(inner+.144,h,19,.13,.052,2.5,steel)
 // Tile returns on the lintel, column plaque, lock and pulls.
 for(let i=0;i<30;i++)box(inner+.30,2.652,17.79+i*.083,.37,.008,.006,dark)
 for(let i=1;i<6;i++)box(inner+.135+i*.058,2.652,19,.006,.008,2.5,dark)
 box(pierFace+.018,1.69,17.53,.034,.128,.283,0x585145)
 box(pierFace+.038,1.704,17.53,.008,.087,.262,0xe5dec9)
 for(const z of [18.30,19.69])box(inner+.168,1.036,z,.096,.21,.065,0xc9bb95)
 box(inner+.235,.97,18.426,.057,.255,.07,steel)
 box(inner+.268,.95,18.426,.014,.048,.022,0x743538)
 box(inner+.115,1.62,19.94,.015,.72,.51,0xdadacf)
 box(inner+.115,1.48,18.07,.015,.31,.21,0xddd8cc)
 for(let i=0;i<7;i++)box(inner+.125,1.392+i*.067,19.94,.007,.012,.39,0x737678)
 box(inner+.48,.009,19.29,.56,.018,.91,0x793534)
 box(inner+.434,.078,20.075,.205,.156,.219,0x8a2631)
 const fire=new Mesh(new CylinderGeometry(.077,.077,.47,12),new MeshStandardMaterial({color:0xb11f30}))
 fire.position.set(inner+.434,y+.304,20.075)
 scene.add(fire)
 box(inner+.434,.556,20.075,.063,.061,.107,0x393936)
 box(inner+.517,.341,20.075,.012,.205,.06,0xe5dfcf)
 box(inner+.434,.583,20.075,.035,.025,.123,0x373737)
 function bentTube(points,radius){
  const path=new CatmullRomCurve3(points.map(([x,h,z])=>new Vector3(inner+x,y+h,z)))
  scene.add(new Mesh(new TubeGeometry(path,36,radius,8,false),new MeshStandardMaterial({color:0x302f2d})))
 }
 bentTube([[.43,.55,20.08],[.44,.54,20.16],[.45,.49,20.176],[.45,.23,20.176],[.46,.19,20.17]],.009)
 // 02:56. Each tube makes two opposite bends below the slatted seat.

 for(const d of [17.86,18.18]){
  bentTube([[.76,.018,d],[.34,.018,d],[.289,.031,d],[.274,.078,d],
   [.31,.12,d],[.643,.298,d],[.675,.35,d],[.65,.396,d],[.329,.413,d],
   [.303,.431,d],[.284,.742,d]],.014)
 }
 for(let j=0;j<6;j++)box(inner+.346+j*.066,.443,18.02,.061,.037,.41,0xc2aa83)
 box(inner+.305,.747,18.02,.041,.113,.41,0xc2aa83)
 for(const d of [17.86,18.18])box(inner+.328,.748,d,.01,.017,.019,0x463f36)
 box(inner+.55,.018,18.02,.026,.029,.32,0x383934)
 const win=16.23
 box(inner+.07,1.88,win,.067,1.19,2.11,0x757b70)
 for(let j=-2;j<=2;j++)box(inner+.112,1.88,win+j*.525,.045,1.2,.033,steel)
 for(let j=1;j<16;j++)box(inner+.052,j*.079,win,.009,.005,2.14,dark)
 for(let j=-5;j<=5;j++)box(inner+.052,.64,win+j*.2,.009,1.28,.006,dark)
 // 100416 02:29–02:34. The covered bay is between the two piers.
 // The film shows one draped face. What it conceals is unknown.
 const bayZ=21.73
 box(inner+.35,.59,bayZ,.61,1.16,1.94,0x9857aa)
 box(inner+.38,1.17,bayZ,.69,.035,1.96,0x805370)
 // The window continues behind a short, dark-framed white panel.
 box(inner+.065,1.88,bayZ,.04,1.22,1.98,0x606864)
 for(const offset of [-.97,0,.97])box(inner+.104,1.88,bayZ+offset,.044,1.24,.041,steel)
 for(const h of [1.26,2.50])box(inner+.11,h,bayZ,.09,.049,2,tile)
 box(inner+.184,1.39,bayZ-.22,.055,.404,.61,0x29292b)
 box(inner+.214,1.39,bayZ-.22,.009,.363,.569,0xe4e8e5)
 // Local plane +Z faces the ramp after the quarter turn. Vary fold
 // depth below the top seam and keep the hem clear of the floor.
 const cloth=new PlaneGeometry(1.96,1.16,80,14)
 const pos=cloth.attributes.position
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i),v=(.58-pos.getY(i))/1.16
  const ripple=Math.sin(22*u+v)+.48*Math.sin(41*u-2*v)+.32*Math.cos(13*u+3*v)
  pos.setZ(i,.029*v+(.004+.017*v)*ripple)
  pos.setY(i,pos.getY(i)+v*v*(.009+.008*Math.cos(12*u)))
 }
 cloth.computeVertexNormals()
 const cover=new Mesh(cloth,new MeshStandardMaterial({color:0xcb46bd,roughness:.97}))
 cover.rotation.y=Math.PI/2
 cover.position.set(inner+.722,y+.596,bayZ)
 scene.add(cover)
 // 140600 245–249 / 140832 11–14. Full-depth tiled return to
 // the beam. The vertical grille ends at the two inner reveals.
 const left=-55.48,right=-54.14,postLeft=-56.36
 const postCenter=(postLeft+left)/2
 box(postCenter,1.788,30.93,left-postLeft,3.576,.38,tile)
 for(let i=1;i<11;i++)box(postLeft+i*.08,1.788,31.123,.006,3.576,.007,dark)
 for(let i=1;i<15;i++)box(postCenter,i*.244,31.123,left-postLeft,.006,.007,dark)
 box(postCenter,.064,31.128,left-postLeft,.128,.019,0x88847b)
 box(-54.97,3.292,31.005,2.026,.56,.34,tile)
 box(-54.97,3.015,31.004,2.028,.032,.355,0xc4bdaa)
 const span=right-left,mid=(left+right)/2
 for(let j=0;j<=10;j++)box(left+j*span/10,.65,railZ,.016,1.16,.022,0xe4e4dc)
 for(const h of [.08,1.22])box(mid,h,railZ,span,.042,.038,0xe4e4dc)
 const metal=new MeshStandardMaterial({color:0xb2b7b8,metalness:.44,roughness:.28})
 const from=-55.806,to=-53.969,tubeZ=31.206
 for(const h of [1.39,1.85]){
  const handrail=new Mesh(new CylinderGeometry(.022,.022,to-from,16),metal)
  handrail.rotation.z=Math.PI/2
  handrail.position.set((from+to)/2,y+h,tubeZ)
  scene.add(handrail)
  for(const [x,z] of [[from,31.12],[to,31.02]]){
   box(x,h,(tubeZ+z)/2,.035,.038,tubeZ-z,steel)
   box(x,h,z+.012,.081,.087,.024,steel)
  }
 }
 // North wall of the landing, visible at the foot of the short stairs.
 box(-57.66,1.61,26.87,2.11,3.22,.22,tile)
 // 140832 18–23 and 121318 181–186. A single upper pane, a
 // waist rail and a low kick plate. Keep both notices clear of the frame.
 const door=-57.39
 box(door,1.21,27.006,1.03,2.42,.048,0x494b48)
 box(door,1.714,27.043,.886,1.288,.034,0x627583)
 box(door,.588,27.043,.886,.884,.034,0x485454)
 for(const x of [door-.474,door+.474])box(x,1.223,27.067,.063,2.43,.076,steel)
 for(const h of [.114,1.05,2.39])box(door,h,27.067,.954,.059,.073,steel)
 box(door,1.598,27.076,.328,.451,.022,0xe2ddcf)
 for(let i=0;i<5;i++)box(door,1.707-i*.045,27.089,.21,.007,.006,0xbeb9ad)
 box(door-.406,1.027,27.105,.068,.262,.052,tile)
 box(door-.406,1.027,27.145,.037,.183,.041,dark)
 box(door,.044,27.128,1.032,.088,.184,0x928f87)
 box(-56.694,2.08,27.04,.33,.139,.04,tile)
 box(-56.694,2.08,27.064,.24,.033,.01,dark)
 box(door,.009,27.43,.64,.018,.39,0x38383a)
 box(-58.329,1.757,27.016,.50,.934,.051,0x57564c)
 box(-58.329,1.757,27.046,.436,.867,.017,0xe2ddcb)
 for(let j=0;j<7;j++)box(-58.49+j*.052,1.76,27.058,.01,.57,.007,0xbab4a4)
 box(-59.01,1.811,27.009,.676,.729,.048,0x564b82)
 for(let j=0;j<6;j++)box(-59.01,2.039-j*.088,27.037,j===0?.32:.542,.011,.009,0xb2adc9)
 box(-58.804,1.063,27.052,.302,.26,.035,0xddd3c1)
 for(const x of [-58.88,-58.73])box(x,1.06,27.073,.044,.073,.012,0x87312d)
 // Folding desk has two runners and a low shelf.
 box(-58.391,.76,27.35,.655,.06,.54,0x9d7658)
 for(const x of [-58.67,-58.112]){
  box(x,.38,27.34,.038,.76,.057,steel)
  box(x,.04,27.34,.062,.07,.52,steel)
 }
 box(-58.391,.229,27.32,.578,.039,.356,steel)
 box(-58.391,.706,27.618,.608,.061,.026,0x624632)
 // Folding chair between the table and the foot of the handrail.
 box(-58.92,.43,27.42,.35,.042,.39,0x918673)
 box(-58.92,.718,27.26,.35,.18,.04,0x918673)
 for(const x of [-59.07,-58.77]){
  box(x,.56,27.26,.025,.52,.026,steel)
  for(const sign of [-1,1]){
   const leg=new Mesh(new CylinderGeometry(.014,.014,Math.hypot(.42,.34),8),metal)
   leg.rotation.x=sign*Math.atan2(.34,.42)
   leg.position.set(x,y+.21,27.42)
   scene.add(leg)
  }
 }
 for(const [x,lift] of [[-59.29,0],[-56.705,.19]]){
  const bottle=new Mesh(new CylinderGeometry(.077,.082,.618,16),new MeshStandardMaterial({color:0xa61e28}))
  bottle.position.set(x,y+lift+.337,27.184)
  scene.add(bottle)
  box(x,lift+.04,27.184,.165,.044,.167,0x433933)
  box(x,lift+.67,27.184,.068,.095,.064,0x373638)
  if(lift)box(x,lift+.058,27.09,.136,.082,.195,steel)
  box(x,lift+.72,27.184,.19,.058,.083,0x373638)
  box(x,lift+.39,27.267,.109,.23,.014,0xe0dbcd)
 }
}
