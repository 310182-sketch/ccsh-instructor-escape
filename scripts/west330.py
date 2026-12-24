from pathlib import Path
from PIL import Image
from statistics import median
import subprocess
root=Path('references')
d=root/'west330'
poses=[('170957',101,'return1010'),('170957',103,'return1030'),('170957',105,'return1050'),('100416',33.9,'gateSide'),('162848',69.18,'gateClose')]
out=Image.new('RGB',(1920,len(poses)*360))
for i,(id,t,key) in enumerate(poses):
 raw=d/f'raw{key}.png'
 if not raw.exists():
  clip=next((root/'buildings').glob('*/*'+id+'*.mp4'))
  subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(clip),'-frames:v','1','-vf','scale=640:360','-y',str(raw)],check=True)
 for j,p in enumerate([raw,d/'before'/f'{key}.jpg',d/f'{key}.jpg']):
  im=Image.open(p)
  assert im.size==(640,360)
  out.paste(im,(j*640,i*360))
 if t in (103,105):
  frame=Image.open(raw).convert('L')
  start,end,y=(110,340,100) if t==103 else (40,337,125)
  groups=[]
  for x in range(start,end):
   if median(frame.getpixel((x,u)) for u in range(y,y+6))>=58:continue
   if not groups or x>groups[-1][-1]+1:groups.append([])
   groups[-1].append(x)
  blades=[g for g in groups if len(g)>3]
  print(t,len(blades),blades[0][0],blades[-1][-1])
out.save(d/'review.jpg',quality=94)
out.resize((1088,1020)).save('/tmp/gate330.jpg')
