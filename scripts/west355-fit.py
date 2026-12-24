"""Fit B1 guard stations to hand-labelled 720 px views. Diagnostic only."""
import numpy as np
from scipy.optimize import least_squares
# Outbound: door corners clockwise from upper left, then balusters from drain.
# Inbound: drain corners at floor, then balusters from the hydrant pier.
# Each post gives the top and foot midpoint of the pair, or the single end.
views=[
 ('100416 5',[(275,76),(386,77),(386,207),(274,205)],[(448,144,446,209),(461,147,459,218)]),
 ('100416 6.5',[(275,96),(409,100),(408,252),(274,250)],[(485,180,483,256),(506,183,504,276),(536,190,532,299)]),
 ('100416 7.5',[(250,52),(408,54),(408,235),(248,235)],[(501,146,499,239),(532,152,528,262),(575,161,570,293),(649,177,638,344)]),
 ('100416 8.25',[(244,20),(432,20),(432,230),(245,230)],[(546,126,546,234),(591,134,585,265),(661,146,650,304)]),
 ('170957 143.9',[(149,323),(561,336)],[(201,12,205,96),(179,18,185,117),(145,26,154,142)]),
 ('170957 144.25',[(142,374),(592,382)],[(211,20,215,109),(187,28,194,131),(150,37,159,156),(94,50,110,195)]),
 ('162848 102.5',[],[(462,6,461,116),(427,17,430,148),(372,32,379,187),(284,55,303,242),(131,93,172,337)]),
 ('162848 103',[],[(572,25,563,148),(527,36,523,181),(458,52,458,226),(348,79,357,297),(136,130,175,404)])]

def fit(n,focal):
    def residual(p):
        span,offset,height,crown=p[:4]
        errors=[(height-1.15)/.14,(crown-2.66)/.14]
        for i,(_,door,rail) in enumerate(views):
            inbound=i>=4
            x,y,z,yaw,pitch,roll,f=p[4+i*7:11+i*7]
            eye=1.60+max(0,-z)*.1187
            errors.extend([(y-eye)/.09,(f-focal)/55,roll/.04])
            points=[(-1.18,crown,0),(1.18,crown,0),(1.18,0,0),(-1.18,0,0)][:len(door)]
            if inbound and door: points=[(1.18,0,0),(-1.18,0,0)]
            pixels=list(door)
            for j,post in enumerate(rail):
                d=.18+span*((n-j) if inbound else j)
                points.extend([(offset,height,d),(offset,0,d)])
                pixels.extend([post[:2],post[2:]])
            a,b,c=(np.array(points)-[x,y,z]).T
            sign=-1 if inbound else 1
            u=sign*(a*np.cos(yaw)+c*np.sin(yaw))
            w=sign*(a*np.sin(yaw)-c*np.cos(yaw))
            v=-b*np.cos(pitch)+w*np.sin(pitch)
            k=f/(b*np.sin(pitch)+w*np.cos(pitch))
            pred=np.array([360+k*(u*np.cos(roll)-v*np.sin(roll)),
                           202.5+k*(v*np.cos(roll)+u*np.sin(roll))]).T
            errors.extend(((pred-pixels)/4).flatten())
        return errors
    seed=[1.26,2.43,1.2,2.68]
    for i,z in enumerate([12,10.5,9,7.5,-3.1,-2.9,.7,1.2]):
        seed.extend([0,1.6,z,0 if i<6 else -.8,-.2,0,focal])
    sol=least_squares(residual,seed,max_nfev=130)
    s,o,h,c=sol.x[:4]
    print(n,focal,'cost',round(sol.cost,2),'pitch,offset,rail,door,pier',np.round([s,o,h,c,n*s+.37],3))
    if n==5 and focal==600: print(np.round(sol.x[4:].reshape(-1,7),3))

if __name__=='__main__':
    for n in (4,5,6,7):
        for f in (520,600,680):fit(n,f)
