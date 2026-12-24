import {streetBay} from '../environment/west-bay.js'
import {xinyiFront} from '../buildings/north/xinyi-front.js'
import {floorY} from '../routes/stairway.js'
import {subtractBoxes,openings,eastDeck} from '../routes/east-route.js'
import {entranceGeometry,ramps,portalX} from '../buildings/parking/vehicle-entry.js'
import {approachCut,linkCut,recessCut,arcadeCut,trackRamp,westLink,westStart} from '../routes/west-link.js'
import {eastWash,washCut,doorCut} from '../buildings/zhongxiao/east-wash.js'
import {outside,sharedCuts,sharedStair} from '../routes/shared-stair.js'
import {hallCollision} from '../buildings/zhongxiao/hall-collision.js'
import {buildTour,cuts as tourCuts} from '../routes/dec18-route.js'

export function buildPassages({upperSteps,batches,cube,finish,scene,box,block,grade,foliage}){
 const portalCuts=[
  [portalX-.22,-59.8,-.38,3.1,37.8,43.8],
  [portalX-.22,ramps[0].end,-.38,3.12,46.24,49.15],
  [ramps[0].start,ramps[0].end,-1.92,.55,49.15,50.12],
  [portalX+.22,ramps[0].end,-3.11,3.37,45.78,46.47],
  [portalX,ramps[0].start,-.01,2.9,49.1,53.98],
  [portalX+.4,-66,.01,2.9,51.63,54.03]
 ]
 openings(batches,[cube,...Array.from(finish.mats.keys()).filter(g=>g!==finish.sprig)],portalCuts)
 entranceGeometry(scene,box,block)
 // The ground crossing also cuts the upper enclosure of the B2 ramp.
 subtractBoxes(batches,[cube,...Array.from(finish.mats.keys()).filter(g=>g!==finish.sprig)],[approachCut,linkCut,recessCut,arcadeCut])
 westLink(box,grade)
 block(westStart.line,westStart.postZ,.51,.51)
 block(westStart.edge,29.69,.51,.51)
 block((westStart.edge-48.23)/2,30,westStart.edge+48.65,.22)
 for(const z of [17.99,15.87])block(-48.35,z,1.48,2.05)
 block(-48.2,20.23,1.46,2.03)
 trackRamp(box)
 subtractBoxes(batches,[cube,...Array.from(finish.mats.keys()).filter(g=>g!==finish.sprig)],[...sharedCuts,washCut,doorCut])
 eastWash(box)
 eastDeck(box,scene)
 sharedStair(box,scene)
 outside.build(box,grade,block)
 subtractBoxes(batches,[cube,...Array.from(finish.mats.keys()).filter(g=>g!==finish.sprig)],tourCuts)
 streetBay(box,block)
 buildTour(box,scene)
 for(const step of upperSteps)box(...step)
 xinyiFront(box,scene,block)
 const hitsHall=hallCollision(batches,[cube,...Array.from(finish.mats.keys()).filter(g=>g!==finish.sprig)],floorY)
 for(let i=foliage.length-1;i>=0;i--){
  const m=foliage[i][0].elements
  if(m[12]>11&&m[12]<48&&m[13]>11.7&&m[14]>-28&&m[14]<-25.2){foliage.splice(i,1);continue}
  if(m[12]>44&&m[13]>10&&m[14]>-28&&m[14]<29&&m[12]<49)foliage.splice(i,1)
 }
 return {hitsHall}
}
