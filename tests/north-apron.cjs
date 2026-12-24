// Exercise the same ground controller and grade used by the walkthrough.
const fs=require('node:fs'),{chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:480,height:270}})
  const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('src/main.js','utf8')+`
  window.checkApron=()=>{
   active=null;deck=0;x=-32;z=-14.6
   for(const [u,v] of [[-25.86,-16.53],[-24.98,-16.67],[-25.27,-15.84],[-26.68,-16.49],[-25.82,-17.39],[-26,-15.19]]){
    if(free(u,v))throw Error('stone seating and tree '+[u,v])
   }
   for(const [u,v] of [[-25.47,-18.5],[-24.13,-18.81],[-24.13,-19.62],[-23.42,-17.93]]){
    if(!free(u,v)||Math.abs(elevation(u,v)-grade(u,v))>.01)throw Error('paved approach '+[u,v])
   }
   if(free(-.085,-26.43)||free(30.8,-26.43)||!free(-5.95,-26.43))throw Error('Xinyi round wall collision')
   let count=0
   // Follow the grey paving across both drain covers, then walk south
   // past the stools and return on the brick path.
   x=-26.83;z=-19.62
   for(const [u,v] of [[-24.13,-19.62],[-24.13,-18.81],[-22.76,-18.81],[-22.76,-14.35],[-22.76,-19.62],[-26.83,-19.62]]){
    const px=x,pz=z,n=Math.ceil(Math.hypot(u-px,v-pz)/.05)
    for(let j=1;j<=n;j++){
     const a=px+(u-px)*j/n,b=pz+(v-pz)*j/n
     move(a,b)
     if(Math.hypot(x-a,z-b)>.001||Math.abs(elevation(x,z)-grade(x,z))>.01)throw Error('table bypass '+[a,b,x,z])
     count++
    }
   }
   for(const v of [-18.05,-17.4]){
    for(let i=0;i<=160;i++){
     x=-23+i*.1;z=v
     if(!free(x,z)||Math.abs(elevation(x,z)-grade(x,z))>.01)throw Error('apron '+[x,z])
     count++
    }
   }
   // Check the five supports below the skewed ramp independently of the
   // planter collisions, which also block parts of their former locations.
   const posts=walls.filter(([, ,w,d])=>Math.abs(w-.4675)<.0001&&Math.abs(d-.47)<.0001)
   for(let i=0;i<=4;i++){
    const u=-24.288+27.968*i/4,v=-24.03-1.29*i/4
    const match=posts.filter(([a])=>Math.abs(a-u)<.001)
    if(match.length!==1||Math.abs(match[0][1]-v-.57)>.001||free(u,v+.57))throw Error('ramp support '+i)
    for(const dz of [-1.06,-.63,0,.63,1.06]){
     const clearance=2.79+1.5*i/4-.38-elevation(u,v+dz)
     if(lowGallery(u,v+dz)!==(clearance<1.93))throw Error('beam clearance '+[i,dz])
    }
   }
   // 04:42. Drain lids at the bottom of the steps stay flush.
   x=-21.94;z=-21.51
   for(let i=1;i<=245;i++){
    const u=-21.94+i*12.24/245
    move(u,-21.51)
    if(Math.abs(x-u)>.001||Math.abs(z+21.51)>.001||Math.abs(elevation(x,z)-grade(x,z))>.01)throw Error('drain strip '+u)
    count++
   }
   // The temporary sheet occupies the track-side strip, not the brick walk.
   for(let i=0;i<9;i++)if(free(-21.6+.87*i,-15.57))throw Error('cover '+i)
   for(const u of [-23.39,-17.296,-10.304,-3.312,3.68,6])for(const v of [-24.12,-25.52]){
    if(free(u,v))throw Error('missing planter '+[u,v])
   }
   if(free(-6.5,-20.24)||!free(-6.5,-19.45))throw Error('bench clearance')
   // Cross each clear lower tread under the planter fronts in both directions.
   for(let j=0;j<3;j++){
    x=-21.9;z=-22.04-(j+.5)*.47
    for(const dir of [1,-1])for(let i=1;i<=528;i++){
     const u=-21.9+(dir===1?i:528-i)*.05
     move(u,z)
     if(Math.abs(x-u)>.001||Math.abs(elevation(x,z)-(j+1)*.125)>.001)throw Error('cross tread '+[j,x,u])
     count++
    }
   }
   for(const u of [-15.8,-8,-1,1.85]){
    x=u;z=-21.94
    const steps=u===-1?83:90 // Finish at the new west window wall.
    for(const dir of [1,-1])for(let i=1;i<=steps;i++){
     const target=-21.94-(dir===1?i:steps-i)*.05
     const last=elevation(x,z)
     move(u,target)
     if(Math.abs(z-target)>.001||Math.abs(elevation(x,z)-last)>.13)throw Error('stair '+[x,z,target])
    }
    for(let j=0;j<9;j++){
     const y=elevation(u,-22.04-(j+.5)*.47)
     if(Math.abs(y-(j+1)*.125)>.001)throw Error('tread '+[u,j,y])
    }
   }
   for(let i=0;i<=40;i++)if(!free(-32.68,-13-i*.1))throw Error('Siwei planter gap '+i)
   if(free(-29,-16.86)||!free(-28.1,-16.86))throw Error('Siwei planter arc')
   if(free(-31,-20.42)||free(-31,-17.03)||free(-43.83,-15.68))throw Error('tree collision '+[free(-31,-20.42),free(-31,-17.03),free(-43.83,-15.68)])
   for(const mesh of scene.children){
    if(mesh.geometry?.type==='CylinderGeometry'&&Math.abs(mesh.position.x+31)<.1&&mesh.scale.z>1){
     if(mesh.position.z-mesh.scale.z< -18.73)throw Error('planter crosses stair')
    }
   }
   // Three concentric treads under the 2F landing, then the sheltered return.
   x=-36.275;z=-15.9
   for(const [v,y] of [[-16.28,-.64],[-16.55,-.50],[-16.91,-.36],[-17.39,-.36],[-19.695,-.18]]){
    if(!free(x,v)||Math.abs(elevation(x,v)-y)>.001)throw Error('Siwei '+v)
   }
   for(const target of [-21.45,-15.9]){
    const start=z
    for(let i=1;i<=160;i++){
     const v=start+(target-start)*i/160,last=elevation(x,z)
     move(x,v)
     if(Math.abs(z-v)>.001||Math.abs(elevation(x,z)-last)>.15)throw Error('portal step '+[z,v])
     count++
    }
   }
   if(free(x,-22.16)||free(x-2.08,-19)||free(x+2.08,-19))throw Error('portal walls')
   return count
  }`,resolveDir:process.cwd()+'/src'},bundle:true,write:false}).outputFiles[0].text
  await p.route('**/campus.js',q=>q.fulfill({body:js,contentType:'application/javascript'}))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>{})
  await p.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
  console.log('clear apron samples',await p.evaluate(()=>window.checkApron()))
 }finally{await b.close()}
})()
