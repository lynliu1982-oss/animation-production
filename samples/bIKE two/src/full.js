import {Reflector} from 'three/addons/objects/Reflector.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {configureRenderer,createAsphalt,createReflection,createLighting} from '../render/wet-street.js';
import * as THREE from 'three';
import assets from './asset-data.js';
import {makeBike} from './bike-part.js';
const W=800,H=1000,scene=new THREE.Scene();
scene.background=new THREE.Color(0x9ea48e);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setSize(W,H);configureRenderer(THREE,renderer);
document.querySelector('#stage').appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(41,W/H,.08,220);
let seed=4107;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const V=(x,y,z)=>new THREE.Vector3(x,y,z),mat=(c,r=.65,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function mesh(g,m,p=scene,cast=true,receive=true){let o=new THREE.Mesh(g,m);p.add(o);o.castShadow=cast;o.receiveShadow=receive;return o}
function box(x,y,z,a,b,c,m,p=scene){let o=mesh(new THREE.BoxGeometry(a,b,c),m,p);o.position.set(x,y,z);return o}
function rod(a,b,r,m,p=scene,r2=r){let d=b.clone().sub(a),o=mesh(new THREE.CylinderGeometry(r2,r,d.length(),12),m,p);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function torus(r,t,m,p=scene){return mesh(new THREE.TorusGeometry(r,t,8,64),m,p)}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tex(c,color=true){let t=new THREE.CanvasTexture(c);if(color)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
let maps=[];
function load(key,x,y,color=false){let t=new THREE.TextureLoader().load(assets[key]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);t.anisotropy=8;if(color)t.colorSpace=THREE.SRGBColorSpace;maps.push(t);return t}
let asphalt=createAsphalt(THREE,load);
// Extend the ground beyond the shot so the aerial view never exposes an empty background.
let groundMap=asphalt.map.clone();groundMap.repeat.set(155,155);
let groundNormal=asphalt.normalMap.clone();groundNormal.repeat.set(155,155);
let ground=mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshStandardMaterial({
 color:0x85878a,map:groundMap,normalMap:groundNormal,normalScale:new THREE.Vector2(.55,.55),roughness:.82
}),scene,false,true);ground.rotation.x=-Math.PI/2;ground.position.y=-.045;
let road=mesh(new THREE.PlaneGeometry(165,20),asphalt,scene,false,true);road.rotation.x=-Math.PI/2;road.position.set(45,0,1.5);
let reflection=createReflection(THREE,Reflector,scene,new THREE.PlaneGeometry(165,20),[45,.016,1.5]);
let paving=new THREE.MeshStandardMaterial({color:0xbdbab2,map:load('concrete_pavement-color',65,2,true),normalMap:load('concrete_pavement-normal',65,2),normalScale:new THREE.Vector2(.82,.82),roughness:.9});
box(45,.075,-5.1,168,.2,3.0,paving);box(45,.09,-3.55,168,.25,.18,mat(0x77736a,.8));
let seam=mat(0x65625c,.95);
for(let x=-39;x<130;x+=1.1)box(x,.178,-5.1,.009,.002,2.9,seam);
for(let z=-6.4;z<-3.7;z+=.8)box(45,.178,z,168,.002,.01,seam);
let hedgeMat=new THREE.MeshStandardMaterial({map:load('leaves',48,1,true),color:0x81996b,roughness:1});
box(45,1.05,-6.9,168,1.75,1.6,hedgeMat);
let hedgeTop=mesh(new THREE.PlaneGeometry(168,1.6),hedgeMat);hedgeTop.rotation.x=-Math.PI/2;hedgeTop.position.set(45,1.932,-6.9);
let sun=createLighting(THREE,HDRLoader,renderer,scene,assets.hdr);
// Broad soft tree shadows, procedurally projected on the ground.
let sc=canvas(512,512),sg=sc.getContext('2d');sg.fillStyle='rgba(0,0,0,0)';sg.fillRect(0,0,512,512);
for(let k=0;k<95;k++){let cx=rand()*512,cy=rand()*512,r=12+rand()*42;
 for(let j=0;j<160;j++){let a=rand()*6.283,d=Math.sqrt(rand())*r;sg.fillStyle='rgba(9,16,16,'+(.12+rand()*.18)+')';sg.beginPath();sg.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d,1+rand()*3,1+rand()*2,rand()*3,0,6.283);sg.fill()}}
let shadeTex=tex(sc);shadeTex.wrapS=shadeTex.wrapT=THREE.RepeatWrapping;shadeTex.repeat.set(7,1.3);
let shade=mesh(new THREE.PlaneGeometry(165,13),new THREE.MeshBasicMaterial({map:shadeTex,transparent:true,opacity:.35,depthWrite:false}),scene,false,false);shade.rotation.x=-Math.PI/2;shade.position.set(45,.012,2.2);
// Grain used by the chalk paint, not a flat solid fill.
let grain=canvas(256,256),gg=grain.getContext('2d'),gi=gg.createImageData(256,256);
for(let i=0;i<256*256;i++){let v=85+rand()*170;gi.data.set([v,v,v,255],i*4)}gg.putImageData(gi,0,0);
let grainTex=tex(grain,false);grainTex.wrapS=grainTex.wrapT=THREE.RepeatWrapping;
const palette=[0xff527e,0xffba39,0xf2e550,0x66d47d,0x61c6f1,0xa085ed];
let chalkM=palette.map(c=>new THREE.MeshStandardMaterial({color:c,map:grainTex,alphaMap:grainTex,alphaTest:.39,alphaToCoverage:true,roughness:.96,bumpMap:grainTex,bumpScale:.025,emissive:c,emissiveIntensity:.005}));
let white=mat(0xe6dfc9,.95),dark=mat(0x27333c,.7);
function chalk(c){return typeof c==='number'&&c>=0&&c<6?chalkM[c]:c}
// Textured floor drawings and labels.
function artPlane(x,z,w,h,draw,opacity=1){
 let c=canvas(1024,Math.round(1024*h/w)),g=c.getContext('2d');g.scale(c.width/w,c.height/h);draw(g,w,h);
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';
 for(let i=0;i<c.width*c.height*.10;i++){g.fillStyle='rgba(0,0,0,'+(.1+rand()*.65)+')';g.fillRect(rand()*c.width,rand()*c.height,1+rand()*2,1+rand()*2)}
 let o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(c),transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide}),scene,false,false);
 o.rotation.x=-Math.PI/2;o.position.set(x,.027,z);return o
}
function label(x,name,desc){artPlane(x,2.05,4.8,1.1,(g,w,h)=>{
 g.fillStyle='#e6dec9';g.font='500 .32px system-ui';g.fillText(name,.05,.43);
 g.fillStyle='#b8b5a7';g.font='.17px system-ui';g.fillText(desc,.06,.70);
 g.fillStyle='#96958b';g.font='.12px system-ui';g.fillText('storytold / '+name,.06,.91);
 })}
function line(g,pts,col='#e2dac4',width=.025){g.strokeStyle=col;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
function circle(g,x,y,r,col,width=.025){g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()}
function group(x,z=0){let g=new THREE.Group();scene.add(g);g.position.set(x,0,z);return g}
function stroke(points,r,m,p){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,m,p)}
function curve(points,r,m,p){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,r,8,false),m,p)}
function sphere(x,y,z,a,b,c,m,p){let o=mesh(new THREE.SphereGeometry(1,20,12),m,p);o.position.set(x,y,z);o.scale.set(a,b,c);return o}
let stations=[],motions=[],animatedStations=new Set(),sceneTime=0;
// A motion is evaluated from timeline time, so seeking is deterministic.
function motion(stationX,start,duration,apply){
 animatedStations.add(stationX);motions.push({start,duration,apply});
}
// Reveal each physical chalk mark from its first point, rather than fading
// a finished drawing in. Each segment keeps its original start point.
function drawChalk(points,r,m,parent,x,start,duration){
 let lengths=points.slice(1).map((p,i)=>p.distanceTo(points[i]));
 let total=lengths.reduce((a,b)=>a+b,0),used=0;
 lengths.forEach((len,i)=>{
  let a=points[i],b=points[i+1],dir=b.clone().sub(a).normalize();
  let o=mesh(new THREE.PlaneGeometry(r*2.6,len),new THREE.MeshBasicMaterial({
   color:m.color, map:chalkDust,transparent:true,alphaTest:.16,side:THREE.DoubleSide,depthWrite:false
  }),parent,false,false),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir);
  let from=start+duration*used/total,span=duration*len/total;used+=len;
  motion(x,from,Math.max(.025,span),p=>{
   o.visible=p>.001;o.quaternion.copy(q);o.scale.y=Math.max(.001,p);
   o.position.copy(a).addScaledVector(dir,len*p/2);
  });
 });
}
// Sparse pigment on transparent paper; the asphalt remains visible through it.
const chalkDust=(()=>{
 let c=canvas(128,256),ctx=c.getContext('2d'),im=ctx.createImageData(128,256);
 for(let y=0;y<256;y++)for(let x=0;x<128;x++){
  let i=(y*128+x)*4,edge=Math.abs(x-64)/64,n=rand();
  im.data[i]=im.data[i+1]=im.data[i+2]=225+Math.floor(rand()*30);
  im.data[i+3]=n<.22+edge**5*.65?0:Math.floor(100+rand()*155);
 }ctx.putImageData(im,0,0);return tex(c);
})();
function applyMotions(time,overview){
 sceneTime=time;
 for(let m of motions){
  let start=overview?Math.max(0,(m.start-2)*.17):m.start;
  let duration=overview?Math.max(.7,m.duration*.65):m.duration;
  m.apply(smooth(start,start+duration,time));
 }
}
// World-space rain, with short streaks and expanding impact rings on the road.
// The same clock drives both the camera view and the panoramic view.
const rainCount=1600,rainGeo=new THREE.BufferGeometry();
const rainPos=new Float32Array(rainCount*6);
rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3).setUsage(THREE.DynamicDrawUsage));
const rainMat=new THREE.LineBasicMaterial({color:0xc8d9e9,transparent:true,opacity:0,depthWrite:false});
const rainLines=new THREE.LineSegments(rainGeo,rainMat);rainLines.frustumCulled=false;scene.add(rainLines);
const drops=Array.from({length:rainCount},()=>({x:rand(),z:rand(),y:rand(),v:.7+rand()*.6}));
const ringGeo=new THREE.RingGeometry(.90,1,32);ringGeo.rotateX(-Math.PI/2);
const ringMat=new THREE.MeshBasicMaterial({color:0xc0cbd3,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide});
const rings=new THREE.InstancedMesh(ringGeo,ringMat,200);rings.frustumCulled=false;scene.add(rings);
const impacts=Array.from({length:200},()=>({x:rand(),z:rand(),phase:rand()})),ringDummy=new THREE.Object3D();
function updateWeather(time,wide,center){
 let rain=smooth(26.25,26.85,time)*(1-smooth(28.3,29.35,time));
 let wet=smooth(26.35,28.7,time);
 reflection.material.uniforms.wetLevel.value=.04+.96*wet;
 rainLines.visible=rings.visible=rain>.001;
 if(rain<=.001)return;
 let span=wide?110:18,origin=wide? -9:center-span/2;
 rainMat.opacity=.48*rain;ringMat.opacity=.48*rain;
 for(let i=0;i<rainCount;i++){
  let d=drops[i],u=(d.y+time*d.v*1.65)%1;
  let x=origin+d.x*span+u*.8,z=-3+d.z*11,y=(1-u)*7;
  let k=i*6;rainPos[k]=x;rainPos[k+1]=y;rainPos[k+2]=z;
  rainPos[k+3]=x-.025;rainPos[k+4]=y+.23*d.v;rainPos[k+5]=z;
 }
 rainGeo.attributes.position.needsUpdate=true;
 for(let i=0;i<impacts.length;i++){
  let d=impacts[i],u=(d.phase+time*(1.2+(i%5)*.12))%1;
  let r=.008+u*.19,fade=1-u;
  ringDummy.position.set(origin+d.x*span,.038+(i%3)*.0004,-3+d.z*10);
  ringDummy.scale.set(r*fade**.25,1,r*fade**.25);ringDummy.updateMatrix();rings.setMatrixAt(i,ringDummy.matrix);
 }
 rings.instanceMatrix.needsUpdate=true;
}
function station(x,name,desc,fn){let g=group(x);fn(g,x);label(x,name,desc);stations.push(g);return g}
let bike=makeBike(THREE,scene,mat,mesh,box,rod,torus,V);bike.bike.position.set(0,0,-.3);stations.push(bike.bike);
// Chalk dust thrown from the tyres during the opening.
let smokeC=canvas(128,128),sm=smokeC.getContext('2d');
for(let i=0;i<16000;i++){let x=rand()*128,y=rand()*128,r=Math.hypot(x-64,y-64)/64;
 if(r<1){sm.fillStyle='rgba(213,229,235,'+Math.max(0,(1-r)*.12)+')';sm.fillRect(x,y,1+rand()*3,1+rand()*3)}}
let smokeMap=tex(smokeC),smoke=[];
for(let i=0;i<40;i++){let o=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeMap,transparent:true,depthWrite:false,opacity:.5}));scene.add(o);smoke.push({o,phase:rand(),side:rand()-.5})}
label(0,'sculta','a headless Blender your AI can drive');
artPlane(-1.2,.9,3.2,.52,(g,w,h)=>{g.fillStyle='#91b7ff';g.font='italic .36px Georgia';g.fillText('a bicycle',.05,.39)});
station(7,'cadcraft','draw a bridge from simple geometry',(g,x)=>{
 let m=chalkM[4];let pts=[V(-1.7,.04,0),V(-1.7,1.2,0),V(-.45,1.05,0),V(.6,.40,0),V(1.75,.06,0)];
 let fillShape=new THREE.Shape();fillShape.moveTo(-1.7,.06);
 for(let v of pts.slice(1))fillShape.lineTo(v.x,v.y);
 fillShape.lineTo(-1.7,.06);
 let fillGeo=new THREE.ShapeGeometry(fillShape),uv=fillGeo.attributes.uv,po=fillGeo.attributes.position;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(po.getX(i)+1.7)/3.45,po.getY(i)/1.2);
 let fill=mesh(fillGeo,new THREE.MeshBasicMaterial({color:0x86b5e6,map:chalkDust,transparent:true,opacity:.48,side:THREE.DoubleSide,depthWrite:false}),g,false,false);
 fill.position.z=-.014;motion(x,4.62,.38,p=>{fill.visible=p>.001;fill.scale.x=Math.max(.001,p);fill.position.x=-1.7*(1-p)});
 drawChalk(pts,.035,m,g,x,3.50,.45);
 drawChalk([V(-1.7,.07,0),V(1.75,.07,0)],.025,m,g,x,3.83,.18);
 for(let i=0;i<4;i++){let xx=-1.7+i*.35;drawChalk([V(xx,.08,0),V(xx,1.2-i*.05,0),V(xx+.35,.08,0)],.023,m,g,x,3.88+i*.07,.20)}
 drawChalk([V(-1.7,.04,.35),V(1.75,.04,.35)],.018,white,g,x,4.10,.24);
 artPlane(x,.8,2.6,.45,(c)=>{c.fillStyle='#eee8d8';c.font='.29px system-ui';c.fillText('──── 1200 ────',.05,.32)});
});
function person(p,x,col,height=1.1){let m=chalkM[col],h=height;
 let head=torus(.13,.022,m,p);head.position.set(x,h+.10,0);
 stroke([V(x,h-.08,0),V(x,h*.47,0)],.021,m,p);
 stroke([V(x-.33,h*.65,0),V(x,h*.86,0),V(x+.32,h*.65,0)],.019,m,p);
 stroke([V(x-.28,.04,0),V(x,h*.47,0),V(x+.24,.04,0)],.021,m,p);
}
function rainbow(x,z,w=4){let strip=artPlane(x,z,w,.42,(g,W,H)=>{
 for(let i=0;i<6;i++){g.fillStyle=['#fa5894','#fca951','#e9e366','#72cd87','#66bce4','#9a7cdb'][i];g.fillRect(0,i*H/6,W,H/6+.006)}
});
 let starts={14:5.6,21:7.2,49:14.1,56:15.9,66:18.9,80:22.2};
 let start=starts[x];if(start!==undefined)motion(x,start,.9,p=>{
  strip.scale.x=Math.max(.001,p);strip.position.x=x-w*(1-p)/2;
  strip.visible=p>.001;
 });
}
station(14,'hairline','line figures that follow your pointer',(g,x)=>{
 for(let i=0;i<5;i++){let a=new THREE.Group();g.add(a);a.position.set(-1.25+i*.62,0,0);a.rotation.y=(i-2)*.13;person(a,0,[5,0,4,2,5][i],.9+rand()*.18);motion(x,4.90+i*.08,.65,p=>{a.rotation.x=(1-p)*1.42})}
 rainbow(x,-.9,4.6);
 artPlane(x,-1.65,4.4,.75,(c,w,h)=>{for(let i=0;i<12;i++){let xx=.2+rand()*4,yy=.12+rand()*.48;circle(c,xx,yy,.07,['#f898bb','#b0df9d','#a7b9ff'][i%3],.016)}});
});
function panel(p,x,y,z,w,h,col){let m=chalkM[col];let o=box(x,y,z,w,.025,h,mat(palette[col],.95),p);o.rotation.x=0;return o}
station(21,'oil-ui','expressive UI components',(g,x)=>{
 rainbow(x,-1,4.6);
 for(let i=0;i<3;i++){
  let card=new THREE.Group();g.add(card);card.position.set((i-1)*1.05,.045,-.4);
  let m=chalkM[[2,1,5][i]];
  stroke([V(-.4,0,0),V(.4,0,0),V(.4,0,1.25),V(-.4,0,1.25),V(-.4,0,0)],.022,m,card);
  for(let j=0;j<4;j++)rod(V(-.28,.01,.2+j*.24),V(.17+(j%2)*.1,.01,.2+j*.24),.016,m,card);
  motion(x,7.3+i*.22,1.05,p=>{card.rotation.x=-Math.PI*.46*p});
 }
});
// Solid, beveled chalk letters. The faces use diagonal wax/chalk strokes,
// while the darker extruded edges and ground pigment remain separate.
station(28,'bang-motion','kinetic typography in code',(g)=>{
 const glyphs={
  S:[['M',.94,.83],['C',.80,1.05,.28,1.06,.10,.83],['C',-.02,.65,.05,.47,.34,.40],['L',.62,.33],['C',.77,.28,.64,.15,.48,.17],['C',.33,.17,.23,.25,.14,.33],['L',.00,.12],['C',.19,-.06,.69,-.07,.90,.12],['C',1.10,.34,.98,.56,.69,.63],['L',.40,.70],['C',.25,.75,.38,.86,.54,.84],['C',.66,.84,.76,.79,.83,.73],['Z']],
  U:[['M',.02,1],['L',.29,1],['L',.29,.34],['C',.29,.12,.71,.12,.71,.34],['L',.71,1],['L',.98,1],['L',.98,.30],['C',.98,-.10,.02,-.10,.02,.30],['Z']],
  M:[['M',0,0],['L',0,1],['L',.29,1],['L',.50,.50],['L',.71,1],['L',1,1],['L',1,0],['L',.74,0],['L',.74,.57],['L',.55,.14],['L',.45,.14],['L',.26,.57],['L',.26,0],['Z']],
  E:[['M',0,0],['L',0,1],['L',.96,1],['L',.96,.79],['L',.29,.79],['L',.29,.61],['L',.82,.61],['L',.82,.40],['L',.29,.40],['L',.29,.21],['L',.98,.21],['L',.98,0],['Z']],
  R:[['M',0,0],['L',0,1],['L',.56,1],['C',1.03,1,1.09,.52,.74,.43],['L',1,0],['L',.68,0],['L',.45,.39],['L',.29,.39],['L',.29,0],['Z']]
 };
 function path(cmd,w,h,dx=0,dy=0,Path=THREE.Shape){
  let sh=new Path();
  for(let [op,...v] of cmd){
   let pt=[];for(let j=0;j<v.length;j+=2)pt.push(dx+v[j]*w,dy+v[j+1]*h);
   if(op==='M')sh.moveTo(...pt);else if(op==='L')sh.lineTo(...pt);
   else if(op==='C')sh.bezierCurveTo(...pt);else sh.closePath();
  }return sh;
 }
 let rs=91317;function rnd(){rs=(rs*1664525+1013904223)>>>0;return rs/4294967296}
 let colors=['#f34b8d','#ff9425','#f1dd26','#ef4c95','#ff9825','#f1df32'];
 for(let [i,ch] of [...'SUMMER'].entries()){
  let w=.57,h=.94,shape=path(glyphs[ch],w,h,-w/2,0);
  if(ch==='R')shape.holes.push(path([['M',.29,.60],['L',.52,.60],['C',.75,.60,.75,.81,.52,.81],['L',.29,.81],['Z']],w,h,-w/2,0,THREE.Path));
  let c=canvas(256,384),ctx=c.getContext('2d');
  ctx.fillStyle=colors[i];ctx.fillRect(0,0,256,384);
  // Broad diagonal strokes first, then broken fine chalk grain.
  for(let j=0;j<135;j++){
   let x=rnd()*330-40,y=rnd()*440-30;
   ctx.strokeStyle=j%4===0?'rgba(255,249,183,.75)':'rgba(255,231,171,.42)';
   ctx.lineWidth=2+rnd()*9;ctx.beginPath();ctx.moveTo(x,y);
   ctx.lineTo(x+15+rnd()*40,y+22+rnd()*50);ctx.stroke();
  }
  for(let j=0;j<24000;j++){
   ctx.fillStyle=j%3===0?'rgba(255,252,210,.32)':'rgba(68,42,34,.18)';
   ctx.fillRect(rnd()*256,rnd()*384,.5+rnd()*2,.5+rnd()*2);
  }
  let faceTex=tex(c);let face=new THREE.MeshStandardMaterial({
   map:faceTex,roughness:.93,bumpMap:faceTex,bumpScale:.009
  });
  let side=new THREE.MeshStandardMaterial({color:colors[i],map:grainTex,
   roughness:.94,bumpMap:grainTex,bumpScale:.008});
  side.color.multiplyScalar(.66);
  let geo=new THREE.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:true,bevelThickness:.013,
   bevelSize:.012,bevelSegments:2,curveSegments:16});
  let uv=geo.attributes.uv,pos=geo.attributes.position;
  for(let group of geo.groups)if(group.materialIndex===0){
   for(let k=group.start;k<group.start+group.count;k++)uv.setXY(k,(pos.getX(k)+w/2)/w,pos.getY(k)/h);
  }
  uv.needsUpdate=true;
  let letter=new THREE.Group();g.add(letter);letter.position.set((i-2.5)*.65,.022,0);
  let body=new THREE.Mesh(geo,[face,side]);body.castShadow=body.receiveShadow=true;letter.add(body);
  // Thin pigment left on the asphalt, not a black duplicate shadow.
  let stamp=canvas(128,192),sctx=stamp.getContext('2d');
  sctx.font='900 145px Impact, Arial Black, sans-serif';sctx.textAlign='center';
  sctx.fillStyle=colors[i];sctx.fillText(ch,64,147);
  sctx.globalCompositeOperation='destination-out';
  for(let k=0;k<5000;k++)sctx.fillRect(rnd()*128,rnd()*192,1+rnd()*2,1);
  let mark=mesh(new THREE.PlaneGeometry(.64,.86),new THREE.MeshBasicMaterial({
   map:tex(stamp),transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide
  }),g,false,false);
  mark.rotation.x=-Math.PI/2;mark.position.set((i-2.5)*.65,.027,.59);
  motion(28,8.92+i*.13,.82,p=>{
   letter.rotation.x=(1-p)*Math.PI/2-.08*Math.sin(Math.PI*p);
   letter.position.y=.022+Math.sin(p*Math.PI)*(.10+i*.065);
   mark.material.opacity=.32*p;
  });
  // Short, warm chalk puffs at the foot of each rising letter.
  for(let j=0;j<7;j++){
   let puff=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeMap,color:0xffda8b,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
   g.add(puff);let dx=(rnd()-.5)*.46,dz=(rnd()-.5)*.32;
   motion(28,9.45+i*.16,1.12,p=>{
    puff.visible=p>.001&&p<.999;
    puff.position.set((i-2.5)*.65+dx*(.5+p),.05+Math.sin(p*Math.PI)*.13,.19+dz+p*.16);
    let r=.09+p*.26;puff.scale.set(r,r*.75,1);
    puff.material.opacity=Math.sin(p*Math.PI)*.34;
   });
  }
 }
 // Preserve the deterministic random stream used by the rest of the sample.
 for(let j=0;j<54000;j++)rand();
});
station(35,'bang-motion','kinetic typography in code',(g)=>{
 let m=[chalkM[4],chalkM[2],white];
 let a=V(0,1.5,0),b=V(.66,.65,0),c=V(0,.08,0),d=V(-.66,.65,0),mid=V(0,.65,.2);
 for(let [i,pts] of [[0,[a,mid,d,a]],[1,[mid,b,c,mid]],[2,[a,b,c,d,a]]])stroke(pts,.032,m[i],g);
 curve([c,V(-.1,-.0,.6),V(.3,.02,1.2),V(.1,.02,1.8)],.014,chalkM[1],g);
});
station(42,'awesome-design-md','design guidelines as readable text',(g,x)=>{
 // Original frame 12.5s: outlined DESIGN.md page and three colored tags, not a bar chart.
 let page=artPlane(x,0,3.35,1.85,(c,w,h)=>{
  c.strokeStyle='#ded8c9';c.lineWidth=.035;c.lineJoin='round';c.beginPath();
  c.moveTo(.12,.12);c.lineTo(1.30,.12);c.lineTo(1.55,.37);c.lineTo(1.55,1.67);c.lineTo(.12,1.67);c.closePath();c.stroke();
  line(c,[[1.30,.12],[1.30,.37],[1.55,.37]],'#ded8c9',.025);
  c.fillStyle='#e7dfcd';c.font='bold .18px monospace';c.fillText('DESIGN.md',.23,.48);
  for(let [i,col] of ['#f2bb50','#74ce87','#e875c8'].entries()){
   let y=.38+i*.47;c.strokeStyle=col;c.lineWidth=.032;c.beginPath();
   c.ellipse(2.45,y,.67,.20,0,0,Math.PI*2);c.stroke();
   c.fillStyle=col;c.font='italic .24px Georgia';c.fillText(['Bakery','Books','Flowers'][i],1.94,y+.07);
  }
 });
 motion(x,11.8,.85,p=>{page.material.opacity=Math.max(.001,p)});
});
function textureCanvas(w,h,paint){let c=canvas(w,h),ctx=c.getContext('2d');paint(ctx,w,h);return tex(c)}
function petalTexture(){return textureCanvas(256,512,(c,w,h)=>{
 let grad=c.createLinearGradient(0,h,0,0);
 grad.addColorStop(0,'#a95b08');grad.addColorStop(.30,'#e7a10c');grad.addColorStop(.72,'#ffc829');grad.addColorStop(1,'#ffdb56');
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 for(let i=0;i<75;i++){
  let xx=rand()*w;c.beginPath();c.moveTo(w/2+(xx-w/2)*.18,h);
  c.bezierCurveTo(xx,h*.65,xx+rand()*10-5,h*.25,xx,0);
  c.strokeStyle=i%3?'rgba(145,82,0,.16)':'rgba(255,243,140,.32)';c.lineWidth=.5+rand()*1.7;c.stroke();
 }
 for(let i=0;i<18000;i++){c.fillStyle=rand()<.5?'rgba(255,248,173,.08)':'rgba(125,66,0,.07)';c.fillRect(rand()*w,rand()*h,1,1)}
})}
function leafTexture(){return textureCanvas(256,512,(c,w,h)=>{
 let gr=c.createLinearGradient(0,h,w,0);gr.addColorStop(0,'#294b20');gr.addColorStop(.5,'#5d9139');gr.addColorStop(1,'#86aa49');c.fillStyle=gr;c.fillRect(0,0,w,h);
 c.strokeStyle='rgba(190,209,109,.7)';c.lineWidth=4;c.beginPath();c.moveTo(w/2,h);c.lineTo(w/2,0);c.stroke();
 for(let j=1;j<15;j++)for(let side of [-1,1]){
  let yy=j*h/15;c.beginPath();c.moveTo(w/2,yy+35);c.quadraticCurveTo(w/2+side*55,yy,w/2+side*120,yy-36);
  c.strokeStyle='rgba(176,196,93,.38)';c.lineWidth=1.6;c.stroke();
 }
 for(let i=0;i<16000;i++){c.fillStyle='rgba(32,67,18,.07)';c.fillRect(rand()*w,rand()*h,2,2)}
})}
function curvedBlade(length,width,bend,serrate=0){
 let pos=[],uv=[],idx=[],rows=24,cols=8;
 for(let i=0;i<=rows;i++){let v=i/rows;
  let shape=Math.pow(Math.sin(Math.PI*v),.72)*(1+serrate*(i%2?1:-1));
  for(let j=0;j<=cols;j++){let u=j/cols*2-1;
   pos.push(u*width*shape,v*length,bend*Math.sin(Math.PI*v)-.035*u*u*shape+.008*Math.cos(u*17)*shape);
   uv.push(j/cols,v);
   if(i<rows&&j<cols){let k=i*(cols+1)+j;idx.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1)}
  }
 }
 let g=new THREE.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
station(49,'p5.js','creative coding for everyone',(g,x)=>{
 let stalk=new THREE.Group();g.add(stalk);
 let green=new THREE.MeshStandardMaterial({color:0x567c30,roughness:.92});
 curve([V(0,0,0),V(.035,.55,0),V(-.03,1.05,0),V(-.08,1.43,0)],.035,green,stalk);
 let leafMap=leafTexture(),lm=new THREE.MeshStandardMaterial({map:leafMap,bumpMap:leafMap,bumpScale:.006,side:THREE.DoubleSide,roughness:.9});
 for(let side of [-1,1]){
  let leaf=mesh(curvedBlade(.55,.16,.07,.07),lm,stalk);
  leaf.position.set(0,.48+(side+1)*.10,0);leaf.rotation.y=side*.25;
  motion(x,14.40+(side+1)*.05,.45,p=>{leaf.scale.setScalar(Math.max(.001,p));leaf.rotation.z=side*(.15+.95*p)});
 }
 let head=new THREE.Group();stalk.add(head);head.position.set(-.08,1.43,0);head.rotation.x=-.24;head.rotation.z=.08;
 let petalMap=petalTexture(),pm=new THREE.MeshStandardMaterial({map:petalMap,bumpMap:petalMap,bumpScale:.004,side:THREE.DoubleSide,roughness:.88,metalness:0,emissive:0x3c2400,emissiveIntensity:.08});
 let petalGeo=curvedBlade(.46,.105,.065,.018),innerGeo=curvedBlade(.34,.083,.045,.012);
 for(let ring=0;ring<2;ring++){
  let count=ring?15:22;
  for(let i=0;i<count;i++){
   let ang=(i+(ring?.5:0))*Math.PI*2/count;
   let hinge=new THREE.Group();head.add(hinge);hinge.rotation.z=ang;
   let petal=mesh(ring?innerGeo:petalGeo,pm,hinge);
   petal.position.y=ring?.13:.15;petal.position.z=ring?.045:0;
   let len=1+(rand()-.5)*.15;petal.scale.y=len;
   motion(x,14.65+ring*.10+i*.006,.35,p=>{hinge.scale.setScalar(Math.max(.001,p));hinge.rotation.z=ang+(1-p)*.15});
  }
 }
 let diskMat=new THREE.MeshStandardMaterial({color:0x704017,roughness:.94});
 sphere(0,0,.06,.215,.215,.10,diskMat,head);
 let seedGeo=new THREE.SphereGeometry(1,6,4),seedMat=new THREE.MeshStandardMaterial({roughness:.9});
 let seeds=new THREE.InstancedMesh(seedGeo,seedMat,420),dummy=new THREE.Object3D();
 for(let i=0;i<420;i++){
  let r=.20*Math.sqrt((i+.5)/420),a=i*2.399963,xx=r*Math.cos(a),yy=r*Math.sin(a);
  dummy.position.set(xx,yy,.06+.10*Math.sqrt(Math.max(0,1-r*r/.046)));
  dummy.rotation.set(0,0,a+.5);dummy.scale.set(.008,.012,.009);dummy.updateMatrix();seeds.setMatrixAt(i,dummy.matrix);
  seeds.setColorAt(i,new THREE.Color().setHSL(.075+rand()*.035,.65,.15+rand()*.17));
 }
 head.add(seeds);
 motion(x,14.28,.62,p=>{stalk.scale.y=Math.max(.001,p)});
});
station(56,'filmcraft','a free video editor, written from scratch',(g,x)=>{
 rainbow(x,-1.2,4.5);
 for(let i=0;i<3;i++){
  let card=new THREE.Group();g.add(card);card.position.set((i-1)*1.18,.045,-.4);
  let m=chalkM[4];
  stroke([V(-.48,0,0),V(.48,0,0),V(.48,0,.92),V(-.48,0,.92),V(-.48,0,0)],.032,m,card);
  box(0,.015,.46,.78,.025,.68,mat(0x83b8d1,.9),card);
  motion(x,15.9+i*.16,1.1,p=>{card.rotation.x=-p*Math.PI*.42});
 }
});
station(73,'tldraw','draw an app: it becomes real',(g)=>{
 let m=chalkM[3];stroke([V(-1.6,.04,-.9),V(1.6,.04,-.9),V(1.6,.04,.9),V(-1.6,.04,.9),V(-1.6,.04,-.9)],.035,m,g);
 for(let r=.08;r<.72;r+=.085){let o=torus(r,.016,white,g);o.rotation.x=-Math.PI/2;o.position.set(-.65,.055,0)}
 sphere(.78,.08,0,.24,.04,.24,chalkM[0],g);rod(V(.36,.06,.58),V(1.28,.06,.58),.025,chalkM[4],g);
});
station(66,'matter-js','real-time physics in the browser',(g,x)=>{
 artPlane(x,0,3.7,2.6,(c,w,h)=>{
  for(let i=0;i<8;i++){let xx=1.12+([0,1,1,2,3,3,4,5][i]%3-1)*.72,yy=.12+i*.29;
   c.strokeStyle='#e6dfcc';c.lineWidth=.035;c.strokeRect(xx,yy,.64,.28);c.fillStyle='#e6dfcc';c.font='.20px system-ui';c.fillText(String(i+1),xx+.08,yy+.22);
  }
 });rainbow(x,-1.55,4.2);
});
station(61,'HyperFrames','time-based HTML video',(g,x)=>{
 let code=artPlane(x,0,3.6,2.0,(c,w,h)=>{
  c.fillStyle='#e8e1cf';c.font='italic .35px Georgia';c.fillText('Summer',.15,.42);
  c.font='.26px monospace';c.fillText('<div class="sun">',.15,.91);
  c.fillText('H',.15,1.73);
  line(c,[[.14,1.30],[3.4,1.30]],'#e3dccb',.02);
  for(let i=0;i<20;i++){c.fillStyle=['#f06189','#f4b13b','#e3db55','#71d288'][Math.floor(i/5)%4];c.fillRect(2.1+i*.06,.10,.045,.08+i*.004)}
 });
 motion(x,17.55,.7,p=>{code.material.opacity=Math.max(.001,p)});
});
station(80,'anatomy','isometric cutaways of real machines',(g)=>{
 box(0,.65,0,2.7,.88,.95,mat(0xb9578e,.78),g);
 box(-.25,1.16,0,2.2,.15,1.07,mat(0xf1debd,.9),g);
 box(.99,.95,0,.68,.55,.91,mat(0x8c75af,.9),g);
 box(-.35,.85,.493,1.13,.45,.035,mat(0x78bfc5,.82),g);
 box(-.35,.57,.62,1.3,.07,.31,chalkM[2],g);
 for(let x of [-.91,.92]){let w=torus(.23,.065,dark,g);w.position.set(x,.23,.46);let h=torus(.10,.03,white,g);h.position.set(x,.23,.51)}
 rod(V(0,1.25,0),V(0,1.52,0),.055,white,g);sphere(0,1.65,0,.17,.18,.17,chalkM[0],g);
 for(let i=0;i<8;i++)box(-.88+i*.17,.99,.67,.17,.045,.38,mat(i%2?0xd5e8c2:0xf2a1c0,.93),g);
 box(1.01,.98,.47,.44,.29,.026,mat(0x8bc5d8,.35,.15),g);
 let cone=mesh(new THREE.ConeGeometry(.13,.34,16),mat(0xcc9152,.95),g);cone.position.set(0,1.52,0);cone.rotation.z=Math.PI;
 for(let i=0;i<4;i++)sphere(-.77+i*.26,.70,.65,.10,.10,.10,chalkM[i],g);
});
station(86,'Remotion','make videos with React',(g,x)=>{
 artPlane(x,0,3.1,2.8,(c,w,h)=>{
  for(let i=0;i<5;i++){let yy=.12+i*.50;
   c.strokeStyle='#e7dfcc';c.lineWidth=.035;c.strokeRect(.15,yy,.72,.43);
   c.fillStyle='#e7dfcc';c.font='bold .25px system-ui';c.fillText(['1','2','3','…','90'][i],.23,yy+.31);
   line(c,[[.52,yy+.16],[.76,yy+.22],[.53,yy+.30],[.59,yy+.22],[.76,yy+.22]],'#a3c9ef',.02);
  }
 });
 let geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute([0,.35,.2, -.45,.12,-.28, 0,.2,-.10, .45,.12,-.28],3));
 geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
 let plane=mesh(geo,new THREE.MeshStandardMaterial({color:0xe8f0ff,side:THREE.DoubleSide,roughness:.85}),g);
});
station(93,'logo-design-skill','a fresh identity for every idea',(g,x)=>{
 let lemon=sphere(-.2,.38,0,.55,.31,.32,chalkM[2],g);
 sphere(-.74,.38,0,.09,.09,.09,chalkM[1],g);
 sphere(.34,.38,0,.10,.08,.08,chalkM[2],g);
 let leaf=sphere(.36,.68,0,.30,.055,.13,chalkM[3],g);leaf.rotation.z=.55;
 artPlane(x,0,4,1.5,(c,w,h)=>{
  c.fillStyle='#e6d47a';c.font='italic .65px Georgia';c.fillText('Lemonade',.15,1.05);
  c.strokeStyle='#ebd35a';c.lineWidth=.035;c.beginPath();c.ellipse(3.17,.50,.38,.23,-.3,0,6.283);c.stroke();
 });
});
// Scatter chalk doodles along the edge, as in the reference.
for(let i=0;i<28;i++){let x=10+i*2.9;
 artPlane(x,-2.35,.65,.55,(g,w,h)=>{let col=['#ffc854','#84e3a0','#f78aaf','#82c9ff'][i%4];let pts=[];
 for(let j=0;j<65;j++){let a=j*.19,r=.008+j*.0032;pts.push([w/2+Math.cos(a)*r,h/2+Math.sin(a)*r])}line(g,pts,col,.018)});
}
// End card is a separate 2D layer, like the original.
const end=document.querySelector('#end'),eg=end.getContext('2d');end.width=800;end.height=1000;
eg.fillStyle='#25211b';eg.fillRect(0,0,800,1000);eg.fillStyle='#e9e4d3';eg.font='italic bold 80px Georgia';eg.fillText('15 repos.',210,128);
let names=['sculta','tldraw','anatomy','matter-js','hairline','p5.js','logo-design-skill','bang-motion','filmcraft','Manim','awesome-design-md','cadcraft','oil-ui','Remotion','HyperFrames'];
eg.font='bold 34px system-ui';names.forEach((n,i)=>{let y=193+i*47;eg.fillStyle=['#e7dba1','#e4dcc8','#dfb4c3','#c8dbb0'][i%4];eg.fillText(String(i+1).padStart(2,'0')+'  '+n,220,y)});
eg.fillStyle='#d2bd7d';eg.font='23px system-ui';eg.fillText('All 15 links are in the post',220,944);
const keys=[[0,0],[3.55,0],[4.4,7],[5.7,14],[6.8,14],[8.2,21],[9.2,28],[10,28],[11,35],[12.5,42],[14.3,49],[15.2,49],[16.8,56],[18,61],[19.7,66],[21.5,73],[23.3,80],[24.8,86],[26,93],[27.8,93],[29.5,70],[30.6,45],[34.8,45]];
// Camera observations at the same source time codes; interpolated between anchors.
const cameraKeys=[[0,1.1,4.7,5.9,-.40],[3.55,1.1,4.7,5.9,-.40],[4.4,1.8,3.8,4.8,.30],[5.7,1.1,3.7,4.9,-.12],[6.8,1.1,3.7,4.9,-.12],[8.2,1.4,4.4,5.4,.10],[9.2,0,1.65,4.85,-.025],[10,0,1.65,4.85,-.025],[11,1.7,3.8,4.7,.25],[12.5,1.4,4.0,5.0,-.20],[14.3,0,3.3,4.4,0],[15.2,0,3.3,4.4,0],[16.8,1.2,4.4,5.5,-.18],[18,1.5,4.6,5.8,-.10],[19.7,1.2,4.4,5.1,-.12],[21.5,1.3,3.6,4.7,-.10],[23.3,0,3.0,4.0,0],[24.8,1.1,4.0,4.8,-.10],[26,1.1,4.2,5.0,-.08],[27.8,1.1,6.0,7.5,-.12]];
function cameraAt(t){
 let k=0;while(k<cameraKeys.length-2&&t>cameraKeys[k+1][0])k++;
 let a=cameraKeys[k],b=cameraKeys[k+1],u=smooth(a[0],b[0],t);
 return a.slice(1).map((v,i)=>v+(b[i+1]-v)*u);
}
function sample(t){let k=0;while(k<keys.length-2&&t>keys[k+1][0])k++;
 let [a,x]=keys[k],[b,y]=keys[k+1],u=Math.max(0,Math.min(1,(t-a)/(b-a)));
 let prev=keys[Math.max(0,k-1)],next=keys[Math.min(keys.length-1,k+2)];
 let m0=(y-prev[1])/(b-prev[0]||1)*(b-a),m1=(next[1]-x)/(next[0]-a||1)*(b-a);
 if(x===y)m0=m1=0;
 return (2*u**3-3*u*u+1)*x+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*y+(u**3-u*u)*m1;
}
function smooth(a,b,t){let u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
let panorama=false,panPlaying=false,panTime=0;
const panCamera=new THREE.OrthographicCamera(-55,55,18.333,-18.333,.1,400);
panCamera.position.set(46,58,68);panCamera.lookAt(46,0,0);panCamera.rotateZ(-.12);
function setPan(on){
 panorama=!!on;
 if(panorama){panTime=0;panPlaying=true;playing=false;document.querySelector('#pan-play').textContent='暂停全景动效'}
 else {panPlaying=false}
 document.body.classList.toggle('panorama',panorama);
 renderer.setSize(panorama?1500:800,panorama?500:1000,false);
 renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
 let extent=panorama?65:13;
 Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent});
 sun.shadow.camera.updateProjectionMatrix();
 document.querySelector('#pan-toggle').textContent=panorama?'切换镜头预览':'返回全景总览';
 render(t);
}
window.setPan=setPan;
const zoomControl=document.querySelector('#pan-zoom'),positionControl=document.querySelector('#pan-position');
function adjustPan(){
 let z=+zoomControl.value,offset=+positionControl.value*(55-55/z);
 panCamera.position.set(46+offset,58,68);panCamera.lookAt(46+offset,0,0);panCamera.rotateZ(-.12);
 panCamera.zoom=z;panCamera.updateProjectionMatrix();
 document.querySelector('#zoom-label').textContent=z.toFixed(1)+'×';
 if(panorama)render(t);
}
zoomControl.oninput=adjustPan;positionControl.oninput=adjustPan;

function render(t){
 if(panorama){
  stations.forEach(g=>{g.visible=true;g.scale.y=1});
  applyMotions(panTime,false);updateWeather(panTime,true,46);
  bike.bike.position.x=0;for(let w of bike.wheels)w.rotation.z=0;
  for(let p of smoke)p.o.visible=false;
  sun.position.set(75,65,-43);sun.target.position.set(46,0,0);sun.intensity=3*look.sun;
  end.style.display='none';document.querySelector('#seek').value=t;
  document.querySelector('#clock').textContent='全景总览 · '+panTime.toFixed(1)+' / 34.8 s';
  renderer.render(scene,panCamera);return;
 }
 let x=sample(t),wide=smooth(27.3,30.2,t),intro=1-smooth(0,2.5,t);
 let arrivals=new Map([[7,3.6],[14,5.7],[21,7.6],[28,9.1],[35,10.7],[42,12.1],[49,14.3],[56,16.2],[61,17.8],[66,19.2],[73,20.8],[80,22.5],[86,24.1],[93,26.0]]);
 stations.forEach(g=>{let a=arrivals.get(g.position.x);if(a!==undefined){let q=smooth(a-.6,a+.35,t);g.visible=q>.001;g.scale.y=animatedStations.has(g.position.x)?1:Math.max(.001,q)}});
 bike.bike.position.x=Math.min(1.3,t*.5);for(let w of bike.wheels)w.rotation.z=-t*1.3/.416;
 for(let p of smoke){let u=(t*1.7+p.phase)%1;
 p.o.visible=t<2.7;p.o.position.set(bike.bike.position.x-.68-u*.8,.04+Math.sin(u*Math.PI)*.24,-.3+p.side*u*.5);
 let r=.06+u*.35;p.o.scale.set(r,r,1);p.o.material.opacity=(1-u)*.7*(1-smooth(2.1,2.7,t));
 }
 let close=1-smooth(0,1.9,t);
 let [dx,cy,cz,roll]=cameraAt(t);let pos=V(x+dx,cy,cz);
 let target=V(x,.22,.28);target.y+=.55*smooth(13.9,14.5,t)*(1-smooth(15.4,16.1,t));
 let follow=bike.bike.position.x*(1-smooth(2.5,3.6,t));pos.x+=follow;target.x+=follow;
 // Source review 0.8s: chalk lettering; 1.5s: close wheel/splash; 2.5s: full bike.
 let introBlend=1-smooth(2.55,3.65,t);
 if(introBlend>0){
  let k=smooth(.80,1.50,t), k2=smooth(1.50,2.55,t);
  let ip=V(-1.55,.53,1.8).lerp(V(1.4,.70,1.2),k).lerp(V(3.0,2.3,3.7),k2);
  let it=V(-1.95,.015,.9).lerp(V(.65,.28,-.3),k).lerp(V(1.15,.45,-.3),k2);
  pos.lerp(ip,introBlend);target.lerp(it,introBlend);
 }
 // Match the original SUMMER shot: low angle, entire word and pavement visible.
 let summer=smooth(8.45,9.20,t)*(1-smooth(10.75,11.55,t));
 pos.lerp(V(26.8+(t-9.5)*.55,1.65,4.85),summer);
 target.lerp(V(28.0,.02,.25),summer);

 let overview=new THREE.PerspectiveCamera(48,W/H,.08,220);
 overview.position.set(76,30,19);overview.up.set(1,0,0);overview.lookAt(72,0,0);overview.rotateZ(-.12);
 camera.position.copy(pos);camera.lookAt(target);
 camera.rotateZ(roll*(1-wide));
 camera.position.lerp(overview.position,wide);camera.quaternion.slerp(overview.quaternion,wide);
 camera.fov=41+7*wide+5*summer;camera.updateProjectionMatrix();
 let wet=smooth(26.35,28.7,t);
 asphalt.clearcoat=.06+.69*wet;asphalt.clearcoatRoughness=.48-.32*wet;
 asphalt.roughness=.88-.40*wet;asphalt.metalness=.01+.03*wet;
 sun.position.set(x-6,14,-9);sun.intensity=(2.35+.65*wet)*look.sun;sun.target.position.set(x,0,0);
 applyMotions(t,false);updateWeather(t,false,x);
 end.style.opacity=String(smooth(30.7,31.8,t));end.style.display=t>=30.7?'block':'none';
 document.querySelector('#seek').value=t;document.querySelector('#clock').textContent=t.toFixed(2)+' / 34.80 s';
 renderer.render(scene,camera);
}
const look={sun:1,environment:1,reflection:1,roughness:.48,shadow:.35,exposure:.94,paintRoughness:.21};
window.getLook=()=>({...look});
window.setLook=(values)=>{
 const limits={sun:[0,3],environment:[0,3],reflection:[0,4],roughness:[.05,1],shadow:[0,.9],exposure:[.3,2],paintRoughness:[.03,1]};
 for(const k of Object.keys(limits)){let v=Number(values[k]);if(Number.isFinite(v))look[k]=Math.min(limits[k][1],Math.max(limits[k][0],v))}
 scene.environmentIntensity=.38*look.environment;asphalt.roughness=look.roughness;
 reflection.material.uniforms.strength.value=look.reflection;shade.material.opacity=look.shadow;
 renderer.toneMappingExposure=look.exposure;
 bike.blue.roughness=look.paintRoughness;bike.blueHi.roughness=look.paintRoughness;
 render(t);return {...look};
};
let t=0,playing=false,last=performance.now();
const seek=document.querySelector('#seek'),play=document.querySelector('#play');
play.onclick=()=>{if(panorama)setPan(false);if(t>=34.8)t=0;playing=!playing;play.textContent=playing?'暂停':'播放'};
seek.oninput=()=>{playing=false;play.textContent='播放';t=+seek.value;if(panorama)setPan(false);else render(t)};
let notes=[];document.querySelector('#add').onclick=()=>{let v=document.querySelector('#note').value.trim();if(!v)return;notes.push([t.toFixed(2),v]);let li=document.createElement('li');li.textContent=t.toFixed(2)+'s '+v;document.querySelector('#notes').appendChild(li);document.querySelector('#note').value=''};
document.querySelector('#copy').onclick=async()=>{let s=notes.map(n=>n[0]+'s '+n[1]).join('\n');try{await navigator.clipboard.writeText(s)}catch{document.querySelector('#note').value=s;document.querySelector('#note').select()}};
document.querySelector('#pan-toggle').onclick=()=>{playing=false;play.textContent='播放';setPan(!panorama)};
document.querySelector('#pan-play').onclick=()=>{
 if(!panorama)return;
 if(panTime>=34.8)panTime=0;
 panPlaying=!panPlaying;document.querySelector('#pan-play').textContent=panPlaying?'暂停全景动效':'播放全景动效';render(t);
};
function tick(now){
 let dt=Math.max(0,Math.min(.25,(now-last)/1000));
 if(panorama&&panPlaying){
  panTime=Math.min(34.8,panTime+dt);
  if(panTime>=34.8){panPlaying=false;document.querySelector('#pan-play').textContent='重播全景动效'}
  render(t);
 }else if(playing){
  t=Math.min(34.8,t+dt);if(t>=34.8){playing=false;play.textContent='播放'}render(t)
 }
 last=now;requestAnimationFrame(tick)
}
function ready(){if(maps.every(t=>t.image&&t.image.complete&&t.image.naturalWidth)){window.renderAt=render;window.renderer=renderer;window.sceneReady=true;setPan(false);playing=false;play.textContent='播放';last=performance.now();requestAnimationFrame(tick)}else setTimeout(ready,50)}ready();

