// 潮と海面。t=-1..1 ひとつで西と東の水位が逆に動く
import * as THREE from 'three';
export const SIZE=640;
export class Tide{
  constructor(){this.t=-.45;this.base=-.8;this.A=3;this.vel=0;this.floodTime=0;this.hold=false;}
  get west(){return this.base+this.A*this.t;} get east(){return this.base-this.A*this.t;}
  at(x){return x<0?this.west:this.east;}
  /** 笛の音の高さ p(0..1)で動かす */
  drive(p,dt){const d=p-.5,a=Math.abs(d)<.08?0:(d-Math.sign(d)*.08)/.42;this.vel+=(a*.19-this.vel)*Math.min(1,dt*4);this._driven=true;}
  update(dt){if(!this._driven)this.vel*=Math.exp(-dt*3);this._driven=false;if(this.hold)return;this.t=Math.max(-1,Math.min(1,this.t+this.vel*dt));if(this.east>1.4)this.floodTime+=dt;}
}
const VS=`varying vec3 vW;uniform float uT;
#include <fog_pars_vertex>
void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=sin(w.x*.16+uT*.9)*.07+sin(w.z*.21-uT*1.1+w.x*.05)*.06;vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const FS=`varying vec3 vW;uniform float uT,uUseH,uSize,uDepth;uniform sampler2D uH;uniform vec3 uDeep,uMid,uShal,uFoam,uSun,uSky;
#include <common>
#include <fog_pars_fragment>
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float dep=uDepth;if(uUseH>.5){vec2 u=vW.xz/uSize+.5;float g=(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?-12.:texture2D(uH,u).r;dep=vW.y-g;}
 vec2 q=vW.xz;float n=ns(q*vec2(.35,.9)+vec2(uT*.35,uT*.12))*.6+ns(q*vec2(.9,2.1)-vec2(uT*.3,uT*.2))*.4;
 float dd=dep+(n-.5)*.9;vec3 c=mix(uShal,uMid,smoothstep(.7,.8,dd));c=mix(c,uDeep,smoothstep(3.2,3.4,dd));
 vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(V.y,0.),4.);c=mix(c,uSky,fr*.55);
 float line=smoothstep(.72,.74,n)-smoothstep(.79,.81,n);c=mix(c,uFoam,line*.30*(1.-fr*.6));
 vec3 N=normalize(vec3((ns(q*1.7+uT*.6)-.5)*.35,1.,(ns(q*1.7-uT*.5+9.)-.5)*.35));float sp=pow(max(dot(reflect(-uSun,N),V),0.),90.);c+=step(.35,sp)*uFoam*.55;
 float edge=dep+sin(uT*1.4+ns(q*.3)*6.)*.10;float foam=1.-smoothstep(.10,.16,edge);float r2=smoothstep(.34,.36,edge+n*.2)-smoothstep(.42,.44,edge+n*.2);foam=max(foam,r2*.75);if(uUseH>.5)c=mix(c,uFoam,foam);
 float a=mix(.62,.97,smoothstep(0.,2.6,dep));a=max(a,uUseH>.5?foam*.9:0.);
 gl_FragColor=vec4(c,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
}`;
export function waterMaterial(o={}){const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,fog:true,uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),uT:{value:0},uUseH:{value:o.heightTex?1:0},uSize:{value:SIZE},uDepth:{value:o.depth??3},uH:{value:o.heightTex||null},
  uDeep:{value:new THREE.Color(o.deep??0x1d4470)},uMid:{value:new THREE.Color(o.mid??0x3b7f9c)},uShal:{value:new THREE.Color(o.shal??0x86c2b8)},uFoam:{value:new THREE.Color(0xf7f4ea)},uSun:{value:new THREE.Vector3(.4,.7,.3).normalize()},uSky:{value:new THREE.Color(0xbfd6dc)}}});return m;}
/** 室内用の水面。返り値 mesh.position.y を水位に */
export function waterPlane(w,d,o={}){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d,Math.ceil(w/2),Math.ceil(d/2)).rotateX(-Math.PI/2),waterMaterial(o));m.renderOrder=2;return m;}
export class Sea{
  constructor(G,heightTex){this.G=G;this.group=new THREE.Group();this.mats=[];
    for(const s of[-1,1]){const g=new THREE.PlaneGeometry(1000,2000,100,160).rotateX(-Math.PI/2);const mat=waterMaterial({heightTex});const m=new THREE.Mesh(g,mat);m.position.x=s*500;m.renderOrder=2;m.frustumCulled=false;this.mats.push(mat);this.group.add(m);if(s<0)this.w=m;else this.e=m;}}
  update(dt,t){this.w.position.y=this.G.tide.west;this.e.position.y=this.G.tide.east;const e=this.G.env;for(const m of this.mats){m.uniforms.uT.value=t;m.uniforms.uSun.value.copy(e.sunDir);m.uniforms.uSky.value.copy(e.cur.horizon);m.uniforms.uDeep.value.copy(e.cur.sea);}}
}
