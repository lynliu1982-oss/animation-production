"""Time-aligned diagnostic only. Does not convert pixel similarity into style acceptance."""
from pathlib import Path
import argparse,subprocess,json
import numpy as np
from PIL import Image,ImageDraw
p=argparse.ArgumentParser();p.add_argument('--source',required=True);p.add_argument('--sample',default='demo/sample.mp4');p.add_argument('--out',default='review/compare');a=p.parse_args()
root=Path(__file__).resolve().parents[1];out=root/a.out;out.mkdir(parents=True,exist_ok=True)
def decode(path,start):
 cmd=['ffmpeg','-v','error','-ss',str(start),'-t','30','-i',str(path),'-an','-vf','fps=2:start_time=0,scale=240:300','-f','rawvideo','-pix_fmt','rgb24','-']
 return np.frombuffer(subprocess.check_output(cmd),np.uint8).reshape(-1,300,240,3)
src=decode(Path(a.source),.8);new=decode(root/a.sample,0)
stats=[]
for k in range(0,min(len(src),len(new)),6):
 sheet=Image.new('RGB',(3*490,2*325),'#222');d=ImageDraw.Draw(sheet)
 for j,i in enumerate(range(k,min(k+6,len(src),len(new)))):
  x=j%3*490;y=j//3*325
  sheet.paste(Image.fromarray(src[i]),(x,y));sheet.paste(Image.fromarray(new[i]),(x+240,y))
  d.text((x+3,y+302),f'SRC {0.8+i/2:.1f}s | V5 {i/2:.1f}s',fill='white')
  u=src[i].astype(float);v=new[i].astype(float)
  lum=lambda a:a@np.array([.2126,.7152,.0722])
  x1=lum(u)[:296,:240].reshape(37,8,30,8).transpose(0,2,1,3)
  x2=lum(v)[:296,:240].reshape(37,8,30,8).transpose(0,2,1,3)
  m1=x1.mean((2,3));m2=x2.mean((2,3));v1=x1.var((2,3));v2=x2.var((2,3))
  cov=((x1-m1[:,:,None,None])*(x2-m2[:,:,None,None])).mean((2,3))
  s=((2*m1*m2+6.5025)*(2*cov+58.5225))/((m1*m1+m2*m2+6.5025)*(v1+v2+58.5225))
  stats.append({'source_time':round(.8+i/2,2),'sample_time':i/2,'mae_rgb':round(float(np.abs(u-v).mean()),3),'block_ssim_luma':round(float(s.mean()),4)})
 sheet.save(out/f'E{k//6:02}.jpg',quality=90)
(out/'diagnostics.json').write_text(json.dumps({'note':'Pixel diagnostics only, not style score or acceptance. Audio not compared.','frames':stats},ensure_ascii=False,indent=2))
