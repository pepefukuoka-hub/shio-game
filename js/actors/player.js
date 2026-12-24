// トセ。操作・鉤棒・見すえ・笛・泳ぎ・舟
import * as THREE from 'three';
import {Figure} from './figure.js';import {CAST} from './cast.js';import {Batch,PAL,outlineMat} from '../core/toon.js';
const OLP=outlineMat(.0085);
/** トセの見た目(本体は cast.js の CAST.トセ) */
export const TOSE=CAST.トセ;
const PQ=new THREE.Quaternion(),PE=new THREE.Euler(),PV=new THREE.Vector3(),PW=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
const v=new THREE.Vector3(),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const ATK={attack1:{len:.34,from:.07,to:.2,dmg:1,arc:1.35,reach:2.1,step:3.2},attack2:{len:.34,from:.07,to:.2,dmg:1,arc:1.35,reach:2.1,step:3.2},attack3:{len:.52,from:.18,to:.32,dmg:2,arc:.8,reach:2.4,step:4.4,kind:'heavy'},sweep:{len:.55,from:.08,to:.34,dmg:3,arc:3.2,reach:2.6,step:1.5,kind:'heavy'},hook:{len:.5,from:.12,to:.26,dmg:0,arc:.5,reach:4.2,step:0,kind:'hook'}};
/** 鉤棒の形 */
export function makePole(){const p=new Batch().cyl(.019,.022,1.6,PAL.ki,{seg:8}).cyl(.027,.027,.1,PAL.sumi,{y:.74}).cyl(.026,.026,.12,PAL.sabi,{y:-.1});const hook=new THREE.TorusGeometry(.105,.02,6,12,Math.PI*1.25);p.geo(hook,0x59616b,{y:.8,x:.1,rz:-.6}).cone(.03,.16,0x59616b,{y:.87});
  const m=p.mesh();m.children[1].material=OLP;m.position.set(0,-.05,.02);m.rotation.set(Math.PI/2,0,0);return m;}
/** 手の中の鉤棒の向き。姿勢が pole を返すとき(担ぐ・立てる)は体に合わせ、ふだんは手に対して決まった角度 tgt */
export function holdPole(fig,pole,dt,tgt=[2.0,0,.25]){const pl=fig.pole,q=1-Math.exp(-dt*(pl?12:20));PW.set(0,-.05,.02);
  if(pl){fig.handDir(pl.d,pl.sp,PV);PQ.setFromUnitVectors(UP,PV);PW.addScaledVector(PV,pl.gy!==undefined?.81-pl.gy:-(pl.off||0));}else PQ.setFromEuler(PE.set(...tgt));
  pole.quaternion.slerp(PQ,q);pole.position.lerp(PW,q);}
export class Player{
  constructor(G){this.G=G;this.pos=new THREE.Vector3();this.vel=new THREE.Vector3();this.ry=0;this.r=.3;this.height=1.5;this.maxHp=4;this.hp=4;this.fig=new Figure(TOSE);this.obj=this.fig.group;
    this.state='move';this.t=0;this.k=0;this.speed=0;this.grounded=true;this.inv=0;this.focus=null;this.pitch=.5;this.breath=1;this.buffer=null;this.bufT=0;this.combo=0;this.chargeT=0;this.guardT=9;this.freeze=0;this.lastSafe=new THREE.Vector3();this.lock=false;this.hasFlute=true;this.hasBoat=false;this.tools=[];this.tool=null;this.hitSet=new Set();this.anim=null;
    // 鉤棒: 手に持つ
    this.pole=makePole();this.fig.b.handR.add(this.pole);
    // 土笛:素焼きの二つこぶ。口は左、紐つき
    const f=new Batch().sph(.043,0xb0603e,{x:-.02,sx:1.2,sy:.92,sz:.86,seg:12}).sph(.032,0xa3553a,{x:.042,y:.004,sx:1.15,sy:.92,sz:.9,seg:10}).cyl(.013,.018,.034,0x8a4630,{x:-.012,y:.022,z:-.034,rx:-1.0,seg:8}).cyl(.0395,.0395,.007,PAL.kinari,{x:.018,rz:Math.PI/2,sx:.8,sz:.78,seg:12}).capsule(.004,.07,PAL.sabi,{x:.075,y:-.04,rz:.15,seg:5});for(let i=0;i<3;i++)f.sph(.0068,PAL.sumi,{x:-.045+i*.026,y:.012+(i%2)*.008,z:.036,seg:6,hs:4});this.flute=f.mesh({outline:false});this.flute.visible=false;const hS=this.fig.o.headS;this.flute.position.set(0,.03*hS,.14*hS+.045);this.fig.b.head.add(this.flute);
    this.boat=buildBoat();this.boat.visible=false;
    // 振りの軌跡
    const N=this.TN=14;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(N*8),4));const ix=[];for(let i=0;i<N-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+2,a+1,a+3);}g.setIndex(ix);this.trail=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false}));this.trail.frustumCulled=false;this.tp=[];}
  place(x,y,z,ry=0){this.pos.set(x,y,z);this.vel.set(0,0,0);this.ry=ry;this.G.cam.yaw=ry;this.G.cam.look.set(x,y+1.4,z);this.G.cam.snapT=1;this.lastSafe.copy(this.pos);this.focus=null;this.tp.length=0;if(this.state!=='boat')this.set('move');}
  set(s){if(this.state===s)return;this.state=s;this.t=0;this.k=0;this.flute.visible=s==='flute';if(s!=='flute'){this.G.audio.fluteOff();this.G.ui.flute(null);}this.pole.visible=!['flute','swim','boat','lift','down'].includes(s);this.boat.visible=s==='boat';}
  get busy(){return this.lock||this.G.cutscene;}
  dir(ang){return v.set(Math.sin(ang),0,Math.cos(ang));}
  /** 敵からの攻撃。'dodged' 'parry' 'block' 'hit' を返す。o:{heavy,noParry} */
  hurt(dmg,from,o={}){if(this.inv>0||this.busy||this.state==='down')return'dodged';const G=this.G;if(this.state==='roll'&&this.t<.28)return'dodged';
    const a=from?Math.atan2(from.x-this.pos.x,from.z-this.pos.z):this.ry,front=Math.abs(wrap(a-this.ry))<1.2;
    if(this.state==='guard'&&front){if(this.guardT<.2&&!o.noParry){this.set('parry');G.audio.sfx('parry');G.hitstop(.12);G.cam.kick(.12);G.fx.ring(this.pos.x,this.pos.y+1.1,this.pos.z,0xfff2c8);this.inv=.4;return'parry';}
      if(!o.heavy){G.audio.sfx('block');this.dir(a);this.vel.addScaledVector(v,-3);G.cam.kick(.08);return'block';}}
    if(this.state==='boat'){this.hp-=dmg;}else{this.set('hurt');this.dir(a);this.vel.copy(v).multiplyScalar(-5.5);this.vel.y=2.2;}
    if(this.state!=='boat')this.hp-=dmg;this.inv=1.1;G.audio.sfx('hurt');G.cam.kick(.28);G.hitstop(.07);G.buzz(60);G.fx.burst(this.pos.x,this.pos.y+1,this.pos.z,PAL.sabi,8);G.ui.hp();
    if(this.hp<=0){this.hp=0;this.set('down');this.vel.set(0,0,0);G.gameOver();}return'hit';}
  heal(n){this.hp=Math.min(this.maxHp,this.hp+n);this.G.ui.hp();}
  findFocus(){let best=null,bs=1e9;const G=this.G;for(const e of G.zone.entities){if(!e.lockable||e.dead)continue;const dx=e.pos.x-this.pos.x,dz=e.pos.z-this.pos.z,d=Math.hypot(dx,dz);if(d>14||Math.abs(e.pos.y-this.pos.y)>6)continue;const a=Math.abs(wrap(Math.atan2(dx,dz)-G.cam.yaw));if(a>1.7)continue;const s=d+a*5+(e===this.lastFocus?6:0);if(s<bs){bs=s;best=e;}}return best;}
  tone(){let b=null,bd=1e9;for(const r of this.G.zone.resonators){if(r.done||r.enabled?.()===false)continue;const d=r.pos.distanceTo(this.pos);if(d<(r.r||7)&&d<bd){b=r;bd=d;}}return b;}
  update(dt){const G=this.G,I=G.input,Z=G.zone,fig=this.fig;this.inv-=dt;
    if(this.freeze>0){this.freeze-=dt;return;}
    this.t+=dt;const busy=this.busy,mv=busy?{x:0,y:0,len:0}:I.move,hit=n=>!busy&&I.hit(n),down=n=>!busy&&I.down(n);
    const water=Z.water(this.pos.x,this.pos.z);let fl=Z.floor(this.pos.x,this.pos.z,this.pos.y);
    // 見すえ
    if(hit('focus')){if(this.focus){this.lastFocus=this.focus;this.focus=null;}else{this.focus=this.findFocus();if(this.focus)G.audio.sfx('focus');else{G.cam.yaw=this.ry;G.cam.pitch=.28;}}}
    if(this.focus&&(this.focus.dead||!this.focus.lockable||this.focus.pos.distanceTo(this.pos)>18||!Z.entities.includes(this.focus))){const was=this.focus;this.focus=null;if(was.dead)this.focus=this.findFocus();}
    if(this.state==='boat')return this.updateBoat(dt,mv,hit,down);
    const camA=G.cam.yaw,ang=Math.atan2(-mv.x,-mv.y)+camA,want=mv.len>.1;
    const st=this.state,ATT=ATK[st];
    // 先行入力
    if(hit('attack')){this.buffer='attack';this.bufT=.2;}if(hit('roll')){this.buffer='roll';this.bufT=.18;}if(hit('jump')){this.buffer='jump';this.bufT=.14;}this.bufT-=dt;if(this.bufT<0)this.buffer=null;const take=n=>this.buffer===n&&(this.buffer=null,true);
    const free=st==='move'||st==='guard';let tv=0,ta=ang;
    if(free){
      if(st==='guard'){this.guardT+=dt;if(!down('guard'))this.set('move');}
      else if(down('guard')&&this.grounded){this.set('guard');this.guardT=0;}
      tv=want?mv.len*(this.state==='guard'?1.9:this.focus?4.1:5.4):0;
      if(this.grounded){
        if(take('roll')){this.set('roll');this.rollA=want?ang:this.focus?this.ry+Math.PI:this.ry;G.audio.sfx('roll');}
        else if(take('jump')){this.vel.y=6.6;this.grounded=false;G.audio.sfx('jump');}
        else if(take('attack')){const near=this.focus?null:this.autoAim();if(near!==null)this.ry=near;this.startAtk('attack1');}
        else if(hit('tool'))this.useTool();
        else if(hit('act'))G.interact();
        else if(hit('flute')&&this.hasFlute){this.set('flute');this.pitch=.5;this.toneHold=0;G.audio.fluteOn();}
        if(down('attack')&&this.state==='move'){this.chargeT+=dt;if(this.chargeT>.38){this.set('charge');G.audio.sfx('charge');}}else this.chargeT=0;
      }}
    else if(ATT){this.k=this.t/ATT.len;if(this.t<ATT.from+.06){this.dir(this.ry);this.vel.x=v.x*ATT.step;this.vel.z=v.z*ATT.step;}
      if(this.t>=ATT.from&&this.t<=ATT.to)this.strike(ATT);
      if(this.t>ATT.to&&take('roll')){this.set('roll');this.rollA=want?ang:this.ry;G.audio.sfx('roll');}
      else if(this.t>ATT.to+.02&&this.buffer==='attack'&&(st==='attack1'||st==='attack2')){this.buffer=null;if(want&&!this.focus)this.ry=ang;this.startAtk(st==='attack1'?'attack2':'attack3');}
      else if(this.t>ATT.len){this.set('move');this.chargeT=0;}}
    else if(st==='charge'){tv=want?mv.len*1.6:0;if(!down('attack')){if(this.t>.35)this.startAtk('sweep');else this.set('move');}else if(this.t>.35&&!this.ch){this.ch=1;G.fx.ring(this.pos.x,this.pos.y+.9,this.pos.z,0xf7f4ea);}if(this.state!=='charge')this.ch=0;}
    else if(st==='roll'){this.k=this.t/.42;this.dir(this.rollA);const s=8.4*(1-this.k*.55);this.vel.x=v.x*s;this.vel.z=v.z*s;if(this.k>=1)this.set('move');}
    else if(st==='parry'){this.k=this.t/.4;if(take('attack'))this.startAtk('attack3');else if(this.k>=1)this.set('move');}
    else if(st==='hurt'){if(this.t>.42)this.set('move');}
    else if(st==='flute')this.updateFlute(dt,down,hit,mv);
    else if(st==='swim'){tv=want?mv.len*2.7:0;}
    // 横の動き
    const roll=st==='roll'||ATT||st==='hurt';if(!roll||tv){const acc=this.grounded||st==='swim'?14:4.5;this.dir(ta);const k=1-Math.exp(-dt*acc);this.vel.x+=(v.x*tv-this.vel.x)*k;this.vel.z+=(v.z*tv-this.vel.z)*k;}else if(st!=='roll'){const k=Math.exp(-dt*(this.t>.1?9:2));this.vel.x*=k;this.vel.z*=k;}
    // 向き
    if(this.focus&&!['roll','swim'].includes(this.state)){const a=Math.atan2(this.focus.pos.x-this.pos.x,this.focus.pos.z-this.pos.z);this.ry+=wrap(a-this.ry)*(1-Math.exp(-dt*16));}else if(st==='roll')this.ry+=wrap(this.rollA-this.ry)*Math.min(1,dt*25);else if(want&&tv>0&&this.state!=='guard'&&this.state!=='charge')this.ry+=wrap(ang-this.ry)*(1-Math.exp(-dt*12));
    // 移動と当たり(急な坂は登れない)
    const px=this.pos.x,pz=this.pos.z,sub=Math.max(1,Math.ceil(Math.hypot(this.vel.x,this.vel.z)*dt/.15));let wall=null;
    for(let i=0;i<sub;i++){const ox=this.pos.x,oz=this.pos.z;this.pos.x+=this.vel.x*dt/sub;this.pos.z+=this.vel.z*dt/sub;wall=Z.push(this.pos,this.r,this.height)||wall;
      if(this.state!=='swim'){const h0=Z.terrain(ox,oz),h1=Z.terrain(this.pos.x,this.pos.z),run=Math.hypot(this.pos.x-ox,this.pos.z-oz);if(run>1e-4&&h1>this.pos.y-.05&&(h1-h0)/run>1.25){const n=G.world?.normal(this.pos.x,this.pos.z)||v.set(0,1,0);const l=Math.hypot(n.x,n.z)||1;const d=((this.pos.x-ox)*n.x+(this.pos.z-oz)*n.z)/l;this.pos.x-=n.x/l*d;this.pos.z-=n.z/l*d;if(Z.terrain(this.pos.x,this.pos.z)>this.pos.y+.4){this.pos.x=ox;this.pos.z=oz;}}}}
    for(const e of Z.entities){if(e.dead||!e.solid)continue;const dx=this.pos.x-e.pos.x,dz=this.pos.z-e.pos.z,d=Math.hypot(dx,dz),m=this.r+(e.radius||.4);if(d<m&&d>1e-4&&Math.abs(e.pos.y-this.pos.y)<(e.height||1.5)){this.pos.x+=dx/d*(m-d);this.pos.z+=dz/d*(m-d);}}
    fl=Z.floor(this.pos.x,this.pos.z,this.pos.y,.5);const wl=Z.water(this.pos.x,this.pos.z);
    if(this.state==='swim'){const ty=wl-1.12;this.pos.y+=(ty-this.pos.y)*Math.min(1,dt*6);this.vel.y=0;this.breath-=dt/38;G.ui.breath(this.breath);
      if(fl.y>=ty-.02){this.pos.y=fl.y;this.set('move');this.grounded=true;}
      else{const led=want&&this.ledge(Z,wl+.7);if(led&&this.t>.3){this.mantle(led);}}
      if(this.breath<=0){this.breath=.6;this.hp-=1;G.ui.hp();this.returnSafe();if(this.hp<=0){this.hp=0;this.set('down');G.gameOver();}}}
    else{
      if(this.grounded){if(fl.y<this.pos.y-.5){this.grounded=false;this.vel.y=Math.max(0,this.vel.y);if(this.state==='move'&&this.speed>4&&fl.y<this.pos.y-1.1)this.vel.y=4.6;}else{const d=fl.y-this.pos.y;this.pos.y+=d*Math.min(1,dt*22);if(Math.abs(d)<.02)this.pos.y=fl.y;this.carry(fl.box,dt);}}
      if(!this.grounded){this.vel.y-=19*dt;this.pos.y+=this.vel.y*dt;const ce=Z.ceil(this.pos.x,this.pos.z,this.pos.y+.8);if(this.pos.y+this.height>ce&&this.vel.y>0)this.vel.y=0;
        if(this.pos.y<=fl.y&&this.vel.y<=0){const v0=this.vel.y;this.pos.y=fl.y;this.vel.y=0;this.grounded=true;G.audio.sfx('land');G.fx.dust(this.pos.x,this.pos.y,this.pos.z,3);if(v0<-15)this.fall(v0<-20?2:1);}
        else if(want&&this.vel.y<3&&(wall||1)){const l=this.ledge(Z,this.pos.y+1.65);if(l&&l.y>this.pos.y+.45)this.mantle(l);}}
      if(wl>this.pos.y+1.18&&this.state!=='down'){this.set('swim');this.grounded=true;G.audio.sfx('splash');G.fx.splash(this.pos.x,wl,this.pos.z);}
      else if(this.breath<1){this.breath=Math.min(1,this.breath+dt*.5);G.ui.breath(this.breath);}
      if(this.grounded&&wl<this.pos.y+.3&&!fl.box?.moving&&!Z.unsafe)this.lastSafe.copy(this.pos);
      if(this.pos.y<Z.floorY)this.returnSafe(1);}
    this.speed=Math.hypot(this.pos.x-px,this.pos.z-pz)/dt;if(want&&this.grounded&&this.state==='move'){this.stepT=(this.stepT||0)+dt*this.speed;if(this.stepT>1.75){this.stepT=0;const inW=wl>this.pos.y+.06;G.audio.sfx(inW?'stepWater':'step');if(inW)G.fx.splash(this.pos.x,wl,this.pos.z,3);else if(this.speed>4)G.fx.dust(this.pos.x,this.pos.y,this.pos.z,1);}}
    this.pose(dt,want);}
  pose(dt,want){const st=this.state,o=this.obj;o.position.copy(this.pos);o.rotation.set(0,this.ry,0);let s=st==='move'?(this.grounded?null:'jump'):st;if(st==='roll'){o.rotation.x=this.k*Math.PI*2;const c=.38,q=this.k*Math.PI*2;o.position.y+=c*(1-Math.cos(q))-.18*Math.max(0,-Math.sin(q));this.dir(this.ry);o.position.addScaledVector(v,-c*Math.sin(q));}if(this.anim)s=this.anim;else if(s===null)s=this.rest(dt,want);else this.restT=0;
    const back=this.focus&&(this.vel.x*Math.sin(this.ry)+this.vel.z*Math.cos(this.ry))<-.5;let look;const f=this.lookAt||this.focus;if(f){const q=f.pos||f;look=wrap(Math.atan2(q.x-this.pos.x,q.z-this.pos.z)-this.ry);}
    this.fig.update(dt,{speed:st==='boat'?this.speed:this.grounded?this.speed:0,state:s,k:this.k,vy:this.vel.y,pitch:this.pitch,back,look});
    const fm=this.G.cutscene?null:st==='flute'?'blow':this.focus?'glare':null;if(fm!==this.fm){if(fm)this.fig.express(fm);else if(this.fig.mood===this.fm)this.fig.express('calm');this.fm=fm;}
    holdPole(this.fig,this.pole,dt,st==='guard'||st==='parry'?[0,0,Math.PI/2]:ATK[st]||st==='charge'?[Math.PI*.97,0,0]:undefined);
    o.visible=!(this.inv>0&&st!=='roll'&&st!=='parry'&&this.hp>0&&Math.sin(this.inv*45)>.4&&!this.busy);this.updTrail(!!ATK[st]&&st!=='hook'&&this.t>ATK[st].from-.04&&this.t<ATK[st].to+.05);}
  /** 立ち止まったときの構え。担ぐ→12秒で崩れる(顎を乗せる/鉢巻きを払う)。動けばすぐ基本に戻る */
  rest(dt,want){const G=this.G,f=this.fig;if(want||this.speed>.25||this.focus||f.b.handL.children.some(c=>!c.isBone&&c.visible)){if(this.sulk){this.sulk=0;f.express('calm');}this.restT=0;return null;}
    const t=this.restT=(this.restT||0)+dt;if(G.cutscene){this.restT=2;return'shoulder';}if(t<1.4)return null;if(t<12)return'shoulder';const n=this.restN||0,len=n%2?3:7;
    if(n%2&&!this.sulk&&f.mood==='calm'){this.sulk=1;f.express('angry');f.h0=undefined;}
    if(t>12+len){this.restN=n+1;this.restT=1.5;if(this.sulk){this.sulk=0;f.express('calm');}return'shoulder';}return n%2?'harau':'chin';}
  updTrail(on){const T=this.tp;if(on){this.pole.updateWorldMatrix(true,false);T.push([new THREE.Vector3(.0,.92,0).applyMatrix4(this.pole.matrixWorld),new THREE.Vector3(0,.25,0).applyMatrix4(this.pole.matrixWorld)]);if(T.length>this.TN)T.shift();}else if(T.length){T.shift();T.shift();}
    const g=this.trail.geometry,P=g.attributes.position,C=g.attributes.color;this.trail.visible=T.length>1;if(!this.trail.visible)return;for(let i=0;i<this.TN;i++){const q=T[Math.min(i,T.length-1)],a=i/T.length;P.setXYZ(i*2,q[0].x,q[0].y,q[0].z);P.setXYZ(i*2+1,q[1].x,q[1].y,q[1].z);C.setXYZW(i*2,1,.98,.9,Math.min(.85,a));C.setXYZW(i*2+1,.6,.75,.88,0);}P.needsUpdate=C.needsUpdate=true;}
  startAtk(s){this.set(s);this.hitSet.clear();this.G.audio.sfx(s==='attack3'||s==='sweep'?'swingHeavy':'swing');}
  autoAim(){let b=null,bd=3.6;for(const e of this.G.zone.entities){if(!e.onHit||e.dead)continue;const dx=e.pos.x-this.pos.x,dz=e.pos.z-this.pos.z,d=Math.hypot(dx,dz)-(e.radius||.4),a=Math.atan2(dx,dz);if(d<bd&&Math.abs(wrap(a-this.ry))<1.1){bd=d;b=a;}}return b;}
  strike(A){const G=this.G;for(const e of[...G.zone.entities]){if(!e.onHit||e.dead||this.hitSet.has(e))continue;const dx=e.pos.x-this.pos.x,dz=e.pos.z-this.pos.z,d=Math.hypot(dx,dz)-(e.radius||.4),dy=(e.pos.y+(e.height||1)*.5)-(this.pos.y+.8);if(d>A.reach||Math.abs(dy)>1.6+(e.height||1)*.5)continue;if(d>.3&&Math.abs(wrap(Math.atan2(dx,dz)-this.ry))>A.arc)continue;
      this.hitSet.add(e);const r=e.onHit({dmg:A.dmg,kind:A.kind||'strike',from:this.pos,dir:Math.atan2(dx,dz)});if(r===false)continue;const n=this.dir(Math.atan2(dx,dz)),x=e.pos.x-n.x*(e.radius||.4),z=e.pos.z-n.z*(e.radius||.4),y=Math.min(e.pos.y+(e.height||1)*.6,this.pos.y+1.3);
      if(r==='guard'){G.onGuard?.(e);G.audio.sfx('clang');G.fx.burst(x,y,z,0xfff0b0,5);this.vel.addScaledVector(n,-4);}else{G.audio.sfx(A.kind==='heavy'?'hitHeavy':'hit');G.fx.slash(x,y,z,A.kind==='heavy'?1.5:1);G.hitstop(A.kind==='heavy'?.11:.05);G.cam.kick(A.kind==='heavy'?.16:.07);G.buzz(18);}}}
  /** 道具: 'kagi'(引っかけ) 'fuigo'(風) 'toko'(灯) … G.toolUse[名] を登録すると使える */
  useTool(){const u=this.G.toolUse[this.tool];if(u)u(this);else this.startAtk('hook');}
  updateFlute(dt,down,hit,mv){const G=this.G;const dy=mv.y+(down('up')?-1:0)+(down('down')?1:0);this.pitch=Math.max(0,Math.min(1,this.pitch-dy*dt*.62));this.vel.x=this.vel.z=0;const r=this.tone();this.res=r;let beat=0;
    if(r){const d=this.pitch-r.tone;beat=d;if(Math.abs(d)<.028){this.toneHold+=dt;if(this.toneHold>1.2){this.toneHold=0;r.done=!r.repeat;G.audio.sfx('resonate');G.fx.ring(r.pos.x,r.pos.y+1,r.pos.z,0x9fd8e0,3);G.buzz(120);r.onResonate?.();}}else this.toneHold=Math.max(0,this.toneHold-dt*2);}else if(!G.zone.noTide)G.tide.drive(this.pitch,dt);
    G.audio.flutePitch(this.pitch,r?r.tone:null);G.ui.flute({pitch:this.pitch,res:r,beat,hold:this.toneHold/1.2});
    if(Math.random()<dt*9)G.fx.note(this.pos.x,this.pos.y+1.35,this.pos.z,this.pitch);
    if(!down('flute')&&this.t>.25||hit('roll')){this.set('move');G.ui.flute(null);}}
  ledge(Z,max){this.dir(this.ry);const x=this.pos.x+v.x*.62,z=this.pos.z+v.z*.62;const f=Z.floor(x,z,max,0);if(f.box?.noClimb||f.y<this.pos.y+.4||f.y===-Infinity)return null;if(!f.box&&(this.G.world?.normal(x,z).y??1)<.7)return null;if(Z.ceil(x,z,f.y+.1)<f.y+this.height)return null;return{x,y:f.y,z};}
  mantle(l){this.pos.y=l.y;this.pos.x=l.x;this.pos.z=l.z;this.obj.position.y=l.y;this.vel.set(0,0,0);this.grounded=true;this.set('move');this.G.audio.sfx('climb');}
  carry(b,dt){if(b?.vx||b?.vz){this.pos.x+=b.vx*dt||0;this.pos.z+=b.vz*dt||0;}}
  fall(n){this.hp-=n;this.inv=.8;this.G.ui.hp();this.G.audio.sfx('hurt');this.G.cam.kick(.3);if(this.hp<=0){this.hp=0;this.set('down');this.G.gameOver();}}
  returnSafe(dmg=0){const G=this.G;G.fade(.25,()=>{if(dmg)this.fall(dmg);this.pos.copy(this.lastSafe);this.vel.set(0,0,0);this.grounded=true;this.breath=1;G.ui.breath(1);if(this.hp>0)this.set('move');G.cam.snapT=1;});}
  // 舟
  board(x,z,ry){this.set('boat');this.pos.set(x,this.G.zone.water(x,z),z);this.vel.set(0,0,0);this.ry=ry;this.bv=0;this.focus=null;this.G.zone.group.add(this.boat);this.G.audio.sfx('board');}
  leave(x,y,z){this.boatAt={x:this.pos.x,z:this.pos.z,ry:this.ry};this.set('move');this.pos.set(x,y,z);this.vel.set(0,0,0);this.grounded=true;this.lastSafe.copy(this.pos);this.G.audio.sfx('board');this.G.moorBoat(this.boatAt);}
  updateBoat(dt,mv,hit,down){const G=this.G,Z=G.zone,p=this.pos;const ang=Math.atan2(-mv.x,-mv.y)+G.cam.yaw;let tv=0;if(mv.len>.12){const d=wrap(ang-this.ry);this.ry+=d*(1-Math.exp(-dt*2.1));tv=mv.len*(down('roll')?13:10)*Math.max(.15,Math.cos(d));}
    this.bv+=(tv-this.bv)*(1-Math.exp(-dt*1.3));this.dir(this.ry);const ox=p.x,oz=p.z;p.x+=v.x*this.bv*dt;p.z+=v.z*this.bv*dt;const hitb=Z.push(p,1.1,1.5,0);const wl=Z.water(p.x,p.z);const n=this.dir(this.ry);
    const dep=wl-Math.max(Z.terrain(p.x,p.z),Z.terrain(p.x+n.x*1.7,p.z+n.z*1.7));if(dep<.45){const back=wl-Z.terrain(ox,oz);if(back>=dep){p.x=ox;p.z=oz;if(Math.abs(this.bv)>4){G.audio.sfx('thud');G.cam.kick(.12);}this.bv*=-.2;}}if(hitb&&this.bv>5){this.bv*=.3;G.audio.sfx('thud');G.cam.kick(.15);}
    const wt=Z.water(p.x,p.z);p.y+=(wt-p.y)*Math.min(1,dt*6);this.speed=Math.hypot(p.x-ox,p.z-oz)/dt;const b=this.boat,t=G.time;b.position.set(p.x,p.y+Math.sin(t*1.5)*.05,p.z);b.oar?.rotation.set(0,Math.sin(this.fig.t*4.2)*.16*Math.min(1,this.speed/4),0);b.rotation.set(Math.sin(t*1.2)*.025-this.speed*.004,this.ry,Math.sin(t*1.7)*.035,'YXZ');
    if(this.speed>2&&Math.random()<dt*14)G.fx.splash(p.x-v.x*2,wt,p.z-v.z*2,2);
    if(hit('act')){let q=null;for(const r of[2.2,3,3.8]){for(let i=0;i<16&&!q;i++){const a=this.ry+i*Math.PI/8,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r,f=Z.floor(x,z,p.y+2.2,0);if(f.y>wt-.5&&f.y<wt+2.3)q=[x,f.y,z];}if(q)break;}if(q)return this.leave(...q);G.ui.toast('ここでは降りられない');}
    if(hit('flute')&&this.hasFlute)G.ui.toast('舟をおりてから吹こう');
    this.pose(dt);this.obj.position.set(p.x-v.x*.0,p.y+.22,p.z);this.dir(this.ry);this.obj.position.addScaledVector(v,-.9);}
}
/** 舟。櫓は .oar(艫の支点で動く) */
export function buildBoat(){const b=new Batch(),s=new THREE.BufferGeometry(),sec=[[-2.15,.44,.6],[-1.5,.62,.47],[-.7,.72,.4],[.2,.73,.39],[1.1,.6,.46],[1.8,.36,.62],[2.3,.14,.82],[2.6,.025,1.0]],P=[],I=[],N=sec.length;
  for(const[z,w,h]of sec)P.push(-w,h,z,-w*.82,h*.42,z*.975,-w*.55,0,z*.94,w*.55,0,z*.94,w*.82,h*.42,z*.975,w,h,z);
  for(let i=0;i<N-1;i++)for(let j=0;j<5;j++){const a=i*6+j,c=a+6;I.push(a,a+1,c,c,a+1,c+1);}I.push(0,5,1,1,5,4,1,4,2,2,4,3);s.setAttribute('position',new THREE.Float32BufferAttribute(P,3));s.setIndex(I);
  const f=s.toNonIndexed();f.computeVertexNormals();b.geo(f,PAL.ki,{shade:.4});
  // 内側(ひとまわり小さく、裏返し)
  const Q=P.map((x,i)=>i%3===0?x*.93:i%3===1?x+.035:x*.985),J=[];for(let i=0;i<I.length;i+=3)J.push(I[i],I[i+2],I[i+1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));g.setIndex(J);const h=g.toNonIndexed();h.computeVertexNormals();b.geo(h,0xa07c52,{shade:.45});
  // 舷(ふち)と釘隠し
  for(const q of[-1,1])for(let i=0;i<N-1;i++){const[z0,w0,h0]=sec[i],[z1,w1,h1]=sec[i+1],A=new THREE.Vector3(q*w0*.97,h0,z0),B=new THREE.Vector3(q*w1*.97,h1,z1),d=B.clone().sub(A),l=d.length();b.box(.07,.05,l+.03,PAL.kiDark,{x:(A.x+B.x)/2,y:(A.y+B.y)/2+.01,z:(A.z+B.z)/2,ry:Math.atan2(d.x,d.z),rx:-Math.asin(d.y/l),shade:.1});if(i<5)b.box(.025,.05,.05,PAL.sumi,{x:q*(w0*.93+.03),y:h0*.7,z:z0+.25});}
  b.box(.9,.06,.09,PAL.kiDark,{y:.6,z:-2.13}).box(1.0,.045,.26,PAL.wara,{y:.3,z:.75}).box(.94,.045,.22,PAL.wara,{y:.3,z:-1.5}).box(.9,.035,2.6,0x7a5a3a,{y:.085,z:-.25}).box(.96,.07,.09,PAL.ai,{y:.6,z:1.62});
  for(let i=0;i<4;i++)b.box(.9,.012,.02,PAL.kiDark,{y:.108,z:-1.2+i*.62});
  b.cyl(.13,.14,.07,PAL.wara,{x:-.2,y:.14,z:.25,seg:12}).cyl(.075,.085,.1,PAL.wara,{x:-.2,y:.17,z:.25,seg:10}).cyl(.022,.03,.12,PAL.sumi,{x:.3,y:.66,z:-2.13});
  const m=b.mesh({outline:true}),L=1.72,o=new Batch().cyl(.028,.033,L,PAL.wara,{y:.0,z:0}).cyl(.02,.02,.2,PAL.kiDark,{y:L/2+.0,rz:Math.PI/2}).box(.17,.95,.03,PAL.ki,{y:-L/2-.42}).cyl(.04,.04,.07,PAL.sabi,{y:-.5}),w=new THREE.Group(),r=o.mesh({outline:true});
  // 支点(.3,.72,-2.13) から手元(.3,1.14,-.72) へ
  r.rotation.x=Math.PI/2-.30;r.position.set(.0,.28,.92);r.position.set(0,Math.sin(.30)*.5,Math.cos(.30)*.5);w.add(r);w.position.set(.3,.72,-2.13);m.add(w);m.oar=w;return m;}
