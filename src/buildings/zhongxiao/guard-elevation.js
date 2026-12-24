// 2019-10-04, Aa7778273, 國立家齊高中校門口.JPG, and 163307 03:52–04:17.
// The projected widths constrain bay ratios. Setbacks are model estimates.
export const platformPost=-5.56
export function guardElevation(box,lettering,gate,left,right,third,upper,front){
 const stone=0xb3aa99,light=0xd8d2c2,trim=0xe0dfd8,glass=0x456674
 const start=gate-18,w=right-start,x=(start+right)/2,span=w/6
 const sign=third+1.18
 // Six recessed paired windows and the supporting webs behind the sunshades.
 box(x,7.52,third-.08,w,.24,.22,stone)
 box(x,10.62,third-.08,w,.98,.22,stone)
 for(let j=0;j<=6;j++){
  const u=start+.18+j*(w-.36)/6
  box(u,8.91,third+.59,.36,2.57,1.39,stone)
  if(j===6)break
  const mid=u+(w-.36)/12
  box(mid,8.91,third,span-.27,2.59,.08,0x464449)
  box(mid,8.91,third+.075,.062,2.56,.08,trim)
  for(const y of [8.47,9.31])box(mid,y,third+.07,span-.28,.07,.09,trim)
 }
 for(const h of [7.65,8.48,9.31,10.1]){
  box(x,h,third+.76,w,.15,1.52,light)
  box(x,h,third+1.52,w,.1,.07,0xb5a998)
 }
 box(x,10.87,sign-.24,w,1.38,.48,light)
 for(const h of [10.2,11.52])box(x,h,sign,w,.105,.18,stone)
 lettering('家齊高中',x-gate+2.28,10.86,sign+.055,7.36,1.18,'#342064')
 box(x,11.2,(upper+sign)/2,w,.23,sign-upper,light)
 // The white double arches sit in front of a projecting central bay.
 const l=left-.05,r=platformPost
 box((l+r)/2,12.97,(upper+third)/2,r-l,3.74,third-upper,stone)
 box((l+r)/2,14.62,third,r-l+.16,.34,.54,light)
 box((l+r)/2,14.99,third-.13,r-l,.55,.27,stone)
 for(const u of [l+.85,r-.85]){
  box(u,12.68,third+.03,1.11,1.96,.09,0x544e50)
  for(let j=-4;j<=4;j++)box(u+j*.133,12.68,third+.13,.032,1.97,.045,trim)
  for(const y of [11.71,12.84,13.13,13.65])box(u,y,third+.13,1.12,.036,.044,trim)
  for(const side of [-1,1])for(let n=0;n<=16;n++){
   const t=Math.PI*n/16
   box(u+side*.26+.21*Math.cos(t),13.25+.31*Math.sin(t),third+.15,.05,.072,.041,trim)
  }
 }
 // East recess under the fifth-floor railing, two separate window pairs.
 box((r+right)/2,12.95,upper-.15,right-r,3.7,.3,stone)
 for(const u of [r, right-.17])box(u,12.95,(upper+front)/2,.33,3.7,upper-front,stone)
 for(const u of [r+1.12,right-1.18]){
  box(u,12.65,upper+.035,1.65,1.65,.09,glass)
  for(const dx of [-.82,0,.82])box(u+dx,12.65,upper+.1,.055,1.7,.067,trim)
  for(const y of [11.82,13.48])box(u,y,upper+.1,1.68,.053,.068,trim)
 }
 for(const [a,b] of [[start+.94,l],[r,right]]){
  const n=Math.round((b-a)/.47)
  for(let j=0;j<n;j++)box(a+(j+.5)*(b-a)/n,14.46,upper+.83,.145,.23,1.76,light)
  box((a+b)/2,14.71,upper+.72,b-a,.18,1.64,light)
 }
 const ac=(r+right)/2
 box(ac,12.58,upper+.33,1.03,.11,.85,stone)
 box(ac,13,upper+.37,.91,.74,.63,trim)
 for(let j=0;j<8;j++)box(ac-.07,12.75+j*.071,upper+.7,.61,.032,.038,0x737874)
}
