"""Approximate grade from vertical ratios. Source frames 640x360, no crops.
Rows are (clip, time, screen x, top, terrace seam, path). Different
views of one end constrain the same elevation. Perspective is approximate.
"""
import numpy as np
from scipy.optimize import least_squares
marks=[
 ('100416',25.5,215,111,171,264),('100416',26.5,192,122,201,324),
 ('170957',113.5,230,141,201,271),('170957',114.5,268,143,215,294),
 ('162848',76,188,163,214,271)]
ratios=np.array([(j-t)/(f-j) for _,_,_,t,j,f in marks])
ends=np.array([-56.41]*2+[-53.35]*3)
def residual(p):
 crest,height=p
 return height/(.418-.07+1.85*(crest-ends)/(crest+66.73))-ratios
def report(name,p):
 print(name,np.round(p,3),'RMS',round(np.mean(residual(p)**2)**.5,3))
report('350',[-53.35,.642])
report('free',least_squares(residual,[-49,.7]).x)
report('351',[-49,.712])
# Other frames, not in the fit. The same clips are not independent surveys.
# Near and far measurements on 162848 show the uncertainty from obliquity.
for clip,t,x,top,seam,foot,end in [
 ('100416',26,210,115,184,289,0),
 ('170957',114,245,140,209,279,2),
 ('162848',78.5,403,108,159,222,0),
 ('162848',78.5,478,122,209,293,2)]:
 observed=(seam-top)/(foot-seam)
 def expected(p):return (residual(p)+ratios)[end]
 print(clip,t,x,'observed, 350, 351',np.round([observed,expected([-53.35,.642]),expected([-49,.712])],3))
