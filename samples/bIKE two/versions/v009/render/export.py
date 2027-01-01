"""Render the procedural HTML, never the reference frames."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, subprocess, base64, time
p=argparse.ArgumentParser();p.add_argument('--start',type=float,default=0);p.add_argument('--duration',type=float,default=34.8);p.add_argument('--fps',type=int,default=24);p.add_argument('--width',type=int,default=480);p.add_argument('--output',default='demo/sample.mp4');a=p.parse_args()
h=round(a.width*1.25);root=Path(__file__).resolve().parents[1]
cmd=['ffmpeg','-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-r',str(a.fps),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',str(root/a.output)]
enc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROME_PATH'),headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
  page=b.new_page(viewport={'width':900,'height':1000})
  page.on('pageerror',lambda e:print('PAGE ERROR',e,flush=True))
  page.goto((root/'demo/index.html').as_uri(),timeout=180000)
  page.wait_for_function('window.sceneReady === true',timeout=180000)
  page.evaluate('([w,h])=>{window.renderer.setSize(w,h,false);window.exportCanvas=document.createElement("canvas");exportCanvas.width=w;exportCanvas.height=h;window.exportCtx=exportCanvas.getContext("2d")}',[a.width,h])
  for i in range(round(a.duration*a.fps)):
   s=page.evaluate("""t=>{window.renderAt(t);let c=exportCtx;c.globalAlpha=1;c.drawImage(window.frameCanvas||renderer.domElement,0,0,exportCanvas.width,exportCanvas.height);let e=document.querySelector('#end');if(t>=30.7){c.globalAlpha=Number(e.style.opacity);c.drawImage(e,0,0,exportCanvas.width,exportCanvas.height);c.globalAlpha=1}return exportCanvas.toDataURL('image/jpeg',.94).split(',')[1]}""",a.start+i/a.fps)
   enc.stdin.write(base64.b64decode(s))
   if i%60==0:print('frame',i,flush=True)
  b.close()
finally:
 enc.stdin.close()
 if enc.wait():raise RuntimeError('ffmpeg failed')
