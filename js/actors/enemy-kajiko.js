// カジコ: 浮いて漂う炉の火の粉。割れた鉄滓の間に白い火。風で飛び、ぶつかると消える
import * as THREE from 'three';
import {buildRig,PAL} from '../core/toon.js';
import {Foe,wrap,ease,clamp} from './enemy-core.js';
const SLAG=0x573a36,SLAG2=0x8a4a38,HI=0xf08a2c,HI2=0xffd27a,AKA=0xc9431f;
const D={hp:2,radius:.42,height:.85,sight:10.5,territory:13,walk:2.3,run:3.9,ring:4.1,zeni:1,hover:.85,cry:'swing',color:HI,
  attacks:{dash:{wind:.75,from:.02,to:.5,len:.52,rest:1.15,reach:.85,arc:9,range:4.6,step:9.4,top:2.2,through:true,track:9}}};
function rig(){return buildRig([{name:'root'},{name:'core',parent:'root',y:.36},{name:'up',parent:'core',y:.045},{name:'lo',parent:'core',y:-.045},{name:'f1',parent:'core',y:.1,z:-.1},{name:'f2',parent:'f1',y:.2,z:-.1},{name:'f3',parent:'f2',y:.17,z:-.07},{name:'bit',parent:'core'}],on=>{
  on('core').sph(.17,HI2,{seg:10,shade:0}).sph(.235,HI,{seg:12,sy:.6,shade:0});
  on('up').rock(.255,SLAG,{y:.115,sy:.62,seed:4,shade:-.25}).rock(.13,SLAG2,{x:.13,y:.2,z:-.02,seed:2}).cone(.05,.17,SLAG2,{x:-.12,y:.25,rz:.5,seg:5}).box(.16,.02,.02,HI,{y:.16,z:.225,rz:.35,shade:0}).box(.1,.02,.02,HI,{x:.07,y:.21,z:.19,rz:-.7,shade:0});
  on('lo').rock(.225,SLAG,{y:-.12,sy:.58,seed:7,shade:.1}).cone(.045,.13,SLAG2,{x:.08,y:-.27,rx:Math.PI,seg:5}).box(.12,.02,.02,HI,{x:-.03,y:-.15,z:.195,rz:-.4,shade:0});
  on('f1').cone(.21,.42,AKA,{y:.15,seg:7,shade:-.3}).cone(.145,.34,HI,{y:.13,z:.07,seg:7,shade:0});on('f2').cone(.15,.36,HI,{y:.1,seg:6,shade:-.2});on('f3').cone(.085,.3,HI2,{y:.09,seg:5,shade:0});
  const B=on('bit');for(let i=0;i<4;i++){const a=i*1.57+.4;B.rock(.05+.012*(i%2),i%2?HI:SLAG2,{x:Math.sin(a)*.43,y:(i%3-1)*.1,z:Math.cos(a)*.43,seed:i+1,detail:0});}
 },{mat:new THREE.MeshBasicMaterial({vertexColors:true})});}
export class Kajiko extends Foe{
  constructor(z,x,y,w,o){super(z,'kajiko',x,y,w,o,D,rig());this.solid=false;this.grow=1.22;this.obj.children.forEach(m=>{if(m.isMesh)m.castShadow=false;});this.heat=1;this.openK=0;}
  /** 吹き飛ぶ。壁・仲間・水に当たると砕けて消える */
  blow(dir,s=13,dur=1.15){this.set('blown',dur);this.bvx=Math.sin(dir)*s;this.bvz=Math.cos(dir)*s;this.kx=this.kz=0;this.flash=1;this.sqv-=3;this.lostT=0;}
  take(h){if(h.kind==='light')return false;if(h.kind==='wind'){this.blow(h.dir);return true;}if(h.kind==='hook'){this.jolt(h.dir,.8);this.kick(h.dir,-8);this.set('dazed',1);return true;}return this.damage(h.dmg,h,{knock:1.7,stagger:.55});}
  parried(){const a=this.pa+Math.PI;this.G.fx.burst(this.pos.x,this.pos.y+.35,this.pos.z,HI2,10,5);this.blow(a,9.5,.75);this.after=1.6;}
  quench(){const p=this.pos;this.G.audio.sfx('splash');this.G.fx.splash(p.x,this.zone.water(p.x,p.z),p.z,6);this.die('water');}
  shatter(dir){const p=this.pos;this.G.fx.ring(p.x,p.y+.35,p.z,HI2,1.7);this.G.audio.sfx('hitHeavy');this.die('wind',dir);}
  special(dt){const p=this.pos,G=this.G,Z=this.zone;this.lift=(this.stunned?-.35:this.state==='rest'?-.3:this.state==='wind'?.12:0)+Math.sin(this.clock*2.4)*.07;
    if(Z.water(p.x,p.z)>p.y+.12)return this.quench();
    if(Math.random()<dt*(this.state==='act'?40:7)*this.heat)G.fx.spawn(p.x+(Math.random()-.5)*.3,p.y+.5,p.z+(Math.random()-.5)*.3,(Math.random()-.5)*.6,1,(Math.random()-.5)*.6,.04,.55,Math.random()<.5?HI:HI2,-1);
    if(this.state==='act'&&this.t>.08&&(this.wall||Math.hypot(this.vx,this.vz)>5&&this.speed<1.5)){this.set('dazed',1.5);this.tvx-=6;G.audio.sfx('thud');G.fx.burst(p.x,p.y+.3,p.z,SLAG2,6,3);}
    if(this.state==='blown'){const n=2,dir=Math.atan2(this.bvx,this.bvz);for(let i=0;i<n;i++){const x=p.x+this.bvx*dt/n,z=p.z+this.bvz*dt/n;if(!this.canStand(x,z,true))return this.floorGone(x,z)?this.slow():this.shatter(dir);p.x=x;p.z=z;const px=p.x,pz=p.z;if(Z.push(p,this.radius*.7,this.height)&&Math.hypot(p.x-px,p.z-pz)>.01)return this.shatter(dir);
        for(const e of Z.entities)if(e!==this&&!e.dead&&e.isFoe&&Math.hypot(e.pos.x-p.x,e.pos.z-p.z)<this.radius+e.radius+.12&&Math.abs(e.pos.y-p.y)<1.4){if(e.type==='kajiko')e.shatter(dir);else e.onHit({dmg:2,kind:'heavy',from:p,dir});return this.shatter(dir);}}
      const q=Math.exp(-dt*1.5);this.bvx*=q;this.bvz*=q;if(Math.random()<dt*50)G.fx.spawn(p.x,p.y+.35,p.z,0,.6,0,.07,.4,HI,-1);if(this.t>this.dur){this.stun(this.after||1.1);this.after=0;}}}
  /** 崖の外(床なし)なら止まるだけ、坂や段なら砕ける */
  floorGone(x,z){const f=this.zone.floor(x,z,this.pos.y,.5).y;return f<this.ground-2.4;}
  slow(){this.bvx*=.2;this.bvz*=.2;this.stun(1);}
  tint(){const c=this.rig.mat.color,s=this.state,want=s==='rest'||this.stunned?.5:s==='idle'?.85:1;this.heat+=(want-this.heat)*.12;let v=this.heat*(.95+.05*Math.sin(this.clock*17));if(s==='wind')v=1+this.tele*1.3*(.75+.25*Math.sin(this.t*34));if(s==='act')v=1.9;v+=this.flash*2.5;c.setRGB(v,v*(s==='wind'||s==='act'?.94:.93+.07*this.heat),v);}
  pose(dt){const k=1-Math.exp(-dt*12),c=this.clock,s=this.state,e=this.tele;let op=.02+Math.sin(c*3)*.018,sx=1,fl=.12*Math.sin(c*7),lean=-clamp(this.speed*.09,0,.7),spin=1.6;
    if(s==='wind'){op=.17*ease(e*1.3);lean=.45*e;spin=1.6+16*e;sx=1-.14*e;}else if(s==='act'){op=.11;lean=-1.25;spin=14;sx=1;}else if(s==='rest'||this.stunned){op=-.025;spin=.5;fl*=.4;}else if(s==='blown'){lean=this.t*16;spin=9;}else if(s==='notice'){op=.12;}
    this.openK+=(op-this.openK)*k;this.at('up',0,this.openK,0,1);this.at('lo',0,-this.openK*.8,0,1);this.B.core.scale.setScalar(sx);const h=.55+.6*this.heat*(s==='act'?1.4:1);this.B.f1.scale.set(1,h,1);
    if(s==='blown')this.B.core.rotation.x=lean;else{this.B.core.rotation.x=wrap(this.B.core.rotation.x);this.j('core',s==='act'?.35:-lean*.4,0,Math.sin(c*2)*.09,k);}
    this.j('f1',lean+fl,0,Math.sin(c*6.1)*.16,k);this.j('f2',lean*.5+Math.sin(c*8+1)*.24,0,Math.cos(c*7)*.22,k);this.j('f3',Math.sin(c*9+2)*.35,0,Math.cos(c*8.3)*.3,k);this.B.bit.rotation.y+=dt*spin;this.B.bit.scale.setScalar(s==='wind'?1-.45*e:s==='act'?.6:1);}
}
