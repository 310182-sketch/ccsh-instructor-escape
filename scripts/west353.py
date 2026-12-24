"""Compare the two directions of --threshold-walk and --well-threshold at 2 Hz, without cropping."""
from pathlib import Path
from PIL import Image, ImageDraw
import subprocess

out = Path('references/west353')
shots = {}
for video,start,n,prefix,index in [('100416',55,20,'up',0),('170957',38,14,'s',26),('170957',45,16,'dn',0)]:
    src = Path(f'references/buildings/20261218/20261218_{video}.mp4')
    subprocess.run(['ffmpeg','-loglevel','error','-ss',str(start),'-i',str(src),
                    '-vf','fps=2:round=up,scale=640:-2','-frames:v',str(n),
                    '-start_number',str(index),'-q:v','2','-y',str(out/f'film-{prefix}%03d.jpg')],check=True)
    for i in range(n):
        shots[f'{prefix}{i+index:03}']=f'{video}   {start+i/2:.1f}s'

def sheet(name,keys,w):
    h = w*9//16
    im=Image.new('RGB',(3*w,(h+23)*len(keys)),'#123330')
    draw=ImageDraw.Draw(im)
    for i,key in enumerate(keys):
        for j,(label,path) in enumerate([(shots[key],out/f'film-{key}.jpg'),
                ('352',out/'before'/f'{key}.jpg'),('353',out/f'{key}.jpg')]):
            y=i*(h+23)
            draw.text((j*w+8,y+4),label,fill='white')
            with Image.open(path) as frame:
                frame.thumbnail((w,h))
                im.paste(frame,(j*w+(w-frame.width)//2,y+23))
    im.save(out/f'{name}.jpg',quality=92)

for prefix in ['up','dn','s']:
    sheet(prefix,[k for k in shots if k.startswith(prefix)],480)
sheet('focus',['up002','up005','up007','up012','s035','dn003','dn006'],640)
sheet('overview',list(shots)[::2],240)
