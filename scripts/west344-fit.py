"""Joint pinhole fit, manual 640px observations in 100416. Distances in
metres conditional on 2.03m shutter. X right, Y down, Z from gate into B1.
No renderer changes. A dash pair marks an occluded point.
"""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
# gate bottom and top, threshold bottom and top, near post toe,
# upper corners of two successive slots, base of first slot, pad corner
na=(-1,-1)
frames=[
 (8,(269,101),(320,101),(269,29),(320,29),(226,199),(376,197),(221,26),(371,26),(244,125),(336,79),(342,78),(336,92),na),
 (9,(256,105),(311,105),(255,27),(312,27),(204,229),(388,228),(201,16),(383,16),(226,132),(332,82),(338,81),(332,98),na),
 (9.75,(242,113),(301,114),(241,28),(302,30),(182,269),(408,267),(179,6),(401,12),(210,143),(326,90),(334,88),(326,104),na),
 (10.35,(233,106),(294,106),(231,15),(296,18),(154,301),(436,296),na,na,(197,140),(321,80),(331,78),(321,97),na),
 (11.25,(232,85),(298,85),na,na,na,na,na,na,(188,126),(339,56),(348,52),(339,75),na),
 (12.8,(240,119),(319,120),(239,0),(323,0),na,na,na,na,(163,186),(383,82),(398,80),(383,114),na),
 (13.5,(242,144),(330,144),(241,8),(336,10),na,na,na,na,(130,247),(414,106),(436,106),(414,145),na),
 (14,(250,144),(346,143),na,na,na,na,na,na,(101,290),(455,106),(488,108),(454,152),(190,171)),
 (14.45,(275,143),(379,143),na,na,na,na,na,na,(69,357),(534,114),(591,120),(531,168),(204,176)),
 (15.25,(357,152),(486,155),na,na,na,na,na,na,na,na,na,na,(262,210))]
obs=np.array([r[1:] for r in frames],float)
valid=obs[:,:,0]>=0
def sightline():
    # Actual fixed-height model walk at x=-46.50, drain at -55.05.
    # The line to the shutter crown should pass below the lintel.
    eye,drop,clear,gate=1.65,3.10,2.49,3.04
    dist=69.30-46.50
    height=eye+(drop+gate-eye)*(55.05-46.50)/dist
    print('model at 8s: line above B1 floor',round(height,2),
          'lintel clearance',clear,'occlusion',round(height-clear,2))
    # Simplified upper limit from the 00:08 opening. Avoid focal-length
    # dependence by dividing the two projected widths by their real widths.
    ratio=(51/2.03)/(150/2.36)
    for camera in (1.4,1.53,1.65):
        print('approx maximum drop at 8s for',camera,'m eye',
              round(camera+(2.66-camera)/ratio-3.04,2))

def fit(f=540,drainWidth=2.36,fixed=None):
    start=[12.8,3,2.6,6.6,6.4,1.35,-.3,.92,.38,.37,1.1,2.6]
    dist=f*2.03/(obs[:,1,0]-obs[:,0,0])
    def residual(params,report=False):
        d,h,b,post,web,half,offset,top,slot,divider,base,pad=params[:12]
        cam=params[12:].reshape(-1,6)
        left,right=offset-half,offset+half
        points=np.array([[-1.015,0,0],[1.015,0,0],[-1.015,-3.04,0],[1.015,-3.04,0],
            [offset-drainWidth/2,h,d],[offset+drainWidth/2,h,d],[offset-drainWidth/2,h-b,d],[offset+drainWidth/2,h-b,d],
            [left,base,post],[right,top-slot,web],[right,top-slot,web+divider],[right,top,web],[left,0,pad]])
        R=Rotation.from_euler('xyz',cam[:,3:]).as_matrix()
        p=points[None]-cam[:,None,:3]
        p[:,:,2]*=-1
        p=p@R.transpose(0,2,1)
        pix=f*p[:,:,:2]/np.maximum(.35,p[:,:,2:])+[320,180]
        delta=pix-obs
        if report:
            print('f',f,'drain width',drainWidth,'fit',np.round(params[:12],2),'median px',np.round(np.median(abs(delta[valid])),2))
            height=np.interp(cam[:,2],[0,pad,post,d],[0,0,base,h])-cam[:,1]
            print('camera heights',np.round(height,2),'stations',np.round(cam[:,2],2))
        # Approximate human camera height and roll. No constant speed assumption.
        ground=np.interp(cam[:,2],[0,pad,post,d],[0,0,base,h])
        priors=[(half-1.35)/.14,(offset+.3)/.18,(divider-.37)/.12,(slot-.34)/.09,(b-2.6)/.25,(pad-2.6)/.48]
        if fixed:priors.append((h-fixed)/.001)
        return np.r_[delta[valid].ravel()/2.2,priors,(cam[:,1]-ground+1.53)/.20,(cam[:,0]-.2)/.48,cam[:,5]/.035,cam[:,4]/.15]
    cams=np.column_stack((np.full(len(dist),.2),np.minimum(3,(dist-2.6)*.27)-1.53,dist,np.zeros((len(dist),3))))
    result=least_squares(residual,np.r_[start,cams.ravel()],loss='soft_l1',max_nfev=120)
    residual(result.x,True)
    print("cost",round(result.cost,1),"tilt",np.round(result.x[12:].reshape(-1,6)[:,3]*57,1))
if __name__=='__main__':
    sightline()
    for f,w in [(520,2.36),(532,2.36),(550,2.36),(532,2.2),(532,2.5)]:fit(f,w)
    for fixed in (2,2.6,3.1):fit(532,2.36,fixed)
