"""Compare complete video frames and matching walk poses without cropping."""
from pathlib import Path
import sys
import subprocess
from PIL import Image, ImageDraw

# Each set pairs a review walk with uncropped source timestamps.
sets = {
    "--cabinet-walk": (369, [('farCab',236),('nearCab',239),('postCab',241),('cheekCab',253),('frontCab',254)]),
    "--pier-survey": (368, [('approachPier',233),('eastPier',236),('farPier',178),('doorPier',180),('nearPier',182),('tilePier',184)]),
    "--lobby-return": (367, [('through',257),('apronView',258),('pair',214),('doorway',259),('insideDesk',262)]),
    "--north-lobby": (366, [('cornerView',173),('switchView',176),('seamView',179),('pierView',181),('bayView',183),('openingView',186),('galleryView',191)]),
    "--exit-turn": (365, [('gripWide',156),('gripNear',157),('gripSide',158),('signEnd',163),('footGrip',167),('northExit',176)]),
    "--descending": (364, [('nose',138),('turning',145),('crossing',149),('bend',152),('half',156)]),
    "--cross-soffit": (363, [('whole',20.65),('wall',23.3),('low',72.95),('climb',73.5),('rise',74.1)]),
    "--wall-turn": (359, [('near',98.4),('pivot',99.2),('panel',103.8),('lookBack',165)]),
    "--rail-turn": (360, [('rising',100.0),('start',101.58),('close',102.5),('front',102.9)]),
    "--side-flight": (361, [('cross',99.65),('side',100.12),('first',101.58),('back',156)]),
    "--well-side": (362, [('approach',12.0),('overhead',16.4),('side',20.65),('wall',23.3),('outside',74.1)]),
}
version,frames = sets[sys.argv[1] if len(sys.argv)>1 else "--wall-turn"]
dest = Path(f"references/west{version}")
sheet = Image.new('RGB',(1440,300*len(frames)),'#12232d')
draw = ImageDraw.Draw(sheet)
for i,(name,t) in enumerate(frames):
    still = dest / (name+'.png')
    if version in (364,365,366,367,368,369) or name in ('lookBack','back'):
        clip = '140600' if version in (367,368,369) and t>=230 else '121318'
        source = next(Path('references/buildings/20261217').glob(f'*{clip}*.mp4'))
        args = ['-i',str(source),'-vf',rf'select=eq(n\,{t})']
        caption = f'{clip}  frame {t}'
    else:
        clip = ('162848' if name=='outside' else '170957') if version==362 else '100416'
        if version==363 and name in ('whole','wall'):
            clip = '170957'
        source = next(Path('references/buildings').glob(f'202612*/*{clip}.mp4'))
        args = ['-ss',str(t),'-i',str(source)]
        caption = f'{clip}  {t}s'
    subprocess.run(['ffmpeg','-loglevel','error','-y',*args,'-frames:v','1',str(still)],check=True)
    for j,(label,path) in enumerate([(caption,still),(str(version-1),dest/'before'/f'{name}.jpg'),(str(version),dest/'after'/f'{name}.jpg')]):
        draw.text((j*480+7,i*300+7),label,fill='white')
        frame = Image.open(path)
        frame.thumbnail((480,270))
        sheet.paste(frame,(j*480,i*300+30))
sheet.save(dest/'focus.jpg',quality=94)
