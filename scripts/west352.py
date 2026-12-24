"""Run west-review.cjs --transom-walk on 351 and 352 before comparing."""
from pathlib import Path
import subprocess
from PIL import Image, ImageDraw

out = Path('references/west352')
videos = Path('references/buildings/20261218')
times = [38,39.5,40,41,42,42.8,43.6,44,44.25,45,46,47,47.9,48.2,48.86,49.28,'back']

def compare(name, samples):
    sheet = Image.new('RGB',(1920,390*len(samples)),'#142826')
    draw = ImageDraw.Draw(sheet)
    for i,t in enumerate(samples):
        key = 'back' if t=='back' else 't'+str(t).replace('.','')
        video,stamp = ('170957',50) if t=='back' else ('100416',t)
        ref = out/f'film-{key}.jpg'
        if not ref.exists():
            subprocess.run(['ffmpeg','-loglevel','error','-ss',str(stamp),'-i',
                            str(videos/f'20261218_{video}.mp4'),'-vf','scale=640:-2',
                            '-frames:v','1','-q:v','2','-y',str(ref)],check=True)
        for j,(label,path) in enumerate([(f'{video}   {stamp}s',ref),
                ('351',out/'before'/f'{key}.jpg'),('352',out/f'{key}.jpg')]):
            draw.text((640*j+12,390*i+7),label,fill='white')
            with Image.open(path) as frame:
                frame.thumbnail((640,360))
                sheet.paste(frame,(640*j+(640-frame.width)//2,390*i+30))
    sheet.save(out/f'{name}.jpg',quality=93)
compare('review',times)
compare('focus',[42,43.6,44.25,49.28])
