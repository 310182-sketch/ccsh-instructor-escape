import {westEdge} from './oblique.js'
import campus from '../../data/campus.json'
import buildings from '../../data/buildings/roofs.json'
import {wingPlan} from '../buildings/zhongxiao/zhongxiao.js'

export function buildLayout(){
 // Roof bounds picked on the 850 × 700 north-up Esri reference, approximate metres.
 const {metersPerPixel:scale,originPixel:[originX,originZ]}=campus
 const X=u=>(u-originX)*scale,Z=v=>(v-originZ)*scale
 const stone=0xb3aa99,light=0xd8d2c2,metal=0x777363
 const wings=wingPlan(buildings,campus)
 // Align the low passage on the court-facing edge of Yanxiang.
 // Keep the stairs in local coordinates, including their cut-outs and collision.
 const westShift=wings.west.bay
 const placeWest=([a,b,...rest])=>[a+westShift,b+westShift,...rest]
 const roofs=buildings.map(record=>{
  const {name,boundsPx,floors}=record
  const [l,t,r,b]=boundsPx
  const west=name==='雁翔樓'||name==='忠孝樓·西棟'
  return [name,west?westEdge(record):l,t,r,b,floors,l]
 })
 const cream=0xe7d9bb,white=0xf6f0df,red=0xa85943,glass=0x456674,solar=0x273746
 return {westShift,roofs,X,Z,wings,scale,stone,cream,white,light,metal,red,glass,originX,solar,placeWest}
}
