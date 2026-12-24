// 170957 00:40–44. The upper tray is vertical. It turns out over the
// recessed shoulder, then bends towards the east jamb above the kerb.
// Keep the overhead fittings inside the shoulder, outside the through lane.
export function rampServices(box,line){
 const frame=0x444942,pane=0x35413c,steel=0x797b77,cable=0x383935
 const face=-53.77,windowZ=37.42,sill=-3.46
 // Both top-hung leaves meet the same mullion, including the lower pane.
 const leaf=.68,width=.57,top=sill+2*leaf
 box(face,top-leaf,windowZ,.042,2*leaf,width,0x1c2320)
 for(const d of [-1,1])box(face-.03,top-leaf,windowZ+d*width/2,.065,2*leaf+.04,.032,frame)
 for(let i=0;i<=2;i++){
  const h=top-leaf*i
  box(face-.03,h,windowZ,.063,.04,width,frame)
  if(i===2)break
  const throwX=.22,rise=leaf-.06
  const [m]=box(face-.03-throwX/2,h-rise/2,windowZ,.026,rise,width-.056,pane)
  m.elements[4]=throwX
  m.elements[1]=-.026*throwX/rise
  for(const side of [-1,1]){
   const z=windowZ+side*(width/2-.027)
   line(face-.03,h,z,face-.03-throwX,h-rise,z,.031,frame)
  }
  box(face-.03-throwX,h-rise,windowZ,.038,.037,width-.04,frame)
 }
 const base=-3.12,high=3.51,back=36.085,depth=.68
 const left=-55.59,right=-54.54,end=-53.99
 const zAt=x=>back+.18*Math.max(0,x-right)/(end-right)
 const elbow=base+.23
 for(const x of [left,right]){
  box(x,(high+elbow)/2,back,.04,high-elbow,.06,steel)
  for(const y of [base,base+.16])line(x,y,back,x,y,back+depth,.033,steel)
  box(x,elbow,back+.035,.105,.31,.073,frame)
  box(x,elbow,back+depth/2,.034,.042,depth+.04,steel)
  box(x,elbow-.05,back+depth,.032,.13,.032,steel)
 }
 for(let y=elbow;y<high;y+=.18)box((left+right)/2,y,back,right-left,.024,.031,steel)
 for(const y of [base,base+.16])for(const dz of [0,depth]){
  for(const [x,u] of [[left,right],[right,end]])
   line(x,y,zAt(x)+dz,u,y,zAt(u)+dz,.028,steel)
 }
 for(const [a,b,n] of [[left,right,6],[right,end,4]]){
  for(let j=0;j<n;j++){
   const x=a+j*(b-a)/n,z=zAt(x)
   box(x,base+.02,z+depth/2,.026,.027,depth,steel)
   for(const d of [0,depth])box(x,base+.08,z+d,.024,.17,.024,steel)
  }
 }
 box(end,base+.22,zAt(end)+depth/2,.039,.41,depth,frame)
 line(right,base+.35,zAt(right)+depth,end,base+.35,zAt(end)+depth,.03,steel)
 for(const x of [right,(right+end)/2,end])box(x,base+.25,zAt(x)+depth,.028,.224,.031,steel)
 for(const y of [base,base+.16])box((left+right)/2,y,back+depth,.126,.061,.025,0xc2b764)
 for(const d of [0,.05,.1]){
  const x=right-.25+d
  line(x,high,36.15,x,base+.30,36.15,.024,cable)
  line(x,base+.30,36.15,x+.09,base+.09,36.42+d,.024,cable)
  line(x+.09,base+.09,36.42+d,end,base+.09,36.72+d,.024,cable)
 }
 for(const h of [.17,.21])line(-56.8,base+h,36.066,right-.14,base+h,36.066,.021,0x797b77)
}
