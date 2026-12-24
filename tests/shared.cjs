// Walk both directions through the December 18 route with the live move
// function. Catch jumps, unconnected thresholds and walls across the path.
const {chromium}=require('playwright-core')
const fs=require('fs')
const assert=require('node:assert/strict')

const east=[[47,25],[47,29],[40.2,29],[40.2,33.42]]
for(let i=1;i<=3;i++)east.push([44.94,33.42],[44.94,29],[47,29],[47,25],[47,29],[40.2,29],[40.2,33.42])
const film1=[[-3.56,37.94],[13.33,37.94],[13.33,33.58],[40.2,33.58],[44.94,33.58],[44.94,29],[47,29],[47,26],[47,29],[40.2,29],[40.2,33.58],[44.94,33.58],[44.94,29],[47,29],[47,26],[47,29],[44.94,29],[44.94,33.58],[50.5,33.58]]
const film2=[[-53.36,33.26],[-53.36,37.12],[-55.35,37.12],[-55.35,39.64],[-58,39.64],[-58,44.57],[-49.84,44.57],[-51.62,44.57],[-51.62,47.87],[-51.62,44.57],[-49.84,44.57],[-46.1,44.57],[-46.1,29.49],[-30,29.49],[-46.1,29.49],[-46.1,52.44],[-68.1,52.44],[-68.1,47.8],[-53,47.8]]
const link=[[36,33.58],[38.31,33.58],[38.31,25.47],[47,25.47],[47,29]]
const lower=[[47,29],[47,-22.8],[47,29]]
const sideStair=[[44.94,33.42],[58.26,33.42],[44.94,33.42]]
const returnTrip=[[38.31,31],[38.31,33.46],[40.2,33.46],[40.2,29],[40.2,33.46],[44.94,33.46],[44.94,29],[44.94,33.46],[38.31,33.46],[38.31,31]]
// 100912 #320–344. Cross the raised sill, descend and pass both trays.
const turn4=[[47.12,27],[47.12,29],[44.94,29],[44.94,33.45],[53.72,33.45],[44.94,33.45],[37.16,33.45]]
// #344–399. The only approach to this view runs between the basin and pier.
const wash4=[[38.54,33.45],[33.24,33.45],[33.24,32.55],[33.24,33.45],[17.28,33.45]]
// 100912 #400–469. Cross the narrow chair turn and both yellow strips.
const span4=[[20,33.45],[13.34,33.45],[13.34,37.94],[-4.28,37.94]]
const descent=[[-4.28,37.94],[-5.73,36.61],[-6.43,36.01],[-7.36,35.71],[-6.28,35.02],[-6.28,31.53],[-6.05,31.12],[-.84,31.25],[-.84,36.65]]
// 100912 #515–565. Turn around the case, then pass both seating groups.
const reading=[[-.84,36.65],[-7.85,36.51],[-9.55,36.3],[-10.36,36.02],[-12.68,35.3],[-13.36,35.1],[-13.36,32.08],[-13.36,35.1],[-17.74,35.1],[-18.5,33.35],[-21,33.26]]
// 163307 01:56–01:58 and 121318 #6. Pass the two basins at the same
// pier before approaching the rail in the next open bay.
const wash3=[[-18.5,33.35],[-21.53,33.26],[-26.3,33.26],[-27.1,32.08],[-27.1,33.26],[-32.27,33.26],[-39.5,33.26]]
const routes=[[2,wash3],[2,wash3.slice().reverse()],[2,reading],[2,reading.slice().reverse()],[3,descent],[2,descent.slice().reverse()],[3,span4],[3,span4.slice().reverse()],[3,wash4],[3,wash4.slice().reverse()],[3,turn4],[3,turn4.slice().reverse()],[0,east],[4,east.slice().reverse()],[1,film1],[1,film2],[2,film1.slice().reverse()],[1,link],[1,link.slice().reverse()],[1,lower],[2,lower],[2,sideStair],[2,[[40.2,33.46],[30,33.46],[40.2,33.46]]],[1,returnTrip]]
const northStart=routes.length
for(const k of [1,2]){
 const path=[[47.12,24],[47.12,-23.12],[43.62,-26.62],[45.05,-27.95],[42,-27.95],[28,-27.95],[12.86,-27.95],...(k===2?[[-23.35,-27.95],[12.86,-27.95]]:[]),[12.86,-39.42]]
 routes.push([k,path],[k,path.slice().reverse()])
}
routes.push([1,[[12.86,-27.95],[-22.47,-27.95],[12.86,-27.95]]])
routes.push([3,[[12.86,-27.95],[-23.35,-27.95],[12.86,-27.95],[28,-27.95],[42,-27.95],[45.05,-27.95],[43.62,-26.62],[47.12,-23.12]]])
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:512,height:288}})
 const src=fs.readFileSync('src/main.js','utf8').trimEnd().replace(/requestAnimationFrame\(frame\)$/,'')+`
 window.renaiClearance=()=>{
  active=null
  return [2,3].map(k=>{
   deck=k
   return [[-5.6,46.9],[15.99,46.9],[-8.65,47.27],[-14.64,47.36],[18.15,47.31],[27.65,47.36]].every(([v,edge])=>{
    x=47.12;z=v
    return free(x,z)&&!free(edge,z)
   })
  })
 }
 window.sideLanding=()=>{
  deck=2;active=null;x=53.9;z=33.42
  const base=walkHeight()
  let steps=0
  for(let i=1;i<=95;i++){
   const prev=walkHeight()
   move(53.9+i*.05,33.42)
   if(walkHeight()-prev>.1)steps++
  }
  return [steps,Math.round((walkHeight()-base)*1000),x>58.25&&x<58.55,!free(x,34.1)]
 }
 window.sideTurn=()=>{
  deck=2;active=null;x=44.94;z=33.46
  const y=walkHeight()
  for(let i=0;i<50;i++)move(x+.04,z)
  const along=x>46.9
  for(let i=0;i<20;i++)move(x,z-.04)
  const blocked=z>33.36&&z<33.46
  for(let i=0;i<6;i++)move(x,z+.04)
  for(let i=0;i<65;i++)move(x+.04,z)
  return [along,blocked,x>49.48,Math.round((walkHeight()-y)*1000)]
 }
 window.leftBend=()=>{
  deck=1; active=null;x=44.94;z=29
  const profile=[]
  for(const [u,v] of [[40.2,29],[40.2,33.46],[40.2,29],[44.94,29]]){
   const a=x,b=z,n=Math.ceil(Math.hypot(u-a,v-b)/.03)
   let rises=0
   for(let j=1;j<=n;j++){
    const h=walkHeight()
    move(a+(u-a)*j/n,b+(v-b)*j/n)
    const dy=walkHeight()-h
    if(Math.abs(dy)>.001){
     if(Math.abs(Math.abs(dy)-3.11/19)>.001)throw Error('unexpected rise '+dy)
     rises+=Math.sign(dy)
    }
   }
   if(Math.hypot(x-u,z-v)>.001)throw Error('blocked turn')
   profile.push([rises,Math.round(walkHeight()*1000),deck])
  }
  return profile
 }
 window.displayTurn=()=>{
  deck=1;active=null;x=45.4;z=29
  const base=walkHeight()
  for(let i=1;i<=32;i++)move(45.4+i*.05,29)
  const clear=x>46.99
  for(let i=0;i<12;i++)move(x,z+.04)
  const guard=z>29.04&&z<=29.11
  for(let i=0;i<32;i++)move(x,z-.04)
  return [clear,guard,z<27.9,Math.round((walkHeight()-base)*1000)]
 }
 window.shortFlights=()=>[1,2,3].map(k=>{
  deck=k;active=null;x=44.94;z=33.42
  const base=walkHeight()
  let n=0
  for(let i=1;i<=88;i++){
   const prev=walkHeight()
   move(44.94,33.42-i*.05)
   if(walkHeight()-prev>.05)n++
  }
  const top=walkHeight()
  for(let i=1;i<=40;i++)move(44.94+i*.05,29.02)
  if(x<46.9)throw Error('blocked threshold '+k)
  return [n,Math.round((top-base)*1000),Math.round((walkHeight()-top)*1000)]
 })
 window.walkTour=([k,points])=>{
  active=null;deck=k;[x,z]=points[0]
  if(k===1&&x< -50){
   const start=[x,z]
   deck=0
   for(const [u,v,dx,dz] of [[-49.9,47.38,.05,0],[-49.9,49.48,.05,0],[-46.1,54.36,0,.05]]){
    x=u;z=v
    if(free(x+dx,z+dz))throw Error('Missing barrier at '+[u,v])
   }
   deck=k;[x,z]=start
  }
  let count=0,max=0
  const errors=[]
  const obstacles=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>!m[1]&&!m[2]&&!m[4]&&!m[6]&&!m[8]&&!m[9]&&m[13]+m[5]/2>0)
  const rotated=[...batches.values()].flat().map(([m])=>m).filter(m=>{
   const e=m.elements
   return e[2]&&e[8]&&e[12]>34&&e[12]<52&&e[14]<-19&&e[14]>-34&&Math.abs(e[5])>.15
  }).map(m=>m.clone().invert())
  const probe=new T.Vector3()
  const seen=new Set()
  const slabs=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>!m[2]&&!m[4]&&!m[6]&&!m[8]).filter(m=>m[5]<.35&&m[0]>.08&&m[10]>.08)
  const gaps=[]
  for(const [u,v] of points.slice(1)){
   const a=x,c=z,n=Math.ceil(Math.hypot(u-a,v-c)/.052)
   for(let j=1;j<=n;j++){
    const h=walkHeight(),tx=a+(u-a)*j/n,tz=c+(v-c)*j/n
    move(tx,tz)
    if(Math.hypot(tx-x,tz-z)>.001)return {block:[x,z,deck,u,v,h],errors}
    const y=walkHeight()
    max=Math.max(max,Math.abs(y-h))
    if(Math.abs(y-h)>.205)errors.push(['jump',x,z,h,y])
    if((sharedY(deck,x,z)??tourHeight(deck,x,z))!==undefined&&count%3===0&&!slabs.some(m=>
     Math.abs(x-m[12])<m[0]/2+.008&&Math.abs(z-m[14])<m[10]/2+.008&&Math.abs(m[13]+m[1]*(x-m[12])/m[0]+m[9]*(z-m[14])/m[10]+m[5]/2-y)<.035)){
     const floorHit=x>42.9&&z< -23&&new T.Raycaster(new T.Vector3(x,y+.25,z),new T.Vector3(0,-1,0),0,.28).intersectObjects(scene.children,false).some(hit=>Math.abs(hit.point.y-y)<.01)
     if(!floorHit&&(!gaps.length||Math.hypot(x-gaps.at(-1)[0],z-gaps.at(-1)[1])>.8))gaps.push([x,z,y])
    }
    if(x>35&&z<-21&&deck>0&&deck<3){
     for(const inv of rotated){
      probe.set(x,y+1.2,z).applyMatrix4(inv)
      if(Math.max(Math.abs(probe.x),Math.abs(probe.y),Math.abs(probe.z))<.5)throw Error('rotated obstruction '+[x,z,y])
     }
    }
    if(count++%3===0&&deck>=0)for(const m of obstacles){
     if(Math.abs(x-m[12])>m[0]/2+.06||Math.abs(z-m[14])>m[10]/2+.06||m[13]+m[5]/2<y+.35||m[13]-m[5]/2>y+1.76||seen.has(m))continue
     seen.add(m);errors.push(['clip',x,z,y,m[12],m[13],m[14],m[0],m[5],m[10]])
    }
   }
  }
  return {deck,count,max,errors,gaps}
 }
 `
 const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()+'/src'},bundle:true,write:false}).outputFiles[0].text
 await p.route('**/campus.js',q=>q.fulfill({body:js,contentType:'application/javascript'}))
 await p.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
 // Walk each short flight independently and measure the last threshold.
 assert.deepEqual(await p.evaluate(()=>window.renaiClearance()),[true,true])
 assert.deepEqual(await p.evaluate(()=>window.sideLanding()),[12,1860,true,true])
 assert.deepEqual(await p.evaluate(()=>window.sideTurn()),[true,true,true,0])
 assert.deepEqual(await p.evaluate(()=>window.leftBend()),[[10,5927,1],[9,7400,2],[-9,5927,1],[-10,4290,1]])
 assert.deepEqual(await p.evaluate(()=>window.displayTurn()),[true,true,true,0])
 const levels=await p.evaluate(()=>window.shortFlights())
 assert.deepEqual(levels,[[4,590,0],[7,665,0],[8,1200,150]])
 const logs=await p.evaluate(r=>r.map(window.walkTour),routes)
 console.log(JSON.stringify(logs,(k,v)=>typeof v==='number'?+v.toFixed(3):v))
 for(const [i,t] of logs.entries()){
  assert.equal(t.block,undefined)
  if(i>=northStart)assert.ok(t.max<1e-6,"north turn must stay level")
  assert.equal(t.deck,[2,2,2,2,2,3,3,3,3,3,3,3,4,0,2,-1,1,1,1,1,2,2,2,1,1,1,2,2,1,3][i])
  assert.deepEqual(t.errors,[])
  assert.deepEqual(t.gaps,[])
 }
 }finally{await browser.close()}
})()
