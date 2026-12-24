import * as T from 'three'

// 162848 00:06–12 and 00:21–30. The service bay looks east across
// the lift lobby. The apron continues south between the room and pier.
export function guardRoom(box,block,scene){
 const stone=0x9c9990,frame=0xeceae3,wood=0x81553d
 function solid(x,z,w,d,h=3.5){
  box(x,h/2,z,w,h,d,stone)
  block(x,z,w,d)
 }
 const glass=new T.MeshStandardMaterial({color:0x97bdb6,transparent:true,opacity:.27,roughness:.26})
 function pane(x,y,z,w,h,d){
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),glass)
  mesh.position.set(x,y,z)
  scene.add(mesh)
 }
 solid(-9.86,41.27,.8,2.24)
 solid(-13.99,42.48,.24,3.36)
 box(-12,3.41,41.36,4.2,.22,2.66,frame)
 box(-12,.04,43.99,4.2,.08,3.1,stone)
 solid(-10.04,36.1,.68,.78)
 solid(-10.04,40.13,.68,.64)
 solid(-12,34.68,4.2,.16)
 box(-12,3.43,37.45,4.2,.16,5.55,frame)
 box(-12,3.32,37.45,.26,.06,1.6,0xfffbe1)
 // Sliding leaves stack to either side of the service opening.
 solid(-10,38.15,.32,3.32,.86)
 box(-10,2.99,38.15,.32,1,3.32,stone)
 box(-9.91,.9,38.15,.78,.09,3.43,frame)
 block(-9.91,38.15,.78,3.43)
 for(const h of [.96,2.04,2.5])box(-9.93,h,38.15,.09,.055,3.34,frame)
 for(let j=0;j<=4;j++)box(-9.93,1.73,36.49+.83*j,.085,1.54,.052,frame)
 pane(-9.94,2.27,38.15,.03,.42,3.32)
 for(const z of [36.905,39.395])pane(-9.94,1.5,z,.03,1.04,.79)
 // South return and inset window
 for(const [h,t] of [[.48,.96],[2.94,1.12]])box(-12,h,42.34,4.18,t,.21,stone)
 for(const x of [-13.76,-10.24])box(x,1.67,42.34,.66,1.42,.21,stone)
 for(const x of [-13.43,-12,-10.57])box(x,1.67,42.34,.055,1.42,.13,frame)
 pane(-12,1.67,42.34,2.86,1.42,.04)
 box(-12,.95,42.34,2.94,.08,.36,frame)
 box(-12,2.02,42.44,2.92,.055,.09,frame)
 for(const z of [40.65,41.28,41.91])box(-9.45,1.58,z,.025,.023,.59,0x85817c)
 // Interior desk, cupboards and notice board
 box(-13.72,1.1,37.43,.68,2.2,4.8,wood)
 for(let i=0;i<7;i++){
  box(-13.36,1.06,35.4+i*.67,.04,2.06,.64,0xb49471)
  box(-13.32,1,35.6+i*.67,.05,.14,.03,frame)
 }
 box(-12,.4,39.2,2.1,.8,.7,wood)
 box(-11.4,1.18,39.2,.12,.57,.8,0x333738)
 box(-10.7,.79,38.1,1,.08,3.1,wood)
 box(-9.73,1.09,37.17,.29,.27,.42,0x55ad3a)
 for(const z of [37.04,37.28])box(-9.73,1.27,z,.19,.15,.025,0x55ad3a)
 box(-9.49,.5,36.61,.25,.97,.21,0xb9956b)
 for(const z of [36.69,37.12])box(-9.66,1.78,z,.02,.32,.27,frame)
 box(-9.79,2.66,38.15,.09,.43,3.32,0x9dad9c)
 for(const z of [36.5,37.33,38.16,38.99,39.8])box(-9.72,2.66,z,.05,.47,.052,frame)
 for(const h of [2.42,2.9])box(-9.72,h,38.15,.05,.05,3.32,frame)
 // Recessed glazed doorway, lectern, riser and wheeled board.
 pane(-10.49,1.29,35.23,.035,2.58,1.08)
 box(-11.73,1.42,35.85,2.46,2.84,.08,0xe4e2db)
 box(-11.65,2.88,35.24,1.96,.05,.15,0xfffee5)
 box(-12.9,1.17,35.24,.12,2.34,1.03,0x718480)
 for(const h of [.85,1.72])box(-12.83,h,35.24,.04,.06,1,frame)
 for(const z of [34.71,35.75])box(-10.4,1.3,z,.13,2.6,.08,frame)
 box(-10.4,2.16,35.23,.13,.07,1.08,frame)
 box(-10.47,3,35.23,.26,.83,1.08,stone)
 box(-9.61,1.72,36.38,.085,3.44,.085,0xa52829)
 box(-9.91,.51,35.45,.42,1.02,.49,wood)
 box(-9.91,1.05,35.45,.55,.065,.57,wood)
 block(-9.91,35.45,.55,.57)
 box(-9.48,.96,35.99,.08,.89,.56,frame)
 block(-9.48,35.99,.4,.62)
 for(const z of [35.7,36.28]){
  box(-9.48,.74,z,.035,1.4,.035,0x333333)
  box(-9.48,.065,z,.4,.07,.04,0x333333)
 }
}

// 162848 00:22–29. Parked scooters sit behind the brick strip.
export function guardApron(box,block,scene){
 const dark=0x292a2c,steel=0x989998
 const tire=new T.CylinderGeometry(.235,.235,.105,20)
 const hub=new T.CylinderGeometry(.12,.12,.12,16)
 function wheel(x,z){
  for(const geo of [tire,hub]){
   const part=new T.Mesh(geo,new T.MeshStandardMaterial({color:geo===tire?dark:steel}))
   part.rotation.z=Math.PI/2
   part.position.set(x,.31,z)
   part.castShadow=true
   scene.add(part)
  }
 }
 for(const [x,z,paint] of [[-11.74,45.44,0x424d55],[-12.7,45.49,0x526787],[-13.7,45.41,0xebe7db],[-15,45.55,0xcfcad0]]){
  block(x,z,.68,1.71)
  for(const s of [-1,1]){
   wheel(x,z+s*.58)
   box(x+s*.26,1.19,z-.56,.02,.29,.025,steel)
   box(x+s*.26,1.33,z-.56,.16,.106,.06,dark)
  }
  box(x,.42,z,.47,.15,1.26,dark)
  box(x,.65,z+.32,.56,.35,.92,paint)
  box(x,.85,z+.29,.55,.11,.87,dark)
  box(x,.74,z-.54,.46,.6,.19,paint)
  box(x,1.04,z-.55,.73,.075,.09,dark)
  box(x,.69,z+.8,.36,.105,.04,0xb83629)
  box(x,.54,z+.82,.29,.15,.025,0xdddcd5)
 }
 for(let i=0;i<=5;i++)box(-15.58+i*.98,.085,45.67,.027,.01,2.04,0xeeeae3)
 // Metal return rails along the planted edge.
 for(const z of [52.41,53.25]){
  for(const y of [.59,.96])box(-14.46,y,z,8.6,.043,.043,steel)
  for(let i=0;i<=5;i++)box(-18.74+1.71*i,.52,z,.046,.91,.046,steel)
  block(-14.46,z,8.6,.05)
 }
}
