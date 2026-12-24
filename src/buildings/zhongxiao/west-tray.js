// 100416 00:44–47, 00:51–54. Suspended ladder tray with a quarter bend
// above the stair jamb. Dimensions are fitted to the adjacent transom.
export function westTray(b,line){
 const frame=0xa09c94,steel=0x585654,beam=0x928c80
 const y=2.955,cx=-52.25,cz=45.81,r=.58,w=.23
 const end=-49.57,wall=43.37,z=cz+r,x=cx-r
 // A single centreline parameterization for both rails and the cables.
 const run=end-cx,arc=r*Math.PI/2,length=run+arc+cz-wall
 function point(s,offset,h){
  if(s<=run)return [end-s,h,z+offset]
  if(s>=run+arc)return [x-offset,h+.23*(s-run-arc)/(cz-wall),cz-(s-run-arc)]
  const a=(s-run)/r
  return [cx-(r+offset)*Math.sin(a),h,cz+(r+offset)*Math.cos(a)]
 }
 function strand(offset,height,t,c){
  let p=point(0,offset,height)
  for(const s of [...Array.from({length:9},(_,i)=>run+i*arc/8),length]){
   const q=point(s,offset,height)
   line(...p,...q,t,c)
   p=q
  }
 }
 for(const sign of [-1,1])strand(sign*w,y+.033,.047,frame)
 for(let j=0;j<7;j++)strand((j-3)*.051,y+.041+(j%2)*.019,.032,[steel,0x343536,0x716859][j%3])
 const steps=Math.ceil(length/.205)
 for(let i=0;i<=steps;i++){
  const s=length*i/steps
  line(...point(s,-w,y),...point(s,w,y),.032,frame)
 }
 for(const s of [.25,1.62,run-.08,run+arc+.21,length-1.22,length-.22]){
  line(...point(s,-.29,y-.036),...point(s,.29,y-.036),.046,steel)
  for(const side of [-.27,.27]){
   const [u,height,v]=point(s,side,y)
   const bottom=height-.046
   b(u,(bottom+3.4)/2,v,.012,3.4-bottom,.012,steel)
  }
 }
 // Beam along the tray, and two runs over the scooter opening.
 b(-51.175,3.238,46.03,4.35,.30,.33,beam)
 b(-51.175,3.324,44.94,1.09,.052,.103,0xede8d8)
 for(const v of [46.52,48.25])b(-54.32,3.227,v,10.08,.346,.31,beam)
 b(-56.46,3.23,47.39,5.80,.34,.23,beam)
 b(-53.61,3.21,47.23,.52,.38,3.31,beam)
}
