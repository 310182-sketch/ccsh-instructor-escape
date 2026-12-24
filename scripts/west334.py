"""Road photographs alongside matching fixed world viewpoints."""
from PIL import Image,ImageOps
from pathlib import Path
root=Path('references')
d=root/'west334'
rows=[('308','north'),('322','gate'),('247','bend'),('232','bench'),('243','brick'),('236','rail')]
out=Image.new('RGB',(1760,360*len(rows)),'#192528')
for i,(photo,view) in enumerate(rows):
 p=next((root/'roads'/'20261217').glob('*140'+photo+'.jpg'))
 im=ImageOps.exif_transpose(Image.open(p))
 im.thumbnail((480,360))
 out.paste(im,(0,i*360))
 for j,base in enumerate([d/'before',d]):
  frame=Image.open(base/(view+'Road.jpg'))
  assert frame.size==(640,360)
  out.paste(frame,(480+640*j,i*360))
out.save(d/'review.jpg',quality=94)
out.thumbnail((880,1080))
out.save('/tmp/c334.jpg',quality=90)
