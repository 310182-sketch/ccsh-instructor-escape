"""162848 mirror turn. Independent full-frame 640px observations.
Origin on personnel door. Left (+Z), up (+Y), distance east (+X).
"""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
na=(-1,-1)
# lower left, lower right, upper left, upper right, sign centre, corner
# top & foot, mirror pole foot, last slot at wall, same point at sill
obs=np.array([
 [(372,223),(416,219),(372,112),(416,111),(402,149),(335,237),(335,268),(420,244),(265,130),(266,204)],
 [(390,213),(442,210),(394,82),(447,84),(427,126),(358,234),(359,268),(481,246),(268,103),(270,189)],
 [(378,175),(437,168),(383,18),(446,21),(421,69),(359,211),(360,255),(520,230),(230,45),(237,150)],
 [(346,159),(408,155),na,na,(389,46),(342,207),(344,260),(557,222),(175,15),(185,142)],
 [(279,161),(345,148),na,na,(321,35),(295,232),(296,303),(566,240),na,(86,149)]
],float)
def fit(f=532,fixed=False):
 def delta(p,report=False):
  width,px,pz,height,mx,mz,foot,slot=p[:8]
  pts=np.array([[0,.07,width/2],[0,.07,-width/2],[0,2.27,width/2],[0,2.27,-width/2],
   [0,1.51,-.06],[px,height,pz],[px,.07,pz],[mx,foot,mz],[0,2.12,slot],[0,.42,slot]])
  cams=p[8:].reshape(-1,6)
  R=Rotation.from_euler('YXZ',cams[:,3:]).as_matrix()
  xyz=(pts[None]-cams[:,None,:3])@np.array([[0,0,-1],[0,-1,0],[-1,0,0]])@R
  uv=f*xyz[:,:,:2]/np.maximum(xyz[:,:,2:],.1)+[320,180]
  res=(uv-obs)[obs[:,:,0]>0]
  if report:
   print(f,'fixed' if fixed else 'estimated',np.round(p[:8],2),'median px',round(np.median(abs(res)),2))
   print(np.round(cams,2))
  return np.r_[res.ravel()/2,(p[:8]-initial)/(.00001 if fixed else [ .18,.6,.55,.1,.65,.55,.12,.65]),(cams[:,1]-1.76)/.23,(cams[:,2]-3.29)/.35,cams[:,5]/.06]
 initial=np.array([1.06,2.14,2.44,.36,3.15,1.55,.52,2.84])
 start=np.r_[initial,np.array([[x,1.8,3.29,.32,.3,0] for x in [10,8.7,7.2,6.4,5.8]]).ravel()]
 sol=least_squares(delta,start,loss='soft_l1',max_nfev=180)
 delta(sol.x,True)
if __name__=='__main__':
 fit(fixed=True)
 for f in [515,532,550]:fit(f)
