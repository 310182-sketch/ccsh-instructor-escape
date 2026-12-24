from pathlib import Path
from PIL import Image
import subprocess
root=Path('references')
import os
d=Path(os.getenv('REVIEW_DIR',root/'west308'))
if (d/'far.jpg').exists():
 clip=next((root/'buildings').glob('*/*140832*mp4'))
 subprocess.run(['ffmpeg','-v','error','-y','-i',str(clip),'-vf',"select='between(n,149,154)',scale=640:360",'-fps_mode','passthrough','-start_number','149',str(d/'raw%d.png')],check=True)
 for name,rows in [('approach',['far','front','near','east']),('sequence',range(149,155))]:
  cols=2 if name=='approach' else 3
  out=Image.new('RGB',(640*cols,360*len(rows)))
  for j,key in enumerate(rows):
   filename=f'{key}.jpg' if cols==2 else f'court{key}.jpg'
   pics=[d/'before'/filename,d/filename]
   if cols==3:pics.insert(0,d/f'raw{key}.png')
   for i,path in enumerate(pics):
    a=Image.open(path)
    assert a.size==(640,360)
    out.paste(a,(640*i,360*j))
  out.save(d/(name+'.jpg'),quality=96)

# Keep the same simulated viewpoints across both builds.
if (d/'before/lip.jpg').exists():
 clip=next((root/'buildings').glob('*/*100416*mp4'))
 frames=[(252.5,'stairOut'),(254.5,'lip'),(255,'stairHead')]
 if (d/'before/threshold.jpg').exists():
  frames[1:1]=[(253.5,'threshold'),(254,'railView')]
 out=Image.new('RGB',(1920,360*len(frames)))
 for j,(stamp,key) in enumerate(frames):
  frame=d/f'{key}-film.png'
  subprocess.run(['ffmpeg','-v','error','-y','-ss',str(stamp),'-i',str(clip),'-frames:v','1','-vf','scale=640:360',str(frame)],check=True)
  for i,path in enumerate([frame,d/'before'/f'{key}.jpg',d/f'{key}.jpg']):
   a=Image.open(path)
   assert a.size==(640,360)
   out.paste(a,(640*i,360*j))
 out.save(d/'stair-review.jpg',quality=96)

survey=sorted([*d.glob('survey[0-9][0-9][0-9].jpg'),*d.glob('survey[0-9][0-9][0-9].[0-9].jpg')])
if survey:
 film=next((root/'buildings').glob('*/*100416*mp4'))
 compare=all((d/'before'/view.name).exists() for view in survey)
 out=Image.new('RGB',(1920 if compare else 1280,360*len(survey)))
 for j,view in enumerate(survey):
  stamp=float(view.stem[6:])
  still=view.with_suffix('.png')
  subprocess.run(['ffmpeg','-v','error','-y','-ss',str(328.38 if stamp==328 and (d/'survey338.jpg').exists() else 254.5 if stamp==254 else stamp),'-i',str(film),'-frames:v','1','-vf','scale=640:360',str(still)],check=True)
  out.paste(Image.open(still),(0,360*j))
  if compare:out.paste(Image.open(d/'before'/view.name),(640,360*j))
  out.paste(Image.open(view),(1280 if compare else 640,360*j))
 out.save(d/'gallery-review.jpg',quality=96)
 if compare:
  keys=[254,275,276,277]
  if (d/'survey283.jpg').exists():keys=[277,278,282,283]
  if (d/'survey285.jpg').exists():keys=[280,282,285,288]
  if (d/'survey298.jpg').exists():keys=[290,293,295,298]
  if (d/'survey317.jpg').exists():keys=[310,311,312,313]
  if (d/'survey332.jpg').exists():keys=[317,323,326,330]
  if (d/'survey338.jpg').exists():keys=[326,328,330,333]
  if (d/'survey356.jpg').exists():keys=[330,333,352,355]
  if (d/'survey331.6.jpg').exists():keys=[332.2,332.8,333.2,333.6]
  if (d/'survey370.jpg').exists():keys=[364,365,366,368]
  if (d/'survey382.jpg').exists():keys=[365,366,380,381]
  if (d/'survey393.jpg').exists():keys=[378,383,388,390]
  if (d/'survey439.jpg').exists():keys=[392,430,433,436]
  detail=Image.new('RGB',(1920,360*len(keys)))
  for row,stamp in enumerate(keys):
   i=survey.index(d/f'survey{stamp}.jpg')
   detail.paste(out.crop((0,i*360,1920,(i+1)*360)),(0,row*360))
  detail.save(d/'apron-review.jpg',quality=96)

if (d/'before/pier315.jpg').exists():
 out=Image.new('RGB',(1280,1440))
 for row,name in enumerate(['edge315','pier315','lower315','top315']):
  for col,folder in enumerate([d/'before',d]):
   out.paste(Image.open(folder/(name+'.jpg')),(640*col,360*row))
 out.save(d/'steps-review.jpg',quality=96)
