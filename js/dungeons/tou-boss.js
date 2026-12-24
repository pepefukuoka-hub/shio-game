// 主「底なし」。沈んだ舟々の亡者が寄り集まったもの。倒さずに鎮める
//  一、手: 差し出された手へ、灯で確かめた「底のない柄杓」を渡す
//  二、壁: 迫る幻の絶壁を、灯の中から前へ突き抜ける
//  三、声: 舟灯りの声に一つずつ笛を合わせる → 大灯に火をうつす
import * as THREE from 'three';
import {Batch,PAL,MAT,toonMat} from '../core/toon.js';import {waterPlane} from '../world/sea.js';
import {V,DEAD,GLOW,lampMesh,deadHand,LAMPS} from './tou-kit.js';import {Rack} from './tou.js';
const Y=27.6,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ez=k=>k*k*(3-2*k),R=Math.random;
/** 割れた舳先1枚。y+ に立つ */
function prow(b,o){const s=new THREE.CylinderGeometry(.16,.85,4.2,7,3,true,0,Math.PI*1.05),P=s.attributes.position;for(let i=0;i<P.count;i++){const y=(P.getY(i)+2.1)/4.2;P.setZ(i,P.getZ(i)*.55-y*y*1.15);}s.computeVertexNormals();const m=new THREE.Matrix4().compose(V(o.x,o.y,o.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),V(o.s||1,(o.s||1)*(o.h||1),o.s||1));b.geo(s,o.c,{parent:m,shade:.45});for(const y of[-1.1,.1,1.1])b.box(1.25-y*.3,.1,.1,PAL.kiDark,{y,z:.28-(y+2.1)*(y+2.1)*.055,parent:m});}
export class Sokonashi{
  constructor(z,K){const G=this.G=z.G;this.z=z;this.on=false;this.st='off';this.phase=1;this.left=1;this.flood=0;this.lv=26.95;const F=z.F;
    const r=this.r=K.room('N',-15,15,-37,-8,26.8,40,()=>this.dk);r.floor=Y;this.dk=.42;const b=r.b;
    K.floor(-14,14,-25,-8,Y,.7,'ishi');K.floor(-14,14,-36,-25,26.6,.5);b.box(28,.95,.3,0x465469,{y:27.1,z:-25});
    // 灯室。腰壁の上は四方が夜の海へ開いている
    for(const s of[-1,1]){K.wall('z',s*14.5,-37,-8,26.4,29);z.box(s*14.5,29,-22,1,9,30,0,{noClimb:true});for(let i=0;i<6;i++)b.box(.45,6,.45,PAL.kiDark,{x:s*14.4,y:32,z:-8.6-i*5.5});b.box(.6,.5,29,PAL.kiDark,{x:s*14.4,y:35.1,z:-22.4});}
    K.wall('x',-36.5,-14,14,26.4,29);z.box(0,29,-36.5,30,9,1,0,{noClimb:true});for(let i=0;i<6;i++)b.box(.45,6,.45,PAL.kiDark,{x:-14+i*5.6,y:32,z:-36.4});b.box(29,.5,.6,PAL.kiDark,{y:35.1,z:-36.4});
    K.wall('x',-7.5,-15,-8,26.8,35);K.wall('x',-7.5,8,15,26.8,35);z.box(0,35.4,-22,30,.5,30,0,{noClimb:true});for(let i=0;i<7;i++)b.box(28.6,.36,.36,PAL.kiDark,{y:35.5,z:-9-i*4.5});for(let i=0;i<5;i++)b.box(.3,.3,28.6,PAL.kiDark,{x:-12+i*6,y:35.8,z:-22});
    // 大灯(まだ灯っていない)。床の北の端
    b.lathe([[.001,0],[1.05,.02],[.95,.3],[.45,.5],[.4,.8],[1.25,1.15],[1.3,1.3],[1.1,1.3],[.9,1.15],[.001,1.1]],0x5c6670,{y:Y,z:-23,seg:18});z.cyl(0,Y,-23,.95,1.3,{cam:false,noClimb:true});
    for(const x of[-12.8,12.8])K.lantern(x,Y+1.2,-9.2,8,{stand:1.2});K.jar(-13,Y,-10.6,1);K.jar(13,Y,-10.8,.9,0x4d5563);
    this.racks=[-1,1].map(s=>new Rack(z,r,[0,1,2,3].map(i=>[s*12.9,Y,-13.2-i*1.6,-s*Math.PI/2]),1,()=>this.st==='p1'));K.end();
    // 水面(床まで満ちることもある)
    const w=this.wp=waterPlane(28,28,{depth:1.6});w.position.set(0,this.lv,-22.2);r.group.add(w);
    this.build(r);this.door(r);
    // 見すえの相手。叩いても手応えがない
    this.ent=z.spawnEntity({pos:V(0,Y,-29),radius:3.2,height:4,lockable:false,solid:true,dead:false,onHit:h=>{if(h.kind==='light')return false;G.fx.splash(0,Y+1,-26.4,4);if(!this.told){this.told=1;G.ui.toast('手応えがない。水を叩いているようだ');}return false;}});
    z.interact.push({pos:V(0,Y,-21.4),r:2.6,label:'大灯に 火をうつす',enabled:()=>this.st==='light',act:()=>this.finish()});
    this.palm={pos:V(0,Y,-20),r:2.4,label:'柄杓を渡す',enabled:()=>this.st==='p1'&&this.arms[0].m==='offer'&&this.arms[0].t>.8&&!!z.carry,act:()=>this.give()};z.interact.push(this.palm);
    z.trigger(1.5,-12.5,4.5,()=>this.start(),{once:false,y:Y,h:3,when:()=>!this.on&&!F.clear&&F.tobira});
    z.onUpdate((dt,t)=>this.update(dt,t));if(F.clear)this.calmed();}
  water(x,z){return x>-14&&x<14&&z<-8?this.lv:-Infinity;}
  // ---- 造形
  build(r){const g=this.g=new THREE.Group();r.group.add(g);g.position.set(0,20,-30);g.scale.setScalar(1.28);
    // 台: ひっくり返って積み重なった舟底
    const b=new Batch();for(const[x,z,ry,rz,s,c]of[[-2.6,.6,.5,.25,1,0x4b4038],[2.7,.4,-.6,-.2,1.05,0x54473c],[0,-1.8,1.6,.1,1.15,0x3f3732],[-.4,1.5,1.35,.12,.8,0x5f5146]]){const m=new THREE.Matrix4().compose(V(x,.35,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,rz,'YXZ')),V(s,s,s)),h=new THREE.SphereGeometry(1,12,6,0,6.3,0,1.6);b.geo(h,c,{sx:1.15,sy:.95,sz:2.9,parent:m,shade:.4});b.box(.16,.16,5.4,PAL.kiDark,{y:.98,parent:m});for(const q of[-1.4,0,1.4])b.geo(new THREE.TorusGeometry(1.02,.05,5,12,Math.PI),0x6b5c4e,{sy:.95,sx:1.1*Math.sqrt(1-q*q/8.4),z:q,parent:m});}
    for(let i=0;i<9;i++){const a=i*.7+.2,d=2.3+(i%3)*.5;b.sph(.16+(i%3)*.05,PAL.shio,{x:Math.sin(a)*d,y:1+(i%2)*.3,z:Math.cos(a)*d,sy:.7,seg:7});}const bm0=toonMat({emissive:0x0d1c26});this.base=b.mesh({outline:'thick',mat:bm0});g.add(this.base);
    // 冠: 上へ開く割れた舳先と、折れた帆柱
    const c=new Batch();for(let i=0;i<9;i++){const a=i/9*6.283+.35,back=Math.cos(a)<-.2;prow(c,{x:Math.sin(a)*1.75,y:2.6+(back?.9:0),z:Math.cos(a)*1.4,ry:a+Math.PI,rx:-.42-(back?-.12:.12),s:.92+(i%3)*.12,h:.8+(i*7%4)*.14+(back?.35:0),c:[0x5b4c40,0x6b5a4a,0x4a4038][i%3]});}
    c.cyl(.09,.15,5,PAL.kiDark,{x:-1.4,y:5.2,z:-1.4,rz:.3}).cyl(.05,.07,2.6,PAL.kiDark,{x:-1.9,y:6.2,z:-1.4,rz:1.4});c.geo(new THREE.PlaneGeometry(1.7,1.9,3,3),0x9fb0ae,{x:-1.7,y:5.2,z:-1.36,rz:-.18,rx:.1}).geo(new THREE.PlaneGeometry(1.7,1.9,3,3),0x7f9492,{x:-1.7,y:5.2,z:-1.38,rz:-.18,rx:.1,ry:Math.PI});for(let i=0;i<5;i++)c.geo(new THREE.TorusGeometry(1.75+i*.16,.05,5,20,2.1),PAL.wara,{y:1.7+i*.42,rx:Math.PI/2,rz:i*1.4});
    this.crown=c.mesh({outline:'thick',mat:bm0});g.add(this.crown);this.gl={pos:V(0,Y+3.6,-26.6),I:0,dist:26,col:0x86d8d4,on:false,pri:14};this.z.lights.push(this.gl);
    // 底のない口: まっくらな水の円
    const d=new Batch().geo(new THREE.CircleGeometry(1.75,24),0x02050a,{y:3.0,rx:-1.05,z:.35}).geo(new THREE.TorusGeometry(1.75,.13,6,24),0x2f5c66,{y:3.0,rx:-1.05,z:.35});this.maw=new THREE.Mesh(d.geometry(),GLOW);g.add(this.maw);
    // 中でゆれる舟灯り
    const l=new Batch();for(const[x,y,z,s]of[[-.7,3.35,.2,.17],[.55,3.6,-.1,.2],[.05,2.9,.75,.15],[-.2,3.9,-.5,.14],[.9,3.05,.45,.12]])l.sph(s,0xbfe6d8,{x,y,z,seg:8});this.wisps=new THREE.Mesh(l.geometry(),GLOW);g.add(this.wisps);
    // 小さな手の群れ
    const hg=new Batch(),hc=0x9fc2c6;hg.capsule(.09,.9,hc,{y:.3}).sph(.15,hc,{y:.95,sz:.55});for(let i=0;i<4;i++)hg.capsule(.032,.2,hc,{x:(i-1.5)*.085,y:1.18,rz:-(i-1.5)*.16,z:.03,rx:.25,seg:5,cs:2});hg.capsule(.034,.13,hc,{x:.17,y:1.0,rz:-.8,seg:5,cs:2});this.hn=26;this.hands=new THREE.InstancedMesh(hg.geometry(),DEAD,this.hn);this.hands.frustumCulled=false;r.group.add(this.hands);this.hp=[...Array(this.hn)].map((_,i)=>{const a=(i/this.hn-.5)*4.6,d=3.9+(i%3)*.75;return{x:Math.sin(a)*d*1.25,z:-30+Math.cos(a)*d*.95,s:.85+R()*.5,p:R()*6,ry:a};});
    // 大きな腕3本
    const seg=new THREE.SphereGeometry(1,8,6),col=new Float32Array(seg.attributes.position.count*3).fill(1);seg.setAttribute('color',new THREE.BufferAttribute(col,3));for(let i=0;i<col.length;i+=3){col[i]=.4;col[i+1]=.58;col[i+2]=.61;}
    this.SN=20;this.arms=[[-4.2,-26.4],[4.2,-26.4],[0,-26.2]].map(([x,z],i)=>{const h=deadHand();r.group.add(h);const s=new THREE.InstancedMesh(seg,DEAD,this.SN);s.frustumCulled=false;r.group.add(s);const mk=new THREE.Mesh(new THREE.RingGeometry(.82,1,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xe2683a,transparent:true,depthWrite:false})),mf=new THREE.Mesh(new THREE.CircleGeometry(1,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xb5532f,transparent:true,opacity:.35,depthWrite:false}));mk.renderOrder=mf.renderOrder=4;mk.visible=mf.visible=false;r.group.add(mk,mf);return{i,root:V(x,26.2,z),p:V(x,25.5,z),h,s,mk,mf,m:'idle',t:0,tg:V(0,Y,-18),cd:3+i*2};});
    // 幻の絶壁
    const w=new Batch(),rk=[0x46586b,0x3a4b5f,0x546779];for(let i=0;i<13;i++)for(let j=0;j<4;j++)w.rock(1.7+((i*7+j*5)%5)*.14,rk[(i+j*2)%3],{x:-12.6+i*2.1+(j%2)*.8,y:.6+j*1.95,z:((i*3+j)%4)*.18-.2,seed:i*9+j*31+3,sz:.62,shade:.35});for(let i=0;i<9;i++)w.cone(.9,2.6+(i%3),rk[i%3],{x:-12+i*3,y:8.2,seg:5,rz:(i%2-.5)*.2});this.wall=lampMesh(w,'fake');this.wall.visible=false;r.group.add(this.wall);
    // 声の舟
    const sb=new Batch();sb.geo(new THREE.SphereGeometry(.5,10,5,0,6.3,1.57,1.57),0x6b5a4a,{y:.32,sx:.85,sy:.7,sz:1.9}).box(.5,.05,.14,PAL.wara,{y:.3,z:.3}).cyl(.025,.03,.9,PAL.kiDark,{y:.6,z:-.4});const sg=sb.geometry(),lg=new Batch().sph(.17,0xffffff,{y:1.0,z:-.4,seg:10,shade:0}).geometry();
    this.voices=[[-8.5,-20.5,.22,0x8fd0ff],[8.5,-13.5,.8,0xffd08f],[-6.5,-11.8,.56,0xa8f0c8],[5.5,-20.8,.36,0xf0a8c8]].map(([x,z,tone,c],i)=>{const o=new THREE.Group(),m=new THREE.Mesh(sg,MAT),q=new THREE.Mesh(lg,new THREE.MeshBasicMaterial({color:c}));o.add(m,q);o.visible=false;r.group.add(o);const v={i,o,q,c,x,z,k:0,done:false,pos:V(x,Y,z)};v.res={pos:v.pos,r:5.2,tone,enabled:()=>this.st==='p3'&&this.vi===i,onResonate:()=>this.calm(v)};this.z.resonators.push(v.res);return v;});
    // 大灯の炎と光の筋
    const f=new Batch();for(const[x,z,h,s]of[[0,0,2.6,.62],[-.4,.1,1.7,.4],[.42,-.1,1.9,.42],[.1,.4,1.5,.36]])f.cone(s,h,0xf08a34,{x,z,y:h/2,seg:8});f.cone(.36,1.7,0xffe0a0,{y:.85,z:.3,seg:8}).cone(.3,1.4,0xffd078,{y:.7,x:.3,z:.3,seg:8});this.fire=new THREE.Mesh(f.geometry(),GLOW);this.fire.position.set(0,Y+1.15,-23);this.fire.visible=false;r.group.add(this.fire);
    const bm=new THREE.CylinderGeometry(4.5,.5,70,16,1,true).rotateX(-Math.PI/2).translate(0,0,-35);this.beam=new THREE.Mesh(bm,new THREE.MeshBasicMaterial({color:0xffd890,transparent:true,opacity:.08,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));this.beam.position.set(0,Y+2.6,-23);this.beam.visible=false;r.group.add(this.beam);this.bl={pos:V(0,Y+4,-21.5),I:0,dist:40,on:false,col:0xffc878};this.z.lights.push(this.bl);}
  /** 手の戸。竪穴のいちばん上 */
  door(r){const G=this.G,z=this.z,F=z.F,S=z.K.rooms.S.group,g=new THREE.Group();S.add(g);const b=new Batch();for(let i=0;i<6;i++)b.box(.49,3.2,.22,i%2?0x55453a:0x63513f,{x:.25+i*.5,y:Y+1.6,z:-7.4});b.box(3,.2,.36,PAL.sabi,{x:1.5,y:Y+.5,z:-7.4}).box(3,.2,.36,PAL.sabi,{x:1.5,y:Y+2.6,z:-7.4});g.add(b.mesh());const h=new Batch(),c=0xa9c9cc;for(const[x,y,rz,s]of[[.5,.9,-.5,1],[1.1,1.7,.3,1.1],[1.8,.8,2.6,1],[2.4,1.5,.8,1.15],[.7,2.3,-2.4,.9],[1.7,2.4,-.2,1],[2.6,2.4,2.9,.85],[1.4,1.2,1.7,.9]]){const m=new THREE.Matrix4().compose(V(x,Y+y,-7.2),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,rz)),V(s,s,s));h.sph(.17,c,{sz:.45,parent:m}).capsule(.075,.35,c,{y:-.28,parent:m});for(let i=0;i<4;i++)h.capsule(.033,.2,c,{x:(i-1.5)*.09,y:.24,rz:-(i-1.5)*.15,parent:m,seg:5,cs:2});}
    const hm=h.mesh({mat:DEAD});g.add(hm);const B=this.db=z.box(1.5,Y,-7.5,3,3.2,.7,0,{noClimb:true});this.dg=g;this.dh=hm;this.dk0=0;this.shut=!F.tobira;
    z.dyn.push((dt,t)=>{const o=this.shut?0:1;this.dk0+=(o-this.dk0)*Math.min(1,dt*3);g.position.y=this.dk0*3.3;g.visible=this.dk0<.97;B.solid=this.shut||this.dk0<.6;hm.position.z=Math.sin(t*2)*.012;});
    z.interact.push({pos:V(1.5,Y,-6.2),r:2,label:()=>F.hisyaku?'柄杓を差し出す':'戸を調べる',enabled:()=>!F.tobira,act:()=>G.scene_(async()=>{G.cam.shot([3.6,Y+2,-1.4],[1.4,Y+1.6,-7.4],.8,48);if(!F.hisyaku){G.audio.sfx('block');await G.ui.say('',['いくつもの白い手が、戸を押さえている。引いても びくともしない。','……ひしゃく。……ひしゃくを くれ。']);return;}
      await G.ui.say('',['……ひしゃく。','束の中から一本を灯にかざす。底は、ない。それを そっと手に持たせた。']);G.audio.sfx('resonate');hm.visible=false;for(let i=0;i<14;i++)G.fx.spawn(R()*3,Y+R()*2.6,-7,0,.8,.3,.06,1,0xa9c9cc,-.4);await G.wait(.7);F.tobira=1;this.shut=false;G.audio.sfx('open');await G.wait(1.3);z.goal();})});hm.visible=!F.tobira;
    z.cp(1.5,-5,2.3,{x:1.5,y:Y,z:-4.9,ry:Math.PI});}
  // ---- 進行
  async start(){if(this.on||this.z.F.clear)return;this.on=true;const G=this.G,z=this.z;this.shut=true;this.dh.visible=false;G.checkpoint={x:1.5,y:Y,z:-4.9,ry:Math.PI};z.noTide=true;G.audio.music('nushi');
    await G.scene_(async()=>{this.st='intro';this.rise=0;G.cam.shot([0,Y+2.2,-13],[0,Y+1.6,-28],1.2,52);await G.wait(.9);this.up=true;G.audio.sfx('thud');G.audio.sfx('splash');G.cam.kick(.4);await G.wait(1.7);
      if(!this.seen){G.cam.shot([-5,Y+3.4,-17],[0,Y+3,-30],2.4,46);await G.ui.say('',['……ひしゃく。　……ひしゃくを くれ。','……ともしびは　どこだ。']);await G.ui.title('底なし','沈んだ舟々の 寄り合い',2.2);this.seen=1;}else await G.wait(.4);});
    if(!this.on)return;G.ui.bossBar('未練',this.left);this.go(this.phase);}
  go(p){const G=this.G;this.phase=p;this.st='p'+p;this.t=0;this.flood=0;for(const a of this.arms){a.m='back';a.t=0;a.cd=2+a.i*1.6;}
    if(p===1){this.got=0;this.racks[1].n=1;this.racks.forEach(r=>r.fill());this.side=1;this.offerT=1.2;G.ui.objective('灯で確かめ、底のない柄杓を手に渡す');}
    if(p===2){this.racks.forEach(r=>r.clear());this.z.drop();this.wn=0;this.ws='wait';this.wt=2.2;G.ui.objective('絶壁を避けない。灯の中から 前へ突き抜ける');}
    if(p===3){this.vi=0;this.wall.visible=false;for(const v of this.voices){v.done=v.res.done=false;v.k=0;}this.flood=.22;this.snuff=6;G.ui.objective('舟灯りの声に、一つずつ笛を合わせる');}}
  hurtLeft(n){this.left=n;this.G.ui.bossBar('未練',n);}
  /** 倒れた・外へ出た */
  reset(){if(!this.on&&this.st==='off')return;if(this.z.F.clear)return;const G=this.G;this.on=false;this.st='off';this.up=false;this.z.noTide=false;this.shut=!this.z.F.tobira;this.flood=0;this.lv=26.95;this.wall.visible=false;this.left=[1,1,.67,.34][this.phase];this.z.drop();this.racks.forEach(r=>r.clear());for(const a of this.arms){a.m='idle';a.mk.visible=a.mf.visible=false;}for(const v of this.voices)v.o.visible=false;this.g.position.y=20;G.ui.bossBar(null);G.audio.music(this.z.music);this.z.goal();}
  // 一、手
  give(){const G=this.G,z=this.z,c=z.drop(),a=this.arms[0];if(!c)return;if(c.hole){this.got++;a.m='take';a.t=0;G.audio.sfx('resonate');G.fx.ring(a.p.x,a.p.y+.6,a.p.z,0x9fd8e0,3);G.buzz(80);this.hurtLeft(1-this.got*.11);this.offerT=2.6;this.flood=0;
      if(this.got>=3)this.turn(2,['……くめども　くめども　たまらぬ。','……では　この やみは　どうだ。']);else{G.ui.toast(['','底がないと知って、手は 静かに引いた','もう一人、手を伸ばしてくる'][this.got]);this.racks.forEach(r=>r.fill());}}
    else{a.m='slam';a.t=1;a.tg.copy(G.player.pos);G.audio.sfx('splash');G.fx.splash(G.player.pos.x,Y+1.4,G.player.pos.z,30);this.flood=.75;this.floodT=8;G.player.hurt(1,a.p,{heavy:true,noParry:true});G.ui.toast('底のある柄杓だ。水を注がれた');this.offerT=2.4;this.racks.forEach(r=>r.fill());}}
  async turn(p,lines){const G=this.G;this.st='cut';for(const a of this.arms){a.m='back';a.t=0;}G.player.inv=Math.max(G.player.inv,.5);await G.wait(1.1);if(!this.on)return;
    await G.scene_(async()=>{G.cam.shot([4,Y+3,-17.5],[0,Y+2.6,-30],1.4,46);G.audio.sfx('thud');G.cam.kick(.25);await G.ui.say('',lines);});if(this.on)this.go(p);}
  // 二、壁
  updWall(dt){const G=this.G,P=G.player,w=this.wall,T=this.z.toko;this.wt-=dt;
    if(this.ws==='wait'){if(this.wt<=0){this.ws='come';this.wz=-26;this.press=0;this.fwd=0;w.visible=true;w.rotation.y=this.wn%2?Math.PI:0;T.clear();G.audio.sfx('open');G.cam.kick(.3);if(!this.wn)G.ui.toast('絶壁が迫ってくる!',2);}}
    else if(this.ws==='come'){const sp=[2.3,2.9,3.5][Math.min(2,this.wn)];this.wz+=sp*dt;this.rum=(this.rum||0)+dt;if(this.rum>.8){this.rum=0;G.audio.sfx('thud');G.cam.kick(.07);}
      const d=P.pos.z-this.wz;if(d<.75&&d>-1.2){const lit=T.lit(P.pos,.3);   // 触れた
        if(!lit){const r=P.hurt(1,V(P.pos.x,Y,this.wz-1),{heavy:true,noParry:true});this.fail(r==='hit'?'壁に押し流された。灯の届かない所では、幻も壁になる':'転がっても 壁は消えない。灯の中で待ち、前へ');}
        else{const f=P.vel.z<-1.2;this.fwd=f?this.fwd+dt:0;if(!f){P.pos.z=this.wz+.75;this.press+=dt;if(this.press>.4&&!this.hint){this.hint=1;G.ui.toast('光の中だけ、壁が無い。前へ!');}}if(this.fwd>.12&&d<.5||d<-.4)this.pass();}}
      else if(d<=-1.2)this.pass();else if(this.wz>-7.5)this.fail('');}
    else if(this.ws==='gone'){this.wz+=3*dt;w.scale.y=Math.max(.01,w.scale.y-dt*1.4);if(this.wt<=0){w.visible=false;w.scale.y=1;if(this.wn>=3){this.ws='end';this.turn(3,['……かべも　やみも　ぬけてきたか。','……それでは　われらの こえは。　ひとりずつ　きこえるか。']);}else{this.ws='wait';this.wt=1.4;}}}
    w.position.set(0,Y-.3-(1-w.scale.y)*2,this.wz||-26);}
  pass(){const G=this.G,P=G.player;this.wn++;this.ws='gone';this.wt=1;G.audio.sfx('resonate');G.fx.ring(P.pos.x,P.pos.y+1,P.pos.z,0x9fd8e0,4);G.hitstop(.06);G.cam.kick(.15);G.buzz(90);this.hurtLeft(.67-this.wn*.11);}
  fail(m){this.ws='gone';this.wt=1.2;if(m)this.G.ui.toast(m,3.4);}
  // 三、声
  calm(v){const G=this.G;v.done=true;this.vi++;this.hurtLeft(.34-this.vi*.08);this.snuff=6;G.fx.burst(v.x,Y+1.4,v.z,v.c,14,2);if(this.vi>=4)this.ending();else G.ui.toast(['','一つ、静かになった','二つ。声が ほどけていく','あと一つ'][this.vi]);}
  async ending(){const G=this.G;this.st='cut';for(const a of this.arms){a.m='back';a.t=0;}await G.wait(1);if(!this.on)return;await G.scene_(async()=>{G.cam.shot([-6,Y+3.2,-15],[0,Y+2.4,-29],2,46);await G.ui.say('',['……きこえた。　おれの こえが　きこえた。','……ともしびを。　かえる みちを　てらしてくれ。']);this.up=false;this.sink=1;await G.wait(1.6);});this.flood=0;this.st='light';this.ent.solid=false;G.ui.objective('大灯に 火をうつす');}
  async finish(){const G=this.G,z=this.z,P=G.player;if(this.st!=='light')return;this.st='cut2';
    await G.scene_(async()=>{G.cam.shot([4.6,Y+2.4,-17.5],[0,Y+1.8,-23],.9,46);await G.wait(.8);G.audio.sfx('swing');for(let i=0;i<8;i++)G.fx.spawn(P.pos.x+(0-P.pos.x)*i/8,Y+1.4+Math.sin(i/8*3.1)*.6,P.pos.z+(-23-P.pos.z)*i/8,0,.3,0,.07,.6,0xffc26a,0);await G.wait(.5);this.light();G.audio.sfx('resonate');G.audio.sfx('get');G.cam.kick(.25);G.fx.burst(0,Y+2,-23,0xffc26a,26,5);await G.wait(1.2);
      this.free=1;for(const v of this.voices)v.o.visible=true;G.cam.shot([0,Y+6.5,-10],[0,Y+3,-40],3,56);await G.wait(2.4);await G.ui.say('',['舟灯りが一つ、また一つ、窓から夜の海へ出ていく。','どれも 灯の筋をたどって、それぞれの島のほうへ。','呼ばなかった灯が、今夜は 呼んでいる。']);await G.wait(.6);});
    z.F.clear=1;G.ui.bossBar(null);z.noTide=false;this.on=false;this.shut=false;this.dg.visible=false;G.audio.music(z.music);z.goal();P.heal(99);G.story?.event?.('tou_clear');}
  light(){this.fire.visible=this.beam.visible=true;this.bl.on=true;this.bl.I=40;this.dk=.12;}
  /** すでに鎮めた後の姿 */
  calmed(){this.st='done';this.light();this.up=false;this.g.visible=false;this.hands.visible=false;this.ent.solid=false;this.shut=false;}
  // ---- 腕
  lamp(){const P=this.G.player;return this.z.toko.lit(P.pos,.2);}
  slam(a,p){a.m='tele';a.t=0;a.tg.set(cl(p.x,-12.5,12.5),Y,cl(p.z,-22,-9));a.fol=!p.isLamp;this.G.audio.sfx('charge');}
  updArm(a,dt,t){const G=this.G,P=G.player,p=a.p,to=(x,y,z,k)=>{const e=1-Math.exp(-dt*k);p.x+=(x-p.x)*e;p.y+=(y-p.y)*e;p.z+=(z-p.z)*e;};a.t+=dt;let curl=0,face=0;
    if(a.m==='idle')to(a.root.x,24.6,a.root.z,2);
    else if(a.m==='back'){to(a.root.x,24.6,a.root.z,2.6);if(a.t>1.4)a.m='idle';}
    else if(a.m==='offer'){to(a.ox,Y+.95+Math.sin(t*1.7)*.07,a.oz,2.4);this.palm.pos.set(a.ox,Y,a.oz+.9);}
    else if(a.m==='take'){curl=cl(a.t*2);to(a.root.x,a.t<.9?Y+2.4:24.4,a.root.z,a.t<.9?1.6:2.4);if(a.t>2)a.m='idle';}
    else if(a.m==='tele'){if(a.fol&&a.t<.55&&!G.cutscene){a.tg.x=cl(P.pos.x,-12.5,12.5);a.tg.z=cl(P.pos.z,-22,-9);}to(a.tg.x,Y+3.7+a.t*.4,a.tg.z-.5,6);face=1;if(a.t>1.15){a.m='slam';a.t=0;}}
    else if(a.m==='slam'){face=1;to(a.tg.x,Y+.3,a.tg.z,24);if(a.t>.13&&!a.hit&&a.t<.9){a.hit=1;G.audio.sfx('thud');G.audio.sfx('splash');G.cam.kick(.22);G.fx.ring(a.tg.x,Y+.1,a.tg.z,0xf7f4ea,2.2,.4,true);G.fx.splash(a.tg.x,Y+.15,a.tg.z,8);if(Math.hypot(P.pos.x-a.tg.x,P.pos.z-a.tg.z)<1.65&&P.pos.y<Y+1.2){const r=P.hurt(1,p,{});if(r==='parry')a.t=-.9;}for(const q of[...this.z.toko.lamps])if(Math.hypot(q.pos.x-a.tg.x,q.pos.z-a.tg.z)<1.5)this.z.toko.remove(q);}if(a.t>.95){a.m='back';a.t=0;a.hit=0;}}
    const tel=a.m==='tele';a.mk.visible=a.mf.visible=tel;if(tel){a.mk.position.set(a.tg.x,Math.max(Y,this.lv)+.07,a.tg.z);a.mf.position.copy(a.mk.position);a.mk.scale.setScalar(1.65);a.mf.scale.setScalar(.2+1.45*cl(a.t/1.15));}
    // 手と腕の形
    const h=a.h,o=p.y>Y-1.6;h.visible=a.s.visible=o;if(!o)return;h.position.copy(p);h.rotation.set(face?Math.PI*.96:-curl*.9-.1,Math.atan2(p.x-a.root.x,p.z-a.root.z)*.6,0);h.scale.setScalar(1.35);
    const m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=face?1.6:.4+Math.max(0,p.y-Y)*.5,mx=(a.root.x+p.x)/2,my=Math.max(p.y,Y)+up,mz=(a.root.z+p.z)/2-.8;for(let i=0;i<this.SN;i++){const k=i/(this.SN-1)*.97,u=1-k,x=u*u*a.root.x+2*u*k*mx+k*k*p.x,y=u*u*a.root.y+2*u*k*my+k*k*(p.y+.05),zz=u*u*a.root.z+2*u*k*mz+k*k*(p.z-.45),s=.6-.24*k+.025*Math.sin(t*3-i*.7);m.compose(V(x,y,zz),q,V(s,s,s));a.s.setMatrixAt(i,m);}a.s.instanceMatrix.needsUpdate=true;}
  // ---- 毎フレーム
  update(dt,t){const G=this.G,P=G.player,z=this.z;if(P.pos.y<25)return;this.t=(this.t||0)+dt;const w=this.wp.material.uniforms;w.uT.value=t;z.tint(w,1-z.dark*.7);
    if(this.floodT>0){this.floodT-=dt;if(this.floodT<=0&&this.st==='p1')this.flood=0;}const lv=this.flood?Y+this.flood:26.95;this.lv+=(lv-this.lv)*Math.min(1,dt*1.3);this.wp.position.y=this.lv;
    if(this.fire.visible){this.fire.scale.set(1,1+.08*Math.sin(t*11),1);this.beam.rotation.y+=dt*.22;}
    this.dk=this.fire.visible?.12:{p1:.5,p2:.78,p3:.6,light:.6}[this.st]??.5;
    // 体
    this.gl.on=this.g.visible;this.gl.I=cl((this.g.position.y-22)/5)*(17+3*Math.sin(t*2.1));const y=this.up?27:17.5;this.g.position.y+=(y+(this.up?Math.sin(t*.9)*.12:0)-this.g.position.y)*Math.min(1,dt*(this.up?2.6:1.2));this.g.visible=this.g.position.y>18.5&&this.st!=='done';this.g.position.z+=((this.st==='p2'?-32.5:-30)-this.g.position.z)*Math.min(1,dt);this.crown.rotation.y=Math.sin(t*.5)*.1;this.crown.rotation.z=Math.sin(t*.7)*.025;this.crown.scale.setScalar(1+Math.sin(t*1.3)*.012);this.wisps.rotation.y=t*.5;this.wisps.position.y=Math.sin(t*1.6)*.12;this.ent.lockable=this.up&&this.on;this.ent.solid=!!this.up;
    this.hands.visible=this.g.visible;if(this.hands.visible){const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();this.hp.forEach((h,i)=>{const k=cl((this.g.position.y-22)/4.6);e.set(.25+Math.sin(t*1.1+h.p)*.22,h.ry,Math.sin(t*.9+h.p*2)*.25);m.compose(V(h.x,26.1+k*.75-1.6*(1-k)+Math.sin(t*1.4+h.p)*.12,h.z),q.setFromEuler(e),V(h.s,h.s*1.25,h.s));this.hands.setMatrixAt(i,m);});this.hands.instanceMatrix.needsUpdate=true;}
    // 腕の判断。同時に叩きに来るのは1本
    const A=this.arms,busy=A.some(a=>a.m==='tele'||a.m==='slam'),act=!G.cutscene&&!G.over&&P.hp>0;
    if(this.st==='p1'&&act){if(A[0].m==='idle'&&(this.offerT-=dt)<=0){this.side*=-1;A[0].ox=this.side*4.4;A[0].oz=-20.6;A[0].m='offer';A[0].t=0;G.audio.sfx('splash');}this.strike(A,busy,dt,[1,2],4.2-this.got*.6);}
    else if(this.st==='p2'){this.updWall(dt);if(act&&this.wn>0&&this.ws==='come'&&this.wz<P.pos.z-7)this.strike(A,busy,dt,[1,2],4.2);}
    else if(this.st==='p3'&&act){const L=this.lamp();if(!L||L.type==='uo')this.strike(A,busy,dt,[0,1,2],L?2.6:3.2);else if((this.snuff-=dt)<=0&&!busy){this.snuff=9;const a=A[this.vi%3];this.slam(a,Object.assign(L.pos.clone(),{isLamp:1}));}}
    for(const a of A)this.updArm(a,dt,t);
    // 声の舟
    for(const v of this.voices){const on=this.st==='p3'||this.st==='cut'&&this.phase===3||this.free||this.st==='light';v.o.visible=on;if(!on)continue;v.k=Math.min(1,v.k+dt*.5);const cur=this.st==='p3'&&this.vi===v.i,e=ez(v.k);
      if(this.free){v.f=(v.f||0)+dt;v.o.position.set(v.x*(1-cl(v.f/9)*.4),Y+.6+v.f*.45,v.z-v.f*v.f*.32);v.o.rotation.y=Math.PI;if(v.f>14)v.o.visible=false;}else{v.o.position.set(v.x*e,Math.max(this.lv,26.9)-.12+Math.sin(t*1.5+v.i)*.05,-28+(v.z+28)*e);v.o.rotation.y=v.i*1.7+Math.sin(t*.6+v.i)*.3;}
      const s=cur?1.25+.35*Math.sin(t*6):v.done?1:.7;v.q.scale.setScalar(1);v.q.material.color.set(v.done?0xffe6b0:v.c).multiplyScalar(cur?.8+.3*Math.sin(t*6):v.done?1:.35);if(cur&&(v.rt=(v.rt||0)-dt)<=0){v.rt=.9;G.fx.ring(v.x,this.lv+.1,v.z,v.c,s*2.4,1,true);}}}
  strike(A,busy,dt,ids,gap){this.cd=(this.cd??3)-dt;if(this.cd>0||busy||this.G.player.state==='hurt')return;const a=ids.map(i=>A[i]).find(a=>a.m==='idle');if(!a)return;const L=this.lamp();this.cd=gap*(L?(L.type==='na'?1.5:.75):1)*(.85+R()*.3);this.slam(a,this.G.player.pos);}
}
