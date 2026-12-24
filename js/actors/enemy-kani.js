// オオシオマネキ: 片方だけ大きな鋏の蟹。正面は鋏が盾。鋏を引くか受け流すとひっくり返る
import * as THREE from 'three';
import {buildRig,PAL} from '../core/toon.js';
import {Foe,wrap,clamp,ease} from './enemy-core.js';
const KOU=0x8f3f2c,KOU2=0xb5532f,HARA=0xe8d3ae,TSUME=0xefe0c0;
const D={hp:6,radius:.68,height:1.15,sight:10,territory:12,walk:2.1,run:3.3,ring:3.9,zeni:4,fear:.75,color:KOU2,
  attacks:{slam:{wind:1.0,from:.12,to:.24,len:.4,rest:1.25,reach:2.45,arc:.62,range:2.5,step:2.6,heavy:true,track:5,begin:e=>e.dust=0},
    jab:{wind:.62,from:.05,to:.2,len:.34,rest:.8,reach:1.75,arc:.7,range:1.85,step:4.4}}};
/** (dx,dy) の向きに寝かせた節 */
const seg=(a,r,x,y,dx,dy,c)=>{const l=Math.hypot(dx,dy);a.cyl(r*.62,r,l,c,{x:x+dx/2,y:y+dy/2,rz:Math.atan2(-dx,dy),seg:6,shade:.2});};
function rig(){const bones=[{name:'root'},{name:'body',parent:'root',y:.6},{name:'eyeL',parent:'body',x:.17,y:.2,z:.36},{name:'eyeR',parent:'body',x:-.13,y:.2,z:.38},{name:'big',parent:'body',x:-.52,y:.02,z:.3},{name:'claw',parent:'big',x:-.12,y:.02,z:.36},{name:'finger',parent:'claw',y:.13,z:.3},{name:'small',parent:'body',x:.48,y:-.04,z:.36},{name:'pinch',parent:'small',z:.26}];
  for(const s of['L','R'])for(let i=0;i<4;i++)bones.push({name:'leg'+s+i,parent:'body',x:(s==='L'?1:-1)*(.52-.03*Math.abs(i-1.2)),y:-.1,z:.2-i*.2});
  return buildRig(bones,on=>{const b=on('body');
    // 甲羅: 角の立った台形。背に塩の粒とフジツボ、白い波の筋
    b.lathe([[.001,-.2],[.42,-.17],[.62,.0],[.66,.08],[.55,.2],[.3,.28],[.001,.3]],KOU,{sz:.74,seg:10,shade:.42}).lathe([[.001,-.235],[.43,-.205],[.6,-.035]],HARA,{sz:.75,seg:10,shade:.05}).box(.3,.02,.05,0xc79a74,{y:-.232,z:.08}).box(.24,.02,.05,0xc79a74,{y:-.232,z:-.02}).box(.16,.02,.05,0xc79a74,{y:-.232,z:-.12});
    b.cone(.09,.26,KOU2,{x:.64,y:.1,z:.12,rz:-1.2,seg:5}).cone(.09,.26,KOU2,{x:-.64,y:.1,z:.12,rz:1.2,seg:5});for(let i=0;i<5;i++)b.box(.13,.02,.035,TSUME,{x:(i-2)*.15,y:.275-Math.abs(i-2)*.035,z:-.05+Math.abs(i-2)*.06,ry:(i%2?1:-1)*.6,rz:(i-2)*-.22});
    for(const[x,z,r]of[[.3,-.24,.085],[.18,-.32,.06],[-.32,-.2,.07]])b.cyl(r*.5,r,r*1.1,PAL.shio,{x,y:.235,z,seg:7}).cyl(r*.3,r*.3,.02,PAL.sumi,{x,y:.235+r*.55,z,seg:6});
    b.box(.34,.05,.05,HARA,{y:-.03,z:.46}).box(.05,.12,.05,KOU2,{x:.08,y:-.1,z:.44,rz:.2}).box(.05,.12,.05,KOU2,{x:-.08,y:-.1,z:.44,rz:-.2});
    for(const s of['L','R'])on('eye'+s).cyl(.025,.035,.26,KOU2,{y:.13,seg:6}).sph(.062,PAL.sumi,{y:.29,sy:1.25}).sph(.02,PAL.shio,{y:.32,z:.05,x:.015,seg:6});
    on('big').capsule(.1,.24,KOU,{x:-.06,z:.17,rx:1.45,rz:0});
    on('claw').sph(.27,KOU2,{z:.1,sx:.62,sy:.95,sz:1.25,seg:11}).sph(.21,TSUME,{x:.045,z:.22,sx:.7,sy:.92,sz:1.35,seg:10}).cone(.13,.66,TSUME,{y:-.1,z:.66,rx:1.68,sx:.72,seg:7,shade:.1}).cone(.045,.1,PAL.shio,{y:.0,z:.55,seg:5}).cone(.04,.09,PAL.shio,{y:-.02,z:.72,seg:5}).sph(.05,PAL.shio,{x:-.15,y:.12,z:.05}).sph(.036,PAL.shio,{x:-.16,y:.04,z:.18});
    on('finger').cone(.12,.7,TSUME,{y:.05,z:.3,rx:1.5,sx:.7,seg:7,shade:.1}).sph(.1,KOU2,{z:-.02}).cone(.035,.08,PAL.shio,{y:-.05,z:.25,rx:Math.PI,seg:5});
    on('small').capsule(.05,.16,KOU,{z:.12,rx:1.5});on('pinch').sph(.09,KOU2,{sz:1.3,sx:.8}).cone(.035,.18,TSUME,{y:.03,z:.16,rx:1.4,seg:5}).cone(.035,.18,TSUME,{y:-.035,z:.16,rx:1.7,seg:5});
    for(const s of['L','R'])for(let i=0;i<4;i++){const q=s==='L'?1:-1,a=on('leg'+s+i),l=i===1||i===2?1.08:.95;seg(a,.062,0,0,q*.32*l,.2,KOU);a.sph(.062,KOU2,{x:q*.32*l,y:.2,seg:7,hs:5});seg(a,.05,q*.32*l,.2,q*.24*l,-.42,KOU2);seg(a,.03,q*.56*l,-.22,q*.04,-.27,TSUME);}
  });}
export class Kani extends Foe{
  constructor(z,x,y,w,o){super(z,'kani',x,y,w,o,D,rig());this.flip=0;this.worn=0;this.brace=0;this.zig=0;}
  front(h){return Math.abs(wrap(h.dir+Math.PI-this.ry))<1.15;}
  topple(dir,dur=3){this.set('down',dur);this.kick(dir,3.2);this.sqv+=3;this.flash=1;this.G.audio.sfx('thud');this.G.fx.dust(this.pos.x,this.pos.y,this.pos.z,8);this.lostT=0;}
  parried(){this.G.fx.burst(this.pos.x,this.pos.y+1,this.pos.z,0xfff2c8,10);this.topple(this.pa+Math.PI);}
  take(h){if(h.kind==='light')return false;if(this.state==='down'){if(h.kind==='wind'){this.kick(h.dir,5);return true;}if(h.kind==='hook'){this.jolt(h.dir,.5);this.kick(h.dir,-4);return true;}return this.damage(h.dmg,h,{knock:.35});}
    if(h.kind==='wind'){this.kick(h.dir,2.5);this.jolt(h.dir,.4);return'guard';}
    if(h.kind==='hook'){if(this.brace>0){this.jolt(h.dir,.3);return'guard';}this.topple(h.dir+Math.PI);this.tvx+=4;return true;}
    if(this.front(h)){if(h.kind==='heavy'&&!(this.brace>0)&&++this.worn>=2){this.worn=0;this.topple(h.dir,2.2);return true;}this.jolt(h.dir,.3);this.shield=.35;if(['idle','return'].includes(this.state))this.notice();return'guard';}
    return this.damage(h.dmg,h,{knock:.6,stagger:h.kind==='heavy'?.6:.3});}
  recover(s){if(s==='down'){this.brace=2.2;this.sqv-=4;this.G.fx.dust(this.pos.x,this.pos.y,this.pos.z,4);}}
  /** まっすぐ来ず、斜めに横走りする */
  approachMove(dt,s){this.zig-=dt;if(this.zig<0){this.zig=.45+Math.random()*.4;this.side*=-1;}const n=clamp((this.pd-2)/3);this.go(this.pa+this.side*.85*n,s,dt);}
  choose(d){return Math.random()<.62?D.attacks.slam:D.attacks.jab;}
  special(dt){this.brace-=dt;this.shield=(this.shield||0)-dt;if(this.state==='act'&&this.atk.heavy&&this.t>.15&&!this.dust){this.dust=1;const a=this.ry,x=this.pos.x+Math.sin(a)*1.7,z=this.pos.z+Math.cos(a)*1.7;this.G.fx.dust(x,this.pos.y,z,9);this.G.fx.ring(x,this.pos.y+.08,z,PAL.shio,1.5,.35,true);this.G.audio.sfx('thud');this.G.cam.kick(.12);}
    if(this.state==='circle'||this.state==='idle')if(Math.random()<dt*2.5)this.G.fx.spawn(this.pos.x+Math.sin(this.ry)*.45,this.pos.y+.55,this.pos.z+Math.cos(this.ry)*.45,0,.4,0,.035,.8,PAL.shio,-.5);}
  pose(dt){const k=1-Math.exp(-dt*12),f=1-Math.exp(-dt*36),s=this.state,c=this.clock,A=this.atk,w=Math.min(1,this.speed/1.4),ph=this.phase*5.2;let y=-.03+Math.sin(c*2.2)*.012,rx=.02,ry=0,rz=0,q=k,big=[-.12,.75,0],cl=[0,.35,0],fi=-.12+Math.sin(c*1.7)*.05,sm=[Math.sin(c*3.1)*.12,-.35,0],eye=0,legs=1;
    if(s==='idle'){const wv=Math.max(0,Math.sin(c*1.15));big=[-.9*wv-.05,.5,-.2*wv];fi=-.35*wv;y+=.05*wv;}
    if(this.shield>0){big=[-.35,1.0,0];cl=[0,.45,0];q=f;rx=-.12;}
    if(s==='notice'){y=.12;big=[-1.1,.1,.2];fi=-.6;eye=-.2;}
    else if(s==='wind'){const e=ease(this.tele*1.45),sh=Math.sin(c*55)*.035*this.tele;if(A.heavy){big=[-1.75*e+sh,.35,-.1];cl=[-.25*e,.1,0];fi=-.75*e;rx=-.4*e;y=.1*e;ry=.25*e;}else{big=[-.1,1.15,0];sm=[-.25,.75*e,0];ry=-.75*e;rx=.1;y=-.12*e;}}
    else if(s==='act'){q=f;if(A.heavy){big=[.38,.35,0];cl=[.12,.05,0];fi=.02;rx=.3;y=-.12;}else{ry=.75;sm=[0,-.2,0];big=[-.2,.2,0];cl=[0,-.1,0];rx=.12;y=-.06;}}
    else if(s==='rest'){const e=1-ease((this.t/this.dur-.7)/.3);if(A.heavy){big=[.36*e-.1*(1-e)+Math.sin(c*22)*.05*e,.35+.4*(1-e),0];cl=[.12*e,.1,0];rx=.26*e;y=-.1*e+Math.sin(c*22)*.012*e;}else rx=.08;}
    else if(s==='stagger'){rx=-.3;y=.06;big=[-.7,-.2,.3];q=f;eye=.4;}
    else if(s==='dazed'){rx=Math.sin(c*6)*.12;rz=Math.cos(c*6)*.15;eye=.5;big=[.3,.1,0];}
    // ひっくり返り: 腹を上に、足をばたつかせる
    let fg=s==='down'?1:0;if(s==='down'&&this.t>this.dur-.38)fg=0;if(s==='die')fg=this.flip;const fv=fg>this.flip?4.6:3.6;this.flip=clamp(this.flip+Math.sign(fg-this.flip)*Math.min(Math.abs(fg-this.flip),dt*fv));const F=ease(this.flip);
    if(F>.01){y+=Math.sin(F*Math.PI)*.55-.3*F;rx=-Math.PI*F;rz=Math.sin(c*7)*.13*F;big=[-.5+Math.sin(c*8)*.3,-.5,0];fi=-.4+Math.sin(c*13)*.3;sm=[Math.sin(c*11)*.6,-.6,0];eye=.7;legs=1-F;q=1;}
    this.at('body',0,y,0,F>.01?1:q);this.j('body',rx,ry,rz,q);this.j('big',...big,Math.min(q,F>.01?.3:1));this.j('claw',...cl,Math.min(q,.6));this.j('finger',fi,0,0,Math.min(q,.6));this.j('small',...sm,Math.min(q,.6));this.j('eyeL',eye+Math.sin(c*2)*.06,0,-.12,k);this.j('eyeR',eye+Math.cos(c*1.7)*.06,0,.12,k);
    for(let i=0;i<4;i++)for(const S of['L','R']){const g=S==='L'?1:-1,p=ph+i*1.9+(S==='R'?1.4:0),thr=Math.sin(c*15+i*1.7+g)*.45*(1-legs);this.j('leg'+S+i,Math.sin(p)*.12*w*legs,g*((i-1.4)*.28+Math.cos(p)*.22*w*legs)*1,g*(Math.max(0,Math.sin(p))*.38*w*legs+(1-legs)*.35+thr-(y+.03)*.35*legs),.5);}}
}
