"""Compare the same turn by the mirror and the reverse B1 climb."""
from pathlib import Path
from PIL import Image,ImageDraw
import subprocess
root=Path('references')
d=root/'west343'
rows=[(name,'170957',t) for name,t in [('mirror123',123),('leaf125',125.7),('leaf127',127.5),('leaf128',128),('grille130',129.85),('grille131',130.5),('streetLip',132),('sign134',134.8)]]+[('slots94','162848',94.4),('out11','100416',11),('web12','100416',12.8),('post14','100416',14),('up12','100416',14.8)]
sheet=Image.new('RGB',(1920,390*len(rows)),'#16242a')
for i,(name,film,t) in enumerate(rows):
 ref=d/f'{name}.png'
 source=next((root/'buildings').glob('2026121*/*'+film+'.mp4'))
 subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(source),'-frames:v','1','-vf','scale=640:-2','-y',str(ref)],check=True)
 for j,(src,title) in enumerate([(ref,f'{film}  {t}s'),(d/'before'/f'{name}.jpg','342'),(d/f'{name}.jpg','343')]):
  im=Image.open(src)
  im.thumbnail((640,360))
  sheet.paste(im,(640*j+(640-im.width)//2,390*i))
  ImageDraw.Draw(sheet).text((640*j+8,390*i+363),title,font_size=16)
sheet.save(d/'review.jpg',quality=94)
sheet.thumbnail((870,2000))
sheet.save('/tmp/rev343.jpg',quality=92)
