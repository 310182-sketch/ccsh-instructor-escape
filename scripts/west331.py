"""Keep fixed-pose comparisons and position sensitivity separate."""
from pathlib import Path
from PIL import Image, ImageDraw
import subprocess
root=Path('references')
d=root/'west331'
poses=[('170957',52,'sill520'),('170957',60.5,'sill605'),('170957',61.5,'sill615'),
 ('170957',62,'sill620'),('170957',63,'sill630'),('100416',37,'sill370'),
 ('170957',103,'return1030'),('170957',105,'return1050')]
out=Image.new('RGB',(1920,len(poses)*360))
for i,(id,t,key) in enumerate(poses):
 raw=d/f'raw{key}.png'
 if not raw.exists():
  clip=next((root/'buildings').glob('*/*'+id+'*.mp4'))
  subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(clip),'-frames:v','1','-vf','scale=640:360','-y',str(raw)],check=True)
 for j,p in enumerate([raw,d/'before'/f'{key}.jpg',d/f'{key}.jpg']):
  im=Image.open(p)
  assert im.size==(640,360)
  out.paste(im,(j*640,i*360))
out.save(d/'review.jpg',quality=94)
out.resize((810,1215)).save('/tmp/c331.jpg')
trial=Image.new('RGB',(1280,780),'#182828')
for i,(name,key) in enumerate([('170957 01:45','rawreturn1050.png'),('z 44.70','return1050.jpg'),('z 47.90','gateFront.jpg'),('z 49.10','atPier.jpg')]):
 x,y=(i%2)*640,(i//2)*390
 trial.paste(Image.open(d/key),(x,y))
 ImageDraw.Draw(trial).text((x+10,y+364),name,font_size=17)
trial.save(d/'stations.jpg',quality=94)
