import {CanvasTexture,CylinderGeometry,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three'

// 170957 01:43, 01:45 and 162848 01:09.18. A comb frame in front
// of broader fins. Keep the existing clear span between masonry posts.
export function westGate(box,scene,stone,metal){
 const mid=-46.1,span=4.4,front=54.09,back=54.40
 const low=.171,high=1.85,h=high-low,center=(low+high)/2
 const finish=0x252930,edge=0x393f48,depth=back-front
 const count=14,pitch=span/count
 for(const side of [-1,1]){
  const x=mid+side*2.42
  box(x,1.012,54.22,.41,1.884,.45,stone)
  box(x,1.987,54.22,.42,.06,.46,stone)
  box(x-side*.195,1.696,front,.086,.16,.11,metal)
  box(x-side*.234,1.698,front,.089,.051,.088,finish)
 }
 for(const z of [front,back]){
  for(const y of [low,high])box(mid,y,z,span+.028,.036,.036,finish)
 }
 for(let i=0;i<count;i++){
  const x=mid-span/2+(i+.5)*pitch
  box(x,center,back,.175,h,.048,finish)
  box(x-.082,center,back-.026,.012,h,.012,edge)
 }
 for(let i=0;i<=2*count;i++){
  const x=mid-span/2+i*pitch/2
  box(x,center,front,.029,h,.038,edge)
  for(const y of [low,high])box(x,y,(front+back)/2,.029,.032,depth,finish)
 }
 // Wheel track, two rollers, and the drive cover on the east end.
 box(mid,.079,front,4.54,.018,.052,metal)
 const roller=new CylinderGeometry(.073,.073,.043,18).rotateX(Math.PI/2)
 for(const dx of [-1.69,1.69])box(mid+dx,.149,front-.018,1,1,1,finish,roller)
 box(mid+1.94,.258,front+.14,.32,.343,.242,edge)
 box(mid+1.94,.438,front+.14,.345,.027,.266,metal)
 // The warning is roughly a fifth of the leaf width. Text is a reading
 // of the moving close-up, not a transcription of a measured sign.
 box(mid,1.389,front-.032,.91,.127,.022,0xeeb340)
 const label=document.createElement('canvas')
 label.width=768;label.height=100
 const ctx=label.getContext('2d')
 ctx.fillStyle='#efb748';ctx.fillRect(0,0,768,100)
 ctx.fillStyle='#882b17';ctx.font='bold 55px sans-serif'
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillText('車輛專用出入口，人員請由大門進出',384,51,744)
 const map=new CanvasTexture(label)
 map.colorSpace=SRGBColorSpace
 const sign=new Mesh(new PlaneGeometry(.908,.125),new MeshBasicMaterial({map}))
 sign.rotation.y=Math.PI
 sign.position.set(mid,1.389,front-.045)
 scene.add(sign)
}
