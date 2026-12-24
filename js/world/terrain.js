// 島々の高さと地面の描画
import * as THREE from 'three';
import {SIZE} from './sea.js';import {gradientMap} from '../core/toon.js';
const N=321,STEP=SIZE/(N-1);
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);};
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return(hash(i,j)*(1-f)+hash(i+1,j)*f)*(1-g)+(hash(i,j+1)*(1-f)+hash(i+1,j+1)*f)*g;}
export const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1)*.28+noise(x*4.3,y*4.3+3)*.17;
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
/** 島: 中心 半径 浜の高さ 山の高さ。kind: hill/peak/low */
export const ISLES=[
 {id:'irihama',x:-190,z:120,r:92,beach:1.2,top:15,px:-235,pz:165,pr:62},
 {id:'kanna',x:-175,z:-135,r:88,beach:1.4,top:40,px:-185,pz:-165,pr:74},
 {id:'tomyo',x:170,z:-140,r:66,beach:1.2,top:24,px:172,pz:-150,pr:52},
 {id:'shizume',x:185,z:125,r:82,beach:1.2,top:3.4,px:200,pz:150,pr:46},
 {id:'seki',x:0,z:0,r:44,beach:-7,top:-7,px:0,pz:0,pr:30}];
/** 平らにする所 [x,z,半径,高さ,ぼかし幅]。建物を置く地域はここに足す */
export const FLATS=[
 [-172,112,30,2.6,12],[-150,150,25,-.05,4],[-196,78,13,1.6,9],            // 入浜 村・塩田・南の道
 [-172,-92,20,2.4,12],[-182,-138,16,17,12],                                // 鉄穴島 船着き・たたら場
 [160,-98,15,2.2,9],[172,-146,14,20,5],                                  // 灯明島 船着き・塔の丘
 [178,112,34,1.35,12],[206,152,14,3.2,10],                                // 沈め島 村・小高い丘
 [199,-122,7,10.6,5],[150,-2,5,2.6,6],                                    // トモリの小屋、墓場の小島
 [0,0,7,4.6,3]];
/** 道(坂をなだらかに) [x1,z1,h1,x2,z2,h2,半幅] */
export const PATHS=[
 // 西: 割れ岩の浅瀬の底(-3.3)・塩田の土手・樋門の水路(この順で上書き)
 [-183,12,-3.2,-190,0,-3.3,6],[-190,0,-3.3,-199.3,-21,-3.35,6],[-199.3,-21,-3.35,-203,-36,-3.2,6],
 [-146,121,2.6,-127,127,2.7,2.4],[-127,127,2.7,-117.5,139,2.7,2.4],[-117.5,139,2.7,-117,150,2.7,2.4],[-117,150,2.7,-118.5,162,2.7,2.4],[-118.5,162,2.7,-127,174,2.7,2.4],[-127,174,2.7,-142,182,2.7,2.4],[-142,182,2.7,-158,182,2.7,2.4],[-158,182,2.7,-173,174,2.7,2.4],[-173,174,2.7,-188,163,3,2.4],
 [-125,150,-1.5,-117,150,-1.75,1.9],[-117,150,-1.75,-102,150,-3.6,1.9],
 // 道
 [-172,-98,2.4,-150,-128,9,5],[-150,-128,9,-172,-136,17,5],[162,-104,2.2,190,-124,11,4.5],[190,-124,11,180,-140,20,4.5],[-196,84,1.6,-182,104,2.6,5],[184,122,1.35,202,146,3.2,4],
 // 舟の墓場: 砂州(高い所)と、いつでも通れる澪(深い所)
 [118,-15,1.1,130,-32,1.7,3],[130,-32,1.7,150,-39,1.2,3],[170,-33,1.5,184,-15,1.8,3],[184,-15,1.8,186,6,1.2,3],[176,30,1.4,153,37,1.7,3],[153,37,1.7,129,30,1.3,3],[129,30,1.3,117,10,1.0,3],[139,-14,.7,152,-19,1.3,2.5],[163,-9,1.2,165,6,.5,2.5],
 [92,-4,-6,124,-3,-4.9,4],[124,-3,-4.9,133,14,-4.9,4],[133,14,-4.9,152,23,-4.9,4],[152,23,-4.9,170,16,-4.9,4],[170,16,-4.9,202,22,-6,4],
 [-180,-78,1.2,-174,-90,2.4,5]];
function raw(x,z){let h=-9+fbm(x*.018,z*.018)*5;
  // 割れ岩の浅瀬(西の南北をつなぐ)と、舟の墓場(東)
  const mx=-190+Math.sin(z*.035)*14,c=1-sm(7,20,Math.abs(x-mx));if(z>-95&&z<95)h=Math.max(h,h+(-3.05+fbm(x*.09,z*.09)*.35-h)*c);
  const g=1-sm(26,62,Math.hypot(x-150,(z+2)*.8));h=h+(-2.6+fbm(x*.07,z*.07)*2.2-h)*g;
  for(const i of ISLES){const a=Math.atan2(z-i.z,x-i.x),w=1+.16*Math.sin(a*3+i.x)+.10*Math.sin(a*5+i.z)+.06*(noise(x*.05,z*.05)-.5),d=Math.hypot(x-i.x,z-i.z)/(i.r*w);
    if(d<1.5){const k=1-sm(.72,1.22,d);const pk=1-sm(0,1,Math.hypot(x-i.px,z-i.pz)/i.pr);const v=i.beach+(i.top-i.beach)*Math.pow(pk,1.25)*(.72+.5*fbm(x*.045,z*.045));h=h+(v-h)*k;}}
  for(const p of PATHS){const dx=p[3]-p[0],dz=p[4]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t),k=1-sm(p[6]*.6,p[6]*2.1,d);h+=(p[2]+(p[5]-p[2])*t-h)*k;}
  for(const f of FLATS){const k=1-sm(f[2],f[2]+f[4],Math.hypot(x-f[0],z-f[1]));h+=(f[3]-h)*k;}
  const ax=Math.abs(x);if(Math.hypot(x,z)>30)h+=(5.5+fbm(x*.2,z*.1)*2-h)*(1-sm(3,9,ax)); // 潮堰の岩礁
  return h;}
export class Terrain{
  constructor(){const H=this.H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=raw(i*STEP-SIZE/2,j*STEP-SIZE/2);
    const T=new Float32Array(N*N*4);for(let i=0;i<N*N;i++)T[i*4]=H[i];this.tex=new THREE.DataTexture(T,N,N,THREE.RGBAFormat,THREE.FloatType);this.tex.minFilter=this.tex.magFilter=THREE.NearestFilter;
    const half=new Uint16Array(N*N*4);for(let i=0;i<N*N;i++)half[i*4]=THREE.DataUtils.toHalfFloat(H[i]);this.tex=new THREE.DataTexture(half,N,N,THREE.RGBAFormat,THREE.HalfFloatType);this.tex.minFilter=this.tex.magFilter=THREE.LinearFilter;this.tex.needsUpdate=true;
    this.uni={uW:{value:0},uE:{value:0}};this.group=new THREE.Group();this.build();}
  at(x,z){let u=(x+SIZE/2)/STEP,v=(z+SIZE/2)/STEP;if(u<0||v<0||u>=N-1||v>=N-1)return-12;const i=u|0,j=v|0;u-=i;v-=j;const H=this.H,a=j*N+i;return(H[a]*(1-u)+H[a+1]*u)*(1-v)+(H[a+N]*(1-u)+H[a+N+1]*u)*v;}
  normal(x,z,o=new THREE.Vector3()){const e=.8;return o.set(this.at(x-e,z)-this.at(x+e,z),2*e,this.at(x,z-e)-this.at(x,z+e)).normalize();}
  build(){const U=this.uni,mat=new THREE.MeshToonMaterial({gradientMap});mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying vec3 vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normal;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vWp;varying vec3 vWn;uniform float uW,uE;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>',`vec2 q=vWp.xz;float n=nn(q*.22)*.6+nn(q*.9)*.4,fine=nn(q*3.7),y=vWp.y+(n-.5)*1.1,sl=normalize(vWn).y;
vec3 sand=vec3(.72,.57,.33),sandL=vec3(.80,.67,.43),grass=vec3(.20,.33,.13),grassL=vec3(.33,.44,.17),rock=vec3(.27,.24,.21),rockD=vec3(.17,.16,.16),mud=vec3(.29,.27,.22),weed=vec3(.14,.23,.16);
vec3 c=mix(sand,sandL,step(.5,n));c=mix(c,mix(grass,grassL,step(.55,n)),step(2.35,y));c=mix(c,mix(mud,weed,step(.62,n)),1.-step(-1.0,y));
c=mix(c,mix(rockD,rock,step(.5,nn(vec2(vWp.y*1.6,q.x*.15+q.y*.15)))),step(sl,.74+(n-.5)*.1));
c*=.93+.12*step(.5,fine);
float lv=vWp.x<0.?uW:uE;float wet=1.-smoothstep(.25,.4,vWp.y-lv+(n-.5)*.3);c*=mix(1.,.62,wet);
float under=clamp((lv-vWp.y)/6.,0.,1.);c=mix(c,vec3(.06,.17,.27),under*.85);
diffuseColor.rgb=c;`);};this.mat=mat;
    const C=8,S=(N-1)/C;for(let cj=0;cj<C;cj++)for(let ci=0;ci<C;ci++){const n=S+1,P=new Float32Array(n*n*3),Q=new Float32Array(n*n*3),I=[],v=new THREE.Vector3();
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=ci*S+i,b=cj*S+j,x=a*STEP-SIZE/2,z=b*STEP-SIZE/2,k=(j*n+i)*3;P[k]=x;P[k+1]=this.H[b*N+a];P[k+2]=z;this.normal(x,z,v);Q[k]=v.x;Q[k+1]=v.y;Q[k+2]=v.z;if(i<S&&j<S){const o=j*n+i;I.push(o,o+n,o+1,o+1,o+n,o+n+1);}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Q,3));g.setIndex(I);const m=new THREE.Mesh(g,mat);m.receiveShadow=true;this.group.add(m);}}
}
