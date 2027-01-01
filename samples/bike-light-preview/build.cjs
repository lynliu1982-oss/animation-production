const fs=require('fs');
require('esbuild').buildSync({entryPoints:['src/full.js'],bundle:true,minify:true,format:'iife',outfile:'dist/scene.js'});
const js=fs.readFileSync('dist/scene.js','utf8').replace(/<\/script/gi,'<\\/script');
const shell=fs.readFileSync('src/template.html','utf8');
fs.writeFileSync('dist/index.html',shell.replace('/*__BUNDLE__*/',js));
fs.copyFileSync('media/preview.mp4','dist/preview.mp4');
fs.unlinkSync('dist/scene.js');
