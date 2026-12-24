"""Same poses in both builds; no cropping or lens changes."""
from pathlib import Path
from PIL import Image,ImageDraw
import subprocess
d=Path('references/west336')
old=d.parent/'west335'/'stations'
rows=[('pipe','170957',138),('up','100416',12),('return14','100416',14),('return15','100416',15),('return16','100416',15.8),('reverseBed','100416',21)]
sheet=Image.new('RGB',(1920,390*len(rows)),'#16242a')
for i,(pose,film,t) in enumerate(rows):
 frame=d/f'{film}-{t}.png'
 src=next(Path('references/buildings/20261218').glob('*'+film+'.mp4'))
 subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(src),'-frames:v','1','-vf','scale=640:-2','-y',str(frame)],check=True)
 for j,(file,label) in enumerate([(frame,f'{film}  {t}s'),(old/f'{pose}.jpg','335'),(d/f'{pose}.jpg','336')]):
  im=Image.open(file)
  im.thumbnail((640,360))
  sheet.paste(im,(640*j,390*i))
  ImageDraw.Draw(sheet).text((640*j+8,390*i+363),label,font_size=16)
sheet.save(d/'review.jpg',quality=94)
sheet.thumbnail((960,1170))
sheet.save('/tmp/rev336.jpg',quality=92)
