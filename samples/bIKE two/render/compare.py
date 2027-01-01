from pathlib import Path
import subprocess,io,json
from PIL import Image,ImageDraw
import numpy as np
import argparse
p=argparse.ArgumentParser();p.add_argument('--source',required=True);p.add_argument('--sample',default='demo/sample.mp4');p.add_argument('--output',default='review');a=p.parse_args()
r=Path(__file__).resolve().parents[1];src=Path(a.source);out=r/a.sample;dest=r/a.output;dest.mkdir(parents=True,exist_ok=True)
times=[.8,1.5,2.5,3.7,4.4,5.7,6.8,8.2,9.2,10,11,12.5,14.3,15,16.8,18,19.7,21.5,23.3,24.8,26,27,28,29.5,30.7]
def frame(p,t):
 b=subprocess.check_output(['ffmpeg','-v','error','-ss',str(max(0,t)),'-i',str(p),'-an','-frames:v','1','-vf','scale=240:300','-f','image2pipe','-vcodec','png','-'])
 return Image.open(io.BytesIO(b)).convert('RGB')
sheet=Image.new('RGB',(4*500,7*325),'#222');d=ImageDraw.Draw(sheet);stats=[]
for i,t in enumerate(times):
 a=frame(src,t);b=frame(out,t-.8);x=(i%4)*500;y=(i//4)*325
 sheet.paste(a,(x,y));sheet.paste(b,(x+240,y));d.text((x+3,y+301),f'{t:.1f}s 原片 / 重建',fill='white')
 aa=np.asarray(a).astype(float);bb=np.asarray(b).astype(float)
 stats.append({'sourceTime':t,'demoTime':round(t-.8,3),'meanAbsoluteRGBError':round(float(np.abs(aa-bb).mean()),2)})
sheet.save(dest/'comparison.jpg',quality=88)
(dest/'pixel-diagnostics.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2))
