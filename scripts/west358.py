"""Run --grid-landing and --grid-upper under west358/after and west358/upper."""
from pathlib import Path
from PIL import Image,ImageDraw
old=Path('references/west357')
new=Path('references/west358')
rows=[('entry','junc',11.5),('front','near',12.5),('look','mid',14.5),('high','high',17.5),
      ('side','side',24.5),('turn','turn',25.5),('down','down',26.5),('wc','wc',82.5),('back','back',99.5)]
sheet=Image.new('RGB',(1440,294*len(rows)),'#113432')
draw=ImageDraw.Draw(sheet)
for i,(film,key,t) in enumerate(rows):
    clip='170957' if t<40 else '100416'
    for j,(path,label) in enumerate([(old/(film+'.jpg'),f'{clip}   {t}s'),(old/('upper' if i<3 else 'before')/(key+'.jpg'),'357'),(new/('upper' if i<3 else 'after')/(key+'.jpg'),'358')]):
        draw.text((j*480+8,i*294+5),label)
        sheet.paste(Image.open(path).resize((480,270)),(480*j,i*294+24))
sheet.save(new/'review.jpg',quality=93)
focus=Image.new('RGB',(1440,294*4))
for j,i in enumerate([1,4,7,8]):
    focus.paste(sheet.crop((0,294*i,1440,294*i+294)),(0,j*294))
focus.resize((1080,882)).save(new/'focus.jpg',quality=93)
sheet.resize((780,1433)).save('/tmp/check358.jpg')

# Two regular videos and individual frames of the 30 fps time lapse.
import subprocess
pairs=[('100416',79.25,'climb'),('100416',81.75,'last'),('100416',82.5,'arrive'),
       ('100416',88.5,'vest'),('100416',99.5,'open'),('170957',13.5,'guard'),
       ('121318',140,'top'),('121318',161,'return2')]
strip=Image.new('RGB',(960,len(pairs)*294),'#113432')
for i,(clip,t,key) in enumerate(pairs):
    src=next(Path('references/buildings').glob(f'*/*_{clip}*.mp4'))
    dest=new/f'film-{key}.png'
    if clip=='121318':
        args=['-i',str(src),'-vf',f'select=eq(n\\,{t})']
        label=f'{clip}  #{t}'
    else:
        args=['-ss',str(t),'-i',str(src)]
        label=f'{clip}  {t}s'
    if not dest.exists():
        subprocess.run(['ffmpeg','-loglevel','error',*args,'-frames:v','1','-y',str(dest)],check=True)
    ImageDraw.Draw(strip).text((10,i*294+4),label)
    for j,p in enumerate([dest,new/'walk'/f'{key}.jpg']):
        strip.paste(Image.open(p).resize((480,270)),(j*480,i*294+24))
strip.save(new/'walk.jpg',quality=93)
strip.resize((600,1470)).save('/tmp/strip358.jpg')
