const fs=require('fs'),path=require('path');
fs.mkdirSync('dist',{recursive:true});
const js=require('esbuild').buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',write:false}).outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
fs.writeFileSync('dist/index.html',fs.readFileSync('src/template.html','utf8').replace('/*__BUNDLE__*/',()=>js));
