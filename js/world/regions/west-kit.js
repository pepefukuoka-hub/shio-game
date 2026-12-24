// 西の地域で使う組み立て道具(形・当たり・遠近の間引き)
import * as THREE from 'three';
import {Batch,PAL,toonMat} from '../../core/toon.js';import {waterMaterial} from '../sea.js';
export const C={wood:0x86684a,woodL:0xa58a62,woodD:0x57422f,grey:0x8d8272,thatch:0xb99a5c,thatchD:0x8c7143,stone:0x968f82,stoneL:0xada595,stoneD:0x716b63,clay:0xb08a63,dark:0x211c20,rope:0xc4a468,iron:0x4c5058,slag:0x3b3a42,charcoal:0x2c2a2e};
export const rng=(s=1)=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
/** 四角の輪 [半幅x,半幅z,y,(ずれx,ずれz)] を下から積む。屋根・石・台に使う */
export function loft(R){const P=[],c=R.map(r=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(s=>[s[0]*r[0]+(r[3]||0),r[2],s[1]*r[1]+(r[4]||0)])),t=(a,b,d)=>P.push(...a,...b,...d);
  for(let k=0;k<c.length-1;k++)for(let i=0;i<4;i++){const j=(i+1)%4,a=c[k],b=c[k+1];t(a[j],a[i],b[i]);t(a[j],b[i],b[j]);}
  const u=c[c.length-1],d=c[0];t(u[0],u[3],u[2]);t(u[0],u[2],u[1]);t(d[0],d[2],d[3]);t(d[0],d[1],d[2]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g;}
// 表の面で影を落とす(軒の裏に縞が出ないように)
export const MATW=toonMat({shadowSide:THREE.FrontSide});
const KEYS=['geo','box','cyl','cone','sph','rock','capsule','lathe'];
/** 建物1つ分の置き場。中の座標は建物の原点から、+z が正面。hit は当たり */
export class Spot{
  constructor(zone,b,x,y,z,ry=0){this.zone=zone;this.b=b;this.x=x;this.y=y;this.z=z;this.ry=ry;this.m=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);
    for(const k of KEYS)this[k]=(...a)=>{const l=a[a.length-1],o=l&&typeof l==='object'&&!l.isBufferGeometry&&!Array.isArray(l)?a.pop():{};b[k](...a,{...o,parent:this.m});return this;};}
  loft(R,c,o={}){return this.geo(loft(R),c,o);}
  w(x,z){const c=Math.cos(this.ry),s=Math.sin(this.ry);return[this.x+x*c+z*s,this.z-x*s+z*c];}
  hit(x,y,z,w,h,d,o={}){const[a,b]=this.w(x,z);return this.zone.box(a,this.y+y,b,w,h,d,this.ry+(o.ry||0),{noClimb:true,...o});}
  hitc(x,y,z,r,h,o={}){const[a,b]=this.w(x,z);return this.zone.cyl(a,this.y+y,b,r,h,{noClimb:true,...o});}
  /** 2点を結ぶ棒 */
  rod(a,b,r,c,o={}){const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),h=Math.hypot(d.x,d.z);return this.cyl(o.r2??r,r,l,c,{seg:o.seg||6,shade:.1,...o,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,ry:Math.atan2(d.x,d.z),rx:Math.atan2(h,d.y)});}
}
/** 近い物同士の束。遠いと線を消し、もっと遠いと描かない */
export class Clusters{
  constructor(zone,G){this.zone=zone;this.G=G;this.list=[];}
  /** f(batch, spot) で中身を作る。o:{far:見える距離,line:線の見える距離,outline,cast} */
  make(f,o={}){const b=new Batch();f(b,(x,y,z,ry)=>new Spot(this.zone,b,x,y,z,ry));if(!b.pos.length)return null;const g=b.mesh({outline:o.outline??true,cast:o.cast,mat:MATW});return this.track(g,o);}
  track(g,o={}){const m=g.main||g;m.geometry.computeBoundingSphere();const s=m.geometry.boundingSphere;if(!o.moved)this.zone.add(g);this.list.push({g,line:g.children?.[1],c:o.c?new THREE.Vector3(...o.c):s.center.clone(),r:o.c?1:s.radius,far:o.far??330,ln:o.line??70});return g;}
  update(){const p=this.G.camera.position;for(const q of this.list){const d=q.c.distanceTo(p)-q.r;q.g.visible=d<q.far;if(q.line)q.line.visible=d<q.ln;}}
}
/** 家。q:Spot。o:{w,d,h,roof:'kaya'|'kawara',color,noren,door,win:[x],seed} */
export function house(q,o={}){
  const{w=6.4,d=4.6,h=2.35,roof='kaya',color=C.wood,door=-1.2,win=[1.5],noren=PAL.ai,rh=roof==='kaya'?2.5:1.6}=o,r=rng(o.seed||7),f=.32;
  q.loft([[w/2+.45,d/2+.45,-.7],[w/2+.3,d/2+.3,f]],C.stone,{shade:.3});
  q.box(w,h,d,color,{y:f+h/2,shade:.3});
  const strip=new THREE.Color(color).multiplyScalar(.62).getHex();
  for(let x=-w/2+.35;x<w/2-.1;x+=.56+r()*.12)for(const s of[-1,1]){if(s>0&&(Math.abs(x-door)<.95||win.some(k=>Math.abs(x-k)<.75)))continue;q.box(.06,h-.15,.05,strip,{x,y:f+h/2,z:s*(d/2+.015)});}
  for(let z=-d/2+.35;z<d/2-.1;z+=.58)for(const s of[-1,1])q.box(.05,h-.15,.06,strip,{x:s*(w/2+.015),y:f+h/2,z});
  for(const x of[-w/2,w/2])for(const z of[-d/2,d/2])q.box(.2,h+.1,.2,C.woodD,{x,y:f+h/2,z});
  q.box(w+.12,.14,d+.12,C.woodD,{y:f+h*.42}).box(w+.2,.18,d+.2,C.woodD,{y:f+h-.05});
  // 戸口とのれん
  q.box(1.7,2.0,.1,C.dark,{x:door,y:f+1,z:d/2+.02,shade:0}).box(.13,2.1,.16,C.woodD,{x:door-.88,y:f+1.02,z:d/2+.06}).box(.13,2.1,.16,C.woodD,{x:door+.88,y:f+1.02,z:d/2+.06}).box(2.1,.13,.2,C.woodD,{x:door,y:f+2.05,z:d/2+.07});
  q.box(.82,1.85,.05,C.woodL,{x:door+.42,y:f+.93,z:d/2+.08});for(let i=0;i<4;i++)q.box(.8,.04,.03,C.woodD,{x:door+.42,y:f+.3+i*.42,z:d/2+.115});
  if(noren)for(let i=0;i<3;i++)q.box(.5,.55+.05*(i%2),.03,noren,{x:door-.56+i*.55,y:f+1.72,z:d/2+.17,rx:-.05,shade:.1});
  q.loft([[1,.4,f-.5],[.95,.35,f-.12]],C.stoneL,{x:door,z:d/2+.55});
  for(const k of win){q.box(1.15,.85,.06,C.dark,{x:k,y:f+1.35,z:d/2+.02,shade:0}).box(1.35,.1,.14,C.woodD,{x:k,y:f+.88,z:d/2+.05}).box(1.35,.1,.14,C.woodD,{x:k,y:f+1.8,z:d/2+.05});for(let i=0;i<5;i++)q.box(.05,.85,.07,C.woodL,{x:k-.46+i*.23,y:f+1.35,z:d/2+.06});}
  // 屋根
  const y=f+h+.05,ov=.78;
  if(roof==='kaya'){const c=o.thatch||C.thatch;
    q.loft([[w/2+ov-.2,d/2+ov-.2,-.42],[w/2+ov,d/2+ov,-.05]],C.thatchD,{y,shade:.25});
    q.loft([[w/2+ov,d/2+ov,-.05],[w/2+ov-.05,d/2+ov-.08,.05],[w*.44,d*.40,rh*.48],[w*.33,.16,rh]],c,{y,shade:.38});
    q.cyl(.2,.2,w*.68,C.thatchD,{y:y+rh+.05,rz:Math.PI/2,seg:7});for(let i=0;i<4;i++){const x=-w*.27+i*w*.18;for(const s of[-1,1])q.box(.09,.95,.09,C.woodD,{x,y:y+rh+.02,z:s*.24,rx:s*-.75});}
  }else{const hd=d/2+ov,a=Math.atan2(rh,hd),L=Math.hypot(rh,hd),c=o.tile||PAL.kawara,cl=new THREE.Color(c).lerp(new THREE.Color(0xffffff),.16).getHex();
    q.loft([[w/2+.1,d/2+.05,-.05],[w/2+.1,.05,rh-.1]],color,{y,shade:.2});
    q.loft([[w/2+.55,hd-.04,-.16],[w/2+.55,hd,-.02],[w/2+.55,.06,rh]],c,{y,shade:.25});
    for(let x=-w/2-.45;x<=w/2+.5;x+=.42)for(const s of[-1,1])q.box(.13,.1,L-.02,cl,{x,y:y+rh/2+.03,z:s*hd/2,rx:s*a,shade:0});
    q.box(w+1.2,.3,.34,c,{y:y+rh+.08}).box(w+1.25,.09,.44,cl,{y:y+rh+.26});for(const s of[-1,1])q.cyl(.24,.24,.16,cl,{x:s*(w/2+.62),y:y+rh+.12,rz:Math.PI/2,seg:8});}
  q.hit(0,-1,0,w+.35,1+f+h,d+.35);q.hit(0,f+h,0,w+.9,rh*.75,d*.6);
}
/** 薪の山 */
export function wood(q,n=4,rows=4,len=.9){const r=rng(n*31+rows);for(let j=0;j<rows;j++)for(let i=0;i<n*3-(j%2);i++){const R=.1+r()*.03;q.cyl(R,R,len*(.92+r()*.12),i%3?C.wood:C.woodL,{x:-n*.33+i*.22+(j%2)*.11,y:.11+j*.19,rx:Math.PI/2,seg:6,shade:0});}for(const s of[-1,1])q.box(.08,rows*.22+.15,.08,C.woodD,{x:s*(n*.36+.05),y:rows*.11});q.hit(0,-.3,0,n*.72+.2,rows*.19+.3,len,{noClimb:false});}
export function jar(q,x,z,s=1,c=0x7d4a36,y=0){q.lathe([[0,0],[.2*s,0],[.3*s,.28*s],[.27*s,.5*s],[.17*s,.6*s],[.21*s,.66*s],[.13*s,.66*s],[.12*s,.5*s]],c,{x,y,z,seg:10,shade:.3}).cyl(.14*s,.14*s,.02,C.dark,{x,y:y+.58*s,z,seg:9});q.hitc(x,y-.2,z,.27*s,.66*s+.2,{cam:false});}
export function tub(q,x,z,r=.36,h=.42,o={}){const y=o.y||0;q.cyl(r,r*.86,h,o.c||C.woodL,{x,y:y+h/2,z,seg:11,shade:.25}).cyl(r+.02,r+.02,.05,C.rope,{x,y:y+h*.72,z,seg:11}).cyl(r*.84,r*.84,.02,o.fill??0x6f93a0,{x,y:y+h-.0,z,seg:11,shade:0});if(o.hit!==false)q.hitc(x,y-.2,z,r,h+.2,{cam:false,noClimb:false});}
/** 積み石の塀。端から端まで */
export function wall(b,zone,x1,z1,x2,z2,h=1,o={}){const L=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.round(L/1.15)),r=rng(Math.round(Math.abs(x1*7+z2*3))+1),ry=Math.atan2(x2-x1,z2-z1),at=zone.land,T=o.t||.42;
  for(let i=0;i<n;i++){const k=(i+.5)/n,x=x1+(x2-x1)*k,z=z1+(z2-z1)*k,y=(o.top!==undefined?o.top-h:at.at(x,z)),l=L/n;
    let py=y-.4;const top=y+h;for(let c=0;py<top-.05;c++){const hh=Math.min(top-py,.36+r()*.16),sh=(c%2?.5:0);for(let e=0;e<(l>.8?2:1);e++){const s=l/2/2;b.geo(loft([[T*(1-.02*c),s*.98,0],[T*(1-.02*c)-.03,s*.93,hh]]),[C.stone,C.stoneL,C.stoneD][Math.floor(r()*2.4)],{x:x+Math.sin(ry)*(e?s:-s)*1,y:py,z:z+Math.cos(ry)*(e?s:-s),ry,shade:.2});}py+=hh;}}
  const m=Math.max(1,Math.round(L/4));for(let i=0;i<m;i++){const k=(i+.5)/m,x=x1+(x2-x1)*k,z=z1+(z2-z1)*k,y=o.top!==undefined?o.top-h:at.at(x,z);zone.box(x,y-3,z,T*2,h+3,L/m,ry,{noClimb:!!o.noClimb,cam:h>1.4});}}
/** 立ちのぼる煙 */
export function smoke(zone,G,x,y,z,o={}){const n=9,m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshBasicMaterial({color:o.color??0xe9e6dc,transparent:true,opacity:o.a??.42,depthWrite:false}),n),q=new THREE.Object3D();m.frustumCulled=false;m.renderOrder=3;zone.group.add(m);const s=o.s||1,H=o.h||9;
  return{update(t){const d=Math.hypot(G.camera.position.x-x,G.camera.position.z-z);m.visible=d<(o.far||200);if(!m.visible)return;for(let i=0;i<n;i++){const k=((t*.075+i/n)%1);q.position.set(x+Math.sin(t*.4+i*2)*.3*k*s+k*k*3.4*s,y+k*H,z+Math.cos(t*.3+i)*.3*k*s+k*1.2*s);q.scale.setScalar(s*(.25+k*1.15)*Math.min(1,k*7)*Math.min(1,(1-k)*2.6)+.001);q.updateMatrix();m.setMatrixAt(i,q.matrix);}m.instanceMatrix.needsUpdate=true;}};}
/** 赤く濁った流れ。P:[x,y,z,幅] を結ぶ帯 */
export function redFlow(P,o={}){const V=[],U=[],I=[];let L=0;P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*p[3]/2,nz=dx/l*p[3]/2;if(i)L+=Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]);V.push(p[0]+nx,p[1],p[2]+nz,p[0]-nx,p[1],p[2]-nz);U.push(-1,L,1,L);if(i){const k=i*2;I.push(k-2,k-1,k,k,k-1,k+1);}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.ShaderMaterial({transparent:true,fog:true,side:THREE.DoubleSide,depthWrite:false,uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),uT:{value:0},uL:{value:L},uFade:{value:o.fade||0},uSp:{value:o.speed||2.4}},
   vertexShader:`varying vec2 vU;varying vec3 vW;
#include <fog_pars_vertex>
void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`varying vec2 vU;varying vec3 vW;uniform float uT,uL,uFade,uSp;
#include <common>
#include <fog_pars_fragment>
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float n=ns(vec2(vU.x*2.6,vU.y*.8-uT*uSp))*.6+ns(vec2(vU.x*5.,vU.y*1.9-uT*uSp*1.4))*.4;
 vec3 c=mix(vec3(.30,.085,.05),vec3(.46,.15,.075),step(.42,n));c=mix(c,vec3(.68,.33,.19),smoothstep(.66,.68,n)*.9);
 float k=vU.y/uL,e=abs(vU.x)+(ns(vW.xz*.9)-.5)*.5;float a=.94*(1.-smoothstep(.86,.9,e));if(uFade>0.)a*=(1.-smoothstep(1.-uFade,1.,k+(n-.5)*.25))*mix(1.,.72,k);if(a<.02)discard;
 gl_FragColor=vec4(c,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
}`});const q=new THREE.Mesh(g,m);q.renderOrder=o.order??1;return q;}
/** 潮だまり用の水(動かない) */
export const poolMat=()=>waterMaterial({depth:.5,shal:0x6fb7b4});
