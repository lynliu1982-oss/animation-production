// Shared visual system for Back / wet-street episodes. THREE is injected so all
// episodes use their own single, pinned Three.js instance.
export const wetShader={
 name:'WetAsphaltReflection',
 uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},strength:{value:1},wetLevel:{value:0}},
 vertexShader:`
 uniform mat4 textureMatrix;
 varying vec4 vRef;
 varying vec2 vPlane;
 varying vec3 vWorld;
 void main(){
   vRef=textureMatrix*vec4(position,1.0);
   vPlane=position.xy;
   vWorld=(modelMatrix*vec4(position,1.0)).xyz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
 }`,
 fragmentShader:`
 uniform sampler2D tDiffuse;
 uniform float strength;
 uniform float wetLevel;
 varying vec4 vRef;
 varying vec2 vPlane;
 varying vec3 vWorld;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise2(vec2 p){
   vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
              mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
 }
 void main(){
   vec2 p=vPlane;
   float n=.60*noise2(p*.42)+.27*noise2(p*1.7)+.13*noise2(p*6.1);
   float wet=smoothstep(.28,.70,n);
   float grain=hash(floor(p*210.0));
   vec2 uv=vRef.xy/vRef.w;
   float blur=mix(.008,.0014,wet);
   vec2 jitter=(vec2(grain,hash(floor(p*210.0)+4.2))-.5)*.0018;
   uv+=jitter;
   vec3 c=texture2D(tDiffuse,uv).rgb*.40;
   c+=texture2D(tDiffuse,uv+vec2(blur,0)).rgb*.15;
   c+=texture2D(tDiffuse,uv-vec2(blur,0)).rgb*.15;
   c+=texture2D(tDiffuse,uv+vec2(0,blur*.55)).rgb*.15;
   c+=texture2D(tDiffuse,uv-vec2(0,blur*.55)).rgb*.15;
   float facing=clamp(normalize(cameraPosition-vWorld).y,0.0,1.0);
   float fresnel=pow(1.0-facing,3.0);
   float a=(.015+(.10+.48*wetLevel)*wet*wet)*(.45+.55*fresnel);
   gl_FragColor=vec4(c,clamp(a*strength,0.0,0.85));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
};

export function configureRenderer(THREE, renderer) {
 renderer.setPixelRatio(1);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.94;
}
export function createAsphalt(THREE,load) {
 return new THREE.MeshPhysicalMaterial({clearcoat:.75,clearcoatRoughness:.16,color:0xb1b4b7,
 map:load('asphalt_03-color',42,5,true),normalMap:load('asphalt_03-normal',42,5),
 normalScale:new THREE.Vector2(.82,.82),roughnessMap:load('asphalt_03-rough',42,5),roughness:.48,metalness:.04});
}
export function createReflection(THREE,Reflector,scene,geometry,position) {
 const reflection=new Reflector(geometry,{textureWidth:384,textureHeight:480,multisample:0,clipBias:.002,shader:wetShader});
 reflection.rotation.x=-Math.PI/2;reflection.position.set(...position);
 reflection.material.transparent=true;reflection.material.depthWrite=false;
 reflection.renderOrder=1;scene.add(reflection);return reflection;
}
export function createLighting(THREE,HDRLoader,renderer,scene,hdr) {
 const raw=Uint8Array.from(atob(hdr),c=>c.charCodeAt(0)).buffer,hd=new HDRLoader().parse(raw);
 const et=new THREE.DataTexture(hd.data,hd.width,hd.height,THREE.RGBAFormat,hd.type);
 et.mapping=THREE.EquirectangularReflectionMapping;et.colorSpace=hd.colorSpace;
 et.minFilter=et.magFilter=THREE.LinearFilter;et.flipY=hd.flipY;et.needsUpdate=true;
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(et).texture;
 scene.environmentIntensity=.38;et.dispose();pm.dispose();
 scene.add(new THREE.HemisphereLight(0xcbd9ee,0x68665b,.65));
 const sun=new THREE.DirectionalLight(0xffe9c8,3.0);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13});
 sun.shadow.normalBias=.015;sun.shadow.bias=-.0002;scene.add(sun,sun.target);return sun;
}
