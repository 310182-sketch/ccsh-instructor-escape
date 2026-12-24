"""Compare the west curb from the approach to the planting bed."""
from pathlib import Path
from PIL import Image, ImageDraw
import subprocess
root=Path('references')
d=root/'west333'
poses=[('170957',111,'bay'),('170957',116,'planter'),('170957',119,'hedge'),('170957',121,'pole'),
 ('170957',124,'bend'),('170957',127,'shutter'),('162848',95,'mouth'),('162848',99,'pipe'),
 ('100416',9,'bikeOut'),('100416',12,'up'),('100416',22,'reverseBed')]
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
out.resize((840,1732)).save('/tmp/c333.jpg')


# B2 is a geometric regression comparison only. Same world stations.
drive=Image.new('RGB',(1280,6*360))
for i,key in enumerate(['drive','car','half','flat','bikeDeck','out']):
 for col,folder in enumerate([d/'before',d]):
  drive.paste(Image.open(folder/f'{key}.jpg'),(640*col,i*360))
drive.save(d/'car.jpg',quality=94)
