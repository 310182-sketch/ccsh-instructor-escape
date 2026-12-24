"""170957 02:09.85, frame scaled to 740 px. Estimate only, no camera edits."""
# Horizontal centres of three holes on the one visible course. The open
# leaf and slot end are in front of the course; extrapolation has parallax.
x0, xm, xe = 161, 423, 645
m, n = 12, 23
# x(k) = x0 + a*k/(1+b*k)
p, q = (xm-x0)/m, (xe-x0)/n
b = (q-p)/(p*m-q*n)
a = p*(1+b*m)
def index(x):
    return (x-x0)/(a-b*(x-x0))
leaf = index(158)-index(18)
slot = index(720)-index(158)
print('visible courses: 1, sampled holes:', n+1)
print(f'projected intervals: leaf {leaf:.2f}, slot {slot:.2f}, ratio {slot/leaf:.2f}')
for width in (.95,1.1,1.2):
    print(f'Assuming a {width:.2f} m leaf, projected slot {slot/leaf*width:.2f} m')
