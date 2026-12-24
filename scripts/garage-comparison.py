from pathlib import Path
import subprocess as sp
import io
from PIL import Image, ImageDraw
d=Path('references/west306')
for prefix,num,start in [('b','162848',94),('climb','100416',6),('descent','170957',131)]:
 n=len(list(d.glob(prefix+'[0-9][0-9][0-9].jpg')))
 if not n:raise FileNotFoundError("Run node scripts/west-review.cjs --garage first")
 vid=next(Path('references/buildings').glob('*/*'+num+'.mp4'))
 sp.run(['ffmpeg','-loglevel','error','-y','-ss',str(start),'-i',str(vid),'-framerate','2','-i',str(d/(prefix+'%03d.jpg')),'-filter_complex','[0:v]fps=2,scale=640:360:force_original_aspect_ratio=decrease,pad=640:360:(ow-iw)/2:(oh-ih)/2,setsar=1[a];[1:v]scale=640:360:force_original_aspect_ratio=decrease,pad=640:360:(ow-iw)/2:(oh-ih)/2,setsar=1[b];[a][b]hstack=shortest=1,fps=24','-t',str(n/2),'-an','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-movflags','+faststart',str(d/(prefix+'.mp4'))],check=True)

out=Image.new('RGB',(1280,6*396),'#162521')
for i,(file,t,label) in enumerate([('descent',5,'170957  02:16'),('b',8.5,'162848  01:42.5'),('b',7,'162848  01:41'),('b',10,'162848  01:44'),('climb',2,'100416  00:08'),('climb',0,'100416  00:06')]):
 a=Image.open(io.BytesIO(sp.check_output(['ffmpeg','-loglevel','error','-ss',str(t),'-i',str(d/(file+'.mp4')),'-frames:v','1','-f','image2pipe','-vcodec','mjpeg','-'])))
 out.paste(a,(0,i*396));ImageDraw.Draw(out).text((15,i*396+366),label+' '*78+'3D    60 deg    1x',font_size=18)
out.save(d/'comparison.jpg',quality=94)

# Keep the earlier world coordinates visible next to the landmark-based walk.
audit=Image.new('RGB',(1920,4*396),'#162521')
for i,n in enumerate([8,14,17,28]):
 pair=Image.open(io.BytesIO(sp.check_output(['ffmpeg','-loglevel','error','-ss',str(n/2),'-i',str(d/'b.mp4'),'-frames:v','1','-f','image2pipe','-vcodec','mjpeg','-'])))
 audit.paste(pair.crop((0,0,640,360)),(0,i*396))
 audit.paste(Image.open(d/f'fixed{n:03}.jpg'),(640,i*396))
 audit.paste(pair.crop((640,0,1280,360)),(1280,i*396))
 for col,title in enumerate([f'162848   {94+n/2:.1f} s','Original X/Z   60 deg   1x','Grate-based route   60 deg   1x']):
  ImageDraw.Draw(audit).text((col*640+15,i*396+366),title,font_size=18)
audit.save(d/'positions.jpg',quality=94)

# Extract discrete source frames without an fps filter shifting the sample time.
source=next(Path('references/buildings').glob('*/*162848.mp4'))
rows=[(95.5,3),(96.5,5),(97.5,7),(98.5,9),(99.5,11),(100.5,13),(102.5,17),(108.5,29)]
strip=Image.new('RGB',(1280,len(rows)*392),'#162521')
for i,(t,n) in enumerate(rows):
 frame=sp.check_output(['ffmpeg','-loglevel','error','-ss',str(t),'-i',str(source),'-frames:v','1','-vf','scale=640:360:force_original_aspect_ratio=decrease,pad=640:360:(ow-iw)/2:(oh-ih)/2','-f','image2pipe','-vcodec','png','-'])
 strip.paste(Image.open(io.BytesIO(frame)),(0,i*392))
 strip.paste(Image.open(d/f'b{n:03}.jpg'),(640,i*392))
 ImageDraw.Draw(strip).text((12,i*392+364),f'162848   {t} s'+' '*78+'3D    60 deg    1x',font_size=17)
strip.save(d/'doorway.jpg',quality=94)
