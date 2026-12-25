// 主「ケラ」の手ごわさ。人の反応の遅れ0.35秒、回復なし。段ごとの傷と秒を出す。
// node tools/shot.mjs - "$(cat tools/test-kera.js)"
const P=G.player,I=G.input,out={},sl=()=>new Promise(r=>setTimeout(r)),LATE=21,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
G.gameOver=async()=>{};G.ui.speed=900;G.ui.auto=.1;G.story.event=()=>{};
const drop=()=>{I.keys.clear();for(const n of['attack','guard','roll','focus','tool'])I.release(n);};
const F0={g0:1,l1:1,l2:1,l3:1,scr:1,ember:1,stair:1,j0:1,j1:1,j2:1,wheel:1,sand:1,scale:1,s1:1,s2:1,tool:1,pin:1,lift:1,k_bell:1,k_gut:1,k_sca:1,k_sto:1,k_sha:1,k_sh2:1,night:3,wind:1};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// 'むこうみず'=溜めを見ても離れない / 'ていねい'=溜めを見たら離れる / '覚えた'=のしかかりの拍子で輪を跳びこえる(拍子は±0.12秒ずれる)
const brain=(K,mode)=>{const past=[];let cd=0,hold=0,busy=0,tl=0,err=0;return()=>{
  past.push({m:K.mode,open:K.open,tell:K.tell,sp:K.sp,hot:K.hot,grip:K.grip,wave:K.waves.length,x:K.pos.x,z:K.pos.z,ry:K.ry});const s=past[Math.max(0,past.length-1-LATE)];if(past.length>200)past.splice(0,100);
  if(K.tell&&!K.shiver&&K.rearT===1){if(!tl)err=(Math.random()-.5)*.24;tl+=1/60;}else if(tl)tl=tl>.6&&tl<2.2?tl+1/60:0;
  I.keys.clear();for(const n of['jump','roll','tool'])I.release(n);cd--;busy--;
  if(hold>0){if(--hold===0)I.release('attack');return;}I.release('attack');if(P.state==='roll')I.keys.add('KeyW');if(busy>0)return;
  const to=(x,z,r=.4)=>{const dx=cl(x,-13,13)-P.pos.x,dz=cl(z,-69,-48)-P.pos.z;if(Math.hypot(dx,dz)<r)return true;G.cam.yaw=Math.atan2(dx,dz);I.keys.add('KeyW');return false;};
  const look=()=>{P.ry=G.cam.yaw=Math.atan2(K.pos.x-P.pos.x,K.pos.z-P.pos.z);},d=Math.hypot(P.pos.x-K.pos.x,P.pos.z-K.pos.z);
  const front=r=>[s.x+Math.sin(s.ry)*r,s.z+Math.cos(s.ry)*r],roll=()=>{if(cd<=0){I.press('roll');cd=45;return true;}};
  const side=()=>{const a=Math.atan2(P.pos.x-s.x,P.pos.z-s.z),k=wrap(a-s.ry)>=0?1:-1;G.cam.yaw=s.ry+k*Math.PI/2;I.keys.add('KeyW');};
  // 落ちてくる岩の影を見たら外へ出る
  if(mode!=='むこうみず'){const q=G.zone.kerDeb.find(q=>q.t>0&&q.t<.8&&Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<1.7);if(q&&P.grounded){const a=Math.atan2(P.pos.x-q.x||.3,(P.pos.z-q.z)||.3);to(P.pos.x+Math.sin(a)*3,P.pos.z+Math.cos(a)*3,.1);return;}}
  // 突進が見えたら横へ転がる
  if(s.sp>9){side();if(d<7)roll();return;}
  // 輪が足もとへ来る少し前に跳ぶ
  if(mode==='覚えた'&&tl>.35&&K.mode!==2){if(P.grounded&&cd<=0&&tl>1.15+.1+Math.max(0,d-3.3)/9.5-.2+err){I.press('jump');cd=30;return;}if(tl<1)return;}
  if(K.mode===3){const q=K.walls.find(w=>w.up);if(s.open||!q)return;if(s.tell||Math.hypot(P.pos.x-q.x*.92,P.pos.z+68)<.8)return;to(q.x*.92,-68);return;}
  if(s.tell&&mode!=='むこうみず'){const a=Math.atan2(P.pos.x-K.pos.x,P.pos.z-K.pos.z);to(P.pos.x+Math.sin(a)*3,P.pos.z+Math.cos(a)*3,.1);return;}
  if(s.wave&&d<5.6&&K.waves.length)roll();
  if(K.mode===4){if(s.open&&s.grip>0){if(P.pos.z>K.pos.z+2.8){to(K.pos.x+(P.pos.x>K.pos.x?3.9:-3.9),K.pos.z);return;}if(d>4.2){to(K.pos.x+(P.pos.x>K.pos.x?3.6:-3.6),K.pos.z,.2);return;}look();if(cd<=0){P.tool=null;I.press('tool');cd=45;busy=30;}}else to(K.pos.x+(P.pos.x>K.pos.x?3.9:-3.9),K.pos.z);return;}
  if(K.mode===1){if(s.open){if(!to(...front(3.5),.6))return;look();if(!K.hooked){P.tool=null;I.press('tool');busy=34;K.hooked=1;}else{I.press('attack');hold=69;busy=30;K.hooked=0;}}else{K.hooked=0;if(!s.tell)to(...front(5),.8);}return;}
  if(K.mode===2){if(s.hot>0){if(!to(...front(3),.5))return;look();if(cd<=0){I.press('attack');cd=14;}}else if(!s.tell||mode==='むこうみず'){if(!to(...front(4.5),.7))return;look();if(cd<=0){P.tool='fuigo';I.press('tool');cd=40;busy=30;}}}
};};
for(const mode of globalThis.MODES||['むこうみず','ていねい','覚えた']){const N=globalThis.N||3,sec=[0,0,0,0,0],hurt=[0,0,0,0,0],n4=[];let win=0;
  for(let n=0;n<N;n++){drop();G.flags.ro=JSON.parse(JSON.stringify(F0));await settle(G.go('umi'));await settle(G.go('ro',{x:0,y:-6,z:-48,ry:Math.PI}));const K=G.zone.kera;P.tools=['fuigo'];P.maxHp=P.hp=90;
    for(let i=0;i<900&&!(K.fight&&K.mode>0&&!G.cutscene);i++){if(!G.cutscene&&!K.busy){G.cam.yaw=Math.PI;I.keys.add('KeyW');}else I.keys.clear();for(let k=0;k<6;k++)G.tick(1/60);await sl();}drop();
    const B=brain(K,mode);let hp=P.hp;const h0=hurt.slice();for(let t=0;t<300*60;t++){const m=K.mode;if(m>4||G.cutscene)break;B();G.tick(1/60);sec[m]+=1/60;if(P.hp<hp)hurt[m]+=hp-P.hp;hp=P.hp;if(t%200===0)await sl();}
    drop();if(K.hp.pull>=5||K.mode===5)win++;n4.push(hurt.reduce((a,b)=>a+b)-h0.reduce((a,b)=>a+b));for(let i=0;i<400&&(G.cutscene||K.fight);i++){G.run(.1);await sl();}}
  out[mode]={勝ち:win+'/'+N,傷の合計:n4,段ごとの傷:hurt.slice(1).map(v=>+(v/N).toFixed(1)),段ごとの秒:sec.slice(1).map(v=>+(v/N).toFixed(0))};}
return out;
