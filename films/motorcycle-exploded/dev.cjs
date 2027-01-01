const http=require('http'),fs=require('fs'),cp=require('child_process');
const build=()=>cp.execFileSync(process.execPath,['build.cjs']);
build();let clients=new Set(),timer;
for(const dir of ['src','../../core/styles'])fs.watch(dir,()=>{clearTimeout(timer);timer=setTimeout(()=>{try{build();for(const c of clients)c.write('data: reload\n\n')}catch(e){console.error(e.message)}},200)});
http.createServer((req,res)=>{
 if(req.url==='/events'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});clients.add(res);req.on('close',()=>clients.delete(res));return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
 res.end(fs.readFileSync('dist/index.html','utf8').replace('</body>',"<script>new EventSource('/events').onmessage=()=>location.reload()</script></body>"));
}).listen(5174,'0.0.0.0',()=>console.log('http://localhost:5174'));
