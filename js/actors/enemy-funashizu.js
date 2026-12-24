// フナシズ: 割れた舟の殻をかぶった亡者。叩いても手応えが薄い。自分の音と合うと鎮まる
import * as THREE from 'three';
import {buildRig,PAL,toonMat,OUT} from '../core/toon.js';
import {Foe,clamp,ease} from './enemy-core.js';
const NUNO=0x5f86a3,NUNO2=0x9fbccb,FUNE=0x5b4a3e,FUNE2=0x7a6450;
const D={hp:3,radius:.45,height:1.95,sight:10,territory:14,walk:1.35,run:2.3,ring:4.3,zeni:3,hover:.12,floats:true,swims:true,cry:'open',color:NUNO2,
  attacks:{reachout:{wind:.85,from:.08,to:.32,len:.46,rest:1.0,reach:2.2,arc:.8,range:2.3,step:2.6},
    pool:{wind:.55,len:1.35,from:0,to:0,rest:1.0,range:8,reach:1.05,arc:9,tick:(e,dt)=>e.pool(dt),begin:e=>e.poolStart(),sfx:'splash'}}};
function rig(){return buildRig([{name:'root'},{name:'body',parent:'root',y:1.0},{name:'hull',parent:'body',y:.1,z:-.1},{name:'head',parent:'body',y:.42,z:.06},{name:'armL',parent:'body',x:.25,y:.27,z:.05},{name:'foreL',parent:'armL',y:-.38},{name:'armR',parent:'body',x:-.25,y:.27,z:.05},{name:'foreR',parent:'armR',y:-.38},{name:'c1',parent:'body',y:-.2},{name:'c2',parent:'c1',y:-.27},{name:'c3',parent:'c2',y:-.25}],on=>{
  // 背に負った、縦に立つ割れ舟
  const pts=[[.27,-.78],[.4,-.35],[.45,.1],[.36,.55],[.16,.9],[.03,1.06]],h=on('hull');h.geo(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),9,Math.PI*.52,Math.PI*.96),FUNE,{shade:.4});
  for(const[y,r]of[[-.42,.4],[.08,.46],[.5,.385]])h.geo(new THREE.TorusGeometry(r,.026,5,10,Math.PI),FUNE2,{y,rx:-Math.PI/2,rz:0,sy:1});
  h.box(.07,.42,.05,FUNE2,{y:.93,z:-.06,rx:.16}).cone(.07,.34,FUNE,{x:.3,y:-.86,z:-.16,rx:Math.PI,seg:4}).cone(.06,.22,FUNE,{x:-.12,y:-.83,z:-.27,rx:Math.PI,seg:4}).cone(.05,.28,FUNE2,{x:-.31,y:-.85,z:-.08,rx:Math.PI,seg:4}).sph(.04,PAL.shio,{x:.36,y:.3,z:-.2}).sph(.055,PAL.shio,{x:.3,y:.18,z:-.32}).sph(.04,PAL.shio,{x:-.33,y:-.1,z:-.3});
  // 濡れた布の体と、縄
  on('body').lathe([[.001,-.3],[.2,-.27],[.235,.0],[.21,.22],[.1,.34],[.001,.36]],NUNO,{sz:.75,shade:.3}).cyl(.225,.23,.035,PAL.wara,{y:-.06,sz:.78,rz:.12}).cyl(.215,.22,.035,PAL.wara,{y:.06,sz:.78,rz:-.16}).capsule(.022,.2,PAL.wara,{x:.12,y:-.2,z:.17,rz:.15});
  // 顔は船板。節穴がひとつ、灯のように光る
  on('head').sph(.17,NUNO,{y:.1,z:-.04,sy:1.1}).box(.21,.32,.045,FUNE2,{y:.09,z:.13,rz:.05,shade:.35}).box(.015,.3,.05,FUNE,{x:.045,y:.09,z:.132,rz:.05}).cyl(.055,.055,.05,PAL.sumi,{y:.13,z:.137,x:-.03,rx:Math.PI/2,seg:9}).cyl(.034,.034,.056,0xf6e7a8,{y:.13,z:.14,x:-.03,rx:Math.PI/2,seg:8,shade:0}).box(.13,.03,.05,FUNE,{y:-.02,z:.135,rz:-.1});
  for(const s of['L','R']){const q=s==='L'?1:-1;on('arm'+s).capsule(.05,.28,NUNO,{y:-.17}).cyl(.055,.12,.24,NUNO2,{y:-.22,seg:8});const a=on('fore'+s);a.capsule(.034,.3,NUNO2,{y:-.18});for(let i=-1;i<2;i++)a.capsule(.017,.12,NUNO2,{x:i*.035,y:-.44+Math.abs(i)*.02,z:.01,rz:i*.2,seg:6});}
  on('c1').cyl(.21,.25,.3,NUNO,{y:-.1,sz:.78,seg:9});on('c2').cyl(.23,.17,.3,NUNO,{y:-.1,sz:.75,seg:9}).cone(.06,.3,NUNO2,{x:.15,y:-.28,rx:Math.PI,seg:5});on('c3').cone(.165,.5,NUNO2,{y:-.16,rx:Math.PI,sz:.72,seg:8,shade:-.2}).cone(.05,.3,NUNO2,{x:-.13,y:-.14,rx:Math.PI,rz:-.2,seg:5});
 },{mat:toonMat({side:THREE.DoubleSide})});}
export class Funashizu extends Foe{
  constructor(z,x,y,w,o){super(z,'funashizu',x,y,w,o,D,rig());this.solid=false;this.lull=0;this.lit=0;this.begT=0;this.anger=0;this.tone=o.tone??(Math.random()<.5?.16+Math.random()*.2:.64+Math.random()*.22);
    this.res={pos:this.pos,r:o.hearing||8,tone:this.tone,enabled:()=>!this.dead,onResonate:()=>this.calm(),foe:this};z.resonators.push(this.res);
    if(o.hishaku){const G=z.G;this.int={pos:this.pos,r:2.6,label:'柄杓を渡す',enabled:()=>!this.dead&&!this.stunned&&(o.canGive?!!o.canGive(this):(G.flags.hishaku||0)>0),act:()=>this.give()};z.interact.push(this.int);}}
  cleanup(){const Z=this.zone;for(const[a,q]of[[Z.resonators,this.res],[Z.interact,this.int]]){const i=a.indexOf(q);if(i>=0)a.splice(i,1);}}
  /** 柄杓を渡す。onGive が false を返すと怒る。なければ G.flags.hishaku を1つ使う */
  async give(){if(this.dead||this.giving)return;this.giving=true;let r=true;try{if(this.o.onGive)r=await this.o.onGive(this);else this.G.flags.hishaku--;}finally{this.giving=false;}if(this.dead)return;if(r===false){this.anger=9;this.begT=0;this.sqv+=4;this.tvx-=6;this.G.audio.sfx('open');this.set('circle');this.wait=.6;}else this.calm();}
  calm(){if(this.dead)return;const G=this.G,p=this.pos;this.die('calm');G.audio.sfx('resonate');G.fx.ring(p.x,p.y+1,p.z,0x9fd8e0,2.4,.9);this.rig.mat.transparent=true;this.rig.mat.needsUpdate=true;}
  /** 笛を聞いている: 音の近さ 0..1 */
  get hearing(){const P=this.P;if(P.state!=='flute')return 0;if(P.res===this.res)return clamp(1-Math.abs(P.pitch-this.tone)/.3,.15,1);const o=P.res?.foe;return o&&!o.dead&&Math.abs(P.pitch-o.tone)<.25?.35:this.pd<7?.15:0;}
  get begging(){return this.o.hishaku&&this.anger<=0;}
  /** 吹きはじめの3.5秒と、だれかの音に近い間は、亡者はみな手を止める */
  quiet(){return this.lull>.35||this.P.state==='flute'&&this.P.t<3.5||this.giving||this.hearing>.3;}
  take(h){const k=h.kind;if(k==='light'){this.lit=4.5;this.jolt(h.dir,.7);this.stun(1.3);return true;}if(k==='wind'){this.kick(h.dir,8);this.jolt(h.dir,.8);this.set('stagger',.6);return true;}
    if(this.o.hishaku)this.anger=Math.max(this.anger,5);if(k==='hook'){this.jolt(h.dir,.6);this.kick(h.dir,-4);if(this.lit>0)this.set('stagger',.7);else if(this.state==='idle')this.notice();return true;}
    const solid=this.lit>0||this.stunned&&this.state==='dazed';for(let i=0;i<5;i++)this.G.fx.spawn(this.pos.x,this.pos.y+1.1,this.pos.z,(Math.random()-.5)*3,1+Math.random()*2,(Math.random()-.5)*3,.05,.5,NUNO2);
    return this.damage(solid?h.dmg:h.dmg*.25,h,solid?{}:{stagger:k==='heavy'?.4:0,knock:.5});}
  parried(A){super.parried(A);}
  special(dt){this.lit-=dt;if(!this.giving)this.anger-=dt;const h=this.hearing;this.lull+=((h>.55?h:h*.6)-this.lull)*Math.min(1,dt*(h>this.lull?5:1.1));this.lift=Math.sin(this.clock*1.5)*.07+(this.stunned?-.12:0);if(this.lull>.3){this.vx*=1-Math.min(1,dt*8*this.lull);this.vz*=1-Math.min(1,dt*8*this.lull);}
    if(Math.random()<dt*5)this.G.fx.spawn(this.pos.x+(Math.random()-.5)*.5,this.pos.y+.35,this.pos.z+(Math.random()-.5)*.5,0,-.2,0,.032,.5,NUNO2,4);
    if(this.begging&&this.state==='circle'&&this.pd<D.ring)this.begT+=dt;}
  /** 求める型は、手の届く所まで来て待つ。待ちきれなくなると一度だけ手を出す */
  circle(dt,dist){if(!this.begging)return super.circle(dt,dist);this.turn(this.pa,6,dt);if(dist>D.ring+3)return this.set('chase');if(dist>2.1)this.go(this.pa,D.walk*.8,dt);else if(dist<1.5)this.go(this.pa+Math.PI,D.walk*.7,dt);else this.halt(dt);if(this.begT>(this.o.patience??8)&&!this.quiet()){this.begT=0;this.wait=-1;this.anger=1.6;super.circle(dt,dist);if(this.state!=='approach')this.anger=.8;}}
  mayAttack(){return super.mayAttack()&&!this.begging;}
  choose(d){return d>3.1&&Math.random()<.5&&this.P.grounded?D.attacks.pool:D.attacks.reachout;}
  /** 足元に渦の輪→一拍おいて水が噴く */
  poolStart(){const P=this.P.pos;this.px=P.x+this.P.vel.x*.12;this.pz=P.z+this.P.vel.z*.12;this.py=P.y;this.pn=0;}
  pool(dt){const G=this.G,t=this.t,x=this.px,y=this.py+.07,z=this.pz;if(t>=this.pn*.2&&t<.9){this.pn++;G.fx.ring(x,y,z,t<.6?0x6f93b8:0xf7f4ea,1.15,.34,true);for(let i=0;i<4;i++){const a=t*7+i*1.57;G.fx.spawn(x+Math.sin(a)*1,y,z+Math.cos(a)*1,-Math.sin(a)*1.4,.4,-Math.cos(a)*1.4,.045,.5,NUNO2,0);}}
    if(t>=.95&&!this.struck){this.struck=true;for(let i=0;i<26;i++){const a=Math.random()*6.28,r=Math.random()*.6;G.fx.spawn(x+Math.sin(a)*r,y,z+Math.cos(a)*r,Math.sin(a)*1.1,4+Math.random()*4.5,Math.cos(a)*1.1,.07+Math.random()*.05,.75,i%3?NUNO2:PAL.shio,11);}G.fx.ring(x,y,z,PAL.shio,1.7,.4,true);G.audio.sfx('splash');const p=this.P.pos;if(Math.hypot(p.x-x,p.z-z)<1.2&&Math.abs(p.y-this.py)<1.3)this.P.hurt(this.o.power||1,{x,y,z},{heavy:true,noParry:true});}}
  dying(dt){if(this.how!=='calm')return super.dying(dt);const k=this.t/1.9;this.pos.y+=dt*(.25+k*1.1);this.tx=-.12*ease(k*2);const m=this.rig.mat;m.opacity=1-ease((k-.25)/.75);const ol=this.rig.group.children.find(q=>q.isSkinnedMesh&&q!==this.rig.mesh);if(ol)ol.visible=k<.2;const s=this.scale;this.obj.scale.set(s*(1-k*.25),s*(1+k*.2),s*(1-k*.25));if(Math.random()<dt*26)this.G.fx.spawn(this.pos.x+(Math.random()-.5)*.8,this.pos.y+Math.random()*1.6,this.pos.z+(Math.random()-.5)*.8,0,.9,0,.045,1.1,Math.random()<.4?0xf6e7a8:NUNO2,-.4);if(k>=1)this.remove();}
  tint(dt){super.tint(dt);const m=this.rig.mat.emissive;if(this.lit>0){m.r+=.2;m.g+=.16;m.b+=.05;}if(this.lull>.05){const q=this.lull*(.22+.1*Math.sin(this.clock*4));m.g+=q*.8;m.b+=q;}if(this.how==='calm'){m.r+=.12;m.g+=.2;m.b+=.24;}}
  pose(dt){const k=1-Math.exp(-dt*7),f=1-Math.exp(-dt*26),c=this.clock,s=this.state,A=this.atk,sp=clamp(this.speed*.16,0,.45),L=this.lull;let q=k,b=[.12+sp,0,Math.sin(c*1.1)*.05],h=[-.05,0,Math.sin(c*.9)*.1],aL=[-.35+Math.sin(c*1.4)*.1,0,.18],aR=[-.35+Math.cos(c*1.3)*.1,0,-.18],fL=-.45,fR=-.45,hu=[.05,0,0];
    if(this.begging&&['circle','chase'].includes(s)){aR=[-1.45+Math.sin(c*2.4)*.1,0,.12];fR=-.12;aL=[-.95,0,.05];fL=-.7;b[0]=.3;h=[.05,0,.28+Math.sin(c*1.6)*.12];}
    if(s==='notice'){b[0]=-.15;h[0]=-.3;aL=[-.2,0,.7];aR=[-.2,0,-.7];}
    else if(s==='wind'){const e=ease(this.tele*1.4);if(A===D.attacks.pool){aL=[-2.6*e,0,.5];aR=[-2.6*e,0,-.5];fL=fR=-.3;b[0]=-.25*e;}else{b=[-.3*e,-.55*e,0];aR=[1.0*e,0,-.55*e];fR=-1.2*e;aL=[-1.2*e,0,.2];hu=[-.12*e,0,0];}}
    else if(s==='act'){if(A===D.attacks.pool){const dn=this.t>.9;aL=[dn?-.7:-1.35,0,.25];aR=[dn?-.7:-1.35,0,-.25];fL=fR=dn?-.1:-.25+Math.sin(c*20)*.06;b[0]=dn?.45:.15;}else{q=f;b=[.55,.6,0];aR=[-1.65,0,.1];fR=0;aL=[.4,0,.4];}}
    else if(s==='rest'){b[0]=.42;h[0]=.3;aL=[-.1,0,.1];aR=[-.2,0,-.1];}
    else if(s==='stagger'){q=f;b[0]=-.4;h[0]=-.35;aL=[.6,0,.6];aR=[.6,0,-.6];}
    else if(s==='dazed'){b=[.2+Math.sin(c*4)*.1,0,Math.cos(c*4)*.16];h=[.4,0,Math.sin(c*4)*.35];aL=[.1,0,.2];aR=[.1,0,-.2];fL=fR=-.1;}
    else if(s==='die'&&this.how==='calm'){b[0]=-.1;h[0]=-.45;aL=[-.5,0,.5];aR=[-.5,0,-.5];hu=[-.3,0,0];}
    if(L>.1&&!this.dead){const e=L;b[2]+=Math.sin(c*2.2)*.16*e;h=[.18*e,0,Math.sin(c*2.2+.5)*.3*e];aL=[-.25,0,.15];aR=[-.25,0,-.15];}
    this.j('body',...b,q);this.j('head',...h,q);this.j('hull',...hu,q);this.j('armL',...aL,q);this.j('armR',...aR,q);this.j('foreL',fL,0,0,q);this.j('foreR',fR,0,0,q);this.j('c1',sp*1.3+Math.sin(c*2)*.1,0,Math.sin(c*1.7)*.08,k);this.j('c2',sp+Math.sin(c*2-.8)*.17,0,Math.sin(c*1.7-.8)*.14,k);this.j('c3',sp+Math.sin(c*2-1.6)*.26,0,Math.sin(c*1.7-1.6)*.24,k);}
}
