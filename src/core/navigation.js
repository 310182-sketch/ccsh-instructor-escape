import {siteOffset} from '../environment/west-grade.js'
import {westMove,westY,inTableBay} from '../buildings/zhongxiao/west-stair.js'
import {sharedMove,sharedY} from '../routes/shared-stair.js'
import {tourMove,tourHeight} from '../routes/dec18-route.js'
import {trackRampMove,linkFree} from '../routes/west-link.js'
import {coreX,coreZ,stairStep,tread,floorY} from '../routes/stairway.js'
import {rampAt,ramps,rampY,entryFree} from '../buildings/parking/vehicle-entry.js'
import {garageFree} from '../buildings/parking/garage.js'
import {eastFree,eastRise} from '../routes/east-route.js'
import {galleryFree} from '../buildings/zhongxiao/gallery.js'

export function navigation({shutter,westShift,hitsHall,wings,lowGallery,walls,elevation}){
 const L=Math.SQRT1_2
 // A blocked move returns null. Never treat a transition to floor zero
 // as blocking, except in westMove where zero is the legacy wall code.
 function resolve(deck,active,x,z,u,v){
  if(shutter?.blocks(deck,x,z,u,v))return null
  const a=u-coreX,d=coreZ-v
  const pass=deck===0?trackRampMove(x,z,u,v):null
  if(pass===false)return null
  const route=sharedMove(deck,x,z,u,v)??tourMove(deck,x,z,u,v)
  const west=route===null?westMove(deck,x-westShift,z,u-westShift,v):null
  if(route===false||west===0||west===false)return null
  const enter=v<=coreZ&&z>coreZ&&Math.abs(a)<3.82
  if(pass===null&&route===null&&west===null&&active===null){
   if(Math.abs(a)<3.82&&d>=0&&d<4.84){
    if(!enter||d>=.1)return null
   }else if(!open(deck,x,u,v,a,d))return null
  }
  let level=route??west??deck
  if(active!==null||enter){
   const step=stairStep(level,active,a,d)
   if(!step)return null
   level=step.deck
   active=step.active
  }
  if(active===null&&level<=0){
   const ramp=rampAt(u,v)
   if(level===0&&ramp&&x<=ramp.start+.08)level=ramp.level
   else if(level<0&&u<ramps[-level-1].start)level=0
  }
  return {deck:level,active}
 }
 function open(deck,x,u,v,a,d){
  const crossing=deck===0?linkFree(u,v):null
  if(crossing!==null)return crossing
  if(deck<=0&&u< -42){
   const r=rampAt(u,v)
   if(r&&(deck===r.level||deck===0&&x<=r.start+.08))return true
   const entry=entryFree(deck,u,v)
   if(entry!==null)return entry
  }
  if(deck<0)return garageFree(deck,a,-d)
  if(deck>0&&hitsHall(deck,u,v))return false
  if(deck===3&&Math.abs(Math.abs(a)-1.43)<.53&&d>-.74&&d<0)return false
  if(deck===3&&eastFree(u,v))return true
  if(deck>0)return galleryFree(u,v,wings,deck)||Math.abs(a)<3.45&&d<0&&d> -1.85
  if(Math.abs(a)<3.45&&d<0&&d> -1.85)return true
  if(lowGallery(u,v))return false
  return Math.abs(u)<98&&v>-79&&v<81&&!walls.some(([i,j,w,d,diag])=>diag?Math.abs((u-i+v-j)*L)<w&&Math.abs((v-j-u+i)*L)<d:Math.abs(u-i)<w&&Math.abs(v-j)<d)
 }
 function datumHeight(deck,active,x,z){
  const route=sharedY(deck,x,z)??tourHeight(deck,x,z)
  if(route!==undefined)return route
  const localX=x-westShift
  if((localX< -56||deck===2&&inTableBay(localX,z)||deck===1&&localX< -53.3&&z<31.06)&&(deck===1||deck===2))return westY(deck,localX,z)
  if(active!==null)return tread(active,x-coreX,coreZ-z)
  if(deck<0){
   const ramp=ramps[-deck-1]
   if(x<ramp.end)return rampY(ramp,x)
  }
  if(deck===3)return floorY(3)+eastRise(x,z)
  return deck===-2?-6.2:deck===0?elevation(x,z):floorY(deck)
 }
 function height(deck,active,x,z){
  const y=datumHeight(deck,active,x,z)
  return deck>0?y:y+siteOffset(x,y,z)
 }
 return {resolve,height}
}
