// Reproducible, scene-specific road and canopy detail for BIKE TWO.
export function enhanceRoad(THREE,mat,P){
 const wet={value:0};
 mat.onBeforeCompile=s=>{
  s.uniforms.uRoadWet=wet;s.uniforms.uGrainFrequency={value:P.grainFrequency};s.uniforms.uWetFreq={value:new THREE.Vector3(...P.wetMaskFrequency)};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRoadP;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvRoadP=(modelMatrix*vec4(position,1.0)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',[
   '#include <common>','varying vec3 vRoadP; uniform float uRoadWet; uniform float uGrainFrequency; uniform vec3 uWetFreq;',
   'float rh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
   'float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+vec2(1,1)),f.x),f.y);}'
  ].join('\n')).replace('#include <map_fragment>',[
   '#include <map_fragment>',
   'vec2 rp=vRoadP.xz; float grain=rn(rp*uGrainFrequency); float aa=1.0-smoothstep(.5,2.0,max(fwidth(rp.x),fwidth(rp.y))*uGrainFrequency);',
   'float wetMask=smoothstep(.40,.70,.56*rn(rp*uWetFreq.x)+.29*rn(rp*uWetFreq.y)+.15*rn(rp*uWetFreq.z));',
   'diffuseColor.rgb*=mix(1.0,.40+1.20*grain,aa);',
   'diffuseColor.rgb*=1.0-.20*uRoadWet*wetMask;'
  ].join('\n')).replace('#include <roughnessmap_fragment>',[
   '#include <roughnessmap_fragment>',
   'roughnessFactor=mix(roughnessFactor,0.16+0.18*grain,uRoadWet*wetMask*.85);'
  ].join('\n'));
 };
 mat.customProgramCacheKey=()=> 'bike-two-road-grain-v5';
 return {wet};
}
export function addCanopy(THREE,scene){
 let seed=81723;const r=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const leaves=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),
  new THREE.MeshStandardMaterial({roughness:1}),18*32);
 const d=new THREE.Object3D();let n=0;
 const bark=new THREE.MeshStandardMaterial({color:0x55473a,roughness:1});
 for(let j=0;j<18;j++){
  let x=-32+j*9.1,z=-8.3-(r()*.8),h=9+r()*3;
  let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.24,h,8),bark);
  trunk.position.set(x,h/2,z);trunk.castShadow=false;scene.add(trunk);
  for(let k=0;k<4;k++){
   let dir=new THREE.Vector3((r()-.5)*4,1.3+r()*1.5,(r()-.5)*3);
   let br=new THREE.Mesh(new THREE.CylinderGeometry(.04,.10,dir.length(),6),bark);
   br.position.set(x,h-2,z).addScaledVector(dir,.5);
   br.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());br.castShadow=false;scene.add(br);
  }
  for(let k=0;k<32;k++){
   let a=r()*Math.PI*2,rad=Math.sqrt(r())*3.6;
   d.position.set(x+Math.cos(a)*rad,h+(r()-.5)*2.5,z+Math.sin(a)*rad*.65);
   d.rotation.set(r()*3,r()*3,r()*3);let q=.34+r()*.8;d.scale.set(q*1.4,q*.7,q);d.updateMatrix();
   leaves.setMatrixAt(n,d.matrix);leaves.setColorAt(n,new THREE.Color().setHSL(.21+r()*.08,.30+r()*.22,.12+r()*.12));n++;
  }
 }
 leaves.castShadow=false;leaves.receiveShadow=true;scene.add(leaves);
}
