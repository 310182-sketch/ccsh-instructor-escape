"""Same trajectory and fixed optics on both runs of --inner-guard."""
from pathlib import Path
from PIL import Image, ImageDraw
import subprocess

root=Path('references/west356')
sheet=Image.new('RGB',(1920,8*386),'#103736')
draw=ImageDraw.Draw(sheet)
for i,t in enumerate([106.5,107.5,108.45,108.9,.8,1.15,2.1,3.1]):
    date,clip=('20261217','162848') if i<4 else ('20261218','100416')
    src=Path('references/buildings')/date/f'{date}_{clip}.mp4'
    name='abcdefgh'[i]+'.jpg'
    frame=root/('film-'+name)
    subprocess.run(['ffmpeg','-loglevel','error','-ss',str(t),'-i',str(src),
                    '-frames:v','1','-y',str(frame)],check=True)
    for j,(label,path) in enumerate([(f'{clip}  {t}s',frame),('355',root/'before'/name),('356',root/name)]):
        img=Image.open(path)
        assert abs(img.width/img.height-16/9)<.02
        sheet.paste(img.resize((640,360)),(640*j,386*i+26))
        draw.text((640*j+10,386*i+5),label)
sheet.save(root/'review.jpg',quality=93)
sheet.resize((840,1351)).save(root/'small.jpg',quality=88)
