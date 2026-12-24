import * as T from 'three'

export function buildPrimitives({finish,scene}){
 const batches=new Map(),walls=[],cube=new T.BoxGeometry()
 function box(x,y,z,w,h,d,color,g=cube){
  if(g===cube)g=finish.kind(color,w,h,d,cube)
  else if(g.userData.useBoxFinish)finish.mats.set(g,finish.mats.get(finish.kind(color,w,h,d,cube)))
  if(!batches.has(g))batches.set(g,[])
  const item=[new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),new T.Color(color)]
  batches.get(g).push(item)
  return item
 }
 function block(x,z,w,d){walls.push([x,z,w/2+.34,d/2+.34])}
 function label(text,x,y,z,width){
  const c=document.createElement('canvas');c.width=1024;c.height=128
  const a=c.getContext('2d');a.fillStyle='#254741';a.fillRect(0,0,1024,128);a.fillStyle='#fff5cd';a.font='bold 83px sans-serif';a.textAlign='center';a.fillText(text,512,94,985)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(width,width/8),new T.MeshBasicMaterial({map:t}));m.position.set(x,y,z);scene.add(m)
 }
 return {batches,walls,block,box,cube}
}
