// 100912 #320–344. Landing between Renai and Zhongxiao East.
// Keep the transverse band flush with the tiles. Positions in metres
// are inferred from the order of the fixtures, not surveyed.
export const band=41.36
export function fourthTurn(b,y){
 const stone=0x9c9990,trim=0xb1b6bb,black=0x383637
 const put=(x,h,z,w,t,d,c)=>b(x,y+h,z,w,t,d,c)
 // End the floor joints at both sides of the pale strip.
 for(const [l,r] of [[39,band-.21],[band+.21,48.2]]){
  for(let i=1;i<6;i++)put((l+r)/2,.002,32.28+i*.38,r-l,.004,.007,0x82807c)
  for(let x=l+.38;x<r-.03;x+=.38)put(x,.002,33.42,.007,.004,2.28,0x82807c)
 }
 put(43.915,1.55,30.93,.154,3.1,2.1,stone)
 // 164050 00:48. Stone return at the step in the classroom frontage.
 put(39.04,1.42,34.71,.092,2.84,.39,stone)
 // Grooves follow the stone wall. The rail returns to it below the plate.
 for(const h of [.46,1.02,1.58,2.14,2.7]){
  put(43.994,h,30.93,.01,.009,2.1,0x736e66)
  put(44.004,h,32.13,.009,.009,.3,0x736e66)
 }
 put(44.008,1.23,31.91,.028,.109,.194,0xd0be90)
 for(const dz of [-.033,.033])put(44.031,1.23,31.91+dz,.011,.049,.044,0xb4a77f)
 // #330–334. Glazed doors with a pleated backing, then extinguisher.
 for(const x of [42.1,43.1]){
  put(x,1.21,34.465,1,2.42,.082,trim)
  put(x,1.25,34.41,.91,2.2,.045,0x827067)
  for(let i=-8;i<=8;i++)put(x+i*.05,1.23,34.38,.021,2.16,.021,0xa39083)
 }
 put(41.16,.34,34.238,.168,.628,.162,0xb22827)
 put(41.16,.68,34.238,.174,.052,.08,black)
 put(41.16,.37,34.15,.066,.29,.012,0xe2ddd2)
 put(40.8,.72,34.4,.48,.18,.028,0xe9daa0)
 // Recessed twin trays seen in profile when turning past the pier.
 for(const x of [41.59,42.87])put(x,1.48,32.27,.318,2.96,.48,stone)
 for(const x of [41.97,42.49]){
  put(x,.81,32.344,.49,1.62,.41,trim)
  put(x,1.12,32.553,.431,.59,.03,black)
  put(x,1.14,32.574,.38,.51,.019,0x716d66)
  put(x,.835,32.641,.427,.054,.229,black)
  put(x,1.327,32.614,.064,.085,.086,trim)
  put(x,1.48,32.56,.419,.127,.037,0x5e5b56)
  put(x,1.508,32.585,.101,.042,.021,x<42?0xc53843:0x728266)
  for(const dx of [-.126,0,.126]){
   put(x+dx,1.438,32.586,.043,.024,.018,0xcfc7b8)
   put(x+dx,1.246,32.623,.034,.105,.057,black)
  }
  for(let i=-4;i<=4;i++)put(x+.042*i,.865,32.64,.012,.009,.176,trim)
 }
 // #337–344. The descending stair remains open. A solid wall starts
 // on its far side, ending at the column and low utility basin.
 put(38.21,.646,32.036,1.58,1.23,.19,stone)
 put(38.21,1.27,32.036,1.58,.034,.21,stone)
 put(37.61,.27,32.43,.56,.105,.62,stone)
 put(37.61,.325,32.43,.45,.018,.51,black)
 for(const s of [-1,1]){
  put(37.61+s*.246,.262,32.43,.068,.46,.63,stone)
  put(37.61,.262,32.43+s*.28,.54,.46,.07,stone)
 }
 put(37.69,.81,32.22,.045,.047,.27,trim)
 put(37.69,.77,32.34,.046,.112,.046,trim)
}
