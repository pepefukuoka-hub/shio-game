// 塔の組み立て部品。石積み・板張り・灯で現れる物/消える物
import * as THREE from 'three';
import {Batch,PAL,MAT,MAT2,toonMat,gradientMap} from '../core/toon.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
/** 灯の位置(xyz)と届く半径(w)。材質が共有する */
export const LAMPS={value:[0,1,2,3].map(()=>new THREE.Vector4(0,-999,0,0))};
const GL=`uniform vec4 uLamp[4];varying vec3 vLw;
float lampA(){float a=0.,n=sin(vLw.x*5.+vLw.y*3.)*sin(vLw.z*5.-vLw.y*4.)*.22;for(int i=0;i<4;i++){float r=uLamp[i].w;if(r>0.)a=max(a,1.-smoothstep(r-.7,r+.1,distance(vLw,uLamp[i].xyz)+n));}return a;}
`;
function patch(m,mode,tint,ol){m.onBeforeCompile=s=>{s.uniforms.uLamp=LAMPS;
    s.vertexShader='varying vec3 vLw;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position${ol?'+normalize(normal)*.022':''};vLw=(modelMatrix*vec4(transformed,1.)).xyz;`);
    s.fragmentShader=GL+s.fragmentShader.replace('#include <clipping_planes_fragment>',`float lA=lampA();if(lA${mode==='real'?'<':'>'}.5)discard;`).replace('#include <opaque_fragment>',`#include <opaque_fragment>
    ${tint?'gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.55,.82,.88),smoothstep(.02,.5,lA)*.85);':''}`);};
  m.customProgramCacheKey=()=>'tou'+mode+(tint?1:0)+(ol?1:0);return m;}
/** 灯の届く所だけ見える(実物) */
export const REAL=patch(toonMat({emissive:0x2a1c0c}),'real');
/** 灯の届く所だけ消える(幻) */
export const FAKE=patch(toonMat({emissive:0x0c1c2a}),'fake',true);
/** 柄杓のにせの底。暗い所では本物と見分けがつかない */
export const FAKEDISC=patch(toonMat({side:THREE.DoubleSide}),'fake');
const OL=m=>patch(new THREE.MeshBasicMaterial({color:0x1b2740,side:THREE.BackSide}),m,false,true);
const REAL_O=OL('real'),FAKE_O=OL('fake');
export function lampMesh(b,kind){const g=b.geometry(),G=new THREE.Group();G.add(new THREE.Mesh(g,kind==='real'?REAL:FAKE),new THREE.Mesh(g,kind==='real'?REAL_O:FAKE_O));G.main=G.children[0];return G;}
export const GLOW=new THREE.MeshBasicMaterial({vertexColors:true});
export const DEAD=toonMat({emissive:0x1f4a55});   // 亡者の肌
const ISHI=[0x4d5d72,0x55677c,0x465469,0x5c6b78],NURE=[0x2f4b57,0x36555f,0x2b4350,0x3c5a5c],ITA=[0x7a5a3c,0x6c4f36,0x85643f];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
/** 石積みを1面ぶん。ax:'x'なら x 方向に長い壁 */
export function stones(b,ax,at,a0,a1,y0,y1,t=1,wet=9.3){const h=y1-y0,rows=Math.max(1,Math.round(h/.95)),rh=h/rows;
  for(let r=0;r<rows;r++){let a=a0,first=r%2;const y=y0+rh*(r+.5);while(a<a1-.01){let w=first?.95:1.5+rnd()*.9;first=0;if(a1-a-w<.6)w=a1-a;const c=a+w/2,d=t+rnd()*.12,o=ax==='x'?{x:c,y,z:at}:{x:at,y,z:c};o.shade=.16;const col=pick(y<wet?NURE:ISHI);
      ax==='x'?b.box(w-.05,rh-.05,d,col,o):b.box(d,rh-.05,w-.05,col,o);a+=w;}}}
export class Kit{
  constructor(zone){this.z=zone;this.rooms={};}
  /** 部屋を始める。範囲は見える/見えない・暗さの判定に使う */
  room(name,x0,x1,z0,z1,y0,y1,dark=0){const r={name,x0,x1,z0,z1,y0,y1,dark,group:new THREE.Group(),b:new Batch(),p:new Batch(),g:new Batch()};this.r=this.rooms[name]=r;this.z.group.add(r.group);return r;}
  end(){const r=this.r;r.group.add(r.b.mesh({cast:false}));if(r.p.pos.length)r.group.add(r.p.mesh({}));if(r.g.pos.length)r.group.add(new THREE.Mesh(r.g.geometry(),GLOW));r.b=r.p=r.g=null;}
  /** 壁。holes:[{a0,a1,y0,y1,frame}] */
  wall(ax,at,a0,a1,y0,y1,holes=[],t=1){const b=this.r.b,cuts=[...new Set([a0,a1,...holes.flatMap(h=>[h.a0,h.a1])])].filter(v=>v>=a0&&v<=a1).sort((p,q)=>p-q);
    for(let i=0;i<cuts.length-1;i++){const p=cuts[i],q=cuts[i+1];let ys=[[y0,y1]];for(const h of holes)if(h.a0<=p+1e-6&&h.a1>=q-1e-6)ys=ys.flatMap(([u,v])=>[[u,Math.min(v,h.y0)],[Math.max(u,h.y1),v]].filter(k=>k[1]-k[0]>.01));
      for(const[u,v]of ys){const o={noClimb:true};ax==='x'?this.z.box((p+q)/2,u,at,q-p,v-u,t,0,o):this.z.box(at,u,(p+q)/2,t,v-u,q-p,0,o);stones(b,ax,at,p,q,u,v,t-.06);}}
    for(const h of holes){if(h.frame===false)continue;const w=h.a1-h.a0,H=h.y1-h.y0,m=(h.a0+h.a1)/2,put=(ww,hh,a,y,d)=>ax==='x'?b.box(ww,hh,d,PAL.kiDark,{x:a,y,z:at}):b.box(d,hh,ww,PAL.kiDark,{x:at,y,z:a});
      put(.16,H,h.a0+.08,h.y0+H/2,t+.3);put(.16,H,h.a1-.08,h.y0+H/2,t+.3);put(w+.5,.24,m,h.y1-.06,t+.36);}}
  /** 床。top=上面の高さ。kind 'ishi'|'ita' */
  floor(x0,x1,z0,z1,top,t=.5,kind='ishi',o={}){const b=this.r.b,w=x1-x0,d=z1-z0,box=this.z.box((x0+x1)/2,top-t,(z0+z1)/2,w,t,d,0,o);
    if(kind==='ishi'){const nx=Math.max(1,Math.round(w/1.7)),nz=Math.max(1,Math.round(d/1.7));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)b.box(w/nx-.04,t,d/nz-.04,pick(top<9.3?NURE:ISHI),{x:x0+w/nx*(i+.5),y:top-t/2,z:z0+d/nz*(j+.5),shade:.35});}
    else{const al=o.along||(w>d?'x':'z'),L=al==='x'?d:w,n=Math.max(1,Math.round(L/.55)),s=L/n;for(let i=0;i<n;i++)al==='x'?b.box(w,t*.6,s-.04,pick(ITA),{x:(x0+x1)/2,y:top-t*.3,z:z0+s*(i+.5)}):b.box(s-.04,t*.6,d,pick(ITA),{x:x0+s*(i+.5),y:top-t*.3,z:(z0+z1)/2});
      const m=Math.max(1,Math.round((al==='x'?w:d)/3));for(let i=0;i<=m;i++){const k=.12+(((al==='x'?w:d)-.24)*i/m);al==='x'?b.box(.2,t*.45,d,PAL.kiDark,{x:x0+k,y:top-t*.8,z:(z0+z1)/2}):b.box(w,t*.45,.2,PAL.kiDark,{x:(x0+x1)/2,y:top-t*.8,z:z0+k});}}
    return box;}
  /** 天井。板と太い梁 */
  ceil(x0,x1,z0,z1,y){const b=this.r.b,w=x1-x0,d=z1-z0;this.z.box((x0+x1)/2,y,(z0+z1)/2,w,.5,d,0,{noClimb:true});b.box(w,.2,d,0x3a3f4c,{x:(x0+x1)/2,y:y+.1,z:(z0+z1)/2});const n=Math.max(1,Math.round(d/3.2));for(let i=0;i<n;i++)b.box(w,.34,.3,PAL.kiDark,{x:(x0+x1)/2,y:y-.16,z:z0+d/n*(i+.5)});}
  /** 石段。dir:'x+','x-','z+','z-' の向きへ下りる */
  stairs(x,z,dir,n,top,width,rise=.4,run=.5,base=0){const b=this.r.b;for(let i=0;i<n;i++){const y=top-rise*(i+1),s=run*(i+.5),dx=dir==='x+'?s:dir==='x-'?-s:0,dz=dir==='z+'?s:dir==='z-'?-s:0,ax=dir[0]==='x',w=ax?run:width,d=ax?width:run,h=y-base;this.z.box(x+dx,base,z+dz,w,h,d);b.box(w-.02,h,d,pick(y<9.3?NURE:ISHI),{x:x+dx,y:base+h/2,z:z+dz,shade:.4});b.box(ax?.07:width,.05,ax?width:.07,0x7f8f98,{x:x+dx+(ax?(dir==='x+'?1:-1)*(run/2-.05):0),y:y+.01,z:z+dz+(ax?0:(dir==='z+'?1:-1)*(run/2-.05))});}}
  /** 据えつけの行灯 */
  lantern(x,y,z,I=9,o={}){const{b,g}=this.r;b.box(.34,.06,.34,PAL.sumi,{x,y:y+.03,z}).box(.38,.07,.38,PAL.sumi,{x,y:y+.55,z}).box(.05,.5,.05,PAL.sumi,{x:x-.14,y:y+.3,z:z-.14}).box(.05,.5,.05,PAL.sumi,{x:x+.14,y:y+.3,z:z+.14}).box(.05,.5,.05,PAL.sumi,{x:x-.14,y:y+.3,z:z+.14}).box(.05,.5,.05,PAL.sumi,{x:x+.14,y:y+.3,z:z-.14});g.box(.25,.44,.25,0xffc878,{x,y:y+.29,z,shade:.25});if(o.stand)b.box(.1,o.stand,.1,PAL.kiDark,{x,y:y-o.stand/2,z}).box(.5,.08,.5,PAL.kiDark,{x,y:y-o.stand+.04,z});
    this.z.lights.push({pos:V(x,y+.4,z),I,room:this.r.name});}
  /** 看板 */
  sign(x,y,z,ry,label,lines,r=2){this.r.p.box(.09,1.1,.09,PAL.kiDark,{x,y:y+.5,z,ry}).box(.95,.6,.07,PAL.wara,{x:x+Math.sin(ry)*.07,y:y+1.15,z:z+Math.cos(ry)*.07,ry}).box(.7,.04,.02,PAL.sumi,{x:x+Math.sin(ry)*.12,y:y+1.27,z:z+Math.cos(ry)*.12,ry}).box(.55,.04,.02,PAL.sumi,{x:x+Math.sin(ry)*.12,y:y+1.12,z:z+Math.cos(ry)*.12,ry});this.z.cyl(x,y,z,.12,1.4,{cam:false});
    const G=this.z.G;this.z.interact.push({pos:V(x,y,z),r,label,act:()=>G.scene_(()=>G.ui.say('',typeof lines==='function'?lines():lines))});}
  jar(x,y,z,s=1,c=0x6a4636){this.r.p.lathe([[.001,0],[.26*s,.02],[.4*s,.35*s],[.36*s,.62*s],[.2*s,.75*s],[.25*s,.84*s],[.001,.84*s]],c,{x,y,z}).cyl(.21*s,.21*s,.02,0x2a1a10,{x,y:y+.845*s,z});this.z.cyl(x,y,z,.34*s,.8*s,{cam:false});}
  barrel(b,x,y,z,r=.5,h=1,o={}){b.lathe([[.001,-h/2],[r*.82,-h/2],[r,0],[r*.82,h/2],[.001,h/2]],0x8a6540,{x,y,z,...o});if(!o.rz&&!o.rx)for(const k of[-.3,.3])b.cyl(r*.97,r*.97,.07,PAL.sumi,{x,y:y+k*h,z,seg:12});}
}
/** 小物の形 */
export const ITEM={
  shin(){const b=new Batch();b.cyl(.07,.07,1.1,0x77818c,{rz:1.57}).cyl(.12,.12,.1,PAL.sabi,{rz:1.57,x:.45}).cyl(.12,.12,.1,PAL.sabi,{rz:1.57,x:-.45});return b.mesh();},
  tsuna(){const b=new Batch();for(let i=0;i<4;i++)b.geo(new THREE.TorusGeometry(.3-.012*(i%2),.065,6,18),PAL.wara,{y:.07+i*.11,rx:Math.PI/2});return b.mesh();},
  toko(){const b=new Batch();b.lathe([[.001,0],[.13,.01],[.2,.14],[.17,.28],[.1,.33],[.13,.38],[.001,.38]],PAL.sabi).geo(new THREE.TorusGeometry(.17,.016,6,14,Math.PI),PAL.wara,{y:.33}).cone(.05,.13,0xffd27a,{y:.45});return b.mesh();},
  uo(){const b=new Batch();b.lathe([[.001,0],[.16,.01],[.24,.2],[.15,.38],[.18,.44],[.001,.44]],PAL.ai).box(.2,.12,.02,PAL.kinari,{y:.22,z:.225});return b.mesh();},
  taba(){const b=new Batch();for(let i=0;i<5;i++)b.cyl(.018,.018,1,PAL.ki,{x:(i-2)*.07,rz:(i-2)*.12,y:.4}).cyl(.1,.09,.13,PAL.wara,{x:(i-2)*.13,y:.93,z:(i%2)*.08});b.cyl(.1,.1,.08,PAL.sabi,{y:.32});return b.mesh();}};
/** 柄杓。hole=true なら底が抜けている。mouth は +z 向き */
export function ladle(hole){const g=new THREE.Group(),b=new Batch();b.geo(new THREE.CylinderGeometry(.3,.27,.32,14,1,true),0xc39a5e,{rx:Math.PI/2}).geo(new THREE.TorusGeometry(.3,.025,6,16),0x9a6f3c,{z:.16}).geo(new THREE.TorusGeometry(.275,.022,6,16),0x9a6f3c,{z:-.16}).cyl(.03,.03,1.1,0x9a6f3c,{y:-.72,rz:.0});g.add(new THREE.Mesh(b.geometry(),MAT2));
  const d=new Batch().geo(new THREE.CircleGeometry(.275,16),0x7a552e,{z:-.13});g.add(new THREE.Mesh(d.geometry(),hole?FAKEDISC:MAT2));g.disc=g.children[1];g.hole=hole;return g;}
/** 亡者の手。手のひらが上、指が +z */
export function deadHand(){const b=new Batch(),c=0xa9c9cc;b.sph(.42,c,{sx:1,sy:.42,sz:1.05}).sph(.34,c,{z:-.42,sy:.7});for(let i=0;i<4;i++){const x=(i-1.5)*.21,l=.42-.05*Math.abs(i-1.4);b.capsule(.085,l,c,{x:x*1.1,y:.05,z:.62,rx:1.35}).capsule(.07,l*.7,c,{x:x*1.25,y:.2,z:.98,rx:.85});}b.capsule(.09,.36,c,{x:.48,y:.08,z:.12,rx:1.2,ry:.9});return b.mesh({mat:DEAD});}
