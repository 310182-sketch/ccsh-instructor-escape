// Batch 204. Reproduce the fixed-camera reprojection errors for hand-picked
// image features, without requiring the private recordings. World coordinates
// are the batch's court survey in metres relative to the playing surface.
import {PerspectiveCamera,Vector3} from 'three'
const points={
 west:[-8.048,0,7.2],east:[7.352,0,7.2],
 netL:[-13.048,0,7.2],netR:[-3.048,0,7.2],
 postL:[-8.048,0,-6.73],postR:[7.352,0,-6.73],
 boardL:[-8.048,3.47,-4.67],boardR:[7.352,3.47,-4.67],
 near:[-8.048,3.47,19.07],green:[-18.74,0,-7.43],line:[-15.509,0,-5.85],
 pairN:[23.902,3.47,4.885],pairS:[23.902,3.47,9.515]
}
const frames={
 570:{west:[219,220],east:[465,179],netL:[104,239],netR:[317,203],
  postL:[164,157],postR:[350,136],boardL:[166,119],boardR:[362,102],
  near:[334,252],green:[11,171],line:[54,174]},
 572:{west:[432,201],netL:[325,204],netR:[539,195],
  postL:[384,134],postR:[588,124],boardL:[389,98],boardR:[609,88],
  near:[558,250],green:[254,137],line:[288,142]},
 370:{west:[146,163],east:[258,200],netL:[117,154],netR:[180,173],
  postL:[265,132],postR:[375,156],boardL:[248,109],boardR:[362,128],
  pairN:[502,198],pairS:[446,234]}
}
// Independent least-squares fit of yaw, pitch, focal length and roll for
// each fixed station. These values describe the survey, not the game FOV.
function report(frame,station,[x,y,z],[yaw,pitch,focal,roll]){
 const camera=new PerspectiveCamera(2*Math.atan(180/focal)*180/Math.PI,640/360,.06,600)
 camera.position.set(x,y,z)
 camera.rotation.set(pitch,yaw,-roll,'YXZ')
 camera.updateMatrixWorld()
 const residuals=Object.entries(frames[frame]).map(([key,[u,v]])=>{
  const q=new Vector3(...points[key]).project(camera)
  return Math.hypot(320*(1+q.x)-u,180*(1-q.y)-v)
 })
 const rms=Math.sqrt(residuals.reduce((a,b)=>a+b*b,0)/residuals.length)
 console.log(frame,station,residuals.length,'points RMS',rms.toFixed(2),'px')
}
const old=[-22.52,10.105,31.6],bay=[-13.36,10.105,28.64]
report(570,'aisle',old,[-.677,-.257,528.927,-.13])
report(570,'bay',bay,[-.471,-.349,468.919,.002])
report(572,'aisle',old,[-.266,-.357,504.32,-.151])
report(572,'bay',bay,[.012,-.373,462.246,.079])
report(370,'fourth',[33.24,13.805,32.55],[.681,-.324,509.036,-.024])
// Batch 205. Position tied to the continuous wall and paired sinks in 163307.
const aligned=[-13.36,10.105,31.6]
report(570,'aligned',aligned,[-.422,-.316,526.249,.023])
report(572,'aligned',aligned,[.006,-.333,528.009,.072])
