// All dimensions are in metres. Parts are procedural meshes, not imported models.
export function makeMotorcycle(T,scene) {
 const V=(x,y,z)=>new T.Vector3(x,y,z), parts=[];
 const material=(color,roughness=.6,metalness=0,extra={})=>new T.MeshPhysicalMaterial({color,roughness,metalness,...extra});
 const paint=material(0x1264a0,.21,.38,{clearcoat:1,clearcoatRoughness:.12});
 const trim=material(0x81bed3,.28,.65), rubber=material(0x202529,.94,.02);
 const black=material(0x202a30,.49,.38), alloy=material(0x9ea8ae,.28,.82);
 const chrome=material(0xc1cbd0,.16,.94), iron=material(0x444b50,.55,.72);
 // Procedural micrograin for rubber, upholstery and cast metal.
 function grainTexture(){
  let c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),im=ctx.createImageData(128,128),seed=8301;
  for(let i=0;i<128*128;i++){seed=(seed*1664525+1013904223)>>>0;let v=110+(seed>>>24)*.43;im.data.set([v,v,v,255],i*4)}
  ctx.putImageData(im,0,0);let tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(5,5);return tex
 }
 let grain=grainTexture();rubber.bumpMap=grain;rubber.bumpScale=.007;iron.bumpMap=grain;iron.bumpScale=.004;
 const brass=material(0xa17c43,.36,.76), glass=material(0xa6d7e2,.17,.25,{clearcoat:1});
 function part(name,offset){let g=new T.Group();scene.add(g);parts.push({name,g,offset:V(...offset)});return g}
 function mesh(g,geo,mat,x=0,y=0,z=0){let o=new T.Mesh(geo,mat);g.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
 function box(g,x,y,z,a,b,c,m){return mesh(g,new T.BoxGeometry(a,b,c),m,x,y,z)}
 function ball(g,x,y,z,a,b,c,m){let o=mesh(g,new T.SphereGeometry(1,32,20),m,x,y,z);o.scale.set(a,b,c);return o}
 function rod(g,a,b,r,m,r2=r,n=16){let A=V(...a),B=V(...b),d=B.clone().sub(A);let o=mesh(g,new T.CylinderGeometry(r2,r,d.length(),n),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
 function ring(g,x,y,z,r,t,m){return mesh(g,new T.TorusGeometry(r,t,10,72),m,x,y,z)}
 function tube(g,pts,r,m){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),48,r,12,false),m)}
 function bolt(g,x,y,z,r=.022){rod(g,[x,y,z-.014],[x,y,z+.014],r,chrome,r,6);rod(g,[x,y,z+.014],[x,y,z+.016],r*.42,black,r*.42,6)}
 function axle(g,x,y,z,r,len,m){return rod(g,[x,y,z-len/2],[x,y,z+len/2],r,m)}
 function wheel(g,x,y) {
  // Torus axis is Z; sidewalls, rim flanges, nipples and diagonal spokes.
  let tire=ring(g,x,y,0,.355,.075,rubber);tire.scale.z=1.18;
  for(let z of [-.056,.056]) {ring(g,x,y,z,.313,.014,alloy);ring(g,x,y,z*.88,.393,.003,iron)}
  axle(g,x,y,0,.071,.21,alloy);axle(g,x,y,0,.027,.27,chrome);
  for(let i=0;i<36;i++){
   let a=i*Math.PI*2/36,side=i%2?1:-1, b=a+side*.30;
   rod(g,[x+Math.cos(b)*.056,y+Math.sin(b)*.056,side*.069],
    [x+Math.cos(a)*.303,y+Math.sin(a)*.303,side*.04],.004,chrome,.004,8);
  }
  // Raised tread blocks follow the tire rather than floating in space.
  for(let i=0;i<64;i++)for(let side of [-1,1]){
   let a=(i+(side>0?.22:0))*Math.PI*2/64;
   let o=box(g,x+Math.cos(a)*.422,y+Math.sin(a)*.422,side*.032,.013,.029,.051,black);
   o.rotation.z=a-Math.PI/2;o.rotateY(side*.30);
  }
  for(let side of [-1,1]){
   let z=side*.087;ring(g,x,y,z,.185,.015,alloy);ring(g,x,y,z,.12,.009,iron);
   // Perforated rotor plate, with real holes.
   let sh=new T.Shape();sh.absarc(0,0,.177,0,Math.PI*2,false);
   let hole=new T.Path();hole.absarc(0,0,.125,0,Math.PI*2,true);sh.holes.push(hole);
   for(let j=0;j<18;j++){let a=j*Math.PI*2/18,h=new T.Path();h.absarc(.151*Math.cos(a),.151*Math.sin(a),.009,0,Math.PI*2,true);sh.holes.push(h)}
   mesh(g,new T.ExtrudeGeometry(sh,{depth:.004,bevelEnabled:false,curveSegments:8}),alloy,x,y,z);
   for(let i=0;i<12;i++){let a=i*Math.PI/6;rod(g,[x+Math.cos(a)*.115,y+Math.sin(a)*.115,z],[x+Math.cos(a+.09)*.18,y+Math.sin(a+.09)*.18,z],.012,alloy,.012,8)}
  }
 }
 let rear=part('后轮与制动',[-1.03,.10,0]);wheel(rear,-1.08,.43);
 let front=part('前轮与制动',[1.03,.13,0]);wheel(front,1.11,.43);
 let frame=part('车架',[0,0,0]);
 for(let z of [-.135,.135]){
  let H=[.72,1.10,z*.45],S=[-.53,.91,z],B=[-.49,.39,z],F=[.29,.39,z],R=[-.94,.93,z];
  for(let [a,b] of [[H,S],[S,B],[B,F],[F,H],[S,F],[S,R],[B,R]])rod(frame,a,b,.031,paint);
  bolt(frame,-.49,.39,z);
  rod(frame,[-.49,.40,z],[-1.08,.43,z*1.4],.035,iron);
  // Rear coil-over
  let a=V(-.91,.48,z*1.5),b=V(-.66,.94,z*1.5);
  rod(frame,a.toArray(),b.toArray(),.023,chrome);
  let pts=[];for(let i=0;i<=100;i++){let u=i/100,p=a.clone().lerp(b,u);pts.push([p.x+.038*Math.cos(u*12*Math.PI),p.y+.02*Math.cos(u*12*Math.PI),p.z+.038*Math.sin(u*12*Math.PI)])}tube(frame,pts,.008,black);
 }
 rod(frame,[.72,1.02,0],[.78,1.22,0],.067,iron);
 // Foot controls and mounting hardware stay with the chassis.
 for(let side of [-1,1]){
  rod(frame,[-.40,.42,side*.13],[-.40,.42,side*.32],.018,alloy);
  rod(frame,[-.40,.42,side*.27],[-.40,.42,side*.40],.027,rubber);
  for(let j=0;j<6;j++){let z=side*(.28+j*.021);axle(frame,-.40,.42,z,.028,.004,iron)}
  tube(frame,[[-.45,.43,side*.23],[-.30,.36,side*.26],[-.17,.37,side*.30]],.012,chrome);
 }
 let motor=part('发动机总成',[.02,.01,.92]);
 ball(motor,-.08,.55,0,.31,.20,.22,iron);
 box(motor,.08,.70,0,.25,.27,.26,iron);
 // Cast rounded cylinder head and machined cooling fins.
 ball(motor,.08,.87,0,.17,.058,.17,alloy);
 for(let i=0;i<9;i++){
  let fin=ball(motor,.09,.605+i*.030,0,.195-i*.002,.009,.19,alloy);
 }
 for(let side of [-1,1]){
  rod(motor,[.22,.60,side*.12],[.22,.86,side*.12],.012,chrome);
  bolt(motor,.22,.86,side*.15,.016);
 }
 box(motor,.09,.89,0,.29,.06,.29,iron);
 for(let z of [-.19,.19]){
  axle(motor,-.12,.54,z,.15,.043,alloy);ring(motor,-.12,.54,z*1.14,.117,.009,iron);
  for(let i=0;i<8;i++){let a=i*Math.PI/4;bolt(motor,-.12+.13*Math.cos(a),.54+.13*Math.sin(a),z*1.18,.014)}
  axle(motor,.17,.52,z,.082,.035,black);
 }
 rod(motor,[.04,.91,.06],[.04,.98,.06],.027,glass);
 tube(motor,[[-.24,.72,0],[-.38,.77,0],[-.44,.79,0]],.055,black);
 let tank=part('油箱与饰条',[0,1.02,0]);
 // Loft cross-sections for a tapered, asymmetric pressed-metal tank.
 function loft(g,sections,m){
  let curves=[0,1,2].map(k=>new T.CatmullRomCurve3(sections.map(s=>V(s[0],s[k+1],0))));
  let pos=[],uv=[],idx=[],N=64,M=48;
  for(let i=0;i<=N;i++){
   let u=i/N,cy=curves[0].getPoint(u),ry=curves[1].getPoint(u).y,rz=curves[2].getPoint(u).y;
   for(let j=0;j<=M;j++){let a=j/M*Math.PI*2;pos.push(cy.x,cy.y+ry*Math.cos(a),rz*Math.sin(a));uv.push(u,j/M)}
  }
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){let a=i*(M+1)+j,b=a+M+1;idx.push(a,a+1,b,b,a+1,b+1)}
  let geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return mesh(g,geo,m)
 }
 loft(tank,[[-.46,.94,.025,.035],[-.35,1.01,.15,.21],[-.12,1.05,.22,.27],[.17,1.06,.22,.26],[.42,1.04,.14,.18],[.49,1.03,.025,.04]],paint);
 rod(tank,[.09,1.265,0],[.09,1.286,0],.064,chrome,.064,32);
 rod(tank,[.09,1.287,0],[.09,1.291,0],.036,iron,.036,24);
 for(let z of [-1,1]){
  tube(tank,[[-.39,1.00,z*.13],[-.21,1.03,z*.25],[.03,1.05,z*.273],[.25,1.06,z*.23],[.43,1.04,z*.15]],.009,trim);
 }
 // Recessed rubber knee pads and small machined tank badges.
 for(let side of [-1,1]){
  ball(tank,-.255,1.025,side*.242,.104,.068,.017,rubber);
  for(let j=0;j<6;j++){
   let x=-.32+j*.023;
   tube(tank,[[x,.998,side*.257],[x+.012,1.025,side*.261],[x+.025,1.054,side*.255]],.002,iron);
  }
  ball(tank,.14,1.056,side*.263,.060,.025,.006,trim);
 }
 let seat=part('座垫与尾部',[-.57,.66,0]);
 loft(seat,[[-1.06,1.005,.018,.09],[-.98,1.02,.055,.17],[-.74,1.018,.064,.19],[-.48,1.003,.052,.15],[-.36,.99,.015,.075]],rubber);
 for(let i=0;i<8;i++){let x=-.96+i*.071; tube(seat,[[x,1.021,-.15],[x,1.077,0],[x,1.021,.15]],.003,iron)}
 for(let side of [-1,1])tube(seat,[[-1.02,1.02,side*.13],[-.78,1.02,side*.188],[-.53,1.01,side*.16],[-.38,.99,side*.08]],.005,iron);
 ball(seat,-1.02,.91,0,.23,.055,.16,paint);
 box(seat,-1.19,.92,0,.055,.075,.19,material(0xa72c20,.25,.15,{emissive:0x4c1008,emissiveIntensity:.3}));
 // Removable side covers and inset fasteners.
 for(let side of [-1,1]){
  let sh=new T.Shape();sh.moveTo(-.86,.92);sh.lineTo(-.42,.91);sh.lineTo(-.49,.68);sh.quadraticCurveTo(-.72,.72,-.86,.92);
  let cover=mesh(seat,new T.ExtrudeGeometry(sh,{depth:.018,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:3}),paint,0,0,side*.15);
  bolt(seat,-.48,.86,side*.18,.015);
 }
 let fork=part('前叉与车把',[.64,.55,0]);
 for(let z of [-.115,.115]){
  rod(fork,[1.11,.43,z],[.96,.77,z],.041,alloy);
  rod(fork,[.96,.77,z],[.76,1.19,z],.027,chrome);
  bolt(fork,1.11,.43,z,.03);
 }
 rod(fork,[.83,1.04,-.16],[.83,1.04,.16],.035,iron);
 tube(fork,[[.75,1.19,-.46],[.76,1.25,-.25],[.78,1.23,0],[.76,1.25,.25],[.75,1.19,.46]],.021,chrome);
 for(let z of [-1,1]){
  rod(fork,[.75,1.19,z*.34],[.75,1.19,z*.49],.034,rubber);
  tube(fork,[[.76,1.21,z*.33],[.83,1.18,z*.39],[.83,1.17,z*.49]],.009,alloy);
  rod(fork,[.76,1.24,z*.32],[.72,1.49,z*.44],.009,chrome);
  ball(fork,.72,1.49,z*.44,.058,.032,.078,black);
  ball(fork,.705,1.49,z*.44,.045,.026,.064,glass);
 }
 // Instrument pod, dial markings and flexible control cables.
 rod(fork,[.78,1.22,0],[.77,1.31,0],.065,black,.065,32);
 rod(fork,[.77,1.31,0],[.77,1.316,0],.057,glass,.057,32);
 for(let j=0;j<12;j++){let a=j*Math.PI/6;rod(fork,[.77+.043*Math.cos(a),1.319,.043*Math.sin(a)],[.77+.052*Math.cos(a),1.319,.052*Math.sin(a)],.0025,chrome,.0025,8)}
 for(let side of [-1,1])tube(fork,[[.76,1.20,side*.35],[.69,1.08,side*.21],[.83,.90,side*.12],[.99,.68,side*.10]],.007,black);
 // Headlamp faces +X; concentric bezel and ribbed lens.
 rod(fork,[.87,1.02,0],[1.00,1.02,0],.135,black,.14,48);
 rod(fork,[.99,1.02,0],[1.015,1.02,0],.144,chrome,.144,48);
 ball(fork,1.022,1.02,0,.028,.121,.121,glass);
 for(let i=-4;i<=4;i++){let z=i*.022,h=Math.sqrt(.115**2-z*z);rod(fork,[1.047,1.02-h,z],[1.047,1.02+h,z],.0025,alloy,.0025,8)}
 for(let z of [-1,1]){
  rod(fork,[.91,1.0,z*.10],[.91,1.0,z*.22],.012,iron);
  ball(fork,.92,1.0,z*.23,.047,.037,.036,material(0xe39631,.3,.2));
 }
 let pipe=part('排气系统',[.10,-.27,1.12]);
 tube(pipe,[[.24,.79,.05],[.37,.68,.14],[.40,.43,.23],[.23,.29,.28],[-.45,.25,.29],[-.80,.37,.30]],.035,chrome);
 rod(pipe,[-.72,.34,.30],[-1.09,.49,.30],.071,chrome,.085,40);
 rod(pipe,[-1.09,.49,.30],[-1.10,.50,.30],.054,black,.054,32);
 let drive=part('链传动',[-.24,.02,-.56]);
 for(let [x,y,r] of [[-1.08,.43,.17],[-.34,.45,.078]]){
  ring(drive,x,y,-.145,r,.014,brass);
  for(let i=0;i<24;i++){let a=i*Math.PI/12;let o=box(drive,x+Math.cos(a)*r,y+Math.sin(a)*r,-.145,.024,.024,.022,iron);o.rotation.z=a}
 }
 tube(drive,[[-1.08,.60,-.15],[-.74,.58,-.15],[-.34,.528,-.15],[-.26,.45,-.15],[-.34,.372,-.15],[-.72,.30,-.15],[-1.08,.26,-.15],[-1.25,.43,-.15],[-1.08,.60,-.15]],.012,iron);
 // Hydraulic caliper and hoses on the visible front rotor.
 box(fork,1.00,.54,.105,.075,.115,.06,iron);
 bolt(fork,1.00,.58,.14,.016);bolt(fork,1.00,.50,.14,.016);
 let fender=part('挡泥板',[.76,.36,0]);
 function guard(x,y,rad,start,end){let pts=[];for(let i=0;i<=24;i++){let a=start+(end-start)*i/24;pts.push([x+Math.cos(a)*rad,y+Math.sin(a)*rad,0])}
  // A curved shell with width, not a round tube.
  let v=[],ind=[];pts.forEach((p,i)=>{for(let j=0;j<=8;j++){let z=(j/8-.5)*.19;v.push(p[0],p[1]-.026*(z/.095)**2,z);if(i&&j){let n=i*9+j;ind.push(n-10,n-1,n,n-10,n,n-9)}}});
  let geo=new T.BufferGeometry();geo.setIndex(ind);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();mesh(fender,geo,paint).material.side=T.DoubleSide;
 }
 guard(1.11,.43,.475,.42,2.72);guard(-1.08,.43,.48,.34,2.62);
 return {parts,paint};
}
