const fs=require('fs');
require('esbuild').build({entryPoints:['src/full.js'],bundle:true,minify:true,format:'iife',write:false}).then(r=>{
 const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
 fs.writeFileSync('demo/index.html',fs.readFileSync('demo/shell.html','utf8').replace('/*__BUNDLE__*/',()=>js));
}).catch(e=>{console.error(e);process.exitCode=1});
