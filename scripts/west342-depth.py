"""100416, 480-pixel frames. Manual edge picks, no rescaling of the model camera.
The pier and the web differ in depth. Treat their span as a proxy, not a baseline.
"""
from itertools import product
from statistics import median

# second, shutter opening, pier inner arris / break of second slot, drain jambs
samples = [
    (10.35, (174, 221), (160, 246), (108, 335)),
    (11.75, (175, 230), (154, 270), None),
    (13.50, (180, 249), (134, 327), None),
    (14.45, (206, 286), (118, 444), None),
]
def span(pair):
    return pair[1] - pair[0]

def estimates(shutter, gap, drain):
    for t, door, edges, sill in samples:
        d = shutter / span(door)
        yield t, d - gap / span(edges), d - drain / span(sill) if sill else None

if __name__ == '__main__':
    rows = list(estimates(2.03, 2.70, 2.36))
    for t, delta, full in rows:
        print(f'{t:.2f}: post {delta:.5f} m/px', f'drain {full:.5f} m/px' if full else '')
    print('Median post proxy / single drain estimate', median(r[1] for r in rows)/rows[0][2])
    for f in (240,300,360):
        print('f',f,'post',round(median(r[1] for r in rows)*f,2),'drain',round(rows[0][2]*f,2))
    # Stress only assumed widths, not pose, radial distortion, edge noise or crop.
    ratios=[]
    for widths in product((1.93,2.13),(2.55,2.85),(2.26,2.46)):
        values=list(estimates(*widths))
        ratios.append(median(r[1] for r in values)/values[0][2])
    print('Width sensitivity',min(ratios),max(ratios))
