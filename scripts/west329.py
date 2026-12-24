from pathlib import Path
from PIL import Image
d=Path('references/west329')
keys=['exit81','exit85','exit87','exit88','return960','return975','return985','return995','return1010']
out=Image.new('RGB',(1920,len(keys)*360))
for i,key in enumerate(keys):
 ex=key.startswith('exit')
 frame=key[4:] if ex else key[6:]
 raw=d.parent/('west327' if ex else 'west328')/f'raw{frame}.png'
 for j,p in enumerate([raw,d/'before'/f'{key}.jpg',d/f'{key}.jpg']):
  im=Image.open(p)
  assert im.size==(640,360)
  out.paste(im,(j*640,i*360))
out.save(d/'review.jpg',quality=94)
out.resize((840,1260)).save('/tmp/s329.jpg')
