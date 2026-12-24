const {chromium}=require('playwright-core'),fs=require('fs')
const folder=process.env.REVIEW_DIR || 'references/west307/'
fs.mkdirSync(folder,{recursive:true})
const survey={}
new Function('module',require('esbuild').buildSync({entryPoints:['src/environment/west-bay.js'],bundle:true,format:'cjs',write:false}).outputFiles[0].text)(survey)
const {portal,drain:drainX}=survey.exports.westBay
const turnX=portal+1.2
const down=[[-53.36,33.26],[-53.36,37.12],[-55.35,37.12],[-55.35,39.64,'fork',1.57,-.12],[-58,39.64,'corridor',3.14,-.1],[-57.58,41.04,'approach',-3.04,-.30],[-58,43.55,'turn',-2.1,-.4],[-58,44.57],[-55.32,44.57],[-55.45,44.28,'well',-.06,-.81],[-55.32,44.57],[-53.78,44.57,'170957-50',-1.74,-.37],[-51.5,44.57],[-51.64,48.27,'170957-59',-2.19,-.27],[-51.5,48.41,'gate',-2.63,-.18],[-51.5,44.57],[-46.1,44.57],[-46.1,52.44,'side290',.94,.01],[-47.82,52.44],[-47.82,53.89,'gate290',.91,-.09],[-47.82,52.44],[-47.62,51.41,'162848-71',.44,-.15],[-46.1,51.41],[-46.1,50.7,'162848-72',.06,-.05]]
const up=[[-46.1,52.44],[-46.1,49.86],[-48.65,49.86,'100416-38',-.54,-.08],[-49.65,49.86],[-50,49.75,'100416-40',.54,-.14],[-50.65,47.41,'100416-42',.26,-.23],[-51.5,44.57],[-58,44.57,'grille',.5,.05],[-58,36.52],[-53.36,37.12],[-52.94,36.52],[-52.94,43.21,'upper',3.14,-.16],[-52.94,46.52],[-58.3,46.52],[-58.3,44.52],[-53.36,44.52]]
const lane=[[-46.1,52.44],[-49.3,52.44,'lane',1.21,.27],[-50.18,52.15,'red',.84,-.22],[-55.6,52.74,'mid',1.64,-.10],[-61.1,52.61,'end',1.59,-.13],[-74.35,52.44,'mirror',1.42,-.19],[-76.6,52.44,'nearCorner',1.48,-.14],[-78.55,52.44,'turnDoor',.8,-.17],[-79.8,52.44,'back',-1.57,-.12],[-79.8,50.8,'door',.67,-.23],[-79.8,47.8,'mouth',-1.47,-.23],[-78.7,47.8,'start',-1.57,-.3],[-73,47.8,'descent',-1.57,-.41],[-70.06,47.8,'drain',-1.57,-.53],[-67.48,47.8,'rail',-.88,-.4],[-53,47.8,'over',-.73,-.48],[-51,47.8,'endRail',-.65,-.59],[-48.55,47.8],[-48.55,46.3,'downcar',-.44,-.58],[-48.55,47.8],[-66.4,47.8,'reverse',1.57,-.09],[-79.8,47.8],[-79.8,52.44],[-76.35,52.44,'returnWalk',-1.62,-.25],[-46.1,52.44]]
const car=[[-82,42],[-71,42,'drive',-1.57,-.09],[-66,42],[-62,42,'car',-1.57,-.27],[-55.45,42,'half',-1.57,-.32],[-42,42,'flat',-1.57,0],[-40,42,'bikeDeck',-2.66,.55],[-46,42,'out',1.57,.16],[-67,42],[-82,42]]
// Use the same projection and eye height for every frame, including the well.
function sample(keys,prefix){
 const shots=[]
 for(let t=keys[0][0];t<keys.at(-1)[0];t+=.5){
  const j=keys.findIndex(k=>k[0]>t),a=keys[j-1],b=keys[j],f=(t-a[0])/(b[0]-a[0])
  const [u,v,yaw,pitch]=a.slice(1).map((v,n)=>v+(b[n+1]-v)*f)
  shots.push([u,v,prefix+String(shots.length).padStart(3,'0'),yaw,pitch])
 }
 return shots
}
const stairKeys=[[25, -55.35, 39.64, 1.57, -0.22], [26, -56.72, 39.64, 1.95, -0.41], [27, -57.68, 40.1, 2.6, -0.52], [29, -57.58, 41.04, 3.24, -0.3], [30, -57.69, 41.9, 3.15, -0.55], [32, -57.7, 43.64, 3.15, -0.48], [33, -57.7, 44.21, 3.55, -0.48], [34, -57.65, 44.5, 4.23, -0.51], [36, -57.08, 44.55, 4.76, -0.53], [38, -56.25, 44.57, 4.78, -0.44], [39, -55.56, 44.52, 5.12, -0.47], [40, -55.45, 44.39, 6.07, -0.7], [41, -55.45, 44.32, 6.22, -0.79], [42.5, -55.45, 44.28, 6.223, -0.81], [43.5, -55.45, 44.28, 6.26, -0.83], [44, -55.4, 44.33, 5.7, -0.59], [45, -55.15, 44.41, 4.76, -0.61], [48, -54.11, 44.5, 4.69, -0.61], [50, -53.78, 44.57, 4.54, -0.37], [51, -53.33, 44.57, 4.58, -0.16], [53, -52.74, 44.62, 4.37, -0.6], [54, -52.48, 44.77, 4.13, -0.79], [55, -52.26, 45.11, 3.56, -0.51], [57, -51.88, 46.44, 3.65, -0.19], [59, -51.64, 48.27, 4.09, -0.27], [60, -51.64, 48.34, 4.12, -0.28]]
const bikeKeys=[[94, -64.778, 48.25, -0.86, -0.65], [95, -64.778, 47.8, -1.34, -0.33], [96, -64.298, 47.8, -1.48, -0.25], [99, -61.207, 47.8, -1.55, -0.32], [101, -58.701, 47.8, -1.56, -0.46], [101.55, -58.077, 47.8, -1.54, -0.58], [102, -57.406, 47.8, -1.38, -0.39], [103, -56.16, 47.8, -0.82, -0.49], [104, -55.13, 47.8, -1.47, -0.15], [105, -53.97, 47.8, -1.58, -0.18], [107, -51.61, 47.8, -1.87, -0.3], [108, -50.47, 47.8, -0.94, -0.44], [109, -49.49, 47.8, -0.56, -0.54], [110, -48.28, 47.8, -1.42, -0.22]]
// Survey the same sightlines in both directions, without zoom or camera offsets.
const streetKeys=[
 [108,-47.82,53.89,.94,-.3],[109,-48.33,52.7,1.27,-.28],[111,-49.05,52.15,1.62,-.32],
 [112,-49.38,52.15,1.33,-.26],[114,-50.18,52.15,.84,-.22],[116,-52.18,52.16,1.12,-.14],
 [117,-53.52,52.25,1.28,-.13],[120,-58.28,52.4,1.49,-.17],[122,-61.6,52.4,1.38,-.21],
 [124,-64.3,52.4,.66,-.3],[125,-64.79,51.8,.35,-.29],[128,-64.79,48.25,-.76,-.3]]
const gateKeys=[
 [70.5,-47.82,53.89,.91,-.09],[71,-47.62,52.96,.44,-.15],[72,-46.1,51.41,.06,-.05],
 [73,-46.1,51.41,.59,.84],[74,-46.1,51.41,1.05,.72],[75,-46.1,51.41,1.13,.29],
 [76,-46.42,51.7,1.42,-.42],[77,-47.3,52.44,1.53,-.93],[78,-48.6,52.44,1.39,-.23],
 [80,-51.27,52.44,1.47,-.06],[82,-54.1,52.44,1.39,.54],[83,-55.44,52.44,1.34,.62],
 [84,-56.8,52.44,1.47,.02],[87,-61.25,52.44,1.48,-.13],[89,-64.2,52.44,1.21,-.22],
 [90,-64.7,52.44,.2,-.21]]
const reverseKeys=[
 [21,-64.1,52.44,-1.52,-.18],[23,-61.4,52.44,-1.57,-.21],[26,-57.5,52.44,-1.55,-.18],
 [29,-53.5,52.44,-1.33,-.13],[31,-50.7,52.44,-1.61,-.22],[33,-48.1,52.44,-1.96,-.19],
 [35,-46.3,52.44,-1.62,-.11],[36,-46.1,51.8,-.71,-.12],[37,-46.1,50.78,.14,-.15],
 [37.5,-47.8,49.86,.36,-.25],[38,-48.65,49.86,.58,-.39],[39,-49.65,49.86,.84,-.78],[40,-50,49.75,.54,-.14],
 [41,-50.4,48.65,.47,-.18],[43,-50.65,47.41,.26,-.23]]
// Reproject only the walk coordinates between fixed landmarks.
// Times mark corresponding features, not measured walking speeds.
function between(x,a,b,u,v){return u+(x-a)*(v-u)/(b-a)}
for(const keys of [streetKeys,gateKeys,reverseKeys]){
 for(const point of keys)if(point[1]< -53.35)
  point[1]=between(point[1],-64.79,-53.35,turnX,-53.35)
}
for(const point of bikeKeys){
 const x=point[1]
 point[1]=x<=-56.81?between(x,-64.79,-56.81,turnX,drainX):x+drainX+56.81
}
const fromGate=[1,...down.slice(0,down.findIndex(p=>p[2]==='gate290')).map(([x,z])=>[x,z])]
// Reverse film crosses the same drain at about 00:10. Keep the same
// coordinates and projection and turn the walker, not the rendered image.
const climbKeys=[
 [6,-62.4,47.8,1.56,-.06],[8,-65.6,47.8,1.57,-.09],
 [10,-68.5,47.8,1.57,-.12],[12,-71.6,47.8,1.57,.04],
 [14,-74.85,47.8,1.59,.04],[16,-78.4,47.8,1.52,-.14],
 [17,-79.7,47.8,1.68,-.22],[18,-79.8,49.15,2.34,-.24],
 [19,-79.8,50.85,2.88,-.21],[20,-79.8,52.44,3.52,-.24],
 [21,-79.05,52.44,4.76,-.18]]
const secondDescent=[
 [131,-79.8,48.85,-.71,-.29],[133,-79.8,47.8,-1.25,-.27],
 [134,-79.45,47.8,-1.5,-.26],[136,-76.3,47.8,-1.57,-.3],
 [138,-73.2,47.8,-1.57,-.34],[140,-70,47.8,-1.56,-.39],
 [141,-68.5,47.8,-1.57,-.38],[144,-64.1,47.8,-1.57,-.16]]
// Compare the original world-space cameras separately from the walk
// registered to the grate. No changes to heading, pitch or projection.
for(const keys of [climbKeys,secondDescent,lane]){
 for(const key of keys){
  const i=keys===lane?0:1,x=key[i],z=key[i+1]
  if(z>49)key[i]=x< -55.6?between(x,-79.8,-55.6,turnX,-55.6):x
  else if(x<=-68.5)key[i]=between(x,-79.8,-68.5,turnX,drainX)
  else if(x< -53)key[i]=between(x,-68.5,-53,drainX,-53)
 }
}
const courtSweep=[[-.456,-.168],[-.246,-.176],[-.09,-.196],[-.018,-.24],[-.02,-.274],[-.06,-.3]]
 .map(([yaw,pitch],i)=>[-41.25,31.79,'court'+(149+i),yaw,pitch])
const siweiApproach=[0,[-36.25,0,'far',0,.15],[-36.25,-11,'front',0,.21],[-36.25,-15,'near',0,.09],[-36.25,-17.35,'topStep',0,-.12],[-36.25,-21.42,'inside',Math.PI,-.09],[-36.25,-11],[-30,-11,'east',.64,.12]]
// 100416 04:14–37. Turn into the gallery, then look over the south rail.
const gallerySurvey=[1,[-34.62,-19.66,'survey254',-1.57,-.72],[-35.2,-19.66],[-35.2,-21.85,'survey257',-1.57,-.14],
 [-31,-21.85,'survey262',-1.57,-.11],[-27.5,-21.85,'survey266',-1.57,-.2],
 [-25.55,-21.85,'survey269',-1.57,-.36],[-25.04,-21.12,'survey274',3.14,-.35],
 [-25.04,-21.12,'survey275',3.14,-.78],[-25.04,-21.12,'survey276',3.14,-1.14],
 [-25.04,-21.12,'survey277',2.98,-1.03],
 [-24.75,-21.12,'survey278',-2.25,-.69],[-24.75,-21.58,'survey279',-1.65,-.41],
 [-24.75,-21.94,'survey280',-1.68,-.32],[-24.75,-21.94,'survey282',-1.91,-.72],
 [-24.75,-21.94,'survey283',-2.02,-.94],
 [-24.7,-22.38,'survey285',-1.76,-.54],[-24.7,-22.57,'survey288',-1.6,-.28],
 [-25.13,-22.57,'survey290',0,-.45],[-25.42,-22.97,'survey291',0,-.12],
 [-25.42,-23.58,'survey293',-.85,-.64],[-25.42,-24.03,'survey294',-1.57,-.67],
 [-24.71,-24.03,'survey295',-1.57,-.85],[-25.13,-24.86],[-25.13,-25.5,'survey298',-1.54,-.40],
 [-25.13,-24.03],[-20,-24.23,'rampOut',-1.61,-.09],[-24.72,-24.03]]
// Retrace the short flight from the low passage to the gallery and back.
const shortSurvey=[1,[-25.42,-24.03],[-25.56,-25.94,'survey309',-.43,-.46],
 [-25.6,-26.49,'survey310',-.49,-.88],[-25.75,-27.14,'survey311',-.97,-.17],
 [-25.79,-27.95,'survey312',-1.57,-.26],[-24.42,-27.95,'survey313',-1.57,-.18],
 [-23.46,-27.95,'survey314',-1.57,-.1],[-22.31,-27.95,'survey315',-1.57,-.08],
 [-19,-27.95,'survey317',-1.57,-.05],[-22.31,-27.95,'return317',1.57,-.59],
 [-25.79,-27.95],[-25.79,-25.94]]
// At the top tread, turn clear of the first classroom pier on the north side.
const shortSides=[-28.72,-27.18].map(v=>{
 const landing=Math.max(v,-28.4)
 return [1,[-25.42,v],[-22.68,v],[-22.68,landing],[-22.23,landing],[-22.68,landing],[-22.68,v],[-25.42,v]]
})
const stairSurvey=[0,[-22.9,-21.51,'edge315',-1.57,-.17],[-19.1,-21.51,'pier315',-.67,-.18],
 [-15.8,-21.51],[-15.8,-24.5,'lower315',1.96,-.33],[-15.8,-26.33,'top315',2.48,-.4],[-15.8,-21.51]]
const xinyiSurvey=[1,[-23.46,-27.95,'survey314',-1.57,-.1],[-19,-27.95,'survey317',-1.57,-.05],
 [-14,-27.95,'survey319',-1.57,-.07],[-10,-27.95,'survey321',-1.57,-.07],[-6,-27.95,'survey323',-1.57,-.09],
 [-4.8,-27.95,'survey324',-.69,-.39],[-3.56,-27.95,'survey325',-.19,-.35],[-2.99,-27.44,'survey326',0,-.18],
 [-2.87,-27.52,'survey327',0,.02],[-2.68,-27.86,'survey328',-.48,-.37],[-2.17,-27.95,'survey330',-1.57,-.23],[-.63,-27.95,'survey332',-1.57,-.06],[-23.46,-27.95]]
const boreSurvey=[1,[-22.3,-27.95],[-14,-27.95,'survey321',-1.57,-.07],[-10.85,-27.95,'survey323',-1.57,-.09],
 [-8.95,-27.95,'survey324',-.69,-.39],[-7.71,-27.95,'survey325',-.19,-.35],[-7.14,-27.44,'survey326',0,-.18],
 [-7.02,-27.52,'survey327',0,.02],[-5.21,-27.86,'survey328',-1.28,-.55],[-4.78,-27.95,'survey329',-1.57,-.26],
 [-3.76,-27.95,'survey330',-1.57,-.21],[-2.99,-27.95,'survey331',-1.57,-.18],[-2.52,-27.95,'survey332',-1.92,-.06],
 [-1.45,-27.95,'survey333',-1.99,-.09],[-.44,-27.95,'survey334',-1.57,-.35],[.55,-27.95,'survey335',-1.57,-.32],
 [1.6,-27.95,'survey336',-1.57,-.16],[3.4,-27.95,'survey338',-1.57,-.07],[4.56,-27.95],[-22.3,-27.95]]
// Follow the trough, look over the grate, turn back to the cooler and resume east.
const fixtureSurvey=[1,[-5.21,-27.86],...boreSurvey.filter(pt=>pt[2]>='survey330'&&pt[2]<='survey338'),
 [4.26,-27.95,'survey339',-1.91,-.28],[4.57,-27.52,'survey340',-3.06,-.92],
 [4.57,-27.52,'survey341',-2.87,-.38],[4.57,-27.52,'survey342',-1.98,-.07],
 [4.23,-27.7,'survey343',-1.48,-.16],[3.22,-27.85,'survey348',-1.48,-.18],
 [2.64,-27.86,'survey349',-1.34,-.13],[2.14,-27.86,'survey350',.69,-.1],
 [1.76,-27.71,'survey351',.11,-.27],[.76,-27.71,'survey352',.06,-.26],
 [.64,-27.71,'survey354',.07,-.27],[1.75,-27.71,'survey355',-.4,-.21],
 [3.01,-27.86,'survey356',-1.54,-.13],[6.8,-27.95],[-5.21,-27.95]]
// Sample the changing parallax through the west aperture every 0.2 s.
const apertureSurvey=[1,[-3.76,-27.95,'survey330',-1.57,-.21],
 ...Array.from({length:12},(_,i)=>{
  const t=331.6+i*.2
  return [-2.91+i*.208,-27.95,'survey'+t.toFixed(1),-1.75-Math.sin(i*Math.PI/11)*.23,-.13-.035*Math.max(0,i-6)]
 }),[.55,-27.95,'survey335',-1.57,-.32],[4.56,-27.95],[4.56,-25.32],[-.08,-25.15,'surveyOutside',.05,.04],
 [4.56,-25.32],[4.56,-27.95],[-3.76,-27.95]]
const studyEntrySurvey=[1,[2.25,-27.95],[3.2,-27.95,'survey356',-1.48,-.14],
 [4.65,-27.95,'survey358',-1.57,-.12],[5.82,-27.95,'survey360',-1.46,-.09],
 [6.63,-27.95,'survey362',-1.25,-.09],[7.03,-27.95,'survey363',-.47,-.26],
 [7.21,-27.95,'survey364',-.06,-.05],[7.26,-27.95,'survey365',-.04,.41],
 [7.48,-27.95,'survey366',-.64,.26],[8.11,-27.95,'survey367',-1.21,.09],
 [9.19,-27.95,'survey368',-1.19,-.21],[10.59,-27.95,'survey369',-1.46,-.23],
 [11.67,-27.95,'survey370',-1.56,-.09],[12.91,-27.95],
 [12.91,-29.45,'survey374',0,.28],[12.91,-30.55,'survey376',.22,-.43],
 [12.22,-30.55,'survey377',.97,-.32],[11.1,-30.55,'survey378',1.15,-.28],
 [10.3,-30.55,'survey379',1.26,-.14],[9.62,-30.55,'survey380',1.62,-.14],
 [9.09,-30.55,'survey381',1.05,-.15],[8.47,-30.55,'survey382',.49,-.15],

 [7.27,-30.55,'inside',3.14,.1],[7.27,-27.95],[2.25,-27.95]]
const studyTableSurvey=[1,[12.91,-27.95],[12.91,-30.55],[12.22,-30.55,'survey377',.97,-.32],
 [11.1,-30.55,'survey378',1.15,-.28],[10.3,-30.55,'survey379',1.26,-.14],
 [9.62,-30.55,'survey380',1.62,-.14],[9.09,-30.55,'survey381',1.05,-.15],
 [9.15,-30.55,'survey382',.69,-.18],[9.42,-30.55,'survey383',.02,-.22],
 [10.15,-30.55,'survey384',-1,.21],[10.62,-30.55,'survey385',-1.27,.49],
 [10.96,-30.74,'survey386',-1.16,-.44],[10.96,-31.08,'survey387',-.83,-.87],
 [10.96,-31.45,'survey388',.35,-.31],[10.96,-32.52,'survey389',.55,-.35],
 [10.96,-33.84,'survey390',.49,-.22],[10.96,-35.14,'survey391',.16,-.23],
 [10.96,-36.32,'survey392',0,-.25],[10.96,-37.55,'survey393',0,-.25],
 [10.96,-38.43],[8.28,-38.68,'dividerBack',3.14,-.16],[10.96,-38.43],[10.96,-30.55],[12.91,-30.55],[12.91,-27.95]]
const liftSurvey=[1,[10.96,-33.84,'survey390',.49,-.22],[10.96,-35.14,'survey391',.16,-.23],
 [10.96,-36.32,'survey392',0,-.25],[10.96,-37.55,'survey393',-.21,-.23],
 [10.96,-38.43,'survey394',-1.21,-.13],[9.3,-39.21,'survey399',.69,-.09],
 [10.32,-39.22,'survey400',-.44,-.12],[11.39,-39.54,'survey402',-1.48,-.08],
 [10.4,-39.41,'survey407',.71,-.03],[9.72,-39.4,'survey408',1.67,-.07],
 [9.72,-39.4,'survey429',.36,-.09],[10.81,-39.24,'survey430',.24,-.08],
 [11.68,-39.21,'survey431',-.16,-.06],[12.19,-39.55,'survey432',-.24,-.22],
 [12.9,-40.41,'survey433',0,-.3],[12.91,-41.62,'survey434',0,-.18],
 [12.91,-42.58,'survey435',0,.08],[12.91,-43.42,'survey436',.25,.13],
 [12.91,-43.91,'survey437',-.42,.46],[12.91,-43.91,'survey438',.76,-.15],
 [11.22,-43.91,'survey439',1.57,-.18],[6.65,-43.91],[6.65,-40.24],[6.65,-43.91],[12.91,-43.91],[12.91,-39.24]]
const gateWalk=[0,[-46.1,52.44],[-45.41,52.35,'entry72',.11,.01],[-45.61,51.9,'entry36',-.37,-.07],[-46.1,50.7],[-46.1,48.3,'entry73',-.33,.01],[-46.1,46.4,'entry74',-.19,.01],[-46.1,42,'entry77',-.08,.01],[-46.1,38.5,'entry80',-.13,.01],[-46.1,32]]
const trackExit=[...gateWalk.slice(0,-2),[-45.89,40,'exit81',-.04,-.07],[-45.79,38,'exit83',-.04,-.11],[-45.66,35.8,'exit85',-.03,-.14],[-45.62,34.6,'exit86',-.03,-.16],[-45.6,33.4,'exit87',-.05,-.18],[-45.6,32.2,'exit88',-.12,-.21],[-45.6,31.2,'exit89',.20,-.21],[-45.6,30.3,'exit90',.52,-.23],[-45.6,27.8],[-45.6,23]]
const trackReturn=[...trackExit.slice(0,-3),[-45.6,30.3,'return930',.47,-.23],[-45.6,29.46,'return945',-1.05,-.26],
 [-45.55,29.46,'return960',-1.54,-.26],[-45.55,29.46,'return975',-2.5,-.19],[-45.55,31.65,'return985',-2.92,-.17],
 [-45.78,34.2,'return995',-3.14,-.14],[-46.1,37.4,'return1010',-3.14,-.14],[-46.1,41.1,'return1030',-3.21,-.18],
 [-46.1,44.7,'return1050',-3.38,-.21],[-46.1,50.1],[-46.1,52.44]]
const gateDetail=[...trackReturn.slice(0,-2),[-46.1,47.9,'gateFront',-3.35,-.22],
 [-46.1,49.1,'atPier',-3.38,-.23],[-46.1,52.44],[-47.78,52.44,'gateSide',-2.22,-.15],
 [-46.1,52.44],[-44.38,52.44],[-44.38,53.49,'gateClose',2.09,-.52],[-44.38,52.44],[-46.1,52.44]]
const sillWalk=[0,[-53.78,44.57,'sill520',-1.81,-.35],[-52.74,44.57],[-52.54,45.4,'sill600',-1.89,-.29],
 [-52.38,45.98,'sill605',-1.58,-.27],[-52.29,46.61,'sill615',-1.86,-.28],
 [-51.73,47.02,'sill620',-1.84,-.23],[-51.5,48.04,'sill630',-1.69,-.23],
 [-51.5,44.57],[-46.1,44.57],[-46.1,52.44],[-45.7,51.1,'sill370',.08,-.1],
 [-46.1,48.9],[-46.1,44.57],[-46.1,41.1,'return1030',-3.21,-.18],
 [-46.1,44.7,'return1050',-3.38,-.21],[-46.1,47.9,'gateFront',-3.38,-.21],[-46.1,49.1,'atPier',-3.38,-.21],[-46.1,52.44]]
const curbWalk=[0,[-46.1,46.8,'outer',-3.38,-.21],[-46.1,49.7,'turn',-6.283185+2.53,-.32],[-46.1,51.22,'edge',-6.283185+2.01,-.49],[-46.8,52.44,'along',-6.283185+1.61,-.38],[-48.85,52.44,'pier',-6.283185+1.5,-.34],[-51.3,52.44,'path',-6.283185+1.55,-.24],[-54.5,52.44,'bed',-6.283185+1.55,-.19]]
// 170957, 162848 and 100416. Preserve absolute viewpoints on the
// walkway, relative stations at the turn and normalized ramp progress.
const station=f=>turnX+.3+f*(drainX-turnX-.3)
const bedWalk=[0,[-49,52.44,'bay',1.54,-.28],[-53.35,52.44,'planter',1.35,-.13],
 [-55.75,52.52,'hedge',1.29,-.22],[-58.45,52.52,'pole',1.38,-.26],
 [turnX+2.4,52.44,'bend',1.13,-.29],[turnX,52.44],[turnX,49.82,'shutter',.45,-.26],
 [turnX,47.8,'mouth',-1.57,-.32],[station(.45),47.8,'pipe',-1.57,-.37],
 [drainX+.9,47.8,'bikeOut',1.57,.19],[station(.47),47.8,'up',1.57,.15],
 [station(.22),47.8,'return14',1.62,.13],[turnX+.58,47.8,'return15',1.79,-.08],
 [turnX+.35,48.25,'return16',1.9,-.18],
 [turnX,47.8],[turnX,52.44],[turnX+2.7,52.44,'reverseBed',-1.57,-.18],[-49,52.44]]
// Diagnostic only: estimate distance from apparent opening width.
if(process.argv.includes('--register-door')){
 const start=bedWalk.findIndex(p=>p[2]==='bikeOut')
 bedWalk.splice(start,5,[drainX+3.65,47.8,'bikeOut',1.51,-.29],[-61.45,47.8,'up',1.45,-.09],
 [-63.35,47.8,'return14',1.47,-.13],[-64.35,47.8,'return15',1.71,-.23],[-65.2,47.8,'return16',1.98,-.15])
}
const roadWalk=[0,[-73.4,58.8,'fromWest',-.8,.12],[-73.4,55.8,'northRoad',-.32,.13],
 [-74.1,48.95,'gateRoad',-1.32,.02],[-73.4,42,'carRoad',-1.62,.12],
 [-73.4,37.4,'southRoad',-2.72,.12],[-73.4,60.5],[-69.4,60.5,'bendRoad',.1,.03],[-65.4,60.5,'benchRoad',.55,.06],
 [-60.6,60.5,'brickRoad',.38,.34],[-55.7,60.5,'railRoad',-.14,.16],[-46.1,60.5]]
const fenceWalk=[
 [0,[-68.1,52.44],[-66.8,52.44,'turn21',-1.86,-.28],[-65.4,52.44,'reverseBed',-1.57,-.18],[-63.4,52.44,'pass23',-1.74,-.21],[-61.33,52.44,'slots',-3.13,-.12],[-59.3,52.44,'pass26',-1.65,-.15],[-54.65,52.44,'pass29',-1.79,-.16],[-50,52.44,'return78',1.61,-.13],[-51.4,52.44,'bay114',1.10,-.19],[-54.48,52.44,'pass81',1.49,-.14],[-68.1,52.44]],
 [0,[-69.4,60.5],[-61,60.5,'street232',.76,.06],[-56.2,60.5,'street236',-.26,.12],[-52.6,60.5,'streetBars',0,0],[-46.1,60.5]]]
const shelfWalk=[0,[-46.1,52.44],[-46.1,49.86],[-48.65,49.86,'approach38',-.54,-.08],[-49.65,49.86],[-50,49.75,'turn40',.68,-.14],[-50.65,47.41,'table42',.05,-.17],[-51.5,47.41,'upper44',.12,.29],[-51.5,47.41,'tray45',.21,.74],
 [-51.5,47.41,'bend45',.89,.79],[-51.5,47.41,'tray46',1.52,.56],
 [-51.5,47.41,'beam47',1.52,.29],[-51.5,47.9,'shelf48',1.48,-.11],[-51.93,47.87,'near48',1.39,-.30],[-51.5,47.55,'rack49',.96,-.36],[-51.5,44.57,'exit50',1.57,-.15],[-56.6,44.57],[-51.5,44.57],[-51.5,47.9]]
// Match both walks by distance to the grate, independent of the slope length.
const wideTurn=process.argv.includes("--wide-turn")
const drainWalk=[0,[-49,52.44],[turnX+2.6,52.44,'mirror123',1.05,-.23],[turnX+1.32,52.44,'leaf125',.41,-.24],[turnX+(wideTurn?.98:.18),52.44],[turnX+(wideTurn?.98:.18),51.3,'leaf127',.28,-.35],[turnX+(wideTurn?.83:.18),50.62,'leaf128',.04,-.37],[turnX+(wideTurn?.82:.18),50.2,'grille130',-.48,-.29],[turnX+(wideTurn?.65:.18),49.38,'grille131',-.85,-.32],[turnX,47.8,'streetLip',-1.57,-.23],
 [-64.6,47.8,'sign134',-1.31,-.10],[-63.4,47.8,'slots94',-.71,-.56],[-62.85,47.8,'post95',-1.47,-.19],
 [drainX-7.8,47.8,'pier96',-1.57,-.20],[drainX-4.1,47.8,'door99',-1.57,-.27],
 [drainX-1.2,47.8,'drain100',-1.57,-.48],[drainX+.92,47.8,'rail102',-.65,-.23],
 [drainX+2.5,47.8,'fire104',-1.57,-.10],[drainX+5.2,47.8,'entry106',-1.57,-.10],
 [-42,47.8], [drainX+3.65,47.8,'out9',1.51,-.29],[drainX+2.9,47.8,'out97',1.51,-.29],
 [drainX+.2,47.8,'out11',1.51,-.15],[-56.15,47.8,'web12',1.56,-.10],[-57.35,47.8,'post14',1.56,-.07],[-61.45,47.8,'up12',1.45,-.09],[turnX,47.8],[turnX,52.44],[-49,52.44]]
// Same world stations across revisions. Orient each clip independently.
const fitWalk=[0,[-49,52.44],[turnX,52.44],[turnX,47.8],
 [-65,47.8,'sign',-1.30,-.12],[-64.35,47.8,'web',-.86,-.48],
 [-63.95,47.8,'post',-1.55,-.16],[-61.8,47.8,'bed',-1.57,-.25],
 [-58.65,47.8,'down',-1.57,-.28],[-55.8,47.8,'lip',-1.57,-.45],
 [-53.3,47.8,'side',-1.36,-.36],[-50,47.8,'entry',-1.57,-.08],[-42,47.8],
 [-46.5,47.8,'r8',1.52,-.17],[-48,47.8,'r9',1.50,-.16],
 [-49.5,47.8,'r975',1.48,-.14],[-50.5,47.8,'r1035',1.46,-.16],
 [-52.4,47.8,'r1125',1.46,-.19],[-55.6,47.8,'r128',1.50,-.14],
 [-57.1,47.8,'r135',1.51,-.12],[-58.2,47.8,'r14',1.53,-.14],
 [-59.2,47.8,'r1445',1.57,-.16],[-60.9,47.8,'r1525',1.76,-.16],
 [turnX,47.8],[turnX,52.44],[-49,52.44]]
// 162848 01:18–30. Track the wall ends before looking up and turning.
const planterWalk=[0,...sample(gateKeys,'westGate').slice(15)]
// Gate-relative stations from the joint turn fit, held fixed across builds.
const turnSamples=(level,points)=>[level,...points.map(([x,z,name,a,p])=>
 [portal+.43+x,49.15+z,name,Math.PI/2-a,p])]
const mirrorTurn=[
 turnSamples(0,[[10.39,3.26,'p86',.16,-.11],[8.75,3.33,'p87',.18,-.13],[7.44,3.30,'p88',.25,-.24],
 [6.51,3.23,'p885',.35,-.25],[5.72,3.07,'p89',.5,-.27]]),
 turnSamples(-1,[[9.14,-1.55,'v1445',-.01,-.17],[7.78,-1.56,'v1525',-.18,-.20],[7.02,-1.57,'v157',-.27,-.19],
 [6.02,-1.5,'v1625',-.41,-.16],[5.67,-1.54,'v165',-.48,-.15]])]
const turnWalk=[0,[-49,52.44],[-65,52.44,'approach348',1.37,-.38],
 [-65,51.49,'newEdge349',1.35,-.55],[-66.04,51.49],[-66.04,52.44,'kerb348',1,-.45],[-66.04,50.5,'turn348',-.55,-.55],
 [-66.04,47.8,'crest348',-1.57,-.25],[-55.3,47.8],[-50,47.8],
 [-66.04,47.8],[-66.04,52.44],[-49,52.44]]
// 100416. Continue from the ramp onto the footpath, looking at the curved fence.
const cornerWalk=[0,[-65.9,47.8],[-66.2,48.25,'c17',1.91,-.18],
 [-66.52,49.13,'c1785',2.20,-.20],[-66.69,49.66,'c182',2.35,-.23],
 [-66.91,50.46,'c1872',2.63,-.23],[-66.95,51.11,'c191',2.92,-.25],
 [-66.93,51.82,'c195',-2.99,-.18],[-66.64,52.44,'c20',-2.32,-.25],
 [-65.3,52.44],[-64.1,52.44],[-67,52.44],[-67,47.8]]
// Estimate longitudinal camera range from the upright corner in the source
// frames (640px, estimated source focal length 532px). Keep the model at
// 60 degrees and 1.65m. Use the same stations for both builds.
const parallaxWalk=[0,[-66.9,52.76]]
for(const [end,sign,x,top,seam,name] of [
 [-56.41,1,215,111,171,'s255'],[-56.41,1,210,115,184,'s26'],
 [-56.41,1,192,122,201,'s265'],[-53.35,1,148,135,238,'s29'],
 [-53.35,-1,230,141,201,'s1135'],[-53.35,-1,245,140,209,'s114'],
 [-53.35,-1,268,143,215,'s1145'],[-53.35,-1,350,131,218,'s1155']]){
 const f=532,range=.712*f/(seam-top),u=end-sign*range
 const v=52.76,eye=1.72-1.85*Math.max(0,(-49-u)/17.73)
 const yaw=-sign*Math.PI/2+Math.atan((x-320)/f)+sign*Math.atan((v-51.665)/range)
 const pitch=Math.atan((top-180)/f)+Math.atan((1.13-eye)/range)
 parallaxWalk.push([u,v,name,yaw,pitch])
}
parallaxWalk.push([-66.9,52.76])
// 100416. Step around the outside column, approach the transom, turn
// toward the shutter and return to the freestanding rack by the stairs.
const transomWalk=[0,[-46.1,52.44],[-46.1,49.86],[-48.65,49.86,'t38',0,-.06],
 [-49.72,49.86,'t395',.55,-.95],[-50.07,49.68,'t40',.34,-.17],
 [-50.35,48.41,'t41',.21,-.13],[-50.52,47.19,'t42',.1,-.22],
 [-50.72,46.53,'t428',.08,-.23],[-51.1,45.84,'t436',.04,-.15],
 [-51.18,45.78,'t44',.10,.16],[-51.2,45.73,'t4425',.23,.19],
 [-51.30,45.71,'t45',.32,.92],[-51.4,45.68,'t46',1.87,.97],
 [-51.5,45.65,'t47',1.92,.16],[-51.6,45.66,'t479',1.97,-.13],
 [-51.69,45.67,'t482',1.98,-.32],[-51.7,45.64,'t4886',.53,-.47],
 [-51.15,45.60,'t4928',-.10,-.55],[-51.21,44.57],[-56.7,44.57],
 [-53.57,44.57,'back',-1.57,-.29],[-51.21,44.57],[-51.21,49.86],[-46.1,49.86],[-46.1,52.44]]
// 100416 approaching the tread and 170957 descending across the same sill.
const thresholdWalk=[0,[-46.1,52.44],[-46.1,49.86],[-51.35,49.86],
 ...sample([[55,-51.35,45.65,.8,-.25],[56,-51.52,45.43,.96,-.27],
 [57.5,-51.8,45.04,1.11,-.37],[58.5,-52.15,44.66,1.37,-.39],
 [59.5,-52.37,44.55,1.57,-.23],[60.5,-52.48,44.55,1.57,.06],
 [61,-52.53,44.55,1.57,-.05],[62,-52.95,44.55,1.57,-.50],
 [64,-54.20,44.55,1.57,-.46],[65,-54.73,44.55,1.57,.13]],'up'),
 [-56.7,44.57],...sample([
 [45,-55.23,44.41,5.04,-.77],[46.5,-54.91,44.38,4.95,-.83],
 [48,-54.6,44.36,4.91,-.82],[49,-54.24,44.36,4.87,-.75],
 [50,-53.87,44.36,4.66,-.25],[51,-53.57,44.36,4.64,-.14],
 [52,-53.27,44.36,4.62,-.43],[53,-52.83,44.46,4.53,-.63]],'dn'),[-51.35,44.65],[-51.35,49.86],[-46.1,49.86],[-46.1,52.44]]
const wellThreshold=[1,[-53.36,33.26],[-53.36,37.12],[-55.35,37.12],
 ...sample(stairKeys,'s').slice(0,40).map((pt,i)=>i<26?pt.slice(0,2):pt),
 ...thresholdWalk.filter(pt=>pt[2]?.startsWith('dn')),[-51.35,44.65]]
// 170957 look down, 162848 walk past the lane, then traverse the full B2 approach.
const rampCheck=[wellThreshold,
 [0,[turnX,47.8],...sample(bikeKeys,'b').slice(0,20),[-55.1,47.8],[-54.9,47.8],[-54.9,46.45],
 [-54.45,46.31,'guard',-.78,-.44],[-53.31,46.31,'grate',-.88,-.41],[-51.72,46.31,'exit',-.65,-.34]],
 [0,...car,[-42,42,'aisle',1.57,-.05]]]
// west355-fit.py gives station and heading only. Keep the walk camera unchanged.
const firstGuard=[0,[turnX,47.8],
 ...sample([[143.5,-3.75,-.02,-1.57,-.28],[144,-3.14,-.03,-1.57,-.34],
 [144.5,-2.50,-.08,-1.52,-.33],[145,-1.55,.03,-1.45,-.25],
 [145.5,-.85,.15,-1.45,-.19],[146,.05,.18,-1.49,-.15]],'in').map(([d,u,...p])=>[drainX+d,47.8-u,...p]),
 [drainX,47.8],...sample([[102,-1.3,.2,-1.25,-.34],[102.5,-.66,.31,-1.12,-.345],
 [103,.13,.43,-.94,-.33],[103.5,.88,.38,-1.06,-.31],
 [104,1.75,.36,-1.27,-.28],[104.5,2.6,.26,-1.47,-.16],[105,3.41,.2,-1.49,-.12],
 [105.5,4.3,.11,-1.48,-.08],[106,5.16,.05,-1.55,-.16]],'rail').map(([d,u,...p])=>[drainX+d,47.8-u,...p]),
 [-46.7,47.8],[-42,47.8],
 ...sample([[5,12.58,.56,1.57,-.12],[6.5,9.38,.5,1.59,-.08],[7.5,8.44,.29,1.55,-.14],
 [8.25,7.54,.07,1.55,-.16],[9,6.45,.08,1.54,-.13],[10,4.6,.08,1.56,-.17]],'out').map(([d,u,...p])=>[drainX+d,47.8-u,...p]),
 [drainX,47.8],[turnX,47.8]]
const innerGuard=[0,[turnX,47.8],[drainX,47.8],[-48,47.8],
 [-47,47.8,'a',-1.52,-.2],[-46,47.8,'b',-1.1,-.28],[-45,47.8,'c',-.64,-.44],
 [-44,47.8,'d',-.48,-.47],[-42,47.8],[-37,47.8],[-38,47.8,'e',.07,-.33],
 [-39,47.8,'f',.43,-.33],[-41.3,47.8,'g',1.27,-.14],[-43,47.8,'h',1.32,-.15],[-49,47.8]]
const gridUpper=[1,[-53.36,33.26,'cab',Math.PI,-.08],[-53.36,35,'fire',Math.PI,-.12],
 [-53.36,37.12,'junc',Math.PI,-.12],[-52.94,36.52],[-52.94,38.5,'near',Math.PI,-.15],
 [-52.94,41,'mid',Math.PI,-.1],[-52.94,43,'closer',Math.PI,-.14],
 [-52.94,44.5,'upper',2.7,-.14],[-52.94,44.52,'foot',1.57,-.13],
 [-54.8,44.52,'ret',-1.57,-.22]]
const gridLanding=[1,[-53.36,33.26],[-53.36,37.12,'hall',1.57,-.12],
 [-55.35,37.12,'entry',Math.PI,-.16],[-55.35,37.8,'front',Math.PI,-.13],
 [-55.35,39.1,'look',-2.46,-.12],[-55.35,39.64,'high',-2.36,.91],
 [-55.35,39.64,'side',1.57,-.12],[-56.72,39.64,'turn',1.95,-.41],
 [-57.68,40.1,'down',2.6,-.52],[-57.58,41.04,'up',0,.12],
 [-57.68,39.64,'wc',0,-.09],[-57.68,39.64,'back',-1.57,-.15]]
const commonLanding=[0,[-52.49,44.57],[-58,44.57,'turn1',0,.09],[-57.76,42.74,'climb',-.06,-.27],
 [-57.72,41.35,'last',-.09,-.26],[-57.72,40.9,'arrive',-.12,-.26],
 [-58,38.94],[-59.38,38.94,'vest',1.57,-.56],[-58,38.94],[-58,39.64],
 [-57.66,39.64,'hall2',-2.05,-.11],[-55.35,39.64,'open',-2.62,-.14],
 [-55.35,41.24,'rake',-2.25,.48],[-52.94,41.24,'guard',2.85,-.14],
 [-52.94,44.52],[-55,44.52,'stairs',1.57,.18],[-58.30,44.52],[-58.30,42.52],
 [-53.36,42.52,'top',1.57,-.62],[-58.30,42.52],[-58.30,44.52],[-55,44.52,'return2',-1.57,-.56],
 [-52.94,44.52],[-52.94,41.24],[-55.35,41.24],[-55.35,39.64],[-58,39.64],[-58,44.57],[-52.49,44.57]]
const wallTurn=[1,[-53.36,33.26],[-53.36,37.12],[-55.35,37.12],[-55.35,39.64],
 [-57.68,39.64,'lights',-1.74,-.13],[-57.68,39.64,'end',-2.14,-.13],
 [-56.05,39.64],[-56.05,40.63,'near',-1.57,-.10],[-56.05,40.63,'pivot',-2.07,-.1],
 [-55.35,41.24,'band',-2.82,.08],[-53.06,41.24,'panel',2.94,.11],[-52.94,41.24],[-52.94,44.52],
 [-55.8,44.52],[-55.4,44.52,'return',-1.24,-.55],[-55.4,44.52,'lookBack',-.85,-.63],[-53.36,44.52]]
const railTurn=[1,[-53.36,33.26],[-53.36,37.12],[-55.35,37.12],[-55.35,39.64],
 [-55.35,39.94,'rising',2.92,.05],[-55.35,40.14,'front',3.14,-.56],
 [-55.35,40.32,'right',2.85,-.61],[-55.35,40.32,'left',-2.7,-.42],
 [-55.35,41.14,'close',2.90,-.86],[-55.35,41.14,'start',-2.55,-.33],
 [-53.36,41.14],[-53.36,44.52],[-55.4,44.52,'down',-.35,-.85],[-53.36,44.52]]
const sideFlight=[1,[-53.36,33.26],[-53.36,37.12],[-55.35,37.12],[-55.35,39.64],
 [-55.35,40.85,'cross',3.12,.14],[-55.35,41.71,'side',2.96,.20],
 [-54.88,41.87,'sideRail',2.85,.16],[-54.88,41.87,'first',-2.92,-.24],
 [-53.36,41.87],[-53.36,44.52],[-56.17,44.52,'lowerView',-1.92,-.57],
 [-58.3,44.52],[-58.3,42.52],[-53.36,42.52],[-58.3,42.52,'crossStep',-2.98,-.46],
 [-58.3,44.52],[-57.33,44.15,'back',-2.27,-.55],[-56.17,44.52],[-53.36,44.52]]
const wellSide=[1,[-53.36,33.26],[-53.36,37.12,'wide',2.78,-.08],
 [-53.36,38.64,'approach',2.68,.02],[-53.36,39.88,'side',2.47,.04],
 [-53.36,40.68,'look',2.42,.08],[-53.36,40.68,'overhead',2.25,.78],
 [-54.22,40.68,'wall',2.01,-.09],[-55.35,40.68,'front',3.12,.14],[-55.35,39.64],[-57.68,39.64],[-57.68,43.8,'below',-.4,.50]]
const wellStreet=[0,[-46.1,52.44],[-47.82,52.44],[-47.82,53.89,'outside',.70,.88],[-47.82,52.44],[-54.55,52.44,'screenStreet',.09,.69],[-60.4,52.44,'screenAngle',-.57,.63]]
const crossSoffit=[1,[-53.36,33.26],[-53.36,37.12],[-53.36,38.70],
 [-53.40,39.44,'whole',2.50,.015],[-53.36,39.88,'side',2.47,.04],
 [-54.42,40.55,'wall',1.83,-.16],[-55.35,39.64],[-57.68,39.64],
 [-57.68,43.80,'under',-.4,.50],[-57.68,44.45,'light',2.85,.84],[-57.68,44.45,'low',1.72,1.04],
 [-57.68,43.80,'climb',.68,.92],[-57.68,42.7,'rise',.28,.53],[-57.68,39.64]]
const descending=[2,[-53.36,42.52,'head',1.40,-.57],[-54.20,42.52,'nose',1.55,-.65],
 [-55.45,42.52,'glass',1.56,-.60],[-57.1,42.52,'turning',2.08,-.46],
 [-58.0,42.52,'crossing',3.03,-.49],[-58.0,43.32,'bend',-2.47,-.55],
 [-57.5,44.19,'startDown',-2.09,-.52],[-56.6,44.45,'half',-1.8,-.61],
 [-55.4,44.52,'lastDown',-1.38,-.61],[-53.36,44.52]]
const exitTurn=[2,...descending.slice(1,7).map(([x,z])=>[x,z]),
 [-58.50,44.15,'gripWide',-2.31,-.54],[-58.18,44.13,'gripNear',-2.12,-.56],[-57.85,44.12,'gripSide',-1.99,-.57],[-57.25,44.46,'returnGrip',-2.21,-.55],[-56.95,44.55,'jamb',-1.91,-.58],
 [-56.65,44.55,'fold',-1.68,-.54],[-56.27,44.53,'post',-1.55,-.51],
 [-55.67,44.52,'arrow',-1.34,-.52],[-54.7,44.52,'exitWall',-1.22,-.43],
 [-54.45,44.15,'signEnd',-1.42,-.57],[-54.18,44.15,'footGrip',-1.02,-.56],
 [-53.36,44.02],[-53.36,42.12,'northExit',-.12,-.29],[-53.36,39.64]]
const northLobby=[1,[-53.36,44.02],[-53.46,42.18,'cornerView',-.21,-.45],
 [-53.48,41.14,'switchView',-.10,-.34],[-53.43,40.10,'seamView',-.035,-.32],
 [-53.38,39.16,'pierView',-.09,-.30],[-53.27,38.49,'bayView',-.40,-.28],
 [-53.14,37.54,'openingView',-.84,-.26],[-53.06,36.55,'galleryView',-1.32,-.27]]
const lobbyReturn=[1,[-53.36,33.26],[-53.36,35.36,'through',-2.76,-.21],
 [-52.77,35.52,'apronView',-2.55,-.18],[-51.6,35.33],[-51.6,34.42,'reveal',-2.92,-.13],
 [-50.64,34.14,'pair',3.14,-.12],[-50.14,35.10,'doorway',3.14,-.17],
 [-50.14,36.87,'insideDesk',3.14,-.15],[-50.14,35.1],[-53.36,35.1],
 [-53.36,37.54,'turnIn',3.08,-.17],[-53.36,39.5],[-53.36,44.52]]
const pierSurvey=[1,[-48.5,32.92,'approachPier',1.41,-.27],[-48.94,32.91,'eastPier',1.43,-.31],
 [-49.39,32.89,'bottlePier',1.45,-.31],[-53.36,33.26],[-53.36,35.33],[-53.42,39.3],
 [-53.49,38.68,'farPier',-.05,-.34],[-53.49,38.23,'doorPier',-.04,-.32],
 [-53.49,37.88,'nearPier',-.03,-.31],[-53.49,37.31,'tilePier',-.11,-.27],
 [-53.49,36.44,'turnPier',-.48,-.22],[-53.49,35.33],[-50.14,35.33]]
const cabinetWalk=[1,[-48.5,32.92,'farCab',1.41,-.27],[-49.2,32.9,'nearCab',1.43,-.29],
 [-50.5,32.91,'postCab',1.44,-.31],[-51.55,32.94,'passCab',1.46,-.30],
 [-52.73,32.98,'cheekCab',.79,-.38],[-53.34,33.10,'frontCab',1.04,-.42],
 [-53.34,33.10,'returnCab',2.30,-.30],[-53.36,35.33],[-53.36,37.12]]
const frames=process.argv.includes('--cabinet-walk')?[cabinetWalk]:process.argv.includes('--pier-survey')?[pierSurvey]:process.argv.includes('--lobby-return')?[lobbyReturn]:process.argv.includes('--north-lobby')?[northLobby]:process.argv.includes('--exit-turn')?[exitTurn]:process.argv.includes('--descending')?[descending]:process.argv.includes('--cross-soffit')?[crossSoffit]:process.argv.includes('--well-side')?[wellSide,wellStreet]:process.argv.includes('--side-flight')?[sideFlight]:process.argv.includes('--rail-turn')?[railTurn]:process.argv.includes('--wall-turn')?[wallTurn]:process.argv.includes('--common-landing')?[commonLanding]:process.argv.includes('--grid-upper')?[gridUpper]:process.argv.includes('--grid-landing')?[gridLanding]:process.argv.includes('--inner-guard')?[innerGuard]:process.argv.includes('--first-guard')?[firstGuard]:process.argv.includes('--ramp-check')?rampCheck:process.argv.includes('--well-threshold')?[wellThreshold]:process.argv.includes('--threshold-walk')?[thresholdWalk]:process.argv.includes('--transom-walk')?[transomWalk]:process.argv.includes('--parallax-walk')?[parallaxWalk]:process.argv.includes('--corner-walk')?[cornerWalk]:process.argv.includes('--turn-walk')?[turnWalk]:process.argv.includes('--mirror-turn')?mirrorTurn:process.argv.includes('--planter-walk')?[planterWalk]:process.argv.includes('--grade-walk')?[[0,[turnX,52.44],...sample(reverseKeys,'path').slice(0,29)],[0,...sample(streetKeys,'return')]]:process.argv.includes('--fit-walk')?[fitWalk,shelfWalk,[0,...car]]:process.argv.includes('--drain-walk')?[drainWalk,shelfWalk,[0,...car]]:process.argv.includes('--shelf-walk')?[shelfWalk]:process.argv.includes('--fence-walk')?fenceWalk:process.argv.includes('--road-walk')?process.argv.includes('--poses-only')?roadWalk.slice(1).map(p=>[0,p]):[roadWalk]:process.argv.includes('--bed-walk')?[bedWalk,[0,...car]]:process.argv.includes('--curb-walk')?[curbWalk]:process.argv.includes('--sill-walk')?[sillWalk]:process.argv.includes('--gate-detail')?[gateDetail]:process.argv.includes('--track-return')?[trackReturn]:process.argv.includes('--track-exit')?[trackExit]:process.argv.includes('--gate-walk')?[gateWalk]:process.argv.includes('--lift-survey')?[liftSurvey]:process.argv.includes('--study-table-survey')?[studyTableSurvey]:process.argv.includes('--study-entry-survey')?[studyEntrySurvey]:process.argv.includes('--aperture-survey')?[apertureSurvey]:process.argv.includes('--fixture-survey')?[fixtureSurvey]:process.argv.includes('--bore-survey')?[boreSurvey]:process.argv.includes('--xinyi-survey')?[xinyiSurvey]:process.argv.includes('--short-survey')?[shortSurvey,...shortSides]:process.argv.includes('--gallery-survey')?[gallerySurvey,stairSurvey]:process.argv.includes('--siwei')?[[1,...courtSweep],siweiApproach,[0,[-32.68,-13],[-32.68,-17.15],[-32.68,-13]],[1,[-36.2,-19.66,"stairOut",-1.57,-.5],[-35.15,-19.66,"threshold",-1.57,-.54],[-34.86,-19.66,"railView",-1.57,-.58],[-34.62,-19.66,"lip",-1.57,-.72],[-34.2,-19.66,"stairHead",-1.57,-.66],[-31,-19.66,"middle",-1.57,-.58],[-28.4,-19.66,"foot",-1.57,-.21],[-27.72,-19.66],[-26.83,-19.66,"lookingBack",1.57,.05],[-36.2,-19.66]]]:process.argv.includes('--court')?[[1,...courtSweep]]:process.argv.includes('--garage')?[
 [-1,...sample(climbKeys,'climb')],[0,...sample(secondDescent,'descent')],
 [0,...sample(bikeKeys,'b')]
]:process.argv.includes('--street')?[
 [...fromGate,...sample(streetKeys,'west')],
 [...fromGate,...sample(gateKeys,'gate')],
 [0,[turnX,47.8],[turnX,52.44],...sample(reverseKeys,'east')]
]:process.argv.includes('--film')?[
 [1,[-53.36,33.26],[-53.36,37.12],[-55.35,37.12],...sample(stairKeys,'s')],
 [1,...down.map(([u,v])=>[u,v]),[-46.1,52.44],[turnX,52.44],[turnX,48.25],...sample(bikeKeys,'b')]
]:[[0,[-90,45,'street',-1.57,.15]],[1,...down,...lane.slice(1),...up.slice(1)],[0,...car]]
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:640,height:360}})
 p.on("pageerror",e=>console.error(e.message));const root=process.cwd()+'/src';const src=fs.readFileSync(root+'/main.js','utf8').trimEnd().replace(/requestAnimationFrame\(frame\)$/,'')+`
 // Compare real post-cut paving transforms with the live walking surface.
 window.pathSection=()=>{
  const candidates=[...batches.values()].flat().map(([m])=>m.elements).filter(e=>
   e[0]>.01&&e[5]>0&&e[10]>.01&&!e[2]&&!e[4]&&!e[6]&&!e[8]&&
   e[12]+e[0]/2>-66.7&&e[12]-e[0]/2<-48.8&&e[14]+e[10]/2>51.66&&
   e[14]-e[10]/2<53.6&&e[13]+e[5]/2<1)
  const failures=[]
  let count=0,overlaps=0
  for(let i=0;i<357;i++)for(const v of [51.72,51.82,51.95,52.21,52.44,52.89,53.4]){
   const u=-66.69+i*.05
   if(u<-64&&v<51.84)continue
   const h=walker.height(0,null,u,v)
   const heights=[]
   for(const e of candidates){
    const a=(u-e[12])/e[0],b=(v-e[14])/e[10]
    if(Math.abs(a)>=.5||Math.abs(b)>=.5)continue
    const top=e[13]+e[5]/2+a*e[1]+b*e[9]
    if(top>h-.15&&top<h+.3)heights.push(top)
   }
   if(!heights.some(t=>Math.abs(t-h)<.001)||heights.some(t=>t>h+.01))failures.push([u,v,h,heights])
   if(heights.filter(t=>Math.abs(t-h)<.001).length>1)overlaps++
   count++
  }
  return {count,overlaps,failures}
 }
 window.shelfSection=()=>[...batches.values()].flat().map(([m,c])=>[...m.elements,c.getHexString()]).filter(m=>Math.abs(-56-m[12])<=Math.abs(m[0])/2&&Math.abs(47.8-m[14])<=Math.abs(m[10])/2&&m[13]>-1&&m[13]<4).map(m=>[...m.slice(12,15),m[0],m[5],m[10],m[16]])
 window.piers=[...batches.values()].flat().map(([m])=>m.elements).filter(m=>Math.abs(m[12]+58)<=Math.abs(m[0])/2&&m[14]+m[10]/2>38.64&&m[14]-m[10]/2<41.72&&m[13]+m[5]/2>3.75&&m[13]-m[5]/2<5.5).map(m=>[12,13,14,0,5,10].map(i=>m[i].toFixed(3)).join(' '))
 import {relief} from './core/oblique.js'
 window.roofCheck=(tilt=false)=>{
 const top=new T.OrthographicCamera(X(0),X(850),-Z(0),-Z(700),.1,400)
 top.position.set(0,150,0);top.up.set(0,0,-1);top.lookAt(0,0,0)
 r.setPixelRatio(1);r.setSize(850,700,false)
 if(tilt){
  // Apply world shear before the top view, leaving y=0 fixed.
  top.updateMatrixWorld()
  const shear=new T.Matrix4()
  shear.elements[4]=-scale*relief.east/relief.referenceHeight
  shear.elements[6]=-scale*relief.south/relief.referenceHeight
  top.projectionMatrix.multiply(top.matrixWorldInverse).multiply(shear).multiply(top.matrixWorld)
  top.projectionMatrixInverse.copy(top.projectionMatrix).invert()
 }
 drawCampus(top)
 return r.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 }
 import {portalX} from './buildings/parking/vehicle-entry.js'
 import {westBay as survey,streetDrop as dropAtGate} from './environment/west-bay.js'
 window.mirrorSection=()=>{
  const {door,padStart,mirrorBase,mirror}=survey
  const {pole,path,lane,top}=mirrorBase
  cam.updateMatrixWorld()
  return [[door,.07,49.68],[door,.07,48.62],[padStart,top,path],
   [padStart,top,lane],[mirror,top+.10,pole]].map(([a,b,c])=>{
    const v=new T.Vector3(a,b-dropAtGate,c).project(cam)
    return [(1+v.x)*320,(1-v.y)*180]
  })
 }
 window.checkGate=()=>{
 if(shutter.closed){shutter.toggle();return}
 for(const side of [-1,1]){
  const from=portalX+side,to=portalX-side
  window.step([0,from,47.8])
  shutter.update(deck,x,z,false)
  shutter.toggle()
  if(!shutter.closed||walker.resolve(0,null,from,47.8,to,47.8))throw Error('closed gate')
  shutter.toggle()
  window.step([null,to,47.8])
 }
 shutter.update(deck,x,z,false)
 shutter.toggle()
 }
 window.walkStats={steps:0,maxRise:0}
 window.step=([k,u,v,t,a,d])=>{
 if(k!=null){deck=k;active=null;x=u;z=v}
 const startX=x,startZ=z,n=Math.ceil(Math.hypot(x-u,z-v)/.05)
 for(let i=1;i<=n;i++){
 const X=startX+(u-startX)*i/n,Z=startZ+(v-startZ)*i/n
 const prev=walkHeight()
 move(X,Z)
 if(Math.abs(prev-walkHeight())>.19)throw Error("jump "+[x,z,prev,walkHeight()]);window.walkStats.steps++
 window.walkStats.maxRise=Math.max(window.walkStats.maxRise,Math.abs(prev-walkHeight()))
 if(Math.hypot(x-X,z-Z)>.001)throw Error('blocked '+[deck,x,z,u,v])
 }
 shutter.update(deck,x,z,false)
 window.level=[deck,walkHeight()];if(t==null)return
 cam.zoom=1;cam.fov=60;cam.updateProjectionMatrix();cam.position.set(x-galleryLean(deck,x,z,a,d),walkHeight()+1.65,z-railLean(deck,x,z,a,d));cam.rotation.set(d,a,0,'YXZ')
 drawCampus(cam);r.shadowMap.autoUpdate=false
 return r.domElement.toDataURL('image/jpeg',.93).split(',')[1]
 }`
 const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:root},bundle:true,write:false}).outputFiles[0].text
 await p.route('**/campus.js',q=>q.fulfill({body:js,contentType:'application/javascript'}))
 await p.goto('file://'+process.cwd()+'/index.html')

 if(process.argv.includes('--path-section')){
  const result=await p.evaluate(()=>window.pathSection())
  fs.writeFileSync(folder+'section.json',JSON.stringify(result))
  console.log(result.count,result.overlaps,result.failures.length,result.failures.slice(0,2))
  if(result.failures.length||result.overlaps)throw Error("Path surface mismatch")
  return
 }
 if(process.argv.includes("--shelf-walk"))console.log(await p.evaluate(()=>window.shelfSection()))
 if((await p.evaluate(()=>window.piers)).length)throw Error("Blocked 2F approach")
 if(process.argv.includes('--transom-walk')||process.argv.includes('--corner-walk')||process.argv.includes('--fit-walk')||process.argv.includes('--drain-walk')||process.argv.includes('--shelf-walk')||process.argv.includes('--garage')||process.argv.includes('--bed-walk')||process.argv.includes('--road-walk'))await p.evaluate(()=>window.checkGate())
 for(const [j,[k,...path]] of frames.entries())for(const [i,pt] of path.entries()){
 if(!i&&((j===1&&process.argv.includes('--mirror-turn'))||(j===2&&process.argv.includes('--garage'))||(j===1&&process.argv.includes('--bed-walk'))))await p.evaluate(()=>window.checkGate())
 const data=await p.evaluate(arg=>window.step(arg),[i?null:k,...pt])
 const level=await p.evaluate(()=>window.level)
 console.log(pt[0],pt[1],level)
 if(['rail','over','downcar','reverse'].includes(pt[2])&&(level[0]!==-1||level[1]!==-3.1))throw Error('B1 must be level after drain')
 if(pt[2]==='flat'&&(level[0]!==-2||level[1]!==-6.2))throw Error('B2 landing')
 if(pt[2]==='well'&&level[0]!==0)throw Error('wrong stair flight')
 if(data&&process.argv.includes('--mirror-turn'))
  fs.writeFileSync(folder+pt[2]+'.json',JSON.stringify(await p.evaluate(()=>window.mirrorSection())))
 if(data)fs.writeFileSync(folder+pt[2]+'.jpg',Buffer.from(data,'base64'))
 }
 console.log(await p.evaluate(()=>window.walkStats))
 if(!process.argv.includes('--film')&&!process.argv.includes('--street'))fs.writeFileSync(folder+'oblique.jpg',Buffer.from(await p.evaluate(()=>window.roofCheck(true)),'base64'))
 fs.writeFileSync(folder+'roof.jpg',Buffer.from(await p.evaluate(()=>window.roofCheck()),'base64'))
}finally{await browser.close()}
})()
