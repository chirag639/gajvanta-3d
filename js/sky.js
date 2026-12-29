// Sky, sun and time of day
import * as THREE from '../lib/three.module.min.js';
export const U={uTime:{value:0},uLamps:{value:0},uSun:{value:new THREE.Vector3(0,1,0)},uSunCol:{value:new THREE.Color()},uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},uNight:{value:0},uDay:{value:1},uLush:{value:0},uGrow:{value:0},uWind:{value:1},exposure:1};
const C=(r,g,b)=>new THREE.Color(r,g,b);
// keyed by sun elevation (degrees), linear colours
const K=[
 {e:-22,z:C(.006,.011,.030),h:C(.030,.042,.078),g:C(.05,.045,.05),s:C(.34,.46,.80),si:.62,hi:.42,l:1,d:.010,x:1.30},
 {e:-9,z:C(.012,.026,.080),h:C(.085,.095,.170),g:C(.30,.15,.10),s:C(.34,.46,.80),si:.6,hi:.5,l:1,d:.03,x:1.28},
 {e:-3,z:C(.040,.072,.20),h:C(.24,.18,.24),g:C(1.35,.50,.17),s:C(1,.50,.30),si:.40,hi:.62,l:.92,d:.10,x:1.2},
 {e:3,z:C(.075,.15,.36),h:C(.62,.42,.32),g:C(1.8,.76,.22),s:C(1,.56,.24),si:2.9,hi:.85,l:.5,d:.36,x:1.05},
 {e:14,z:C(.13,.30,.66),h:C(.82,.80,.76),g:C(1.15,.82,.46),s:C(1,.76,.46),si:4.6,hi:1.05,l:.08,d:.8,x:.96},
 {e:34,z:C(.10,.28,.70),h:C(.72,.82,.92),g:C(.95,.86,.68),s:C(1,.90,.72),si:5.0,hi:1.2,l:0,d:1,x:.92},
 {e:75,z:C(.09,.26,.70),h:C(.68,.80,.94),g:C(.8,.8,.75),s:C(1,.95,.86),si:4.9,hi:1.25,l:0,d:1,x:.90}];
export const SKY=/*glsl*/`
uniform vec3 uSun,uSunCol,uZen,uHor,uGlow; uniform float uNight,uTime;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(.8,.6,-.6,.8)*p*2.03+7.1;a*=.5;}return s;}
vec3 skyBase(vec3 d){
  float y=max(d.y,0.); vec3 c=mix(uHor,uZen,1.-exp(-y*3.6));
  float az=max(dot(normalize(d.xz+1e-5),normalize(uSun.xz+1e-5)),0.); float m=max(dot(d,uSun),0.);
  c+=uGlow*(.32*pow(az,3.)*exp(-y*4.5)+.20*pow(m,12.)+.34*pow(m,90.)); return c;}
vec3 skyFull(vec3 d){
  vec3 c=skyBase(d); float m=max(dot(d,uSun),0.);
  if(d.y>.005){ vec2 p=d.xz/(d.y+.16)*1.15+vec2(uTime*.0045,uTime*.002);
    float n=fbm(p+vec2(3.,1.)); float cov=smoothstep(.43,.68,n);
    vec2 s=normalize(uSun.xz+1e-4)*.16; float n2=fbm(p+s+vec2(3.,1.)); float lit=clamp(.62+(n-n2)*3.4,0.,1.2);
    float w=cov*smoothstep(.005,.16,d.y);
    vec3 hi=(uSunCol*1.05+uHor*.55)*(uNight>.5?.10:1.)*(1.-uNight*.85); vec3 lo=mix(uHor*.62,uZen*1.5+uHor*.25,.45);
    vec3 cc=mix(lo,hi,lit*(1.-.35*smoothstep(.66,.95,n)))+uGlow*pow(m,6.)*.35*(1.-cov*.5);
    c=mix(c,cc,w*.90);
    vec2 g=d.xz/(1.+d.y)*170.; vec2 id=floor(g); float r=h21(id); vec2 o=fract(g)-.5; c+=uNight*(1.-w)*step(.982,r)*smoothstep(.16,.0,length(o))*(.35+.65*h21(id+3.))*smoothstep(.05,.4,d.y);}
  {vec3 M=normalize(vec3(.45,.55,.62));float q=dot(d,M);float k=smoothstep(.99972,.99980,q);c=mix(c,vec3(1.15,1.12,1.0)*(.75+.35*fbm(d.xy*60.)),k*uNight);c+=uNight*vec3(.35,.42,.6)*(.10*pow(max(q,0.),700.)+.05*pow(max(q,0.),60.));}
  c+=uSunCol*smoothstep(.99955,.99985,m)*step(0.,uSun.y)*14.; return c;}`;
const un=()=>({uSun:U.uSun,uSunCol:U.uSunCol,uZen:U.uZen,uHor:U.uHor,uGlow:U.uGlow,uNight:U.uNight,uTime:U.uTime});
export function makeSky(){const mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:un(),
   vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
   fragmentShader:SKY+`varying vec3 vD;void main(){gl_FragColor=vec4(skyFull(normalize(vD)),1.);}`});
  const m=new THREE.Mesh(new THREE.SphereGeometry(10,48,32),mat);m.frustumCulled=false;m.renderOrder=-10;return m}
export function envScene(){const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:un(),
   vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:SKY+`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=skyBase(vec3(d.x,max(d.y,.0),d.z)); if(d.y<0.)c=mix(c,vec3(.16,.13,.07)*(uHor+uSunCol*.6*max(uSun.y,0.)),smoothstep(0.,-.12,d.y)); gl_FragColor=vec4(c,1.);}`})));return s}
export function setTime(h,scene,sun,hemi){
  const a=(h-6)/12.7*Math.PI,el=Math.sin(a)*64,elev=(h>18.7||h<6)?-(h>18.7?(h-18.7):6-h)*8.5:el;
  const er=elev*Math.PI/180,ce=Math.cos(er),sd=new THREE.Vector3(Math.cos(a)*ce,Math.sin(er),Math.max(.25,Math.sin(a))*ce*.85).normalize();
  if(elev<0)sd.set(-ce,Math.sin(er),.25*ce).normalize();
  let i=0;while(i<K.length-2&&elev>K[i+1].e)i++;const p=K[i],q=K[i+1],t=THREE.MathUtils.clamp((elev-p.e)/(q.e-p.e),0,1),L=(x,y)=>x+(y-x)*t;
  U.uSun.value.copy(sd);U.uZen.value.lerpColors(p.z,q.z,t);U.uHor.value.lerpColors(p.h,q.h,t);U.uGlow.value.lerpColors(p.g,q.g,t);U.uSunCol.value.lerpColors(p.s,q.s,t);
  U.uLamps.value=L(p.l,q.l);U.uDay.value=L(p.d,q.d);U.uNight.value=THREE.MathUtils.smoothstep(-elev,2,12);
  const night=elev<-1;sun.color.copy(U.uSunCol.value);sun.intensity=L(p.si,q.si);sun.userData.dir=night?new THREE.Vector3(.45,.75,.5).normalize():sd.clone().setY(Math.max(sd.y,.10)).normalize();
  hemi.color.copy(U.uZen.value).lerp(U.uHor.value,.62);hemi.groundColor.setRGB(.42,.33,.20).multiplyScalar(.25+.75*U.uDay.value);hemi.intensity=L(p.hi,q.hi)*2.1;
  scene.fog.color.copy(U.uHor.value).lerp(U.uZen.value,.14).add(U.uGlow.value.clone().multiplyScalar(.06));U.exposure=L(p.x,q.x);return elev}
