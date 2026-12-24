from pathlib import Path
from PIL import Image
import subprocess
d=Path('references/west327')
clip=next(Path('references/buildings').glob('*/*170957*.mp4'))
out=Image.new('RGB',(1920,2880))
for i,t in enumerate([81,83,85,86,87,88,89,90]):
 raw=d/f'raw{t}.png'
 if not raw.exists():
  subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(clip),'-frames:v','1','-vf','scale=640:360','-y',str(raw)],check=True)
 for j,p in enumerate([raw,d/'before'/f'exit{t}.jpg',d/f'exit{t}.jpg']):
  if not p.exists():continue
  im=Image.open(p)
  assert im.size==(640,360)
  out.paste(im,(j*640,i*360))
out.save(d/'review.jpg',quality=94)
out.resize((810,1215)).save('/tmp/s327.jpg')
