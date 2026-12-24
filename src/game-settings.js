export const difficulties = {
  easy: {label:'簡單', treasureCount:3, seconds:0, patrolSpeed:2, chaseSpeed:5.2, sight:13, halfAngle:Math.PI/5, memory:2, search:3, pickupRadius:1.5, map:'all'},
  normal: {label:'普通', treasureCount:4, seconds:420, patrolSpeed:3.2, chaseSpeed:7.2, sight:20, halfAngle:Math.PI/3, memory:5, search:6, pickupRadius:1.1, map:'floor'},
  hard: {label:'困難', treasureCount:5, seconds:240, patrolSpeed:4.2, chaseSpeed:9, sight:26, halfAngle:Math.PI/2.5, memory:8, search:10, pickupRadius:.8, map:'none'}
}

// Floor indices match navigation: 0 = 1F, 4 = 5F. These are connected
// walking surfaces, not balconies reached only through a viewpoint shortcut.
export const treasureSpots = [
  {name:'操場西側', deck:0, x:-20, z:12},
  {name:'忠孝樓西棟洗手臺走廊', deck:1, x:-19.35, z:33.63},
  {name:'忠孝樓三樓閱報區', deck:2, x:-13.8, z:36.25},
  {name:'忠孝樓四樓連橋', deck:3, x:8, z:37.945},
  {name:'忠孝樓五樓東側轉角', deck:4, x:12.44, z:34.43}
]
