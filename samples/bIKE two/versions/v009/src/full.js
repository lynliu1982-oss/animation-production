import {chalkPeople,chalkLettering} from './handmade.js';
import {createAssembly} from './assembly.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';
import chalkFont from './chalk-font.json';
import P from './parameters.json';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {configureRenderer,createAsphalt,createReflection,createLighting} from '../render/wet-street.js';
import * as THREE from 'three';
import assets from './asset-data.js';
import {makeBike} from './bike-part.js';
import {enhanceRoad,addCanopy,createAggregateMaps} from './road-detail.js';
const W=800,H=1000,scene=new THREE.Scene();
scene.background=new THREE.Color(0x9ea48e);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setSize(W,H);configureRenderer(THREE,renderer);renderer.toneMappingExposure=P.light.exposure;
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
const ag=createAggregateMaps(THREE,P.road.aggregate);
asphalt.map=ag.color;asphalt.normalMap=ag.normal;asphalt.roughnessMap=ag.rough;
asphalt.color.set(0xffffff);asphalt.normalScale.setScalar(P.road.aggregate.normalStrength);
const roadDetail=enhanceRoad(THREE,asphalt,P.road);addCanopy(THREE,scene);
// Extend the ground beyond the shot so the aerial view never exposes an empty background.
let groundMap=asphalt.map.clone();groundMap.repeat.set(155,155);
let groundNormal=asphalt.normalMap.clone();groundNormal.repeat.set(155,155);
let ground=mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshStandardMaterial({
 color:0x85878a,map:groundMap,normalMap:groundNormal,normalScale:new THREE.Vector2(.55,.55),roughness:.82
}),scene,false,true);ground.rotation.x=-Math.PI/2;ground.position.y=-.045;
let road=mesh(new THREE.PlaneGeometry(165,20),asphalt,scene,false,true);road.rotation.x=-Math.PI/2;road.position.set(45,0,1.5);
let reflection=createReflection(THREE,Reflector,scene,new THREE.PlaneGeometry(165,20),[45,.016,1.5]);
let paving=new THREE.MeshStandardMaterial({color:0xbdbab2,map:load('concrete_pavement-color',65,2,true),normalMap:load('concrete_pavement-normal',65,2),normalScale:new THREE.Vector2(.45,.45),roughness:.9});
box(45,.075,-5.1,168,.2,3.0,paving);box(45,.09,-3.55,168,.25,.18,mat(0x77736a,.8));
let seam=mat(0x65625c,.95);
for(let x=-39;x<130;x+=1.1)box(x,.178,-5.1,.009,.002,2.9,seam);
for(let z=-6.4;z<-3.7;z+=.8)box(45,.178,z,168,.002,.01,seam);
let hedgeMat=new THREE.MeshStandardMaterial({map:load('leaves',48,1,true),color:0x81996b,roughness:1});
box(45,1.05,-6.9,168,1.75,1.6,hedgeMat);
let hedgeTop=mesh(new THREE.PlaneGeometry(168,1.6),hedgeMat);hedgeTop.rotation.x=-Math.PI/2;hedgeTop.position.set(45,1.932,-6.9);
// Defocused foliage beyond the hedge, built from layered procedural leaf clusters.
let foliage=canvas(1024,512),fg=foliage.getContext('2d');
let fr=71287;function rf(){fr=(fr*1664525+1013904223)>>>0;return fr/4294967296}
fg.fillStyle='#283b26';fg.fillRect(0,0,1024,512);
for(let k=0;k<190;k++){
 let x=rf()*1024,y=rf()*512,r=12+rf()*65;
 let gr=fg.createRadialGradient(x,y,0,x,y,r);
 let col=k%3===0?'110,126,65':'59,83,41';
 gr.addColorStop(0,'rgba('+col+',.85)');gr.addColorStop(1,'rgba('+col+',0)');
 fg.fillStyle=gr;fg.fillRect(x-r,y-r,2*r,2*r);
}
for(let k=0;k<5500;k++){
 let x=rf()*1024,y=rf()*512,r=1+rf()*6;
 fg.fillStyle=rf()<.5?'rgba(117,139,78,.22)':'rgba(24,43,25,.27)';
 fg.beginPath();fg.ellipse(x,y,r,r*.55,rf()*3,0,Math.PI*2);fg.fill();
}
let foliageTex=tex(foliage);foliageTex.wrapS=foliageTex.wrapT=THREE.RepeatWrapping;foliageTex.repeat.set(14,1);
let backLeaves=mesh(new THREE.PlaneGeometry(168,9),new THREE.MeshBasicMaterial({map:foliageTex,side:THREE.DoubleSide}),scene,false,false);
backLeaves.position.set(45,4.1,-13);
hedgeMat.map=foliageTex.clone();hedgeMat.map.repeat.set(45,1);hedgeMat.color.set(0xb9c29e);
let sun=createLighting(THREE,HDRLoader,renderer,scene,assets.hdr);scene.environmentIntensity=P.light.environment;sun.shadow.mapSize.set(P.light.shadowMap,P.light.shadowMap);
// Broad soft tree shadows, procedurally projected on the ground.

let sc=canvas(1024,768),sg=sc.getContext('2d');
sg.lineCap='round';
// Project a branching canopy, with clustered leaves and open sun gaps.
// A tile spans 12 m along the road; it stays fixed in world space.
function branch(x,y,angle,len,width,depth){
 let ex=x+Math.cos(angle)*len,ey=y+Math.sin(angle)*len;
 sg.strokeStyle='rgba(19,24,28,'+(.48+depth*.055)+')';sg.lineWidth=width;
 sg.beginPath();sg.moveTo(x,y);sg.quadraticCurveTo((x+ex)/2+Math.sin(angle)*len*.09,(y+ey)/2,ex,ey);sg.stroke();
 if(depth>0){
  branch(ex,ey,angle-.35-rand()*.45,len*(.59+rand()*.15),width*.57,depth-1);
  branch(ex,ey,angle+.32+rand()*.45,len*(.55+rand()*.19),width*.54,depth-1);
 }else{
  for(let j=0;j<30;j++){
   let a=rand()*Math.PI*2,r=Math.sqrt(rand())*30;
   sg.fillStyle='rgba(17,23,25,'+(.25+rand()*.55)+')';
   sg.beginPath();sg.ellipse(ex+Math.cos(a)*r,ey+Math.sin(a)*r*.65,2+rand()*7,1.4+rand()*4,rand()*3,0,Math.PI*2);sg.fill();
  }
 }
}
for(let k=-1;k<4;k++)branch(k*340+70,760,-1.85+rand()*.35,205+rand()*35,15,4);
let softened=canvas(1024,768),soft=softened.getContext('2d');
soft.filter='blur(1.15px)';soft.drawImage(sc,0,0);
let shadeTex=tex(softened);shadeTex.wrapS=shadeTex.wrapT=THREE.RepeatWrapping;shadeTex.repeat.set(13,1.05);
let shade=mesh(new THREE.PlaneGeometry(165,13),new THREE.MeshBasicMaterial({map:shadeTex,transparent:true,opacity:.60,depthWrite:false}),scene,false,false);
shade.rotation.x=-Math.PI/2;shade.position.set(45,.012,2.2);shade.visible=false;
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
 for(let i=0;i<c.width*c.height*.055;i++){g.fillStyle='rgba(0,0,0,'+(.1+rand()*.65)+')';g.fillRect(rand()*c.width,rand()*c.height,1+rand()*2,1+rand()*2)}
 let o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(c),transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide}),scene,false,false);
 o.rotation.x=-Math.PI/2;o.position.set(x,.027,z);o.userData.floorArt=true;return o
}
function label(x,name,desc){let labelArt=artPlane(x,2.05,4.8,1.1,(g,w,h)=>{
 g.fillStyle='#e6dec9';g.font='500 .32px system-ui';g.fillText(name,.05,.43);
 g.fillStyle='#b8b5a7';g.font='.17px system-ui';g.fillText(desc,.06,.70);
 g.fillStyle='#96958b';g.font='.12px system-ui';g.fillText('storytold / '+name,.06,.91);
 });labelArt.userData.labelAnchor=x;labelArt.position.x-=.30;labelArt.position.z=1.72;labelArt.scale.setScalar(.72);let times={0:1.9,7:3.9,14:5.8,21:7.8,28:9.5,35:11.2,42:12.6,49:14.9,56:16.7,61:18.1,66:19.7,73:20.65,80:23.0,86:24.6,93:26.2};revealFloor(labelArt,x,times[x]||0,.55)}
function line(g,pts,col='#e2dac4',width=.025){g.strokeStyle=col;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
function circle(g,x,y,r,col,width=.025){g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()}
function group(x,z=0){let g=new THREE.Group();scene.add(g);g.position.set(x,0,z);return g}
function stroke(points,r,m,p){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,m,p)}
function curve(points,r,m,p){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,r,8,false),m,p)}
function sphere(x,y,z,a,b,c,m,p){let o=mesh(new THREE.SphereGeometry(1,20,12),m,p);o.position.set(x,y,z);o.scale.set(a,b,c);return o}
let stations=[],motions=[],loopMotions=[],animatedStations=new Set(),sceneTime=0;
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
 for(let f of loopMotions)f(time);
}
// World-space rain, with short streaks and expanding impact rings on the road.
// The same clock drives both the camera view and the panoramic view.
const rainCount=3200,rainGeo=new THREE.BufferGeometry();
const rainPos=new Float32Array(rainCount*6);
rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3).setUsage(THREE.DynamicDrawUsage));
const rainMat=new THREE.LineBasicMaterial({color:0xc8d9e9,transparent:true,opacity:0,depthWrite:false});
const rainLines=new THREE.LineSegments(rainGeo,rainMat);rainLines.frustumCulled=false;scene.add(rainLines);
const drops=Array.from({length:rainCount},()=>({x:rand(),z:rand(),y:rand(),v:.7+rand()*.6}));
const ringGeo=new THREE.RingGeometry(.90,1,32);ringGeo.rotateX(-Math.PI/2);
const ringMat=new THREE.MeshBasicMaterial({color:0xc0cbd3,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide});
const rings=new THREE.InstancedMesh(ringGeo,ringMat,380);rings.frustumCulled=false;scene.add(rings);
const impacts=Array.from({length:380},()=>({x:rand(),z:rand(),phase:rand()})),ringDummy=new THREE.Object3D();
function updateWeather(time,wide,center){
 let rw=P.motion.rain;let rain=smooth(rw[0],rw[1],time)*(1-smooth(rw[2],rw[3],time));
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
// Keep a reversible transform record for each station, including its floor art and labels.
const overviewItems=[], overviewRoots=new Set();
function recordOverview(anchor,objects){
 for(let o of objects){overviewRoots.add(o);if(o.userData.floorArt)o.userData.artAnchor=anchor;overviewItems.push({o,anchor,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()})}
}
function station(x,name,desc,fn){
 let first=scene.children.length,g=group(x);g.userData.stationAnchor=x;fn(g,x);label(x,name,desc);stations.push(g);
 recordOverview(x,scene.children.slice(first));return g
}
let bike=makeBike(THREE,scene,mat,mesh,box,rod,torus,V);bike.bike.position.set(0,0,-.3);stations.push(bike.bike);bike.bike.userData.stationAnchor=0;recordOverview(0,[bike.bike]);
// Chalk dust thrown from the tyres during the opening.
let smokeC=canvas(128,128),sm=smokeC.getContext('2d');
for(let i=0;i<16000;i++){let x=rand()*128,y=rand()*128,r=Math.hypot(x-64,y-64)/64;
 if(r<1){sm.fillStyle='rgba(213,229,235,'+Math.max(0,(1-r)*.12)+')';sm.fillRect(x,y,1+rand()*3,1+rand()*3)}}
let smokeMap=tex(smokeC),smoke=[];
for(let i=0;i<64;i++){
 let o=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeMap,transparent:true,depthWrite:false,opacity:0}));
 scene.add(o);smoke.push({o,phase:rand(),side:rand()-.5,front:i%4===0,v:.6+rand()*.8});
}
recordOverview(0,smoke.map(p=>p.o));
let bikeArtStart=scene.children.length;label(0,'sculta','a headless Blender your AI can drive');
// Raised chalk lettering with actual bevels and a granular pigment surface.
let introText=new THREE.Group();scene.add(introText);
let font=new FontLoader().parse(chalkFont);
let shapes=font.generateShapes('a bicycle',.32);
let textGeo=new THREE.ExtrudeGeometry(shapes,{depth:.055,bevelEnabled:true,bevelThickness:.025,bevelSize:.013,bevelSegments:3,curveSegments:16});
textGeo.computeBoundingBox();let bb=textGeo.boundingBox;
textGeo.translate(-(bb.max.x+bb.min.x)/2,-bb.min.y,0);
let pigment=canvas(512,256),pg=pigment.getContext('2d'),im=pg.createImageData(512,256);
let ts=71623;function tr(){ts=(Math.imul(ts,1664525)+1013904223)>>>0;return ts/4294967296}
for(let i=0;i<512*256;i++){let n=tr(),v=145+95*n;im.data.set([v*.95,v*.97,Math.min(255,v*1.02),255],i*4)}
pg.putImageData(im,0,0);let pt=tex(pigment);pt.wrapS=pt.wrapT=THREE.RepeatWrapping;pt.repeat.set(2,3);
let chalkFace=new THREE.MeshStandardMaterial({color:0xffffff,map:pt,bumpMap:pt,bumpScale:.013,roughness:.97});
let chalkEdge=new THREE.MeshStandardMaterial({color:0x658ce2,map:pt,bumpMap:pt,bumpScale:.02,roughness:1});
let posText=textGeo.attributes.position;
for(let i=0;i<posText.count;i++){
 let x=posText.getX(i),y=posText.getY(i),z=posText.getZ(i);
 posText.setXYZ(i,x+.002*Math.sin(x*193+y*67),y+.0025*Math.sin(x*141-y*113),z+.0015*Math.sin(x*117+y*89));
}
posText.needsUpdate=true;textGeo.computeVertexNormals();
let textMesh=mesh(textGeo,[chalkFace,chalkEdge],introText);
let handText=chalkLettering(THREE,introText,chalkFace,mesh,V);
introText.position.set(-.98,.025,.9);
loopMotions.push(t=>{handText.visible=t<3.6;textMesh.visible=t>=3.6});
introText.rotation.x=-1.22;
// Soft sun shaft in the distant air, only for the opening shot.
let beamC=canvas(256,512),bc=beamC.getContext('2d'),bi=bc.createImageData(256,512);
for(let y=0;y<512;y++)for(let x=0;x<256;x++){
 let v=y/511,u=x/255,center=.72-.37*v,spread=.035+.39*v;
 let a=Math.exp(-Math.pow((u-center)/spread,2)*2.5)*Math.sin(Math.PI*v)**.65;
 let i=(y*256+x)*4;bi.data.set([255,218,154,Math.round(255*a)],i);
}
bc.putImageData(bi,0,0);
let beam=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(beamC),color:0xffdcad,transparent:true,opacity:.34,depthWrite:false,blending:THREE.AdditiveBlending}));
scene.add(beam);beam.position.set(.2,1.35,-2.7);beam.scale.set(2.7,2.6,1);
loopMotions.push(t=>{beam.visible=t<2.5;beam.material.opacity=.34*(1-smooth(1.6,2.5,t))});
recordOverview(0,scene.children.slice(bikeArtStart));
const assembly=createAssembly(THREE,scene,bike,introText);
recordOverview(0,[assembly.group]);
station(7,'cadcraft','draw a bridge from simple geometry',(g,x)=>{
 let m=chalkM[4];let pts=[V(-1.7,.04,0),V(-1.7,1.2,0),V(-.45,1.05,0),V(.6,.40,0),V(1.75,.06,0)];
 let fillShape=new THREE.Shape();fillShape.moveTo(-1.7,.06);
 for(let v of pts.slice(1))fillShape.lineTo(v.x,v.y);
 fillShape.lineTo(-1.7,.06);
 let fillGeo=new THREE.ShapeGeometry(fillShape),uv=fillGeo.attributes.uv,po=fillGeo.attributes.position;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(po.getX(i)+1.7)/3.45,po.getY(i)/1.2);
 let fill=mesh(fillGeo,new THREE.MeshBasicMaterial({color:0x86b5e6,map:chalkDust,transparent:true,opacity:.48,side:THREE.DoubleSide,depthWrite:false}),g,false,false);
 fill.position.z=-.014;motion(x,4.62,.38,p=>{fill.visible=p>.001;fill.scale.x=Math.max(.001,p);fill.position.x=-1.7*(1-p)});
 drawChalk(pts,.035,m,g,x,...P.motion.bridge);
 drawChalk([V(-1.7,.07,0),V(1.75,.07,0)],.025,m,g,x,3.83,.18);
 for(let i=0;i<4;i++){let xx=-1.7+i*.35;drawChalk([V(xx,.08,0),V(xx,1.2-i*.05,0),V(xx+.35,.08,0)],.023,m,g,x,3.88+i*.07,.20)}
 drawChalk([V(-1.7,.04,.35),V(1.75,.04,.35)],.018,white,g,x,4.10,.24);
 for(let i=0;i<3;i++){let xx=-.45+i*.65,yy=1.05-i*.32;
 drawChalk([V(xx,.07,0),V(xx,yy,0),V(xx+.65,.07,0)],.021,m,g,x,4.02+i*.05,.23)}
 for(let xx of [-1.7,1.75])drawChalk([V(xx,.04,.35),V(xx,.04,.65)],.016,white,g,x,4.12,.18);
 for(let i=0;i<8;i++){let q=i/8;drawChalk([V(-.45+q*2.2,1.05-q*.99,0),V(-.30+q*2.2,.98-q*.99,0)],.012,white,g,x,4.13+i*.025,.12)}
 let dim=artPlane(x,.8,2.6,.45,c=>{c.fillStyle='#eee8d8';c.font='.29px system-ui';c.fillText('1200',.88,.32)});
 revealFloor(dim,x,4.19,.23);
});
function revealFloor(o,x,start,duration){
 let u={value:0},m=o.material;
 m.onBeforeCompile=s=>{s.uniforms.uReveal=u;s.fragmentShader=s.fragmentShader
 .replace('#include <common>','#include <common>\nuniform float uReveal;')
 .replace('#include <map_fragment>','#include <map_fragment>\nif(vMapUv.x>uReveal) discard;')};
 m.customProgramCacheKey=()=> 'floor-reveal-v5';
 motion(x,start,duration,p=>{u.value=p;o.visible=p>.001});return o;
}
const glowTexture=(()=>{let c=canvas(128,128),g=c.getContext('2d'),a=g.createRadialGradient(64,64,0,64,64,64);
 a.addColorStop(0,'rgba(255,255,235,1)');a.addColorStop(.12,'rgba(255,250,215,.8)');
 a.addColorStop(.4,'rgba(255,230,190,.22)');a.addColorStop(1,'rgba(255,230,190,0)');
 g.fillStyle=a;g.fillRect(0,0,128,128);return tex(c)})();
function glint(p,pos,col,x,start,dur,size=.4){
 let s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:col,transparent:true,
 depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
 p.add(s);s.position.copy(pos);
 motion(x,start,dur,q=>{s.visible=q>.001&&q<.999;s.scale.setScalar(size*(.4+Math.sin(q*Math.PI)));s.material.opacity=Math.sin(q*Math.PI)*.65});return s;
}
function rainbow(x,z,w=4){
 let strip=artPlane(x,z,w,.42,(g,W,H)=>{
 let colors=['#fa5894','#fca951','#e9e366','#72cd87','#66bce4','#9a7cdb'];
 for(let i=0;i<6;i++)for(let j=0;j<7;j++){
 g.strokeStyle=colors[i];g.globalAlpha=.45+(j%3)*.19;g.lineWidth=H/43;
 g.beginPath();g.moveTo(0,i*H/6+j*H/42);g.lineTo(W,i*H/6+j*H/42);g.stroke()}g.globalAlpha=1;
 });
 strip.userData.rainbow=true;
 let starts={14:5.6,21:7.2,49:14.1,56:15.9,66:18.9,80:22.2};
 if(starts[x]!==undefined)revealFloor(strip,x,starts[x],.7);
}
station(14,'hairline','line figures that follow your pointer',(g,x)=>{
 chalkPeople(THREE,g,x,{V,mesh,motion,canvas,tex,smokeMap,glowTexture});
 rainbow(x,-.9,4.6);
 let deco=artPlane(x,-1.65,4.4,.75,(c,w,h)=>{
 for(let i=0;i<10;i++){let xx=.23+i*.43,yy=.35+(i%2)*.12,pts=[];
 for(let j=0;j<=10;j++){let a=-Math.PI/2+j*Math.PI/5,r=j%2?.075:.16;pts.push([xx+Math.cos(a)*r,yy+Math.sin(a)*r])}
 line(c,pts,['#f19bc9','#a9dca5','#8bc7ff'][i%3],.018)}
 });revealFloor(deco,x,5.7,.9);
});
station(21,'oil-ui','expressive UI components',(g,x)=>{
 rainbow(x,-1,4.6);
 for(let i=0;i<3;i++){
 let art=artPlane(x+(i-1)*1.05,0,.9,1.35,(c,w,h)=>{
 let col=['#e9d853','#eee8d5','#aa8ae8'][i];c.strokeStyle=col;c.lineWidth=.035;c.strokeRect(.07,.07,.76,1.15);
 c.fillStyle=col;c.fillRect(.16,.19,.51,.055);
 for(let j=0;j<3;j++){c.fillRect(.16,.39+j*.22,.39-(j%2)*.10,.035);circle(c,.70,.41+j*.22,.035,col,.018)}
 line(c,[[.20,1.06],[.32,1.14],[.51,1.02]],col,.025);
 });
 let panelRig=new THREE.Group();g.add(panelRig);scene.remove(art);panelRig.add(art);
 panelRig.position.set((i-1)*1.05,.03,.66);art.position.set(0,0,-.66);
 revealFloor(art,x,P.motion.ui[0]+i*P.motion.ui[1],P.motion.ui[2]);
 motion(x,P.motion.ui[0]+i*P.motion.ui[1],P.motion.ui[2],q=>{panelRig.rotation.x=q*(.24+i*.12)});

 glint(g,V((i-1)*1.05,.06,.5),0xc4e7ff,x,7.4+i*.2,.45,.38);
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
   map:tex(stamp),transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide
  }),g,false,false);
  mark.rotation.x=-Math.PI/2;mark.position.set((i-2.5)*.65,.027,.59);
  motion(28,P.motion.summer[0]+i*P.motion.summer[1],P.motion.summer[2],p=>{
   letter.rotation.x=(1-p)*Math.PI/2-.08*Math.sin(Math.PI*p);
   letter.position.y=.022+Math.sin(p*Math.PI)*(.10+i*.065);
   mark.material.opacity=.45*p;
  });
  // Short, warm chalk puffs at the foot of each rising letter.
  for(let j=0;j<12;j++){
   let puff=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeMap,color:0xffda8b,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
   g.add(puff);let dx=(rnd()-.5)*.46,dz=(rnd()-.5)*.32;
   motion(28,9.45+i*.16,1.12,p=>{
    puff.visible=p>.001&&p<.999;
    puff.position.set((i-2.5)*.65+dx*(.5+p),.05+Math.sin(p*Math.PI)*.13,.19+dz+p*.16);
    let r=.045+p*.18;puff.scale.set(r,r*.75,1);
    puff.material.opacity=Math.sin(p*Math.PI)*.34;
   });
  }
 }
 // Preserve the deterministic random stream used by the rest of the sample.
 for(let j=0;j<54000;j++)rand();
});
station(35,'Manim','math animations in code',(g,x)=>{
 let outlines=[[-.75,0,.95],[.25,-.45,1.25],[.18,.65,.95]];
 for(let [cx,z,w] of outlines)stroke([V(cx-w/2,.035,z-w/2),V(cx+w/2,.035,z-w/2),
 V(cx+w/2,.035,z+w/2),V(cx-w/2,.035,z+w/2),V(cx-w/2,.035,z-w/2)],.018,white,g);
 for(let i=0;i<5;i++){
 let part=new THREE.Group();g.add(part);
 let shape=new THREE.Shape();shape.moveTo(-.38,-.35);shape.lineTo(.38,-.35);shape.lineTo(-.38,.35);shape.closePath();
 let tile=mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({
 color:i===0?0x779fe9:0xf3dc60,map:chalkDust,transparent:true,side:THREE.DoubleSide}),part,false,false);
 tile.rotation.x=-Math.PI/2;
 let from=V(-.8+(i%2)*.52,.04,-.05+Math.floor(i/2)*.35),to=V(.30+(i%2)*.51,.04,-.9+Math.floor(i/2)*.38);
 motion(x,P.motion.geometry[0]+i*P.motion.geometry[1],P.motion.geometry[2],p=>{part.position.copy(from).lerp(to,p);part.position.y=.04+Math.sin(p*Math.PI)*.28;part.rotation.y=p*(i%2?1:-1)*Math.PI/2});
 }
 let eq=artPlane(x+.1,.12,1.15,.5,(c)=>{c.fillStyle='#eee7d0';c.font='italic .27px Georgia';c.fillText('a²+b²',.06,.34)});
 revealFloor(eq,x,10.9,.45);
});
station(42,'awesome-design-md','design guidelines as readable text',(g,x)=>{
 let page=artPlane(x-.78,0,1.6,1.85,(c,w,h)=>{
 c.strokeStyle='#ded8c9';c.lineWidth=.035;c.beginPath();c.moveTo(.12,.12);c.lineTo(1.25,.12);
 c.lineTo(1.50,.38);c.lineTo(1.50,1.70);c.lineTo(.12,1.70);c.closePath();c.stroke();
 line(c,[[1.25,.12],[1.25,.38],[1.50,.38]],'#ded8c9',.025);
 c.fillStyle='#e7dfcd';c.font='bold .17px monospace';c.fillText('DESIGN.md',.22,.44);
 ['#f3cc51','#73bde7','#eb809d'].forEach((v,i)=>{c.fillStyle=v;c.beginPath();c.arc(.33+i*.4,.68,.13,0,6.283);c.fill()});
 c.font='.35px Georgia';c.fillText('Aa',.23,1.25);
 for(let j=0;j<3;j++)line(c,[[.83,1.1+j*.17],[1.30,1.1+j*.17]],'#ded8c9',.018);
 });revealFloor(page,x,...P.motion.design);
 for(let i=0;i<3;i++){
 let tag=artPlane(x+.95,-.52+i*.51,1.45,.46,(c,w,h)=>{
 let col=['#f1bd4a','#72cb8a','#e875c8'][i];c.strokeStyle=col;c.lineWidth=.026;c.beginPath();
 if(i===0)c.ellipse(w/2,h/2,.65,.19,0,0,6.283);
 else if(i===1)c.rect(.09,.06,1.27,.34);
 else{for(let j=0;j<=60;j++){let a=j/60*6.283,r=1+.09*Math.sin(j*1.8);
 let xx=w/2+Math.cos(a)*.65*r,yy=h/2+Math.sin(a)*.16*r;j?c.lineTo(xx,yy):c.moveTo(xx,yy)}}
 c.stroke();c.fillStyle=col;c.font='italic .22px Georgia';c.fillText(['Bakery','Books','Flowers'][i],.22,.31);
 });revealFloor(tag,x,12.15+i*.15,.35);glint(g,V(.95,.06,-.52+i*.51),0x8aaaff,x,12.2+i*.15,.5,.32);
 }
});
function textureCanvas(w,h,paint){let c=canvas(w,h),ctx=c.getContext('2d');paint(ctx,w,h);return tex(c)}
function petalTexture(){return textureCanvas(256,512,(c,w,h)=>{
 let grad=c.createLinearGradient(0,h,0,0);
 grad.addColorStop(0,'#563173');grad.addColorStop(.30,'#8050ae');grad.addColorStop(.72,'#ad76e0');grad.addColorStop(1,'#d9a0f2');
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 for(let i=0;i<75;i++){
  let xx=rand()*w;c.beginPath();c.moveTo(w/2+(xx-w/2)*.18,h);
  c.bezierCurveTo(xx,h*.65,xx+rand()*10-5,h*.25,xx,0);
  c.strokeStyle=i%3?'rgba(73,27,107,.18)':'rgba(232,190,255,.34)';c.lineWidth=.5+rand()*1.7;c.stroke();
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
 let green=mat(0x668b3c,.92);
 curve([V(0,0,0),V(.035,.55,0),V(-.03,1.05,0),V(-.08,1.43,0)],.035,green,stalk);
 let lm=new THREE.MeshStandardMaterial({map:leafTexture(),side:THREE.DoubleSide,roughness:.92});
 for(let side of [-1,1]){
 let leaf=mesh(curvedBlade(.55,.16,.07,.07),lm,stalk);leaf.position.set(0,.48+(side+1)*.10,0);
 motion(x,14.45+(side+1)*.06,.5,p=>{leaf.scale.setScalar(Math.max(.001,p));leaf.rotation.z=side*(.15+.95*p)});
 }
 let head=new THREE.Group();g.add(head);head.rotation.x=-.35;head.rotation.z=.08;
 let petalMap=petalTexture(),pm=new THREE.MeshStandardMaterial({map:petalMap,bumpMap:petalMap,
 bumpScale:.004,side:THREE.DoubleSide,roughness:.92});
 for(let ring=0;ring<2;ring++)for(let i=0;i<(ring?15:22);i++){
 let count=ring?15:22,ang=(i+(ring?.5:0))*Math.PI*2/count;
 let hinge=new THREE.Group();head.add(hinge);hinge.rotation.z=ang;
 let petal=mesh(curvedBlade(ring?.34:.46,ring?.083:.105,ring?.045:.09,.018),pm,hinge);
 petal.position.set(0,ring?.13:.15,ring?.045:0);
 motion(x,P.motion.flowerPetals[0]+ring*.08+i*P.motion.flowerPetals[1],P.motion.flowerPetals[2],p=>{hinge.rotation.z=ang;petal.rotation.x=(1-p)*1.3;
 petal.scale.setScalar(Math.max(.001,p));});
 }
 sphere(0,0,.06,.215,.215,.10,mat(0xa77920,.95),head);
 let seeds=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),mat(0xe7b442,.95),420),d=new THREE.Object3D();
 for(let i=0;i<420;i++){let r=.20*Math.sqrt((i+.5)/420),a=i*2.399963;
 d.position.set(r*Math.cos(a),r*Math.sin(a),.06+.10*Math.sqrt(Math.max(0,1-r*r/.046)));
 d.rotation.z=a;d.scale.set(.008,.012,.009);d.updateMatrix();seeds.setMatrixAt(i,d.matrix)}
 head.add(seeds);
 motion(x,...P.motion.flowerStem,p=>{stalk.scale.y=Math.max(.001,p);head.position.set(-.08,1.43*p,0);head.scale.setScalar(Math.max(.001,p))});
 let spiral=[];for(let i=0;i<=80;i++){let a=i*.15,r=.008+i*.0028;spiral.push(V(Math.cos(a)*r,.032,Math.sin(a)*r))}
 for(let i=1;i<spiral.length;i+=4)drawChalk(spiral.slice(i-1,Math.min(i+4,spiral.length)),.012,chalkM[1],g,x,14.05+i*.002,.30);
 for(let i=0;i<6;i++)glint(g,V(Math.sin(i*2)*.23,.07,Math.cos(i*2)*.23),0xffc987,x,14.2+i*.06,.5,.22);
});
station(56,'filmcraft','a free video editor, written from scratch',(g,x)=>{
 rainbow(x,-1.2,4.5);
 rod(V(-2,.04,-.68),V(2,.04,-.68),.015,white,g);
 for(let i=0;i<24;i++)rod(V(-2+i*.17,.04,-.68),V(-2+i*.17,.04,-.68+(i%4===0?.15:.07)),.008,white,g);
 for(let i=0;i<4;i++){
 let card=new THREE.Group();g.add(card);card.position.set(-1.5+i*.91,.04,-.15+(i%2)*.48);
 let c=canvas(256,150),ctx=c.getContext('2d');ctx.fillStyle='#214e88';ctx.fillRect(0,0,256,150);
 for(let j=0;j<14;j++){ctx.fillStyle=['#48bce3','#f7b63a','#8f7de2'][j%3];ctx.globalAlpha=.35;
 ctx.fillRect((j*41)%230,(j*29)%130,20+j%4*8,9+j%3*8)}ctx.globalAlpha=1;
 let m=new THREE.MeshStandardMaterial({map:tex(c),emissive:0x16456d,emissiveIntensity:.38,roughness:.8});
 let face=mesh(new THREE.PlaneGeometry(.78,.48),m,card,false,false);face.rotation.x=-Math.PI/2;
 stroke([V(-.42,0,-.27),V(.42,0,-.27),V(.42,0,.27),V(-.42,0,.27),V(-.42,0,-.27)],.025,chalkM[1],card);
 motion(x,P.motion.filmCards[0]+i*P.motion.filmCards[1],P.motion.filmCards[2],p=>{card.position.y=.04+p*(.18+i*.05);card.rotation.x=-p*.48;card.rotation.z=(i%2?1:-1)*p*.10});
 glint(g,V(-1.5+i*.91,.25,0),0x86dfff,x,16+i*.16,.65,.4);
 }
 let gem=mesh(new THREE.OctahedronGeometry(.34),new THREE.MeshStandardMaterial({color:0x73bfe8,metalness:.2,roughness:.3}),g);
 motion(x,16.55,.65,p=>{gem.position.set(-.7+p*.35,.1+p*.95,-.2);gem.rotation.y=p*Math.PI*2;gem.scale.setScalar(Math.max(.001,p))});
 let cursor=rod(V(-1.8,.04,-.6),V(-1.8,.45,-.6),.014,chalkM[1],g);
 loopMotions.push(t=>{cursor.position.x=-1.8+3.6*((Math.max(0,t-15.8)*.45)%1)});
});
station(61,'HyperFrames','time-based HTML video',(g,x)=>{
 let lines=[['Summer',-.65,.65],['<div class="sun">',-.10,1.8],['H',.75,.3]];
 lines.forEach(([text,z,w],i)=>{
 let o=artPlane(x-.65,z,w+.20,.46,(c,W,H)=>{c.fillStyle='#e7ddc9';c.font=(i?'':'italic ')+'.26px monospace';c.fillText(text,.03,.32)});
 revealFloor(o,x,17.45+i*.20,.38);
 });
 rod(V(-1.65,.04,.45),V(1.65,.04,.45),.016,white,g);
 for(let xx of [-1.65,1.65])rod(V(xx,.04,.38),V(xx,.04,.53),.018,white,g);
 let knob=sphere(-1.6,.07,.45,.065,.05,.065,chalkM[1],g);
 loopMotions.push(t=>knob.position.x=-1.6+3.2*Math.max(0,Math.min(1,(t-17.6)/1.3)));
 let bars=[];
 for(let i=0;i<20;i++){
 let b=box(1.0+i*.045,.04,-.65,.032,.035,.10+i*.006,chalkM[Math.floor(i/4)%6],g);bars.push(b);
 motion(x,17.55+i*.012,.43,p=>{b.visible=p>.001;b.scale.y=Math.max(.001,p)});
 }
 glint(g,V(1.4,.12,-.65),0xffbd75,x,17.9,.7,.4);
});
station(73,'tldraw','draw an app: it becomes real',(g,x)=>{
 let panel=artPlane(x,0,3.45,1.95,(c,w,h)=>{
 c.strokeStyle='#8de4d9';c.lineWidth=.035;c.beginPath();c.roundRect(.08,.08,w-.16,h-.16,.12);c.stroke();
 line(c,[[2.02,.38],[3.10,.38]],'#95e4dc',.035);line(c,[[2.02,.56],[2.81,.56]],'#86c8d3',.018);
 line(c,[[2.0,1.55],[3.12,1.55]],'#e3ddc8',.024);
 for(let side of [0,1]){let xx=side?3.0:2.05;
 line(c,[[xx,.91],[xx+(side?.12:-.12),1.02],[xx,1.13],[xx,.91]],'#94e4d8',.022)}
 });revealFloor(panel,x,20.48,.36);
 let disc=new THREE.Group();g.add(disc);disc.position.set(-.66,.04,0);

 // Fine radial pigment and grooves catch a directional highlight on the disc.
 let dc=canvas(1024,1024),dctx=dc.getContext('2d'),di=dctx.createImageData(1024,1024);
 let ds=48103;const dr=()=>{ds=(ds*1664525+1013904223)>>>0;return ds/4294967296};
 for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
  let u=(x-512)/512,v=(y-512)/512,r=Math.hypot(u,v),a=Math.atan2(v,u);
  let groove=Math.pow(.5+.5*Math.cos(r*420+Math.sin(a*5)*.25),8);
  let shine=Math.pow(Math.abs(Math.cos(a-.65)),16),n=dr();
  let val=42+24*n+groove*38+shine*(22+groove*48),i=(y*1024+x)*4;
  di.data.set([val*1.02,val*.96,val*1.06,255],i);
 }dctx.putImageData(di,0,0);
 let discTex=tex(dc);let discMat=new THREE.MeshPhysicalMaterial({
  map:discTex,bumpMap:discTex,bumpScale:.008,roughness:.38,metalness:.38,
  clearcoat:.48,clearcoatRoughness:.24,anisotropy:.55
 });
 let hc=canvas(256,256),hctx=hc.getContext('2d');hctx.fillStyle='#83cfab';hctx.fillRect(0,0,256,256);
 for(let j=0;j<1900;j++){
  hctx.strokeStyle=j%3?'rgba(255,197,168,.58)':'rgba(72,167,153,.58)';hctx.lineWidth=.4+dr()*2;
  let x=dr()*256,y=dr()*256;hctx.beginPath();hctx.moveTo(x,y);hctx.lineTo(x+dr()*20,y-dr()*13);hctx.stroke();
 }
 let hubTex=tex(hc),hubMat=new THREE.MeshStandardMaterial({map:hubTex,roughness:.9,bumpMap:hubTex,bumpScale:.012});
 const DP=P.discDetail;
 let base=mesh(new THREE.CylinderGeometry(.70,.70,.026,128),mat(0x34323b,.78),disc);
 base.position.y=.004;
 let face=mesh(new THREE.CircleGeometry(.695,128),discMat,disc,false,true);
 face.rotation.x=-Math.PI/2;face.position.y=.019;
 // A continuous flat ribbon: 240 segments per revolution, not a 32-segment tube.
 let verts=[],uv=[],idx=[],n=DP.turns*DP.segmentsPerTurn;
 for(let i=0;i<=n;i++){
  let u=i/n,a=u*Math.PI*2*DP.turns,r=.17+u*.50;
  let w=DP.lineWidth*(.88+.12*Math.sin(a*7));
  for(let side of [-1,1]){
   let rr=r+side*w/2;verts.push(rr*Math.cos(a),.022,rr*Math.sin(a));uv.push(u*36,(side+1)/2);
  }
  if(i<n){let j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2)}
 }
 let groove=new THREE.BufferGeometry();groove.setIndex(idx);
 groove.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
 groove.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));groove.computeVertexNormals();
 let ink=new THREE.MeshStandardMaterial({color:0xf0dcd1,map:chalkDust,roughness:.5,metalness:.15,emissive:0x281f18,emissiveIntensity:.20,transparent:true,opacity:.95,side:THREE.DoubleSide,depthWrite:false});
 mesh(groove,ink,disc,false,false);
 for(let r of [.685,.675,.155]){
  let ring=mesh(new THREE.RingGeometry(r-.003,r+.003,128),new THREE.MeshBasicMaterial({color:0xe8d9cc,side:THREE.DoubleSide}),disc,false,false);
  ring.rotation.x=-Math.PI/2;ring.position.y=.024;
 }
 let hub=mesh(new THREE.CircleGeometry(.15,64),hubMat,disc,false,false);
 hub.rotation.x=-Math.PI/2;hub.position.y=.025;
 let mark=box(.055,.029,0,.10,.003,.013,chalkM[0],disc);
 motion(x,...P.motion.disc.slice(0,2),p=>{
  disc.position.y=.035+p*DP.lift;
  disc.rotation.z=-p*DP.tilt;disc.scale.setScalar(Math.max(.001,p));
 });
 loopMotions.push(t=>disc.rotation.y=Math.max(0,t-20.65)*Math.PI*2*DP.turnsPerSecond);
 let play=new THREE.Group();g.add(play);play.position.set(.77,.06,0);
 let button=mesh(new THREE.CylinderGeometry(.24,.24,.04,32),chalkM[0],play); 
 let tri=mesh(new THREE.ConeGeometry(.12,.18,3),white,play);tri.rotation.x=Math.PI/2;tri.rotation.z=Math.PI/2;tri.position.y=.04;
 let bars=[];for(let dx of [-.06,.06]){let b=box(dx,.045,0,.055,.025,.21,white,play);bars.push(b)}
 loopMotions.push(t=>{let pause=t>=21.15;tri.visible=!pause;bars.forEach(b=>b.visible=pause)});
 let knob=sphere(.6,.06,.64,.065,.04,.065,chalkM[1],g);
 loopMotions.push(t=>knob.position.x=.3+Math.max(0,Math.min(1,(t-20.7)/1.7))*1.08);
 for(let i=0;i<3;i++){
 let note=new THREE.Group();g.add(note);
 sphere(0,0,0,.09,.045,.07,chalkM[i],note);
 rod(V(.065,0,0),V(.065,.30,0),.021,chalkM[i],note);
 rod(V(.065,.30,0),V(.20,.21,0),.025,chalkM[i],note);
 motion(x,21.05+i*.28,.75,p=>{note.position.set(-.8+i*.34,.08+p*.85,-.5-p*.22);
 note.rotation.z=p*.5;note.scale.setScalar(Math.max(.001,Math.sin(p*Math.PI)))});
 }
 for(let i=0;i<7;i++)glint(g,V(-1.5+i*.49,.08,i%2?.88:-.88),0x9deeff,x,20.72+i*.09,.65,.40);
 // Fine overlapping glow/dust layers drift along the cyan frame, not seven fixed dots.
 for(let i=0;i<64;i++){
  let side=i%4,u=dr(),xx=side<2?-1.64+u*3.28:(side===2?-1.64:1.64),
   zz=side<2?(side===0?-.90:.90):-.90+u*1.8;
  let s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:i%3?0x8af2e7:0xc5f5ff,
   transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
  g.add(s);
  motion(x,20.68+dr()*.35,.55+dr()*.70,p=>{
   s.position.set(xx+.09*Math.sin(p*5+i),.045+p*.075,zz+.045*Math.cos(p*4+i));
   s.scale.setScalar((.09+(i%5)*.034)*(.6+Math.sin(p*Math.PI)));
   s.material.opacity=Math.sin(p*Math.PI)*(.20+(i%4)*.055);
  });
 }

});
station(66,'matter-js','real-time physics in the browser',(g,x)=>{
 let cells=[[-1.55,0],[-.92,0],[-.29,-.29],[-.29,.29],[.34,0],[.97,-.29],[.97,.29],[1.60,0]];
 let grid=artPlane(x,0,3.8,1.6,(c,w,h)=>{
 cells.forEach(([xx,zz],i)=>{let u=xx+w/2-.27,v=zz+h/2-.25;
 c.strokeStyle='#e7dfcc';c.lineWidth=.036;c.strokeRect(u,v,.54,.50);
 c.fillStyle='#e7dfcc';c.font='.27px system-ui';c.fillText(String(i+1),u+.16,v+.35)});
 });revealFloor(grid,x,18.8,.75);
 let balls=[];
 for(let j=0;j<3;j++){
 let b=sphere(0,0,0,.13,.13,.13,chalkM[[0,1,4][j]],g);
 let sh=mesh(new THREE.CircleGeometry(.16,24),new THREE.MeshBasicMaterial({color:0x171717,transparent:true,opacity:.3,depthWrite:false}),g,false,false);
 sh.rotation.x=-Math.PI/2;balls.push([b,sh]);
 }
 loopMotions.push(t=>balls.forEach(([b,sh],j)=>{
 let u=Math.max(0,Math.min(7,(t-19.1-j*.23)*3.4)),i=Math.min(6,Math.floor(u)),f=u-i;
 let a=cells[i],c=cells[i+1],xx=a[0]+(c[0]-a[0])*f,zz=a[1]+(c[1]-a[1])*f;
 b.visible=sh.visible=t>=19.1+j*.23;b.position.set(xx,.15+Math.sin(f*Math.PI)*.46,zz);
 sh.position.set(xx,.035,zz);sh.material.opacity=.28*(1-Math.sin(f*Math.PI)*.5);
 }));
 rainbow(x,-1.2,4.2);
});
station(80,'anatomy','isometric cutaways of real machines',(g,x)=>{
 let body=new THREE.Group(),base=new THREE.Group(),top=new THREE.Group();g.add(body,base,top);
 box(0,.63,0,2.65,.38,.88,chalkM[4],base);
 box(0,.93,0,2.62,.58,.91,mat(0xb95a8d,.93),body);
 box(-.25,1.25,0,2.2,.14,1.07,mat(0xe4d1ad,.95),body);
 box(1.0,.95,0,.64,.56,.91,mat(0x8c75af,.95),body);
 box(-.35,.98,.47,1.13,.40,.03,mat(0x78bfc5,.9),body);
 box(-.35,.72,.62,1.3,.05,.30,chalkM[2],body);
 box(1.01,1.04,.47,.44,.25,.026,mat(0x8bc5d8,.8),body);
 for(let i=0;i<8;i++)box(-.88+i*.17,1.14,.67,.17,.045,.38,mat(i%2?0xd5e8c2:0xf2a1c0,.93),body);
 let wheels=[];
 for(let xx of [-.91,.92]){let w=new THREE.Group();base.add(w);w.position.set(xx,.23,.47);
 torus(.23,.06,dark,w);torus(.10,.025,white,w);wheels.push(w)}
 rod(V(0,1.30,0),V(0,1.58,0),.04,white,top);
 let cone=mesh(new THREE.ConeGeometry(.13,.34,16),mat(0xcc9152,.95),top);cone.position.set(0,1.52,0);cone.rotation.z=Math.PI;
 sphere(0,1.70,0,.18,.18,.18,chalkM[0],top);
 let outline=[V(-1.3,.032,-.46),V(1.3,.032,-.46),V(1.3,.032,.46),V(-1.3,.032,.46),V(-1.3,.032,-.46)];
 drawChalk(outline,.025,chalkM[0],g,x,22.05,.35);
 motion(x,22.34,.35,p=>{body.visible=top.visible=p>.001;body.scale.y=top.scale.y=Math.max(.001,p)});
 loopMotions.push(t=>wheels.forEach(w=>w.rotation.z=-Math.max(0,t-22.3)*3.2));
 let parts=[];
 for(let i=0;i<4;i++){
 let part=new THREE.Group();g.add(part);parts.push(part);
 if(i===0){box(0,.15,0,.34,.30,.34,chalkM[4],part);box(0,.31,0,.38,.035,.37,white,part)}
 else if(i===1){box(0,.09,0,.37,.08,.30,chalkM[1],part);for(let j=0;j<3;j++){let c=mesh(new THREE.ConeGeometry(.045,.20,10),chalkM[1],part);c.position.set(-.12+j*.12,.22,0)}}
 else {let eng=mesh(new THREE.CylinderGeometry(.13,.13,.27,12),chalkM[i],part);eng.rotation.z=Math.PI/2;eng.position.y=.16}
 
 }
 motion(x,22.25,.50,p=>{g.scale.y=Math.max(.001,p)});
 motion(x,P.motion.truckExplode[0],P.motion.truckExplode[1],p=>{
 body.position.y=.60*p;top.position.y=.83*p;
 parts.forEach((o,i)=>o.position.set(-1.15+i*.62,.05+.02*Math.sin(p*Math.PI),.25+p*(.62+i*.16)));
 });
 let names=['freezer','cones','engine'];
 for(let i=0;i<3;i++){
 let a=V(-1+i*.95,.04,1.4),b=V(-1+i*.95,.40,.85+i*.16);
 drawChalk([a,b],.012,white,g,x,23.72+i*.08,.35);
 }
 for(let i=0;i<3;i++){
 let lab=artPlane(x-1+i*.95,1.6,.9,.33,(c)=>{c.fillStyle='#eee1c5';c.font='.18px system-ui';c.fillText(names[i],.03,.23)});
 revealFloor(lab,x,23.72+i*.08,.35);
 }
 for(let i=0;i<5;i++)glint(g,V(-1+i*.5,.14,.7),0xf4d5ff,x,22.4+i*.08,.7,.32);
});
station(86,'Remotion','make videos with React',(g,x)=>{
 let cells=artPlane(x,0,3.1,2.8,(c,w,h)=>{
 for(let i=0;i<5;i++){let yy=.12+i*.50;c.strokeStyle='#e7dfcc';c.lineWidth=.035;c.strokeRect(.15,yy,.72,.43);
 c.fillStyle='#e7dfcc';c.font='bold .25px system-ui';c.fillText(['1','2','3','…','90'][i],.23,yy+.31);
 line(c,[[.52,yy+.16],[.76,yy+.22],[.53,yy+.30],[.59,yy+.22],[.76,yy+.22]],'#a3c9ef',.02)}
 });revealFloor(cells,x,24.1,.45);
 let plane=new THREE.Group();g.add(plane);
 let verts=[0,.08,.25,-.46,0,-.28,0,.12,-.08,.46,0,-.28];
 let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
 geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
 geo.addGroup(0,3,0);geo.addGroup(3,3,1);
 mesh(geo,[chalkM[4],white],plane);
 loopMotions.push(t=>{
 let u=Math.max(0,Math.min(1,(t-P.motion.plane[0])/P.motion.plane[1]));
 plane.position.set(-1.05+Math.sin(u*Math.PI*2)*.15,.12+Math.sin(u*Math.PI)*.25,-1.05+u*2.1);
 plane.rotation.y=Math.PI*.1*Math.cos(u*6.28);plane.rotation.z=Math.sin(u*6.28)*.22;
 });
 for(let i=0;i<4;i++)glint(g,V(-1,.10,-.9+i*.58),0xb9e4ff,x,24.25+i*.23,.40,.24);
});
station(93,'logo-design-skill','a fresh identity for every idea',(g,x)=>{
 let lemon=new THREE.Group();g.add(lemon);
 sphere(-.15,.35,0,.52,.29,.31,chalkM[2],lemon);
 sphere(-.66,.35,0,.10,.09,.10,chalkM[1],lemon);
 sphere(.34,.35,0,.09,.08,.09,chalkM[2],lemon);
 let slice=new THREE.Group();g.add(slice);let rind=mesh(new THREE.CylinderGeometry(.28,.28,.06,32),chalkM[1],slice);rind.rotation.x=Math.PI/2;
 let pulp=mesh(new THREE.CircleGeometry(.245,32),chalkM[2],slice);pulp.position.z=.035;
 for(let i=0;i<8;i++){let a=i*Math.PI/4;rod(V(0,0,.041),V(Math.cos(a)*.23,Math.sin(a)*.23,.041),.009,white,slice)}
 let leaf=mesh(curvedBlade(.55,.14,.09,.04),chalkM[3],g);
 motion(x,P.motion.lemon[0],P.motion.lemon[1],p=>{lemon.scale.setScalar(Math.max(.001,p));lemon.position.y=Math.sin(p*Math.PI)*.10});
 motion(x,P.motion.lemon[2],P.motion.lemon[3],p=>{slice.position.set(.14+p*.27,.29,.22);slice.rotation.y=-p*.35;slice.scale.setScalar(Math.max(.001,p))});
 motion(x,P.motion.lemon[4],P.motion.lemon[5],p=>{leaf.position.set(.28,.55,0);leaf.rotation.z=-.8*p;leaf.scale.setScalar(Math.max(.001,p))});
 let word=artPlane(x,0,4,1.5,(c)=>{c.fillStyle='#e6d47a';c.font='italic .65px Georgia';c.fillText('Lemonade',.15,1.05)});
 revealFloor(word,x,25.45,.8);
 for(let i=0;i<5;i++){
 let pts=[];for(let j=0;j<20;j++){let u=j/19;pts.push(V(-1.5+i*.55+u*.4,.03,.5+u*(.7+i*.12)))}
 for(let j=1;j<pts.length;j+=4)drawChalk(pts.slice(j-1,Math.min(j+4,pts.length)),.011,chalkM[1],g,x,26.25+i*.05,.3);
 glint(g,V(-.5+i*.27,.18,.2),0xffd878,x,26.1+i*.12,.65,.35);
 }
});
// Distinct hand-drawn motifs instead of a repeated spiral stamp.
for(let i=0;i<40;i++){
 let x=5+i*2.28,z=-2.20+(i%3)*.10;
 let motif=artPlane(x,z,.62,.55,(c,w,h)=>{
  let col=['#ffc854','#84e3a0','#f78aaf','#82c9ff'][i%4],pts=[];
  if(i%4===0){for(let j=0;j<=10;j++){let a=-Math.PI/2+j*Math.PI/5,r=j%2?.10:.22;pts.push([w/2+Math.cos(a)*r,h/2+Math.sin(a)*r])}}
  else if(i%4===1){for(let j=0;j<=40;j++){let a=j/40*6.283;pts.push([w/2+.013*16*Math.sin(a)**3,h/2-.011*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))])}}
  else if(i%4===2){for(let j=0;j<=55;j++){let a=j*.20,r=j*.0034;pts.push([w/2+Math.cos(a)*r,h/2+Math.sin(a)*r])}}
  else {for(let j=0;j<=24;j++){let a=j/24*6.283;pts.push([w/2+Math.cos(a)*.13,h/2+Math.sin(a)*.13])}}
  line(c,pts,col,.018);
 });revealFloor(motif,x,4+i*.52,.35);
}
// End card is a separate 2D layer, like the original.
const end=document.querySelector('#end'),eg=end.getContext('2d');end.width=800;end.height=1000;
let names=['sculta','tldraw','anatomy','matter-js','hairline','p5.js','logo-design-skill','bang-motion','filmcraft','Manim','awesome-design-md','cadcraft','oil-ui','Remotion','HyperFrames'];
function drawEnd(t){
 eg.fillStyle='#25211b';eg.fillRect(0,0,800,1000);
 let title='15 repos.',n=Math.floor(Math.max(0,Math.min(1,(t-30.95)/.50))*title.length);
 eg.fillStyle='#e9e4d3';eg.font='italic bold 80px Georgia';eg.fillText(title.slice(0,n),210,128);
 eg.font='bold 34px system-ui';
 names.forEach((name,i)=>{
  let q=Math.max(0,Math.min(1,(t-31.18-i*.082)/.14));
  let txt=String(i+1).padStart(2,'0')+'  '+name;
  eg.fillStyle=['#e7dba1','#e4dcc8','#dfb4c3','#c8dbb0'][i%4];
  eg.fillText(txt.slice(0,Math.ceil(txt.length*q)),220,193+i*47);
 });
 if(t>32.6){eg.fillStyle='#d2bd7d';eg.font='23px system-ui';eg.fillText('All 15 links are in the post',220,944)}
}
drawEnd(34.8);
// The source overview is a compact, multi-lane composition, not the entire
// tracking path squeezed into a single row. Reposition the same live geometry.
const compactLayout=P.overview.layout;
// A curved ribbon follows the pavement in the overview.
let rc=canvas(128,256),rg=rc.getContext('2d');
['#fa5894','#fca951','#e9e366','#72cd87','#66bce4','#9a7cdb'].forEach((c,i)=>{
 rg.fillStyle=c;rg.fillRect(0,i*256/6,128,256/6+1)});
let rv=[],ru=[],ri=[];
for(let i=0;i<=80;i++){
 let u=i/80,x=64+17*u,z=2.6-.85*u+.45*Math.sin(u*Math.PI);
 rv.push(x,.032,z-.27,x,.032,z+.27);ru.push(u,0,u,1);
 if(i<80){let j=i*2;ri.push(j,j+1,j+2,j+1,j+3,j+2)}
}
let rgeo=new THREE.BufferGeometry();
rgeo.setIndex(ri);rgeo.setAttribute('position',new THREE.Float32BufferAttribute(rv,3));
rgeo.setAttribute('uv',new THREE.Float32BufferAttribute(ru,2));rgeo.computeVertexNormals();
let overviewRainbow=mesh(rgeo,new THREE.MeshBasicMaterial({map:tex(rc),transparent:true,side:THREE.DoubleSide,depthWrite:false}),scene,false,false);
overviewRainbow.visible=false;
// Fold all remaining floor motifs into the same physical scene, too.
const looseArt=scene.children.filter(o=>o.userData.floorArt&&!overviewRoots.has(o)&&o!==overviewRainbow);
const anchors=Object.keys(compactLayout).map(Number).sort((a,b)=>a-b);
for(let o of looseArt){
 let anchor=anchors.reduce((a,b)=>Math.abs(a-o.position.x)<Math.abs(b-o.position.x)?a:b);
 recordOverview(anchor,[o]);
}
function restoreLayout(){
 for(let a of overviewItems){a.o.position.copy(a.p);a.o.quaternion.copy(a.q);a.o.scale.copy(a.s);
 if(a.o.userData.rainbow)a.o.material.opacity=1}
 overviewRainbow.visible=false;overviewRainbow.material.opacity=0;
}
function worldFocus(x){
 let i=0;while(i<anchors.length-2&&x>anchors[i+1])i++;
 let a=anchors[i],b=anchors[i+1],u=Math.max(0,Math.min(1,(x-a)/(b-a)));
 let A=compactLayout[a],B=compactLayout[b];
 return A.map((v,j)=>v+(B[j]-v)*u);
}
let currentFocus=0;
function applyWorldLayout(wide){
 for(let a of overviewItems){
  let [x,z,k]=compactLayout[a.anchor],o=a.o;
  o.position.set(x+(o.position.x-a.anchor)*k,o.position.y*k,z+o.position.z*k);
  o.scale.multiplyScalar(k);
  if(o.userData.rainbow)o.material.opacity=1-wide;
  if(o.userData.artAnchor!==undefined && o.userData.labelAnchor===undefined && !o.userData.rainbow){
   o.material.opacity=wide+(1-wide)*(1-smooth(5,10,Math.abs(a.anchor-currentFocus)));
  }
  if(o.userData.stationAnchor!==undefined && wide<.95 && Math.abs(a.anchor-currentFocus)>10) o.visible=false;
  if(o.userData.labelAnchor!==undefined){
   let distance=Math.abs(a.anchor-currentFocus);
   o.material.opacity=wide+(1-wide)*(1-smooth(3.5,7.5,distance));
  }
 }
 overviewRainbow.visible=wide>.001;overviewRainbow.material.opacity=wide;
}
const overviewCam=new THREE.PerspectiveCamera(P.overview.fov,W/H,.08,220);
overviewCam.position.set(...P.overview.cameraPosition);overviewCam.up.set(.86,0,.50);
overviewCam.lookAt(...P.overview.target);overviewCam.rotateZ(P.overview.roll);
const composite=document.createElement('canvas');composite.id='composite';
Object.assign(composite.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'2',display:'none'});
document.querySelector('#stage').appendChild(composite);
document.querySelector('#end').style.zIndex='3';
const compositeCtx=composite.getContext('2d');
window.frameCanvas=renderer.domElement;
const keys=P.camera.keys;
// Camera observations at the same source time codes; interpolated between anchors.
const cameraKeys=P.camera.cameraKeys;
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
let freeMode=false,freeCamera=null,orbit=null,recorder=null,recordChunks=[],recordTimer=null;
const panCamera=new THREE.PerspectiveCamera(45,3,.1,400);
const zoomControl=document.querySelector('#pan-zoom'),positionControl=document.querySelector('#pan-position');
const panToggle=document.querySelector('#pan-toggle'),panPlay=document.querySelector('#pan-play');
const panControls=document.querySelector('#pan-controls');
function updatePanCamera(){
 let z=Number(zoomControl.value),offset=Number(positionControl.value)*7/z;
 // Zoom the projection only. Moving the camera as well caused an exaggerated
 // change and made the horizontal framing difficult to control.
 panCamera.position.set(72+offset,22,19);panCamera.lookAt(72+offset,0,0);
 panCamera.zoom=z;panCamera.updateProjectionMatrix();
 document.querySelector('#zoom-label').textContent=z.toFixed(1)+'×';
}
function syncPanControls(){
 panControls.hidden=!panorama;
 panToggle.textContent=panorama?'切换镜头预览':'打开全景总览';
 panToggle.setAttribute('aria-pressed',String(panorama));
 panPlay.textContent=panPlaying?'暂停全景动效':(panTime>=34.8?'重播全景动效':'播放全景动效');
}
function setPan(on){
 let wasPan=panorama;panorama=!!on;
 if(panorama&&!wasPan){panTime=t;panPlaying=true;playing=false}
 if(!panorama){if(wasPan)t=panTime;panPlaying=false;playing=false}
 document.querySelector('#play').textContent='播放';
 document.body.classList.toggle('panorama',panorama);
 renderer.setSize(panorama?1500:800,panorama?500:1000,false);
 renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
 if(freeCamera){freeCamera.aspect=panorama?3:.8;freeCamera.updateProjectionMatrix()}
 let extent=panorama?25:13;
 Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent});
 sun.shadow.camera.updateProjectionMatrix();
 updatePanCamera();syncPanControls();render(t);
}
window.setPan=setPan;
function adjustPan(){updatePanCamera();if(panorama)render(t)}
zoomControl.addEventListener('input',adjustPan);
positionControl.addEventListener('input',adjustPan);

// Refit the shot framing by subject rather than interpolating through empty space.
// [start,end,anchor, camera offset x/y/z, roll, fov].
const shotRigs=[
 [2.04,3.85,0, 1.7,2.8,3.8,-.32,42],
 [4.10,4.90,7, 2.1,6.1,2.8,-.30,41],
 [5.12,6.72,14, 2.4,5.6,3.5,-.34,42],
 [6.90,8.82,21, 2.5,5.8,3.5,-.35,42],
 [9.00,10.50,28, 1.1,2.6,6.0,-.14,44],
 [10.72,11.94,35, 2.6,6.3,2.4,-.43,42],
 [12.12,14.00,42, 2.0,6.1,2.7,-.35,42],
 [14.10,15.46,49, 1.7,3.3,5.0,-.12,41],
 [15.60,17.50,56, 2.4,5.8,3.3,-.30,42],
 [17.72,18.95,61, 2.3,6.0,3.0,-.29,42],
 [19.10,20.56,66, 2.5,5.7,3.2,-.38,42],
 [20.84,22.66,73, 1.9,5.3,3.6,-.30,41],
 [22.92,24.14,80, 2.1,3.8,5.2,-.24,42],
 [24.30,25.48,86, 1.7,6.0,2.8,-.27,42],
 [25.70,27.50,93, 2.3,4.5,4.8,-.31,42]
];
function fittedPose(r,t){
 let [a,b,id,dx,h,dz,roll,fov]=r,[x,z,k]=compactLayout[id],u=Math.max(0,Math.min(1,(t-a)/(b-a)));
 let drift=(u-.5)*.25;
 if(id===0){
  let bx=Math.min(2,Math.max(0,t-1.45)*.72),travel=smooth(1.55,2.18,t);
  x+=(-.98+(bx+.98)*travel)*k;z+=(.9-1.2*travel)*k;
 }
 return {p:V(x+(dx+drift)*k,h*k,z+dz*k),q:V(x+drift*.18*k,.23*k,z+.18*k),roll,fov,id};
}
function fittedShot(t){
 let i=0;while(i<shotRigs.length-1&&t>shotRigs[i][1])i++;
 let r=shotRigs[i],v=fittedPose(r,t);
 if(t<r[0]&&i>0){
  let prev=shotRigs[i-1],a=fittedPose(prev,prev[1]),u=smooth(prev[1],r[0],t);
  v.p.lerpVectors(a.p,v.p,u);v.q.lerpVectors(a.q,v.q,u);
  v.roll=a.roll+(v.roll-a.roll)*u;v.fov=a.fov+(v.fov-a.fov)*u;v.id=u<.5?a.id:v.id;
 }
 return v;
}
function render(t){
 restoreLayout();composite.style.display="none";window.frameCanvas=renderer.domElement;
 if(panorama){
  stations.forEach(g=>{g.visible=true;g.scale.y=1});
  applyMotions(panTime,false);updateWeather(panTime,false,72);assembly.update(3);
  bike.bike.position.x=0;for(let w of bike.wheels)w.rotation.z=0;
  for(let p of smoke)p.o.visible=false;
  applyWorldLayout(1);sun.position.set(74.8,14,-6.1);sun.target.position.set(72,0,.2);sun.intensity=P.light.overviewIntensity*look.sun;
  end.style.display='none';document.querySelector('#seek').value=panTime;
  document.querySelector('#clock').textContent='全景总览 · '+panTime.toFixed(1)+' / 34.8 s';
  renderer.render(scene,freeMode?freeCamera:panCamera);return;
 }
 let x=sample(t);currentFocus=x;let wide=smooth(...P.overview.transition,t),intro=1-smooth(0,2.5,t);
 let arrivals=new Map([[7,3.6],[14,5.7],[21,7.6],[28,9.1],[35,10.7],[42,12.1],[49,14.3],[56,16.2],[61,17.8],[66,19.2],[73,20.8],[80,22.5],[86,24.1],[93,26.0]]);
 stations.forEach(g=>{let a=arrivals.get(g.position.x);if(a!==undefined){let q=smooth(a-.6,a+.35,t);g.visible=q>.001;g.scale.y=animatedStations.has(g.position.x)?1:Math.max(.001,q)}});
 let bikeX=Math.min(2.0,Math.max(0,t-1.45)*.72);
 bike.bike.visible=true;bike.bike.rotation.y=P.bike.heading;bike.bike.scale.setScalar(P.bike.scale);
 let travel=smooth(1.55,2.18,t);
 bike.bike.position.set(-.98+(bikeX+.98)*travel,0,.9-1.2*travel);
 assembly.update(t);for(let w of bike.wheels)w.rotation.z=-bikeX/P.bike.wheelRadius;
 for(let p of smoke){
  let u=(t*2.2+p.phase)%1,life=1-u;
  p.o.visible=t<2.9;
  let wheel=(p.front?.68:-.68)*P.bike.scale;
  p.o.position.set(bike.bike.position.x+wheel*Math.cos(P.bike.heading)-u*p.v*.85,
   .04+Math.max(0,Math.sin(u*Math.PI)*.23-u*u*.11)*p.v,-.3-wheel*Math.sin(P.bike.heading)+p.side*u*.9);
  let r=(.035+u*.16)*p.v*P.bike.scale;p.o.scale.set(r,r*.8,1);
  p.o.material.opacity=life*.95*(1-smooth(2.05,2.9,t));
 }
 let close=1-smooth(0,1.9,t);
 let [dx,cy,cz,roll]=cameraAt(t);let pos=V(x+dx,cy,cz);
 let target=V(x,.22,.28);target.y+=.55*smooth(13.9,14.5,t)*(1-smooth(15.4,16.1,t));
 let follow=bike.bike.position.x*smooth(1.55,2.3,t)*(1-smooth(2.5,3.6,t));pos.x+=follow;target.x+=follow;
 // Source review 0.8s: chalk lettering; 1.5s: close wheel/splash; 2.5s: full bike.
 let introBlend=1-smooth(2.55,3.65,t);
 if(introBlend>0){
  let k=smooth(.80,1.50,t), k2=smooth(1.50,2.55,t);
  let ip=V(...P.camera.introPositions[0]).lerp(V(...P.camera.introPositions[1]),k).lerp(V(...P.camera.introPositions[2]),k2);
  let it=V(...P.camera.introTargets[0]).lerp(V(...P.camera.introTargets[1]),k).lerp(V(...P.camera.introTargets[2]),k2);
  ip.x+=.35*k;it.x+=.35*k;pos.lerp(ip,introBlend);target.lerp(it,introBlend);
 }
 // Match the original SUMMER shot: low angle, entire word and pavement visible.
 let summer=smooth(8.45,9.20,t)*(1-smooth(10.75,11.55,t));
 pos.lerp(V(27.5+(t-9.5)*.28,2.1,6.8),summer);
 target.lerp(V(28.0,.28,.25),summer);

 
 let focus=worldFocus(x),[fx,fz,scale]=focus;
 // Transform the camera with the same station scale and world placement.
 camera.position.set(fx+(pos.x-x)*scale,pos.y*scale,fz+pos.z*scale);
 camera.lookAt(V(fx+(target.x-x)*scale,target.y*scale,fz+target.z*scale));
 camera.rotateZ(roll*(1-introBlend));
 camera.position.lerp(overviewCam.position,wide);
 camera.quaternion.slerp(overviewCam.quaternion,wide);
 let discShot=smooth(20.25,20.65,t)*(1-smooth(22.25,22.65,t));
 camera.fov=(P.camera.fov+5*summer+5*discShot)*(1-wide)+P.overview.fov*wide;camera.updateProjectionMatrix();
 if(t>=2.04&&t<28.9){
  let rig=fittedShot(t),blend=smooth(2.04,2.50,t)*(1-smooth(28.1,28.9,t));
  let qcam=new THREE.PerspectiveCamera(rig.fov,W/H,.08,220);
  qcam.position.copy(rig.p);qcam.lookAt(rig.q);qcam.rotateZ(rig.roll);
  camera.position.lerp(qcam.position,blend);camera.quaternion.slerp(qcam.quaternion,blend);
  camera.fov=camera.fov+(rig.fov-camera.fov)*blend;camera.updateProjectionMatrix();
  if(blend>.5)currentFocus=rig.id;
 }

 let wet=smooth(...P.road.wetWindow,t);roadDetail.wet.value=wet;
 asphalt.clearcoat=P.road.dryClearcoat+(P.road.wetClearcoat-P.road.dryClearcoat)*wet;
 asphalt.clearcoatRoughness=P.road.dryCoatRoughness+(P.road.wetCoatRoughness-P.road.dryCoatRoughness)*wet;
 asphalt.roughness=P.road.dryRoughness+(P.road.wetRoughness-P.road.dryRoughness)*wet;
 asphalt.metalness=.01+.03*wet;
 reflection.visible=wet>.025;
 let lx=P.light.sunOffset[0]*(1-wide)+P.light.overviewOffset[0]*wide;
 let ly=P.light.sunOffset[1]*(1-wide)+P.light.overviewOffset[1]*wide;
 let lz=P.light.sunOffset[2]*(1-wide)+P.light.overviewOffset[2]*wide;
 sun.position.set(fx+lx,ly,fz+lz);
 sun.intensity=((P.light.dryIntensity+(P.light.wetIntensity-P.light.dryIntensity)*wet)*(1-wide)+P.light.overviewIntensity*wide)*look.sun;
 sun.target.position.set(fx,0,fz);
 applyMotions(t,false);updateWeather(t,false,fx);applyWorldLayout(wide);
 if(t<1.11||(t>4.10&&wide<.7))bike.bike.visible=false;
 // The opening title is not a persistent object in later close shots.
 if(t>=1.5&&wide<.95)introText.visible=false;else introText.visible=true;
 drawEnd(t);end.style.opacity=String(smooth(30.7,31.25,t));end.style.display=t>=30.7?'block':'none';
 document.querySelector('#seek').value=t;document.querySelector('#clock').textContent=t.toFixed(2)+' / 34.80 s';
 renderer.render(scene,freeMode?freeCamera:camera);
}
const look={sun:1,environment:1,reflection:1,roughness:.48,shadow:.35,exposure:.94,paintRoughness:.32};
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
seek.oninput=()=>{playing=false;play.textContent='播放';if(panorama){panTime=+seek.value;render(t)}else{t=+seek.value;render(t)}};
let notes=[];document.querySelector('#add').onclick=()=>{let v=document.querySelector('#note').value.trim();if(!v)return;let at=(panorama?panTime:t).toFixed(2);notes.push([at,v]);let li=document.createElement('li');li.textContent=at+'s '+v;document.querySelector('#notes').appendChild(li);document.querySelector('#note').value=''};
document.querySelector('#copy').onclick=async()=>{let s=notes.map(n=>n[0]+'s '+n[1]).join('\n');try{await navigator.clipboard.writeText(s)}catch{document.querySelector('#note').value=s;document.querySelector('#note').select()}};
document.querySelector('#pan-toggle').onclick=()=>{playing=false;play.textContent='播放';setPan(!panorama)};
document.querySelector('#pan-play').onclick=()=>{
 if(!panorama)return;
 if(panTime>=34.8)panTime=0;
 panPlaying=!panPlaying;syncPanControls();render(t);
};
// A separate camera lets the user move without changing the authored shot path.
const freeToggle=document.querySelector('#free-toggle'),freePanel=document.querySelector('#free-controls');
const coords=['cam-x','cam-y','cam-z','aim-x','aim-y','aim-z'].map(id=>document.getElementById(id));
const captureButton=document.querySelector('#capture-shot'),recordButton=document.querySelector('#record-shot');
function showCameraCoords(){
 if(!freeMode||!orbit)return;
 let vals=[...freeCamera.position.toArray(),...orbit.target.toArray()];
 coords.forEach((el,i)=>{if(document.activeElement!==el)el.value=vals[i].toFixed(2)});
}
const dragMode=document.querySelector('#drag-mode');
function setDragMode(){
 if(!orbit)return;
 let pan=dragMode.value==='pan';
 orbit.mouseButtons.LEFT=pan?THREE.MOUSE.PAN:THREE.MOUSE.ROTATE;
 orbit.mouseButtons.RIGHT=pan?THREE.MOUSE.ROTATE:THREE.MOUSE.PAN;
 orbit.touches.ONE=pan?THREE.TOUCH.PAN:THREE.TOUCH.ROTATE;
 orbit.touches.TWO=THREE.TOUCH.DOLLY_PAN;
 document.querySelector('#drag-help').textContent=pan?
  '左键拖动平移，右键拖动旋转，滚轮缩放。手机单指平移，双指缩放或平移。':
  '左键拖动旋转，右键拖动平移，滚轮缩放。手机单指旋转，双指缩放或平移。';
}
dragMode.addEventListener('change',setDragMode);
function moveFreeCamera(direction){
 if(!freeMode||!orbit)return;
 let step=Math.max(.01,Math.min(100,Number(document.querySelector('#move-step').value)||1));
 let right=new THREE.Vector3(1,0,0).applyQuaternion(freeCamera.quaternion);
 right.y=0;right.normalize();
 let forward=freeCamera.getWorldDirection(new THREE.Vector3());forward.y=0;
 if(forward.lengthSq()<.00001)forward.set(0,0,-1);else forward.normalize();
 let delta=new THREE.Vector3();
 if(direction==='left')delta.copy(right).multiplyScalar(-step);
 if(direction==='right')delta.copy(right).multiplyScalar(step);
 if(direction==='forward')delta.copy(forward).multiplyScalar(step);
 if(direction==='back')delta.copy(forward).multiplyScalar(-step);
 if(direction==='up')delta.y=step;
 if(direction==='down')delta.y=-step;
 freeCamera.position.add(delta);orbit.target.add(delta);
 orbit.update();showCameraCoords();render(t);
}
document.querySelectorAll('[data-camera-move]').forEach(btn=>btn.addEventListener('click',()=>moveFreeCamera(btn.dataset.cameraMove)));
window.addEventListener('keydown',e=>{
 if(!freeMode||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
 let keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'forward',ArrowDown:'back',a:'left',d:'right',w:'forward',s:'back',q:'down',e:'up'};
 let dir=keys[e.key]||keys[e.key.toLowerCase()];
 if(dir){e.preventDefault();moveFreeCamera(dir)}
});
function initFreeCamera(){
 freeCamera=new THREE.PerspectiveCamera(41, .8,.08,400);
 orbit=new OrbitControls(freeCamera,renderer.domElement);
 orbit.enabled=false;orbit.enableDamping=false;orbit.minDistance=.35;orbit.maxDistance=100;orbit.screenSpacePanning=true;setDragMode();
 renderer.domElement.style.touchAction='auto';
 orbit.addEventListener('change',()=>{if(freeMode){showCameraCoords();render(t)}});
}
function setFree(on){
 if(on===freeMode)return;
 if(!on&&recorder&&recorder.state==='recording')recorder.stop();
 if(on){
  let src=panorama?panCamera:camera;
  freeCamera.copy(src);freeCamera.aspect=panorama?3:.8;freeCamera.updateProjectionMatrix();
  if(panorama)orbit.target.set(72+Number(positionControl.value)*7/Number(zoomControl.value),0,0);
  else orbit.target.copy(src.position).addScaledVector(src.getWorldDirection(new THREE.Vector3()),4);
  freeMode=true;orbit.enabled=true;renderer.domElement.style.touchAction='none';orbit.update();
 }else{
  freeMode=false;orbit.enabled=false;renderer.domElement.style.touchAction='auto';
 }
 freePanel.hidden=!freeMode;freeToggle.textContent=freeMode?'退出自由镜头':'自由镜头';
 zoomControl.disabled=positionControl.disabled=freeMode;
 freeToggle.setAttribute('aria-pressed',String(freeMode));
 showCameraCoords();render(t);
}
freeToggle.onclick=()=>setFree(!freeMode);
coords.forEach(el=>el.addEventListener('change',()=>{
 if(!freeMode)return;
 let a=coords.map(e=>Number(e.value));
 if(a.some(v=>!Number.isFinite(v)))return;
 freeCamera.position.set(...a.slice(0,3));orbit.target.set(...a.slice(3));orbit.update();showCameraCoords();render(t);
}));
function downloadBlob(blob,name){
 let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
captureButton.onclick=()=>{
 if(!freeMode)return;render(t);
 renderer.domElement.toBlob(b=>{if(b)downloadBlob(b,'bike-camera-shot.png')},'image/png');
};
recordButton.onclick=()=>{
 if(!freeMode)return;
 if(recorder&&recorder.state==='recording'){recorder.stop();return}
 if(!renderer.domElement.captureStream||typeof MediaRecorder==='undefined'){
  document.querySelector('#camera-status').textContent='当前浏览器不支持录制，请使用拍照。';return;
 }
 let stream=renderer.domElement.captureStream(24);
 let mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(x=>MediaRecorder.isTypeSupported(x));
 if(!mime){stream.getTracks().forEach(x=>x.stop());document.querySelector('#camera-status').textContent='当前浏览器不支持视频录制。';return}
 try{
  recordChunks=[];recorder=new MediaRecorder(stream,{mimeType:mime});
  recorder.ondataavailable=e=>{if(e.data.size)recordChunks.push(e.data)};
  recorder.onstop=()=>{clearTimeout(recordTimer);stream.getTracks().forEach(x=>x.stop());
   downloadBlob(new Blob(recordChunks,{type:mime}),mime.includes('mp4')?'bike-camera-shot.mp4':'bike-camera-shot.webm');
   recordButton.textContent='开始录制';document.querySelector('#camera-status').textContent='镜头录制已保存。';recorder=null;
  };
  recorder.start();recordButton.textContent='停止并保存';document.querySelector('#camera-status').textContent='录制中，可拖动镜头，最长 30 秒。';
  recordTimer=setTimeout(()=>{if(recorder&&recorder.state==='recording')recorder.stop()},30000);
 }catch(e){stream.getTracks().forEach(x=>x.stop());document.querySelector('#camera-status').textContent='录制失败，请使用拍照。'}
};
function tick(now){
 let dt=Math.max(0,Math.min(.25,(now-last)/1000));
 if(panorama&&panPlaying){
  panTime=Math.min(34.8,panTime+dt);
  if(panTime>=34.8){panPlaying=false;syncPanControls()}
  render(t);
 }else if(playing){
  t=Math.min(34.8,t+dt);if(t>=34.8){playing=false;play.textContent='播放'}render(t)
 }
 if(recorder&&recorder.state==='recording'&&!panPlaying&&!playing)render(t);
 last=now;requestAnimationFrame(tick)
}
function ready(){if(maps.every(t=>t.image&&t.image.complete&&t.image.naturalWidth)){window.renderAt=render;window.renderer=renderer;window.sceneReady=true;initFreeCamera();setPan(false);playing=false;play.textContent='播放';last=performance.now();requestAnimationFrame(tick)}else setTimeout(ready,50)}ready();

