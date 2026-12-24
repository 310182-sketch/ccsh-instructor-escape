"""Joint turn fit. Gate corners, pad and mirror shoe at 100416 14.45, 15.25, 15.7, 16.25, 16.5 s and 162848 86, 87, 88, 88.5, 89 s. See west347-fit.py for axes."""
import runpy,numpy as np
from scipy.spatial.transform import Rotation
from scipy.optimize import least_squares
m=runpy.run_path('scripts/west347-fit.py')
obs=m['obs']
na=m['na']
rev=np.array([
 [(204,144),(266,142),na,na,(242,51),(204,132),(204,176),na,na,(275,143),(379,143)],
 [(275,148),(346,152),na,na,(321,46),(261,152),(262,210),na,(151,120),(357,152),(486,155)],
 [(310,165),(390,171),na,na,(358,54),(281,178),(281,246),(48,180),(181,133),(399,170),(548,175)],
 [(365,200),(452,207),(365,10),(457,4),(418,75),(304,239),(304,319),na,(232,160),(463,207),na],
 [(386,213),(480,220),(386,11),(486,6),(448,81),(306,263),(308,351),na,(252,174),(500,219),na]])
def fit(f=532,common=True):
 start=np.array([1.06,2.14,2.44,.36,3.15,1.55,.52,2.84,2.14,0,.43])
 def delta(p,report=False):
  width,px,pz,height,mx,mz,foot,slot,qx,qz,gate=p[:11]
  base=[[0,.07,width/2],[0,.07,-width/2],[0,2.27,width/2],[0,2.27,-width/2],[0,1.51,-.06]]
  cams=p[11:].reshape(-1,6)
  out=[]
  for frames,views,pts in [
    (obs,cams[:5],base+[[px,height,pz],[px,.07,pz],[mx,foot,mz],[0,2.12,slot],[0,.42,slot]]),
    (rev,cams[5:],base+[[qx,height,qz],[qx,0,qz],[mx,foot,mz],[0,.42,slot],[-gate,0,-.635],[-gate,0,-2.665]])]:
   R=Rotation.from_euler('YXZ',views[:,3:]).as_matrix()
   xyz=(np.array(pts)[None]-views[:,None,:3])@np.array([[0,0,-1],[0,-1,0],[-1,0,0]])@R
   uv=f*xyz[:,:,:2]/np.maximum(xyz[:,:,2:],.1)+[320,180]
   out.extend((uv-frames)[frames[:,:,0]>0].ravel()/2)
  if report:
   print(f,common,np.round(p[:11],2),'median',round(np.median(abs(np.array(out)*2)),2))
   print(np.round(cams[:5],2))
  return np.r_[out,(p[:11]-start)/[.18,.8,.55,.12,.75,.55,.12,.55,.45,.2,.25],(cams[:5,1]-1.76)/.24,(cams[:5,2]-3.29)/.35,(cams[5:,2]+1.35)/.46,cams[:,5]/.055,(px-qx)/(.01 if common else 2)]
 init=np.r_[start,np.array([[x,1.8,3.29,.32,-.2,0] for x in [10,8.7,7.2,6.4,5.8]]+[[x,1.3,-1.35,-.22,-.2,0] for x in [9,7.5,6.4,5.6,5.2]]).ravel()]
 sol=least_squares(delta,init,loss='soft_l1',max_nfev=100)
 delta(sol.x,True)
for v in [False,True]:fit(common=v)
