"""Compare the same inside walk, including both planter ends."""
from pathlib import Path
from PIL import Image,ImageDraw
import subprocess
root=Path('references')
d=root/'west338'
rows=[('pass23','100416',23),('pass26','100416',26),('pass29','100416',29),('bay114','170957',114),('pass81','162848',81)]
sheet=Image.new('RGB',(1920,390*len(rows)),'#16242a')
for i,(name,film,t) in enumerate(rows):
 ref=d/f'{name}.png'
 source=next((root/'buildings').glob('2026121*/*'+film+'.mp4'))
 subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(source),'-frames:v','1','-vf','scale=640:-2','-y',str(ref)],check=True)
 for j,(src,title) in enumerate([(ref,f'{film}  {t}s'),(d/'before'/f'{name}.jpg','337'),(d/f'{name}.jpg','338')]):
  im=Image.open(src)
  im.thumbnail((640,360))
  sheet.paste(im,(640*j+(640-im.width)//2,390*i))
  ImageDraw.Draw(sheet).text((640*j+8,390*i+363),title,font_size=16)
sheet.save(d/'review.jpg',quality=94)
sheet.thumbnail((960,975))
sheet.save('/tmp/rev338.jpg',quality=92)
