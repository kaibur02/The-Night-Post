import * as T from "three";
export { T };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(56, 16 / 9, 0.055, 660);
export const renderer = new T.WebGLRenderer({
  canvas: document.querySelector("#world"),
  antialias: false,
  powerPreference: "high-performance",
  alpha: false,
});
renderer.autoClear = true;
let seed = 946527;
export function rnd(a = 0, b = 1) {
  seed = (seed * 16807) % 2147483647;
  return a + ((b - a) * seed) / 2147483647;
}
export const pick = (a) => a[Math.floor(rnd(0, a.length))],
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  lerp = (a, b, f) => a + (b - a) * f,
  smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x)),
  PI = Math.PI,
  TAU = PI * 2;
const U = (value) => ({ value });
const buffer = new Uint8Array(512 * 512);
for (let i = 0; i < buffer.length; i++) buffer[i] = rnd(0, 256);
const noise = new T.DataTexture(buffer, 512, 512, T.RedFormat);
noise.magFilter = noise.minFilter = T.LinearFilter;
noise.wrapS = noise.wrapT = T.RepeatWrapping;
noise.needsUpdate = true;
const shadow = new T.WebGLRenderTarget(3072, 3072);
shadow.depthTexture = new T.DepthTexture(3072, 3072);
let shadowCam = new T.OrthographicCamera(-79, 79, 79, -79, 1, 360);
shadowCam.position.set(-74, 95, -138);
shadowCam.lookAt(0, 0, 0);
shadowCam.updateMatrixWorld();
let rt = new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, samples: 0 }),
  refl = new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType });
export const un = {
  tm: U(0),
  night: U(0),
  dawn: U(0),
  dust: U(0),
  nTex: U(noise),
  shMap: U(shadow.depthTexture),
  shMat: U(new T.Matrix4().multiplyMatrices(shadowCam.projectionMatrix, shadowCam.matrixWorldInverse)),
  refl: U(refl.texture),
  screen: U(new T.Vector2()),
  sun: U(V()),
  horizon: U(V()),
  zenith: U(V()),
  key: U(V()),
  ambient: U(V()),
  torch: U(V()),
  mirror: U(0),
  lunar: U(0),
  focus: U(0),
};
const header = `
uniform float tm,night,dawn,dust,mirror,lunar;
uniform vec3 sun,horizon,zenith,key,ambient,torch;
uniform sampler2D nTex;
float n(vec2 p){return texture2D(nTex,(p+.5)/512.).r;}
float fbm(vec2 p){float a=0.,w=.54;for(int j=0;j<5;j++){a+=w*n(p);p=mat2(1.69,1.23,-1.23,1.69)*p+21.3;w*=.49;}return a;}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 fogColor(vec3 dir){return mix(horizon,zenith,min(1.,max(0.,dir.y*2.)))+vec3(.32,.13,.048)*pow(max(0.,dot(dir,sun)),6.)*(1.-night);}
`;
const sky = new T.Mesh(
  new T.SphereGeometry(480, 48, 24),
  new T.ShaderMaterial({
    uniforms: un,
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader:
      header +
      `
varying vec3 v;
void main(){
vec3 d=normalize(v);float y=max(0.,d.y);float dist=length(d-sun);float halo=exp(-dist*3.1);
vec3 c=mix(horizon,zenith,1.-exp(-y*3.6));
c+=vec3(.28,.034,.004)*exp(-abs(y-.105)*8.)*(1.-night)*(1.-dawn*.65);
c+=mix(vec3(.432,.127,.02),vec3(.12,.26,.43),night)*halo;
float a=atan(d.x,-d.z);
vec2 p=d.xz/(.07+abs(d.y));
vec2 q=p*vec2(1.2,2.5)+vec2(tm*.006,0.);
float f=fbm(q*.46+fbm(q)*.54);
float b=fbm(q*vec2(.94,2.1)+f*.72);
float cloud=smoothstep(.51,.62,f*.72+b*.28)*smoothstep(.0,.18,y);
float edge=smoothstep(.465,.6,f*.72+b*.28)*smoothstep(.0,.075,y);
vec3 cc=mix(vec3(1.,.47,.25),vec3(.44,.26,.44),smoothstep(.08,.56,y));
cc=mix(cc,vec3(.99,.7,.65),dawn*.5);
cc=mix(cc,vec3(.135,.225,.39),night);
c=mix(c,cc+mix(vec3(.42,.285,.17),vec3(.05,.13,.16),night)*(b*1.4+.26+halo),edge*.89);
c=mix(c,cc*(.6+.56*b)+halo*vec3(.56,.28,.1)*(1.-night),cloud*.88);
float band=abs(d.y-.55-.45*d.x+.082*sin(a*4.)+f*.17);
float milk=exp(-band*8.)*night;
c+=mix(vec3(.11,.24,.29),vec3(.49,.19,.32),b)*milk*smoothstep(.27,.69,b);
vec2 st=vec2(a*90.,asin(d.y)*90.);
float id=hash(floor(st));
float r=length(fract(st)-.5);float star=smoothstep(.939,1.,id)*exp(-r*(15.+id*8.));
c+=vec3(1.,.9,.79)*star*(1.35+sin(tm*2.+id*1200.)*.45)*(night+milk*2.)*smoothstep(.0,.25,y);
if(lunar>.01&&d.y>.0){
 float flow=sin(a*3.+tm*.11)*.113+sin(a*6.-tm*.19)*.071;
 float h=d.y-.29-flow;
 float glow=exp(-abs(h)*(h<0.?34.:8.));
 float ridge=fbm(vec2(a*52.+tm*.31,h*1.2+tm*.049));
 vec3 silk=mix(vec3(.054,.47,.38),vec3(.36,.139,.5),smoothstep(-.015,.18,h+flow*.45));
 c+=silk*lunar*glow*(.15+1.42*ridge)*smoothstep(0.,.11,d.y);
 }
 float rad=mix(.105,.073,night);
vec3 disk=mix(vec3(1.72,1.19,.594),vec3(1.37,1.57,1.55),night);
c+=disk*exp(-abs(dist-rad)*20.)*.21;
c=mix(c,disk*(1.+.14*b-.11*cloud),(1.-smoothstep(rad-.001,rad+.001,dist))*(1.-cloud*.3));
gl_FragColor=vec4(c,1.);
}`,
  }),
);
sky.frustumCulled = false;
sky.renderOrder = -100;
scene.add(sky);
const vert =
  header +
  `
attribute vec3 tint;attribute vec3 spec;attribute float glow;
varying vec3 N,P,C,F;varying float G;
void main(){
P=(modelMatrix*vec4(position,1.)).xyz;
N=normalize(vec3(vec4(normalMatrix*normal,0.)*viewMatrix));
C=tint;F=spec;G=glow;
if(spec.y>0.){
 float w=sin(tm*1.7+P.z*.52+P.x*.7)+.4*sin(P.x*2.42+tm*3.2);
 P.x+=w*spec.y;P.z+=sin(w)*spec.y*.52;
}
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const frag =
  header +
  `
uniform float focus;uniform mat4 shMat;uniform sampler2D shMap;
varying vec3 N,P,C,F;varying float G;
float shadow(vec3 w,vec3 norm){
vec3 u=(shMat*vec4(w+norm*.046,1.)).xyz*.5+.5;
if(any(greaterThan(abs(u.xy-.5),vec2(.497))))return 1.;
float s=0.;
for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=step(u.z-.00014,texture2D(shMap,u.xy+vec2(float(i),float(j))/3072.).r);
return s/9.;}
void main(){
if(mirror>.5&&P.y<-.02)discard;
vec3 ray=P-cameraPosition;
 if(focus>.1 && mirror<.5 && F.z>=0. && P.y>2.0){
 vec3 axis=torch-cameraPosition;
 float k=clamp(dot(ray,axis)/max(dot(axis,axis),.001),0.,1.);
 float gap=length(axis*(1.-k));
 float blend=smoothstep(.16,.71,gap)*(1.-smoothstep(.48,1.24,length(ray-axis*k)));
 if(blend>.09 && hash(gl_FragCoord.xy)<min(1.,blend*1.7))discard;
 }float dist=length(ray);vec3 d=ray/dist;
vec3 norm=normalize(N)*(gl_FrontFacing?1.:-1.);
float up=norm.y*.5+.5;
float lam=max(0.,dot(norm,vec3(-.405,.52,-.754)));
float sh=dust>.0?.31:(dist<105.?shadow(P,norm):1.);
vec3 al=C;
vec2 uv=vec2(P.x+P.z*.61,P.y+P.z*.5);
float grain=n(uv*18.)-.5;
float rough=n(uv*2.)-.5;
float stripe=F.z==1.?n(vec2(uv.x*1.6,P.y*81.+P.z*14.+rough))-.5:0.;
al*=1.+.105*grain+.09*rough+stripe*.195;
vec3 color=al*(ambient*(.65+.41*up)+key*(lam*.75+.22)*sh);
float rim=pow(1.-max(0.,dot(-d,norm)),4.)*smoothstep(-.15,.3,dot(norm,sun));
color+=rim*sh*key*.19;
float light=.81*G/(1.+.39*G);
vec3 v=torch-P;float lv=length(v);
light+=clamp(1.-lv/3.5,0.,1.)*max(.0,dot(norm,v/max(.01,lv)))*.72;
if(F.z<-.5){
  float face=max(0.,dot(norm,-d));
  color=al*(ambient*(.68+.25*up)+key*(lam*.48+.12)*sh)+vec3(.017,.017,.028)+al*vec3(.31,.201,.149)*face;
  color+=rim*key*.239;
  light*=.57;
}
color+=light*(al+.13)*vec3(1.,.56,.245)*(.37+night*.49);
color+=vec3(.015,.045,.08)*(.7+night*.38)*(1.-lam*sh);
if(dust>0.){color+=al*vec3(.25,.14,.058)*dust; color*=vec3(1.+dust*.083,1.,1.-.14*dust);}
color=mix(color,C*F.x,step(.05,F.x));
float fog=1.-exp(-max(0.,dist-3.)*(.0045+.000017*dist)*(.85+.42*night));
if(F.z>1.5)fog=max(.22,fog*.82);
color=mix(color,fogColor(d),fog*(1.-min(.6,F.x*.4)));
gl_FragColor=vec4(color,1.);
}`;
export const ink = new T.ShaderMaterial({
  uniforms: un,
  vertexShader: vert,
  fragmentShader: frag,
  side: T.DoubleSide,
});
const ocean = new T.Mesh(
  new T.PlaneGeometry(960, 960).rotateX(-PI / 2),
  new T.ShaderMaterial({
    uniforms: un,
    vertexShader: `
varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader:
      header +
      `
varying vec3 P;uniform vec2 screen;uniform sampler2D refl;
void main(){
vec3 v=P-cameraPosition;float dist=length(v);vec3 d=v/dist;
vec2 st=gl_FragCoord.xy/screen;
vec2 q=P.xz*vec2(1.7,5.);
float t=tm*.48;float s=n(q*.28+vec2(0.,t*.65));
float w=n(q+vec2(t,s*3.8-t*1.5))*.64+n(q*2.+t)*.36;
vec2 delta=vec2(s-.5,w-.5);
vec3 r=texture2D(refl,vec2(st.x,1.-st.y)+delta*vec2(.023,.085)*(.45+min(1.,13./dist))).rgb;
float a=pow(1.-abs(d.y),3.);
vec3 water=mix(vec3(.055,.31,.36),vec3(.015,.088,.165),night);
water+=vec3(.02,.095,.097)*(s+w-.9);
vec3 c=mix(water,r,clamp(.34+.54*a+.28*(w-.5),.25,.93));
float glint=max(0.,dot(normalize(d.xz),normalize(sun.xz)));
float streak=pow(glint,102.)*smoothstep(.37,.86,w+.09*s)*smoothstep(-.76,-.11,d.y);
c+=mix(vec3(1.3,.66,.19),vec3(.43,.72,.97),night)*streak*1.56;
c+=vec3(.36,.52,.61)*smoothstep(.78,.93,w)*exp(-.028*dist);
c=mix(c,fogColor(d),smoothstep(90.,350.,dist));
gl_FragColor=vec4(c,1.);
}`,
  }),
);
ocean.frustumCulled = false;
scene.add(ocean);
const postScene = new T.Scene(),
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
let quad = new T.Mesh(new T.PlaneGeometry(2, 2));
quad.frustumCulled = false;
postScene.add(quad);
const pass = (fs, u = {}) =>
  new T.ShaderMaterial({
    uniforms: { ...un, ...u },
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: header + "varying vec2 v;uniform sampler2D src;uniform vec2 screen;" + fs,
    depthTest: false,
    depthWrite: false,
  });
const blurs = [2, 4, 8, 16, 32].map(
  () => new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, depthBuffer: false }),
);
let down = pass(
  `uniform vec2 sz;uniform float first;
void main(){vec2 a=sz*.68,b=a*vec2(1.,-1.);
vec3 c=.25*(texture2D(src,v-a).rgb+texture2D(src,v+a).rgb+texture2D(src,v+b).rgb+texture2D(src,v-b).rgb);
if(first>.5)c*=smoothstep(.79,1.41,max(max(c.r,c.g),c.b));gl_FragColor=vec4(c,1.);}`,
  { sz: U(new T.Vector2()), src: U(null), first: U(0) },
);
let finish = pass(
  `
uniform sampler2D blur1,blur2,blur3,blur4,blur5;
uniform float focus;
vec3 get(vec2 st){return texture2D(src,st).rgb;}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
vec2 px=1./screen;vec3 c=get(v);
float tl=luma(get(v-px)),br=luma(get(v+px)),tr=luma(get(v+px*vec2(1,-1))),bl=luma(get(v+px*vec2(-1,1)));
vec2 dir=vec2(-tl-tr+bl+br,tl+bl-tr-br);
float mul=1./(min(abs(dir.x),abs(dir.y))+.03125*(tl+tr+bl+br)+.0078);
dir=clamp(dir*mul,vec2(-6.),vec2(6.))*px;
vec3 a=.5*(get(v+dir*.1667)+get(v-dir*.1667));
vec3 b=.5*a+.25*(get(v+dir*.5)+get(v-dir*.5));
float lm=luma(c),hi=max(max(tl,tr),max(bl,br)),lo=min(min(tl,tr),min(bl,br));
if(hi-lo>.048)c=mix(c,luma(b)<lo||luma(b)>hi?a:b,.84);
vec3 bloom=texture2D(blur1,v).rgb*.055+texture2D(blur2,v).rgb*.082+texture2D(blur3,v).rgb*.112+texture2D(blur4,v).rgb*.142+texture2D(blur5,v).rgb*.195;
c+=bloom*(.73+.14*night);
c=mix(c,vec3(luma(c)),-.115);
c=c*(1.09-.09*night)-vec3(.024,.017,.014);
c=mix(c,1.-.14*exp(-max(c-.86,vec3(0.))*6.5),smoothstep(.8,.94,c));
vec2 u=v-.5;
c*=1.03-dot(u,u)*.48;
c+=(hash(gl_FragCoord.xy+floor(tm*12.))-.5)*.033;
gl_FragColor=vec4(c,1.);
}`,
  Object.fromEntries([["src", U(rt.texture)], ...blurs.map((b, i) => ["blur" + (i + 1), U(b.texture)])]),
);
let mirrorCam = camera.clone(),
  dep = new T.MeshDepthMaterial({ side: T.DoubleSide });
export function bake(root) {
  let vis = [];
  for (let obj of scene.children)
    if (obj !== root) {
      vis.push([obj, obj.visible]);
      obj.visible = false;
    }
  scene.overrideMaterial = dep;
  renderer.setRenderTarget(shadow);
  renderer.render(scene, shadowCam);
  scene.overrideMaterial = null;
  for (let [o, v] of vis) o.visible = v;
  renderer.setRenderTarget(null);
}
export function resize(quality = 1) {
  let h = Math.round(Math.min(innerHeight * devicePixelRatio, [720, 1080, 1440, 2160][quality])),
    w = Math.round((h * innerWidth) / innerHeight);
  renderer.setSize(w, h, false);
  rt.setSize(w, h);
  un.screen.value.set(w, h);
  refl.setSize(Math.ceil(w * 0.55), Math.ceil(h * 0.55));
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  blurs.forEach((b, i) => b.setSize(Math.ceil(w / 2 ** (i + 1)), Math.ceil(h / 2 ** (i + 1))));
}
resize();
export function draw(t, night = 0, dawn = 0) {
  un.tm.value = t;
  un.night.value = night;
  un.dawn.value = dawn;
  const tone = (id, a, b, c) =>
    un[id].value
      .set(...a)
      .lerp(V(...c), dawn)
      .lerp(V(...b), night);
  tone("horizon", [0.891, 0.493, 0.324], [0.195, 0.315, 0.46], [1, 0.757, 0.607]);
  tone("zenith", [0.125, 0.274, 0.416], [0.007, 0.028, 0.11], [0.24, 0.52, 0.7]);
  tone("key", [1.05, 0.655, 0.35], [0.29, 0.44, 0.6], [1.03, 0.775, 0.575]);
  tone("ambient", [0.633, 0.654, 0.836], [0.29, 0.415, 0.63], [0.72, 0.75, 0.84]);
  tone("sun", [-0.36, 0.191, -1], [-0.23, 0.384, -1], [0.015, 0.165, -1]);
  un.sun.value.normalize();
  camera.updateMatrixWorld();
  mirrorCam.copy(camera);
  mirrorCam.position.y = -camera.position.y;
  let dir = camera.getWorldDirection(V());
  dir.y *= -1;
  mirrorCam.up.set(0, 1, 0);
  mirrorCam.lookAt(dir.add(mirrorCam.position));
  ocean.visible = un.dust.value === 0;
  if (ocean.visible) {
    un.mirror.value = 1;
    ocean.visible = false;
    renderer.setRenderTarget(refl);
    renderer.render(scene, mirrorCam);
    ocean.visible = true;
    un.mirror.value = 0;
  }
  renderer.setRenderTarget(rt);
  renderer.render(scene, camera);
  let src = rt;
  quad.material = down;
  for (let b of blurs) {
    down.uniforms.sz.value.set(1 / src.width, 1 / src.height);
    down.uniforms.first.value = +(src === rt);
    down.uniforms.src.value = src.texture;
    renderer.setRenderTarget(b);
    renderer.render(postScene, ortho);
    src = b;
  }
  quad.material = finish;
  renderer.setRenderTarget(null);
  renderer.render(postScene, ortho);
}
