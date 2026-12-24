// 三夜の炉: 部屋と仕掛けの部品
import * as THREE from 'three';
import {Batch,PAL,toonMat,gradientMap,OUT} from '../core/toon.js';import {POSES} from '../actors/figure.js';
export const C={clay:0x8e4e3d,clayD:0x6f3d31,beam:0x2b2020,floor:0x5f4c44,plank:0x7d6248,edge:0xb9925c,iron:0x474a54,ironD:0x2f3038,ash:0x958a80,sand:0x2b2b34,salt:0xf3eee0,sabi:PAL.sabi,rope:PAL.wara,stone:0x7b7069};
const FL=new THREE.Color(0xffb14a),OFF=new THREE.Color(0x43342f),_o=new THREE.Object3D(),_c=new THREE.Color();
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mv=(a,b,d)=>a<b?Math.min(b,a+d):Math.max(b,a-d);
export {cl,mv};
const lampG=new THREE.BoxGeometry(1,1.25,1),fireG=new THREE.ConeGeometry(.5,1,6).translate(0,.5,0),discG=new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2);
/** 部屋。b=[x0,x1,y0,y1,z0,z1] 内のり。shell で床・壁・天井、finish で形をまとめる */
export class Room{
  constructor(Z,id,name,b){Object.assign(this,{Z,id,name,x0:b[0],x1:b[1],y0:b[2],y1:b[3],z0:b[4],z1:b[5]});this.g=new THREE.Group();Z.group.add(this.g);this.sh=new Batch();this.b=new Batch();this.lamps=[];this.fires=[];this.ups=[];this.syncs=[];this.foes=[];this.lights=[];Z.rooms.push(this);}
  has(p,m=0){return p.x>this.x0+m&&p.x<this.x1-m&&p.z>this.z0+m&&p.z<this.z1-m&&p.y>this.y0-.6&&p.y<this.y1;}
  /** holes:[{s:'n|s|e|w',a:中心,w,y,h}] 同じ壁の穴は横に重ねない。th:壁の厚み */
  shell(o={}){const th={n:1,s:1,e:1,w:1,...o.th},Z=this.Z,B=this.sh,{x0,x1,y0,y1,z0,z1}=this,fc=o.floor??C.floor,wc=o.wall??C.clay;
    Z.box((x0+x1)/2,y0-1,(z0+z1)/2,x1-x0+th.e+th.w,1,z1-z0+th.n+th.s);B.box(x1-x0+th.e+th.w,1,z1-z0+th.n+th.s,fc,{x:(x0+x1)/2,y:y0-.5,z:(z0+z1)/2,shade:0});
    if(!o.noCeil){Z.box((x0+x1)/2,y1,(z0+z1)/2,x1-x0+2,1,z1-z0+2);B.box(x1-x0+2,.6,z1-z0+2,o.ceil??0x3a2723,{x:(x0+x1)/2,y:y1+.3,z:(z0+z1)/2,shade:0});
      const wide=x1-x0<z1-z0,n=Math.max(1,Math.round((wide?z1-z0:x1-x0)/5));for(let i=0;i<=n;i++){const k=i/n;wide?B.box(x1-x0,.45,.4,C.beam,{x:(x0+x1)/2,y:y1-.22,z:z0+(z1-z0)*k}):B.box(.4,.45,z1-z0,C.beam,{x:x0+(x1-x0)*k,y:y1-.22,z:(z0+z1)/2});}}
    for(const s of['n','s','e','w']){if(o.skip?.includes(s))continue;const ns=s==='n'||s==='s',t=th[s],inn=s==='n'?z0:s==='s'?z1:s==='e'?x1:x0,sg=s==='n'||s==='w'?-1:1,a0=ns?x0-th.w:z0,a1=ns?x1+th.e:z1,mid=inn+sg*t/2;
      const H=(o.holes||[]).filter(q=>q.s===s).sort((p,q)=>p.a-q.a),seg=(p,q,b0,b1,col)=>{if(q-p<.01||b1-b0<.01)return;const w=ns?q-p:t,d=ns?t:q-p,x=ns?(p+q)/2:mid,z=ns?mid:(p+q)/2;Z.box(x,b0,z,w,b1-b0,d,0,{noClimb:true});B.box(w,b1-b0,d,col||wc,{x,y:(b0+b1)/2,z,shade:.42*Math.min(1,(b1-b0)/6)});};
      const flat=(p,q,y,hh,dd,col)=>{const L=q-p,x=ns?(p+q)/2:inn-sg*dd/2,z=ns?inn-sg*dd/2:(p+q)/2;B.box(ns?L:dd,hh,ns?dd:L,col,{x,y,z,shade:0});};
      const across=(y,hh,dd,col)=>{let p=ns?x0:z0;const e=ns?x1:z1;for(const q of H){if(y+hh/2>q.y&&y-hh/2<q.y+q.h){flat(p,q.a-q.w/2,y,hh,dd,col);p=q.a+q.w/2;}}flat(p,e,y,hh,dd,col);};
      let p=a0;for(const q of H){seg(p,q.a-q.w/2,y0,y1);seg(q.a-q.w/2,q.a+q.w/2,y0,q.y);seg(q.a-q.w/2,q.a+q.w/2,q.y+q.h,y1);p=q.a+q.w/2;
        for(const k of[-1,1])flat(q.a+k*(q.w/2+.14)-.16,q.a+k*(q.w/2+.14)+.16,q.y+q.h/2+.1,q.h+.2,.3,C.beam);flat(q.a-q.w/2-.5,q.a+q.w/2+.5,q.y+q.h+.18,.36,.38,C.beam);
        const fx=ns?q.a:inn+sg*t/2,fz=ns?inn+sg*t/2:q.a;B.box(ns?q.w:t+.5,.04,ns?t+.5:q.w,C.edge,{x:fx,y:q.y+.02,z:fz,shade:0});}
      seg(p,a1,y0,y1);
      const L=(ns?x1-x0:z1-z0),n=Math.max(1,Math.round(L/3.6));for(let i=0;i<=n;i++){const a=(ns?x0:z0)+L*i/n;if(H.some(q=>Math.abs(q.a-a)<q.w/2+.5))continue;flat(a-.14,a+.14,(y0+y1)/2,y1-y0,.16,C.beam);}
      across(y0+.35,.7,.1,o.skirt??0x4b3a36);for(let y=y0+4;y<y1-1;y+=5)across(y,.26,.2,C.beam);}
    return this;}
  /** 見た目つきの箱(両端の座標で指定) */
  solid(x0,x1,y0,y1,z0,z1,col=C.plank,o={}){const x=(x0+x1)/2,z=(z0+z1)/2;this.b.box(x1-x0,y1-y0,z1-z0,col,{x,y:(y0+y1)/2,z,shade:o.shade??.35});if(o.lip!==false&&y1-y0>=.3){const c=o.lipCol??C.edge;this.b.box(x1-x0+.04,.1,z1-z0+.04,c,{x,y:y1-.045,z,shade:0});this.b.box(x1-x0-.3,.02,z1-z0-.3,o.top??C.plank,{x,y:y1+.012,z,shade:0});}
    return this.Z.box(x,y0,z,x1-x0,y1-y0,z1-z0,0,{noClimb:o.climb?false:true,cam:o.cam??true});}
  post(x,y,z,h,r=.16,c=C.beam){this.b.box(r*2,h,r*2,c,{x,y:y+h/2,z,shade:0});this.Z.box(x,y,z,r*2,h,r*2,0,{noClimb:true,cam:false});}
  /** dir:下る向き [dx,dz]。最上段の手前の端の中心(x,z)と高さ */
  stairs(x,y,z,dir,n,rise,run,w,col=C.plank){for(let i=0;i<n;i++){const t=y-rise*(i+1),cx=x+dir[0]*run*(i+.5),cz=z+dir[1]*run*(i+.5),b=y-rise*n,dx=dir[0]?run:w,dz=dir[1]?run:w;this.solid(cx-dx/2,cx+dx/2,b,t,cz-dz/2,cz+dz/2,col,{lip:false,climb:true});this.b.box(dir[0]?.1:w,.08,dir[1]?.1:w,C.edge,{x:cx+dir[0]*(run/2-.05),y:t-.03,z:cz+dir[1]*(run/2-.05),shade:0});}}
  /** 行灯。on:()=>真偽 か真偽。big は火を移す相手 */
  lamp(x,y,z,o={}){const l={x,y,z,s:.26,on:true,k:0,post:true,...o};if(l.post){const h=l.big?1.15:.7;this.b.cyl(.05,.09,h,C.beam,{x,y:y+h/2,z,seg:6}).box(l.s*1.35,.05,l.s*1.35,C.beam,{x,y:y+h,z}).box(l.s*1.45,.06,l.s*1.45,C.beam,{x,y:y+h+l.s*1.3,z});l.y=y+h+l.s*.65;l.fy=y;if(l.big)this.Z.box(x,y,z,.3,1.2,.3,0,{noClimb:true,cam:false});}this.lamps.push(l);return l;}
  /** 戸口の両脇の灯。side: その壁に沿う軸 'x'|'z'、n:部屋側への向き */
  doorLamps(x,y,z,axis,w,n,on){for(const k of[-1,1])this.lamp(axis==='x'?x+k*(w/2+.75):x+n*.5,y,axis==='x'?z+n*.5:z+k*(w/2+.75),{on});}
  fire(x,y,z,s=1,o={}){const f={x,y,z,s,on:true,k:0,ph:Math.random()*9,...o};this.fires.push(f);return f;}
  dyn(batch,x=0,y=0,z=0,o={}){const m=batch.mesh(o);m.position.set(x,y,z);(o.to||this.g).add(m);return m;}
  finish(){this.g.add(this.sh.mesh({cast:false}));if(this.b.pos.length)this.g.add(this.b.mesh({}));this.sh=this.b=null;
    const im=(g,n,m)=>{const q=new THREE.InstancedMesh(g,m,Math.max(1,n));q.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,n)*3).fill(1),3);q.frustumCulled=false;q.count=n;if(n)this.g.add(q);return q;};
    const L=this.lamps.length;this.li=im(lampG,L,new THREE.MeshBasicMaterial());this.ld=im(discG,L,new THREE.MeshBasicMaterial({transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending}));this.fi=im(fireG,this.fires.length*3,new THREE.MeshBasicMaterial({side:THREE.BackSide})) /* 裏面だけ描くと内の炎が手前に見える */;return this;}
  tick(dt,t){this.lamps.forEach((l,i)=>{const on=typeof l.on==='function'?l.on():l.on;l.k=mv(l.k,on?1:0,dt*2.5);const f=.93+.07*Math.sin(t*9+i*2.1);_c.copy(OFF).lerp(l.col?_c.clone().set(l.col):FL,l.k*f);this.li.instanceColor.setXYZ(i,_c.r,_c.g,_c.b);_o.position.set(l.x,l.y,l.z);_o.rotation.set(0,0,0);_o.scale.setScalar(l.s);_o.updateMatrix();this.li.setMatrixAt(i,_o.matrix);
      _o.position.set(l.x,(l.fy??l.y-.5)+.045,l.z);_o.scale.setScalar(l.post?Math.max(.001,l.k*(l.big?2.2:1.5)*f):.001);_o.updateMatrix();this.ld.setMatrixAt(i,_o.matrix);this.ld.instanceColor.setXYZ(i,.75,.36,.1);});
    if(this.lamps.length)for(const q of[this.li,this.ld]){q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true;}
    this.fires.forEach((f,i)=>{const on=typeof f.on==='function'?f.on():f.on;f.k=mv(f.k,on?1:0,dt*1.6);for(let j=0;j<3;j++){const w=t*(7+j*2)+f.ph+j*2,h=f.k*f.s*(1.5-j*.42)*(1+.16*Math.sin(w)),r=f.k*f.s*(.9-j*.24);_o.position.set(f.x+Math.sin(w*.7)*.05*f.s,f.y,f.z+Math.cos(w*.6)*.05*f.s);_o.rotation.set(Math.sin(w*.5)*.1,t*.6+j,Math.cos(w*.4)*.1);_o.scale.set(Math.max(.001,r),Math.max(.001,h),Math.max(.001,r));_o.updateMatrix();const q=i*3+j;this.fi.setMatrixAt(q,_o.matrix);_c.set(f.col?.[j]??[0xd8481e,0xf5862a,0xffd873][j]);this.fi.instanceColor.setXYZ(q,_c.r,_c.g,_c.b);}});
    if(this.fires.length){this.fi.instanceMatrix.needsUpdate=true;this.fi.instanceColor.needsUpdate=true;}}
}
/** 上へ引き上がる戸 */
export class Gate{
  constructor(R,x,y,z,w,h,axis,open,o={}){this.R=R;this.open=open;this.k=0;this.y=y;this.h=h;const st=o.style||'wood',B=new Batch(),X=axis==='x',bx=(a,hh,d,c,q={})=>B.box(X?a:d,hh,X?d:a,c,{...q,x:X?q.a||0:q.d||0,z:X?q.d||0:q.a||0});
    if(st==='wood'){for(let i=0;i<5;i++)bx(w/5-.04,h,.26,i%2?C.plank:0x74523a,{a:(i-2)*w/5,y:h/2,shade:.3});for(const v of[.18,.8])bx(w,.18,.34,C.ironD,{y:h*v});}
    if(st==='iron'){for(let i=0;i<6;i++)bx(.13,h,.13,C.iron,{a:(i-2.5)*w/6,y:h/2});for(const v of[.1,.5,.92])bx(w,.14,.2,C.ironD,{y:h*v});}
    if(st==='stone'){bx(w,h,.6,C.stone,{y:h/2,shade:.3});const g=new THREE.TorusGeometry(w*.27,.07,6,20);for(const s of[-1,1])B.geo(g,C.salt,{x:X?0:s*.31,z:X?s*.31:0,y:h*.52,ry:X?0:Math.PI/2});}
    if(st==='yani'){bx(w,h,.4,0x6a3f22,{y:h/2});for(let i=0;i<9;i++)B.sph(.28+.13*(i%3),i%2?0xb06a22:0xc98430,{x:X?((i*.37)%1-.5)*w*.8:0,z:X?0:((i*.37)%1-.5)*w*.8,y:.3+(i/9)*h*.85,sx:X?1:.75,sz:X?.75:1,seg:7,hs:5});}
    if(st==='clay'){bx(w,h,.6,C.clayD,{y:h/2,shade:.4});for(let i=0;i<3;i++)bx(.24,.7,.68,C.salt,{a:(i-1)*.55,y:h*.55,shade:0});}
    this.m=R.dyn(B,x,y,z);this.box=R.Z.box(x,y,z,X?w:.6,h,X?.6:w,0,{noClimb:true});this.st=st;R.ups.push(dt=>this.up(dt));R.syncs.push(()=>{this.k=this.open()?1:0;this.was=this.open();this.put();});}
  put(){if(this.st==='yani'){this.m.scale.y=Math.max(.001,1-this.k);this.m.visible=this.k<1;this.box.solid=this.k<.7;return;}this.m.position.y=this.y+this.k*this.h*.97;this.box.y=this.y+this.k*this.h;}
  up(dt){const o=!!this.open();if(o!==this.was){this.was=o;if(this.R.g.visible)this.R.Z.G.audio.sfx(o?({wood:'door',iron:'gate',stone:'rumble',yani:'fire',clay:'rumble'}[this.st]||'open'):'thud');}const k=mv(this.k,o?1:0,dt*(o?.7:2.6));if(k!==this.k){this.k=k;this.put();}}
}
/** 踏み鞴: 二枚の板を交互に踏むと圧がたまる */
export class Fumi{
  constructor(R,x,y,z,o={}){Object.assign(this,{R,y,p:0,idle:9,need:4,hold:1.3,fall:.13,s:0,last:0,n:0,w:1.55,d:2},o);this.b=[];const ax=this.axis||'x',w=this.w,d=this.d;
    R.b.box((ax==='x'?w*2:d)+.5,.16,(ax==='x'?d:w*2)+.5,C.ironD,{x,y:y+.08,z});
    for(const k of[-1,1]){const cx=ax==='x'?x+k*(w/2+.03):x,cz=ax==='x'?z:z+k*(w/2+.03),W=ax==='x'?w:d,D=ax==='x'?d:w,B=new Batch().box(W,.14,D,C.edge,{shade:0});for(let i=0;i<3;i++)B.box(W-.1,.015,.12,C.sabi,{y:.075,z:(i-1)*D*.28,shade:0});for(let i=0;i<4;i++)B.box(W-.16-(i%2)*.12,.09,D-.16-(i%2)*.12,i%2?0x3c2a26:0x6e4436,{y:-.08-i*.05});
      this.b.push({k,m:R.dyn(B,cx,y+.24,cz),box:R.Z.box(cx,y,cz,W,.31,D,0,{cam:false}),cx,cz,W,D});}
    this.lamps=[];if(o.gauge)for(let i=0;i<4;i++)this.lamps.push(R.lamp(o.gauge[0],o.gauge[1]+i*.34,o.gauge[2],{post:false,s:.2,on:()=>this.p>(i+.55)/4}));R.ups.push(dt=>this.up(dt));}
  on(b){const p=this.R.Z.G.player.pos;return Math.abs(p.x-b.cx)<b.W/2&&Math.abs(p.z-b.cz)<b.D/2&&Math.abs(p.y-(b.box.y+b.box.h))<.35&&this.R.Z.G.player.grounded;}
  up(dt){const G=this.R.Z.G;let w=0;for(const b of this.b)if(this.on(b))w=b.k;const tgt=w||0;const o=this.s;if(w)this.s=mv(this.s,tgt,dt*10);this.idle+=dt;
    if(w&&this.s===w&&this.last!==w){const quick=this.idle<1.6||!this.last;this.last=w;this.idle=0;this.p=Math.min(1,this.p+1/this.need*(quick?1:.7));this.n++;G.audio.sfx(this.w>2?'wind':'creak');G.audio.sfx('thud');G.fx.dust(this.b[w>0?1:0].cx,this.y+.3,this.b[w>0?1:0].cz,4);this.onPump?.(this.p);if(this.p>=.999&&this.burst){this.p=0;this.burst();}}
    if(this.idle>this.hold)this.p=Math.max(0,this.p-dt*this.fall);
    for(const b of this.b){const h=.24-b.k*this.s*.13;b.box.h=h+.07;b.m.position.y=this.y+h;}}
}
/** 上下する台。f()→床の高さ */
export class Lift{
  constructor(R,x,z,w,d,f,o={}){this.f=f;this.R=R;this.sp=o.speed||2.4;this.y=f();const B=new Batch().box(w,.2,d,o.col??C.edge,{y:-.1,shade:.2}).box(w+.06,.08,.14,C.sabi,{y:-.05,z:d/2-.05}).box(w+.06,.08,.14,C.sabi,{y:-.05,z:-d/2+.05});this.base=o.base;if(o.base!==undefined){const J=new Batch();for(let i=0;i<8;i++)J.box(w*.86-(i%2)*.25,.125,d*.86-(i%2)*.25,i%2?0x3c2a26:0x7d4b3a,{y:.0625+i*.125,shade:0});this.j=R.dyn(J,x,o.base,z,{outline:false});}if(o.basket){for(const a of[-1,1])for(const c of[-1,1])B.box(.1,2.4,.1,C.beam,{x:a*(w/2-.05),y:1.2,z:c*(d/2-.05)});B.box(w,.14,d,C.beam,{y:2.4});B.cyl(.03,.03,14,C.rope,{y:9.4,seg:5});}
    this.m=R.dyn(B,x,this.y,z);this.b=R.Z.box(x,this.y-.3,z,w,.3,d,0,{moving:true,cam:false,noClimb:!!o.noClimb});R.ups.push(dt=>{this.y=mv(this.y,this.f(),dt*this.sp);this.put();});R.syncs.push(()=>{this.y=this.f();this.put();});}
  put(){this.m.position.y=this.y;if(this.j){this.b.y=this.base;this.b.h=this.y-this.base;this.j.scale.y=Math.max(.01,this.b.h-.15);}else this.b.y=this.y-.3;}
}
/** 風車。風が当たると hold 秒まわる */
export class Kaza{
  constructor(R,x,y,z,o={}){this.R=R;this.o=o;this.T=0;this.v=0;this.hold=o.hold||6;const h=o.h||1.7;R.b.cyl(.07,.13,h,C.beam,{x,y:y+h/2,z,seg:6}).box(.7,.14,.7,C.ironD,{x,y:y+.07,z});R.Z.box(x,y,z,.35,h,.35,0,{noClimb:true,cam:false});const B=new Batch().cyl(.12,.12,.24,C.sabi,{rx:Math.PI/2});for(let i=0;i<6;i++){const a=i*Math.PI/3;B.box(.34,.62,.03,i%2?C.salt:0x3f6188,{x:Math.sin(a)*.5,y:Math.cos(a)*.5,rz:-a,ry:.35,shade:0});}
    this.m=R.dyn(B,x,y+h,z);this.m.rotation.y=o.ry||0;this.e=R.Z.spawnEntity({pos:new THREE.Vector3(x,y,z),radius:.5,height:h+.6,lockable:false,solid:false,windy:true,onHit:q=>{if(q.kind!=='wind')return false;this.T=this.hold;this.v=18;R.Z.G.audio.sfx('crank');o.fn?.();return true;}});
    R.ups.push(dt=>{this.T=o.keep?.()?this.hold:Math.max(0,this.T-dt);this.age=this.T>0?(this.age||0)+dt:0;this.v+=((this.T>0?9:0)-this.v)*Math.min(1,dt*1.6);this.m.rotation.z+=this.v*dt;});}
  get on(){return this.T>0&&this.age>(this.o.delay||0);}
}
/** 鉤をかける輪 */
export function ring(R,x,y,z,fn,o={}){const B=new Batch().geo(new THREE.TorusGeometry(.26,.055,6,16),C.salt,{y:0,shade:0}).box(.12,.5,.12,C.iron,{y:.45});const m=R.dyn(B,x,y,z,{});m.rotation.y=o.ry||0;const e=R.Z.spawnEntity({pos:new THREE.Vector3(x,y-.8,z),radius:.35,height:1.5,lockable:true,solid:false,obj:null,hookOnly:true,m,onHit(q){if(q.kind!=='hook'||o.enabled?.()===false)return false;R.Z.G.audio.sfx('clang');fn(e);return true;},update(){e.lockable=o.enabled?.()!==false;m.visible=o.keep||e.lockable;}});return e;}
export function sign(R,x,y,z,lines,ry=0){R.b.cyl(.06,.06,1,C.beam,{x,y:y+.5,z,seg:6}).box(.9,.55,.08,C.edge,{x,y:y+1.1,z,ry}).box(.6,.05,.1,C.beam,{x,y:y+1.2,z,ry}).box(.6,.05,.1,C.beam,{x,y:y+1.04,z,ry});const G=R.Z.G;R.Z.interact.push({pos:new THREE.Vector3(x,y,z),r:1.7,label:'札を読む',act:()=>G.scene_(()=>G.ui.say('',lines))});}
/** 夜の札(白い刻み)。n本 */
export function notch(R,x,y,z,n,axis='x'){for(let i=0;i<n;i++)R.b.box(axis==='x'?.12:.06,.5,axis==='x'?.06:.12,C.salt,{x:x+(axis==='x'?(i-(n-1)/2)*.26:0),y,z:z+(axis==='x'?0:(i-(n-1)/2)*.26),shade:0});}
/** 塩つぼ: 割ると塩粒が1つ戻る */
export function jar(R,x,y,z){const m=R.dyn(new Batch().lathe([[.001,0],[.2,.02],[.3,.25],[.24,.48],[.14,.55],[.18,.62]],0x6f4a3a,{seg:10}).cyl(.15,.15,.05,C.salt,{y:.6}),x,y,z);const G=R.Z.G,e=R.Z.spawnEntity({pos:new THREE.Vector3(x,y,z),radius:.3,height:.7,lockable:false,solid:true,onHit(q){if(q.kind==='wind')return false;e.dead=true;m.visible=false;G.audio.sfx('crack');G.audio.sfx('heal');G.fx.burst(x,y+.4,z,C.salt,12,3);G.player.heal(1);return true;}});R.syncs.push(()=>{e.dead=false;m.visible=true;});R.Z.jars.push(()=>{e.dead=false;m.visible=true;});return e;}
/** 風で動くいかだ。レール axis 上の a0..a1 */
export class Raft{
  constructor(R,x,y,z,w,d,a0,a1,o={}){Object.assign(this,{R,axis:'z',a0,a1,p:a0,v:0,y,ky:1,o});const B=new Batch().box(w,.16,d,0xc9b07a,{y:-.08,shade:0});for(let i=0;i<4;i++)B.box(w,.05,.08,C.beam,{y:.0,z:(i-1.5)*d/4});for(const s of[-1,1])B.cyl(.045,.045,2.1,C.beam,{x:s*(w/2-.1),y:1,z:0,seg:6});B.box(w-.2,1.1,.05,C.salt,{y:1.55,z:0,shade:.1}).box(.5,.5,.07,C.sabi,{y:1.55,z:0,rz:.78,shade:0});
    this.m=R.dyn(B,x,y,a0);this.b=R.Z.box(x,y-.3,a0,w,.3,d,0,{moving:true,cam:false,vx:0,vz:0,noClimb:false});this.x=x;
    this.e=R.Z.spawnEntity({pos:new THREE.Vector3(x,y,a0),radius:1.1,height:2,lockable:false,solid:false,windy:true,onHit:q=>{if(q.kind!=='wind'||!this.live())return false;this.v+=Math.cos(q.dir)*3.4;R.Z.G.audio.sfx('creak');return true;}});R.ups.push(dt=>this.up(dt));R.syncs.push(()=>{this.p=this.a0;this.v=0;this.k=this.live()?1:0;this.place();});}
  live(){return this.o.live?this.o.live():true;}
  up(dt){this.k=mv(this.k??1,this.live()?1:0,dt*.4);const P=this.R.Z.G.player,ride=Math.abs(P.pos.x-this.b.x)<this.b.w/2+.2&&Math.abs(P.pos.z-this.p)<this.b.d/2+.2&&Math.abs(P.pos.y-this.b.y-.3)<.4;this.v*=Math.exp(-dt*1.15);if(!ride){const g=Math.abs(P.pos.z-this.a0)<Math.abs(P.pos.z-this.a1)?this.a0:this.a1;if(Math.abs(this.v)<.7&&Math.abs(g-this.p)>.05)this.v+=Math.sign(g-this.p)*dt*1.3;}
    const lo=Math.min(this.a0,this.a1),hi=Math.max(this.a0,this.a1),n=cl(this.p+this.v*dt,lo,hi);this.b.vz=(n-this.p)/dt;if(n===lo||n===hi)this.v*=.5;this.p=n;this.place();}
  place(){const y=this.y-(1-this.k)*(this.o.sag||2.5)+Math.sin(this.R.Z.G.time*1.6)*.03;this.m.position.set(this.x,y,this.p);this.m.rotation.z=(1-this.k)*.3;this.b.z=this.p;this.b.y=y-.3;this.b.solid=this.k>.9;this.R.Z.rehash(this.b);this.e.pos.set(this.x,y,this.p);}
}
/** 火の粉: 点から向きへ飛び、行灯に当たると火が移る */
export class Sparks{
  constructor(Z){this.Z=Z;this.l=[];}
  shoot(x,y,z,a,range,targets){this.l.push({x,y,z,a,left:range,targets});this.Z.G.audio.sfx('fire');}
  up(dt){const Z=this.Z,G=Z.G;for(const s of[...this.l]){const d=dt*8,a=new THREE.Vector3(s.x,s.y,s.z);s.x+=Math.sin(s.a)*d;s.z+=Math.cos(s.a)*d;s.left-=d;const b=new THREE.Vector3(s.x,s.y,s.z);for(let i=0;i<3;i++)G.fx.spawn(s.x+(Math.random()-.5)*.5,s.y+(Math.random()-.5)*.5,s.z+(Math.random()-.5)*.5,Math.sin(s.a)*2,.6,Math.cos(s.a)*2,.07,.5,i?0xffa63a:0xffe08a,.5);
      const h=s.targets.find(t=>Math.hypot(t.x-s.x,t.z-s.z)<.75);if(h&&!h.src){this.l.splice(this.l.indexOf(s),1);if(!h.lit()){h.light();G.audio.sfx('lamp');}G.fx.burst(h.x,s.y,h.z,0xffc24a,14,3);G.fx.ring(h.x,s.y,h.z,0xffc24a,2);continue;}
      if(s.left<=0||Z.ray(a,b,.02)<1){this.l.splice(this.l.indexOf(s),1);G.fx.burst(s.x,s.y,s.z,0x8a5a3a,6,2);}}}
}
// ---- 道具「鞴袋」。どの場所でも使える
POSES.fuigo??=({set,k})=>{const e=Math.min(1,k*3);set('armL',-1.45,-.25,.1);set('armR',-1.45,.25,-.1);set('foreL',-.9+e*.7,0,-.3);set('foreR',-.9+e*.7,0,.3);set('chest',-.12+e*.3);set('legL',-.4);set('shinL',.4);set('legR',.35);return{rate:26,hy:-.07};};
let bag=null;const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function installFuigo(G){if(G.toolUse.fuigo)return;
  G.toolUse.fuigo=P=>{if(!bag){bag=new Batch().sph(.17,0x7d4b3a,{sy:1.1,sz:1.25,seg:10}).sph(.12,0x5b3429,{z:-.16,seg:8}).cone(.07,.26,PAL.wara,{z:.3,rx:Math.PI/2,seg:8}).cyl(.18,.18,.03,PAL.shio,{rx:Math.PI/2,seg:12}).mesh({});bag.position.set(0,.02,.52);P.fig.b.chest.add(bag);}
    // 見すえていなければ、近くの風を受ける物へ向く
    if(!P.focus){let b=null,bs=9;for(const e of G.zone.entities){if(!e.onHit||e.dead||e.hookOnly||!(e.windy||e.lockable))continue;const dx=e.pos.x-P.pos.x,dz=e.pos.z-P.pos.z,d=Math.hypot(dx,dz);if(d<1.5||d>7.5||Math.abs(e.pos.y-P.pos.y)>3)continue;const a=Math.abs(wrap(Math.atan2(dx,dz)-P.ry));if(a<.75&&d*.4+a*4<bs){bs=d*.4+a*4;b=e;}}if(b)P.ry=Math.atan2(b.pos.x-P.pos.x,b.pos.z-P.pos.z);}
    P.set('fuigo');bag.visible=true;P.pole.visible=false;G.audio.sfx('wind');let blown=false;
    G.until(()=>{if(P.state!=='fuigo'){bag.visible=false;return true;}P.k=P.t/.46;bag.scale.set(1,1,1.1-.45*Math.min(1,P.k*2));
      if(!blown&&P.t>.13){blown=true;blow(G,P);}if(P.t>.46){P.set('move');P.pole.visible=true;bag.visible=false;return true;}return false;});};}
function blow(G,P){const Z=G.zone,s=Math.sin(P.ry),c=Math.cos(P.ry),y=P.pos.y+1.05;for(let i=0;i<22;i++){const a=P.ry+(Math.random()-.5)*.7,v=9+Math.random()*8;G.fx.spawn(P.pos.x+s*.8,y+(Math.random()-.5)*.5,P.pos.z+c*.8,Math.sin(a)*v,(Math.random()-.3)*1.2,Math.cos(a)*v,.05+Math.random()*.05,.5,i%3?0xf7f4ea:0xbfd6dc,0,.12);}G.fx.ring(P.pos.x+s*1.2,y,P.pos.z+c*1.2,0xf7f4ea,1.1,.3);
  const from=new THREE.Vector3(P.pos.x,y,P.pos.z);for(const e of[...Z.entities]){if(!e.onHit||e.dead)continue;const dx=e.pos.x-P.pos.x,dz=e.pos.z-P.pos.z,d=Math.hypot(dx,dz)-(e.radius||.4);if(d>7||Math.abs(e.pos.y+(e.height||1)*.4-y)>3)continue;const a=Math.atan2(dx,dz);if(d>.4&&Math.abs(wrap(a-P.ry))>.5)continue;const to=new THREE.Vector3(e.pos.x,e.pos.y+Math.min(1.2,(e.height||1)*.6),e.pos.z);if(d>1&&Z.ray(from,to,0)<Math.max(.5,1-((e.radius||.4)+.6)/from.distanceTo(to)))continue;e.onHit({dmg:0,kind:'wind',from:P.pos,dir:d>.4?a:P.ry});}}
