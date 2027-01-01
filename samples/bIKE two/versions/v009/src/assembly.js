export function createAssembly(THREE,scene,bike,letters){
 let seed=27183;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const smooth=(a,b,t)=>{let q=Math.max(0,Math.min(1,(t-a)/(b-a)));return q*q*(3-2*q)};
 let build={value:0},mats=new Map(),root=bike.bike;
 root.updateMatrixWorld(true);let inv=root.matrixWorld.clone().invert(),targets=[];
 root.traverse(o=>{
  if(!o.isMesh)return;
  let geo=o.geometry.clone(),p=geo.attributes.position,rel=inv.clone().multiply(o.matrixWorld);
  let isWheel=false;for(let q=o.parent;q&&q!==root;q=q.parent)if(bike.wheels.includes(q))isWheel=true;
  let rank=new Float32Array(p.count),v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(rel);
   let a=Math.atan2(v.y-.445,v.x-(v.x<0?-.68:.68));if(a<0)a+=Math.PI*2;
   rank[i]=o.isInstancedMesh?.88:isWheel?.07+.39*a/(Math.PI*2):.27+.55*Math.max(0,Math.min(1,(v.y-.08)/1.15))+.08*(v.x+.7)/1.4;
   if(i%7===0&&targets.length<12000)targets.push(v.clone());
  }
  geo.setAttribute('buildRank',new THREE.BufferAttribute(rank,1));o.geometry=geo;
  function material(m){
   if(mats.has(m))return mats.get(m);
   let n=m.clone(),prior=m.onBeforeCompile;
   n.onBeforeCompile=s=>{
    if(prior)prior.call(m,s);
    s.uniforms.uBuild=build;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float buildRank; varying float vBuild;')
     .replace('#include <begin_vertex>','#include <begin_vertex>\nvBuild=buildRank;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uBuild; varying float vBuild;')
     .replace('#include <alphatest_fragment>','#include <alphatest_fragment>\nif(vBuild>uBuild) discard;')
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(0.30,0.52,0.85)*(1.0-smoothstep(0.0,0.055,uBuild-vBuild));');
   };
   n.customProgramCacheKey=()=> 'bike-build-v9';mats.set(m,n);return n;
  }
  o.material=Array.isArray(o.material)?o.material.map(material):material(o.material);
 });
 let group=new THREE.Group();scene.add(group);
 let n=1000,geom=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),
  new THREE.MeshBasicMaterial({color:0xffffff}),n),dummy=new THREE.Object3D();
 group.add(geom);geom.frustumCulled=false;
 let tq=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),.53);
 let particles=Array.from({length:n},(_,i)=>{
  let u=rand(),from=new THREE.Vector3(-1.75+u*1.55,.035+rand()*.10,.80+rand()*.18);
  let to=(targets[Math.floor(rand()*targets.length)]||new THREE.Vector3()).clone().multiplyScalar(.8).applyQuaternion(tq).add(new THREE.Vector3(-.98,0,.9));
  geom.setColorAt(i,new THREE.Color().setHSL(.56+rand()*.10,.15+rand()*.35,.65+rand()*.32));
  return {from,to,start:1.01+u*.32+rand()*.12,life:.22+rand()*.35,arc:.04+rand()*.22,r:.004+rand()*.013};
 });
 geom.instanceColor.needsUpdate=true;
 let c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64);
 gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.16,'rgba(220,240,255,.65)');
 gr.addColorStop(.48,'rgba(170,212,255,.17)');gr.addColorStop(1,'rgba(150,190,255,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128);
 let map=new THREE.CanvasTexture(c),glows=[];
 for(let i=0;i<36;i++){
  let s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
  group.add(s);glows.push(s);
 }
 let tmp=new THREE.Vector3();
 function update(t){
  build.value=t>=2?1.2:smooth(1.08,1.67,t)*1.1;
  group.visible=t>1.01&&t<1.95;
  if(group.visible){
   particles.forEach((p,i)=>{
    let u=Math.max(0,Math.min(1,(t-p.start)/p.life)),q=u*u*(3-2*u);
    tmp.copy(p.from).lerp(p.to,q);tmp.y+=Math.sin(u*Math.PI)*p.arc;
    dummy.position.copy(tmp);let z=p.r*Math.sin(u*Math.PI);dummy.scale.set(z*1.8,z,z);dummy.rotation.set(u*4,i*.17,u*3);dummy.updateMatrix();geom.setMatrixAt(i,dummy.matrix);
   });geom.instanceMatrix.needsUpdate=true;
   glows.forEach((s,i)=>{
    let p=particles[i*23%n],u=Math.max(0,Math.min(1,(t-p.start)/p.life));
    s.position.copy(p.from).lerp(p.to,u);s.position.y+=Math.sin(u*Math.PI)*p.arc;
    s.scale.setScalar(.10+.15*Math.sin(u*Math.PI));s.material.opacity=Math.sin(u*Math.PI)*.50;
   });
  }
  letters.visible=t<1.5||t>30.8;
  letters.traverse(o=>{if(o.isMesh){for(let m of (Array.isArray(o.material)?o.material:[o.material])){
   m.transparent=true;m.opacity=t>30.8?1:1-smooth(1.06,1.48,t);m.depthWrite=m.opacity>.98;
  }}});
 }
 return {group,update};
}
