// 140832 151–155. u increases south along the east face.
// The recesses give visual depth only. No evidence of a through route.
export function yanxiangCourt(face,u,w,k,j){
 const tile=0xced1d0,frame=0xd7dada,shadow=0x34383c
 const b=(s,y,x,l,h,d,c=tile)=>face(u+s,y,x,l,h,d,c)
 const pier=j===6
 if(k===0){
  b(0,1.12,.096,w,4.5,.048,0x6a6c6d)
  b(0,-.54,.54,w,1.14,1.02,0x535557)
  b(0,.069,.565,w,.1,1.06,0x878582)
  b(0,2.91,.51,w,.1,.95,0x7d7974)
  for(let i=0;i<5;i++)b(0,.39+.51*i,.127,w,.012,.015,0x515155)
  b(-w/2+.21,1.11,.56,.42,4.46,1.07,0x777b7f)
  b(0,3.16,.89,w,.45,1.15,0x9da09d)
  if(j>=5&&j<=7){
   b(0,3.02,1.53,w,1.15,.19)
   b(0,3.61,1.53,w,.1,.34,frame)
  }
  return
 }
 if(pier){
  b(0,1.85,.82,w,3.7,1.49)
  for(let i=0;i<14;i++)b(0,(i+.5)*3.7/14,1.569,w,.012,.01,0x9b9e9c)
  b(0,1.85,1.586,.34,3.7,.04,0x838e8e)
  for(const s of [-.2,.2])b(s,1.85,1.612,.05,3.7,.07,frame)
  if(k===1){
   b(0,1.46,1.84,.12,1.23,.61,0x35383a)
   b(0,1.46,1.86,.14,1.08,.45,0x969c9d)
   for(const y of [.33,.64])b(0,y,1.69,.31,.22,.22,0x818788)
  }
  return
 }
 const flank=j===5||j===7
 if(k===1){
  b(0,1.76,.11,w,3.5,.065,shadow)
  if(!flank)b(0,.48,1.24,w,.96,.16)
  else{
   b(0,1.48,.17,w-.53,2.91,.07,0x47494d)
   b(0,.04,.77,w,.08,1.38,0x88847a)
   for(const side of [-1,1])b(side*(w/2-.16),1.48,.75,.32,2.96,1.16)
  }
  b(-w/2+.18,1.85,1.08,.36,3.7,.59)
  b(0,3.18,1.26,w,.46,.19)
  return
 }
 if(k===2){
  const glassWidth=flank?1.52:w-.24
  const n=flank?2:5
  b(0,.31,.72,w,.62,1.29)
  b(0,3.285,.72,w,.83,1.29)
  b(0,1.745,1.19,glassWidth,2.25,.08,0x637480)
  if(!flank)b(0,1.22,1.234,glassWidth,1.16,.006,0x91a4af)
  for(const s of [-1,1]){
   const side=(w-glassWidth)/2
   b(s*(w-side)/2,1.745,.72,side,2.25,1.29)
  }
  for(let i=0;i<=n;i++)b((i/n-.5)*glassWidth,1.745,1.261,.066,2.25,.068,frame)
  for(let i=0;i<n;i++)b(((i+.5)/n-.5)*glassWidth,.85,1.24,glassWidth/n-.075,.37,.014,0xb7c3c6)
  for(const y of [.64,1.74,2.86])b(0,y,1.279,glassWidth,.055,.075,frame)
  b(0,.60,1.32,glassWidth+.15,.077,.28,frame)
  return
 }
 b(0,1.78,.11,w,3.5,.065,shadow)
 b(0,.51,1.24,w,1.02,.19)
 b(0,1.04,1.24,w,.075,.27,frame)
 b(0,1.29,1.24,w,.045,.052,frame)
 for(let i=0;i<6;i++)b(w*(i/6-.5),1.18,1.24,.034,.26,.045,frame)
 for(let i=0;i<3;i++)b(w*(i/3-.5)+.14,2.24,1.16,.28,2.4,.33)
}
