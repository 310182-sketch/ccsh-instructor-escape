"""Complete half-second sequences, with aligned 346 and 347 model walks."""
from pathlib import Path
from PIL import Image,ImageDraw
import subprocess,sys
root=Path('references')
version=int(sys.argv[1]) if len(sys.argv)>1 else 347
d=root/f'west{version}'
focus=Image.new('RGB',(1920,390*6))
for film,prefix,t0,first,count,selection in [
 ('162848','westGate',78,15,24,[4,20] if version==347 else [0,5]),
 ('100416','path',21,0,29,[8,14] if version==347 else [10,16]),
 ('170957','return',108,0,40,[18,26] if version==347 else [11,17])]:
 source=next((root/'buildings').glob('2026121*/*'+film+'.mp4'))
 # Decode once in time order for every direction.
 subprocess.run(['ffmpeg','-v','error','-ss',str(t0),'-i',str(source),
                 '-vf','fps=2:start_time=0:round=up,scale=640:-2','-frames:v',str(count),
                 '-start_number','0','-y',str(d/(film+'-%03d.png'))],check=True)
 sheet=Image.new('RGB',(1920,390*count),'#16242a')
 for i in range(count):
  name=f'{prefix}{i+first:03}.jpg'
  for j,(src,title) in enumerate([(d/f'{film}-{i:03}.png',f'{film}   {t0+i/2:.1f}s'),
                                 (d/'before'/name,str(version-1)),(d/name,str(version))]):
   with Image.open(src) as im:
    assert im.size==(640,360),src
    sheet.paste(im,(640*j,390*i))
   ImageDraw.Draw(sheet).text((640*j+8,390*i+363),title,font_size=16)
  if i in selection:
   k=['162848','100416','170957'].index(film)*2+selection.index(i)
   focus.paste(sheet.crop((0,i*390,1920,(i+1)*390)),(0,k*390))
 sheet.save(d/(film+'.jpg'),quality=92)
focus.save(d/'review.jpg',quality=94)
focus.thumbnail((960,1300))
focus.save(f'/tmp/p{version}.jpg',quality=94)

# Keep the time-interpolated review intact. Compare the additional stations
# separately, using exactly the same landmark positions in the two renders.
if version==351 and (d/'s1155.jpg').exists():
 stations=[('s255',9),('s26',10),('s265',11),('s29',16),
           ('s1135',11),('s114',12),('s1145',13),('s1155',15)]
 pairs=Image.new('RGB',(1920,390*len(stations)),'#16242a')
 for i,(name,index) in enumerate(stations):
  film,t0=('100416',21) if i<4 else ('170957',108)
  for j,(src,title) in enumerate([(d/f'{film}-{index:03}.png',f'{film}   {t0+index/2:.1f}s'),
                                 (d/'before'/f'{name}.jpg','350'),(d/f'{name}.jpg','351')]):
   with Image.open(src) as im:
    assert im.size==(640,360)
    pairs.paste(im,(640*j,390*i))
   ImageDraw.Draw(pairs).text((640*j+8,390*i+363),title,font_size=16)
 pairs.save(d/'stations.jpg',quality=94)
 pairs.thumbnail((800,1180))
 pairs.save('/tmp/stations351.jpg',quality=94)
