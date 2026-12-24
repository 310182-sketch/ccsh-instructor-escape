import {createGame} from './game.js'
import {createMultiplayerPanel} from './multiplayer/panel.js'
import {applyWestGrade} from './environment/west-grade.js'
import {bikeShutter} from "./buildings/parking/shutter.js"
import {yanxiangCourt} from './buildings/west/yanxiang.js'
import {westMove,westY,westStair,southRunOffset} from './buildings/zhongxiao/west-stair.js'
import {siwei} from './buildings/west/siwei.js'
import * as T from 'three'
import {daylight,surfaces} from './materials/finishes.js'
import campus from '../data/campus.json'
import buildings from '../data/buildings/roofs.json'
import {office} from './buildings/zhongxiao/east-return.js'
import {wingPlan} from './buildings/zhongxiao/zhongxiao.js'
import {screens,tower} from './environment/entrance.js'
import {installCore,coreX,coreZ,slab,stairStep,tread,floorY,floorName} from './routes/stairway.js'
import {galleryFree,bridgeZ} from './buildings/zhongxiao/gallery.js'
import {streetWalk,pavingHeight,westStreetFacade} from './environment/walk-details.js'
import {garage,garageFree} from './buildings/parking/garage.js'
import {openings,eastFree,eastRise} from './routes/east-route.js'
import {ramps,rampAt,rampY,entryFree,entranceGeometry} from './buildings/parking/vehicle-entry.js'
import {linkHeight,linkFree} from './routes/west-link.js'
import {eastWash,doorCut} from './buildings/zhongxiao/east-wash.js'
import {outside,sharedMove,sharedY} from './routes/shared-stair.js'
import {galleryLean} from "./buildings/renai/renai-gallery.js"
import {railLean,tourHeight,tourMove} from './routes/dec18-route.js'
import {buildCampusScene} from './core/renderer.js'
import {controls} from './controls/gestures.js'
import {navigation} from './core/navigation.js'
import {buildPrimitives} from './core/primitives.js'
import {buildLayout} from './core/layout.js'
import {buildFacades} from './buildings/facades.js'
import {buildGalleries} from './routes/galleries.js'
import {buildFrontage} from './buildings/zhongxiao/frontage.js'
import {buildCourt} from './environment/court.js'
import {buildLibrary} from './buildings/north/library.js'
import {buildLandscape} from './environment/landscape.js'
import {buildViews} from './controls/viewpoints.js'
import {buildPassages} from './routes/passages.js'
import {buildViewList} from './controls/tour-views.js'
import {buildFinalize} from './core/finalize.js'

const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.06,600),r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
function resize(){cam.fov=innerWidth<innerHeight?69:55;r.setPixelRatio(Math.min(1.2,devicePixelRatio));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=resize;resize()
daylight(scene,r)
const finish=surfaces()
const {batches,walls,block,box,cube}=buildPrimitives({finish,scene})
const {westShift,roofs,X,Z,wings,scale,stone,cream,white,light,metal,red,glass,originX,solar,placeWest}=buildLayout()
buildFacades({roofs,wings,X,scale,Z,block,box,stone,cream,white,scene,light,metal,red,glass,originX,solar})
const {lowGallery,covers,slopingRun,rampStart,rampEnd}=buildGalleries({scale,X,Z,box,metal,stone,block,light,elevation:(x,z)=>elevation(x,z),cream})
const {gate,deckBox,front,upperSteps}=buildFrontage({box,block,X,scene,Z,light,stone,white,metal,glass,wings,batches,cube,finish,placeWest,westShift})
const {apron,goals,elevation,fieldX,fieldZ,straightWest,radius,trackBand,straightEast,stadium,courtCenters,fieldW,sideHalf,shortGap,pz,courtHalf,terrace,grade,drop,fieldD,track,laneCount,laneWidth,outerMargin,sx0,sx1,tangent,px}=buildCourt({deckBox,scene,front,light,box,white,block,plazaHeight:(x,z)=>plazaHeight(x,z),metal,stone})
const {plazaHeight,apronBeds,L}=buildLibrary({finish,cube,box,walls,glass,white,metal,cream,scene,stone,light,terrace,block,slopingRun,rampStart,rampEnd})
const {parking,foliage,crown,branch}=buildLandscape({box,batches,finish,block,grade,scene,light})
let deck=0,active=null
const routeHint=document.querySelector('#routeHint')
const {views}=buildViews({gate,wings,westShift})
const {hitsHall}=buildPassages({upperSteps,batches,cube,finish,scene,box,block,grade,foliage})
const {tourStart}=buildViewList({views,westShift})
const picker=document.querySelector('select')
// Preserve the saved numeric view IDs while putting the new route first.
for(const i of [...views.keys()].slice(tourStart).concat([109,110,111,107,108,100,101,102,103,104,105,106,95,96,97,98,99,85,86,87,88,89,90,91,92,93,94,81,82,83,84,78,79,80,74,75,76,77,72,73,66,67,68,44,52,53,54,55,...views.keys()]).filter((v,i,a)=>a.indexOf(v)===i))picker.add(new Option(views[i][0],i))
picker.onchange=()=>{
 if(game.state().phase==='playing'){picker.selectedIndex=0;return}
 const [title,a,b,c,d,h,level=0,upper=false]=views[+picker.value]
 deck=level?-level:upper?Math.round((h-1.65)/3.7):0
 active=null
 lookout=upper?0:h||0
 x=level?coreX+a:a;z=level?coreZ+b:b;yaw=c;pitch=d
 if(topView)toggle()
 input.home()
 picker.selectedIndex=0;picker.blur()
}
buildFinalize({crown,apronBeds,batches,finish,walls})
const shutter=bikeShutter(scene)
applyWestGrade(batches,scene)
const campusScene=buildCampusScene(scene,batches,finish,westShift,r,roofs,X,Z)
const drawCampus=campusScene.draw
const mode=document.querySelector('#mode'),map=document.querySelector('#map').getContext('2d')
let lookout=0,x=gate,z=77,yaw=0,pitch=.27,topView=false,keys={}
const overhead=new T.OrthographicCamera(-1,1,1,-1,.1,500)
const labels=document.querySelector('#names')
const tags=[...roofs.map(([name,l,t,b,e,n])=>[name,X((l+b)/2),n*3.7,Z((t+e)/2)]),['機踏車停車棚',74,8,7],['圖書館入口',30,1,-17]].map(([name,u,h,v])=>{
 const tag=document.createElement('span')
 tag.textContent=name;tag.className='tag';document.body.append(tag)
 return [tag,new T.Vector3(u,h,v)]
})
labels.onclick=()=>{const off=document.body.classList.toggle('noNames');labels.textContent=off?'顯示樓名':'隱藏樓名'}
const angle=document.querySelector('#angle')
let tilted=false
angle.onclick=()=>{tilted=!tilted;angle.textContent=tilted?'切換正俯視':'切換斜視'}
function toggle(){if(game.state().phase==='playing')return;topView=!topView;input.switchMode();document.body.classList.toggle('air',topView);mode.textContent=topView?'回到步行':'鳥瞰'}
mode.onclick=toggle
document.querySelectorAll('footer button:not(#mode)').forEach((b,i)=>b.onclick=()=>{
 if(game.state().phase==='playing')return
 deck=0;active=null;lookout=0;[x,z,yaw,pitch]=[[gate,77,0,.27],[-2,26,0,.04],[0,-15,0,.25],[36,4,-Math.PI/2,.23]][i]
 if(topView)toggle()
 input.home()
})
onkeydown=e=>{if(e.target===picker)return;keys[e.code]=true;if(e.code==='KeyM'&&!e.repeat)toggle()}
onkeyup=e=>keys[e.code]=false
onblur=()=>{keys={}}
const input=controls(r.domElement,()=>({active:topView,tilted}),(dx,dy)=>{
 yaw-=dx*.005/cam.zoom
 pitch=T.MathUtils.clamp(pitch-dy*.005/cam.zoom,-1.3,1.3)
},factor=>{
 cam.zoom=T.MathUtils.clamp(cam.zoom*factor,1,4)
 cam.updateProjectionMatrix()
 return cam.zoom
})
const nav=input.view
const walker=navigation({shutter,westShift,hitsHall,wings,lowGallery,walls,elevation})
function free(u,v){return walker.resolve(deck,active,x,z,u,v)!==null}
function move(u,v){
 const next=walker.resolve(deck,active,x,z,u,v)
 if(!next)return
 deck=next.deck
 active=next.active
 x=u;z=v
}
function walkHeight(){return walker.height(deck,active,x,z)}
// The guard queries the ground independently of the player's current floor.
function groundFree(u,v){
 const next=walker.resolve(0,null,u,v,u,v)
 return next!==null&&next.deck===0&&next.active===null
}
function groundHeight(u,v){return walker.height(0,null,u,v)}
function floorFree(level,u,v){
 const next=walker.resolve(level,null,u,v,u,v)
 return next!==null&&next.deck===level&&next.active===null
}
const gameProgress=document.querySelector('#game-progress'),gameAlert=document.querySelector('#game-alert'),gameObjective=document.querySelector('#game-objective')
const gameOverlay=document.querySelector('#game-overlay'),gameOverlayTitle=document.querySelector('#game-overlay-title'),gameOverlayMessage=document.querySelector('#game-overlay-message'),gameAction=document.querySelector('#game-action')
const game=createGame({scene,free:groundFree,elevation:groundHeight,heightAt:(level,u,v)=>walker.height(level,null,u,v),freeAt:floorFree,gate,
 onChange:state=>{
  gameProgress.textContent=state.count+' / '+state.total
  document.querySelector('#game-floor').textContent=floorName(state.player.deck)
  document.querySelector('#game-level').textContent=state.label
  document.querySelector('#game-time').textContent=state.remaining===null?'不限時':Math.floor(state.remaining/60)+':'+String(state.remaining%60).padStart(2,'0')
  gameAlert.textContent=state.mode==='chase'?'教官追來了！':state.mode==='search'?'教官正在找你':'巡邏中'
  gameObjective.textContent=state.count===state.total?'寶藏收集完成，回 1F 校門！':'沿校門內電梯旁的樓梯上樓尋寶。'
  document.querySelector('#game-treasures').replaceChildren(...state.items.map(item=>{
   const line=document.createElement('li');line.className=item.collected?'collected':''
   const floor=document.createElement('span'),name=document.createElement('span')
   floor.textContent=(item.collected?'✓ ':'◇ ')+floorName(item.deck)
   name.className='treasure-name';name.textContent=state.difficulty==='hard'?' 寶藏':' '+item.name
   line.append(floor,name)
   return line
  }))
 },
 onEnd:result=>{
  const timedOut=game.state().reason==='timeout'
  gameOverlayTitle.textContent=result==='won'?'成功逃出校園！':timedOut?'時間到了！':'被教官抓到了！'
  gameOverlayMessage.textContent=result==='won'?'你收集了各層寶藏，平安回到校門。':timedOut?'先記住樓梯和寶藏樓層，再挑戰一次。':'利用建築遮住視線，也可以調整難度再試一次。'
  gameAction.textContent='再玩一次';gameOverlay.hidden=false;keys={};input.home()
 }
})
function startGame(){
 if(topView)toggle()
 deck=0;active=null;x=gate;z=77;yaw=0;pitch=.27;lookout=0;keys={};input.home()
 game.start(document.querySelector('input[name="difficulty"]:checked').value);last=performance.now();document.body.classList.add('playing');gameOverlay.hidden=true;document.querySelector('#resumeGame').hidden=true
}
gameAction.onclick=startGame
// Production builds replace this compile-time constant with false and remove the hooks.
if(typeof __CCSH_TEST__ !== 'undefined' && __CCSH_TEST__){
 window.__CCSH_TEST_HOOK__={
  start:startGame,state:()=>({...game.state(),player:{x,z,deck},deck,active,height:walkHeight()}),
  setPlayer:(u,v,level=0)=>{x=u;z=v;deck=level;active=null;lookout=0},
  setInstructor:game.setInstructor,setCollected:game.setCollected,
  update:(dt,clockDt=dt)=>game.update(dt,{x,z,deck,active,y:walkHeight()},clockDt),getItems:()=>game.state().items,
  isFree:groundFree,
  groundHeight,floorFree,move,
  treasureWorld:level=>scene.getObjectByName('treasure-'+level).matrixWorld.elements.slice(12,15),
  guardWorld:()=>scene.getObjectByName('game-instructor').matrixWorld.elements.slice(12,15)
 }
}
document.querySelector('#game-browse').onclick=()=>{
 game.stop();keys={};input.home();gameOverlay.hidden=true
 document.body.classList.remove('playing');document.querySelector('#resumeGame').hidden=false
}
document.querySelector('#resumeGame').onclick=startGame
const sprint=document.querySelector('#sprint')
sprint.onpointerdown=e=>{sprint.setPointerCapture(e.pointerId);keys.TouchSprint=true}
sprint.onpointerup=sprint.onpointercancel=sprint.onlostpointercapture=()=>{keys.TouchSprint=false}
addEventListener('resize',()=>{keys.TouchSprint=false})
document.addEventListener('visibilitychange',()=>{keys={}})
let last=performance.now(),previousFrame
function frame(now){
 const elapsedDt=Math.max(0,(now-last)/1000),dt=Math.min(.075,elapsedDt);last=now
 const f=nav.forward+Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown)),s=nav.right+Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 const phase=game.state().phase
 const speed=(phase==='won'||phase==='lost'?0:dt)*(keys.ShiftLeft||keys.ShiftRight||keys.TouchSprint?10:4.8)/Math.max(1,Math.hypot(f,s))
 const dx=speed*(s*Math.cos(yaw)-f*Math.sin(yaw)),dz=speed*(-f*Math.cos(yaw)-s*Math.sin(yaw))
 shutter.update(deck,x,z,topView||lookout)
 const state=[shutter.closed,deck,active,x,z,yaw,pitch,lookout,topView,tilted,nav.x,nav.z,nav.zoom,cam.zoom,innerWidth,innerHeight].join(',')
 if(phase!=='playing'&&(topView||(!f&&!s))&&state===previousFrame){requestAnimationFrame(frame);return}
 previousFrame=state
 if(!topView){const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.075))
 for(let i=0;i<steps;i++){move(x+dx/steps,z);move(x,z+dz/steps)}
 if(f||s)lookout=0
 const lean=lookout?0:railLean(deck,x,z,yaw,pitch)
 cam.position.set(x-(lookout?0:galleryLean(deck,x,z,yaw,pitch)),lookout||1.65+walkHeight(),z-lean)
 cam.rotation.set(pitch,yaw,0,'YXZ')
 }
 else{
  const unit=input.scale()
  const w=innerWidth*unit/2,h=innerHeight*unit/2
  Object.assign(overhead,{left:-w,right:w,top:h,bottom:-h})
  overhead.position.set(nav.x,160,nav.z+(tilted?79:0))
  overhead.rotation.set(tilted?-Math.atan2(160,79):-Math.PI/2,0,0)
  overhead.updateProjectionMatrix()
  overhead.updateMatrixWorld()
  for(const [tag,pt] of tags){
   const q=pt.clone().project(overhead)
   tag.style.left=(1+q.x)*50+'%'
   tag.style.top=(1-q.y)*50+'%'
  }
 }
 map.setTransform(.9,0,0,.9,104,80);map.clearRect(-116,-90,232,180)
 map.fillStyle='#93b89d';for(const [,l,t,b,e] of roofs)map.fillRect(X(l),Z(t),(b-l)*scale,(e-t)*scale)
 for(const [l,t,b,e] of covers)map.fillRect(X(l),Z(t),(b-l)*scale,(e-t)*scale)
 map.fillRect(68,50.4,9.9,9.7)
 map.fillRect(X(465)-3,Z(90),6,1.6)
 map.fillStyle='#ffc447';map.beginPath();map.moveTo(39,-28.7);map.lineTo(48,-28.7);map.lineTo(48,-19.7);map.fill()
 map.fillStyle='#93b89d'
 map.fillRect(X(601),Z(281),43*scale,82*scale)
 for(const [cz,d] of parking)map.fillRect(70.5,cz-d/2,7,d)
 map.strokeStyle='#eda482';map.save();map.translate(fieldX,fieldZ);map.fillStyle=map.strokeStyle;map.fillRect(straightWest-fieldX,radius-trackBand,straightEast-straightWest,trackBand);map.lineWidth=trackBand;stadium(map,trackBand/2);map.stroke();map.restore()
 map.strokeStyle='#b7e6cc';map.lineWidth=.7
 for(const cx of courtCenters){
  const u=fieldX+(cx-1024)*fieldW/2048
  if(cx===courtCenters[2]){for(const side of [-1,1])map.strokeRect(u-.8*sideHalf,fieldZ+side*shortGap,1.6*sideHalf,side*210/pz)}
  else map.strokeRect(u-sideHalf,fieldZ-courtHalf,2*sideHalf,2*courtHalf)
 }
 map.fillStyle='white';map.textAlign='center';map.font='10px sans-serif'
 for(const [name,u,v] of [['操場',-30,9],['校門',2,62],['信義樓',4,-30],['仁愛樓',55,5],['圖書館',33,-16],['北 ↑',68,-54]])map.fillText(name,u,v)
 const near=Math.abs(x-coreX)<5&&Math.abs(z-coreZ)<6
 const floor=deck===-2?'B2':floorName(deck)
 routeHint.hidden=topView||(!near&&deck===0)
 routeHint.textContent=active!==null?
  floorName(active)+' ↔ '+floorName(active+1)+'　'+(z<coreZ-2.93?
    (Math.abs(x-coreX)<1.36?'中段階梯 · 往西上樓，往東下樓':x>coreX?'往西轉彎上樓 · 往南下樓':'往南上樓 · 往東轉彎下樓'):
    (x>coreX?'往北上階':'往南上階')):
  floor+'　'+(near?(deck===4?'五樓 · 左側下樓':deck===3?'右上五樓 · 左下三樓':deck===-2?'面向電梯，右側上 B1':deck===-1?'左下 B2 · 右上 1F':'面向電梯，右上左下'):deck<0?'地下停車區':'沿廊可走往連橋')
 if(x-westShift< -56&&(deck===1||deck===2))routeHint.textContent=(z<32.16?'操場側白磚梯':z>34.52?'健康路側方孔牆梯':'永福路端 · 往北白磚梯，往南方孔牆梯')+'　2F ↔ 3F · 位置推估'
 if(tourHeight(deck,x,z)!==undefined){
  routeHint.hidden=topView
  routeHint.textContent=(deck===0?'西棟一樓 · 往西上二樓':z< -41.19?'教資中心 · 往上走請循扶手轉彎':floor+' · '+(z>12?'木坡道與白磚走廊':x< -42?'西側連廊與木橋':x<6?'四維樓與信義樓外廊':'教資中心'))+' · 高差推估'
 }
 // The toilet landing belongs to the grille stair, not the timber ramp.
 if(deck===0&&x>=-59.19&&x<=-49.2&&z>=41.72&&z<=45.51&&tourHeight(deck,x,z)!==undefined){
  routeHint.hidden=topView
  routeHint.textContent='西棟方格牆梯 · 1F ↔ 2F ↔ 3F'
 }else if((deck===1||deck===2)&&x>=westShift-64.2&&x<=-51.64&&z>=(deck===1?35.9:35.52+southRunOffset)&&z<=39.52+southRunOffset){
  routeHint.textContent=deck===1&&x>westShift-59?'方格牆梯 · 二樓平台｜從木櫃面向健康路，左上三樓、右下一樓':'西棟方格牆梯 · 1F ↔ 2F ↔ 3F'
 }
 if(deck<0&&active===null){
  const aisle=coreZ+(deck===-1?13:6)
  const ramp=ramps[-deck-1]
  if(x<ramp.end)routeHint.textContent=floor+'　往西上坡至永福路 · 往東下坡至停車區'
  map.beginPath();map.moveTo(coreX,coreZ);map.lineTo(coreX,aisle)
  map.moveTo(ramp.start,aisle);map.lineTo(coreX+15,aisle)
  map.strokeStyle='#ffdd74';map.lineWidth=2;map.stroke()
 }
 if(deck===2&&active===null&&x>office.end&&z>office.wall)
  routeHint.textContent=x>office.screenBack-2?'3F　方孔牆側 · 接點待確認，請原路折返':'3F　健康路側 · 格柵後通行範圍為推估'
 if((deck===1||deck===2)&&x>11.73&&x<48.18&&z>=-29.4&&z< -23.39)
  routeHint.textContent=floor+'　仁愛樓 ↔ 信義樓 ↔ 教資中心 · 平接，尺寸推估'
 if(deck===2&&x>46.03&&x<48.18&&z>=-23.39&&z<30)routeHint.textContent="3F　仁愛樓 · 北往信義樓，南往忠孝樓"
 if(deck===3&&active===null&&z<30)routeHint.textContent=z>25?'4F　東南轉角 · 高差推估':x>45?'4F　仁愛樓 · 操場在西側':z< -30?'4F　教資中心往南 · 接點推估':'4F　北側連廊往東'
 if(deck===3&&active===null){
  map.beginPath()
  for(const [u,v] of [[coreX,coreZ+1.45],[coreX,bridgeZ],[13,bridgeZ],[13,wings.east.aisle],[44.94,wings.east.aisle],[44.94,29.37],[47.12,29.37],[47.12,-26.58],[12.88,-26.58],[12.88,-50.58]])map.lineTo(u,v)
  map.strokeStyle='#ffdd74';map.lineWidth=2.3;map.stroke()
 }
 game.update(dt,{x,z,deck,active,y:walkHeight()},elapsedDt);game.drawMap(map)
 map.translate(x,z);map.rotate(-yaw);map.beginPath();map.moveTo(0,-8);map.lineTo(-5,5);map.lineTo(5,5);map.closePath();map.fillStyle='#ffda55';map.fill()
 drawCampus(topView?overhead:cam)
 if(r.shadowMap.autoUpdate)r.shadowMap.autoUpdate=false
 requestAnimationFrame(frame)
}
createMultiplayerPanel({getPosition:()=>({x,z,height:walkHeight(),yaw,deck})})
requestAnimationFrame(frame)
