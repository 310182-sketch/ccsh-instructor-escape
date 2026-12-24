// Distances are CSS pixels. Keep the ground point below the pinch midpoint
// stationary, including the foreshortening of the oblique camera.
export function controls(canvas,air,look,zoomLens){
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
 const view={x:0,z:4,zoom:1,forward:0,right:0}
 const points=new Map(),pad=document.querySelector('#pad'),knob=pad.firstElementChild
 const reset=document.querySelector('#resetView')
 const more=document.querySelector('#more')
 function menu(open){
  document.body.classList.toggle('expanded',open)
  more.setAttribute('aria-expanded',String(open))
  more.setAttribute('aria-label',open?'收起地點選單':'展開地點選單')
  more.textContent=open?'×':'•••'
 }
 more.onclick=()=>{cancel();menu(!document.body.classList.contains('expanded'))}
 document.querySelector('footer').addEventListener('click',()=>menu(false))
 document.querySelector('select').addEventListener('change',()=>menu(false))
 addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
 let stick=null
 const scale=()=>Math.max(178/innerWidth,150/Math.max(1,innerHeight-94))/view.zoom
 function transform(x,y,u,v,factor){
  if(!air().active){
   if(factor!==1)reset.hidden=zoomLens(factor)===1
   return
  }
  const before=scale()
  view.zoom=clamp(view.zoom*factor,1,16)
  const after=scale(),k=air().tilted?Math.hypot(160,79)/160:1
  view.x=clamp(view.x+(x-innerWidth/2)*before-(u-innerWidth/2)*after,-91,91)
  view.z=clamp(view.z+((y-innerHeight/2)*before-(v-innerHeight/2)*after)*k,-74,82)
  if(view.zoom===1&&factor<1){view.x=0;view.z=4}
 }
 function pose(){
  const [a,b]=points.values()
  return b?[(a.x+b.x)/2,(a.y+b.y)/2,Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))]:[a.x,a.y,0]
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||points.size>=2)return
  menu(false)
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 canvas.onpointermove=e=>{
  if(!points.has(e.pointerId))return
  const [x,y,d]=pose()
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const [u,v,len]=pose()
  if(d||air().active)transform(x,y,u,v,d?len/d:1)
  else look(u-x,v-y)
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>points.delete(e.pointerId)
 canvas.addEventListener('wheel',e=>{
  if(!air().active||e.ctrlKey)return
  e.preventDefault()
  transform(e.clientX,e.clientY,e.clientX,e.clientY,Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-250,250)*.002))
 },{passive:false})
 function release(){
  pad.classList.remove("held")
  stick=null
  view.right=view.forward=0
  knob.style.transform=''
 }
 function steer(e){
  if(e.pointerId!==stick)return
  const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
  const radius=r.width*.33,d=Math.hypot(dx,dy),ratio=clamp((d-5)/(radius-5),0,1)/Math.max(d,1)
  view.forward=-dy*ratio
  view.right=dx*ratio
  knob.style.transform='translate('+dx*ratio*radius+'px,'+dy*ratio*radius+'px)'
 }
 pad.onpointerdown=e=>{
  if(stick!==null)return
  pad.classList.add("held")
  stick=e.pointerId
  pad.setPointerCapture(stick)
  steer(e)
 }
 pad.onpointermove=steer
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===stick)release()}
 function cancel(){points.clear();release()}
 function home(){
  cancel()
  if(air().active){view.x=0;view.z=4;view.zoom=1}
  else {zoomLens(0);reset.hidden=true}
 }
 // A browser can suppress the synthetic click following a pinch.
 // Reset is idempotent, so keep click support for keyboard and mouse too.
 reset.onpointerup=e=>{
  if(e.pointerType!=='touch')return
  const r=reset.getBoundingClientRect()
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)home()
 }
 reset.onclick=home
 addEventListener('blur',cancel)
 addEventListener('resize',cancel)
 document.addEventListener('visibilitychange',cancel)
 return {view,scale,home,switchMode(){cancel();menu(false);reset.textContent=air().active?'重設鳥瞰':'重設縮放';reset.hidden=!air().active&&zoomLens(1)===1}}
}
