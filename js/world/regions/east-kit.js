// 東の地域で使う大工道具。Site=向きつきの置き場(見た目と当たりを一緒に置く)
import * as THREE from 'three';
import {Batch,PAL} from '../../core/toon.js';
export const rng=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
const _a=new THREE.Color();
/** 色を少しだけ明るく(+)暗く(-) */
export const tint=(c,k)=>{_a.set(c);const f=1+k;return _a.setRGB(Math.min(1,_a.r*f),Math.min(1,_a.g*f),Math.min(1,_a.b*f)).getHex();};
export const C={ishi:0x8d8778,ishiD:0x6d6a62,ishiL:0xa9a291,ita:0x94744f,itaD:0x6b4f37,itaL:0xb39468,kare:0xa39a86,doro:0x5d4a36,moss:0x57614a,nawa:0xc2a468,tetsu:0x4a4f57,tsuba:0x2f5236,tsubaL:0x44703f,beni:0xc0392f,...PAL};
/** y はどれも「底の高さ」。c* は Batch の色、o は Batch の指定 */
export class Site{
  constructor(zone,x=0,y=0,z=0,ry=0,b=new Batch(),cols=[],tilt=null){Object.assign(this,{zone,x,y,z,ry,b,cols});this.c=Math.cos(ry);this.s=Math.sin(ry);
    this.m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt?.[0]||0,ry,tilt?.[1]||0,'YXZ')),new THREE.Vector3(1,1,1));}
  at(lx,lz){return[this.x+lx*this.c+lz*this.s,this.z-lx*this.s+lz*this.c];}
  sub(x,y,z,ry=0,tilt){const[a,b]=this.at(x,z);return new Site(this.zone,a,this.y+y,b,this.ry+ry,this.b,this.cols,tilt);}
  vec(x,y,z){const[a,b]=this.at(x,z);return new THREE.Vector3(a,this.y+y,b);}
  box(w,h,d,c,x,y,z,o={}){this.b.box(w,h,d,c,{x,y:y+h/2,z,parent:this.m,...o});return this;}
  cyl(rt,rb,h,c,x,y,z,o={}){this.b.cyl(rt,rb,h,c,{x,y:y+h/2,z,seg:7,parent:this.m,...o});return this;}
  sph(r,c,x,y,z,o={}){this.b.sph(r,c,{x,y,z,seg:8,hs:6,parent:this.m,...o});return this;}
  rock(r,c,x,y,z,o={}){this.b.rock(r,c,{x,y,z,parent:this.m,...o});return this;}
  geo(g,c,x,y,z,o={}){this.b.geo(g,c,{x,y,z,parent:this.m,...o});return this;}
  /** 2点をつなぐ丸太(sq:角材) */
  beam(p,q,r,c,o={}){const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],l=Math.hypot(dx,dy,dz),k={x:(p[0]+q[0])/2,y:(p[1]+q[1])/2,z:(p[2]+q[2])/2,ry:Math.atan2(dx,dz),rx:Math.acos(Math.max(-1,Math.min(1,dy/l))),parent:this.m,shade:.08};
    if(o.sq)this.b.box(r*2,l,(o.d||r)*2,c,k);else this.b.cyl(o.r2??r,r,l,c,{seg:o.seg||6,...k});return this;}
  col(w,h,d,x,y,z,ry=0,o={}){const[a,b]=this.at(x,z),q=this.zone.box(a,this.y+y,b,w,h,d,this.ry+ry,o);this.cols.push(q);return q;}
  pole(r,h,x,y,z,o={}){const[a,b]=this.at(x,z),q=this.zone.cyl(a,this.y+y,b,r,h,o);this.cols.push(q);return q;}
  /** 見た目と当たり */
  solid(w,h,d,c,x,y,z,o={}){this.box(w,h,d,c,x,y,z,o);this.col(w,h,d,x,y,z,o.ry||0,o.hit||{});return this;}
  mesh(o){const m=this.b.mesh(o);this.zone.group.add(m);return m;}
  /** 石積みの面。左下(x,y,z)から local x 方向へ len、上へ h。面は local +z 向き(ry で回す) */
  stones(len,h,x,y,z,ry=0,o={}){const r=rng(o.seed||(Math.abs(x*7+z*13+y)|0)+11),t=this.sub(x,y,z,ry),sh=o.sh||1.15,sw=o.sw||2.1,n=Math.max(1,Math.round(h/sh)),hh=h/n;
    for(let j=0;j<n;j++){let u=0;const yy=this.y+y+j*hh;while(u<len-.05){let w=sw*(.65+r()*.75);if(len-u-w<sw*.5)w=len-u;const k=r(),wet=yy+hh<2.3;let c=k<.3?C.ishiD:k<.8?C.ishi:C.ishiL;if(wet)c=k<.5?0x5a5d52:0x6b6a5e;if(yy+hh<-1&&k>.6)c=C.moss;t.box(w-.05,hh-.05,.4+r()*.22,tint(c,(r()-.5)*.16),u+w/2,j*hh,.0,{rz:(r()-.5)*.03,shade:.22});u+=w;}}return this;}
  /** 雁木(石段)。(x,y,z)の上端から local +z へ下る。潮位が読めるよう段の色を高さで変える */
  gangi(w,x,y,z,ry,down,o={}){const t=this.sub(x,y,z,ry),rise=o.rise||.36,tr=o.tread||.62,n=Math.ceil(down/rise);for(let i=1;i<=n;i++){const top=-i*rise,Y=t.y+top,z0=(i-.5)*tr,deep=o.deep??3;
      const c=Y>2.3?C.ishiL:Y>.2?C.ishi:Y>-1.8?0x6d705f:0x4f5b4c;t.box(w,deep,tr+.05,tint(c,(i%2?.05:-.05)),0,top-deep,z0,{shade:.3});t.col(w,deep,tr+.04,0,top-deep,z0);}
    return t;}
  /** 板の渡り。a,b=[x,z](local)、上面 y */
  plank(a,b,y,w,o={}){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz),t=this.sub(a[0],y,a[1],ry),r=rng((L*31+w*7+a[0]*3+900)|0||5),st=o.step||.42;
    for(let u=st/2;u<L;u+=st){if(o.gap&&r()<o.gap)continue;t.box(w+(r()-.5)*.25,.07,st-.05,tint(r()<.5?C.ita:C.itaL,(r()-.5)*.2),(r()-.5)*.08,-.07,u,{ry:(r()-.5)*.05,rz:(r()-.5)*.02,shade:.05});}
    for(const s of[-1,1]){t.beam([s*w*.36,-.15,0],[s*w*.36,-.15,L],.075,C.itaD);}
    const f=o.foot??1.4;for(let u=o.p0??.6;u<=L-.1;u+=o.every||3.2){for(const s of[-1,1])t.cyl(.08,.1,f+(o.up||0),C.itaD,s*w*.46,-f,u,{rz:s*.03});t.box(w+.3,.1,.12,C.itaD,0,-.28,u);}
    if(!o.nocol)t.col(w,o.thick||.25,L,0,-(o.thick||.25),L/2);
    if(o.rail)for(const s of[].concat(o.rail)){const n=Math.max(2,Math.round(L/2.4));for(let i=0;i<=n;i++)t.cyl(.045,.05,.95,C.itaD,s*w*.47,0,L*i/n);for(let i=0;i<n;i++){t.beam([s*w*.47,.88,L*i/n],[s*w*.47,.74,L*(i+.5)/n],.03,C.nawa,{seg:5});t.beam([s*w*.47,.74,L*(i+.5)/n],[s*w*.47,.88,L*(i+1)/n],.03,C.nawa,{seg:5});}}
    return t;}
  /** 切妻屋根。棟は local x。y=軒の高さ。kind: ita(板+石) kaya(茅) kawara(瓦) */
  roof(w,d,y,rise,kind,o={}){const r=rng(((w*97+d*31+this.x*3)|0)+1),ov=o.over??.6,run=d/2+ov,L=w+ov*1.4,an=Math.atan2(rise,run),sl=Math.hypot(rise,run),yr=y+rise;
    for(const s of[-1,1]){const at=(u,lift)=>[s*(run*u),yr-rise*u+lift];
      if(kind==='kaya'){for(let i=0;i<4;i++){const u=.14+i*.245,[z,yy]=at(u,.12);this.b.box(L-(3-i)*.12,.34,sl*.31,tint(i%2?0xa88a55:0xb59662,(r()-.5)*.1),{x:0,y:yy,z,rx:s*(an+.07),parent:this.m,shade:.3});}}
      else if(kind==='kawara'){const[z,yy]=at(.5,.06);this.b.box(L,.16,sl,C.kawara,{x:0,y:yy,z,rx:s*an,parent:this.m});const n=Math.round(L/.42);for(let i=0;i<=n;i++){this.b.cyl(.075,.075,sl+.05,tint(C.kawara,.12+(r()-.5)*.14),{x:-L/2+L*i/n,y:yy+.09,z,rx:s*an+Math.PI/2,seg:5,parent:this.m,shade:0});}}
      else{const n=4,cw=.62;for(let i=0;i<n;i++){const u=(i+.5)/n;for(let x=-L/2+cw/2;x<L/2;x+=cw){if(o.hole&&o.hole(x,s*u))continue;const[z,yy]=at(u,.06+(i%2?0:.035));this.b.box(cw-.03,.05,sl/n+.16,tint(r()<.25?C.kare:r()<.6?C.ita:C.itaD,(r()-.5)*.2),{x:x+(r()-.5)*.04,y:yy,z,rx:s*(an+.03),ry:(r()-.5)*.03,parent:this.m,shade:.1});}
          if(i>0)for(let x=-L/2+.7;x<L/2-.3;x+=1.35+r()*.5){if(o.hole&&o.hole(x,s*u))continue;const[z,yy]=at(u,.2);this.rock(.17+r()*.08,C.ishi,x,yy,z,{detail:0,seed:x+i,sy:.7});}}
        for(const u of[.36,.7]){const[z,yy]=at(u,.12);this.beam([-L/2,yy,z],[L/2,yy,z],.04,C.itaL);}}
      // 登れる段
      if(o.hit!==false)for(let i=0;i<4;i++){const u=(i+.5)/4;this.col(L,.3,run/4,0,yr-rise*(i/4)-.28,s*run*u);}}
    if(kind==='kawara')this.box(L+.1,.3,.36,tint(C.kawara,-.2),0,yr,0);else{this.beam([-L/2-.1,yr+.16,0],[L/2+.1,yr+.16,0],kind==='kaya'?.22:.1,kind==='kaya'?0x7f6540:C.itaD);if(kind==='kaya')for(let x=-L/2+.4;x<L/2;x+=.8)for(const s of[-1,1])this.beam([x,yr+.38,0],[x+.1,yr-.2,s*.62],.05,C.itaD);}
    // 妻の三角
    const g=new THREE.BufferGeometry(),hw=d/2,k=rise*hw/run,t=.06;const P=[];for(const s of[1,-1]){const f=s>0?[[0,k,0],[0,0,hw],[0,0,-hw]]:[[0,k,0],[0,0,-hw],[0,0,hw]];for(const v of f)P.push(v[0]+s*t,v[1],v[2]);}
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();const F=g;for(const s of[-1,1]){this.geo(F,o.gable||C.ita,s*(w/2-.02),yr-k-.0,0);}
    return this;}
}
/** 地の文を読む */
export const note=(G,lines,after)=>()=>G.scene_(async()=>{await G.ui.say(null,lines);after?.();});
/** はしご。a=下 b=上 [x,y,z,ry] */
export function ladder(zone,G,a,b,up='はしごを登る',down='はしごを降りる',o={}){let on=false;const go=q=>async()=>{if(on)return;on=true;const P=G.player;P.lock=true;G.audio.sfx('climb');await G.fade(.2,()=>{P.place(q[0],q[1],q[2],q[3]);G.audio.sfx('climb');});P.lock=false;on=false;};
  const mk=(p,l,q)=>zone.interact.push({pos:new THREE.Vector3(p[0],p[1],p[2]),r:1.5,label:l,enabled:o.enabled,act:go(q)});mk(a,up,b);mk(b,down,a);}
/** 縄ばしごの見た目。local の2点 */
export function rope(site,a,b,w=.5){const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.36),d=Math.abs(b[0]-a[0])>Math.abs(b[2]-a[2])||site._rx?[0,0,1]:[1,0,0];const off=(p,s)=>[p[0]+d[0]*s,p[1],p[2]+d[2]*s];for(const s of[-w/2,w/2])site.beam(off(a,s),off(b,s),.028,C.nawa,{seg:5});for(let i=1;i<n;i++){const t=i/n,p=[0,1,2].map(k=>a[k]+(b[k]-a[k])*t);site.beam(off(p,-w/2-.05),off(p,w/2+.05),.03,C.itaL,{seg:5});}}
/** 俵(土嚢) */
export function bags(site,a,b,rows=2,seed=3){const r=rng(seed),L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(b[0]-a[0],b[1]-a[1]),t=site.sub(a[0],0,a[1],ry);for(let j=0;j<rows;j++)for(let u=.4+(j%2)*.4;u<L-j*.3;u+=.82)t.b.capsule(.2,.45,tint(r()<.5?0xb79a63:0xa48a5a,(r()-.5)*.2),{x:(r()-.5)*.08+j*.02,y:.18+j*.33,z:u,rx:Math.PI/2,sx:1.25,sz:.95,seg:7,cs:2,parent:t.m,shade:.3});t.col(.55,.33*rows+.05,L,0,0,L/2);}
/** 行灯・灯り(光る形) 別の Batch に入れる */
export function lamp(site,glow,x,y,z,s=1){site.box(.3*s,.05,.3*s,C.kiDark,x,y,z).box(.3*s,.06,.3*s,C.kiDark,x,y+.36*s,z);for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])site.box(.03,.36*s,.03,C.kiDark,x+i*.13*s,y,z+j*.13*s);const[X,Z]=site.at(x,z);glow.box(.235*s,.32*s,.235*s,0xffce7a,{x:X,y:site.y+y+.205*s,z:Z,ry:site.ry,shade:0});}
export {THREE,Batch};
