from PIL import Image,ImageDraw
from pathlib import Path
import subprocess
root=Path('references/west357')
frames='hall entry front look high side turn down up wc back'.split()
cols=['before']+(['after'] if (root/'after/back.jpg').exists() else [])
sheet=Image.new('RGB',(480*(len(cols)+1),290*len(frames)),'#173130')
for i,(key,t) in enumerate(zip(frames,[8.5,11.5,12.5,14.5,17.5,24.5,25.5,26.5,79.5,82.5,99.5])):
    clip='170957' if t<40 else '100416'
    file=root/f'{key}.jpg'
    if not file.exists():
        subprocess.run(['ffmpeg','-loglevel','error','-ss',str(t),'-i',f'references/buildings/20261218/20261218_{clip}.mp4','-frames:v','1','-y',str(file)],check=True)
    ImageDraw.Draw(sheet).text((5,i*290+2),f'{clip}  {t}s     {key}')
    for j,p in enumerate([file]+[root/c/(key+'.jpg') for c in cols]):
        sheet.paste(Image.open(p).resize((480,270)),(480*j,i*290+20))
sheet.save(root/'review.jpg',quality=92)
sheet.resize((240*(len(cols)+1),145*len(frames))).save('/tmp/357.jpg')

# Include the alternative path past the equipment wall, up to the first step.
# Match by visible landmarks, with no crop and no camera zoom.
upper=Image.new('RGB',(960,6*294),'#173130')
for i,(film,view,t) in enumerate([('entry','junc',11.5),('front','near',12.5),('look','mid',14.5),('turn','turn',25.5),('wc','wc',82.5),('back','back',99.5)]):
    label=('170957' if t<40 else '100416')+f'    {t}s'
    ImageDraw.Draw(upper).text((6,i*294+4),label)
    folder='upper' if i<3 else 'before'
    for j,p in enumerate([root/(film+'.jpg'),root/folder/(view+'.jpg')]):
        upper.paste(Image.open(p).resize((480,270)),(480*j,294*i+24))
upper.save(root/'fork.jpg',quality=94)
