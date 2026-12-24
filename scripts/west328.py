from pathlib import Path
from PIL import Image
import subprocess
d=Path('references/west328')
clip=next(Path('references/buildings').glob('*/*170957*.mp4'))
out=Image.new('RGB',(1920,3240))
for i,t in enumerate([930,945,960,975,985,995,1010,1030,1050]):
 raw=d/f'raw{t}.png'
 if not raw.exists():
  subprocess.run(['ffmpeg','-v','error','-ss',str(t/10),'-i',str(clip),'-frames:v','1','-vf','scale=640:360','-y',str(raw)],check=True)
 for j,p in enumerate([raw,d/'before'/f'return{t}.jpg',d/f'return{t}.jpg']):
  if not p.exists():continue
  im=Image.open(p)
  assert im.size==(640,360)
  out.paste(im,(j*640,i*360))
out.save(d/'review.jpg',quality=94)
out.resize((810,1367)).save('/tmp/s328.jpg')
