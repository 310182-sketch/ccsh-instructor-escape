"""Inside/outside fence walk, both builds using --fence-walk."""
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
import subprocess,sys
root=Path('references')
version=int(sys.argv[1]) if len(sys.argv)>1 else 337
d=root/f'west{version}'
if version==350: d=d/'fence'
rows=[('turn21',21),('pass23',23),('pass26',26),('pass29',29),('return78',78),('street232',232),('street236',236)]
sheet=Image.new('RGB',(1920,390*len(rows)),'#16242a')
for i,(name,t) in enumerate(rows):
 if t>200:
  label='140'+str(t)
  ref=next((root/'roads/20261217').glob('*'+label+'.jpg'))
 else:
  film='162848' if t==78 else '100416'
  label=f'{film}  {t}s'
  ref=d/f'{name}.png'
  source=next((root/'buildings').glob('2026121*/*'+film+'.mp4'))
  subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(source),'-frames:v','1','-vf','scale=640:-2','-y',str(ref)],check=True)
 for j,(src,title) in enumerate([(ref,label),(d/'before'/f'{name}.jpg',str(version-1)),(d/f'{name}.jpg',str(version))]):
  im=ImageOps.exif_transpose(Image.open(src))
  im.thumbnail((640,360))
  sheet.paste(im,(640*j+(640-im.width)//2,390*i))
  ImageDraw.Draw(sheet).text((640*j+8,390*i+363),title,font_size=16)
sheet.save(d/'review.jpg',quality=94)
sheet.thumbnail((900,1280))
sheet.save(f'/tmp/rev{version}.jpg',quality=92)
