"""Compare two --first-guard runs on one route. Keep the full 16:9 images."""
from pathlib import Path
import subprocess
from PIL import Image,ImageDraw

out=Path('references/west355')
shots={}
for day,video,start,count,prefix,first in [(18,'170957',143.5,5,'in',0),(17,'162848',102,8,'rail',0),(18,'100416',5,10,'out',0)]:
    src=Path(f'references/buildings/202612{day}/202612{day}_{video}.mp4')
    subprocess.run(['ffmpeg','-loglevel','error','-ss',str(start),'-i',str(src),
                    '-vf','fps=2:round=up,scale=640:-2','-frames:v',str(count),
                    '-start_number',str(first),'-q:v','2','-y',str(out/f'film-{prefix}%03d.jpg')],check=True)
    for i in range(count):
        shots[f'{prefix}{i+first:03}']=f'{video}   {start+i/2:.1f}s'

def compare(name,keys,w):
    h=w*9//16
    im=Image.new('RGB',(3*w,(h+24)*len(keys)),'#133330')
    draw=ImageDraw.Draw(im)
    for i,key in enumerate(keys):
        y=i*(h+24)
        for j,(label,folder) in enumerate([(shots[key],'film-'),('354','before/'),('355','')]):
            draw.text((j*w+8,y+5),label,fill='white')
            with Image.open(out/f'{folder}{key}.jpg') as frame:
                assert frame.size==(640,360)
                im.paste(frame.resize((w,h),Image.Resampling.LANCZOS),(j*w,y+24))
    im.save(out/f'{name}.jpg',quality=94)

compare('focus',['in002','rail001','rail002','rail005','out005','out007'],640)
compare('review',shots,480)
compare('overview',shots,224)
