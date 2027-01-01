import P from './parameters.json';
export function makeBike(THREE,scene,mat,mesh,box,rod,torus,V){
// Bicycle, built as one articulated group.
const bike=new THREE.Group();scene.add(bike);
const blue=new THREE.MeshPhysicalMaterial({color:0x0751a0,roughness:P.bike.paintRoughness,metalness:P.bike.paintMetalness,clearcoat:P.bike.clearcoat,clearcoatRoughness:P.bike.clearcoatRoughness}),
blueHi=new THREE.MeshPhysicalMaterial({color:0x2878d0,roughness:P.bike.paintRoughness+.03,metalness:P.bike.paintMetalness-.03,clearcoat:P.bike.clearcoat,clearcoatRoughness:P.bike.clearcoatRoughness}),
chrome=mat(0xcbd6df,.16,.92),rubber=mat(0x181b1e,.88,.015),dark=mat(0x282d30,.34,.72),saddle=mat(parseInt(P.bike.saddleColor.slice(1),16),.82,.02),spoke=mat(0xc3cad1,.23,.85);
// Smooth swept tubes for a welded steel frame, curved fork and flexible cables.
function tube(points,r,m,p=bike,segments=32){
 let curve=new THREE.CatmullRomCurve3(points);
 return mesh(new THREE.TubeGeometry(curve,segments,r,14,false),m,p)
}
function collar(a,b,r,m,p=bike){let d=b.clone().sub(a).normalize().multiplyScalar(.012);return rod(a.clone().sub(d),a.clone().add(d),r,m,p)}
// Microscopic paint and rubber roughness; fixed seed, no reference-image pixels.
let seed=3381,noise=new Uint8Array(128*128*4);
for(let i=0;i<128*128;i++){seed=(seed*1664525+1013904223)>>>0;let q=150+(seed>>>25);
 noise.set([q,q,q,255],i*4)}
let micro=new THREE.DataTexture(noise,128,128,THREE.RGBAFormat);
micro.wrapS=micro.wrapT=THREE.RepeatWrapping;micro.repeat.set(5,3);
micro.generateMipmaps=true;micro.minFilter=THREE.LinearMipmapLinearFilter;micro.needsUpdate=true;
blue.roughnessMap=micro;blueHi.roughnessMap=micro;rubber.bumpMap=micro;rubber.bumpScale=.008;
const wheels=[];
function wheel(cx){let w=new THREE.Group();bike.add(w);w.position.set(cx,.445,0);wheels.push(w);
let tire=torus(.416,.028,rubber,w);torus(.388,.013,chrome,w);
let strip=torus(.407,.004,mat(0x867c63,.7),w);strip.position.z=.022;
rod(V(0,0,-.073),V(0,0,.073),.032,chrome,w);
for(let side of [-1,1]){rod(V(0,0,side*.037),V(0,0,side*.048),.052,chrome,w);
 rod(V(0,0,side*.071),V(0,0,side*.079),.019,dark,w);}
for(let i=0;i<36;i++){let a=i/36*Math.PI*2,side=i%2?1:-1,b=a+side*.27;
rod(V(.042*Math.cos(b),.042*Math.sin(b),side*.045),V(.382*Math.cos(a),.382*Math.sin(a),0),.0021,spoke,w);
}
rod(V(.345,0,0),V(.39,0,0),.006,dark,w);
// Fine diagonal tread impressions on the tyre crown
let tread=new THREE.InstancedMesh(new THREE.BoxGeometry(.018,.003,.018),mat(0x25282a,.92),120);
let d=new THREE.Object3D();for(let i=0;i<120;i++){let a=i/120*Math.PI*2,side=i%2?1:-1;
d.position.set(.441*Math.cos(a),.441*Math.sin(a),side*.008);
d.rotation.set(0,side*.48,a-Math.PI/2);d.updateMatrix();tread.setMatrixAt(i,d.matrix)}w.add(tread);
return w}
wheel(-.68);wheel(.68);
const rear=V(-.68,.445,0),bb=V(-.05,.40,0),seat=V(-.30,1.035,0),headTop=V(.40,1.015,0),headBot=V(.45,.855,0),front=V(.68,.445,0);
tube([bb,V(-.16,.70,0),seat],.026,blue);
tube([seat,V(.02,1.027,0),headTop],.026,blue);
tube([bb,V(.12,.59,0),headBot],.034,blue);
rod(headBot,headTop,.035,blue,bike);
for(let z of [-.045,.045]){
 tube([V(rear.x,rear.y,z),V(-.50,.43,z),V(bb.x,bb.y,z*.5)],.014,blue);
 tube([V(rear.x,rear.y,z),V(-.52,.73,z),V(seat.x,seat.y-.035,z*.2)],.014,blue);
 tube([V(headBot.x,headBot.y,z*.6),V(.50,.70,z),V(.60,.48,z),V(front.x,front.y,z)],.017,blueHi);
}
for(let [a,b,r] of [[seat,headTop,.027],[bb,headBot,.035],[headBot,headTop,.036]])collar(a,b,r,blueHi);
rod(seat,V(-.34,1.155,0),.016,chrome,bike);
let sd=mesh(new THREE.SphereGeometry(1,32,16),saddle,bike);sd.scale.set(.175,.035,.087);sd.position.set(-.38,1.17,0);
let sdN=mesh(new THREE.SphereGeometry(1,24,12),saddle,bike);sdN.scale.set(.105,.026,.043);sdN.position.set(-.26,1.16,0);
rod(headTop,V(.37,1.17,0),.018,chrome,bike);
tube([V(.37,1.17,0),V(.45,1.20,0),V(.46,1.20,.12),V(.40,1.19,.24)],.015,chrome);
tube([V(.45,1.20,0),V(.46,1.20,-.12),V(.40,1.19,-.24)],.015,chrome);
for(let side of [-1,1]){
 rod(V(.44,1.20,side*.16),V(.39,1.19,side*.26),.023,rubber,bike);
 tube([V(.44,1.18,side*.16),V(.51,1.14,side*.19),V(.52,1.09,side*.20)],.006,chrome);
 tube([V(.47,1.17,side*.16),V(.64,1.08,side*.14),V(.60,.92,side*.07),V(.47,.85,side*.04)],.004,dark);
}
let gear=torus(.103,.010,chrome,bike);gear.position.copy(bb);gear.position.z=.063;
for(let i=0;i<5;i++){let a=i/5*Math.PI*2;rod(V(bb.x,bb.y,.063),V(bb.x+.09*Math.cos(a),bb.y+.09*Math.sin(a),.063),.009,chrome,bike)}
for(let i=0;i<42;i++){let a=i/42*Math.PI*2;let o=box(bb.x+.112*Math.cos(a),bb.y+.112*Math.sin(a),.063,.012,.008,.013,dark,bike);o.rotation.z=a}
rod(V(-.05,.40,.07),V(.035,.30,.07),.012,chrome,bike);box(.035,.30,.105,.095,.024,.075,rubber,bike);
rod(V(-.05,.40,-.07),V(-.135,.50,-.07),.012,chrome,bike);box(-.135,.50,-.105,.095,.024,.075,rubber,bike);
// Chain links, rear sprocket and brake bridges.
let cog=torus(.054,.008,chrome,bike);cog.position.copy(rear);cog.position.z=.062;
for(let [a,b] of [[V(-.68,.499,.064),V(-.05,.51,.064)],[V(-.68,.391,.064),V(-.05,.29,.064)]]){
 rod(a,b,.004,dark,bike);
 for(let i=0;i<38;i++){let q=a.clone().lerp(b,i/38);rod(q.clone().add(V(0,0,-.003)),q.clone().add(V(0,0,.003)),.0055,chrome,bike)}
}
for(let side of [-1,1]){tube([V(.52,.77,0),V(.56,.80,side*.035),V(.58,.75,side*.04)],.007,chrome)}
// Small paint decal on the down tube.
let decal=box(.095,.58,.034,.16,.017,.002,mat(0xd0e1ef,.45),bike);decal.rotation.z=.72;


return {bike,wheels,blue,blueHi};
}