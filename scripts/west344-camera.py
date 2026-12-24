"""Estimate effective focal length from perpendicular building edges.
uv run --with opencv-python-headless --with scipy python scripts/west344-camera.py
Focal pixels refer to 640-wide frames. No rendering parameters are changed.
"""
from pathlib import Path
import numpy as np
import cv2
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

def fit(frame):
    gray=cv2.cvtColor(cv2.resize(frame,(960,540)),cv2.COLOR_BGR2GRAY)
    lines=cv2.createLineSegmentDetector().detect(gray)[0]
    if lines is None: return
    seg=lines.reshape(-1,2,2)/1.5-[320,180]
    diff=seg[:,1]-seg[:,0]
    length=np.linalg.norm(diff,axis=1)
    idx=np.argsort(-length)[:120]
    idx=idx[length[idx]>23]
    if len(idx)<16:return
    mid=seg[idx].mean(axis=1)
    angle=np.arctan2(diff[idx,1],diff[idx,0])
    # x right, y down. Orthogonal vanishing points given by columns of R.
    def residual(p):
        roll,tilt,yaw,f=p
        rot=Rotation.from_euler('ZXY',[roll,tilt,yaw]).as_matrix()
        v=rot[:2].T*f-mid[:,None,:]*rot[2,:,None]
        return np.sin(np.arctan2(v[:,:,1],v[:,:,0])-angle[:,None])
    def func(p):
        errors=residual(p)
        return errors[np.arange(len(idx)),np.argmin(abs(errors),axis=1)] * np.sqrt(length[idx]/50)
    best=None
    for yaw in [-.62,-.30,.32,.70]:
        p=np.array([0.,.1,yaw,440.])
        for scale in [.045,.012]:
            p=least_squares(func,p,bounds=([-.2,-.8,-1.5,220],[.2,.8,1.5,720]),loss='cauchy',f_scale=scale,max_nfev=30).x
        err=np.abs(residual(p))
        good=err.min(axis=1)<.014
        group=err.argmin(axis=1)
        counts=np.bincount(group[good],minlength=3)
        if counts.min()<4 or abs(np.sin(2*p[2]))<.50: continue
        # Independent parallel segments need angular spread, not duplicate slats.
        if any(np.std(mid[good&(group==k),1])<36 for k in [0,2]): continue
        score=good.mean()
        if score>.5 and (best is None or score>best[0]):best=(score,p,counts)
    return best

for name,start,end in [('100416',0,65),('170957',105,155),('162848',65,115)]:
    cap=cv2.VideoCapture(str(next(Path('references/buildings').glob('*/*_'+name+'.mp4'))))
    cap.set(cv2.CAP_PROP_POS_MSEC,start*1000)
    fps=cap.get(cv2.CAP_PROP_FPS)
    results=[]
    for t in np.arange(start,end,.5):
        if t>start:
            for _ in range(round(fps/2)-1):cap.grab()
        ok,img=cap.read()
        if not ok: break
        best=fit(img)
        if best:
            s,p,n=best
            print(name,t,round(p[3],1),round(s,2),n,flush=True)
            results.append(p[3])
    if results:print('quartiles',name,len(results),np.percentile(results,[25,50,75]),flush=True)
    cap.release()
