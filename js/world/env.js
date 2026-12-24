// 空・光・霧。set(名, 秒) でなめらかに移る
import * as THREE from 'three';
const C=h=>new THREE.Color(h);
export const SKIES={
 asa:{top:0x5f8fb5,horizon:0xf3d9b8,sun:0xfff0d2,sunI:2.4,hemiS:0xcfe0ea,hemiG:0x9a8a70,hemiI:1.25,sea:0x24557f,near:90,far:430,az:.9,el:.55},
 hiru:{top:0x3f7fb4,horizon:0xd8e6df,sun:0xfffaf0,sunI:2.7,hemiS:0xd6e8f0,hemiG:0xa09478,hemiI:1.3,sea:0x1d4a78,near:110,far:470,az:.6,el:.95},
 yuu:{top:0x3c4a78,horizon:0xf0a26a,sun:0xffc48a,sunI:2.3,hemiS:0xb9a7b8,hemiG:0x8a6a58,hemiI:1.05,sea:0x2a3f68,near:80,far:400,az:-1.1,el:.32},
 yoru:{top:0x0d1730,horizon:0x34507a,sun:0x9db7e6,sunI:1.1,hemiS:0x5a75a8,hemiG:0x2c3044,hemiI:.95,sea:0x10264a,near:50,far:330,az:-.5,el:.8},
 arashi:{top:0x2b3440,horizon:0x7e8b8e,sun:0xd4dde0,sunI:1.2,hemiS:0x8e9ca4,hemiG:0x4a4a48,hemiI:1.05,sea:0x22394a,near:40,far:260,az:.3,el:.7},
 ro:{top:0x1a0f12,horizon:0x3a1c16,sun:0xffc490,sunI:1.5,hemiS:0xa87860,hemiG:0x5a2c20,hemiI:1.15,sea:0x3a2020,near:25,far:120,az:.5,el:1.0,inside:true},
 tou:{top:0x0c1626,horizon:0x1c3348,sun:0xbcd4ea,sunI:1.3,hemiS:0x7f9fbe,hemiG:0x33405a,hemiI:1.15,sea:0x12304a,near:25,far:120,az:.7,el:1.0,inside:true}};
const COL=['top','horizon','sun','hemiS','hemiG','sea'],NUM=['sunI','hemiI','near','far','az','el'];
export class Env{
  constructor(G){this.G=G;const s=G.scene;this.cur={};for(const k of COL)this.cur[k]=C(SKIES.asa[k]);for(const k of NUM)this.cur[k]=SKIES.asa[k];this.sunDir=new THREE.Vector3(0,1,0);
    this.sun=new THREE.DirectionalLight(0xffffff,2);this.sun.castShadow=true;const q=this.sun.shadow;q.mapSize.setScalar(G.low||G.weak?1024:2048);Object.assign(q.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:120});q.bias=-.0006;q.normalBias=.05;
    this.hemi=new THREE.HemisphereLight(0xffffff,0x888888,1);s.add(this.sun,this.sun.target,this.hemi);s.fog=new THREE.Fog(0xffffff,90,400);
    this.sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:this.cur.top},b:{value:this.cur.horizon},s:{value:this.sunDir},sc:{value:this.cur.sun},uT:{value:0},night:{value:0}},
      vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader:`varying vec3 d;uniform vec3 a,b,s,sc;uniform float uT,night;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);float g=pow(y,.62);g=mix(g,floor(g*9.+n(v.xz*30.)*.35)/9.,.55);vec3 c=mix(b,a,clamp(g*1.25,0.,1.));
      float az=atan(v.x,v.z),yy=y*9.;vec2 q=vec2(cos(az),sin(az))*2.6;float k=n(q+vec2(uT*.006+floor(yy)*3.7,yy*1.9))*.55+n(q*2.3+vec2(uT*.01,yy*3.4+5.))*.45;float cl=smoothstep(.62,.645,k)*smoothstep(.03,.12,y)*(1.-smoothstep(.45,.7,y));c=mix(c,mix(b,vec3(1.),.45*(1.-night)),cl*.6);
      float sd=dot(v,s);c=mix(c,sc,smoothstep(.9975,.9979,sd));c+=sc*.14*smoothstep(.9,1.,sd);
      if(night>.01){vec2 st=floor(v.xz/(y+.4)*70.);c+=night*step(.992,h(st))*y*(.5+.5*sin(uT*2.+h(st+3.)*40.))*.8;}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`}));this.sky.renderOrder=1;/* 不透明な物のあと。隠れる所は塗らない */this.sky.frustumCulled=false;s.add(this.sky);this.name='asa';this.night=0;this.set('asa',0);}
  set(name,sec=2){this.name=name;const q=SKIES[name];this.from={};for(const k of COL)this.from[k]=this.cur[k].clone();for(const k of NUM)this.from[k]=this.cur[k];this.to=q;this.k=sec?0:1;this.sec=sec;if(!sec)this.apply(1);}
  apply(k){for(const c of COL)this.cur[c].copy(this.from[c]).lerp(C(this.to[c]),k);for(const n of NUM)this.cur[n]=this.from[n]+(this.to[n]-this.from[n])*k;const c=this.cur;this.sunDir.set(Math.cos(c.el)*Math.sin(c.az),Math.sin(c.el),Math.cos(c.el)*Math.cos(c.az));this.sun.color.copy(c.sun);this.sun.intensity=c.sunI;this.hemi.color.copy(c.hemiS);this.hemi.groundColor.copy(c.hemiG);this.hemi.intensity=c.hemiI;const f=this.G.scene.fog;f.color.copy(c.horizon);f.near=c.near;f.far=c.far;this.sky.visible=true;}
  update(dt,t){if(this.k<1){this.k=Math.min(1,this.k+dt/this.sec);this.apply(this.k);}this.night+=((this.name==='yoru'?1:0)-this.night)*Math.min(1,dt);const u=this.sky.material.uniforms;u.uT.value=t;u.night.value=this.night;
    const p=this.G.player.pos,g=52/this.sun.shadow.mapSize.x*4;this.sun.target.position.set(Math.round(p.x/g)*g,Math.round(p.y),Math.round(p.z/g)*g);this.sun.position.copy(this.sun.target.position).addScaledVector(this.sunDir,60);}
}
