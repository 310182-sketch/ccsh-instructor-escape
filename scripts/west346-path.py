"""Estimate street-path grade from paired kerbs and plumb lines.
uv run --no-project --with opencv-python-headless --with scipy python scripts/west346-path.py
Coordinates refer to full 800 x 450 frames. Do not infer absolute heights.
"""
from pathlib import Path
import cv2
import numpy as np
from scipy.optimize import least_squares

def ray(p,f):
    v=np.r_[(np.array(p)-[400,225])/f,1.]
    return v/np.linalg.norm(v)

def estimate(frame,left,right,f):
    def line(pair):
        a,b=pair
        return np.cross(ray(a,f),ray(b,f))
    down=np.cross(line(left),line(right))
    down*=np.sign(down[2])/np.linalg.norm(down)
    gray=cv2.cvtColor(frame,cv2.COLOR_BGR2GRAY)
    points=cv2.createLineSegmentDetector().detect(gray)[0].reshape(-1,2,2)
    edges=[]
    for pair in points:
        dx,dy=pair[1]-pair[0]
        if abs(dy)<36 or abs(dx)>.21*abs(dy):continue
        n=line(pair)
        edges.append([n[0]/np.linalg.norm(n),n[1]/np.linalg.norm(n),n[2]/np.linalg.norm(n),pair[:,0].mean()])
    normals=np.array(edges)
    def error(p):
        return normals[:,:3]@np.r_[p[0],1,p[1]]
    p=[0.,.1]
    for scale in [.04,.012,.006]:
        p=least_squares(error,p,loss='cauchy',f_scale=scale).x
    good=normals[abs(error(p))<.01]
    vertical=np.r_[p[0],1,p[1]]
    tilt=np.arcsin(down@vertical/np.linalg.norm(vertical))
    # Pixel error on the picked edge endpoints, with the plumb estimate fixed.
    rng=np.random.default_rng(346)
    values=[]
    for _ in range(400):
        l,r=np.array([left,right])+rng.normal(0,3,(2,2,2))
        v=np.cross(line(l),line(r))
        v*=np.sign(v[2])/np.linalg.norm(v)
        values.append(100*np.tan(np.arcsin(v@vertical/np.linalg.norm(vertical))))
    return float(round(100*np.tan(tilt),1)),len(good),round(np.ptp(good[:,3])),values

for name,sign,samples in [
 ('100416',-1,[(23,[(126,449),(288,184)],[(669,449),(426,123)]),
              (25,[(162,449),(281,309)],[(597,449),(472,230)]),
              (27,[(226,449),(331,310)],[(646,449),(553,265)])]),
 ('170957',1,[(117,[(73,449),(124,310)],[(359,435),(242,316)]),
               (119,[(132,449),(197,188)],[(541,402),(320,203)]),
               (121,[(115,449),(204,205)],[(608,449),(357,201)])])]:
    cap=cv2.VideoCapture(str(next(Path('references/buildings').glob('*/*_'+name+'.mp4'))))
    for t,left,right in samples:
        cap.set(cv2.CAP_PROP_POS_MSEC,1000*t)
        _,frame=cap.read()
        frame=cv2.resize(frame,(800,450))
        grades=[]
        for focal in [650,665,688]:
            slope,count,span,values=estimate(frame,left,right,focal)
            if focal==665: bounds=np.percentile(sign*np.array(values),[5,95]).round(1)
            grades.append(sign*slope)
        print(name,t,grades,bounds,count,span)
