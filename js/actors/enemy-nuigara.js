// ヌイガラ: 塩砂が人の背丈に固まった殻。割れると柔らかい芯が出る。水をかぶると溶ける
import {buildRig,PAL} from '../core/toon.js';
import {Foe,clamp,ease} from './enemy-core.js';
const SUNA=0xcdb88c,SUNA2=0xb39a6c,SHIN=0x5d7183,SHIN2=0x9fb0b4,KAKU=0xd0502c,SHELL=['sBody','sHead','sArmL','sArmR','sHip'];
const D={hp:4,radius:.48,height:1.6,sight:9.5,territory:13,walk:1.25,run:2.7,ring:3.6,zeni:2,fear:.12,color:SUNA,
  attacks:{fall:{wind:.8,from:.1,to:.3,len:.42,rest:.95,reach:1.95,arc:.75,range:2.1,step:4.2},
    sweep:{wind:.68,from:.06,to:.3,len:.4,rest:.85,reach:1.85,arc:1.5,range:1.75,step:1.6}}};
function rig(){return buildRig([{name:'root'},{name:'hip',parent:'root',y:.5},{name:'body',parent:'hip',y:.12},{name:'head',parent:'body',y:.68,z:.13},{name:'armL',parent:'body',x:.33,y:.42},{name:'foreL',parent:'armL',y:-.34},{name:'armR',parent:'body',x:-.36,y:.36},{name:'foreR',parent:'armR',y:-.34},{name:'legL',parent:'hip',x:.18,y:-.04},{name:'legR',parent:'hip',x:-.18,y:-.04},
  {name:'sBody',parent:'body',y:.28},{name:'sHead',parent:'head',y:.08},{name:'sArmL',parent:'foreL',y:-.12},{name:'sArmR',parent:'foreR',y:-.14},{name:'sHip',parent:'hip'}],on=>{
  // 芯: 濡れた泥のような、顔のない柔らかい体。胸に赤い核がひとつ
  on('hip').sph(.17,SHIN,{sy:.95});on('body').lathe([[.001,-.08],[.15,-.02],[.19,.14],[.15,.36],[.08,.5],[.001,.55]],SHIN,{seg:9,sz:.85,shade:.35}).sph(.085,KAKU,{y:.24,z:.125,shade:-.3,seg:9}).cyl(.105,.105,.03,SHIN2,{y:.24,z:.118,rx:Math.PI/2,seg:9});
  on('head').lathe([[.001,-.1],[.1,-.05],[.13,.05],[.09,.17],[.035,.27],[.001,.33]],SHIN,{seg:8,rx:.5,shade:-.2}).sph(.03,SHIN2,{x:.05,y:-.08,z:.05,sy:1.8}).sph(.022,SHIN2,{x:-.04,y:-.1,z:.03,sy:2});
  for(const s of['L','R']){on('arm'+s).capsule(.055,.24,SHIN,{y:-.16});on('fore'+s).cone(.075,.46,SHIN,{y:-.16,seg:7,shade:-.25}).sph(.085,SHIN2,{y:-.36,sy:1.2});on('leg'+s).cyl(.07,.13,.42,SHIN,{y:-.22,seg:8,shade:-.2}).cyl(.13,.17,.05,SHIN2,{y:-.43,seg:9});}
  // 殻: 潮の跡が層になった砂の塊。胸に縦の裂け目、背に塩の柱
  const b=on('sBody');b.rock(.42,SUNA,{y:.03,sy:1.12,sz:.86,seed:3,shade:.4}).cyl(.4,.435,.07,SUNA2,{y:-.12,seg:9,sz:.88}).cyl(.35,.4,.055,0xe6d9b6,{y:.2,seg:9,sz:.9,rz:.06}).rock(.2,SUNA,{x:.33,y:.17,seed:5}).rock(.23,SUNA2,{x:-.35,y:.14,seed:8});
  b.box(.055,.44,.05,KAKU,{y:.06,z:.375,rz:.1}).box(.04,.2,.05,KAKU,{x:.05,y:-.07,z:.38,rz:-.7}).box(.035,.17,.05,KAKU,{x:-.05,y:.16,z:.37,rz:.8});
  for(const[x,y,z,h,rx,rz]of[[.05,.33,-.28,.42,-.6,-.1],[-.17,.24,-.32,.32,-.85,.35],[.24,.2,-.27,.27,-.8,-.5],[-.38,.42,-.05,.26,-.1,.45],[.02,.08,-.38,.24,-1.2,0]])b.cyl(.03,.085,h*1.25,PAL.shio,{x,y,z,rx,rz,seg:6,shade:.28});
  on('sHead').rock(.235,SUNA,{y:.02,sy:1.08,seed:2,shade:.35}).cyl(.225,.24,.05,SUNA2,{y:.1,seg:8,rz:-.12}).box(.045,.2,.05,PAL.sumi,{y:-.01,z:.195,rz:.12}).cyl(.022,.06,.2,PAL.shio,{x:.1,y:.23,z:-.06,rz:-.5,seg:6}).cyl(.02,.055,.15,PAL.shio,{x:-.07,y:.24,z:-.08,rz:.4,seg:6});
  on('sArmL').rock(.165,SUNA,{y:.12,sy:1.25,seed:4}).rock(.215,SUNA2,{y:-.13,seed:6,shade:.35}).cyl(.022,.06,.2,PAL.shio,{x:.13,y:-.03,rz:-1,seg:6});
  on('sArmR').rock(.175,SUNA,{y:.13,sy:1.2,seed:7}).rock(.25,SUNA2,{y:-.12,seed:9,shade:.35}).cyl(.022,.065,.24,PAL.shio,{x:-.15,y:.02,rz:1,seg:6}).cyl(.02,.055,.18,PAL.shio,{x:-.12,y:-.14,rz:1.4,seg:6});
  on('sHip').rock(.33,SUNA2,{y:-.07,sy:.72,seed:11,shade:.45});for(const x of[-.18,.18])on('sHip').cyl(.12,.17,.3,SUNA,{x,y:-.3,seg:7,shade:.4});});}
export class Nuigara extends Foe{
  constructor(z,x,y,w,o){super(z,'nuigara',x,y,w,o,D,rig());this.shell=!o.bare;this.crack=0;this.melt=0;this.bareT=0;this.deep=0;this.sk=this.shell?1:0;if(o.asleep)this.bury=1;else this.bury=0;}
  get soaked(){return this.wet>.1;}
  peel(dir){if(!this.shell)return;this.shell=false;this.bareT=0;this.crack=0;const G=this.G,p=this.pos;for(let i=0;i<3;i++)G.fx.burst(p.x,p.y+.4+i*.45,p.z,[SUNA,PAL.shio,SUNA2][i],10,4.5);G.fx.dust(p.x,p.y,p.z,8);G.audio.sfx('hitHeavy');G.audio.sfx('thud');}
  take(h){if(h.kind==='light')return false;const heavy=h.kind==='heavy',G=this.G;
    if(h.kind==='wind'){this.kick(h.dir,this.shell?3:7);this.jolt(h.dir,.6);if(!this.shell)this.set('stagger',.7);return true;}
    if(this.shell){if(heavy||h.kind==='hook'){this.peel(h.dir);this.jolt(h.dir,1.5);this.kick(h.dir,h.kind==='hook'?-3.2:4.5);this.set('dazed',1.7);this.lostT=0;return true;}
      this.crack++;this.jolt(h.dir,.35);G.fx.burst(this.pos.x,this.pos.y+1,this.pos.z,SUNA,4,2.5);if(['idle','return'].includes(this.state))this.notice();if(this.melt>.5){this.peel(h.dir);this.set('stagger',.6);return true;}return'guard';}
    if(h.kind==='hook'){this.jolt(h.dir,1);this.kick(h.dir,-6);this.set('stagger',.8);return true;}
    G.fx.burst(this.pos.x,this.pos.y+.8,this.pos.z,SHIN2,5,3);return this.damage(h.dmg*(this.melt>.5?2:1),h);}
  parried(A){super.parried(A);if(this.shell)this.crack=2;}
  special(dt){const G=this.G,p=this.pos,w=this.wet;this.bareT+=dt;
    // 水に浸かると溶ける。深ければそのまま崩れて消える
    this.melt=clamp(this.melt+(w>.1?dt/(w>.6?1.1:2.2):-dt/6));if(w>.1&&Math.random()<dt*14)G.fx.spawn(p.x+(Math.random()-.5)*.8,p.y+w+.02,p.z+(Math.random()-.5)*.8,0,.5,0,.05,.6,SUNA,-.2);
    if(this.melt>=1){if(this.shell){this.peel();this.set('stagger',.8);}this.deep+=dt*(w>.6?1:.35);if(this.deep>5){this.how='melt';return this.die('melt');}}else this.deep=Math.max(0,this.deep-dt);
    // 放っておくと砂を寄せて殻を戻す
    if(!this.shell&&this.o.reshell!==false&&!this.o.bare&&this.melt<.05&&this.bareT>11&&!this.attacking&&!this.stunned){if(this.bareT>12.4){this.shell=true;this.sqv+=3;G.audio.sfx('thud');G.fx.dust(p.x,p.y,p.z,6);}else if(Math.random()<dt*30){const a=Math.random()*6.28;G.fx.spawn(p.x+Math.sin(a)*1.3,p.y+.1,p.z+Math.cos(a)*1.3,-Math.sin(a)*2.2,1.4,-Math.cos(a)*2.2,.07,.55,SUNA,0);}}
    this.sk+=((this.shell?1:0)-this.sk)*Math.min(1,dt*(this.shell?5:40));for(const n of SHELL)this.B[n].scale.setScalar(Math.max(.001,this.sk*(1-this.melt*.35)));
    this.bury+=((this.o.asleep?1:0)-this.bury)*Math.min(1,dt*7);}
  approachMove(dt,s){this.go(this.pa,s*(1-.5*this.melt)*(this.shell?1:1.12),dt);}
  choose(d){return d<3&&Math.random()<.45?D.attacks.sweep:D.attacks.fall;}
  mayAttack(){return super.mayAttack()&&!(this.bareT>11&&!this.shell);}
  pose(dt){const k=1-Math.exp(-dt*11),f=1-Math.exp(-dt*32),s=this.state,c=this.clock,w=Math.min(1,this.speed/1.6),ph=this.phase*4.4,st=Math.sin(ph)*.55*w,A=this.atk,m=this.melt;
    this.grow=1-m*.12;let hy=-.02+Math.abs(Math.cos(ph))*.05*w-m*.08-this.bury*.42,bx=.14+m*.25,bz=Math.sin(ph)*.13*w,by=0,hx=-.05,hz=Math.sin(c*1.3)*.07,aL=[-.15-st*.7,0,.22],aR=[-.15+st*.7,0,-.26],fL=-.35,fR=-.4,q=k,hyw=0;
    if(this.bury>.02){bx+=this.bury*1.1;aL=[-.9,0,.1];aR=[-.9,0,-.1];}
    if(s==='notice'){bx=-.2;hx=-.35;aL=[-.1,0,.75];aR=[-.1,0,-.75];}
    else if(s==='circle'){bx=.22;aL=[-.55+st*.3,0,.35];aR=[-.55-st*.3,0,-.35];fL=fR=-.9;}
    else if(s==='wind'){const e=ease(this.tele*1.5),sh=Math.sin(c*60)*.03*this.tele;if(A===D.attacks.fall){bx=-.5*e;hx=-.25*e;aL=[-2.75*e,0,.25+sh];aR=[-2.75*e,0,-.25+sh];fL=fR=-.55;hy+=.06*e;}else{by=-.95*e;bx=.12;aL=[-1.1*e,0,.3];aR=[-.9*e,0,-1.45*e+sh];fL=-1;fR=-.25;}}
    else if(s==='act'){q=f;if(A===D.attacks.fall){bx=1.05;hx=-.3;aL=[-1.15,0,.12];aR=[-1.15,0,-.12];fL=fR=-.1;hy-=.12;}else{by=1.15;bx=.35;aL=[.5,0,.7];aR=[-1.4,0,.55];fL=-.5;fR=-.12;}}
    else if(s==='rest'){const e=1-ease((this.t/this.dur-.55)/.45);bx=.9*e+.14;aL=[-.75*e,0,.15];aR=[-.75*e,0,-.15];fL=fR=-.2;hy-=.1*e;hx=.3*e;}
    else if(s==='stagger'){bx=-.45;hx=-.45;aL=[.5,0,.8];aR=[.5,0,-.8];q=f;}
    else if(s==='dazed'){bx=-.12+Math.sin(c*5)*.14;bz=Math.cos(c*5)*.2;hx=.35;hz=Math.sin(c*5+1)*.4;aL=[.15,0,.35];aR=[.15,0,-.35];fL=fR=-.1;hy-=.1;}
    else if(s==='die'){bx=-.3;aL=[-.4,0,1.5];aR=[-.4,0,-1.5];q=f;}
    else if(!this.shell&&this.bareT>11){bx=.7;aL=[-1.2,0,-.4];aR=[-1.2,0,.4];fL=fR=-1.2;hy-=.15;}
    this.at('hip',0,hy,0,q);this.j('body',bx,by,bz,q);this.j('head',hx,-by*.5,hz,q);this.j('armL',...aL,q);this.j('armR',...aR,q);this.j('foreL',fL,0,0,q);this.j('foreR',fR,0,0,q);const lunge=s==='act'?.5:0;this.j('legL',st-lunge,0,.05,q);this.j('legR',-st+lunge,0,-.05,q);}
}
