"""Compare the same inside walk, including the view over the sill."""
from pathlib import Path
from PIL import Image,ImageDraw
import subprocess
root=Path('references')
d=root/'west341'
rows=[('shelf48','100416',47.9),('pier96','162848',96),('door99','162848',99),
 ('drain100','162848',100.5),('rail102','162848',102),('fire104','162848',104),('entry106','162848',106),
 ('out9','100416',9),('out97','100416',9.7),('out11','100416',11),('up12','100416',12)]
sheet=Image.new('RGB',(1920,390*len(rows)),'#16242a')
for i,(name,film,t) in enumerate(rows):
 ref=d/f'{name}.png'
 source=next((root/'buildings').glob('2026121*/*'+film+'.mp4'))
 subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(source),'-frames:v','1','-vf','scale=640:-2','-y',str(ref)],check=True)
 for j,(src,title) in enumerate([(ref,f'{film}  {t}s'),(d/'before'/f'{name}.jpg','340'),(d/f'{name}.jpg','341')]):
  im=Image.open(src)
  im.thumbnail((640,360))
  sheet.paste(im,(640*j+(640-im.width)//2,390*i))
  ImageDraw.Draw(sheet).text((640*j+8,390*i+363),title,font_size=16)
sheet.save(d/'review.jpg',quality=94)
sheet.thumbnail((870,2000))
sheet.save('/tmp/rev341.jpg',quality=92)
