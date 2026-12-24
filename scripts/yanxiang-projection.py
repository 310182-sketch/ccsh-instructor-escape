"""Compare equal-scale oblique views. Roof pixels are not survey coordinates."""
from pathlib import Path
from PIL import Image, ImageDraw
from statistics import median
root=Path('references')
dest=root/'west306'
paths=[root/'maps/satellite.jpg',root/'west305/oblique.jpg',dest/'oblique.jpg']
out=Image.new('RGB',(900,610),'#182828')
draw=ImageDraw.Draw(out)
for i,path in enumerate(paths):
 im=Image.open(path).convert('RGB')
 assert im.size==(850,700)
 # Sample the centre of the array, excluding trees, white fascia and roof edges.
 light=im.convert('L')
 dark=[y for y in range(145,296) if median(light.getpixel((x,y)) for x in range(242,274))<84]
 # Reject isolated trim and narrow inter-row gaps.
 rows=[y for y in dark if sum(y+j in dark for j in range(-4,5))>=5]
 runs=[]
 for y in rows:
  if not runs or y-runs[-1][-1]>4:runs.append([])
  runs[-1].append(y)
 band=max(runs,key=len)
 print(path,band[0],band[-1])
 out.paste(im.crop((200,105,350,390)).resize((300,570)),(300*i,0))
 draw.text((300*i+9,579),['Satellite','305','306'][i]+f'    y = {band[0]} ... {band[-1]}',font_size=16)
out.save(dest/'yanxiang.png')
