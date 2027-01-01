const http=require('http'),fs=require('fs'),path=require('path'),cp=require('child_process');
const root=__dirname,port=Number(process.env.PORT||4173);let version=Date.now(),timer;
function rebuild(){clearTimeout(timer);timer=setTimeout(()=>{try{cp.execFileSync(process.execPath,['build.cjs'],{cwd:root});version=Date.now();console.log('rebuilt')}catch(e){console.error(e.message)}},200)}
for(const d of ['src','render','demo'])fs.watch(path.join(root,d),(event,name)=>{if(name&&name!=='index.html'&&name!=='sample.mp4')rebuild()});
http.createServer((req,res)=>{
 if(req.url==='/_version'){res.end(String(version));return}
 let name=({'/':'index.html','/index.html':'index.html','/sample.mp4':'sample.mp4'})[req.url.split('?')[0]];
 if(!name){res.writeHead(404);res.end();return}
 let p=path.join(root,'demo',name);if(!fs.existsSync(p)){res.writeHead(404);res.end();return}
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type',name.endsWith('.mp4')?'video/mp4':'text/html; charset=utf-8');
 if(name==='index.html'){let html=fs.readFileSync(p,'utf8');res.end(html.replace('</body>',`<script>let v;setInterval(async()=>{let n=await(await fetch('/_version')).text();if(v&&v!==n)location.reload();v=n},1000)</script></body>`));return}
 let size=fs.statSync(p).size,m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
 if(m){let start=+m[1],end=m[2]?Math.min(+m[2],size-1):size-1;if(start>end||start>=size){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}res.writeHead(206,{'Content-Range':`bytes ${start}-${end}/${size}`,'Accept-Ranges':'bytes','Content-Length':end-start+1});fs.createReadStream(p,{start,end}).pipe(res)}
 else{res.setHeader('Content-Length',size);res.setHeader('Accept-Ranges','bytes');fs.createReadStream(p).pipe(res)}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));
