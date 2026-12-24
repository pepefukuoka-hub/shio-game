// 敵の土台。気づき・追跡・横歩き・攻撃権・帰還・よろけ・倒れ・落とし物
import * as THREE from 'three';
import {Batch,PAL,MAT} from '../core/toon.js';
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=k=>{k=clamp(k);return k*k*(3-2*k);};
const rand=(a,b)=>a+Math.random()*(b-a),pv=new THREE.Vector3(),pw=new THREE.Vector3(),WHITE=new THREE.Color(0xfff4dc);

/** 攻撃権。同じ場所で同時に攻められる数を守る。releaseのあと少し間をあける */
const token=z=>z.foeToken??={set:new Set(),next:0};
function take(e){const T=token(e.zone);for(const q of T.set)if(q.dead||!e.zone.entities.includes(q))T.set.delete(q);if(T.set.has(e))return true;if(e.G.time<T.next||T.set.size>=(e.o.attackers||1))return false;T.set.add(e);return true;}
function release(e){const T=token(e.zone);if(T.set.delete(e))T.next=e.G.time+.35;}

export class Foe{
  /** d: 型ごとの値 {hp,radius,height,sight,territory,walk,run,ring,zeni,attacks:{名:{wind,from,to,len,rest,reach,arc,range,step,heavy,noParry,dmg}},hover,fear} */
  constructor(zone,type,x,y,z,o,d,rig){this.zone=zone;this.G=zone.G;this.type=type;this.o=o;this.d=d;this.isFoe=true;const s=this.scale=o.scale||1;
    this.rig=rig;this.B=rig.bones;this.obj=rig.group;this.obj.rotation.order='YXZ';this.rest0={};for(const k in this.B)this.rest0[k]=this.B[k].position.clone();
    if(y===undefined||y===null)y=zone.floor(x,z,999).y;this.pos=new THREE.Vector3(x,y+(d.hover||0),z);this.home=this.pos.clone();this.ry=o.ry??Math.random()*6.28;this.radius=d.radius*s;this.height=d.height*s;
    this.hp=this.maxHp=o.hp||d.hp;this.lockable=true;this.solid=true;this.dead=false;this.sight=o.sight||d.sight;this.territory=o.territory||d.territory;
    this.vx=this.vz=this.kx=this.kz=this.vy=0;this.sq=this.sqv=this.tx=this.tvx=this.tz=this.tvz=0;this.flash=0;this.tele=0;this.side=Math.random()<.5?-1:1;this.steerT=0;this.steer=0;this.phase=Math.random()*9;this.clock=Math.random()*9;this.wait=rand(.4,1.4);this.atk=null;this.lostT=0;this.speed=0;
    this.state='idle';this.t=0;this.goal=null;this.obj.position.copy(this.pos);this.teleC=new THREE.Color(PAL.hi);}
  set(s,dur=0){if(this.state===s&&s!=='stagger'&&s!=='dazed')return;if((this.state==='wind'||this.state==='act'||this.state==='approach')&&!['wind','act'].includes(s))release(this);this.state=s;this.t=0;this.dur=dur;if(s!=='wind'&&s!=='act')this.tele=0;this.onState?.(s);}
  get attacking(){return this.state==='wind'||this.state==='act';}
  get stunned(){return this.state==='stagger'||this.state==='dazed'||this.state==='down';}
  get P(){return this.G.player;}
  get pd(){return Math.hypot(this.P.pos.x-this.pos.x,this.P.pos.z-this.pos.z);}
  get pa(){return Math.atan2(this.P.pos.x-this.pos.x,this.P.pos.z-this.pos.z);}
  get ground(){return this.pos.y-(this.d.hover||0);}
  get wet(){return this.zone.water(this.pos.x,this.pos.z)-this.ground;}
  /** 戦える相手か(会話・舟・倒れている間は手を出さない) */
  get prey(){const s=this.P.state;return !this.G.cutscene&&!this.G.over&&s!=='down'&&s!=='boat'&&(s!=='swim'||this.d.swims);}
  /** 画面に映っているか */
  onScreen(){const c=this.G.camera,l=this.G.cam.look;pv.subVectors(l,c.position);const yaw=Math.atan2(pv.x,pv.z),dx=this.pos.x-c.position.x,dz=this.pos.z-c.position.z,h=Math.atan(Math.tan(c.fov*Math.PI/360)*c.aspect)*.94;return Math.abs(wrap(Math.atan2(dx,dz)-yaw))<h;}
  sees(){const d=this.pd,P=this.P;if(!this.prey||d>this.sight||Math.abs(P.pos.y-this.pos.y)>4)return false;if(Math.hypot(P.pos.x-this.home.x,P.pos.z-this.home.z)>this.territory+2)return false;if(d>3.5&&Math.abs(wrap(this.pa-this.ry))>1.75)return false;
    pv.copy(this.pos).y+=this.height*.8;pw.copy(P.pos).y+=1.2;return this.zone.ray(pv,pw,.02)>=1;}
  turn(a,rate,dt){this.ry+=wrap(a-this.ry)*(1-Math.exp(-dt*rate));}
  // ---- 動き
  canStand(x,z,forced){const Z=this.zone,h=this.d.hover||0,g=this.ground,f=Z.floor(x,z,this.pos.y,.5);if(f.y===-Infinity)return false;const w=Z.water(x,z);
    if(Math.max(f.y,h&&this.d.floats?w:-Infinity)<g-(h?2.5:.7))return false;if(!h&&!forced){const dep=w-f.y;if(dep>this.d.fear&&dep>this.wet+.01)return false;}
    const t1=Z.terrain(x,z);if(t1>g-.05){const run=Math.hypot(x-this.pos.x,z-this.pos.z);if(run>1e-4&&(t1-Z.terrain(this.pos.x,this.pos.z))/run>1.1)return false;}return true;}
  open(a,l){const x=this.pos.x+Math.sin(a)*l,z=this.pos.z+Math.cos(a)*l;if(!this.canStand(x,z))return false;pv.set(x,this.pos.y,z);return !this.zone.push(pv,this.radius*.8,this.height);}
  /** 角度 a へ速さ s で。塞がれていれば横へそれる。進めなければ false */
  go(a,s,dt){this.steerT-=dt;if(this.steerT<=0||!this.open(a+this.steer,.55)){let ok=false;for(const q of[0,.55,-.55,1.1,-1.1,1.7,-1.7]){if(this.open(a+q*this.side,.6)){this.steer=q*this.side;ok=true;break;}}this.steerT=ok&&this.steer?.45:.12;if(!ok){this.halt(dt);return false;}}
    const k=1-Math.exp(-dt*9);this.vx+=(Math.sin(a+this.steer)*s-this.vx)*k;this.vz+=(Math.cos(a+this.steer)*s-this.vz)*k;return true;}
  halt(dt,r=10){const k=Math.exp(-dt*r);this.vx*=k;this.vz*=k;}
  physics(dt){const Z=this.zone,p=this.pos,ox=p.x,oz=p.z,kn=Math.exp(-dt*6.5);
    const step=(dx,dz,forced)=>{if(!dx&&!dz)return;if(this.canStand(p.x+dx,p.z+dz,forced)){p.x+=dx;p.z+=dz;}else if(this.canStand(p.x+dx,p.z,forced))p.x+=dx;else if(this.canStand(p.x,p.z+dz,forced))p.z+=dz;};
    step(this.vx*dt,this.vz*dt);step(this.kx*dt,this.kz*dt,true);this.kx*=kn;this.kz*=kn;
    for(const e of Z.entities){if(e===this||e.dead||!e.isFoe)continue;const dx=p.x-e.pos.x,dz=p.z-e.pos.z,d=Math.hypot(dx,dz),m=(this.radius+e.radius)*1.05;if(d<m&&d>1e-4&&Math.abs(e.pos.y-p.y)<1.5)step(dx/d*(m-d)*.2,dz/d*(m-d)*.2);}
    this.wall=Z.push(p,this.radius*.8,this.height);
    const h=this.d.hover||0,f=Z.floor(p.x,p.z,p.y,.5);let ty=f.y;if(h&&this.d.floats)ty=Math.max(ty,Z.water(p.x,p.z)-.15);
    if(h){ty+=h+(this.lift||0);p.y+=(ty-p.y)*(1-Math.exp(-dt*6));}
    else if(p.y>ty+.06){this.vy-=19*dt;p.y=Math.max(ty,p.y+this.vy*dt);if(p.y<=ty){if(this.vy<-5){this.sqv-=3;this.G.fx.dust(p.x,p.y,p.z,4);}this.vy=0;}}else{this.vy=0;p.y+=(ty-p.y)*Math.min(1,dt*20);}
    if(f.box){p.x+=(f.box.vx||0)*dt;p.z+=(f.box.vz||0)*dt;}
    if(p.y<Z.floorY||!isFinite(p.y)){p.copy(this.home);this.vy=0;this.set('idle');}
    this.speed=Math.hypot(p.x-ox,p.z-oz)/dt;}
  // ---- 考え
  ai(dt){const P=this.P,d=this.d,dist=this.pd,s=this.state,t=this.t;
    if(!this.prey&&['notice','chase','circle','approach','wind'].includes(s)){this.set('return');return;}
    const far=Math.hypot(P.pos.x-this.home.x,P.pos.z-this.home.z)>this.territory+3||Math.hypot(this.pos.x-this.home.x,this.pos.z-this.home.z)>this.territory+3||Math.abs(P.pos.y-this.pos.y)>5||dist>this.sight*1.7;
    if(['chase','circle'].includes(s)){this.lostT=far?this.lostT+dt:0;if(this.lostT>1.1){this.lostT=0;this.set('return');return;}}
    switch(s){
      case'idle':if(this.sees())return this.notice();this.wait-=dt;if(this.wait<0){this.wait=rand(1.8,4.5);const a=Math.random()*6.28,r=this.o.still?0:rand(.5,2.6);this.goal=r?{x:this.home.x+Math.sin(a)*r,z:this.home.z+Math.cos(a)*r}:null;}
        if(this.goal){const dx=this.goal.x-this.pos.x,dz=this.goal.z-this.pos.z,a=Math.atan2(dx,dz);if(Math.hypot(dx,dz)<.3||!this.go(a,d.walk*.6,dt))this.goal=null;else this.turn(a,4,dt);}else this.halt(dt);break;
      case'notice':this.halt(dt);this.turn(this.pa,9,dt);if(t>.5)this.set('chase');break;
      case'chase':this.turn(this.pa,7,dt);if(dist<d.ring+.5)this.enterRing();else this.approachMove(dt,d.run);break;
      case'circle':this.circle(dt,dist);break;
      case'approach':this.turn(this.pa,8,dt);if(t>2.6)return this.enterRing();if(dist<this.atk.range&&Math.abs(P.pos.y-this.ground)<1.4){if(this.onScreen())this.beginWind();else this.enterRing();}else this.approachMove(dt,d.run*1.15);break;
      case'wind':{const A=this.atk;this.halt(dt);if(t<A.wind-.16)this.turn(this.pa,A.track||6,dt);this.tele=clamp(t/A.wind);if(this.quiet?.()){this.enterRing();break;}if(t>=A.wind){if(this.onScreen()){this.set('act');this.struck=false;this.G.audio.sfx(A.heavy?'swingHeavy':'swing');A.begin?.(this);}else this.enterRing();}break;}
      case'act':{const A=this.atk;this.tele=t<A.to?1:0;if(t<A.to){const k=A.step||0;this.vx=Math.sin(this.ry)*k;this.vz=Math.cos(this.ry)*k;if(dist<this.radius+P.r+.12&&!A.through)this.vx=this.vz=0;}else this.halt(dt,12);if(A.tick)A.tick(this,dt);else if(t>=A.from&&t<=A.to&&!this.struck&&this.reach(A))this.land(A);if(this.state==='act'&&t>A.len)this.set('rest',A.rest);break;}
      case'rest':this.halt(dt);if(t>this.dur)this.enterRing(true);break;
      case'stagger':case'dazed':case'down':this.halt(dt,6);if(t>this.dur){this.recover?.(s);if(this.stunned)this.enterRing(s==='stagger');}break;
      case'return':{const dx=this.home.x-this.pos.x,dz=this.home.z-this.pos.z,l=Math.hypot(dx,dz),a=Math.atan2(dx,dz);if(l<.6||t>12&&!this.onScreen()){if(l>=.6)this.pos.copy(this.home);this.hp=this.maxHp;this.goal=null;this.set('idle');break;}if(t>.8&&dist<this.sight*.7&&this.sees())return this.notice();this.turn(a,5,dt);this.go(a,d.walk*1.3,dt);break;}
    }}
  notice(){if(this.state==='notice')return;this.set('notice');this.sqv+=3.4;this.G.audio.sfx(this.d.cry||'thud');for(const e of this.zone.entities)if(e.isFoe&&!e.dead&&e!==this&&e.state==='idle'&&!e.o.asleep&&e.pos.distanceTo(this.pos)<5.5&&this.prey)e.notice();}
  enterRing(back){this.set('circle');this.wait=rand(.5,1.5)*(this.o.calmness||1);this.back=back?.55:0;if(Math.random()<.4)this.side*=-1;}
  approachMove(dt,s){this.go(this.pa,s,dt);}
  /** 間合いの外で横歩き。画面の外にいるときは映る側へ回る */
  circle(dt,dist){const d=this.d,on=this.onScreen(),a=this.pa;if(dist>d.ring+2.6)return this.set('chase');this.turn(a,7,dt);this.back-=dt;if(!on){const c=this.G.camera.position,P=this.P.pos;const cur=wrap(Math.atan2(this.pos.x-P.x,this.pos.z-P.z)-Math.atan2(P.x-c.x,P.z-c.z));this.side=cur>0?1:-1;}
    const err=clamp((dist-d.ring)*1.1,-1,1),dir=a+this.side*(Math.PI/2-err*.95)*(this.back>0?1.7:1);if(!this.go(dir,d.walk*(on?1:1.5)*(this.back>0?1.5:1),dt))this.side*=-1;
    this.wait-=dt;if(this.wait<0){this.wait=rand(.25,.7);if(on&&this.mayAttack()){const A=this.choose(dist);if(A&&take(this)){this.atk=A;this.set('approach');}}}}
  mayAttack(){return !this.quiet?.()&&this.P.state!=='hurt'&&Math.abs(this.P.pos.y-this.ground)<1.4;}
  choose(){const L=Object.values(this.d.attacks);return L[Math.random()*L.length|0];}
  beginWind(){this.set('wind');this.teleC.set(this.atk.heavy?0xe6162c:PAL.hi);this.G.audio.sfx(this.atk.sfx||'charge');}
  reach(A){const P=this.P,dy=P.pos.y-this.ground;return this.pd<(A.reach*this.scale)+P.r&&Math.abs(wrap(this.pa-this.ry))<A.arc&&dy<(A.top||1.1)&&dy>-1.5;}
  /** 当てる。受け流されたら大きくよろける */
  land(A,from=this.pos){this.struck=true;const r=this.P.hurt((A.dmg||1)*(this.o.power||1),from,{heavy:A.heavy,noParry:A.noParry});if(r==='parry')this.parried(A);else if(r==='block'){this.kick(this.pa+Math.PI,2.4);}return r;}
  parried(){this.set('dazed',1.9);this.kick(this.pa+Math.PI,4.5);this.tvx-=7;this.sqv+=2;this.G.fx.burst(this.pos.x,this.pos.y+this.height*.7,this.pos.z,0xfff2c8,8);}
  // ---- 受ける
  kick(a,s){this.kx=Math.sin(a)*s;this.kz=Math.cos(a)*s;}
  /** のけぞり・つぶれ。a=押される向き(世界) */
  jolt(a,p=1){const l=a-this.ry;this.tvx+=Math.cos(l)*7*p;this.tvz-=Math.sin(l)*7*p;this.sqv-=5.2*p;this.flash=1;}
  onHit(h){if(this.dead)return false;if(this.o.asleep)this.o.asleep=false;return this.take(h);}
  take(h){return this.damage(h.dmg,h);}
  damage(n,h,o={}){if(this.dead)return false;const heavy=h.kind==='heavy';this.hp-=n;this.jolt(h.dir,heavy?1.5:1);this.kick(h.dir,(o.knock??1)*(heavy?6.5:3));this.lostT=0;
    if(this.hp<=.001){this.die(h.kind||'strike',h.dir);return true;}if(this.state==='down')return true;if(this.state==='dazed'){this.dur=Math.max(this.dur,this.t+.45);return true;}if(o.stagger!==0)this.set('stagger',o.stagger||(heavy?.75:.42));else if(['idle','return'].includes(this.state))this.notice();return true;}
  stun(s=1.2){if(!this.dead)this.set('dazed',s);}
  /** how: strike heavy wind melt calm … onDie(e,how) へ渡る */
  die(how='strike',dir=this.ry+Math.PI){if(this.dead)return;release(this);this.dead=true;this.lockable=false;this.solid=false;this.how=how;this.dieA=dir;this.state='die';this.t=0;this.cleanup?.();const G=this.G;if(how!=='calm'){G.hitstop(.09);G.cam.kick(.14);G.audio.sfx('die');}this.kick(dir,how==='calm'?0:6);this.flash=1;this.drop();this.o.onDie?.(this,how);}
  remove(){release(this);this.cleanup?.();this.dead=true;this.lockable=false;this.zone.removeEntity(this);this.rig.mesh.geometry.dispose();this.rig.mat.dispose();this.rig.mesh.skeleton.dispose();}
  dying(dt){const k=this.t/.62;this.kx*=Math.exp(-dt*5);this.kz*=Math.exp(-dt*5);const nx=this.pos.x+this.kx*dt,nz=this.pos.z+this.kz*dt;if(this.canStand(nx,nz,true)){this.pos.x=nx;this.pos.z=nz;}const l=this.dieA-this.ry,lean=ease(k*1.4)*1.25;this.tx=Math.cos(l)*lean;this.tz=-Math.sin(l)*lean;const s=1-ease((k-.55)/.45);this.obj.scale.set(this.scale*(.3+.7*s)*(1+.25*Math.sin(k*3)),this.scale*Math.max(.02,s),this.scale*(.3+.7*s));
    if(k>=1){this.burstOut();this.remove();}}
  burstOut(){const G=this.G,p=this.pos;G.fx.burst(p.x,p.y+.35,p.z,this.d.color||PAL.suna,14,4.5);G.fx.dust(p.x,p.y,p.z,5);}
  drop(){const D=this.o.drop;if(D===false)return;const P=this.P,z=D?.zeni??this.d.zeni,s=D?.shio??(P.hp<P.maxHp?(P.hp<=1?.75:.4):.08);if(z)dropItem(this.zone,this.pos,'zeni',z);if(Math.random()<s)dropItem(this.zone,this.pos,'shio',1);}
  // ---- 毎フレーム
  update(dt){const far=this.pd;this.t+=dt;if(this.state==='die'){this.clock+=dt;this.pose(dt);this.dying(dt);if(this.zone.entities.includes(this))this.finish(dt);return;}
    if(far>75){this.obj.visible=false;if(this.state!=='idle')this.set('idle');return;}this.obj.visible=true;this.clock+=dt;
    if(this.o.asleep){if(this.sees()&&far<(this.o.asleep===true?3.6:this.o.asleep)){this.o.asleep=false;this.notice();}}else this.ai(dt);
    if(this.dead)return;this.special?.(dt);if(this.dead)return;this.physics(dt);this.phase+=this.speed*dt;this.pose(dt);this.finish(dt);}
  finish(dt){const o=this.obj,spr=(x,v,k,c)=>v+(-x*k-v*c)*dt;this.sqv=spr(this.sq,this.sqv,330,15);this.sq=clamp(this.sq+this.sqv*dt,-.42,.42);if(!this.dead){this.tvx=spr(this.tx,this.tvx,170,14);this.tx+=this.tvx*dt;this.tvz=spr(this.tz,this.tvz,170,14);this.tz+=this.tvz*dt;const s=this.scale*(this.grow??1);o.scale.set(s*(1-this.sq*.55),s*(1+this.sq),s*(1-this.sq*.55));}
    o.position.copy(this.pos);o.rotation.set(clamp(this.tx,-1.5,1.5),this.ry,clamp(this.tz,-1.5,1.5));this.flash=Math.max(0,this.flash-dt*7);this.tint(dt);}
  /** 色の合図。橙=受けられる 赤=重い(受け流しか転がり)。振る直前に白く光る */
  tint(){const A=this.atk;let k=0,c=this.teleC;if(this.state==='wind'){const left=A.wind-this.t;k=.12+.55*this.tele*(.75+.25*Math.sin(this.t*26));if(left<.13){c=WHITE;k=.75;}}else if(this.state==='act'&&this.tele)k=.5;const m=this.rig.mat.emissive;m.copy(c).multiplyScalar(k*.8);m.r+=this.flash*.75;m.g+=this.flash*.72;m.b+=this.flash*.65;}
  /** 骨を目標の角度へ */
  j(n,x=0,y=0,z=0,k=.2){const r=this.B[n].rotation;r.x+=(x-r.x)*k;r.y+=(y-r.y)*k;r.z+=(z-r.z)*k;}
  at(n,x=0,y=0,z=0,k=.2){const p=this.B[n].position,q=this.rest0[n];p.x+=(q.x+x-p.x)*k;p.y+=(q.y+y-p.y)*k;p.z+=(q.z+z-p.z)*k;}
}

// ---- 落とし物。拾うと 塩粒=体力 貝銭=G.flags.zeni
let G_ITEM=null;const itemGeo=()=>G_ITEM??={shio:new Batch().cyl(.075,.105,.16,PAL.shio,{seg:6,y:.14}).cone(.075,.09,PAL.shio,{seg:6,y:.265}).cyl(.105,.06,.05,0xcfe0ea,{seg:6,y:.035}).geometry(),zeni:new Batch().lathe([[.05,-.02],[.13,-.02],[.15,0],[.13,.02],[.05,.02],[.05,-.02]],0xe9d3b0,{y:.17,rx:Math.PI/2,seg:12}).sph(.028,PAL.sabi,{y:.29,z:.0,sz:.6}).geometry()};
export function dropItem(zone,pos,kind,n=1){const G=zone.G,m=new THREE.Mesh(itemGeo()[kind],MAT),a=Math.random()*6.28,q={m,kind,n,t:0,vx:Math.sin(a)*1.7,vz:Math.cos(a)*1.7,vy:4.6};m.position.copy(pos);m.position.y+=.5;m.scale.setScalar(kind==='zeni'?1+Math.min(.5,n*.06):1.15);zone.group.add(m);
  if(!zone.foeDrops){const L=zone.foeDrops=[];zone.onUpdate(dt=>{const P=G.player;for(let i=L.length-1;i>=0;i--){const q=L[i],p=q.m.position;q.t+=dt;const f=zone.floor(p.x,p.z,p.y,.4).y,w=zone.water(p.x,p.z),gy=Math.max(f,w-.08);
      if(q.vy!==null){pv.copy(p);p.x+=q.vx*dt;p.z+=q.vz*dt;if(zone.push(p,.15,.3)||zone.floor(p.x,p.z,p.y,.4).y===-Infinity){p.x=pv.x;p.z=pv.z;}q.vy-=15*dt;p.y+=q.vy*dt;if(p.y<=gy&&q.vy<0){p.y=gy;q.vy=q.vy<-2.5?-q.vy*.35:null;q.vx*=.4;q.vz*=.4;}}else p.y=gy+.05+Math.sin(q.t*3)*.035;
      const dx=P.pos.x-p.x,dz=P.pos.z-p.z,d=Math.hypot(dx,dz),near=Math.abs(P.pos.y+.4-p.y)<1.5;if(q.t>.45&&near&&d<2.1&&P.state!=='down'){const k=Math.min(1,dt*(d<1?14:6));p.x+=dx*k;p.z+=dz*k;}
      q.m.rotation.y+=dt*2.6;q.m.visible=q.t<11||Math.sin(q.t*22)>0;let end=q.t>14;
      if(q.t>.45&&near&&d<.6&&P.state!=='down'){end=true;G.audio.sfx('coin');if(q.kind==='shio'){P.heal(q.n);G.fx.ring(P.pos.x,P.pos.y+.9,P.pos.z,PAL.shio,1.1);}else{G.flags.zeni=(G.flags.zeni||0)+q.n;G.fx.burst(p.x,p.y+.3,p.z,0xe9d3b0,4,2);}}
      if(end){zone.group.remove(q.m);L.splice(i,1);}}});}
  zone.foeDrops.push(q);return q;}
