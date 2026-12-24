"""Compare the roof, track and six consecutive source frames at fixed scale."""
from pathlib import Path
from PIL import Image
import subprocess as sp
root=Path('references')
dest=root/'west307'
clip=next((root/'buildings').glob('*/*140832*mp4'))
sp.run(['ffmpeg','-v','error','-y','-i',str(clip),'-vf',
 "select='between(n,149,154)',scale=640:360",'-fps_mode','passthrough',
 '-start_number','149',str(dest/'raw%d.png')],check=True)
sheet=Image.new('RGB',(1920,2160))
for j,n in enumerate(range(149,155)):
 for i,path in enumerate([dest/f'raw{n}.png',dest/'before'/f'court{n}.jpg',dest/f'court{n}.jpg']):
  shot=Image.open(path)
  assert shot.size==(640,360)
  sheet.paste(shot,(i*640,j*360))
sheet.save(dest/'court.jpg',quality=96)
roof=Image.new('RGB',(1350,510))
for i,path in enumerate([root/'maps/satellite.jpg',dest/'before/oblique.jpg',dest/'oblique.jpg']):
 im=Image.open(path).convert('RGB')
 assert im.size==(850,700)
 roof.paste(im.crop((225,40,375,210)).resize((450,510)),(450*i,0))
 for x in [370,385,400,415,430,445,460]:
  rows=[y for y in range(162,216) if (lambda r,g,b:r>g*1.23 and r>b*1.27 and r>120)(*im.getpixel((x,y)))]
  print(path.name,x,min(rows) if rows else None)
roof.save(dest/'banks.png')
