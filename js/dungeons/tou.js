// ダンジョン「呼ばぬ灯」。海までぬけた滑車の竪穴を、潮で上り下りする灯明の塔
//
// 【部屋】(y は高さ。水位 W は 0〜9 を連続に動く)
//   入口の間 A(南 9.6) ─ 竪穴 S(広縁 9.6／底 0／昇り台 9.6〜27.6)
//   樽蔵 B(東 底0)  浮き扉の水路 C(北 4)  暗い井戸 H(西 9.6)
//   灯壺の間 D(北 16)  迷い梁 E(南 20.4)  柄杓の間 F(東 24)  灯室=主 N(北 27.6)
// 【依存】 錠はどれも先に目に入る
//   B:心棒 ┐
//   C:綱一 ┴→ 昇り台が動く(16まで) → D:灯壺 → (灯で幻の壁を抜く) 綱二 → 20.4 まで
//   → E:魚油 → H(9.6。はじめから開いているが灯がないと何も見えない):綱三 → 27.6 まで
//   → F:柄杓の束 → 手の戸 → N:底なし
//   近道: B の棚→東の広縁、C の奥→北の広縁(どちらも内側から閂を外す)
// 【詰み止め】 W は立っている場所ならどこでも 0〜9 に戻せる。竪穴・H には底から広縁までの石段、
//   B・C には常に浮く足場がある。昇り台は W=9 で必ず広縁に下りる。扉が水で閉じても内側で笛が吹ける。
import * as THREE from 'three';
import {Zone} from '../core/zone.js';import {Batch,PAL} from '../core/toon.js';import {waterPlane} from '../world/sea.js';import {spawnEnemy} from '../actors/enemies.js';
import {Kit,V,ITEM,LAMPS,GLOW,DEAD,lampMesh,stones,ladle,deadHand} from './tou-kit.js';import {toko} from './tou-toko.js';import {Sokonashi} from './tou-boss.js';
const CAP=[9.6,16,20.4,27.6],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
export class Tou extends Zone{
  constructor(G){super(G,'tou');this.sky='tou';this.music='tou';this.floorY=-6;this.spawn={x:0,y:9.6,z:15,ry:Math.PI};this.lights=[];
    this.F=G.flags.tou=Object.assign({shin:0,tsuna:0,maki:0,sc1:0,sc2:0,toko:0,uo:0,oil:'na',eLit:0,hisyaku:0,tobira:0,clear:0,seen:{}},G.flags.tou||{});
    this.W=this.level();this.toko=toko(G);this.toko.attach(this);const K=this.K=new Kit(this);this.dyn=[];this.dark=0;
    this.shaft(K);this.roomA(K);this.roomB(K);this.roomC(K);this.roomH(K);this.roomD(K);this.roomE(K);this.roomF(K);this.boss=new Sokonashi(this,K);
    const w=this.sea=waterPlane(48,40,{depth:2.2});w.position.set(0,0,-11);this.group.add(w);this.onUpdate((dt,t)=>this.flow(dt,t));}
  /** 東の海の水位を塔の中の高さ 0〜9 に写す */
  level(){const T=this.G.tide;return cl((T.east-(T.base-T.A))/(2*T.A)*9,0,9);}
  water(x,z){const y=this.G.player.pos.y;if(y>25.5)return z<-8&&this.boss?this.boss.water(x,z):-Infinity;
    if(y>13.4)return-Infinity;return Math.abs(x)<7.6&&Math.abs(z)<7.6||x>7&&x<22&&Math.abs(z)<6||z<-7&&z>-30&&Math.abs(x)<5||x<-7&&x>-22&&Math.abs(z)<7||x<-12&&x>-18.5&&z<-6&&z>-16?this.W:-Infinity;}
  /** 暗い井戸では、浮いた油が真ん中へ流れる */
  drift(q,dt){if(q.pos.x<-8&&q.pos.y<9.5&&q.pos.z>-7){const dx=-15.6-q.pos.x,dz=-1.2-q.pos.z,d=Math.hypot(dx,dz);if(d>.2){q.pos.x+=dx/d*dt*.7;q.pos.z+=dz/d*dt*.7;}}}
  /** 魚油は亡者を呼ぶ */
  onLamp(q){if(q.type!=='uo'||q.pos.y>25)return;this.called=(this.called||[]).filter(e=>!e.dead&&this.entities.includes(e));if(this.called.length>=2)return;if(!this.cur||this.cur.name==='A')return;
    const e=this.foe('funashizu',q.pos.x+(this.G.player.pos.x>q.pos.x?-3:3),q.pos.y+.1,q.pos.z);if(e)this.called.push(e);}
  foe(type,x,y,z,o={}){try{const f=this.floor(x,z,y+1);if(f.y===-Infinity||y-f.y>5)return null;return spawnEnemy(this,type,x,f.y,z,type==='funashizu'?{hearing:5,...o}:o);}catch(e){console.warn('tou enemy',type,e);return null;}}
  // ---- 出入り
  enter(){const G=this.G,P=G.player,F=this.F;this.prevSky=G.env.name==='tou'?'hiru':G.env.name;G.checkpoint={...this.spawn};if(F.toko&&!P.tools.includes('toko'))P.tools.push('toko');this.W=this.level();this.goal();}
  exit(){const G=this.G;this.toko.clear(true);G.checkpoint=null;this.boss.reset();G.ui.bossBar(null);this.drop();G.env.set(this.prevSky||'hiru',0);LAMPS.value.forEach(v=>{v.w=0;});}
  onRetry(){this.boss.reset();this.toko.clear(true);this.drop();}
  goal(){const F=this.F,G=this.G;G.ui.objective(F.clear?'':F.tobira?'最上階の灯室へ':F.maki<1?(F.shin&&F.tsuna?'昇り台の巻き胴を直す':`昇り台を直す　心棒${F.shin?'○':'―'}　綱${F.tsuna?'○':'―'}`):!F.toko?'昇り台で 北の棚へ':F.tsuna<2?'灯壺で、奥の壁をたしかめる':F.tsuna>F.maki?'昇り台の巻き胴に 綱を継ぐ':F.tsuna<3?(F.uo?'西の暗い井戸を、水に浮かべた灯でさぐる':'南の梁の間へ'):F.hisyaku?'最上階の「手の戸」へ':'東の柄杓の間へ');}
  // ---- 毎フレーム
  flow(dt,t){const G=this.G,F=this.F;this.W=this.level();const W=this.W;for(const f of this.dyn)f(dt,t,W);
    this.sea.position.y=W;const u=this.sea.material.uniforms;u.uT.value=t;
    const p=G.player.pos;let c=null;for(const n in this.K.rooms){const r=this.K.rooms[n];if(p.x>=r.x0&&p.x<=r.x1&&p.z>=r.z0&&p.z<=r.z1&&p.y>=r.y0-1&&p.y<=r.y1){c=r;break;}}
    c=this.cur=c||this.cur||this.K.rooms.S;this.show(c);
    const d=typeof c.dark==='function'?c.dark():c.dark;this.dark+=(d-this.dark)*Math.min(1,dt*2.5);const e=G.env,k=1-this.dark;e.hemi.intensity=e.cur.hemiI*(.06+.94*k);e.sun.intensity=e.cur.sunI*k*.9;
    const fog=G.scene.fog;fog.color.copy(e.cur.horizon).multiplyScalar(c.name==='N'?1:.25+.5*k);fog.near=14;fog.far=c.name==='N'?160:62;
    this.tint(u,k);LAMPS.value[3].set(0,20,20,c.name==='E'&&F.eLit?60:0);}
  /** 暗さに合わせた水の色 */
  tint(u,k){u.uSky.value.setRGB(.045,.12,.18).multiplyScalar(.25+k*1.1);u.uDeep.value.setRGB(.004,.018,.045).multiplyScalar(.3+k);u.uMid.value.setRGB(.012,.06,.1).multiplyScalar(.3+k);u.uShal.value.setRGB(.03,.12,.15).multiplyScalar(.3+k);u.uFoam.value.setRGB(.55,.75,.78).multiplyScalar(.12+k*.7);}
  show(c){const y=this.G.player.pos.y;for(const n in this.K.rooms){const r=this.K.rooms[n];r.group.visible=r===c||n==='S'||c.name==='S'&&(r.floor>13?Math.abs(r.floor-y)<6:y<15);}
    this.sea.visible=['S','B','C','H','A'].includes(c.name)&&y<30;}
  cp(x,z,r,at,o={}){this.trigger(x,z,r,()=>{this.G.checkpoint=at;},{once:false,y:at.y,h:2,...o});}
  /** 手に入れる物 */
  item(room,mk,x,y,z,label,name,lines,then,has){const G=this.G,o=ITEM[mk]();o.position.set(x,y+.85,z);room.group.add(o);const b=new Batch().box(.9,.6,.9,0x5c6b78,{y:.3}).box(1.05,.12,1.05,0x7f8f98,{y:.64}),s=b.mesh();s.position.set(x,y,z);room.group.add(s);this.box(x,y,z,.9,.7,.9,0,{noClimb:true,cam:false});
    o.visible=!has();this.dyn.push((dt,t)=>{if(o.visible){o.rotation.y=t*.8;o.position.y=y+.85+Math.sin(t*1.8)*.05;}});
    this.interact.push({pos:V(x,y,z),r:2.1,label,enabled:()=>!has(),act:()=>G.scene_(async()=>{const P=G.player;P.ry=Math.atan2(G.camera.position.x-P.pos.x,G.camera.position.z-P.pos.z);P.anim='lift';o.visible=false;const h=ITEM[mk]();h.position.set(P.pos.x,P.pos.y+1.95,P.pos.z);room.group.add(h);const d=V(Math.sin(P.ry),0,Math.cos(P.ry));G.cam.shot(P.pos.clone().addScaledVector(d,2.6).add(V(0,1.5,0)),P.pos.clone().add(V(0,1.35,0)),.6,46);G.audio.sfx('get');await G.wait(.8);await then?.();await G.ui.say('',[`${name}を手に入れた。`,...(typeof lines==='function'?lines():lines)]);room.group.remove(h);P.anim=null;this.goal();})});}
  /** 内側からだけ外せる閂の戸。ax:'x' は東西の壁 */
  bar(room,flag,x,y,z,ax,inside,outside){const G=this.G,F=this.F,b=new Batch(),X=ax==='x',w=1.6,h=2.4;for(let i=0;i<4;i++)b.box(X?.14:w/4-.03,h,X?w/4-.03:.14,0x6c4f36,{x:X?0:-w/2+w/4*(i+.5),y:h/2,z:X?-w/2+w/4*(i+.5):0});b.box(X?.24:w+.3,.16,X?w+.3:.24,PAL.sabi,{y:1.1});const m=b.mesh();room.group.add(m);m.position.set(x,y,z);const B=this.box(x,y,z,X?.5:w,h,X?w:.5,0,{noClimb:true});
    const open=()=>{B.solid=false;m.visible=false;};if(F[flag])open();
    this.interact.push({pos:V(...inside),r:1.7,label:'閂を外す',enabled:()=>!F[flag],act:()=>{F[flag]=1;G.audio.sfx('open');G.audio.sfx('thud');G.fx.dust(x,y+.2,z,6);open();G.ui.toast('近道が通じた');}},{pos:V(...outside),r:1.5,label:'戸を押す',enabled:()=>!F[flag],act:()=>{G.audio.sfx('block');G.ui.toast('むこう側から 閂がかかっている');}});}
  // ================= 竪穴
  shaft(K){const G=this.G,F=this.F,r=K.room('S',-7.99,7.99,-7.99,7.99,-1,40,()=>G.player.pos.y<9?.32:.22);r.floor=9.6;
    K.wall('x',-7.5,-8,8,0,34,[{a0:-1.3,a1:1.3,y0:4,y1:6.6},{a0:3.3,a1:4.9,y0:9.6,y1:12},{a0:.2,a1:2.8,y0:16,y1:18.8},{a0:0,a1:3,y0:27.6,y1:30.8}]);
    K.wall('x',7.5,-8,8,0,34,[{a0:-1.5,a1:1.5,y0:9.6,y1:12.6},{a0:.2,a1:2.8,y0:20.4,y1:23.2}]);
    K.wall('z',7.5,-7,7,0,34,[{a0:-1.3,a1:1.3,y0:0,y1:3},{a0:4.2,a1:5.8,y0:9.6,y1:12},{a0:-1.3,a1:1.3,y0:24,y1:26.8}]);
    K.wall('z',-7.5,-7,7,0,34,[{a0:4.8,a1:6.6,y0:9.6,y1:12}]);
    K.floor(-7,7,-7,7,0,1);K.ceil(-7,7,-7,7,34);
    K.floor(-7,7,4.5,7,9.6,.5,'ita');K.floor(4.5,7,-7,4.5,9.6,.5,'ita',{along:'x'});K.floor(-7,4.5,-7,-4.5,9.6,.5,'ita');
    K.stairs(-6.1,4.5,'z-',23,9.6,1.8);
    const b=r.b;for(const[x0,x1,z0,z1,y]of[[-1.5,4.5,-7,-3,16],[-1.5,4.5,3,7,20.4],[4.5,7,-3,3,24],[-1.5,4.5,-7,-3,27.6]]){K.floor(x0,x1,z0,z1,y,.4,'ita');if(z0!==-3)for(const x of[x0+.2,x1-.2])b.box(.16,2.6,.16,PAL.kiDark,{x,y:y-1.4,z:z0>0?5.9:-5.9,rx:z0>0?-.8:.8});}
    // 柱と桁
    for(const[x,z]of[[-6.8,-6.8],[6.8,-6.8],[-6.8,6.8],[6.8,6.8]])b.box(.4,34,.4,PAL.kiDark,{x,y:17,z,shade:.5});for(const y of[13.6,22,31.4])b.box(14,.35,.35,PAL.kiDark,{y,z:6.7}).box(14,.35,.35,PAL.kiDark,{y,z:-6.7}).box(.35,.35,14,PAL.kiDark,{x:6.7,y}).box(.35,.35,14,PAL.kiDark,{x:-6.7,y});
    b.box(14,.5,.4,PAL.kiDark,{y:33,z:-.5}).box(14,.5,.4,PAL.kiDark,{y:33,z:.5}).box(5,.5,.4,PAL.kiDark,{x:-4.5,y:33,z:-3.3}).box(5,.5,.4,PAL.kiDark,{x:-4.5,y:33,z:-2.3});
    // 潮の目盛りと、浮き扉の朱印
    for(let i=0;i<=9;i++)b.box(.08,.07,i%3?.5:1,i%3?0xb8c4c4:0xd9c79a,{x:6.94,y:i,z:-3.6});for(const s of[-1,1])b.box(.2,1.3,.09,PAL.sabi,{x:s*1.75,y:5.55,z:-6.93});b.box(3.3,.1,.09,PAL.sabi,{y:4.9,z:-6.93}).box(3.3,.1,.09,PAL.sabi,{y:6.85,z:-6.93});
    K.lantern(6.4,10.5,6.3,10,{stand:.9});K.lantern(-6.6,10.5,-6.4,8,{stand:.9});K.lantern(4,17,-6.5,9,{stand:1});K.lantern(-1,21.4,6.5,9,{stand:1});K.lantern(6.5,25,2.5,9,{stand:1});K.lantern(-1,28.6,-6.5,9,{stand:1});
    K.lantern(6.6,3.2,2,9);b.box(.8,.1,.5,PAL.kiDark,{x:6.75,y:3.15,z:2});K.lantern(2.6,7.1,-6.75,8);b.box(.5,.1,.6,PAL.kiDark,{x:2.6,y:7.05,z:-6.8});
    K.jar(6.3,9.6,-6.2);K.jar(5.5,9.6,-6.4,.8,0x4d5563);K.barrel(r.p,-6.2,10.1,6.3,.45,1);this.cyl(-6.2,9.6,6.3,.45,1,{cam:false});
    K.sign(5.9,9.6,3.4,-Math.PI/2,'昇り台の覚え書きを読む',()=>[F.maki?'「綱を継ぐたび、台は高く届く。止めたい所で 笛をやめればよい」':'「台が上がらぬ。心棒は東の樽蔵、継ぎ綱は北の水路の奥。どちらも水の中を通る」','「水が上がれば樽が浮き、台は下がる。水が引けば樽の重みで、台は上がる。潮と逆さまに動くと覚えよ」']);
    K.sign(-2.4,9.6,5.2,0,'潮の覚え書きを読む',['「この竪穴は海へぬけている。東の海の高さが、そのまま水の高さになる」','「笛の低い音で東が満ち、高い音で引く。朱い印の戸は、水がその印の間にあるときだけ くぐれる」'],1.8);
    K.end();
    // 昇り台と大樽
    const L=new Batch();for(let i=0;i<11;i++)L.box(.5,.16,6,i%2?0x7a5a3c:0x85643f,{x:-2.72+i*.545,y:-.08});L.box(6,.24,.25,PAL.kiDark,{y:-.28,z:-2.3}).box(6,.24,.25,PAL.kiDark,{y:-.28,z:2.3}).box(.25,.24,6,PAL.kiDark,{y:-.3});for(const s of[-1,1])for(const q of[-1,1])L.cyl(.035,.035,3.5,PAL.wara,{x:s*1.35,y:1.35,z:q*1.35,rx:-q*.48,rz:s*.48});for(const s of[-1,1])L.box(.14,1,.14,PAL.kiDark,{x:-2.3,y:.5,z:-2+s*.55});L.cyl(.24,.24,.9,PAL.ki,{x:-2.3,y:.85,z:-2,rx:Math.PI/2});
    this.lift=L.mesh();this.lb=this.box(1.5,9.2,0,6,.4,6,0,{moving:true});this.lift.position.set(1.5,9.6,0);r.group.add(this.lift);
    const fb=new Batch();K.barrel(fb,0,0,0,1.1,1.7,{seg:16});fb.geo(new THREE.TorusGeometry(1.06,.07,6,18),PAL.wara,{y:.3,rx:Math.PI/2}).geo(new THREE.TorusGeometry(1.06,.07,6,18),PAL.wara,{y:-.3,rx:Math.PI/2}).cyl(.09,.09,.4,PAL.sabi,{y:.95});this.fl=fb.mesh();r.group.add(this.fl);this.fb=this.cyl(-3.3,0,-2.8,1.05,1.4,{moving:true});
    const rope=new THREE.CylinderGeometry(.045,.045,1,6).translate(0,-.5,0),rm=new THREE.MeshLambertMaterial({color:0x9a8256});this.rp=[0,1].map(()=>{const m=new THREE.Mesh(rope,rm);r.group.add(m);return m;});
    const pu=()=>new Batch().cyl(.75,.75,.3,PAL.ki,{rx:Math.PI/2,seg:18}).cyl(.85,.85,.07,PAL.kiDark,{rx:Math.PI/2,z:.17,seg:18}).cyl(.85,.85,.07,PAL.kiDark,{rx:Math.PI/2,z:-.17,seg:18}).cyl(.1,.1,1.2,PAL.sumi,{rx:Math.PI/2}).box(.1,1.3,.4,PAL.sabi,{}).box(1.3,.1,.4,PAL.sabi,{}).mesh();this.pu=[pu(),pu()];this.pu[0].position.set(1.5,32.3,0);this.pu[1].position.set(-3.3,32.3,-2.8);for(const p of this.pu)r.group.add(p);
    const win=V(-.8,9.6,-2);this.interact.push({pos:win,r:1.9,label:()=>F.maki?'綱を継ぐ':'心棒と綱を はめる',enabled:()=>!!F.shin&&F.tsuna>F.maki,act:()=>G.scene_(async()=>{const n=F.tsuna;G.cam.shot([-4.5,this.lb.y+2.6,3.4],[0,this.lb.y+1.6,-1],.8,52);G.player.anim='crank';G.audio.sfx('board');await G.wait(1.1);G.audio.sfx('open');F.maki=n;G.player.anim=null;await G.ui.say('',n===1?['心棒がはまり、綱が張った。大樽が水の上で ぎい と鳴る。','水が引けば台は上がり、満ちれば下がる。笛の高い音で、上へ行けそうだ。']:n===2?['綱を継いだ。これで もう一つ上、南の棚まで届く。']:['綱を継いだ。東の棚も、いちばん上の戸も、もう届く。']);this.goal();})},
      {pos:win,r:1.6,label:'巻き胴を調べる',enabled:()=>!F.maki&&!(F.shin&&F.tsuna),act:()=>G.scene_(()=>G.ui.say('',[F.shin?'心棒ははまる。だが、巻く綱がない。':F.tsuna?'綱はある。だが、心棒が抜けていて 巻き胴が空回りする。':'巻き胴の心棒が抜け、綱も切れている。これでは台が上がらない。']))});
    this.liftY=null;let creak=0;this.dyn.push((dt,t,W)=>{const cap=CAP[F.maki],want=F.maki?Math.min(cap,9.6+(9-W)*2):9.6,o=this.liftY??want;this.liftY=o+cl(want-o,-3.2*dt,3.2*dt);const y=this.liftY;this.lb.y=y-.4;this.lift.position.y=y;win.y=y;
      const f=Math.max(.55,F.maki?Math.max(W,9-(y-9.6)/2):W);this.fb.y=f-.9;this.fl.position.set(-3.3,f-.35+Math.sin(t*1.3)*.04,-2.8);this.fl.rotation.y=Math.sin(t*.4)*.2;
      const set=(m,x,z,a,q)=>{m.position.set(x,a,z);m.scale.y=Math.max(.01,a-q);};set(this.rp[0],1.5,0,32,y+2.75);set(this.rp[1],-3.3,-2.8,32,f+.6);{const c=G.camera.position;this.rp[0].visible=Math.hypot(c.x-1.5,c.z)>.7;this.rp[1].visible=F.maki>0&&Math.hypot(c.x+3.3,c.z+2.8)>.7;}this.pu[0].rotation.z=y*1.2;this.pu[1].rotation.z=-y*1.2;
      if(Math.abs(y-o)>.004&&(creak+=dt)>1.1){creak=0;G.audio.sfx('board');}});
    // 浮き扉(C の入口)。樽の上に板戸が載り、水面から .6 上に浮く
    const d=new Batch();for(let i=0;i<5;i++)d.box(.5,3,.2,i%2?0x6c4f36:0x7a5a3c,{x:-1.05+i*.525,y:1.5});d.box(2.5,.18,.32,PAL.sabi,{y:.2}).box(2.5,.18,.32,PAL.sabi,{y:2.7});for(const s of[-1,1]){d.box(.12,.9,.12,PAL.kiDark,{x:s*1.05,y:-.4});K.barrel(d,s*1.05,-.75,0,.24,.6);}
    const dm=d.mesh();r.group.add(dm);const db=this.box(0,4,-7.5,2.6,3,.6,0,{noClimb:true,moving:true});this.dyn.push((dt,t,W)=>{const y=Math.max(4,W+.6);db.y=y;dm.position.set(0,y+Math.sin(t*1.4)*.03,-7.5);});
    this.cp(0,5.6,2.2,{x:0,y:9.6,z:5.8,ry:Math.PI});this.foe('kani',3,0,3.5);}
  // ================= 入口の間
  roomA(K){const G=this.G,r=K.room('A',-7,7,8,19,8,15,.05);r.floor=9.6;K.floor(-6,6,8,18,9.6,.6);K.wall('z',-6.5,8,19,9,14.6);K.wall('z',6.5,8,19,9,14.6);K.wall('x',18.5,-6,6,9,14.6,[{a0:-1.3,a1:1.3,y0:9.6,y1:12.4}]);K.ceil(-6,6,8,18,14.4);
    r.g.box(2.6,2.8,.1,0x7fa6bd,{y:11,z:18.8});for(const s of[-1,1]){r.b.box(1.2,2.7,.12,PAL.kiDark,{x:s*1.75,y:10.95,z:17.5,ry:-s*1.15});K.lantern(s*5.2,11.4,9,9,{stand:1.8});}this.box(0,9.6,18.5,2.6,2.8,.6,0,{noClimb:true});
    K.jar(-5.2,9.6,16.6);K.jar(-4.4,9.6,17.2,.8);K.jar(-5.3,9.6,15.6,.7,0x4d5563);for(const[x,y,z]of[[4.9,10.1,16.9],[5,10.1,15.7],[4.95,11.1,16.3]])K.barrel(r.p,x,y,z);this.box(4.95,9.6,16.3,1,1.9,2.2,0,{noClimb:true});
    r.p.box(2.6,.12,.8,PAL.ki,{x:-4.6,y:10.4,z:12.5,ry:Math.PI/2}).box(.6,.8,.1,PAL.kiDark,{x:-4.6,y:10,z:11.5}).box(.6,.8,.1,PAL.kiDark,{x:-4.6,y:10,z:13.5}).box(.4,.05,.3,PAL.kinari,{x:-4.55,y:10.5,z:12.4,ry:.3}).lathe([[.001,0],[.12,.01],[.14,.1],[.1,.12]],PAL.sabi,{x:-4.5,y:10.46,z:13.1});this.box(-4.6,9.6,12.5,.8,.85,2.6);
    this.interact.push({pos:V(-4.1,9.6,12.5),r:1.8,label:'灯守の日誌を読む',act:()=>G.scene_(()=>G.ui.say('',['「灯が消えて幾年か。沖で沈んだ舟が、潮に押されて 竪穴の底へ集まってくる」','「あれらは灯を恨んでいるのではない。呼んでくれなかった灯を、待っているのだ」','「最上階の灯室は、内から 手 が押さえている。素手では開かぬ」']))},
      {pos:V(0,9.6,17.4),r:1.7,label:'塔の外へ出る',act:()=>{const a=G.anchors['塔の口'];G.go('umi',a?{...a}:undefined);}});K.end();}
  // ================= 樽蔵
  roomB(K){const r=K.room('B',8,23,-7,7,-1,13,.25),b=r.b;r.floor=0;K.floor(7,22,-6,6,0,1);K.wall('x',-6.5,8,23,0,12.4);K.wall('x',6.5,8,23,0,12.4);K.wall('z',22.5,-6,6,0,12.4);K.ceil(8,22,-6,6,12.2);
    K.floor(14.4,17.6,-4.2,-.8,3,3,'ishi',{noClimb:true});               // 先の筏が乗る石の台
    K.floor(18.5,22,-6,6,6.4,1,'ishi');for(const z of[-5,0,5])b.box(.5,5.4,.5,PAL.kiDark,{x:18.9,y:2.7,z});
    for(let i=0;i<8;i++){const y=6.8+.4*i,x=18.25-.5*i;this.box(x,y-.5,5,.5,.5,2);b.box(.48,.3,2,0x7a5a3c,{x,y:y-.15,z:5});}b.box(5,.2,.2,PAL.kiDark,{x:16.4,y:7.75,z:4.1,rz:-.67});K.floor(8,14.5,4,6,9.6,.5,'ita');for(const x of[9,14])b.box(.24,9.2,.24,PAL.kiDark,{x,y:4.6,z:4.15,shade:.5});
    K.lantern(21.6,7.4,3.6,10,{stand:1});K.lantern(9,10.5,5.6,8,{stand:.9});K.lantern(8.6,3.4,-5.4,10);b.box(.6,.1,.6,PAL.kiDark,{x:8.6,y:3.35,z:-5.4});
    for(const[x,y,z]of[[9.2,.5,4.6],[10.4,.5,5.1],[9.4,.5,3.4],[21.3,6.9,5.3]])K.barrel(r.p,x,y,z,.5,1);this.box(9.7,0,4.4,2,1,2.4);this.cyl(21.3,6.4,5.3,.5,1,{cam:false});
    for(const x of[10.45,13.55])for(const z of[-1,-4])b.box(.14,4,.14,PAL.sabi,{x,y:2,z});for(const z of[-1,-4])b.box(3.2,.14,.14,PAL.sabi,{x:12,y:4,z});
    K.sign(9.1,0,1.9,Math.PI/2,'樽蔵の覚え書きを読む',['「樽筏は 水といっしょに上がる。鉄の枠につないだ筏は、枠の高さまで」','「先の筏は石の台の上。水が台を越せば、ひとりでに浮く」']);K.end();
    const raft=(x,z,chain)=>{const q=new Batch();for(const s of[-.8,.8])for(const u of[-.7,.7])K.barrel(q,s,-.32,u,.42,1.1,{rx:1.57});for(let i=0;i<5;i++)q.box(2.6,.12,.48,i%2?0x85643f:0x7a5a3c,{z:-1.04+i*.52});if(chain)q.box(2.7,.1,.14,PAL.sabi,{y:.03,z:.9}).box(2.7,.1,.14,PAL.sabi,{y:.03,z:-.9});const m=q.mesh();r.group.add(m);return{m,b:this.box(x,0,z,2.6,.5,2.6,0,{moving:true}),x,z};},
      A=raft(12,-2.5,1),B=raft(16,-2.5),put=(q,top,t)=>{q.b.y=top-.5;q.m.position.set(q.x,top-.06+Math.sin(t*1.4+q.x)*.02,q.z);};this.dyn.push((dt,t,W)=>{put(A,cl(W+.25,.5,3.5),t);put(B,Math.max(3.5,W+.25),t);});
    this.item(r,'shin',21.1,6.4,-2.6,'心棒を取る','滑車の心棒',['ずしりと重い。昇り台の巻き胴に はまりそうだ。'],()=>{this.F.shin=1;},()=>!!this.F.shin);
    this.bar(r,'sc1',7.5,9.6,5,'x',[8.7,9.6,5],[6.4,9.6,5]);this.cp(9.5,0,2,{x:9.5,y:0,z:0,ry:Math.PI/2});this.cp(20,2,2,{x:20,y:6.4,z:1.5,ry:-Math.PI/2});this.foe('kani',20,6.4,1.2);}
  // ================= 浮き扉の水路
  roomC(K){const r=K.room('C',-6,6,-31,-8,1,13.4,.3);r.floor=4;K.floor(-5,5,-30.5,-7,2,1);K.floor(-5,5,-10.5,-8,4,2);K.wall('z',-5.5,-31,-8,1.5,13.4);K.wall('z',5.5,-31,-8,1.5,13.4);K.wall('x',-30.5,-5,5,1.5,13.4);K.ceil(-5,5,-30,-8,13);
    K.floor(-5,5,-30,-26.4,9,.6,'ishi');for(const x of[-4,4])r.b.box(.5,6.4,.5,PAL.kiDark,{x,y:5.2,z:-26.8});
    K.floor(3.2,5,-26.4,-8.8,9,.5,'ita',{noClimb:true,along:'x'});K.floor(3.2,5,-8.8,-7,9.3,.8,'ita',{along:'x'});
    K.wall('x',-15.2,-5,3.2,6.9,13);K.wall('x',-15.2,3.2,5,6.9,8.5);r.b.box(8.2,.12,1.15,PAL.sabi,{x:-.9,y:6.95,z:-15.2});   // 垂れ壁
    K.floor(.9,3.2,-14.8,-12.2,6.4,4.4,'ishi');                             // 途中の棚
    K.lantern(2.9,6.4,-14.5,10);K.lantern(-4.4,5.2,-8.7,9,{stand:1.2});K.lantern(-4.3,10,-29.3,10,{stand:1});K.lantern(4.75,10.2,-20,9,{stand:1.2});
    K.jar(4,9,-29);K.jar(3.2,9,-29.4,.8);K.sign(2.6,4,-8.6,Math.PI,'水路の覚え書きを読む',['「筏は綱をたどり、水が満ちるほど奥へ進む」','「垂れ壁は低い。立ったままでは くぐれぬ。泳げば頭ひとつの差で抜けられる」'],1.8);K.end();
    const q=new Batch();for(const u of[-.7,.7])K.barrel(q,0,-.32,u,.44,2.4,{rz:1.57});for(let i=0;i<5;i++)q.box(.5,.12,2.4,i%2?0x85643f:0x7a5a3c,{x:-1.04+i*.52});const m=q.mesh();r.group.add(m);const b=this.box(-1,2,-12,2.6,.5,2.4,0,{moving:true});
    const zOf=W=>-12-(cl(W,5,9)-5)*3.2;this.dyn.push((dt,t,W)=>{const z=zOf(W);b.vz=dt?(z-b.z)/dt:0;if(Math.abs(b.vz)>9)b.vz=0;if(z!==b.z){b.z=z;this.rehash(b);}const top=Math.max(2.5,W+.25);b.y=top-.5;m.position.set(-1,top-.06+Math.sin(t*1.3)*.02,z);});
    const g=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,18,6).rotateX(Math.PI/2),new THREE.MeshLambertMaterial({color:0x9a8256}));g.position.set(-2.4,8,-18.4);g.rotation.x=.303;r.group.add(g);   // 案内綱
    this.item(r,'tsuna',0,9,-28.4,'綱を取る','継ぎ綱',['油の染みた太い綱。昇り台の巻き胴に使える。'],()=>{this.F.tsuna=Math.max(1,this.F.tsuna);},()=>this.F.tsuna>=1);
    this.bar(r,'sc2',4.1,9.6,-7.5,'z',[4.1,9.3,-8.6],[4.1,9.6,-6.4]);this.cp(0,-9,2,{x:0,y:4,z:-9.2,ry:Math.PI});this.cp(0,-28,3,{x:1.8,y:9,z:-28,ry:0});this.foe('kani',2.4,9,-27.4);}
  // ================= 暗い井戸(西)
  roomH(K){const G=this.G,r=K.room('H',-23,-8,-16.6,8,-1,14,.9);r.floor=9.6;K.floor(-22,-8,-7,7,0,1);K.floor(-10.5,-8,-7,7,9.6,1,'ishi');for(const z of[-6,2])r.b.box(.6,8.6,.6,PAL.iwa,{x:-10.1,y:4.3,z,shade:.5});
    K.wall('x',7.5,-23,-8,0,13.4);K.wall('z',-22.5,-7,7,0,13.4);K.wall('x',-7.5,-23,-8,0,13.4,[{a0:-17.3,a1:-14.3,y0:3.4,y1:6.2,frame:false}]);K.ceil(-22,-8,-7,7,13);K.stairs(-10.5,6,'x-',23,9.6,2);
    // 隠れた横穴
    K.floor(-18.3,-13.3,-16,-8,3.4,1);K.floor(-18.3,-13.3,-16,-10.6,5.2,1.8);K.wall('x',-16.4,-18.3,-13.3,2.4,10.4,[],.8);K.wall('z',-18.7,-16.8,-8,2.4,10.4,[],.8);K.wall('z',-12.9,-16.8,-8,2.4,10.4,[],.8);K.ceil(-18.3,-13.3,-16,-8,10);K.lantern(-17.7,5.2,-15.5,8);K.jar(-13.9,5.2,-15.4);
    K.sign(-9.2,9.6,2.6,-Math.PI/2,'井戸の覚え書きを読む',['「暗い井戸。壁のどこかに横穴がある。継ぎ綱の残りは そこへ仕舞った」','「油は水に浮く。灯を浮かべて潮を動かせば、井戸の壁を上から下まで照らせる」','「灯に照らして消える石は、石ではない」']);K.end();
    const f=new Batch();stones(f,'x',-7.46,-17.35,-14.25,3.35,6.25,.9);r.group.add(lampMesh(f,'fake'));   // 横穴をふさぐ幻の石
    const d=new Batch();for(const[x,y,z,s]of[[-19.6,5.4,-6.95,0],[-12.6,2.2,-6.95,0],[-21.95,6.2,-3.2,1],[-21.95,2.6,1.6,1]]){const W=(w,h,a,q,c,t)=>s?d.box(t,h,w,c,{x,y:y+q,z:z+a}):d.box(w,h,t,c,{x:x+a,y:y+q,z});W(1.7,2.2,0,0,0x0a0f18,.12);W(.14,2.3,-.9,0,PAL.ki,.2);W(.14,2.3,.9,0,PAL.ki,.2);W(2.1,.2,0,1.2,PAL.ki,.24);}r.group.add(lampMesh(d,'fake'));   // にせの横穴
    this.item(r,'tsuna',-15.8,5.2,-14.2,'綱を取る','継ぎ綱',['これで最上階まで届く長さになった。'],()=>{this.F.tsuna=3;},()=>this.F.tsuna>=3);
    this.cp(-9.2,5.6,1.6,{x:-9.2,y:9.6,z:5.4,ry:-Math.PI/2});this.trigger(-9.2,5.6,1.8,()=>{if(!this.F.toko)G.ui.toast('まっくらだ。灯がなければ 何もわからない');},{once:false,y:9.6});}
  // ================= 灯壺の間
  roomD(K){const G=this.G,F=this.F,r=K.room('D',-8,8,-29,-8,13.5,22.4,()=>F.toko?(F.tsuna>=2?.62:.88):.12);r.floor=16;
    K.floor(-7,7,-16.5,-8,16,.6);K.floor(-7,7,-22,-16.5,14,.6);K.floor(-7,7,-28,-22,16,2.4,'ishi',{noClimb:true});K.wall('z',-7.5,-29,-8,14,22);K.wall('z',7.5,-29,-8,14,22);K.wall('x',-28.5,-7,7,14,22);K.ceil(-7,7,-28,-8,21.6);r.b.box(13.9,1.9,.3,0x465469,{y:15,z:-16.6});this.box(0,14,-16.4,14,1.9,.4,0,{noClimb:true});
    K.stairs(-6.2,-16.5,'z-',4,16,1.6,.4,.6,14);
    // 灯芯の作業場
    r.p.box(3.4,.14,1,PAL.ki,{x:-4.6,y:16.85,z:-9.2}).box(.14,.85,.8,PAL.kiDark,{x:-6,y:16.4,z:-9.2}).box(.14,.85,.8,PAL.kiDark,{x:-3.2,y:16.4,z:-9.2});this.box(-4.6,16,-9.2,3.4,.9,1);for(let i=0;i<5;i++)r.p.cyl(.05,.06,.2,PAL.kinari,{x:-5.8+i*.5,y:17.02,z:-9.1});K.jar(5.8,16,-9.2,1.2);K.jar(4.7,16,-9,.9);K.jar(6,16,-10.6,.9,0x4d5563);
    const n=this.lights.length;K.lantern(-6.4,17.2,-13,9,{stand:1.2});K.lantern(6.4,17.2,-13,9,{stand:1.2});const dl=this.lights.slice(n);for(const l of dl)l.on=!F.toko;
    K.sign(3.9,16,-15.2,0,'梁の覚え書きを読む',['「灯壺の使い方。その場で使えば足もとへ、歩きながら使えば前へ 油を放る。灯せるのは三つまで」','「見えている梁が梁とはかぎらぬ。暗がりに梁がないともかぎらぬ」'],1.9);
    K.sign(-3.6,16,-22.9,0,'奥の覚え書きを読む',['「灯にかざして消えるものは、はじめから無いものだ」','「亡者は無いものを見せる。避ければ、いつまでも在る」'],1.8);K.end();
    const R=new Batch(),P=new Batch();for(const[q,x]of[[R,3],[P,-1.6]]){for(let i=0;i<7;i++)q.box(1.2,.24,.74,i%2?0x8d6a45:0x7a5a3c,{x,y:15.88,z:-16.9-i*.78});q.box(.2,.3,5.4,PAL.kiDark,{x,y:15.62,z:-19.25});}this.box(3,15.6,-19.25,1.2,.4,5.5);
    stones(P,'x',-24.8,-7,7,16,21.6,.8);r.group.add(lampMesh(R,'real'),lampMesh(P,'fake'));
    this.item(r,'toko',0,16,-12.4,'灯壺を取る','灯壺',()=>['持ったとたん、部屋の灯が 吸われるように消えた。中に菜種油が入っている。',`道具のボタン(${G.input.label?.('tool')||'R'})で油をこぼして灯をともす。止まっていれば足もとへ、歩きながらなら前へ放る。`],()=>{F.toko=1;const p=G.player;if(!p.tools.includes('toko'))p.tools.push('toko');p.tool='toko';for(const l of dl)l.on=false;G.story?.event?.('tou_tool');},()=>!!F.toko);
    this.item(r,'tsuna',0,16,-26.6,'綱を取る','継ぎ綱',['昇り台の巻き胴に継げば、もう一つ上の棚へ届く。'],()=>{F.tsuna=Math.max(2,F.tsuna);},()=>F.tsuna>=2);this.cp(1.5,-9,1.8,{x:1.5,y:16,z:-9.4,ry:Math.PI});}
  // ================= 迷い梁
  roomE(K){const G=this.G,F=this.F,r=K.room('E',-10,10,8,33,16,27,()=>F.eLit?.1:.93);r.floor=20.4;
    K.floor(-9,9,7,32,16.4,.8);K.floor(-9,9,8,11,20.4,.8,'ishi');r.b.box(17.9,3.2,.3,0x3a4a60,{y:18,z:10.8});this.box(0,16.4,9.5,18,3.2,3,0,{noClimb:true});K.floor(-9,9,28.6,32,20.4,4,'ishi',{noClimb:true});
    K.wall('z',-9.5,8,33,16,26);K.wall('z',9.5,8,33,16,26);K.wall('x',32.5,-9,9,16,26);K.wall('x',7.5,-10,-8,16,26);K.wall('x',7.5,8,10,16,26);K.ceil(-9,9,8,32,25.6);K.stairs(-8.1,11,'z+',10,20.4,1.8,.4,.5,16.4);
    for(const[x,z]of[[-5,16.5],[5,16.5],[-5,23],[5,23]])K.floor(x-.9,x+.9,z-.9,z+.9,20.4,4,'ishi',{noClimb:true});
    K.lantern(8.2,21.6,9,7,{stand:1.2});K.sign(-2.2,20.4,9.2,0,'梁の間の覚え書きを読む',['「柱から柱へ、梁を五つ。灯を置いて、足もとを たしかめてから渡れ」','「落ちても怪我はない。西の石段から戻れる」'],1.9);
    K.jar(-7.6,20.4,31);K.jar(-6.5,20.4,31.3,.8,0x4d5563);K.jar(7.4,20.4,31,1.1);r.p.lathe([[.001,0],[.5,.02],[.3,.2],[.18,.5],[.2,1],[.7,1.3],[.62,1.35],[.001,1.2]],0x59616b,{x:4.2,y:20.4,z:30.4});this.cyl(4.2,20.4,30.4,.5,1.3,{cam:false});K.end();
    // 本物の梁と幻の梁は、ちょうど入れ違い
    const R=new Batch(),P=new Batch(),beam=(q,x0,z0,x1,z1)=>{const w=Math.abs(x1-x0),d=Math.abs(z1-z0),al=w>d,L=al?w:d,cx=(x0+x1)/2,cz=(z0+z1)/2,n=Math.round(L/.8);for(let i=0;i<n;i++){const a=-L/2+L/n*(i+.5);q.box(al?L/n-.04:1.15,.2,al?1.15:L/n-.04,i%2?0x8d6a45:0x7a5a3c,{x:cx+(al?a:0),y:20.3,z:cz+(al?0:a)});}q.box(al?L:.24,.3,al?.24:L,PAL.kiDark,{x:cx,y:20.05,z:cz});return[cx,cz,al?L:1.15,al?1.15:L];};
    for(const s of[[5,11,5,15.6],[-4.1,16.5,4.1,16.5],[-5,17.4,-5,22.1],[-4.1,23,4.1,23],[5,23.9,5,28.6]]){const[x,z,w,d]=beam(R,...s);this.box(x,20,z,w,.4,d);}
    for(const s of[[-5,11,-5,15.6],[5,17.4,5,22.1],[-5,23.9,-5,28.6]])beam(P,...s);r.group.add(lampMesh(R,'real'),lampMesh(P,'fake'));
    const fm=new THREE.Mesh(new Batch().cone(.4,1.2,0xf08a34,{y:.6}).cone(.26,.85,0xffd98a,{y:.45,z:.08}).geometry(),GLOW);fm.position.set(4.2,21.6,30.4);fm.visible=!!F.eLit;r.group.add(fm);const el={pos:V(4.2,22.8,29.4),I:46,dist:34,on:!!F.eLit};this.lights.push(el);this.dyn.push((dt,t)=>{fm.scale.y=1+.1*Math.sin(t*12);});
    this.interact.push({pos:V(4.2,20.4,30.4),r:2,label:'大燭台に 灯をうつす',enabled:()=>!F.eLit&&!!F.toko,act:()=>{F.eLit=1;el.on=true;fm.visible=true;G.audio.sfx('resonate');G.fx.burst(4.2,21.8,30.4,0xffc26a,14,3);G.ui.toast('部屋じゅうの梁が 見えるようになった');}});
    this.item(r,'uo',0,20.4,30.4,'魚油を取る','魚油の壺',()=>['菜種油の倍ほど広く照らす。だが、においが亡者を呼ぶ。',`構え(${G.input.label?.('guard')||'K'})ながら 道具(${G.input.label?.('tool')||'R'})で、菜種油と魚油を入れ替えられる。`],()=>{F.uo=1;F.oil='uo';},()=>!!F.uo);
    this.cp(1.5,9,1.8,{x:1.5,y:20.4,z:9.2,ry:0});this.cp(0,30,3,{x:0,y:20.4,z:29.6,ry:Math.PI});this.foe('funashizu',0,16.4,20);this.foe('funashizu',4,16.4,26);}
  // ================= 柄杓の間
  roomF(K){const G=this.G,F=this.F,r=K.room('F',8,23,-7,7,23,30,()=>F.hisyaku?.3:.72),b=r.b;r.floor=24;K.floor(8,22,-6,6,24,.6);K.wall('x',-6.5,8,23,23.4,30);K.wall('x',6.5,8,23,23.4,30);K.wall('z',22.5,-6,6,23.4,30);K.ceil(8,22,-6,6,29.4);
    b.box(5,.9,.4,0x5c6b78,{x:19,y:24.45,z:-2.6}).box(5,.9,.4,0x5c6b78,{x:19,y:24.45,z:2.6}).box(.4,.9,5,0x5c6b78,{x:16.6,y:24.45});this.box(19,24,0,5.2,.9,5.6,0,{noClimb:true,cam:false});b.box(4.8,.05,5,0x163c54,{x:19,y:24.72});
    K.lantern(9,25.2,5.4,8,{stand:1.2});K.jar(21,24,5,1.1);
    K.sign(10,24,-2.6,Math.PI/2,'柄杓の覚え書きを読む',['「沖の亡者は 柄杓をくれ と言う。底のある柄杓をやれば、その柄杓で水を汲み、舟を沈める」','「底を抜いた柄杓をやれ。いくら汲んでも、水はたまらぬ」','「底があるか無いか、暗がりでは わからぬ。にせの底は、灯のもとで消える」'],2);
    this.rackF=new Rack(this,r,[[10.7,24,-5.6,0],[12.2,24,-5.6,0],[13.7,24,-5.6,0],[15.2,24,-5.6,0]],1,()=>!F.hisyaku);K.end();
    const h=deadHand();h.scale.setScalar(1.25);const arm=new THREE.Mesh(new THREE.CylinderGeometry(.34,.5,2.4,8),DEAD);r.group.add(h,arm);let k=F.hisyaku?0:1;this.dyn.push((dt,t)=>{k+=((F.hisyaku?0:1)-k)*Math.min(1,dt*1.5);h.visible=arm.visible=k>.02;h.position.set(17.2,24.2+k*1.1+Math.sin(t*1.2)*.07,0);h.rotation.set(0,-Math.PI/2,0);arm.position.set(18.2,23.65+k*.9,0);arm.rotation.z=1.0;});
    this.interact.push({pos:V(15.6,24,0),r:1.9,label:'柄杓を渡す',enabled:()=>!F.hisyaku&&!!this.carry,act:()=>{const c=this.drop();if(!c.hole){G.audio.sfx('splash');G.fx.splash(15.8,24.6,0,26);G.player.set('hurt');G.player.vel.set(-9,3,0);G.cam.kick(.3);this.rackF.fill();G.ui.toast('底のある柄杓だった。汲んだ水を 浴びせられた');return;}
      G.scene_(async()=>{G.cam.shot([13,26.6,3.4],[17,25,0],.8,46);G.audio.sfx('resonate');G.fx.ring(17,25.4,0,0x9fd8e0,2.4);F.hisyaku=1;this.rackF.clear();await G.wait(1.6);G.player.anim='lift';G.audio.sfx('get');await G.ui.say('',['手は、底のない柄杓で 何度も水をすくった。やがて満足したように 沈んでいった。','水の底から、束ねた柄杓が浮いてきた。底のあるもの、無いもの、まぜこぜだ。','柄杓の束を手に入れた。上の戸を押さえる手も、これを待っているのだろう。']);G.player.anim=null;this.goal();});}},
      {pos:V(15.6,24,0),r:1.7,label:'手を見る',enabled:()=>!F.hisyaku&&!this.carry,act:()=>G.scene_(()=>G.ui.say('',['水の中から白い手が出て、手のひらを上に向けている。……何かを欲しがっている。']))});
    this.cp(9.2,0,1.6,{x:9.2,y:24,z:0,ry:Math.PI/2});}
  /** 柄杓を持つ・はなす */
  take(hole){this.drop();const o=ladle(hole);o.scale.setScalar(.62);o.position.set(0,.3,.12);o.rotation.set(.3,0,0);this.G.player.fig.b.handL.add(o);this.carry={hole,o};this.G.audio.sfx('climb');}
  drop(){const c=this.carry;if(c)c.o.parent?.remove(c.o);this.carry=null;return c;}
}
/** 柄杓掛け。places:[x,y,z,ry]、holes 本だけ底が抜けている */
export class Rack{
  constructor(zone,room,places,holes,on){this.z=zone;this.g=room.group;this.pl=places;this.n=holes;this.it=[];const b=room.p;for(const[x,y,z,ry]of places){const s=Math.sin(ry),c=Math.cos(ry);b.box(1.3,2.1,.1,PAL.kinari,{x:x-s*.35,y:y+1.25,z:z-c*.35,ry}).box(1.4,.12,.3,PAL.kiDark,{x:x-s*.3,y:y+2.3,z:z-c*.3,ry}).box(1.4,.12,.3,PAL.kiDark,{x:x-s*.3,y:y+.25,z:z-c*.3,ry});zone.box(x-s*.35,y,z-c*.35,1.4,2.3,.3,ry,{noClimb:true,cam:false});}
    places.forEach(([x,y,z,ry],i)=>zone.interact.push({pos:V(x+Math.sin(ry)*.7,y,z+Math.cos(ry)*.7),r:1.25,label:'柄杓を取る',enabled:()=>on()&&!!this.it[i],act:()=>{const q=this.it[i];this.back();zone.take(q.hole);zone.carry.from=[this,i];this.g.remove(q);this.it[i]=null;}}));this.it=places.map(()=>null);if(on())this.fill();}
  /** 持っていた物を元の場所へ返す */
  back(){const c=this.z.carry;if(c?.from){const[r,i]=c.from;r.put(i,c.hole);}}
  put(i,hole){const[x,y,z,ry]=this.pl[i],o=ladle(hole);o.position.set(x,y+1.72,z);o.rotation.set(0,ry,0);this.g.add(o);this.it[i]=o;}
  clear(){for(const o of this.it)if(o)this.g.remove(o);this.it=this.pl.map(()=>null);}
  fill(){this.clear();const h=new Set();while(h.size<this.n)h.add(Math.floor(Math.random()*this.pl.length));this.pl.forEach((_,i)=>this.put(i,h.has(i)));}
}
