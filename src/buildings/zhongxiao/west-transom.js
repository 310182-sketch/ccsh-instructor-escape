// 100416 00:43.6–49.28. Three sliding pairs above a continuous stone sill.
export function westTransom(b,wall,line,stone,glass,white,metal,iron){
 const left=-53.10,pitch=.63,right=left+6*pitch,sill=2.26,head=3.10
 wall(-53.45,-49,43.27,43.37,.36,sill-.36,stone)
 wall(-53.45,-49,43.27,43.37,head,3.42-head,stone)
 for(const [l,r] of [[-53.45,left],[right,-49]])wall(l,r,43.27,43.37,sill,head-sill,stone)
 for(const y of [.84,1.31,1.78])b(-51.225,y,43.375,4.45,.012,.011,0x646159)
 for(let i=0;i<=6;i++){
  const x=left+i*pitch
  b(x,2.68,43.36,i%2?.033:.055,.84,.09,white)
  if(i===6)break
  b(x+pitch/2,2.68,43.32+.03*(i%2),pitch-.032,.84,.04,glass)
  b(x+(i%2?pitch-.048:.048),2.66,43.41,.018,.096,.026,metal)
 }
 for(const y of [sill+.023,head-.023])b((left+right)/2,y,43.36,right-left+.054,.046,.11,white)
 // The rack has a shallow rectangular foot, with hooks on the two thin rails.
 const dark=0x343343
 for(const x of [-51.40,-50.30]){
  for(const z of [43.45,43.94])b(x,.402,z,.045,.078,.049,iron)
  b(x,.44,43.695,.039,.04,.53,dark)
  b(x,1.165,43.45,.032,1.48,.035,dark)
 }
 b(-50.85,.44,43.94,1.13,.04,.035,dark)
 for(const y of [.44,.89,1.24,1.56,1.89]){
  const thin=y===1.24||y===1.56
  b(-50.85,y,43.45,1.13,thin?.019:.041,.036,dark)
  if(thin)for(const dx of [-.22,-.17,.17,.22])b(-50.85+dx,y,43.475,.016,.034,.046,iron)
 }
 const top=1.01
 b(-52.29,top-.022,43.67,1.47,.044,.5,0xbe9763)
 for(const x of [-52.91,-51.67]){
  for(const z of [43.49,43.85]){
   b(x,.666,z,.032,.602,.032,white)
   line(x,.81,z,x+(-52.29-x)*.30,top-.044,z,.025,white)
  }
  b(x,.52,43.67,.026,.026,.36,white)
 }
 b(-52,.537,43.7,.52,.344,.38,0xcf97b5)
 b(-52,.714,43.7,.54,.023,.4,0xe1bdca)
 b(-52.106,.594,43.907,.17,.227,.009,white)
 b(-52.77,1.12,43.64,.34,.22,.34,0xd6d5cb)
 b(-52.7,1.041,43.838,.29,.063,.154,0xc6256c)
 b(-52.109,1.03,43.66,.73,.041,.18,0x353449)
 for(let j=0;j<7;j++)b(-52.42+j*.104,1.087,43.66,.032,.074,.033,metal)
}
