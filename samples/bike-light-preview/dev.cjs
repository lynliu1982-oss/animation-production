const http=require('http'),fs=require('fs'),path=require('path'),cp=require('child_process');
cp.execFileSync(process.execPath,['build.cjs'],{stdio:'inherit'});
const clients=new Set();let timer;
fs.watch('src',()=>{clearTimeout(timer);timer=setTimeout(()=>{try{cp.execFileSync(process.execPath,['build.cjs']);for(const c of clients)c.write('data: reload\n\n')}catch(e){console.error(e.message)}},180)});
http.createServer((req,res)=>{
 if(req.url==='/events'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive'});clients.add(res);req.on('close',()=>clients.delete(res));return}
 const file=req.url==='/preview.mp4'?'preview.mp4':'index.html';
 let data=fs.readFileSync(path.join('dist',file));
 if(file==='index.html')data=Buffer.from(data.toString().replace('</body>',"<script>new EventSource('/events').onmessage=()=>location.reload()</script></body>"));
 res.writeHead(200,{'Content-Type':file.endsWith('.mp4')?'video/mp4':'text/html; charset=utf-8'});res.end(data);
}).listen(5173,'0.0.0.0',()=>console.log('Preview: http://localhost:5173'));
