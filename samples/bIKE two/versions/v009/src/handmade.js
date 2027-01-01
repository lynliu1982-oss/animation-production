// Scene-specific handmade chalk forms and a spatial build, not image playback.
export function chalkPeople(THREE,g,x,api){
 const {V,mesh,motion,canvas,tex,smokeMap,glowTexture}=api;
 let seed=61273;const r=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 let c=canvas(256,256),ctx=c.getContext('2d'),im=ctx.createImageData(256,256);
 for(let i=0;i<256*256;i++){
  let v=155+75*r()+25*r();im.data.set([v,v,v,255],i*4);
 }ctx.putImageData(im,0,0);
 for(let i=0;i<1700;i++){
  ctx.strokeStyle=r()<.5?'rgba(255,255,255,.18)':'rgba(50,42,36,.15)';
  ctx.lineWidth=.3+r()*1.3;let x=r()*256,y=r()*256;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+r()*9,y+1+r()*5);ctx.stroke();
 }
 let pigment=tex(c);pigment.wrapS=pigment.wrapT=THREE.RepeatWrapping;pigment.repeat.set(2,1);
 const cols=[0xa982ed,0xff718e,0x53c5e6,0xf3d45a,0xa985e8];
 const makeMat=col=>new THREE.MeshStandardMaterial({color:col,map:pigment,bumpMap:pigment,bumpScale:.018,roughness:.98,metalness:0});
 let mats=cols.map(makeMat),ivory=makeMat(0xe9e2cc);
 function stroke(p,pts,rad,mat,closed=false){
  let path=new THREE.CatmullRomCurve3(pts,closed,'centripetal'),segs=closed?80:40,sides=10;
  let geo=new THREE.TubeGeometry(path,segs,rad,sides,closed),pos=geo.attributes.position;
  for(let j=0;j<=segs;j++){
   let u=j/segs,mid=path.getPointAt(u);
   for(let k=0;k<=sides;k++){
    let i=j*(sides+1)+k,pt=new THREE.Vector3().fromBufferAttribute(pos,i);
    let f=1+.14*Math.sin(u*Math.PI*10+.7)+.08*Math.sin(u*Math.PI*24+k*.8);
    pt.sub(mid).multiplyScalar(f).add(mid);pos.setXYZ(i,pt.x,pt.y,pt.z);
   }
  }pos.needsUpdate=true;geo.computeVertexNormals();return mesh(geo,mat,p);
 }
 for(let i=0;i<5;i++){
  let base=new THREE.Group();g.add(base);base.position.set(-1.3+i*.64,0,0);
  let h=[.98,.87,1.10,.94,1.08][i],lean=[-.09,.08,-.03,.10,-.06][i],m=mats[i];
  let body=new THREE.Group();base.add(body);
  stroke(body,[V(0,.43*h,0),V(lean*.5,.64*h,.025),V(lean,.84*h,0)],.020,m);
  let head=[];for(let j=0;j<28;j++){
   let a=j/28*Math.PI*2,rx=.125*(1+.055*Math.sin(3*a+i)),ry=.145*(1+.04*Math.cos(5*a));
   head.push(V(rx*Math.cos(a),.99*h+ry*Math.sin(a),.012*Math.sin(2*a+i)));
  }
  let hg=new THREE.Group();body.add(hg);hg.position.set(lean,0,0);
  hg.rotation.y=[.48,-.36,.72,-.54,.38][i];hg.rotation.z=[-.27,.17,-.24,.32,-.21][i];
  // Rotate about the head center, not the feet.
  hg.position.y=.99*h;stroke(hg,head.map(p=>p.clone().add(V(0,-.99*h,0))),.021,m,true);
  let arms=[],legs=[];
  for(let side of [-1,1]){
   let arm=new THREE.Group();body.add(arm);arm.position.set(lean*.7,.77*h,0);arms.push(arm);
   let lift=(i+side)%3*.045;
   stroke(arm,[V(0,0,0),V(side*.14,-.08+lift,.025*side),V(side*(.25+.025*(i%2)),-.22+lift,-.035*side)],.018,m);
   let leg=new THREE.Group();body.add(leg);leg.position.set(0,.43*h,0);legs.push(leg);
   stroke(leg,[V(0,0,0),V(side*.095,-.19*h,.035*side),V(side*(.15+.025*(i%2)),-.42*h,-.04*side)],.020,ivory);
  }
  motion(x,5.12+i*.075,.43,p=>{
   body.rotation.x=-(1-p)*Math.PI*.49;
   body.rotation.z=(1-p)*(.13-i*.045)+Math.sin(p*Math.PI)*(.10-i*.035);
   arms.forEach((a,j)=>a.rotation.z=(1-p)*(j?1:-1)*(.5+i*.08));
   legs.forEach((a,j)=>a.rotation.x=(1-p)*(j?-.42:.35));
  });
  for(let j=0;j<7;j++){
   let s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeMap,color:i%2?0xffd5a2:0xd9ebff,transparent:true,depthWrite:false,opacity:0}));
   base.add(s);
   motion(x,5.24+i*.075+j*.014,.55,p=>{
    s.visible=p>0&&p<1;s.position.set((j-3)*.055*(.5+p),.035+Math.sin(p*Math.PI)*.10,.04+p*.14);
    s.scale.setScalar(.07+p*.14);s.material.opacity=Math.sin(p*Math.PI)*.62;
   });
  }
 }
}

export function chalkLettering(THREE,parent,material,mesh,V){
 const glyph={
 a:[[[.15,.02],[.11,.13],[.05,.12],[.02,.06],[.04,.01],[.10,.01],[.15,.10]],[[.15,.13],[.14,.06],[.17,.01]]],
 b:[[[.03,0],[.06,.10],[.08,.21],[.10,.28]],[[.05,.06],[.10,.13],[.16,.13],[.19,.08],[.15,.02],[.09,0],[.05,.03]]],
 i:[[[.06,.01],[.08,.07],[.10,.14]],[[.11,.21],[.112,.225]]],
 c:[[[.18,.12],[.13,.15],[.07,.13],[.03,.08],[.04,.03],[.10,.01],[.17,.04]]],
 y:[[[.03,.14],[.08,.06],[.11,.03],[.17,.14]],[[.17,.14],[.12,.02],[.07,-.08]]],
 l:[[[.04,.01],[.08,.13],[.12,.27]]],
 e:[[[.04,.07],[.12,.08],[.17,.12],[.13,.15],[.07,.14],[.03,.09],[.04,.03],[.10,.01],[.17,.04]]]
 };
 let group=new THREE.Group();parent.add(group);let text='a bicycle',step=.20,width=1.80;
 let blue=material.clone();blue.color.set(0x709bea);
 for(let i=0;i<text.length;i++){
  let ch=text[i];if(!glyph[ch])continue;
  for(let path of glyph[ch]){
   let pts=path.map(([x,y])=>V(-width/2+i*step+x,y,0));
   let curve=new THREE.CatmullRomCurve3(pts),geo=new THREE.TubeGeometry(curve,36,.023,10,false);
   let p=geo.attributes.position;
   for(let j=0;j<=36;j++){
    let u=j/36,mid=curve.getPointAt(u);
    for(let k=0;k<=10;k++){
     let n=j*11+k,v=new THREE.Vector3().fromBufferAttribute(p,n);
     v.sub(mid).multiplyScalar(1+.14*Math.sin(u*30+i)+.08*Math.cos(u*71+k)).add(mid);
     p.setXYZ(n,v.x,v.y,v.z);
    }
   }geo.computeVertexNormals();
   let side=mesh(geo,blue,group);side.position.z=-.012;
   let face=mesh(geo,material,group);face.position.z=.005;face.scale.z=.62;
  }
 }
 group.scale.z=.65;return group;
}
