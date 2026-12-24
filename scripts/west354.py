"""Compare two --ramp-check runs on one route. Keep the full 16:9 images."""
from pathlib import Path
import subprocess
from PIL import Image,ImageDraw

out=Path('references/west354')
shots={}
for day,video,start,count,prefix,first in [(18,'170957',38,14,'s',26),(17,'162848',99,10,'b',10)]:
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
        for j,(label,folder) in enumerate([(shots[key],'film-'),('353','before/'),('354','')]):
            draw.text((j*w+8,y+5),label,fill='white')
            with Image.open(out/f'{folder}{key}.jpg') as frame:
                assert frame.size==(640,360)
                im.paste(frame.resize((w,h),Image.Resampling.LANCZOS),(j*w,y+24))
    im.save(out/f'{name}.jpg',quality=94)

compare('focus',['s031','s035','s038','b014','b018'],640)
compare('review',shots,480)
compare('overview',shots,192)

# Measure spacing rather than choosing a magnification to make the images agree.
# Detrend each scanline to discount shade, then find its dominant frequency.
def spacing(path,roi):
    import numpy as np
    im=Image.open(path).convert('L')
    a=np.asarray(im.crop(roi),dtype=float)
    x=np.arange(a.shape[1],dtype=float)
    x-=x.mean()
    a-=a.mean(axis=1,keepdims=True)
    a-=np.outer(a@x,x)/(x@x)
    periods=np.arange(5,a.shape[1]/2,.05)
    power=np.abs(a@np.exp(2j*np.pi*np.outer(x,1/periods)))**2
    return periods[power.sum(axis=0).argmax()]

for key,region in [('s035',(186,178,372,224)),('s036',(169,188,356,235))]:
    result=[spacing(out/f'{folder}{key}.jpg',roi) for folder,roi in
            [('film-',region),('before/',(284,190,345,210)),('',(284,190,345,210))]]
    print(key,'film, 353, 354 (px)',*[round(float(v),2) for v in result])
