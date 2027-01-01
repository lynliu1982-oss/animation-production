import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {configureRenderer,createAsphalt,createLighting,createReflection} from '../../../samples/bike-light-preview/render/wet-street.js';
import assets from '../../../samples/bike-light-preview/src/asset-data.js';
import {makeMotorcycle} from './motorcycle.js';

const W=1000,H=680,scene=new T.Scene(),V=(x,y,z)=>new T.Vector3(x,y,z);
scene.background=new T.Color(0x9ea48e);scene.fog=new T.FogExp2(0x9ea48e,.023);
let renderer;
try {renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});}
catch(e){document.querySelector('#error').textContent='此浏览器无法启动 WebGL，请使用支持 WebGL 的 Safari 或 Chrome。';throw e}
renderer.setSize(W,H);configureRenderer(T,renderer);
document.querySelector('#stage').append(renderer.domElement);
const camera=new T.PerspectiveCamera(38,W/H,.05,100);
const pending=[];
function load(key,x,y,color=false) {
 const tex=new T.TextureLoader().load(assets[key],()=>{},undefined,()=>{document.querySelector('#error').textContent='贴图加载失败，请重新打开页面。';document.querySelector('#loading').hidden=true});
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(x*.22,y*.65);tex.anisotropy=8;
 if(color)tex.colorSpace=T.SRGBColorSpace;pending.push(tex);return tex;
}
function mesh(g,m,x,y,z,shadow=true){let o=new T.Mesh(g,m);scene.add(o);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;return o}
let asphalt=createAsphalt(T,load);
mesh(new T.PlaneGeometry(36,15),asphalt,0,0,1,false).rotation.x=-Math.PI/2;
let groundMat=new T.MeshStandardMaterial({color:0x85878a,map:asphalt.map,normalMap:asphalt.normalMap,roughness:.82});
mesh(new T.PlaneGeometry(180,180),groundMat,0,-.045,0,false).rotation.x=-Math.PI/2;
let reflection=createReflection(T,Reflector,scene,new T.PlaneGeometry(36,15),[0,.016,1]);
reflection.material.uniforms.wetLevel.value=.78;
let sun=createLighting(T,HDRLoader,renderer,scene,assets.hdr);
sun.position.set(4,9,-6);sun.target.position.set(0,0,0);
let pave=new T.MeshStandardMaterial({color:0xbdbab2,map:load('concrete_pavement-color',14,2,true),normalMap:load('concrete_pavement-normal',14,2),roughness:.9});
mesh(new T.BoxGeometry(36,.17,3),pave,0,.055,-7.1);
let curb=new T.MeshStandardMaterial({color:0x77736a,roughness:.85});
mesh(new T.BoxGeometry(36,.20,.18),curb,0,.07,-5.55);
let roadLine=new T.MeshStandardMaterial({color:0xb3a588,roughness:.92});
for(let x=-16;x<18;x+=3.7)mesh(new T.BoxGeometry(1.8,.003,.06),roadLine,x,.004,5,false);
let seed=4107;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
// Soft, spatially varying tree shadows and the clipped hedge from the Back look.
let hedgeTex=new T.TextureLoader().load(assets.leaves);
hedgeTex.colorSpace=T.SRGBColorSpace;hedgeTex.wrapS=hedgeTex.wrapT=T.RepeatWrapping;hedgeTex.repeat.set(12,1);
pending.push(hedgeTex);
let hedgeMat=new T.MeshStandardMaterial({map:hedgeTex,color:0x81996b,roughness:1});
mesh(new T.BoxGeometry(36,.74,1.0,36,1,1),hedgeMat,0,.51,-9.0,false);
let sc=document.createElement('canvas');sc.width=sc.height=512;
let sg=sc.getContext('2d');
for(let k=0;k<80;k++){
 let cx=rand()*512,cy=rand()*512,r=12+rand()*42;
 for(let j=0;j<100;j++){let a=rand()*6.283,d=Math.sqrt(rand())*r;
  sg.fillStyle='rgba(9,16,16,'+(.12+rand()*.18)+')';sg.beginPath();
  sg.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d,1+rand()*3,1+rand()*2,rand()*3,0,6.283);sg.fill();
 }
}
let st=new T.CanvasTexture(sc);st.wrapS=st.wrapT=T.RepeatWrapping;st.repeat.set(3,1);
let dapple=mesh(new T.PlaneGeometry(36,13),new T.MeshBasicMaterial({map:st,transparent:true,opacity:.35,depthWrite:false}),0,.012,1.5,false);
dapple.rotation.x=-Math.PI/2;
// Branched street trees with individual instanced leaves. No sphere canopy proxies.
let bark=new T.MeshStandardMaterial({color:0x51483b,roughness:1});
let leaf=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,side:T.DoubleSide});
function branch(a,b,r0,r1){
 let A=V(...a),B=V(...b),d=B.clone().sub(A),o=mesh(new T.CylinderGeometry(r1,r0,d.length(),9),bark,0,0,0,false);
 o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
}
let leafGeo=new T.BufferGeometry();
leafGeo.setAttribute('position',new T.Float32BufferAttribute([
 0,0,0, -.045,.07,0, 0,.15,0, .045,.07,0, 0,.072,.018
],3));leafGeo.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);leafGeo.computeVertexNormals();
let matrices=[],colors=[],dummy=new T.Object3D();
for(let x=-16;x<=16;x+=4){
 let z=-7.5,top=[x+.12,2.6,z];branch([x,.15,z],top,.14,.075);
 for(let j=0;j<8;j++){
  let a=j*2.39996,dx=Math.cos(a)*(1.0+rand()*.55),dz=Math.sin(a)*(.85+rand()*.4);
  let end=[x+dx,3.2+rand()*1.4,z+dz];branch(top,end,.058,.018);
  for(let k=0;k<3;k++){
   let e=[end[0]+(rand()-.5)*.8,end[1]+rand()*.65,end[2]+(rand()-.5)*.8];
   branch(end,e,.017,.004);
   for(let n=0;n<95;n++){
    dummy.position.set(e[0]+(rand()-.5)*1.05,e[1]+(rand()-.5)*.8,e[2]+(rand()-.5)*1.05);
    dummy.rotation.set(rand()*6.28,rand()*6.28,rand()*6.28);dummy.scale.setScalar(.7+rand()*.85);dummy.updateMatrix();
    matrices.push(dummy.matrix.clone());colors.push(new T.Color().setHSL(.23+rand()*.055,.27+rand()*.18,.12+rand()*.15));
   }
  }
 }
}
let foliage=new T.InstancedMesh(leafGeo,leaf,matrices.length);
matrices.forEach((m,i)=>{foliage.setMatrixAt(i,m);foliage.setColorAt(i,colors[i])});
scene.add(foliage);
// Soft contact shadow remains under the assembled machine.
let c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),gr=ctx.createRadialGradient(64,64,5,64,64,62);
gr.addColorStop(0,'rgba(12,17,19,.55)');gr.addColorStop(.55,'rgba(12,17,19,.24)');gr.addColorStop(1,'rgba(12,17,19,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128);
let shadow=mesh(new T.PlaneGeometry(3.6,1.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),0,.019,0,false);
shadow.rotation.x=-Math.PI/2;
let bike=makeMotorcycle(T,scene);
// Merge only within each rigid assembly and material: preserves animation and
// exact surface geometry while reducing draw calls on mobile GPUs.
for(const {g} of bike.parts){
 let buckets=new Map();
 for(const o of [...g.children]){
  if(!o.isMesh)continue;o.updateMatrix();
  let geo=o.geometry.clone().applyMatrix4(o.matrix);
  // All merged geometries must have the same attributes.
  for(const key of Object.keys(geo.attributes))if(!['position','normal','uv'].includes(key))geo.deleteAttribute(key);
  if(!geo.attributes.uv)geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));
  if(!geo.index){let ix=Array.from({length:geo.attributes.position.count},(_,i)=>i);geo.setIndex(ix)}
  if(!buckets.has(o.material))buckets.set(o.material,[]);
  buckets.get(o.material).push(geo);g.remove(o);o.geometry.dispose();
 }
 for(let [mat,geos] of buckets){let geo=mergeGeometries(geos,false);if(!geo)throw Error('Geometry merge failed');
  let o=new T.Mesh(geo,mat);o.castShadow=o.receiveShadow=true;g.add(o);geos.forEach(x=>x.dispose())}
}
const clamp=x=>Math.max(0,Math.min(1,x));
function smooth(a,b,t){let u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const chapters=[
 [0,'01 / 整车展示'],[3,'02 / 外壳与座垫分离'],[6,'03 / 传动与动力拆解'],
 [9,'04 / 零件全展开'],[12,'05 / 回装'],[14.4,'06 / 完成']
];
function explosion(t){return smooth(2.4,10,t)*(1-smooth(11.8,14.5,t))}
// Screen-space leader lines are projected from the moving assemblies.
const svg=document.querySelector('#leaders'),ns='http://www.w3.org/2000/svg';
const callouts=[
 {name:'油箱',i:4,p:V(.03,1.20,.16),x:460,y:55},
 {name:'前叉',i:6,p:V(.85,1.04,.12),x:850,y:105},
 {name:'发动机',i:3,p:V(.08,.73,.18),x:520,y:605},
 {name:'排气',i:7,p:V(-.68,.33,.3),x:115,y:605}
];
function el(tag,attrs){let n=document.createElementNS(ns,tag);for(let k in attrs)n.setAttribute(k,attrs[k]);svg.append(n);return n}
for(const c of callouts){c.line=el('line',{});c.dot=el('circle',{r:4});c.text=el('text',{x:c.x,y:c.y});c.text.textContent=c.name}
function labels(e){
 svg.style.opacity=String(smooth(.72,.95,e));
 for(const c of callouts){
  let p=c.p.clone().add(bike.parts[c.i].g.position).project(camera);
  let x=(p.x*.5+.5)*W,y=(-p.y*.5+.5)*H;
  for(let [k,v] of Object.entries({x1:x,y1:y,x2:c.x+18,y2:c.y+7}))c.line.setAttribute(k,v);
  c.dot.setAttribute('cx',x);c.dot.setAttribute('cy',y);
 }
}
// The default is a wide establishing view, not a detail shot. All assemblies
// stay in frame throughout the entire explosion and reassembly.
let viewMode='panorama';
const viewButton=document.querySelector('#view-mode');
viewButton.onclick=()=>{
 viewMode=viewMode==='panorama'?'tracking':viewMode==='tracking'?'overview':'panorama';
 viewButton.textContent={panorama:'全景镜头',tracking:'整车跟拍',overview:'全场俯视'}[viewMode]+' · 切换';
 renderAt(now);
};
let now=0,playing=false,last=0;
function renderAt(t){
 now=Math.max(0,Math.min(15,t));let e=explosion(now);
 bike.parts.forEach(({g,offset},i)=>{
  // Stagger each group by a small amount, keeping a clear mechanical order.
  let delay=([2,3].includes(i)?0: i*.12);
  let q=smooth(2.4+delay,9.6+delay,now)*(1-smooth(11.8,14.5,now));
  g.position.copy(offset).multiplyScalar(q);
 });
 let orbit=-.48+now/15*.90;
 if(viewMode==='panorama'){
  // Pull back enough to include the street, pavement and the complete spread.
  let distance=6.25+e*2.15;
  let az=-.25+now/15*.40;
  camera.fov=43;camera.updateProjectionMatrix();
  let target=V(e*.10,.82+e*.22,-1.25);
  camera.position.set(target.x+Math.sin(az)*distance,3.45+e*.65,
    target.z+Math.cos(az)*distance);
  camera.lookAt(target);
 }else if(viewMode==='overview'){
  // Fixed bird's-eye view of the entire designed street section.
  camera.fov=48;camera.updateProjectionMatrix();
  camera.position.set(1.5,12,11);camera.lookAt(0,0,-1.5);
 }else{
  // Closer tracking still contains the whole motorcycle and all assemblies.
  let distance=4.55+e*2.0;
  camera.fov=38;camera.updateProjectionMatrix();
  camera.position.set(Math.sin(orbit)*distance+e*.40,1.50+e*.92+Math.sin(now*.38)*.28,Math.cos(orbit)*distance);
  camera.lookAt(e*.12,.79+e*.32,e*.17);
 }
 camera.rotateZ(viewMode==='tracking'?-.035*Math.cos(now*.42):0);camera.updateMatrixWorld();
 sun.position.set(3.5+Math.sin(now*.22),8,-5);sun.target.position.set(0,0,0);
 renderer.render(scene,camera);labels(e);
 document.querySelector('#seek').value=now;
 document.querySelector('#clock').textContent=now.toFixed(2)+' / 15.00 s';
 document.querySelector('#chapter').textContent=chapters.filter(x=>now>=x[0]).at(-1)[1];
}
const play=document.querySelector('#play'),seek=document.querySelector('#seek');
play.onclick=()=>{if(now>=15)now=0;playing=!playing;last=performance.now();play.textContent=playing?'暂停':'播放'};
seek.oninput=()=>{playing=false;play.textContent='播放';renderAt(+seek.value)};
document.querySelector('#reset').onclick=()=>{playing=false;play.textContent='播放';renderAt(0)};
function tick(ts){if(playing){let dt=Math.max(0,(ts-last)/1000);renderAt(now+dt);if(now>=15){playing=false;play.textContent='播放'}}last=ts;requestAnimationFrame(tick)}
window.renderAt=renderAt;window.renderer=renderer;
function ready(){
 if(pending.every(t=>t.image&&t.image.complete&&t.image.naturalWidth)){
  window.sceneReady=true;document.querySelector('#loading').hidden=true;
  renderAt(0);playing=true;play.textContent='暂停';last=performance.now();requestAnimationFrame(tick);
 }else if(!document.querySelector('#error').textContent) setTimeout(ready,80)
}
ready();

document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){playing=false;play.textContent='播放'}last=performance.now()});

renderer.domElement.addEventListener('webglcontextlost',ev=>{
 ev.preventDefault();playing=false;play.textContent='播放';
 document.querySelector('#error').textContent='图形渲染已暂停，请刷新页面重新加载。';
});
