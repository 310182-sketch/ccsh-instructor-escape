"""Compare the west curb from the approach to the planting bed."""
from pathlib import Path
from PIL import Image, ImageDraw
import subprocess
root=Path('references')
d=root/'west332'
poses=[('170957',t,k) for t,k in zip([105,106.5,108,109.5,111,113,115],'outer turn edge along pier path bed'.split())]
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
out.save(d/'review.jpg',quality=94)
out.resize((960,1260)).save('/tmp/c332.jpg')

# Show the bed in both directions. Keep the unscaled 640px frames used
# by west-bed-depth.py so the image coordinates can be checked directly.
sheet=Image.new('RGB',(1920,1170),'#142623')
for row,(clip_id,times) in enumerate([('170957',[117,119,121]),('162848',[81,85,87]),('100416',[21,23,25])]):
 clip=next((root/'buildings').glob('*/*'+clip_id+'*.mp4'))
 for col,t in enumerate(times):
  path=d/f'{clip_id}-{t}.png'
  if not path.exists():
   subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(clip),'-frames:v','1','-vf','scale=640:360','-y',str(path)],check=True)
  x,y=640*col,390*row
  sheet.paste(Image.open(path),(x,y))
  ImageDraw.Draw(sheet).text((x+8,y+364),f'{clip_id}  {t//60:02}:{t%60:02}',font_size=17)
sheet.save(d/'bed.jpg',quality=95)
