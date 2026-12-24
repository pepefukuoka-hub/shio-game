// 三夜の炉。部屋の組み立てと進行。部品は ro-kit.js、主は ro-kera.js
// G.flags.ro = {night:0..3, stair, l1,l2,l3, ember, j0..j2, wheel, sand, scale, s1,s2, tool, pin, a,b, wind, lift, k_*:倒した, clear}
import * as THREE from 'three';
import {Zone} from '../core/zone.js';import {Batch,PAL} from '../core/toon.js';import {SKIES} from '../world/env.js';import {waterPlane} from '../world/sea.js';import {spawnEnemy} from '../actors/enemies.js';
import {C,Room,Gate,Fumi,Lift,Kaza,Raft,Sparks,ring,sign,notch,jar,cl,mv,installFuigo} from './ro-kit.js';import {buildKera} from './ro-kera.js';
// 夜ごとの光
Object.assign(SKIES,{
  ro0:{...SKIES.ro,top:0x0c0e16,horizon:0x1b1a24,sun:0xb9c4e0,sunI:1.35,hemiS:0x8088a4,hemiG:0x3c3440,hemiI:1.25,near:22,far:95},
  ro1:{...SKIES.ro,top:0x1a0f12,horizon:0x3a1c18,sun:0xffcfa8,sunI:1.5,hemiS:0xac948c,hemiG:0x58403a,hemiI:1.25,near:24,far:105},
  ro2:{...SKIES.ro,top:0x2a1310,horizon:0x5a2816,sun:0xffc898,sunI:1.75,hemiS:0xc4a08c,hemiG:0x6c4638,hemiI:1.35,near:24,far:110},
  ro3:{...SKIES.ro,top:0x4a1c10,horizon:0x8a4018,sun:0xffe6b8,sunI:2.0,hemiS:0xdcbc94,hemiG:0x7c5a40,hemiI:1.45,near:26,far:115}});
const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
if(typeof window!=='undefined'){const f=()=>window.G?.toolUse?installFuigo(window.G):setTimeout(f,50);setTimeout(f,0);}
const GOAL=['炉に入れる種火をさがす','二階へ。砂鉄を炉まで流す','三階へ。大きな風を炉に送る','炉の底へ下りる'];
export class Ro extends Zone{
  constructor(G){super(G,'ro');installFuigo(G);this.rooms=[];this.jars=[];this.links=[];this.noTide=true;this.floorY=-14;this.music='ro';this.sky='ro0';this.spawn={x:0,y:0,z:29,ry:PI};this.sparks=new Sparks(this);this.cur=null;
    this.L=[0,1].map(()=>{const l=new THREE.PointLight(0xffa050,0,26,1.3);this.group.add(l);return l;});
    this.entry();this.hall();this.bellows();this.lantern();this.gutter();this.scale();this.stones();this.shaft();this.great();this.descent();buildKera(this);
    for(const r of this.rooms)r.finish();this.sync();}
  get F(){return this.G.flags.ro??={night:0};}
  get night(){return this.F.night||0;}
  set(k,v=true){this.F[k]=v;}
  link(a,b,x,y,z,d=17){this.links.push({a:this[a],b:this[b],p:V(x,y,z),d});}
  /** 印から全部を組み直す */
  sync(){for(const r of this.rooms){for(const f of r.syncs)f();this.clearFoes(r);}for(const j of this.jars)j();this.sky='ro'+this.night;}
  clearFoes(r){for(const e of r.foes)e.remove?e.remove():this.removeEntity(e);r.foes=[];r.live=false;}
  enter(){this.sync();this.cur=null;const p=this.G.player.pos;this.G.checkpoint={x:p.x,y:p.y,z:p.z,ry:this.G.player.ry};this.see(0);this.G.env.set(this.sky,0);if(!this.F.clear)this.G.ui.objective(GOAL[this.night]);}
  exit(){this.G.ui.bossBar();for(const r of this.rooms)this.clearFoes(r);this.kera?.reset();}
  onRetry(){for(const r of this.rooms)this.clearFoes(r);for(const j of this.jars)j();this.cur=null;this.kera?.reset();this.G.ui.bossBar();this.G.audio.music('ro');}
  /** 敵。list:[[種類,x,y,z,opts]] key:倒したら覚える印 */
  foe(r,key,list,when){r.wave=r.wave||[];r.wave.push({key,list,when});}
  spawnWaves(r){for(const w of r.wave||[]){if(this.F['k_'+w.key]||w.on&&r.foes.some(e=>e._wv===w&&!e.dead)||w.when&&!w.when())continue;if(w.on)continue;w.on=true;let n=0,got=0;for(const[t,x,y,z,o]of w.list){const e=spawnEnemy(this,t,x,y,z,{territory:9,...o,onDie:(...a)=>{o?.onDie?.(...a);if(--n<=0)this.set('k_'+w.key);}});if(e){n++;got++;e._wv=w;r.foes.push(e);}}if(!got)w.on=false;}}
  see(dt){const G=this.G,P=G.player,p=P.pos;let c=this.rooms.find(r=>r.has(p))||this.cur||this.entryR;
    if(c!==this.cur){const old=this.cur;this.cur=c;if(old&&old!==c&&!old.links?.includes(c))this.clearFoes(old);for(const w of c.wave||[])if(!c.foes.some(e=>e._wv===w&&!e.dead))w.on=false;c.cp=true;c.onEnter?.();if(!this.F['v_'+c.id]&&c.name&&!G.cutscene){this.F['v_'+c.id]=1;G.ui.toast(c.name,3);}}
    // 部屋に入って落ち着いた所を再開点に
    if(c.cp&&c.has(p,.5)&&P.grounded&&P.state==='move'&&!this.floor(p.x,p.z,p.y).box?.moving){c.cp=false;if(!c.noCp)G.checkpoint={x:p.x,y:p.y,z:p.z,ry:P.ry};}
    for(const r of this.rooms)r.vis=r===c;for(const l of this.links)if((l.a===c||l.b===c)&&l.p.distanceTo(p)<l.d)l.a.vis=l.b.vis=true;for(const r of this.rooms)r.g.visible=r.vis;
    this.spawnWaves(c);
    // 点光源は2つだけを、いる部屋の火へ寄せる
    const src=c.lights.map(l=>typeof l==='function'?l():l).filter(l=>l&&l[4]>0).sort((a,b)=>p.distanceTo(V(a[0],a[1],a[2]))-p.distanceTo(V(b[0],b[1],b[2])));this.L.forEach((l,i)=>{const s=src[i];if(!s){l.intensity*=.9;return;}const k=dt?Math.min(1,dt*4):1;if(l.s!==s[0]+s[2]*99){l.s=s[0]+s[2]*99;l.intensity=0;l.position.set(s[0],s[1],s[2]);}l.color.set(s[3]);l.intensity+=(s[4]*(1+.06*Math.sin(G.time*11+i))-l.intensity)*k;l.distance=s[5]||22;});}
  update(dt,t){for(const r of this.rooms){for(const f of r.ups)f(dt,t);if(r.g.visible)r.tick(dt,t);}this.sparks.up(dt);super.update(dt,t);this.see(dt);}
  use(x,y,z,label,act,enabled,r=1.7){this.interact.push({pos:V(x,y,z),r,label,act,enabled});}
  say(l){return this.G.scene_(()=>this.G.ui.say('',l));}
  /** 夜を進める演出 */
  async nextNight(n){const G=this.G;await G.scene_(async()=>{const S={1:[[8,3.2,12.5],[0,3,0]],2:[[-9,8.5,-12],[0,7,0]],3:[[8.5,14.5,12.5],[0,9,0]]}[n];G.cam.shot(S[0],S[1],1.1,60);await G.wait(1.3);G.audio.sfx('fire');G.audio.sfx('rumble');G.cam.kick(.3);this.set('night',n);this.sky='ro'+n;G.env.set(this.sky,2.5);for(let i=0;i<10;i++)G.fx.burst((Math.random()-.5)*8,n*4-1+Math.random()*2,(Math.random()-.5)*11,0xffa63a,8,5);
      await G.ui.title(['','一夜','二夜','三夜'][n],['','火が入った','鉄が湧く','炉の底が鳴いている'][n],2.4);
      const L={1:[[[-6,8.5,2],[0,5.4,12.5]],'熱で、一の札の鉄板が平らになった。'],2:[[[1,9,-4],[7.5,5,-12.5]],'一の鉄板はそり返り、二の鉄板が平らになった。松脂の戸も溶けた。'],3:[[[5.5,4.6,-6.5],[0,1.5,-14]],'火が上へ集まり、下の煙の道が空いた。底への戸が開いた。']}[n];G.cam.shot(L[0][0],L[0][1],1.4,62);await G.wait(1.7);await G.ui.say('',L[1]);});G.ui.objective(GOAL[n]);}
  // ------------------------------------------------------------ 1 前の間
  entry(){const R=this.entryR=new Room(this,'entry','灰落としの間',[-6,6,0,7,16,32]);R.shell({holes:[{s:'n',a:0,w:3,y:0,h:3.4},{s:'s',a:0,w:3,y:0,h:3.2}]});
    R.solid(-6,-2.2,0,1.1,21.5,24,C.stone,{climb:true});R.solid(2.2,6,0,1.1,21.5,24,C.stone,{climb:true});R.solid(-2.2,2.2,0,1.1,21.5,24,C.stone,{climb:true});
    for(const[x,z,s]of[[-4.6,18.4,.7],[4.8,18.8,.8],[4.9,27.5,.6],[-5,28.5,.7]]){R.b.cone(s*1.3,s*1.2,C.ash,{x,y:s*.55,z,seg:8});this.box(x,0,z,s*1.4,s*.8,s*1.4,.4,{cam:false});}
    new Gate(R,0,0,15.5,3,3.4,'x',()=>!!this.F.g0,{style:'wood'});ring(R,0,2.1,16.35,()=>{this.set('g0');},{enabled:()=>!this.F.g0});
    sign(R,2.5,0,19.4,['「火は三晩。一夜ごとに、鉄の道が変わる」','「輪には鉤をかけて引け」（道具のボタン）'],PI);R.doorLamps(0,0,16,'x',3,1,true);R.doorLamps(0,0,32,'x',3,-1,true);jar(R,-4.9,0,25.4);
    new Gate(R,0,0,32.6,3,3.2,'x',()=>false,{style:'wood'});this.use(0,0,31,'外へ出る',()=>{const a=this.G.anchors['炉の口']||{x:-182,z:-134,ry:0};this.G.go('umi',a);});
    R.lights=[[0,3,17.5,0xffa050,18,16],[0,3,30,0x9fb0d8,12,14]];}
  // ------------------------------------------------------------ 2 炉の間(三階まで吹き抜け)
  hall(){const R=this.hallR=new Room(this,'hall','炉の間',[-14,14,0,18,-14,14]),B=R.b,N=()=>this.night;
    R.shell({floor:0x5a4138,holes:[{s:'s',a:0,w:3,y:0,h:3.4},{s:'s',a:4,w:2.6,y:10,h:3.2},{s:'e',a:-7,w:2.6,y:0,h:3.2},{s:'e',a:7,w:2.6,y:5,h:3.2},{s:'e',a:-10.5,w:2.4,y:10,h:3},{s:'w',a:7,w:2.6,y:5,h:3.2},{s:'w',a:-12,w:2.4,y:5,h:3},{s:'n',a:0,w:3.6,y:0,h:3.6},{s:'n',a:-8,w:2.6,y:5,h:3.2}]});
    // 炉
    const tap=(w0,d0,w1,d1,y0,y1,c)=>{const g=new THREE.CylinderGeometry(Math.SQRT1_2,Math.SQRT1_2,1,4,1).rotateY(PI/4).toNonIndexed(),P=g.attributes.position;for(let i=0;i<P.count;i++){const u=P.getY(i)>0;P.setXYZ(i,P.getX(i)*(u?w1:w0),u?y1:y0,P.getZ(i)*(u?d1:d0));}g.computeVertexNormals();B.geo(g,c,{shade:.4});};
    for(const s of[-1,1])R.solid(s<0?-4.5:1.2,s<0?-1.2:4.5,0,2.8,-5,5,0x8c4632,{lip:false});this.box(0,2.8,0,9,11,10,0,{noClimb:true});
    tap(9.2,10.2,9,10,2.8,5.6,0x94492f);tap(8.6,9.6,8.2,9.2,5.6,9.4,0x9c5136);tap(7.8,8.8,7,8,9.4,13.8,0xa65a3c);B.box(9.4,.5,10.4,C.ironD,{y:2.95});B.box(9.2,.5,10.2,C.ironD,{y:5.6});B.box(8.4,.5,9.4,C.ironD,{y:9.4});B.box(7.3,.5,8.3,C.ironD,{y:13.8});
    for(const s of[-1,1])for(let i=0;i<4;i++){B.box(.35,11.2,.4,C.iron,{x:s*(4.3-.14*i*0),y:8.2,z:(i-1.5)*2.9,rz:s*.055});}
    // 炉のほど穴(夜ごとに下の段から灯る)
    this.heat=[0,1,2].map(i=>{const y=[4.2,7.4,11.4][i],w=[4.62,4.32,3.82][i],d=[5.12,4.82,4.35][i],b=new Batch();for(let k=0;k<5;k++)for(const s of[-1,1])b.box(.12,.75,.55,0xffffff,{x:s*w,y,z:(k-2)*1.65,shade:0});for(let k=0;k<4;k++)for(const s of[-1,1])b.box(.55,.75,.12,0xffffff,{x:(k-1.5)*1.7,y,z:s*d,shade:0});const m=new THREE.Mesh(b.geometry(),new THREE.MeshBasicMaterial({color:0x1c1416}));R.g.add(m);return{m,k:0};});
    const HOT=[0x1c1416,0xd4481c,0xff8a2a,0xffd070].map(c=>new THREE.Color(c));R.ups.push((dt,t)=>this.heat.forEach((h,i)=>{const w=N()>i?Math.min(3,N()-i):0;h.k=mv(h.k,w,dt*.8);const a=Math.floor(h.k),f=h.k-a;h.m.material.color.copy(HOT[a]).lerp(HOT[Math.min(3,a+1)],f).multiplyScalar(.93+.07*Math.sin(t*6+i*2));}));
    // 炎: 炉の口、煙の道、てっぺん
    R.fire(2.9,.5,4.7,1.5,{on:()=>N()>=1});for(const[x,z]of[[-2,-2],[1.8,1],[-1,2.6],[1.2,-2.6]])R.fire(x,13.8,z,2.4,{on:()=>N()>=2});R.fire(0,13.8,0,4.2,{on:()=>N()>=3});
    for(let i=0;i<5;i++)R.fire((i%2-.5)*.9,0,(i-2)*2.1,1.7,{on:()=>N()===1||N()===2});
    const fl=this.box(0,0,0,2.4,2.8,9.4,0,{noClimb:true});R.ups.push(()=>{fl.solid=N()===1||N()===2;});
    B.box(1.9,1.9,.5,C.ironD,{x:2.9,y:1.1,z:5});B.box(1.2,1.2,.56,0x140c0c,{x:2.9,y:1,z:5.02,shade:0});R.solid(2,3.8,0,.35,5.2,6.4,C.stone,{climb:true});for(const s of[-1,1])notch(R,s*2.0,3.4,s*5.25,0);
    // 南北を分ける土塀
    for(const s of[-1,1])R.solid(s<0?-14:4.5,s<0?-4.5:14,0,4.4,-.5,.5,C.clayD,{lipCol:C.beam,top:C.beam});
    // 二階・三階の回廊
    const sl=(a,b,y,c,d)=>{R.solid(a,b,y-.5,y,c,d,C.beam);};
    sl(10.5,14,5,-14,14);sl(3.5,10.5,5,10.5,14);sl(-14,-3.5,5,10.5,14);sl(-14,-10.5,5,3,10.5);sl(-14,4,5,-14,-10.5);sl(-1.5,1.5,5,-10.5,-5);sl(10.5,14,10,-14,-4);sl(10.5,14,10,6,14);sl(-8,10.5,10,10.5,14);
    for(const[x,z,h]of[[10.7,-10.7,9.6],[10.7,10.7,9.6],[-10.7,10.7,4.6],[-10.7,-10.7,4.6],[-3.8,13.7,9.6],[3.8,13.7,9.6],[10.7,-4.3,9.6],[10.7,6.3,9.6]])R.post(x,0,z,h);
    // そり橋(札の夜だけ平らになる)
    this.plate(R,-3.5,3.5,5,12.25,1);this.plate(R,4,10.5,5,-12.25,2);
    for(const[x,z,n]of[[4.1,10.7,1],[-4.1,10.7,1],[10.8,-10.7,2],[3.6,-10.7,2]]){R.b.box(.9,.8,.14,C.beam,{x,y:6.4,z});R.b.box(.1,1.4,.1,C.beam,{x,y:5.7,z});for(const s of[-1,1])notch(R,x,6.4,z+s*.09,n);}
    // 近道1: 吊り段(二階東から鉤で下ろす)
    this.stair(R);
    // 近道2: 炭かご(一階南西と三階南)
    this.basket(R);
    // 炉に種火
    this.use(2.9,.35,6,'炉に種火を入れる',()=>{this.nextNight(1);},()=>N()===0&&this.F.ember,2);this.use(2.9,.35,6,'火口をのぞく',()=>this.say(['灰は冷えきっている。種火がいる。','炉の下に、北へ抜ける煙の道がある。']),()=>N()===0&&!this.F.ember,1.6);
    // 砂鉄の口
    B.cyl(1.1,.5,1.3,C.iron,{x:0,y:6.3,z:-5.9,seg:4,ry:PI/4}).box(.2,1.6,.2,C.sabi,{x:1.25,y:5.8,z:-6.3});this.use(0,5,-7,'砂鉄を炉へ落とす',()=>this.nextNight(2),()=>N()===1&&this.F.scale,2);this.use(0,5,-7,'口を調べる',()=>this.say('空だ。西の部屋から、砂鉄を送る樋が来ている。'),()=>N()===1&&!this.F.scale,2);
    B.box(14,.3,.7,C.ki||C.plank,{x:-7.2,y:8.3,z:-9.2,rz:.0}).box(.6,.3,4,C.plank,{x:-.3,y:7.6,z:-7.6,rx:.35});
    // 風の口
    B.cyl(.55,.55,3.6,C.iron,{x:-2,y:12.6,z:12.4,rx:PI/2,seg:10}).cyl(.75,.75,.3,C.sabi,{x:-2,y:12.6,z:10.6,rx:PI/2,seg:10}).cyl(.5,.42,7,C.iron,{x:-1.6,y:12.4,z:7.2,rx:PI/2,ry:.1,seg:10}).box(.14,1.4,.14,C.sabi,{x:-2,y:10.7,z:11.6,rz:.4});
    this.use(-2,10,11.6,'風の口をひらく',()=>this.nextNight(3),()=>N()===2&&this.F.wind,1.8);this.use(-2,10,11.6,'風の口を調べる',()=>this.say('とじている。南の大鞴から、風が来ていない。'),()=>N()===2&&!this.F.wind,1.5);
    // 三階のいかだ
    new Raft(R,12.2,10,0,3,2.4,-2.6,4.6,{live:()=>N()===2});
    // 戸
    new Gate(R,-8,5,-14.5,2.6,3.2,'x',()=>N()>=2,{style:'yani'});new Gate(R,0,0,-14.5,3.6,3.6,'x',()=>N()>=3,{style:'clay'});new Gate(R,14.5,5,7,2.6,3.2,'z',()=>!!this.F.ember,{style:'wood'});
    const on=(a,...n)=>()=>n.includes(N())&&a!==false;R.doorLamps(0,0,-14,'x',3.6,1,on(1,3));R.doorLamps(14,0,-7,'z',2.6,-1,on(1,0));R.doorLamps(14,5,7,'z',2.6,-1,()=>!!this.F.ember);R.doorLamps(-14,5,7,'z',2.6,1,on(1,1));R.doorLamps(-14,5,-12,'z',1.6,1,()=>!!this.F.scale&&N()<2);R.doorLamps(-8,5,-14,'x',2.6,1,on(1,2));R.doorLamps(14,10,-10.5,'z',2.4,-1,on(1,2));R.doorLamps(4,10,14,'x',2.6,-1,on(1,2));R.doorLamps(0,0,14,'x',3,-1,true);
    for(const s of[-1,1]){R.lamp(s*1.9,0,6.1-(s>0?0:0),{on:()=>N()===0||N()===3,post:s<0});R.lamp(s*2,0,-5.8,{on:()=>N()===0||N()===3});}
    sign(R,-3.4,0,11.6,['「一の札は一夜に、二の札は二夜に」','「鉄は熱で寝る。熱すぎれば、また起きる」'],PI);jar(R,-12.6,0,12.4);jar(R,12.6,5,-13);jar(R,8.6,10,13);
    for(const[x,y,z,s]of[[-12.5,0,2.4,.9],[12.4,0,12.6,.8],[-12.4,0,-12.2,1],[12.5,0,-2.2,.8],[-9.5,0,-12.9,.7]]){B.rock(s,C.sand,{x,y:s*.4,z,seed:x+z,sy:.7});this.box(x,0,z,s*1.3,s*.8,s*1.3,.5,{cam:false});}
    R.lights=[()=>N()?[5.6,3.5,6.5,0xff7a30,[0,26,34,40][N()],26]:[0,8,9,0x8fa4d8,16,26],()=>N()?[-5.5,N()*4-1,-6.5,0xff8a3a,[0,20,34,44][N()],28]:[2.2,1.4,-7,0xffa050,16,15]];
    let e=0;R.ups.push(dt=>{e+=dt*N()*4;if(!R.g.visible)return;const G=this.G;while(e>1){e--;const a=Math.random()*6.28;G.fx.spawn(Math.cos(a)*6,Math.random()*8,Math.sin(a)*6.5,.2,1.5+N()*.8,.2,.03+Math.random()*.03,2.2,0xffa040,-.4);}if(N()===2&&Math.random()<dt*14)G.fx.spawn(11+Math.random()*2.6,5.2,Math.random()*8-3,0,3.4,0,.05,1.4,0xffd9a0,-1);});
    this.link('entryR','hallR',0,0,15,20);}
  plate(R,x0,x1,y,z,n){const L=x1-x0,m=10,g=new Batch().box(L/m+.03,.14,3.3,0xffffff,{shade:0}).box(.06,.2,3.36,0x888888,{x:-L/m/2,shade:0}).geometry(),im=new THREE.InstancedMesh(g,new THREE.MeshToonMaterial({vertexColors:true}),m),ol=new THREE.InstancedMesh(g,this.G.olInst,m);im.castShadow=im.receiveShadow=true;im.frustumCulled=ol.frustumCulled=false;R.g.add(im,ol);const b=this.box((x0+x1)/2,y-.3,z,L,.3,3.4,0,{noClimb:true}),o=new THREE.Object3D(),CO=[0x5a5e6c,0xc2502a,0xf08a3a].map(c=>new THREE.Color(c));let c=9,k=0;
    const want=()=>{const d=this.night-n;return d<0?1:d===0?0:-1;},put=()=>{let x=x0,yy=y-.08,a=0;const st=c*.26;for(let i=0;i<m;i++){a+=st;const l=L/m;o.position.set(x+Math.cos(a)*l/2,yy+Math.sin(a)*l/2,z);o.rotation.set(0,0,a);o.updateMatrix();im.setMatrixAt(i,o.matrix);ol.setMatrixAt(i,o.matrix);x+=Math.cos(a)*l;yy+=Math.sin(a)*l;}im.instanceMatrix.needsUpdate=ol.instanceMatrix.needsUpdate=true;b.solid=Math.abs(c)<.04;const h=1-c;im.material.color.copy(CO[Math.floor(Math.min(1.99,h))]).lerp(CO[Math.min(2,Math.floor(h)+1)],h%1);};
    R.ups.push(dt=>{const w=want();if(c!==w){c=mv(c,w,dt*.6);put();}});R.syncs.push(()=>{c=want();put();});}
  stair(R){const n=11,rise=5/12,run=.62,B=new Batch();for(let i=0;i<n;i++){B.box(1.8,.12,.6,C.plank,{y:-rise*(i+1)-.06,z:run*i});B.box(1.84,.05,.08,C.edge,{y:-rise*(i+1)-.02,z:run*i+.28,shade:0});}const len=Math.hypot(rise*n,run*n),a=Math.atan2(rise,run);for(const s of[-1,1])B.box(.1,.3,len,C.beam,{x:s*.92,y:-rise*(n+1)/2-.25,z:run*(n-1)/2,rx:a});
    const m=R.dyn(B,9.55,5,2),bs=[];for(let i=0;i<n;i++)bs.push(this.box(9.55,5-rise*(i+1)-.3,2+run*i,1.8,.3,.62,0,{noClimb:true,cam:false}));let k=0;const put=()=>{m.rotation.x=-(1-k)*1.75;for(const b of bs)b.solid=k>.97;};
    R.ups.push(dt=>{const w=this.F.stair?1:0;if(k!==w){k=mv(k,w,dt*1.1);put();if(k===1)this.G.audio.sfx('thud');}});R.syncs.push(()=>{k=this.F.stair?1:0;put();});
    ring(R,10.3,6.35,2,()=>{this.set('stair');this.G.audio.sfx('open');this.G.ui.toast('吊り段が下りた。入口への近道だ');},{enabled:()=>!this.F.stair});R.post(10.65,5,2.9,2.2,.09);R.b.box(.12,.12,1.3,C.beam,{x:10.45,y:7,z:2.4});}
  basket(R){let top=false;const W=()=>top?10:.3;const l=new Lift(R,-5,9.35,2.3,2.2,W,{basket:true,speed:3.2,noClimb:true});R.syncs.push(()=>{top=!this.F.lift||this.G.player.pos.y>8;l.y=W();l.put();});
    ring(R,-7,11.9,10.8,()=>{this.set('lift');this.G.audio.sfx('open');this.G.ui.toast('炭かごの止めが外れた。一階と行き来できる');},{enabled:()=>!this.F.lift});R.post(-7.6,10,10.8,2.6,.09);R.b.box(1,.12,.12,C.beam,{x:-7.2,y:12.5,z:10.8});
    const go=v=>{top=v;this.G.audio.sfx('crank');};this.use(-5,10,10.3,()=>'',()=>{},()=>false);
    this.use(-5,10,10.4,'炭かごで動く',()=>go(!top),()=>this.F.lift&&Math.abs(l.y-W())<.1,2.1);this.use(-5,0,10.2,'炭かごで動く',()=>go(!top),()=>this.F.lift&&Math.abs(l.y-W())<.1,2.1);R.lamp(-3.2,0,10,{on:()=>!!this.F.lift});R.lamp(-3.2,10,10.9,{on:()=>this.night===2&&!!this.F.wind||!!this.F.lift});this.lift=l;}
  // ------------------------------------------------------------ 3 踏み鞴の廊
  bellows(){const R=this.bellR=new Room(this,'bell','踏み鞴の廊',[16,44,0,9.4,-12,-2]);R.shell({th:{s:3},holes:[{s:'w',a:-7,w:2.6,y:0,h:3.2},{s:'s',a:40,w:2.6,y:5,h:3.2}]});
    R.solid(25.1,29,0,2.4,-12,-5,C.clayD);R.solid(36,44,0,5,-12,-2,C.clayD);
    const a=this.fA=new Fumi(R,20.4,0,-9.8,{need:4,hold:2.4,fall:.12,gauge:[22.1,1.1,-11.6]});new Lift(R,24,-9.8,2,2.4,()=>.25+a.p*2.2,{base:0});
    const b=new Fumi(R,27,2.4,-10.6,{need:5,hold:2.6,fall:.1,gauge:[28.8,3.4,-11.7]});for(const[i,x]of[[0,30.2],[1,32.6],[2,34.9]])new Lift(R,x,-8.4,1.9,2.4,()=>1+b.p*[2.3,3.15,3.95][i],{base:0});R.b.box(8.5,.18,.3,C.iron,{x:32.5,y:.2,z:-10.6}).box(3,.18,.3,C.iron,{x:22.6,y:.12,z:-11});
    sign(R,17.4,0,-10.6,['「踏み鞴は、左右を代わるがわる踏め」','「止まれば風は抜ける」'],PI/2);R.doorLamps(16,0,-7,'z',2.6,1,true);R.lamp(25.6,2.4,-5.6);R.lamp(36.5,5,-11.3);R.lamp(36.5,5,-2.8);R.doorLamps(40,5,-2,'x',2.6,-1,true);R.lamp(18,0,-2.7);R.lamp(31,0,-2.7);jar(R,43,5,-11);jar(R,34.6,0,-3);
    for(const x of[17,23])R.fire(x,.0,-2.6,.0);R.lights=[[25,5,-6,0xffa050,24,18],[40,8,-6,0xffa050,24,16]];this.foe(R,'bell',[['nuigara',40.5,5,-8.5,{sight:7}]]);this.link('hallR','bellR',15,0,-7);}
  // ------------------------------------------------------------ 4 行灯の間
  lantern(){const R=this.lanR=new Room(this,'lan','行灯の間',[16,44,5,11.6,4,20]),F=()=>this.F;R.shell({th:{n:3},holes:[{s:'n',a:40,w:2.6,y:5,h:3.2},{s:'w',a:7,w:2.6,y:5,h:3.2}]});
    const bowl={x:38,z:14},T=(key,x,z)=>{const l=R.lamp(x,5,z,{big:true,s:.62,on:()=>!!F()[key]});return{x,z,l,lit:()=>!!F()[key],light:()=>{this.set(key);this.lanternsLit();}};};const L1=T('l1',29,14),L2=T('l2',31,6.6),L3=T('l3',20,14);
    R.b.lathe([[.3,0],[.45,.3],[.4,.8],[1,1.1],[.95,1.2],[.001,1.05]],C.iron,{x:38,y:5,z:14,seg:10});this.box(38,5,14,1.3,1.2,1.3,0,{noClimb:true,cam:false});R.fire(38,6.1,14,1.1);
    let dir=0;const A=()=>dir?Math.atan2(L2.x-38,L2.z-14):-PI/2,nz=R.dyn(new Batch().cyl(.12,.34,1.1,C.sabi,{z:1.1,y:0,rx:PI/2,seg:8}).cyl(.4,.4,.12,C.ironD,{z:.6,rx:PI/2}),38,6.35,14);let na=A();R.ups.push(dt=>{na+=(A()-na)*Math.min(1,dt*6);nz.rotation.y=na;});this.use(38,5,14,'吹き口をまわす',()=>{dir=1-dir;this.G.audio.sfx('crank');},null,2);
    new Fumi(R,37.6,5,17.8,{need:4,gauge:[39.9,6.1,19.3],burst:()=>this.sparks.shoot(38,6.35,14,A(),13,[L1,L2,L3])});R.b.box(.25,.2,2.6,C.iron,{x:38,y:5.1,z:15.7});
    // 引いて動かす衝立
    const u=.52,wx=(38*(1-u)+L2.x*u),wz=(14*(1-u)+L2.z*u),sa=Math.atan2(L2.x-38,L2.z-14),W=R.dyn(new Batch().box(2.8,2.5,.2,C.clayD,{y:1.25}).box(3,.16,.3,C.beam,{y:2.5}).box(3,.16,.3,C.beam,{y:.1}).box(.16,2.6,.3,C.beam,{x:1.4,y:1.3}).box(.16,2.6,.3,C.beam,{x:-1.4,y:1.3}),wx,5,wz);W.rotation.y=sa;const wb=this.box(wx,5,wz,2.8,2.5,.35,sa,{noClimb:true});let wk=0;const px=Math.cos(sa),pz=-Math.sin(sa),rg=ring(R,wx+px*1.75,6.4,wz+pz*1.75,()=>this.set('scr'),{enabled:()=>!F().scr});const wput=()=>{W.position.set(wx+px*2.9*wk,5,wz+pz*2.9*wk);wb.x=W.position.x;wb.z=W.position.z;this.rehash(wb);};R.ups.push(dt=>{const w=F().scr?1:0;if(w!==wk){wk=mv(wk,w,dt*.8);wput();}});R.syncs.push(()=>{wk=F().scr?1:0;wput();});
    // 二つ目の鞴と、拍で開くすだれ
    let sh=0;new Fumi(R,29,5,17.8,{need:4,gauge:[31.3,6.1,19.3],burst:()=>{if(L1.lit())this.sparks.shoot(29,6.35,14,-PI/2,12,[L3]);else this.G.ui.toast('この行灯に火がない');}});R.b.box(.25,.2,3,C.iron,{x:29,y:5.1,z:15.7});
    const sd=R.dyn(new Batch().box(.14,2.2,3,C.edge,{y:1.1}).box(.18,.12,3.1,C.sabi,{y:.06}).box(.18,.12,3.1,C.sabi,{y:2.1}),24.4,5,14),sb=this.box(24.4,5,14,.3,2.2,3,0,{noClimb:true});R.post(24.4,5,12.3,5,.14);R.post(24.4,5,15.7,5,.14);R.b.box(.3,.3,3.8,C.beam,{x:24.4,y:10,z:14});R.ups.push(dt=>{const t=this.G.time%4.6;sh=mv(sh,F().l3||t<2.5?1:0,dt*3.5);sd.position.y=5+sh*2.5;sb.y=5+sh*2.5;});
    // 種火
    R.solid(17.6,19.4,5,5.9,10.2,12,C.stone);const pot=R.fire(18.5,5.95,11.1,.8,{on:()=>!!(F().l1&&F().l2&&F().l3)});const cage=new Gate(R,19.6,5,11.1,2.2,2.4,'z',()=>pot.on(),{style:'iron'});R.b.box(2.4,.2,.2,C.beam,{x:18.6,y:7.5,z:12.2}).box(2.4,.2,.2,C.beam,{x:18.6,y:7.5,z:10});for(const z of[10,12.2]){R.solid(17,19.7,5,7.4,z-.08,z+.08,C.beam,{lip:false,cam:false});}
    this.use(18.8,5,11.1,'種火をもらう',()=>{this.set('ember');this.G.audio.sfx('get');this.G.ui.toast('種火をもらった。炉の間へ戻れる',3.5);this.G.ui.objective('炉の口に種火を入れる');},()=>pot.on()&&!F().ember,2.1);
    R.doorLamps(40,5,4,'x',2.6,1,true);R.doorLamps(16,5,7,'z',2.6,1,()=>!!F().ember);sign(R,42.6,5,12.4,['「火の粉は風の向きに走る」','「火のついた行灯は、次の火の元になる」'],-PI/2);jar(R,43,5,18.8);jar(R,17,5,18.8);
    R.lights=[[38,7.2,14,0xff9040,26,18],()=>F().l1?[29,6.8,14,0xffb050,20,16]:null,()=>F().l3?[20,6.8,13,0xffb050,20,16]:null];this.link('bellR','lanR',40,5,1);this.link('hallR','lanR',15,5,7);
    this.lanternsLit=()=>{if(F().l1&&F().l2&&F().l3){this.G.audio.sfx('resonate');this.G.ui.toast('西の種火の囲いが開いた');}};this.dirSet=v=>{dir=v;};}
  // ------------------------------------------------------------ 5 鉄穴の樋
  gutter(){const R=this.gutR=new Room(this,'gut','鉄穴の樋',[-44,-16,5,12,0,16]),F=()=>this.F;R.shell({th:{n:2},holes:[{s:'e',a:7,w:2.6,y:5,h:3.2},{s:'n',a:-38,w:2.6,y:5,h:3.2}]});
    R.solid(-44,-34,5,6.2,3.4,16,C.stone,{climb:true,top:0x77695f});R.stairs(-34,6.2,5,[1,0],2,.4,.6,2.6,C.stone);
    // 水の道。[始,終,高さ] st:流れる条件
    const J=i=>F()['j'+i]||0,S=[];const seg=(x0,z0,x1,z1,y,on,sand)=>{const L=Math.hypot(x1-x0,z1-z0),h=x1!==x0;for(const s of[-1,1])R.b.box(h?L+.9:.1,.2,h?.1:L+.9,C.plank,{x:(x0+x1)/2+(h?0:s*.5),y:y+.1,z:(z0+z1)/2+(h?s*.5:0),shade:0});R.b.box(h?L+.9:.9,.04,h?.9:L+.9,0x3a2c28,{x:(x0+x1)/2,y:y+.02,z:(z0+z1)/2,shade:0});S.push({x0,z0,x1,z1,y,L,on,sand,k:0});};
    const w0=()=>true,w1=()=>J(0)===1,w2=()=>w1()&&J(1)===1,w3=()=>w2()&&J(2)===1;
    seg(-43,8.4,-38,8.4,6.22,w0);seg(-38,8.9,-38,15.6,6.22,()=>J(0)===0);seg(-37.5,8.4,-34,8.4,6.22,w1);seg(-33.6,8.4,-29,8.4,5.02,w1);seg(-29,7.9,-29,1.6,5.02,()=>w1()&&J(1)===0);seg(-29,8.9,-29,13,5.02,w2);seg(-28.5,13,-21,13,5.02,w2,true);seg(-21,13.5,-21,15.6,5.02,()=>w2()&&J(2)===0,true);seg(-21,12.5,-21,.4,5.02,w3,true);
    const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.1,1),new THREE.MeshBasicMaterial(),S.length),ds=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.05,1),new THREE.MeshBasicMaterial({color:0xe9f3f2}),36);im.frustumCulled=ds.frustumCulled=false;R.g.add(im,ds);const o=new THREE.Object3D(),bl=new THREE.Color(0x3f8fb0),sn=new THREE.Color(0x3b3f52);
    R.ups.push((dt,t)=>{if(!R.g.visible)return;let n=0;S.forEach((s,i)=>{const on=s.on(),prev=s.sand?S[5]:i>2&&i<6?S[2]:S[0];s.k=mv(s.k,on&&(i===0||prev.k>.9||i<2)?1:0,dt*(on?1:2));const h=s.x1!==s.x0,sg=h?Math.sign(s.x1-s.x0):Math.sign(s.z1-s.z0),l=Math.max(.001,s.k*s.L);o.position.set(h?s.x0+sg*l/2:s.x0,s.y+.09,h?s.z0:s.z0+sg*l/2);o.scale.set(h?l+.5:.86,s.k>0?1:.001,h?.86:l+.5);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,s.sand&&!F().scale?sn:bl);
        for(let q=0;q<4;q++){const u=((t*.45*5/s.L+q/4)%1);o.position.set(h?s.x0+sg*u*s.L:s.x0+(q%2-.5)*.4,s.y+.15,h?s.z0+(q%2-.5)*.4:s.z0+sg*u*s.L);const v=s.k>u?1:.001;o.scale.set((h?.5:.07)*v,v,(h?.07:.5)*v);o.updateMatrix();ds.setMatrixAt(n++,o.matrix);}});im.instanceMatrix.needsUpdate=ds.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;
      if(S[2].k>.9&&Math.random()<dt*20)this.G.fx.spawn(-33.8,5.9,8.4+Math.random()*.6-.3,1,0,0,.07,.4,0xe9f3f2);if(S[0].k)if(Math.random()<dt*12)this.G.fx.spawn(-43.4,7.4,8.4+Math.random()*.6-.3,1,0,0,.08,.5,0xe9f3f2);
      if(!F().wheel&&S[4].k>=1){this.set('wheel');this.G.audio.sfx('open');this.G.ui.toast('水車がまわり、奥の格子が開いた');}if(!F().sand&&S[8].k>=1){this.set('sand');this.G.audio.sfx('resonate');this.G.ui.toast('砂鉄が北の部屋へ流れこんだ');}});
    R.b.box(1,1.6,1.6,C.iron,{x:-43.6,y:7,z:8.4}).box(.9,.7,1,0x3f8fb0,{x:-43.2,y:7.2,z:8.4,shade:0});
    // 舌(分かれ道の板)
    const tongue=(i,x,z,y,a0,a1,px,pz,en)=>{const m=R.dyn(new Batch().box(.14,.5,1.35,C.sabi,{y:.3,shade:0}).cyl(.1,.1,1.1,C.beam,{y:.5}).box(.5,.1,.1,C.salt,{y:1.05}),x,y,z);let a=J(i)?a1:a0;R.ups.push(dt=>{a+=((J(i)?a1:a0)-a)*Math.min(1,dt*6);m.rotation.y=a;});R.syncs.push(()=>{a=J(i)?a1:a0;});this.use(px,y,pz,'樋を切り替える',()=>{this.set('j'+i,J(i)?0:1);this.G.audio.sfx('creak');this.G.audio.sfx('water_up');},en,1.6);};
    tongue(0,-38,8.4,6.2,PI/4,PI/2,-38.2,7.2);tongue(1,-29,8.4,5,-PI/4,PI/4,-30,9.6);tongue(2,-21,13,5,PI/4,-PI/4,-20,12.2,()=>!!F().wheel);
    // 水車
    const wh=new Batch().geo(new THREE.TorusGeometry(1,.1,6,16),C.plank).geo(new THREE.TorusGeometry(1,.1,6,16),C.plank,{z:.7}).cyl(.1,.1,1.4,C.beam,{rx:PI/2,z:.35});for(let i=0;i<8;i++)wh.box(.1,.55,.7,C.edge,{x:Math.sin(i*PI/4)*.95,y:Math.cos(i*PI/4)*.95,z:.35,rz:-i*PI/4});const wm=R.dyn(wh,-29,6.15,.7);wm.rotation.y=PI/2;wm.position.x=-29.35;let wv=0;R.ups.push(dt=>{wv+=((S[4].k>=1?2.4:0)-wv)*dt*2;wm.rotation.order='YXZ';wm.rotation.z-=wv*dt;});this.box(-29,5,.8,1,2.2,1.4,0,{noClimb:true,cam:false});
    // 砂鉄の山と格子の囲い
    R.b.rock(1.5,C.sand,{x:-25,y:5.3,z:14.6,sy:.8,sx:1.6}).rock(.8,0x3b3b48,{x:-23.4,y:5.3,z:14.6,sy:.8});this.box(-25,5,14.8,4,1.2,1.6,0,{noClimb:true,cam:false});
    const lat=(x0,x1,z0,z1)=>{const h=x1-x0>z1-z0,L=h?x1-x0:z1-z0,n=Math.round(L/.45);for(let i=0;i<=n;i++)R.b.box(.09,2.1,.09,C.iron,{x:h?x0+L*i/n:x0,y:6.05,z:h?z0:z0+L*i/n});R.b.box(h?L:.16,.14,h?.16:L,C.ironD,{x:(x0+x1)/2,y:7.1,z:(z0+z1)/2});this.box((x0+x1)/2,5,(z0+z1)/2,h?L:.16,2.3,h?.16:L,0,{noClimb:true,cam:false});};lat(-23.2,-23.2,10.6,14.2);lat(-23.2,-20.4,10.6,10.6);lat(-18,-16,10.6,10.6);
    const pen=new Gate(R,-19.2,5,10.6,2.4,2.3,'x',()=>!!F().wheel,{style:'iron'});pen.box.cam=false;
    new Gate(R,-38,5,-1,2.6,3.2,'x',()=>!!F().sand,{style:'iron'});R.doorLamps(-38,5,0,'x',2.6,1,()=>!!F().sand);R.doorLamps(-16,5,7,'z',2.6,-1,true);R.lamp(-34.5,6.2,14.9);R.lamp(-34.5,6.2,4.4);R.lamp(-24,5,5);
    sign(R,-18.2,5,4.6,['「水が鉄を運ぶ」','「まず水車。それから、鉄の山へ」'],-PI/2);jar(R,-42.8,6.2,14.8);jar(R,-17,5,.9);
    R.lights=[[-26,8,6,0xffa858,24,20],[-39,9,6,0x8fc0e0,18,16]];this.foe(R,'gut',[['kani',-31,5,4,{sight:8}]],()=>!!F().wheel);this.link('hallR','gutR',-15,5,7);}
  // ------------------------------------------------------------ 6 かん水の秤
  scale(){const R=this.scaR=new Room(this,'sca','かん水の秤',[-44,-16,2,15,-24,-4]),F=()=>this.F;R.shell({floor:0x4b4a50,th:{s:2},holes:[{s:'s',a:-38,w:2.6,y:5,h:3.2},{s:'e',a:-12,w:2.4,y:5,h:3}]});
    R.solid(-44,-34,2,5,-12,-4,C.clayD);R.stairs(-42.6,5,-12,[0,-1],7,.4,.6,2.4,C.stone);R.solid(-31,-26,2,7.4,-13,-4,C.clayD);R.solid(-22,-20,2,7.4,-24,-4,C.clayD);R.solid(-20,-16,2,5,-24,-4,C.clayD);
    const w=waterPlane(27.6,19.6,{depth:.9});R.g.add(w);w.position.set(-30,2.38,-14);R.ups.push((dt,t)=>{w.material.uniforms.uT.value=t;});this.wat=(x,z)=>x>-44&&x<-16&&z>-24&&z<-4?2.38:-Infinity;
    const P=()=>this.G.player.pos,on=l=>Math.abs(P().x-l.b.x)<l.b.w/2+.15&&Math.abs(P().z-l.b.z)<l.b.d/2+.15&&Math.abs(P().y-l.y)<.4;
    const chain=(x,z,l,off=0)=>{const m=R.dyn(new Batch().cyl(.04,.04,1,C.rope,{y:.5,seg:5}),x,0,z,{outline:false});R.ups.push(()=>{const y=l()+off;m.position.y=y;m.scale.y=Math.max(.1,13.6-y);});};
    // 秤1: 桶にかん水がたまる間に乗る
    let lv=0,open=false,A;A=new Lift(R,-32.5,-8,2.6,3,()=>cl(5+(lv-(A?.r?2:0))*1.2,3.1,7.4),{speed:2.2});R.ups.push(dt=>{A.r=on(A);lv=mv(lv,open?4:0,dt*(open?.5:3));});
    for(const s of[-1,1])chain(-32.5,-8+s*1.4,()=>A.y);
    const bk=new Batch().cyl(.95,.75,1.3,C.plank,{y:.65,seg:12}).cyl(.98,.98,.12,C.ironD,{y:1.1,seg:12}).cyl(.86,.86,.12,C.ironD,{y:.35,seg:12}),B1=R.dyn(bk,-37,5,-14),W1=R.dyn(new Batch().cyl(.85,.85,.08,0x6fb3c4,{seg:12,shade:0}),0,0,0,{to:B1,outline:false});R.ups.push(()=>{B1.position.y=5.4-(A.y-5)*.9;W1.position.y=.3+lv*.24;});chain(-37,-14,()=>B1.position.y,1.2);R.b.box(6,.4,.4,C.beam,{x:-34.8,y:13.6,z:-8,}).box(.4,.4,7,C.beam,{x:-37,y:13.6,z:-11});
    R.b.cyl(.16,.16,3.2,C.iron,{x:-37,y:7.4,z:-11.9,rx:PI/2-.12}).box(.3,2.6,.3,C.iron,{x:-37,y:6.2,z:-11.4}).box(.7,.16,.16,C.sabi,{x:-37,y:6,z:-11.1});this.use(-37,5,-10.9,()=>open?'栓をしめて桶をあける':'かん水の栓をひらく',()=>{open=!open;this.G.audio.sfx(open?'water_up':'water_down');},null,2);R.ups.push(dt=>{if(open&&lv<4&&Math.random()<dt*25)this.G.fx.spawn(-37,7.2,-13.6,0,0,-.4,.07,.5,0xbfe2e6);});R.syncs.push(()=>{open=false;lv=0;});
    for(let i=0;i<4;i++)R.lamp(-38.2,6+i*.36,-11.6,{post:false,s:.2,col:0x8fd8e6,on:()=>lv>i+.6});
    sign(R,-35,5,-5.2,['「人の重さは、桶ふたつ」','「重いほうが下がる。桶が重くなる前に乗れ」'],PI);
    // 秤2: 桶ふたつ+人=砂鉄四つ。針をまんなかに
    let n=0,ok=0,D;D=new Lift(R,-24,-9,3.8,5,()=>cl(7.4+(4-n-(D?.r?2:0))*.6,6.2,9.8),{speed:2,noClimb:false});R.ups.push(dt=>{D.r=on(D);const bal=F().sand&&D.r&&n===2&&Math.abs(D.y-7.4)<.12;ok=bal?ok+dt:0;if(ok>1&&!F().scale){this.set('scale');this.G.audio.sfx('resonate');this.G.ui.toast('釣り合った。砂鉄が炉の間へ流れていく',3.5);this.G.ui.objective('炉の間の二階で、砂鉄を炉へ落とす');}});
    for(const s of[-1,1])for(const q of[-1,1])chain(-24+s*1.7,-9+q*2.3,()=>D.y);const bk2=R.dyn(new Batch().cyl(.6,.5,.9,C.plank,{y:.45,seg:10}).cyl(.62,.62,.1,C.ironD,{y:.7,seg:10}),-24,7,-11);const W2=R.dyn(new Batch().cyl(.54,.54,.06,0x6fb3c4,{seg:10,shade:0}),0,0,0,{to:bk2,outline:false});R.ups.push(()=>{bk2.position.y=D.y;W2.position.y=.1+n*.2;W2.visible=n>0;});
    const sb=R.dyn(new Batch().cyl(1.2,.9,1.5,C.iron,{y:.75,seg:10}).rock(1.05,C.sand,{y:1.5,sy:.6}),-24,8,-19);R.ups.push(()=>{sb.position.y=8.6-(D.y-7.4)*.8;});chain(-24,-19,()=>sb.position.y,1.4);R.b.box(.45,.45,12,C.beam,{x:-24,y:13.6,z:-14}).box(.4,2.2,.4,C.beam,{x:-24,y:14.4,z:-14});
    const nd=R.dyn(new Batch().box(.14,2.4,.14,C.salt,{y:-1.2,shade:0}).cone(.22,.5,C.sabi,{y:-2.5,rx:PI}),-23.4,12.6,-14.2);nd.rotation.y=PI/2;R.ups.push(()=>{nd.rotation.order='YXZ';nd.rotation.z=(D.y-7.4)*.32;});R.lamp(-23.4,9.75,-14.2,{post:false,s:.34,on:()=>!!F().scale||Math.abs(D.y-7.4)<.12&&n===2});
    this.use(-26.6,7.4,-11.2,()=>`皿の桶にかん水を足す（${n}/4）`,()=>{n=n>=4?0:n+1;this.G.audio.sfx('splash');if(n===0)this.G.ui.toast('桶をあけた');},null,1.7);R.b.cyl(.55,.5,.9,C.plank,{x:-26.7,y:7.85,z:-12.4,seg:10});R.syncs.push(()=>{n=F().scale?2:0;});
    sign(R,-30.2,7.4,-5.2,['「向こうの皿には、砂鉄が桶四つぶん」','「針がまんなかで止まれば、鉄は炉へ行く」'],-PI/2);
    new Gate(R,-15.5,5,-12,2.4,3,'z',()=>!!F().scale,{style:'iron'});R.doorLamps(-16,5,-12,'z',2.4,-1,()=>!!F().scale);R.doorLamps(-38,5,-4,'x',2.6,-1,true);R.lamp(-28,7.4,-4.8);R.lamp(-21,7.4,-5);R.lamp(-21,7.4,-23);jar(R,-43,5,-5);jar(R,-17,5,-23);jar(R,-30.4,7.4,-12.3);
    R.lights=[[-37,11.5,-7,0xffa858,28,22],[-19,12.5,-12,0xffa858,28,22]];this.foe(R,'sca',[['nuigara',-18,5,-20,{sight:9,territory:12}],['kani',-18,5,-7,{sight:9}]]);this.link('gutR','scaR',-38,5,-2);this.link('hallR','scaR',-15,5,-12);this.tap1=()=>({lv,open});}
  water(x,z){return this.wat2?.(x,z)??this.wat?.(x,z)??-Infinity;}
  // ------------------------------------------------------------ 7 うなりの石戸
  stones(){const R=this.stoR=new Room(this,'sto','うなりの石戸',[-13,13,5,10.8,-34,-16]),F=()=>this.F;R.shell({wall:0x84493a,th:{e:2,s:1},holes:[{s:'s',a:-8,w:2.6,y:5,h:3.2},{s:'e',a:-25,w:2.6,y:5,h:3.2}]});
    const part=x=>{for(const[a,b]of[[-34,-26.4],[-23.6,-16]])R.solid(x-.5,x+.5,5,10.8,a,b,C.clayD,{lip:false});R.solid(x-.5,x+.5,8.3,10.8,-26.4,-23.6,C.clayD,{lip:false});R.post(x-.55,5,-26.5,3.4);R.post(x-.55,5,-23.5,3.4);};part(-2);part(6);
    new Gate(R,-2,5,-25,2.8,3.3,'z',()=>!!F().s1,{style:'stone'});new Gate(R,6,5,-25,2.8,3.3,'z',()=>!!F().s2,{style:'stone'});
    const st=(x,z,key,r)=>{R.b.rock(.95,C.stone,{x,y:6.2,z,sy:1.7,sx:.8,sz:.6,seed:x}).box(1.6,.3,1.2,C.ironD,{x,y:5.15,z});this.box(x,5,z,1.3,2.6,1,0,{noClimb:true,cam:false});const m=R.dyn(new Batch().geo(new THREE.TorusGeometry(.6,.07,6,18),C.salt,{shade:0,rx:PI/2}),x,6,z,{outline:false});this.resonators.push(r);R.ups.push(()=>{m.position.y=5.5+r.tone*1.7;m.visible=!F()[key];});R.syncs.push(()=>{r.done=!!F()[key];});};
    const r1={pos:V(-8,5,-31),r:6.5,tone:.72,onResonate:()=>this.set('s1'),enabled:()=>!F().s1};st(-8,-31,'s1',r1);const r2={pos:V(2,5,-31),r:6,tone:.4,onResonate:()=>this.set('s2'),enabled:()=>!F().s2&&!!F().s1};st(2,-31,'s2',r2);R.ups.push((dt,t)=>{r2.tone=.42+.14*Math.sin(t*.2);});
    sign(R,-10.6,5,-28,['「石には、石の音がある。笛のうなりが止まるまで合わせよ」','「白い輪が高ければ、高い音」'],PI/2);sign(R,4.6,5,-29,['「この石は、眠らない。輪がゆっくり動く」','「先回りして、待て」'],-PI/2);
    // 鞴袋の台
    R.solid(8.4,11.6,5,5.7,-33.4,-31.2,C.stone,{climb:true});const it=R.dyn(new Batch().sph(.42,0x7d4b3a,{sy:1.1,sz:1.25}).sph(.3,0x5b3429,{z:-.4}).cone(.17,.6,C.rope,{z:.7,rx:PI/2}).cyl(.44,.44,.07,C.salt,{rx:PI/2}),10,6.5,-32.2);R.ups.push((dt,t)=>{it.visible=!F().tool;it.rotation.y=t*.8;it.position.y=6.5+Math.sin(t*2)*.08;});
    this.use(10,5.2,-31.3,'鞴袋を取る',()=>this.getTool(),()=>!F().tool,2);
    const kz=new Kaza(R,11.6,5,-20,{h:1.6,ry:PI+.6,fn:()=>{if(!F().pin){this.set('pin');this.G.audio.sfx('open');this.G.ui.toast('風車が戸の重りを巻き上げた');}},keep:()=>!!F().pin});new Gate(R,14,5,-25,2.6,3.2,'z',()=>!!F().pin,{style:'wood'});
    R.doorLamps(-8,5,-16,'x',2.6,-1,true);R.doorLamps(13,5,-25,'z',2.6,-1,()=>!!F().pin);R.lamp(-3.2,5,-22.4,{on:()=>!!F().s1});R.lamp(-3.2,5,-27.6,{on:()=>!!F().s1});R.lamp(4.8,5,-22.4,{on:()=>!!F().s2});R.lamp(4.8,5,-27.6,{on:()=>!!F().s2});R.lamp(8,5,-30.8);R.lamp(12,5,-30.8);jar(R,-12,5,-17);jar(R,12.2,5,-17);
    R.lights=[[-7,8,-25,0xffa050,24,15],[2,8,-25,0xffa050,22,13],[10,8,-29,0xffc070,26,15]];this.foe(R,'sto',[['kajiko',8.5,5,-19,{sight:12}],['kajiko',11,5,-23,{sight:12}]],()=>!!F().tool&&!this.G.cutscene);this.link('hallR','stoR',-8,5,-15);}
  async getTool(){const G=this.G,P=G.player;await G.scene_(async()=>{P.ry=0;P.anim='lift';this.set('tool');G.audio.sfx('get');G.cam.shot([P.pos.x+1.2,P.pos.y+1.5,P.pos.z+3.2],[P.pos.x,P.pos.y+1.2,P.pos.z],.6,42);if(!P.tools.includes('fuigo'))P.tools.push('fuigo');P.tool='fuigo';await G.ui.title('鞴袋','道具のボタンで、風をひと吹き',2.4);await G.ui.say('',['革の袋を押すと、前へ強い風が出る。','風車、火、軽い物、火の粉の生き物。風を受ける物を探そう。','鉤と鞴袋は、持ちかえて使う。']);});G.story?.event('ro_tool');}
  // ------------------------------------------------------------ 8 風車の縦穴
  shaft(){const R=this.shaR=new Room(this,'sha','風車の縦穴',[16,34,5,15,-34,-14]);R.shell({th:{w:1},holes:[{s:'w',a:-25,w:2.6,y:5,h:3.2},{s:'s',a:20,w:2.4,y:10,h:3}]});
    const Q=this.corR=new Room(this,'cor','',[16,24,10,13.8,-13,-8]);Q.shell({skip:['n'],th:{n:0},holes:[{s:'w',a:-10.5,w:2.4,y:10,h:3}]});Q.lamp(23.4,10,-8.6);Q.lamp(23.4,10,-12.4);Q.lights=[[20,12.5,-10,0xffa858,20,14]];jar(Q,17,10,-8.7);
    R.solid(29.5,34,5,7.5,-34,-27,C.clayD);R.solid(29.5,34,5,7.5,-20,-14,C.clayD);R.solid(16,26.3,9.4,10,-18,-14,C.beam);for(const x of[18,22,26])R.post(x,5,-17.8,4.4);
    const k1=new Kaza(R,22,5,-31,{hold:7,ry:.5,delay:1.3});new Lift(R,28.1,-31.8,2.6,2.8,()=>k1.on?7.5:5.2,{speed:1.6,base:5});R.b.box(4,.12,.2,C.iron,{x:24.5,y:5.1,z:-31.4});
    new Raft(R,31.7,7.5,-25.8,3.2,2.4,-25.8,-21.2,{});for(const s of[-1,1])R.b.box(.12,.12,13,C.beam,{x:31.7+s*1.8,y:10.6,z:-23.5});
    const k2=new Kaza(R,32.6,7.5,-15.2,{hold:9,ry:PI+.7,delay:2.2}),k3=new Kaza(R,33,7.5,-19,{hold:9,ry:-PI/2,delay:2.2});new Lift(R,27.9,-15.9,2.9,2.8,()=>7.4+(k2.on?1.3:0)+(k3.on?1.3:0),{speed:1.1,base:5});
    sign(R,17.6,5,-27.6,['「風車のまわる間だけ、台は上がる」'],PI/2);sign(R,30.4,7.5,-33.2,['「いかだは、帆に風を当てた向きへ進む。乗ったままでも」'],0);sign(R,30.6,7.5,-19.2,['「ふたつ回して、台はいちばん上」'],PI);
    R.doorLamps(16,5,-25,'z',2.6,1,true);R.doorLamps(20,10,-14,'x',2.4,-1,true);R.lamp(29.9,7.5,-27.5);R.lamp(33.6,7.5,-27.5);R.lamp(29.9,7.5,-19.6);R.lamp(33.6,7.5,-14.5);R.lamp(26,10,-14.5);R.lamp(17,5,-15);jar(R,33.4,5,-23);jar(R,17,5,-33);jar(R,33.2,7.5,-33.3);
    R.lights=[[22,8,-27,0xffa050,24,18],[31.5,10,-20,0xffa050,26,18]];this.foe(R,'sha',[['kajiko',22,5,-22,{sight:9}],['nuigara',25,5,-26,{sight:9}]]);this.foe(R,'sh2',[['kajiko',31.5,7.5,-16.6,{sight:6}]]);this.link('stoR','shaR',14.5,5,-25);this.link('shaR','corR',20,10,-13.5);this.link('hallR','corR',15,10,-10.5);}
  // ------------------------------------------------------------ 9 大鞴の間
  great(){const R=this.greR=new Room(this,'gre','大鞴の間',[-13,13,10,18,16,38]),F=()=>this.F;R.shell({th:{n:1},holes:[{s:'n',a:4,w:2.6,y:10,h:3.2}]});
    const T=(key,x,z)=>{R.lamp(x,10,z,{big:true,s:.62,on:()=>!!F()[key]});return{x,z,lit:()=>!!F()[key],light:()=>{this.set(key);if(F().a&&F().b){this.G.audio.sfx('resonate');this.G.ui.toast('大鞴への格子が開いた');}}};},A=T('a',-10.5,24),B=T('b',9.5,26.4),bw={x:0,z:22};
    R.b.lathe([[.4,0],[.6,.3],[.5,.6],[1.2,.9],[1.15,1],[.001,.9]],C.iron,{x:0,y:10,z:22,seg:10});this.box(0,10,22,1.7,1,1.7,0,{noClimb:true,cam:false});R.fire(0,10.9,22,1.4);
    this.spawnEntity({pos:V(0,10,22),radius:.8,height:1.6,lockable:false,solid:false,windy:true,onHit:q=>{if(q.kind!=='wind')return false;let a=Math.atan2(-q.from.x,22-q.from.z);for(const t of[A,B]){const d=Math.atan2(t.x,t.z-22);if(Math.abs(Math.atan2(Math.sin(a-d),Math.cos(a-d)))<.3)a=d;}this.sparks.shoot(0,11.35,22,a,14,[A,B]);return true;}});
    // Aの前: 風車で上がる衝立 / Bの前: 柱
    const k=new Kaza(R,-7,10,18.6,{hold:7,ry:.3}),wa=R.dyn(new Batch().box(.25,2.6,3.6,C.clayD,{y:1.3}).box(.35,.16,3.8,C.beam,{y:2.6}).box(.35,.16,3.8,C.beam,{y:.1}),-6.4,10,23.2),wb=this.box(-6.4,10,23.2,.4,2.6,3.6,0,{noClimb:true});let y=0;R.ups.push(dt=>{y=mv(y,k.on||F().a?1:0,dt*1.2);wa.position.y=10+y*2.9;wb.y=10+y*2.9;});R.post(-6.4,10,21.2,6);R.post(-6.4,10,25.2,6);
    R.solid(5.4,6.2,10,12.4,20.2,23.2,C.clayD);R.solid(5.4,6.2,10,12.4,25.7,28,C.clayD);
    // 仕切りと格子
    const pz=29.5;for(const[a,b]of[[-13,-2],[2,13]])R.solid(a,b,10,13,pz-.3,pz+.3,C.clayD,{lipCol:C.beam,top:C.beam});new Gate(R,0,10,pz,4,3,'x',()=>!!(F().a&&F().b),{style:'iron'});
    // 大鞴
    const fu=new Fumi(R,0,10,33.4,{w:2.6,d:3,need:12,hold:2.2,fall:.09,gauge:[3.6,11,35.6],onPump:()=>{this.G.cam.kick(.08);},done:0}),big=[];for(const s of[-1,1]){const bb=new Batch().box(5,.35,3.4,C.plank,{y:3.2}).box(5.1,.12,3.5,C.ironD,{y:3.35});for(let i=0;i<8;i++)bb.box(4.8-(i%2)*.35,.36,3.2-(i%2)*.35,i%2?0x5b3429:0x7d4b3a,{y:.2+i*.38});big.push(R.dyn(bb,s*7.6,10,34.6));this.box(s*7.6,10,34.6,5,3.3,3.4,0,{noClimb:true});}
    const wh=new Batch().geo(new THREE.TorusGeometry(2.6,.22,6,24),C.plank).cyl(.3,.3,1,C.iron,{rx:PI/2});for(let i=0;i<8;i++)wh.box(.2,5.2,.2,C.beam,{rz:i*PI/8});const wm=R.dyn(wh,0,14.4,37.5);R.b.box(18,.5,.6,C.beam,{y:16.6,z:37.4});
    R.ups.push(dt=>{const p=F().wind?.6:fu.p;big.forEach((m,i)=>m.scale.y=.55+.4*p+.12*Math.sin(this.G.time*(F().wind?3:0)+i*PI)+(i?-1:1)*fu.s*.06);wm.rotation.z+=dt*(F().wind?1.6:fu.p*1.2);
      if(!F().wind&&fu.p>=.995){this.set('wind');this.G.audio.sfx('resonate');this.G.cam.kick(.3);this.G.ui.toast('大鞴が、ひとりで息をしはじめた',3.5);this.G.ui.objective('炉の間の三階で、風の口をひらく');}
      // 踏んでいると火の粉が寄ってくる
      if(!F().wind&&fu.p>.3&&!R.foes.some(e=>!e.dead&&e._wv==='g')&&(this.gT=(this.gT??0)-dt)<0){this.gT=16;for(const s of[-1,1]){const e=spawnEnemy(this,'kajiko',s*9.5,10,31.2,{sight:14,territory:14,drop:false});if(e){e._wv='g';R.foes.push(e);}}}});
    sign(R,6.6,10,17.6,['「火の粉は、吹いた者の反対へ走る」'],PI);sign(R,-3.4,10,28.4,['「大鞴は十二息。止まらずに踏め」'],PI);R.doorLamps(4,10,16,'x',2.6,1,true);for(const s of[-1,1])R.lamp(s*2.7,10,28.6,{on:()=>!!(F().a&&F().b)});R.lamp(-12,10,37);R.lamp(12,10,37);jar(R,-12,10,17);jar(R,12,10,30.6);jar(R,-12,10,30.6);
    R.lights=[[0,13,22,0xff9040,30,20],[0,14,33,0xffa858,28,20]];this.foe(R,'gre',[['kajiko',-6,10,26.5,{sight:7}],['kani',7,10,20,{sight:7}]]);this.link('hallR','greR',4,10,15);}
  // ------------------------------------------------------------ 10 底への下り
  descent(){const R=this.desR=new Room(this,'des','底への下り',[-4,4,-6,3.9,-44,-16]);R.shell({wall:0x7a3a2a,floor:0x3d302e,holes:[{s:'s',a:0,w:3.6,y:0,h:3.6},{s:'n',a:0,w:3.6,y:-6,h:3.6}]});R.solid(-4,4,-6,0,-18.4,-16,C.stone,{lipCol:C.edge});R.stairs(0,0,-18.4,[0,-1],15,.4,1,8,C.stone);
    for(let i=0;i<3;i++)for(const s of[-1,1])R.lamp(s*3.5,-2.4-i*1.6+.8,-22.5-i*4,{post:false,s:.3});R.doorLamps(0,-6,-44,'x',3.6,1,true);R.doorLamps(0,0,-16,'x',3.6,-1,true);jar(R,-3.2,-6,-36);jar(R,3.2,-6,-36);jar(R,-3.2,-6,-37.4);sign(R,3,-6,-41,['「殻は、鉤で浮かせて、重く打て」','「冷えた芯は打てない。風で赤くしろ」'],-PI/2);
    R.ups.push(()=>{const G=this.G,p=G.player.pos;if(this.cur===R&&p.z<-38&&p.y<-5&&G.checkpoint?.k!=='kera')G.checkpoint={x:0,y:-6,z:-41,ry:PI,k:'kera'};});
    R.lights=[[0,2,-22,0xff9a50,22,16],[0,-3,-40,0xff8038,26,16]];this.link('hallR','desR',0,0,-15,22);}
}
