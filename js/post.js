// HDR target, soft bloom and the colour grade
import * as THREE from '../lib/three.module.min.js';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post{
 constructor(r,mobile){this.r=r;this.m=mobile;const o={type:THREE.HalfFloatType,depthBuffer:true,samples:mobile?2:4};this.a=new THREE.WebGLRenderTarget(4,4,o);const b=()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false});this.b=[b(),b(),b(),b()];this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.s=new THREE.Scene();this.s.add(this.q);
  const mk=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
  this.br=mk('uniform sampler2D t;uniform vec2 px;uniform float e;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.);vec3 s=min(texture2D(t,v+o*px).rgb*e,vec3(9.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(.95,2.4,l);}gl_FragColor=vec4(c*.25,1.);}',{t:{value:null},px:{value:new THREE.Vector2()},e:{value:1}});
  this.bl=mk('uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new THREE.Vector2()}});
  this.fi=mk(`uniform sampler2D t,b0,b1;uniform float e,fade,uT,night,warm;uniform vec2 px;varying vec2 v;
   vec3 aces(vec3 x){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(B*x,0.,1.);}
   void main(){vec3 c=texture2D(t,v).rgb;
    vec3 n=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp((c-n)*.34,-.25,.25),0.);
    c*=e;c+=(texture2D(b0,v).rgb*.55+texture2D(b1,v).rgb*.75)*mix(.30,.62,night);
    c*=mix(vec3(1.),vec3(1.035,1.,.94),warm);c=aces(c*1.42);
    float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);
    c=mix(c,c*vec3(1.05,1.0,.90),smoothstep(.35,1.,l)*.55*warm);c+=vec3(-.004,.004,.010)*(1.-smoothstep(0.,.4,l));
    c=mix(c,c*c*(3.-2.*c),.06);
    vec2 q=v-.5;c*=1.-dot(q,q)*.46;c=clamp(c,0.,1.);
    c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(vec3(.0031308),c));
    c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;c*=fade;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b0:{value:null},b1:{value:null},e:{value:1},fade:{value:1},uT:{value:0},night:{value:0},warm:{value:1},px:{value:new THREE.Vector2()}})}
 size(w,h){this.a.setSize(w,h);const q=(i,k)=>this.b[i].setSize(Math.max(2,w/k|0),Math.max(2,h/k|0));q(0,4);q(1,4);q(2,14);q(3,14)}
 pass(m,to){this.q.material=m;this.r.setRenderTarget(to);this.r.render(this.s,this.cam)}
 render(scene,cam,e,night,t){const r=this.r;r.setRenderTarget(this.a);r.clear();r.render(scene,cam);const am=r.shadowMap.needsUpdate;const w=this.a.width,h=this.a.height;this.br.uniforms.t.value=this.a.texture;this.br.uniforms.e.value=e;this.br.uniforms.px.value.set(1.5/w,1.5/h);this.pass(this.br,this.b[0]);const B=(s,d,x,y)=>{this.bl.uniforms.t.value=s.texture;this.bl.uniforms.d.value.set(x/d.width,y/d.height);this.pass(this.bl,d)};B(this.b[0],this.b[1],1,0);B(this.b[1],this.b[0],0,1);B(this.b[0],this.b[2],1.2,0);B(this.b[2],this.b[3],0,1.2);B(this.b[3],this.b[2],1.2,0);B(this.b[2],this.b[3],0,1.2);
  const u=this.fi.uniforms;u.t.value=this.a.texture;u.b0.value=this.b[0].texture;u.b1.value=this.b[3].texture;u.e.value=e;u.night.value=night;u.warm.value=1-night*.8;u.uT.value=(t*60)%97|0;u.px.value.set(1/w,1/h);this.pass(this.fi,null)}
}
