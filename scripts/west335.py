"""Road photographs and reverse walking clip with two fixed-pose model runs."""
from PIL import Image,ImageOps,ImageDraw
from pathlib import Path
import subprocess
root=Path('references')
d=root/'west335'
rows=[('northRoad','308'),('gateRoad','322'),('bikeOut',9),('up',12),('return14',14),('return15',15),('return16',15.8)]
out=Image.new('RGB',(1920,390*len(rows)),'#192528')
for i,(name,sample) in enumerate(rows):
 if type(sample)==str:
  frame=next((root/'roads'/'20261217').glob('*140'+sample+'.jpg'))
  label='140'+sample
 else:
  frame=d/f'{sample}.png'
  label=f'100416  00:{sample:04.1f}'
  source=next((root/'buildings'/'20261218').glob('*100416.mp4'))
  subprocess.run(['ffmpeg','-v','error','-ss',str(sample),'-i',str(source),'-frames:v','1','-vf','scale=640:360','-y',str(frame)],check=True)
 for j,(path,title) in enumerate([(frame,label),(d/'before'/(name+'.jpg'),'334'),(d/(name+'.jpg'),'335')]):
  im=ImageOps.exif_transpose(Image.open(path))
  im.thumbnail((640,360))
  x,y=j*640,i*390
  out.paste(im,(x+(640-im.width)//2,y))
  ImageDraw.Draw(out).text((x+12,y+363),title,font_size=17)
out.save(d/'review.jpg',quality=94)
out.thumbnail((960,1365))
out.save('/tmp/c335.jpg',quality=91)

# Preserve the original walk alongside estimated camera stations.
stations=d/'stations'
if stations.exists():
 out=Image.new('RGB',(1920,390*5),'#192528')
 for i,(name,t) in enumerate(rows[2:]):
  for j,(path,title) in enumerate([(d/f'{t}.png',f'100416  {t}s'),(d/f'{name}.jpg','335 original walk'),(stations/f'{name}.jpg','335 estimated station')]):
   im=Image.open(path)
   im.thumbnail((640,360))
   out.paste(im,(640*j,390*i))
   ImageDraw.Draw(out).text((640*j+12,390*i+363),title,font_size=17)
 out.save(d/'registered.jpg',quality=94)
 out.thumbnail((960,975))
 out.save('/tmp/r335.jpg',quality=91)
