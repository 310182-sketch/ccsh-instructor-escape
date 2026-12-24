from pathlib import Path
from PIL import Image
import subprocess
root=Path('references')
d=root/'west326'
out=Image.new('RGB',(1920,2160))
for i,(clip,time,key) in enumerate([('162848',71.65,72),('100416',36.7,36),('170957',73,73),('170957',74,74),('170957',77,77),('170957',80,80)]):
 path=next((root/'buildings').glob('*/*'+clip+'*.mp4'))
 raw=d/f'raw{key}.png'
 subprocess.run(['ffmpeg','-v','error','-ss',str(time),'-i',str(path),'-frames:v','1','-vf','scale=640:360','-y',str(raw)],check=True)
 for j,p in enumerate([raw,d/'before'/f'entry{key}.jpg',d/f'entry{key}.jpg']):
  im=Image.open(p)
  assert im.size==(640,360)
  out.paste(im,(j*640,i*360))
out.save(d/'review.jpg',quality=94)
