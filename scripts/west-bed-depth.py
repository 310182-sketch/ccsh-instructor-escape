"""Rectify the west footpath using its two straight ground edges.
Manual coordinates in 640 x 360 frames of 20261218_170957.
The 121 s frame sees only part of the bed. No roll, flat paving;
exclude the turn. Image focal lengths are hypotheses for the phone.
"""
from math import atan,cos,sin,dist
from itertools import product

def x_at_y(line,y):
    (a,b),(c,d)=line
    return a+(y-b)*(c-a)/(d-b)

def estimate(left,right,f,height,horizon_error):
    # Vanishing point of the conduit base and bed foot.
    gap=lambda y:x_at_y(right,y)-x_at_y(left,y)
    horizon=gap(0)/(gap(0)-gap(1))+horizon_error
    pitch=atan((180-horizon)/f)
    def ground(x,y):
        t=height/((y-180)*cos(pitch)+f*sin(pitch))
        return (t*(x-320),t*(f*cos(pitch)-(y-180)*sin(pitch)))
    near,far=[ground(*p) for p in right]
    a,b=[ground(*p) for p in left]
    width=abs((b[0]-a[0])*(near[1]-a[1])-(b[1]-a[1])*(near[0]-a[0]))/dist(a,b)
    return horizon,width,dist(near,far)

for t,left,right in [
    (119,((105,356),(159,151)),((437,323),(255,166))),
    (121,((94,358),(167,151)),((469,358),(285,160))),
]:
    values=[estimate(left,right,*p) for p in product([310,380,450],[1.45,1.6,1.75],[-8,0,8])]
    h,w,d=estimate(left,right,380,1.6,0)
    print(f'{t}s horizon {h:.1f}px, width {w:.2f}m, visible length {d:.2f}m')
    lengths=[l for _,width,l in values if 1.75<=width<=2.45]
    print(f'{len(lengths)}/27 width-compatible trials, span {min(lengths):.2f}–{max(lengths):.2f}m')
