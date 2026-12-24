// 物語の進行役。人物の配置・会話のカメラ・目的・保存
import * as THREE from 'three';
import {save,load,hasSave,clearSave} from './save.js';
import {spawnNpc} from '../actors/npc.js';import {spawnEnemy} from '../actors/enemies.js';
import {TALK,HOME,LOW} from './talk.js';import {EVENTS,lesson,arrive,stone} from './events.js';
const opt=async p=>{try{return await import(p);}catch(e){console.warn('未完成',p,e.message);return{};}};
// 地域の担当が anchors を登録するまでの仮の位置
const FALL={村の広場:[-172,112],ハマネの家:[-180,120],樋門:[-140,136],塩田:[-150,146],流れ着く浜:[-128,158],入浜の舟着き:[-150,100],北の口:[-196,80],鉄穴の船着き:[-172,-92],クガの鍛冶場:[-160,-110],炉の口:[-182,-146],灯明の船着き:[160,-98],トモリの小屋:[178,-118],塔の口:[172,-138],墓場:[150,0],沈め島の村:[178,112],ソヨの家:[186,104],記録の蔵:[196,140],沈め島の丘:[206,152],閘門西:[-14,0],閘門東:[14,0],堰の上:[0,0]};
const MAIN=['ハマネ','ソヨ','クガ','トモリ','ガンジ'],TALL={ソヨ:1.15,ハマネ:1.4,クガ:1.75,ガンジ:1.75};
export class Story{
  constructor(G){this.G=G;G.story=this;this.busy=false;this.q=[];this.CAST={};this.VILL=[];}
  at(n){const G=this.G,a=G.anchors[n];if(a)return{ry:0,...a,y:a.y??G.world.at(a.x,a.z)};const f=FALL[n];return{x:f[0],z:f[1],y:G.world.at(f[0],f[1]),ry:0};}
  say(n,l,mood){const h=n==='ハマネ'&&/聞くんじゃない|風の音がする/.test(String(l))&&this.G.actors[n]; // 都合の悪い話をそらすときは、干し芋を差し出す
    if(!h||h.pose)return this.G.ui.say(n,l,{mood});h.pose='imo';return Promise.resolve(this.G.ui.say(n,l,{mood})).finally(()=>{h.pose=null;});}
  scene(f){return this.G.scene_(f);}
  goal(t,at){const G=this.G,F=G.flags;F.goal=t;F.goalAt=at||null;G.ui.objective(t);const a=at&&this.at(at);G.goalPos=a?new THREE.Vector3(a.x,a.y,a.z):null;}
  who(n){const P=this.G.player;return n==='トセ'?P:this.G.actors[n];}
  /** 人物に寄る */
  close(n,d=2.1,side=.7,sec=.8,fov=38){
    const G=this.G,a=this.who(n);if(!a)return;const f=new THREE.Vector3(Math.sin(a.ry),0,Math.cos(a.ry)),h=a.fig?a.fig.eyeHeight-.2:(a.height||1.5)*.83;
    const p=a.pos.clone().addScaledVector(f,d).add(new THREE.Vector3(f.z*side,h+.12,-f.x*side)),l=a.pos.clone();l.y+=h-.06;
    p.lerpVectors(l,p.clone(),Math.max(.5,G.zone.ray(l,p)));G.cam.shot(p,l,sec,fov);G.cam.shotData.on=n;
  }
  face(a,b){const A=this.who(a),B=this.who(b);if(A&&B)A.ry=Math.atan2(B.pos.x-A.pos.x,B.pos.z-A.pos.z);}
  /** 人物を置き直す。at が null なら消す */
  put(name,at,o={}){
    const G=this.G,z=G.zones.umi,old=G.actors[name];
    if(old){z.removeEntity(old);z.interact=z.interact.filter(i=>i!==old.int);delete G.actors[name];}
    if(!at)return null;
    const a=typeof at==='string'?this.at(at):at,x=a.x+(o.dx||0),zz=a.z+(o.dz||0),y=o.dx||o.dz?z.floor(x,zz,a.y+1.5).y:a.y;
    return spawnNpc(z,name,x,y,zz,o.ry??a.ry??0,{fig:this.CAST[name]||{},height:TALL[name],talk:()=>this.talk(name),...o});
  }
  clear(){for(const n of MAIN)this.put(n,null);}
  async talk(name){
    const G=this.G;await this.scene(async()=>{this.face('トセ',name);this.face(name,'トセ');G.player.lookAt=G.actors[name];this.close(name);await TALK[name](this,G,G.flags);});save(G);
  }
  /** 出来事を順に処理する */
  async event(n,d){
    const f=EVENTS[n];if(!f)return;
    if(['miotsukushi','ro_tool','tou_tool'].includes(n))return f(this,this.G,this.G.flags,d);
    if(this.busy){this.q.push([n,d]);return;}
    this.busy=true;try{await f(this,this.G,this.G.flags,d);save(this.G);}catch(e){console.error(n,e.stack||e);}finally{this.busy=false;}
    const k=this.q.shift();if(k)this.event(k[0],k[1]);
  }
  /** 章と印から、人と空を組み直す */
  stage(){
    const G=this.G,F=G.flags,c=F.ch;this.clear();
    this.put('ハマネ',c===1?'樋門':'ハマネの家',c===1?{dx:-6,dz:-3.2}:{});
    if(F.soyo)this.put('ソヨ',c<=2?'村の広場':c===3?(F.seki_open?'灯明の船着き':'鉄穴の船着き'):'沈め島の村',{dx:1.6,dz:.6});
    this.put('クガ','クガの鍛冶場');this.put('トモリ',F.tou_clear?'塔の口':'トモリの小屋',{dx:F.tou_clear?2.5:0});
    if(c===3||c===5)this.put('ガンジ','堰の上');if(c>=7)this.put('ガンジ','沈め島の村',{dx:-3,pose:'work'});
    G.env.set(F.sky||'asa',0);if(F.goal)this.goal(F.goal,F.goalAt);G.player.hasBoat=!!F.boat;G.tide.hold=!!F.tideHold;
  }
  crowd(){
    const z=this.G.zones.umi,V=this.VILL;if(this.crowded||!V.length)return;this.crowded=true;
    const A=this.at('村の広場'),B=this.at('沈め島の村'),W=this.at('塩田');
    [[A,1.5,-6.5,0],[B,6,-3,1]].forEach(([a,dx,dz,k])=>{const x=a.x+dx,zz=a.z+dz,name='行商'+k;spawnNpc(z,name,x,z.floor(x,zz,a.y+2).y,zz,Math.atan2(-dx,-dz),{fig:V[(6+k)%V.length],label:'品を見る',talk:()=>this.shop(name)});});
    [[A,4,2],[A,-5,3],[A,-3,-5],[W,3,-3,'work'],[W,-5,2,'work'],[B,4,3],[B,-5,-2],[B,2,-6]].forEach(([a,dx,dz,pose],k)=>{
      const x=a.x+dx,zz=a.z+dz,east=k>=5,name='村人'+k;spawnNpc(z,name,x,z.floor(x,zz,a.y+2).y,zz,Math.atan2(-dx,-dz),{fig:V[k%V.length],pose,talk:()=>this.villager(name,east,k)});
    });
  }
  /** 貝銭の使い道。体力の回復と、二つまでの守り塩 */
  async shop(name){
    const G=this.G,F=G.flags,P=G.player;
    await this.scene(async()=>{
      this.face('トセ',name);this.face(name,'トセ');this.close(name);const L='行商';G.actors[L]=G.actors[name];
      const n=F.mamori||0,cost=[30,60][n],pay=c=>{if((F.zeni||0)<c)return false;F.zeni-=c;G.audio.sfx('coin');return true;};
      const poor=()=>this.say(L,['おや、足りないね。貝銭は、海のものが落としていくよ。']);
      await this.say(L,[F.shopMet?'いらっしゃい。貝銭、鳴ってるね。':'塩むすびに、守り塩。浜を渡る人のための荷だよ。']);F.shopMet=true;
      const ops=[['塩むすび（貝銭5）',async()=>{if(P.hp>=P.maxHp)return this.say(L,['腹は減ってない顔だ。また今度にしな。']);if(!pay(5))return poor();P.heal(P.maxHp);await this.say(L,['よく噛むんだよ。……ほら、顔色が戻った。']);}]];
      if(cost)ops.push([`守り塩（貝銭${cost}）`,async()=>{if(!pay(cost))return poor();F.mamori=n+1;P.maxHp++;P.heal(P.maxHp);G.audio.sfx('get');G.ui.toast('塩粒がひとつ増えた',4);await this.say(L,['首から下げておきな。溶けるまでは、守ってくれる。']);}]);
      ops.push(['やめておく',()=>this.say(L,['はいよ。気をつけてお行き。'])]);
      const c=await G.ui.choice(`何にする？　いまの貝銭 ${F.zeni||0}`,ops.map(o=>o[0]));await(ops[c]||ops[ops.length-1])[1]();delete G.actors[L];});save(G);
  }
  async villager(name,east,i){
    const G=this.G,L=(east?LOW:HOME)(G,G.flags.ch),label=east?'島の人':'村の人';
    await this.scene(async()=>{this.face('トセ',name);this.face(name,'トセ');this.close(name);G.actors[label]=G.actors[name];await this.say(label,L[i%L.length]);delete G.actors[label];});
  }
  enemies(){const z=this.G.zones.umi;if(this.spawned||this.G.flags.ch>5)return;this.spawned=true;for(const s of z.enemySpots||[])spawnEnemy(z,s.type||s.kind,s.x,s.y??z.land.at(s.x,s.z),s.z,{...s});}
  /** 合奏からあとは、海から敵がいなくなる */
  peace(){const z=this.G.zones.umi;for(const e of[...z.entities])if(e.onHit&&!e.fig)e.remove?e.remove():z.removeEntity(e);}
  give(n){const P=this.G.player;if(!P.tools.includes(n))P.tools.push(n);P.tool=n;}
  /** 戦いのコツを、要るときだけ教える。同じ助言は三度まで */
  tips(){
    const G=this.G,T={kani:'鋏は硬い。{tool} で、ひっくり返す',nuigara:'殻は硬い。{tool} で剥ぐ。続けて三度叩いてもいい'};let gap=0;
    const tell=(k,t,n,s=6)=>{const F=G.flags,C=F.tips??={};if(gap>G.time||(C[k]||0)>=n||G.cutscene)return;C[k]=(C[k]||0)+1;gap=G.time+s+2;G.ui.hint(t,s);};
    G.onGuard=e=>{const P=G.player;if(T[e.type])tell(e.type,P.tool&&P.tool!=='kagi'&&P.tools.length?'{swap} で鉤に持ち替えて、'+T[e.type]:T[e.type],3);};
    let hp=G.player.hp,k=0;G.zones.umi.onUpdate(dt=>{
      const P=G.player;if(P.hp<hp&&P.hp>0&&P.state==='hurt')tell('hurt','光ったら来る。{guard} で受けるか、{roll} で転がってよける',2);hp=P.hp;
      if((k-=dt)>0||P.state==='boat')return;k=.4;if(G.zone.entities.some(e=>e.isFoe&&!e.dead&&['notice','chase','circle'].includes(e.state)&&e.pos.distanceTo(P.pos)<10))tell('foe','{focus} で相手を見すえ、{attack} で叩く',1);});
  }
  /** 土地ごとの曲・環境音・戦いの層 */
  sound(){
    const G=this.G,z=G.zones.umi;let near=0,k=0;
    z.onUpdate(dt=>{
      if((k-=dt)>0)return;k=.5;const P=G.player.pos,F=G.flags;if(!F.ch||F.ch===6||G.zone!==z)return;
      const foe=z.entities.some(e=>e.onHit&&!e.dead&&e.lockable&&e.pos.distanceTo(P)<11);near+=((foe?1:0)-near)*.35;G.audio.music.layer?.('tatakai',near<.05?0:near);
      const isle=[['irihama',-185,122,82],['kanna',-175,-130,82],['tomyo',172,-132,66],['shizume',185,125,72]].find(i=>Math.hypot(P.x-i[1],P.z-i[2])<i[3]);
      const n=F.ch===5?'arashi':isle?isle[0]:'umi';if(n===this.next)this.held+=.5;else{this.next=n;this.held=0;}
      if(this.held>=2&&!G.cutscene)G.audio.music(n);G.audio.ambient?.(isle?(F.sky==='yoru'?'nami+mushi':'nami'):'nami+kaze');
    });
  }
  lesson(){return lesson(this,this.G,this.G.flags);} arrive(){return arrive(this,this.G);} stone(){stone(this,this.G);}
  /** 船着きの近くの、いつでも浮く深さに舟をつなぐ */
  moorNear(n){
    const G=this.G,m=this.at(n);for(let r=4;r<60;r+=2)for(let i=0;i<16;i++){const x=m.x+Math.sin(i*.393)*r,z=m.z+Math.cos(i*.393)*r;if(G.world.at(x,z)<G.tide.west-.7){G.moorBoat({x,z,ry:Math.atan2(-x,-z)});return;}}
  }
  /** つづきから: 待ち受けを張り直す */
  resume(){
    const F=this.G.flags;if(F.ch===1){if(F.gate){F.gate=false;this.event('yui_gate');}else this.goal('鉤棒で樋門を引き上げる','樋門');return;}
    this.enemies();if(F.ch===2){this.lesson();if(F.metKuga&&!F.ro_open)this.stone();}
    if(F.ch===4)this.arrive();if(F.ch===6)this.event('seki_clear');
  }
}
export async function startStory(G){
  const S=new Story(G),c=await opt('../actors/cast.js');S.CAST=c.CAST||{};S.VILL=c.VILLAGERS||[];
  if(G.q.has('test')&&!G.q.has('story')){await G.go('umi');G.ui.show(true);return;}
  const T=await opt('../ui/title.js');await G.go('umi');const mode=T.titleScreen&&!G.q.has('new')?await T.titleScreen(G):'new';
  G.onGameOver=async()=>{
    const O=await opt('../ui/over.js'),r=O.overScreen?await O.overScreen(G):'retry';if(r==='title')return location.reload();
    await G.fade(.6,()=>{const P=G.player,s=G.checkpoint||P.lastSafe;P.hp=P.maxHp;G.ui.hp();P.inv=1.5;P.set('move');P.place(s.x,s.y,s.z,s.ry||0);G.zone.onRetry?.();});
  };
  S.tips();
  G.ui.show(true);S.crowd();S.sound();const d=mode==='continue'&&hasSave()?load(G):null;
  if(d){S.stage();const s=d.zone==='seki';await G.go(s?'umi':d.zone,s?S.at('堰の上'):d.at);S.resume();}else{clearSave();S.event('begin');}
  const keep=()=>{if(!G.cutscene&&!G.over&&!G.paused&&G.flags.ch&&G.flags.ch!==6)save(G);};setInterval(keep,8000);addEventListener('pagehide',keep);
}
