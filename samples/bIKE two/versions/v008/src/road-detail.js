// Deterministic, tileable aggregate and canopy illumination for this scene.
export function createAggregateMaps(THREE,P){
 const N=1024,C=164, count=C*C;
 let seed=78231;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 let ox=new Float32Array(count),oy=new Float32Array(count),tone=new Float32Array(count),warm=new Float32Array(count);
 for(let i=0;i<count;i++){ox[i]=.08+.84*rand();oy[i]=.08+.84*rand();tone[i]=rand();warm[i]=rand()-.5}
 let h=new Float32Array(N*N), al=new Uint8Array(N*N*4), ro=new Uint8Array(N*N*4);
 const sm=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let gx=x*C/N,gy=y*C/N,ix=Math.floor(gx),iy=Math.floor(gy),d1=9,d2=9,id=0,dx1=0,dy1=0;
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
   let u=(ix+k+C)%C,v=(iy+j+C)%C,i=v*C+u,dx=gx-(ix+k+ox[i]),dy=gy-(iy+j+oy[i]);
   let d=dx*dx+dy*dy;
   if(d<d1){d2=d1;d1=d;id=i;dx1=dx;dy1=dy}else if(d<d2)d2=d;
  }
  let edge=sm(.018,.20,Math.sqrt(d2)-Math.sqrt(d1)),n=rand(),t=tone[id];
  let facet=Math.max(0,1-Math.sqrt(d1)*.55+dx1*.15-dy1*.12);
  let z=edge*(.30+.70*t)*facet;
  h[y*N+x]=z*.85+n*.15;
  let binder=34+n*14,stone=51+43*t+12*n+8*(facet-.7);
  let val=binder*(1-edge)+stone*edge;
  let i=(y*N+x)*4,w=warm[id]*7*edge;
  al.set([val+w+2,val+w*.3+1,val-w-2,255],i);
  let rough=220-38*edge*t+15*n;ro.set([rough,rough,rough,255],i);
 }
 let no=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let dx=h[y*N+(x+N-1)%N]-h[y*N+(x+1)%N],dy=h[((y+N-1)%N)*N+x]-h[((y+1)%N)*N+x];
  let nx=dx*.95,ny=dy*.95,nz=1,l=Math.hypot(nx,ny,nz),i=(y*N+x)*4;
  no.set([(nx/l*.5+.5)*255,(ny/l*.5+.5)*255,(nz/l*.5+.5)*255,255],i);
 }
 function texture(data,srgb=false){
  let t=new THREE.DataTexture(data,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.set(165/P.tileMeters,20/P.tileMeters);
  t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;
  if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t;
 }
 return {color:texture(al,true),normal:texture(no),rough:texture(ro)};
}
// A soft projection of overlapping foliage masses; no opaque black decal.
export function createCanopyMask(THREE,P){
 const W=1024,H=768;let seed=9331;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function grid(nx,ny){let d=Float32Array.from({length:nx*ny},rand);return (u,v)=>{
  let x=u*nx,y=v*ny,ix=Math.floor(x),iy=Math.floor(y),a=x-ix,b=y-iy;
  a=a*a*(3-2*a);b=b*b*(3-2*b);
  let g=(i,j)=>d[((j%ny+ny)%ny)*nx+(i%nx+nx)%nx];
  return (g(ix,iy)*(1-a)+g(ix+1,iy)*a)*(1-b)+(g(ix,iy+1)*(1-a)+g(ix+1,iy+1)*a)*b;
 }}
 let layers=[grid(3,2),grid(7,5),grid(18,12),grid(43,29),grid(104,70),grid(230,153)];
 let d=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let u=x/W,v=y/H;
  let warp=layers[1](u,v)-.5,uu=u+.025*warp,vv=v+.035*(layers[0](u,v)-.5);
  let n=.34*layers[0](uu,vv)+.26*layers[1](uu,vv)+.18*layers[2](uu,vv)+
    .11*layers[3](uu,vv)+.07*layers[4](uu,vv)+.04*layers[5](uu,vv);
  let t=Math.max(0,Math.min(1,(n-P.canopy.threshold)/P.canopy.penumbra));t=t*t*(3-2*t);
  let i=(y*W+x)*4,q=Math.round(t*255);d.set([q,q,q,255],i);
 }
 let t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;t.needsUpdate=true;return t;
}
export function enhanceRoad(THREE,mat,P){
 const wet={value:0},canopy={value:createCanopyMask(THREE,P)};
 mat.onBeforeCompile=s=>{
  s.uniforms.uRoadWet=wet;s.uniforms.uCanopy=canopy;s.uniforms.uCanopyScale={value:new THREE.Vector2(...P.canopy.worldSize)};
  s.uniforms.uCanopyOffset={value:new THREE.Vector2(...P.canopy.offset)};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRoadP;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvRoadP=(modelMatrix*vec4(position,1.0)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',[
   '#include <common>','varying vec3 vRoadP; uniform float uRoadWet; uniform sampler2D uCanopy; uniform vec2 uCanopyScale; uniform vec2 uCanopyOffset;',
   'float rh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
   'float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+vec2(1,1)),f.x),f.y);}'
  ].join('\n')).replace('#include <map_fragment>',[
   '#include <map_fragment>',
   'vec2 rp=vRoadP.xz; float canopyShade=texture2D(uCanopy,rp/uCanopyScale+uCanopyOffset).r;',
   'float wetMask=smoothstep(.40,.70,.56*rn(rp*.47)+.29*rn(rp*1.8)+.15*rn(rp*5.7));',
   'diffuseColor.rgb*=1.0-.20*uRoadWet*wetMask;'
  ].join('\n')).replace('#include <roughnessmap_fragment>',[
   '#include <roughnessmap_fragment>',
   'roughnessFactor=mix(roughnessFactor,0.16+0.18*wetMask,uRoadWet*wetMask*.85);'
  ].join('\n')).replace('#include <lights_fragment_end>',[
   '#include <lights_fragment_end>',
   'vec2 op=vRoadP.xz; float region=1.0-smoothstep(4.5,9.0,length(op-vec2(72.5,2.7)));',
   'float cloud=.55*rn(op*vec2(1.05,1.6)+vec2(4.7,2.9))+.29*rn(op*3.7)+.16*rn(op*9.0);',
   'float leafLight=smoothstep(.39,.72,cloud);',
   'vec2 sunPool=(op-vec2(72.5,-1.8))/vec2(1.6,1.8); float pool=exp(-dot(sunPool,sunPool));',
   'float backLight=1.0-smoothstep(-1.8,2.5,op.y);',
   'float dapple=clamp(.10+.27*leafLight+pool*.72+backLight*.19,0.0,1.0);',
   'float sunVisibility=mix(mix(1.0,0.22,canopyShade),mix(.20,1.0,dapple),region);',
   'reflectedLight.indirectDiffuse*=mix(1.0,mix(.67,1.0,dapple),region);',
   'reflectedLight.directDiffuse*=sunVisibility; reflectedLight.directSpecular*=sunVisibility;'
  ].join('\n'));
 };
 mat.customProgramCacheKey=()=> 'bike-two-aggregate-canopy-v8';return {wet};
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
