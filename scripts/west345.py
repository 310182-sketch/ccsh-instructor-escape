"""Compare the same turn by the mirror and the reverse B1 climb."""
from pathlib import Path
from PIL import Image,ImageDraw
import subprocess
root=Path('references')
d=root/'west345'
rows=[('sign','170957',134.8),('web','162848',94.4),('post','170957',137.5),('bed','162848',97),('down','162848',99),('lip','162848',100.5),('side','162848',102),('entry','162848',104)]
rows += [(name,'100416',t) for name,t in zip('r8 r9 r975 r1035 r1125 r128 r135 r14 r1445 r1525 shelf48'.split(),[8,9,9.75,10.35,11.25,12.8,13.5,14,14.45,15.25,47.9])]
sheet=Image.new('RGB',(1920,390*len(rows)),'#16242a')
for i,(name,film,t) in enumerate(rows):
 ref=d/f'{name}.png'
 source=next((root/'buildings').glob('2026121*/*'+film+'.mp4'))
 subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(source),'-frames:v','1','-vf','scale=640:-2','-y',str(ref)],check=True)
 for j,(src,title) in enumerate([(ref,f'{film}  {t}s'),(d/'before'/f'{name}.jpg','344'),(d/f'{name}.jpg','345')]):
  im=Image.open(src)
  im.thumbnail((640,360))
  sheet.paste(im,(640*j+(640-im.width)//2,390*i))
  ImageDraw.Draw(sheet).text((640*j+8,390*i+363),title,font_size=16)
sheet.save(d/'review.jpg',quality=94)
# Original full frames, no crops. Keep the table legible on smaller screens.
focus=Image.new('RGB',(1920,390*4))
for j,k in enumerate([6,8,9,10]):
 focus.paste(sheet.crop((0,k*390,1920,(k+1)*390)),(0,j*390))
focus.save(d/'entry-review.jpg',quality=94)
