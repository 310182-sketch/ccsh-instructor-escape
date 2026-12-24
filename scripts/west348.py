"""Uncropped fixed-model-camera replay at the joint fit stations."""
from PIL import Image, ImageDraw
from pathlib import Path
import subprocess, sys
root=Path('references')
version=int(sys.argv[1]) if len(sys.argv)>1 else 348
d=root/f'west{version}'
before=d/'before' if version==348 else root/f'west{version-1}'
rows=[('162848',k,t) for k,t in zip(['p86','p87','p88','p885','p89'],[86,87,88,88.5,89])]
rows += [('100416',k,t) for k,t in zip(['v1445','v1525','v157','v1625','v165'],[14.45,15.25,15.7,16.25,16.5])]
sheet=Image.new('RGB',(1920,390*len(rows)),'#16242a')
for i,(film,key,t) in enumerate(rows):
 source=next((root/'buildings').glob('2026121*/*'+film+'.mp4'))
 ref=d/f'{key}.png'
 subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(source),'-frames:v','1','-vf','scale=640:-2','-y',str(ref)],check=True)
 for j,(src,title) in enumerate([(ref,f'{film}  {t}s'),(before/f'{key}.jpg',str(version-1)),(d/f'{key}.jpg',str(version))]):
  with Image.open(src) as im:
   assert im.size==(640,360)
   sheet.paste(im,(640*j,390*i))
  ImageDraw.Draw(sheet).text((640*j+8,390*i+363),title,font_size=16)
sheet.save(d/'review.jpg',quality=94)
focus=Image.new('RGB',(1920,390*4))
for j,k in enumerate([1,2,7,8]):
 focus.paste(sheet.crop((0,k*390,1920,(k+1)*390)),(0,j*390))
focus.save(d/'focus.jpg',quality=94)
sheet.thumbnail((870,2000))
sheet.save(f'/tmp/p{version}.jpg',quality=92)

if version==348: sys.exit(0)
# Compare horizontal offsets in door widths. This changes no image pixels.
import json
from statistics import median
# Lower corners of door, near plinth corner and pole foot, from west347-turn.
marks=[(372,416,335,420),(390,442,358,481),(378,437,359,520),
       (346,408,342,557),(279,345,295,566),(204,266,204,None),
       (275,346,261,None),(310,390,281,48),(365,452,304,None),(386,480,306,None)]
errors=[[],[]]
for i,(_,key,_) in enumerate(rows):
 a,b,edge,pole=marks[i]
 left,right,path,lane,mast=[p[0] for p in json.loads((d/f'{key}.json').read_text())]
 for j,(real,model) in enumerate([(edge,path if i<5 else lane),(pole,mast)]):
  if real is None: continue
  diff=(model-left)/(right-left)-(real-a)/(b-a)
  errors[j].append(abs(diff))
  print(key,['edge','pole'][j],round(diff,3))
print('median absolute deviation from observations',*[round(median(v),3) for v in errors])
