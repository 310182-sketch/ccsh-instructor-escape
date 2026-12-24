// Visible elements from 840JfNz7Qvj_nlsqLlUmnw. Panel spacing is estimated.
export function southeastStreet(box,block){
 const trim=0xc6bcaa,shadow=0x756e62
 box(71.5,1,58,19,2,.5,trim)
 block(71.5,58,19,.5)
 box(71.5,2.04,58,19.1,.1,.64,shadow)
 box(71.5,2.11,58,19.14,.07,.67,trim)
 const bay=19/7
 for(let i=0;i<7;i++){
  const x=62+(i+.5)*bay
  box(x,.94,58.26,bay-.28,1.41,.04,shadow)
  box(x,.94,58.29,bay-.37,1.32,.04,trim)
  box(x,.91,58.32,bay-.64,1.03,.04,0xa79f93)
  box(x,.91,58.35,bay-.72,.96,.04,0xcac9c6)
  for(const sign of [-1,1]){
   box(x+sign*(bay/2-.2),1.58,58.34,.26,.26,.12,trim)
   box(x+sign*(bay/2-.37),1.36,58.38,.11,.11,.04,shadow)
  }
 }
 for(let i=0;i<58;i++)for(let j=0;j<9;j++){
  const x=52.25+i*.5,z=58.6+j*.4
  box(x,.012,z,.489,.022,.391,(i+j)%2?0xb57966:0xb8ad9b)
 }
 box(66.5,.032,61.96,29,.085,.12,trim)
 // Keep the road running through the intersection rather than ending in turf.
 box(140,-.02,72,82,.04,20,0x555554)
 box(90,-.026,131,18,.05,100,0x646464)
 for(let i=0;i<10;i++)box(82+i*1.75,.014,60.45,.85,.024,2.8,0xe5e1d6)
}
