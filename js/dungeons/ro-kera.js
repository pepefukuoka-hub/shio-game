// 主「ケラ」: 炉の底で三晩ぶん育った鉄の塊。①殻を剥ぐ ②風で芯を赤くして叩く ③炉壁を崩させ、鉤で鉄池へ引き出す
import * as THREE from 'three';
import {Batch,buildRig} from '../core/toon.js';import {waterPlane} from '../world/sea.js';
import {C,Room,Gate,jar,cl,mv} from './ro-kit.js';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),PI=Math.PI,FY=-6,HOME=-62,POOL=-75.2,NEED={shell:4,heat:15,wall:3,pull:5};
const LEG=[['A',1.25],['B',-.15],['C',-1.5]];
function body(){const bones=[{name:'root'},{name:'body',parent:'root',y:1.35},{name:'head',parent:'body',z:1.55,y:-.1},{name:'tail',parent:'body',z:-1.8,y:-.1}];for(const[n,z]of LEG)for(const s of[-1,1])bones.push({name:'l'+n+(s<0?'R':'L'),parent:'body',x:s*1.15,y:-.1,z},{name:'s'+n+(s<0?'R':'L'),parent:'l'+n+(s<0?'R':'L'),x:s*.75,y:.18});
  return buildRig(bones,on=>{const I=0x37333b,D=0x27242b,S=0x5c4a45;
    on('body').rock(1.45,I,{sx:1.02,sy:.62,sz:1.35,seed:3,detail:2}).rock(.8,D,{x:.6,y:.25,z:-.9,seed:5}).rock(.75,D,{x:-.65,y:.3,z:.5,seed:9}).rock(.6,S,{x:-.4,y:.4,z:-1.2,seed:2});
    // 半分のまれた炭と、垂れて固まった鉄滓
    for(const[x,y,z,rx,rz]of[[.35,.85,.2,.4,.5],[-.3,.9,-.5,-.5,-.4],[.1,.85,-1.2,-.7,.2],[-.6,.7,.9,.6,-.6]])on('body').cyl(.13,.15,1.1,0x17151a,{x,y,z,rx,rz,seg:7});
    for(let i=0;i<9;i++)on('body').cone(.13+.05*(i%3),.6+.2*(i%2),S,{x:Math.sin(i*2.3)*1.05,y:-.72,z:(i-4)*.36,rx:PI,seg:6});
    on('head').rock(.72,I,{y:.42,z:.2,sx:1.35,sy:.5,sz:1.1,seed:4}).rock(.6,D,{y:-.5,z:.1,sx:1.4,sy:.4,sz:1,seed:7}).rock(.42,D,{x:.85,y:-.05,z:.1,sy:1.3,seed:6}).rock(.42,D,{x:-.85,y:-.05,z:.1,sy:1.3,seed:8});
    for(let i=0;i<5;i++)on('head').cone(.11,.34,S,{x:(i-2)*.36,y:.16,z:.72,rx:PI,seg:5}).cone(.1,.28,S,{x:(i-2)*.33,y:-.38,z:.62,seg:5});
    on('tail').rock(.6,I,{z:-.1,seed:3}).rock(.42,D,{z:-.75,y:-.1,seed:5}).rock(.3,I,{z:-1.25,y:-.2,seed:8}).cone(.2,.7,S,{z:-1.7,y:-.25,rx:-PI/2-.2});
    for(const[n]of LEG)for(const s of['L','R']){const k=s==='L'?1:-1;on('l'+n+s).capsule(.24,.6,I,{x:k*.36,y:.1,rz:k*-1.3});on('s'+n+s).rock(.34,D,{seed:n.charCodeAt(0)}).cone(.27,1.5,I,{x:k*.12,y:-.72,rx:PI,rz:k*-.1,seg:7});}
  },{thick:true});}
export function buildKera(Z){const G=Z.G,R=Z.kerR=new Room(Z,'ker','',[-15,15,-8,8,-82,-46]),P=()=>G.player;R.noCp=true;
  R.shell({floor:0x33292a,wall:0x7a3526,th:{n:1},holes:[{s:'s',a:0,w:3.6,y:FY,h:3.6},{s:'n',a:0,w:3,y:FY,h:3.4}]});
  R.solid(-15,15,-8,FY,-71,-46,0x4a3530,{lip:false});R.solid(-15,15,-8,FY,-82,-79.4,C.stone,{lipCol:C.edge});R.b.box(30,.12,.5,C.edge,{y:FY+.02,z:-70.8,shade:0});
  for(let i=0;i<5;i++)R.b.geo(new THREE.RingGeometry(2.6+i*2,2.75+i*2,40).rotateX(-PI/2),0x5d4038,{y:FY+.02,z:-59,shade:0});for(const s of[-1,1])for(let i=0;i<4;i++){R.post(s*14.2,FY,-50-i*6,14,.45);R.fire(s*13.1,FY+1.1,-50-i*6,.9);R.b.cyl(.55,.35,1.1,C.iron,{x:s*13.1,y:FY+.55,z:-50-i*6,seg:8});Z.box(s*13.1,FY,-50-i*6,.9,1.2,.9,0,{cam:false,noClimb:true});}
  const w=waterPlane(30,8.4,{depth:2});w.position.set(0,-6.55,-75.2);R.g.add(w);R.ups.push((dt,t)=>{w.material.uniforms.uT.value=t;});Z.wat2=(x,z)=>Math.abs(x)<15&&z<-71&&z>-79.4&&P().pos.y<0?-6.55:undefined;
  new Gate(R,0,FY,-46.25,3.6,3.6,'x',()=>!K.fight,{style:'clay'});new Gate(R,0,FY,-82.6,3,3.4,'x',()=>!!Z.F.clear,{style:'wood'});R.doorLamps(0,FY,-82,'x',3,1,()=>!!Z.F.clear);
  Z.use(0,FY,-81.2,'外へ出る',()=>G.go('umi',G.anchors['炉の口']||{x:-182,z:-134,ry:0}),()=>!!Z.F.clear&&!G.cutscene);for(const s of[-1,1]){jar(R,s*13.6,FY,-68.5);jar(R,s*13.6,FY,-47.2);}
  // 炉壁(三枚)
  const walls=[-10,0,10].map((x,i)=>{const B=new Batch().box(9.8,5.4,1.1,C.clay,{y:2.7,shade:.45}).box(9.9,.35,1.3,C.ironD,{y:5.4}).box(9.9,.3,1.25,C.ironD,{y:1.7});for(let k=0;k<4;k++)B.box(.5,.6,1.16,0xff9a3a,{x:(k-1.5)*2.3,y:3.3,shade:0});const m=R.dyn(B,x,FY,-70.2),b=Z.box(x,FY,-70.2,9.8,5.4,1.1,0,{noClimb:true});return{x,m,b,up:true};});
  const rub=[];for(let i=0;i<3;i++){const B=new Batch();for(let k=0;k<10;k++)B.rock(.35+.25*((k*7)%3)/2,k%2?C.clay:C.clayD,{x:(k-4.5)*.95,y:.1,z:Math.sin(k*3)*.8,seed:k});const m=R.dyn(B,(i-1)*10,FY,-70.2);m.visible=false;rub.push(m);}
  const breakWall=(q,quiet)=>{q.up=false;q.m.visible=false;q.b.solid=false;rub[walls.indexOf(q)].visible=true;if(quiet)return;G.audio.sfx('crack');G.audio.sfx('rumble');G.cam.kick(.55);for(let i=0;i<30;i++)G.fx.spawn(q.x+(Math.random()-.5)*9,FY+Math.random()*5,-70,(Math.random()-.5)*5,2+Math.random()*3,-2-Math.random()*3,.12+Math.random()*.2,1.1,i%3?0x9c4f38:0xffa040);};
  // 落ちてくる炉材
  const deb=[];for(let i=0;i<5;i++){const m=R.dyn(new Batch().rock(.62,C.clayD,{seed:i+2}),0,-20,0),s=new THREE.Mesh(new THREE.CircleGeometry(1.25,20).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0x140a0a,transparent:true,opacity:.55,depthWrite:false}));s.visible=m.visible=false;R.g.add(s);deb.push({m,s,t:-1});}
  const drop=(x,z,t=1.15)=>{const d=deb.find(q=>q.t<0);if(d){d.t=t;d.x=cl(x,-12.5,12.5);d.z=cl(z,-68,-48.5);d.s.position.set(d.x,FY+.05,d.z);}};
  // 本体
  const rig=body(),b=rig.bones,obj=rig.group;R.g.add(obj);const glow=c=>new THREE.MeshBasicMaterial({color:c});const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.52,1),glow(0x2a1512));core.position.set(0,-.02,.52);core.scale.set(1.25,.72,.8);b.head.add(core);
  const holes=new THREE.Mesh(new Batch().cyl(.12,.15,.2,0xffffff,{x:-.42,y:.66,z:.7,rx:1.2,seg:8,shade:0}).cyl(.14,.17,.2,0xffffff,{y:.72,z:.74,rx:1.2,seg:8,shade:0}).cyl(.12,.15,.2,0xffffff,{x:.42,y:.66,z:.7,rx:1.2,seg:8,shade:0}).geometry(),glow(0x1a1214));b.head.add(holes);
  const cr=new Batch();for(let i=0;i<7;i++)for(const s of[-1,1])cr.box(.08,.1,.55,0xffffff,{x:s*(1.38-.05*Math.abs(i-3)),y:.1+.22*((i*5)%3-1),z:(i-3)*.5,rx:(i%2-.5)*1.5,shade:0});for(let i=0;i<5;i++)cr.box(.9,.1,.09,0xffffff,{y:.84,z:(i-2)*.5,ry:(i%2-.5)*1.2,shade:0});const crack=new THREE.Mesh(cr.geometry(),glow(0x8a2a12));b.body.add(crack);
  const shells=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([sx,sz],i)=>{const q=new Batch().rock(1.02,0x8a5a48,{x:-sx*.62,y:.28,z:0,sy:.42,sz:1.05,rz:-sx*.35,seed:i+11,detail:2}).rock(.75,0xa87256,{x:-sx*.7,y:.55,z:.1*sz,sy:.36,sz:1.1,rz:-sx*.2,seed:i+21}).rock(.5,0x6a4438,{x:-sx*.15,y:.02,z:.35*sz,sy:.6,seed:i+31});for(let k=0;k<4;k++)q.cone(.13,.42,0x6a4438,{x:sx*.08,y:-.28,z:(k-1.5)*.45,rx:PI,seg:5});const g=q.mesh({outline:'thick'});g.position.set(sx*1.32,.38,sz*.88);b.body.add(g);return{g,sx,sz,st:0,k:0};});
  const DK=new THREE.Color(0x2a1512),RD=new THREE.Color(0xff5a1e),YL=new THREE.Color(0xffe39a);
  const K=Z.kera={fight:false,mode:0,hp:{},pos:new THREE.Vector3(0,FY,HOME),radius:2.35,height:2.5,lockable:false,solid:true,dead:false,ry:0,rear:0,rearT:0,sp:0,ph:0,tell:0,heat:0,open:false,hot:0,sink:0,name:'ケラ',R,walls};
  const E=Z.spawnEntity({get pos(){return K.pos;},radius:2.35,height:2.5,get lockable(){return K.fight;},solid:true,dead:false,windy:true,kera:true,onHit:q=>K.hit(q),update:(dt,t)=>K.update(dt,t)});K.e=E;
  const bar=()=>{const h=K.hp;const v=K.mode<=1?1-.34*h.shell/NEED.shell:K.mode===2?.66*(1-.5*h.heat/NEED.heat):.33*(1-(h.wall+h.pull)/(NEED.wall+NEED.pull));G.ui.bossBar('ケラ',K.fight?v:null);};
  const face=(dt,sp=2.2)=>{const p=P().pos;K.ry+=cl(wrap(Math.atan2(p.x-K.pos.x,p.z-K.pos.z)-K.ry),-sp*dt,sp*dt);},dist=()=>Math.hypot(P().pos.x-K.pos.x,P().pos.z-K.pos.z);
  const wait=function*(s,f){let t=0;while(t<s){const dt=yield;t+=dt;f?.(dt,t/s);}};
  const hurt=(o={})=>{const r=P().hurt(1,K.pos,{heavy:true,noParry:true,...o});return r;};
  const shock=(x,z,max=5.6)=>{K.waves.push({x,z,r:1.6,max,hit:false});G.fx.ring(x,FY+.1,z,0xffb060,max,.55,true);G.fx.ring(x,FY+.12,z,0xf7f4ea,max*.8,.5,true);};
  /** 隙。open の間だけ殻に手が届く */
  const rest=function*(s){K.open=true;K.tell=0;yield*wait(s,()=>{K.rearT=-.35;if(Math.random()<.12)G.fx.dust(K.pos.x,FY+.8,K.pos.z,1);});K.open=false;K.rearT=0;yield*wait(.35);};
  const A={
    *slam(n=1,sec=3.4){for(let i=0;i<n;i++){G.audio.sfx('creak');yield*wait(i?.75:1.15,(dt,k)=>{face(dt,1.6);K.rearT=1;K.tell=1;K.sp=0;});K.rearT=-.5;K.tell=0;yield*wait(.1);G.audio.sfx('hitHeavy');G.cam.kick(.4);shock(K.pos.x+Math.sin(K.ry)*1.2,K.pos.z+Math.cos(K.ry)*1.2,K.mode>=3?7:5.6);if(K.mode>=3)for(let j=0;j<3;j++)drop(P().pos.x+(j?Math.random()*7-3.5:0),P().pos.z+(j?Math.random()*7-3.5:0),1.1+j*.15);if(i<n-1)yield*wait(.35);}yield*rest(sec);},
    *charge(sec=3.4){G.audio.sfx('boss_roar');const fast=K.mode>=3;yield*wait(fast?1.0:1.15,(dt,k)=>{if(k<.72)face(dt,3.4);K.rearT=.35;K.tell=1;K.sp=0;K.shiver=1;if(Math.random()<.5)G.fx.dust(K.pos.x-Math.sin(K.ry)*2,FY,K.pos.z-Math.cos(K.ry)*2,2);});K.shiver=0;K.tell=0;let d=0,hit=false,end=false;const sp=fast?13:10.5;K.rearT=-.15;
      while(d<(fast?24:13)&&!end){const dt=yield;K.sp=sp;const s=sp*dt;d+=s;K.pos.x+=Math.sin(K.ry)*s;K.pos.z+=Math.cos(K.ry)*s;if(!hit&&dist()<2.5&&Math.abs(P().pos.y-FY)<2){hit=true;hurt();}
        if(K.pos.z<-67.4){const q=walls.find(q=>q.up&&Math.abs(q.x-K.pos.x)<5);if(q&&K.mode>=3){breakWall(q);K.hp.wall++;bar();K.pos.z=-67.3;K.sp=0;yield*wait(.25);yield*rest(3.6);if(K.hp.wall>=NEED.wall)K.next='pull';return;}K.pos.z=-67.4;end=true;G.audio.sfx('thud');G.cam.kick(.3);}
        if(K.mode>=3&&Math.abs(K.pos.x)>11.6&&Math.cos(K.ry)<-.3)K.pos.x=cl(K.pos.x,-11.6,11.6);/* 横の壁では止まらず、炉壁まで滑る */else if(Math.abs(K.pos.x)>11.6||K.pos.z>-49.6){K.pos.x=cl(K.pos.x,-11.6,11.6);K.pos.z=Math.min(K.pos.z,-49.6);end=true;G.audio.sfx('thud');G.cam.kick(.3);if(K.mode>=3)drop(K.pos.x,K.pos.z,1.1);}}
      K.sp=0;yield*rest(sec);},
    *breath(){G.audio.sfx('wind');yield*wait(1.2,(dt)=>{face(dt,1.5);K.tell=1;K.rearT=.25;if(Math.random()<.6){const a=K.ry+(Math.random()-.5),r=5;G.fx.spawn(K.pos.x+Math.sin(a)*r,FY+1.2,K.pos.z+Math.cos(a)*r,-Math.sin(a)*7,0,-Math.cos(a)*7,.06,.5,0xf3eee0,0);}});K.tell=0;K.rearT=-.2;let hit=false;G.audio.sfx('fire');yield*wait(1.0,(dt,k)=>{const a=K.ry+Math.sin(k*PI*2)*.45,x=K.pos.x+Math.sin(K.ry)*2,z=K.pos.z+Math.cos(K.ry)*2;for(let i=0;i<4;i++)G.fx.spawn(x,FY+1,z,Math.sin(a+Math.random()*.2-.1)*13,Math.random()*1.5,Math.cos(a+Math.random()*.2-.1)*13,.14,.5,[0xff5a1e,0xffa63a,0xffe08a][i%3],0,.28);const p=P().pos,d=Math.hypot(p.x-x,p.z-z),pa=Math.atan2(p.x-x,p.z-z);if(!hit&&d<6.2&&Math.abs(wrap(pa-a))<.38&&p.y<FY+1){hit=true;hurt({heavy:false});}});yield*rest(3.2);},
    *walk(s,near=4.6){yield*wait(s,dt=>{face(dt,1.7);K.rearT=0;const d=dist();K.sp=d>near?2.6:0;K.pos.x+=Math.sin(K.ry)*K.sp*dt;K.pos.z+=Math.cos(K.ry)*K.sp*dt;});K.sp=0;}};
  const brain=function*(){let n=0;for(;;){
      if(K.next==='two'){K.next=0;K.open=false;yield*wait(1.6,()=>{K.rearT=1;K.tell=1;});G.audio.sfx('boss_roar');shock(K.pos.x,K.pos.z,4);K.mode=2;Z.set('kp',2);K.rearT=0;bar();G.ui.toast('芯が見えた。冷えて硬い。風で赤くしよう',4);}
      if(K.next==='three'){K.next=0;K.open=false;K.hot=0;yield*wait(1.8,()=>{K.rearT=1;K.tell=1;K.heat=1;});G.audio.sfx('boss_roar');shock(K.pos.x,K.pos.z,7);K.mode=3;Z.set('kp',3);bar();G.ui.toast('怒って突っこんでくる。炉壁を背にして、さそえ',4);}
      if(K.next==='pull'){K.next=0;K.mode=4;Z.set('kp',4);bar();G.ui.toast('壁がなくなった。池の側から、鉤で引き出せ',4);}
      if(K.mode===1){yield*A.walk(1.1+Math.random()*.7);n++;if(n%3===0||dist()>7.5)yield*A.charge();else yield*A.slam(1,3.6);}
      else if(K.mode===2){if(K.hot>0){yield*wait(.1);continue;}yield*A.walk(1.2,4.2);n++;yield*(n%3===0?A.charge(3):n%2?A.breath():A.slam(1,3.2));}
      else if(K.mode===3){yield*A.walk(.5);n++;yield*(n%3===0?A.slam(2,3):A.charge(1.6));}
      else if(K.mode===4){yield*wait(1.5,dt=>{face(dt,1.4);const gz=-60-1.9*K.hp.pull,dz=cl(gz-K.pos.z,-5*dt,5*dt),dx=cl(cl(K.pos.x,-7,7)-K.pos.x,-3*dt,3*dt);K.pos.z+=dz;K.pos.x+=dx;K.sp=Math.abs(gz-K.pos.z)>.2?3:0;});K.sp=0;yield*A.slam(1,.05);K.open=true;K.grip=2;yield*wait(4,()=>{K.rearT=-.5;});K.open=false;}
      yield;}};
  K.hit=q=>{if(!K.fight)return false;
    if(q.kind==='wind'){if(K.mode===2&&K.hot<=0){const a=Math.abs(wrap(Math.atan2(q.from.x-K.pos.x,q.from.z-K.pos.z)-K.ry));if(a<1.25){K.heat=Math.min(1,K.heat+.3);G.audio.sfx('charge');G.fx.burst(K.pos.x+Math.sin(K.ry)*2.2,FY+1.3,K.pos.z+Math.cos(K.ry)*2.2,0xff8a2a,12,4);if(K.heat>=1){K.hot=4.6;K.open=true;K.tell=0;K.rearT=-.45;K.sp=0;K.it=(function*(){yield*wait(4.6,()=>{K.rearT=-.45;});K.open=false;K.heat=.1;yield*wait(.3);yield*brain();})();G.audio.sfx('resonate');G.fx.ring(K.pos.x,FY+1.4,K.pos.z,0xffb060,4);}}else G.ui.toast('風は、口のある正面から');return true;}return K.mode===1?'guard':false;}
    if(K.mode===1){const side=s=>{const x=K.pos.x+Math.cos(K.ry)*s.sx+Math.sin(K.ry)*s.sz,z=K.pos.z-Math.sin(K.ry)*s.sx+Math.cos(K.ry)*s.sz;return Math.hypot(x-q.from.x,z-q.from.z);},L=shells.filter(s=>s.st<2).sort((a,c)=>side(a)-side(c));
      if(q.kind==='hook'){const s=L.find(s=>s.st===0);if(!K.open||!s){G.ui.toast('身を伏せた隙に、鉤をかけよう');return'guard';}s.st=1;s.T=9;G.audio.sfx('clang');G.fx.burst(K.pos.x,FY+2.2,K.pos.z,0xffa040,14,4);return true;}
      if(q.kind==='heavy'){const s=L.find(s=>s.st===1);if(!s)return'guard';s.st=2;s.v=[s.sx*4*Math.cos(K.ry),6,-s.sx*4*Math.sin(K.ry)];K.hp.shell++;bar();G.cam.kick(.35);G.audio.sfx('hitHeavy');G.fx.burst(K.pos.x,FY+2.2,K.pos.z,0x8a5a48,24,6);if(K.hp.shell>=NEED.shell){K.next='two';K.it=brain();}return true;}
      return'guard';}
    if(K.mode===2){if(q.kind==='hook')return false;if(K.hot<=0)return'guard';K.hp.heat+=q.dmg||1;G.fx.burst(K.pos.x+Math.sin(K.ry)*1.6,FY+1.4,K.pos.z+Math.cos(K.ry)*1.6,0xffc060,10,5);bar();if(K.hp.heat>=NEED.heat){K.next='three';K.hot=0;K.it=brain();}return true;}
    if(K.mode===3)return q.kind==='hook'?false:'guard';
    if(K.mode===4){if(q.kind!=='hook')return'guard';if(!K.open||K.grip<=0){G.ui.toast('のしかかりのあと、沈んだ隙に引く');return'guard';}if(q.from.z>K.pos.z+3.2){G.ui.toast('池の側へまわって引こう');return'guard';}K.grip--;K.hp.pull++;K.pullT=.6;bar();G.audio.sfx('clang');G.audio.sfx('open');G.cam.kick(.25);if(K.hp.pull>=NEED.pull)K.it=ending();return true;}
    return false;};
  const ending=function*(){K.open=false;const go=async()=>{await G.scene_(async()=>{G.ui.bossBar();G.audio.music(null);const z0=K.pos.z,x0=K.pos.x;const p=P();if(p.pos.z<-71)p.pos.set(9,FY,-68.5);if(Math.hypot(p.pos.x-x0,p.pos.z-z0)<4)p.pos.set(cl(x0+(x0>0?-6:6),-12,12),FY,-68);G.cam.shot([x0+9,-1.5,-66],[x0,-5.5,-73],.8,52);let t=0;K.sp=5;await G.until(dt=>{t+=dt;const k=Math.min(1,t/1.6);K.pos.z=z0+(POOL-z0)*k*k;K.pos.x=x0*(1-k*.8);K.sink=k>.55?(k-.55)/.45:0;return k>=1;});K.sp=0;G.audio.sfx('splash_big');G.audio.sfx('wind');G.cam.kick(.6);let e=0;t=0;await G.until(dt=>{t+=dt;e+=dt*90;K.heat=Math.max(0,1-t/2.6);K.tell=0;while(e>1){e--;G.fx.spawn(K.pos.x+(Math.random()-.5)*5,-6,K.pos.z+(Math.random()-.5)*5,(Math.random()-.5)*1.5,3+Math.random()*3,(Math.random()-.5)*1.5,.12,1.4,0xf3eee0,-.6,.5);}return t>3;});G.audio.sfx('resonate');K.fight=false;Z.set('clear');K.mode=5;await G.ui.title('鉄は、冷えた','ケラは静かになった',2.6);p.heal(9);});
      G.audio.music('ro');G.ui.objective('');K.settle();G.ui.toast('冷えた鉄の背を渡って、外へ');if(G.story?.event){await G.wait(.6);G.story.event('ro_clear');}};go();for(;;)yield;};
  /** 倒したあと: 冷えた塊が池の橋になる */
  K.settle=()=>{K.fight=false;K.mode=5;K.pos.set(0,FY,POOL);K.ry=PI;K.sink=1;K.heat=K.rear=K.rearT=K.tell=0;for(const s of shells)s.st=2,s.g.visible=false;walls.forEach(q=>breakWall(q,true));E.solid=false;br.solid=true;};
  const br=Z.box(0,-8,-75.2,3.4,2.1,8.4,0,{});br.solid=false;const slab=R.dyn(new Batch().rock(1.6,0x37333b,{sx:1.1,sy:.35,sz:1,y:-.35,z:2.9,seed:4}).rock(1.5,0x2d2a31,{sx:1.1,sy:.35,sz:1,y:-.35,z:-3,seed:6}),0,FY,-75.2);
  K.reset=()=>{if(Z.F.clear)return K.settle();K.fight=false;K.mode=0;K.next=0;K.hp={shell:0,heat:0,wall:0,pull:0};K.pos.set(0,FY,HOME);K.ry=0;K.heat=.35;K.hot=0;K.open=false;K.sink=0;K.rear=K.rearT=K.sp=K.tell=K.shiver=0;K.waves=[];K.it=null;K.busy=false;br.solid=false;E.solid=true;for(const s of shells){s.st=0;s.k=0;s.v=null;s.g.visible=true;s.g.position.set(s.sx*1.32,.38,s.sz*.88);s.g.rotation.set(0,0,0);}walls.forEach(q=>{q.up=true;q.m.visible=q.b.solid=true;});rub.forEach(m=>m.visible=false);for(const d of deb){d.t=-1;d.m.visible=d.s.visible=false;}};
  R.syncs.push(()=>K.reset());
  K.start=async()=>{K.busy=true;await G.scene_(async()=>{G.audio.music('nushi');K.fight=true;G.cam.shot([6.5,-3.6,-53.5],[0,-4.6,-62],1.1,50);K.rearT=1;K.tell=1;await G.wait(1.1);G.audio.sfx('boss_roar');G.cam.kick(.45);await G.ui.title('ケラ','炉の底で育った鉄',2.2);K.rearT=0;K.tell=0;});const kp=Z.F.kp||1;K.mode=kp;if(kp>1){K.hp.shell=NEED.shell;for(const s of shells){s.st=2;s.g.visible=false;}}if(kp>2)K.hp.heat=NEED.heat;if(kp>3){K.hp.wall=NEED.wall;walls.forEach(q=>breakWall(q,true));}K.busy=false;K.it=brain();bar();};
  /** 毎フレーム */
  K.update=(dt,t)=>{if(!Z.F.clear&&!K.fight&&!K.busy&&P().pos.z<-50.6&&P().pos.z>-70&&P().pos.y<-4&&G.player.hp>0)K.start();
    if(K.it&&K.fight&&!G.cutscene)K.it.next(dt);else if(K.it&&K.fight)K.it.next(0);if(K.hot>0)K.hot-=dt;else if(K.mode===2)K.heat=Math.max(0,K.heat-dt*.035);
    if(K.mode===3||K.mode===4)K.heat=1;if(K.pullT>0){K.pullT-=dt;K.pos.z=Math.max(-69,K.pos.z-dt*3.2);K.pos.x+=(P().pos.x*.4-K.pos.x)*dt*.4;}
    for(const w of[...K.waves||[]]){w.r+=dt*9.5;if(w.r>w.max){K.waves.splice(K.waves.indexOf(w),1);continue;}const p=P(),d=Math.hypot(p.pos.x-w.x,p.pos.z-w.z);if(!w.hit&&Math.abs(d-w.r)<.5&&p.pos.y<FY+.5){w.hit=true;p.hurt(1,{x:w.x,y:FY,z:w.z},{heavy:true,noParry:true});}}
    for(const d of deb)if(d.t>=0){d.t-=dt;const k=Math.max(0,d.t);d.s.visible=true;d.s.scale.setScalar(1-.6*Math.min(1,k));d.m.visible=k<.45;d.m.position.set(d.x,FY+.3+k*k*45,d.z);d.m.rotation.x+=dt*5;if(d.t<0){G.cam.kick(.15);G.audio.sfx('thud');G.fx.burst(d.x,FY+.4,d.z,0x9c4f38,14,4);if(Math.hypot(P().pos.x-d.x,P().pos.z-d.z)<1.35)P().hurt(1,{x:d.x,y:FY,z:d.z},{heavy:true,noParry:true});d.s.visible=d.m.visible=false;}}
    // 姿勢
    if(!R.g.visible)return;K.rear+=(K.rearT-K.rear)*Math.min(1,dt*(K.rearT<0?14:5));K.ph+=dt*(K.sp*1.5+.6);const q=K.rear,shk=K.shiver?Math.sin(t*60)*.05:0;obj.position.set(K.pos.x+shk,FY-K.sink*1.15,K.pos.z);obj.rotation.y=K.ry;const mvg=Math.min(1,K.sp/3);
    b.body.rotation.x=-.42*Math.max(0,q)+.26*Math.max(0,-q)+Math.sin(K.ph*2)*.03*mvg;b.body.rotation.z=Math.sin(K.ph)*.05*mvg;b.body.position.y=1.35+.55*Math.max(0,q)-.5*Math.max(0,-q)+Math.abs(Math.sin(K.ph))*.1*mvg+Math.sin(t*1.6)*.03*(K.mode===5?0:1);b.head.rotation.x=-.2*q+Math.sin(t*1.3)*.04*(K.mode===5?0:1);b.tail.rotation.y=Math.sin(t*1.5)*.25*(K.mode===5?0:1);
    LEG.forEach(([n],i)=>{for(const s of['L','R']){const k=s==='L'?1:-1,a=K.ph*2+(i%2)*PI+(k>0?0:PI),front=i===0?Math.max(0,q):0;b['l'+n+s].rotation.set(0,Math.sin(a)*.4*mvg,k*(.12+Math.max(0,Math.cos(a))*.3*mvg+front*.7+.25*Math.max(0,-q)));b['s'+n+s].rotation.set(0,0,-k*(.12+front*.3+.25*Math.max(0,-q)));}});
    for(const s of shells){if(s.st===1){s.k=mv(s.k,1,dt*5);s.T-=dt;if(s.T<=0)s.st=0;}else if(s.st===0)s.k=mv(s.k,0,dt*2);if(s.st===2&&s.v){s.v[1]-=16*dt;s.g.position.y+=s.v[1]*dt;s.g.position.x+=s.sx*4*dt;s.g.rotation.z-=s.sx*5*dt;if(s.g.position.y<-3){s.v=null;s.g.visible=false;}}else if(s.st<2)s.g.rotation.z=-s.sx*(s.k*.95)+(s.st===1?Math.sin(t*30)*.03:0);}
    const h=K.heat,cc=core.material.color;h<.8?cc.copy(DK).lerp(RD,h/.8):cc.copy(RD).lerp(YL,(h-.8)*5);if(K.hot>0)cc.lerp(YL,.5+.5*Math.sin(t*14));core.scale.set(1.25+.1*Math.sin(t*5)*h,.72+(K.hot>0?.35:0),.8+(K.hot>0?.25:0));holes.material.color.copy(DK).lerp(YL,K.tell*(.65+.35*Math.sin(t*22)));crack.material.color.copy(DK).lerp(RD,cl(.35+h*.65));};
  R.lights=[()=>[K.pos.x*.5,-1,K.pos.z+3,K.hot>0?0xffc070:0xff7a30,K.mode===5?22:34,24],()=>Z.F.clear?[0,0,-80,0xbfd8f0,30,18]:[P().pos.x,0,-50,0xff9a50,22,22]];
  Z.link('desR','kerR',0,FY,-45,22);K.reset();
}
