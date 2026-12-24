"""Recheck oblique roof bands and fixed-view ground approaches."""
from pathlib import Path
from statistics import median
from PIL import Image,ImageDraw
import subprocess
root=Path('references')
out=root/'west325'
sheet=Image.new('RGB',(900,610),'#182828')
for i,f in enumerate(['maps/satellite','west324/oblique','west325/oblique']):
 im=Image.open(root/(f+'.jpg'))
 assert im.size==(850,700)
 sheet.paste(im.crop((200,105,350,390)).resize((300,570)),(300*i,0))
 # Stop at the first transition to green or light roof, not the later shadow.
 def roof(y):
  r,g,b=[median(im.getpixel((x,y))[k] for x in range(242,274)) for k in range(3)]
  return g>100 or g-b>=8
 edge=next(y for y in range(270,294) if roof(y) and roof(y+1))
 ImageDraw.Draw(sheet).text((300*i+10,579),f'{f}   y={edge}',font_size=16)
 print(f,edge)
sheet.save(out/'bands.png')
pairs=Image.new('RGB',(1280,7*360))
j=0
for name,times in [('170957',[50,59]),('162848',[71,72]),('100416',[38,40,42])]:
 clip=next((root/'buildings').glob('*/*'+name+'*.mp4'))
 for t in times:
  key=f'{name}-{t}'
  raw=out/(key+'.png')
  subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(clip),'-frames:v','1','-vf','scale=640:360','-y',str(raw)],check=True)
  pairs.paste(Image.open(raw),(0,j*360))
  pairs.paste(Image.open(out/(key+'.jpg')),(640,j*360))
  j+=1
pairs.save(out/'ground.jpg',quality=94)
