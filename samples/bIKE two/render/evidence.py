"""Extract authorized visual evidence; no audio is copied."""
from pathlib import Path
import subprocess,io,json
from PIL import Image,ImageDraw
import numpy as np
root=Path(__file__).resolve().parents[1]
import argparse
parser=argparse.ArgumentParser();parser.add_argument('--source',required=True);args=parser.parse_args();src=Path(args.source)
times=[.8,1.5,2.5,3.7,4.4,5.7,6.8,8.2,9.2,10,11,12.5,14.3,15,16.8,18,19.7,21.5,23.3,24.8,26,27,28,29.5,30.7]
out=root/'evidence';out.mkdir(exist_ok=True)
stats=[];sheet=Image.new('RGB',(5*190,5*255),'#202020');d=ImageDraw.Draw(sheet)
for i,t in enumerate(times):
 raw=subprocess.check_output(['ffmpeg','-v','error','-ss',str(t),'-i',str(src),'-an','-frames:v','1','-vf','scale=360:450','-f','image2pipe','-vcodec','mjpeg','-'])
 im=Image.open(io.BytesIO(raw)).convert('RGB'); name=f'{t:05.1f}.jpg';im.save(out/name,quality=88)
 a=np.asarray(im).astype(float);lum=a@np.array([.2126,.7152,.0722])
 stats.append({'sourceTime':t,'frameApprox':round(t*60),'file':name,'rgbMedian':[round(v,1) for v in np.median(a,axis=(0,1))],'lumaP10P50P90':[round(v,1) for v in np.percentile(lum,[10,50,90])]})
 x=(i%5)*190;y=(i//5)*255;sheet.paste(im.resize((180,225)),(x,y));d.text((x+3,y+228),f'{t:.1f}s',fill='white')
sheet.save(out/'contact-sheet.jpg',quality=88)
(out/'measurements.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2))
