import * as T from 'three'

// 162848 00:46–01:02. The drain and the brick walk share the top
// landing. Only the tie-in east of the last column is interpolated.
export const walkEnd=-30.7,levelEnd=-34.85,brickFace=0xd99a79,coverFace=0xc3c3b9
export function pavingHeight(x){
 if(x<=-49)return .416
 if(x< -43.64)return .076
 return .076+.314*Math.max(0,Math.min(1,(walkEnd-x)/(walkEnd-levelEnd)))
}

export function bicyclePaving(b){
 // A level platform and one continuous sloped return instead of stepped
 // strips. X shear preserves the thickness of the slab at both ends.
 function strip(a,c,n,s,color,t=.138,lift=0){
  const l=pavingHeight(a),r=pavingHeight(c)
  const [m]=b((a+c)/2,(r+l-t)/2+lift,(n+s)/2,c-a,t,s-n,color)
  m.elements[1]=r-l
 }
 for(const [a,c] of [[-43.64,levelEnd],[levelEnd,walkEnd]]){
  strip(a,c,44.76,46.63,0x9c9990)
  strip(a,c,46.63,52.48,brickFace)
  strip(Math.max(a,-38.27),c,52.48,54.38,0x9c9990,.118)
  strip(Math.max(a,-38.27),c,52.49,52.775,coverFace,.018,.006)
 }
 // Expansion joints in the grey strip.
 for(let x=-43.5;x<walkEnd;x+=1.12){
  b(x,pavingHeight(x)+.001,45.695,.009,.003,1.87,0x57524d)
 }
}

// Use world coordinates so the joints survive both the ramp break and
// the garage cuts. Fade the small perforations below a screen pixel.
export function walkFinish(cover){
 const mat=new T.MeshStandardMaterial({roughness:cover?.5:.94,metalness:cover?.28:0})
 mat.customProgramCacheKey=()=>cover?'westDrain':'westBrick'
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 walkPos;\n'+s.vertexShader.replace('#include <worldpos_vertex>',`
   #include <worldpos_vertex>
   walkPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`)
  s.fragmentShader='varying vec3 walkPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=walkPos.xz;
   float grain=fract(sin(dot(floor(p*320.),vec2(12.9898,78.233)))*43758.545);
   ${cover?`
    vec2 q=p/.022;
    q.x+=mod(floor(q.y),2.)*.5;
    float aa=clamp(fwidth(q.x)+fwidth(q.y),.025,1.);
    float holes=1.-smoothstep(.18-aa*.3,.21+aa*.3,length(fract(q)-.5));
    float joint=abs(fract((p.x+38.27)/.51+.5)-.5);
    diffuseColor.rgb*=mix(.22,1.,smoothstep(.002,.012,joint))*(1.-mix(holes,.14,aa)*.83)*(.88+.23*grain);
   `:`
    vec2 q=(p-vec2(-43.64,46.63))/vec2(.215,.121875);
    vec2 fw=clamp(fwidth(q),vec2(.015),vec2(.5));
    q.x+=mod(floor(q.y),2.)*.5;
    vec2 d=.5-abs(fract(q)-.5);
    vec2 sides=smoothstep(vec2(.015,.03)-fw*.45,vec2(.027,.048)+fw*.45,d);
    float tone=fract(sin(dot(floor(q),vec2(61.7,17.9)))*2631.);
    float edge=smoothstep(0.,.64,min(52.48-p.y,p.y-46.63));
    vec3 brick=diffuseColor.rgb*(.68+tone*.42+grain*.13);
    diffuseColor.rgb=mix(vec3(.12,.098,.068),brick,sides.x*sides.y)*(.74+.26*edge);
   `}
  `)
 }
 return mat
}
