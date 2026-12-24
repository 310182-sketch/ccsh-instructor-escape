"""100416 continuous corner review. Three full frames per row, no crop."""
from pathlib import Path
from PIL import Image,ImageDraw
import subprocess
root=Path('references')
src=next((root/'buildings').glob('2026121*/*100416.mp4'))
d=root/'west350'
times=[17,17.85,18.2,18.72,19.1,19.5,20]
out=Image.new('RGB',(1920,387*len(times)),'#102d29')
for n,t in enumerate(times):
 key='c'+str(t).replace('.','')
 ref=d/(key+'.png')
 subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(src),'-vf','scale=640:-2','-frames:v','1','-y',str(ref)],check=True)
 for j,(name,path) in enumerate([(f'100416 {t}s',ref),('349',d/'before'/(key+'.jpg')),('350',d/(key+'.jpg'))]):
  with Image.open(path) as im:
   assert im.size==(640,360)
   out.paste(im,(640*j,387*n))
  ImageDraw.Draw(out).text((j*640+8,387*n+363),name,font_size=16)
out.save(d/'review.jpg',quality=94)
brief=Image.new('RGB',(1920,1161))
for n,i in enumerate([1,3,5]):
 brief.paste(out.crop((0,387*i,1920,387*(i+1))),(0,387*n))
brief.save(d/'focus.jpg',quality=94)
out.thumbnail((900,1400))
out.save('/tmp/look350.jpg',quality=94)

# Reverse shot and street view. Keep the full 4:3 still centred.
from PIL import ImageOps
f=d/'fence'
views=[(root/'west349/p88.png',root/'west349/p88.jpg',d/'p88.jpg','162848 88s'),
 (f/'turn21.png',f/'before/turn21.jpg',f/'turn21.jpg','100416 21s'),
 (root/'roads/20261217/20261217_140232.jpg',f/'before/street232.jpg',f/'street232.jpg','140232')]
if all(p.exists() for row in views for p in row[:3]):
 for n,row in enumerate(views):
  for j,path in enumerate(row[:3]):
   with Image.open(path) as raw:
    im=ImageOps.exif_transpose(raw)
    im.thumbnail((640,360))
    brief.paste('#102d29',(640*j,387*n,640*(j+1),387*(n+1)))
    brief.paste(im,(640*j+(640-im.width)//2,387*n+(360-im.height)//2))
    ImageDraw.Draw(brief).text((j*640+8,387*n+363),[row[3],'349','350'][j],font_size=16)
 brief.save(d/'return.jpg',quality=94)
