// 囲まれたとき(3体)とガンジ第一段の手ごわさ。人の反応の遅れ0.35秒の2種類の動き。node tools/shot.mjs - "$(cat tools/test-hard.js)"
const {spawnEnemy}=await import('/js/actors/enemies.js');
const P=G.player,I=G.input,out={},sl=()=>new Promise(r=>setTimeout(r));G.gameOver=async()=>{};G.ui.speed=900;G.ui.auto=.1;
const drop=()=>{I.keys.clear();for(const n of['attack','guard','roll','focus','tool'])I.release(n);};
// 1刻みの操作。foes:生きている敵 danger(e):構えているか heavy(e):受けられないか open(e):叩いてよいか
const brain=()=>{let cd=0,see=0,hold=0,foc=0;return(mode,foes,q)=>{
  I.keys.clear();for(const n of['attack','roll','tool','focus'])I.release(n);cd--;const D=e=>Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z);foes.sort((a,b)=>D(a)-D(b));const e=foes[0];if(!e)return;const d=D(e);G.cam.yaw=Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z);
  if(!P.focus&&--foc<0){I.press('focus');foc=30;}
  const threat=foes.find(f=>q.danger(f)&&D(f)<4.2);see=threat?see+1:0;const near=d<1.5+e.radius;
  if(mode==='様子見'&&threat&&see>21){if(q.heavy(threat)){if(cd<=0&&q.now(threat)){I.keys.add('KeyD');I.press('roll');cd=40;}else I.keys.add('KeyS');}else{I.press('guard');hold=12;}return;}
  if(--hold<=0)I.release('guard');if(mode==='様子見'&&threat)return;
  if(mode==='様子見'&&!q.open(e)){if(q.hook?.(e)&&d<3.4&&cd<=0){I.press('tool');cd=45;}else if(d<3)I.keys.add('KeyS');return;}
  if(!near)I.keys.add('KeyW');else if(cd<=0&&hold<=0){I.press('attack');cd=12;}};};
const Z=G.zone,a=G.anchors['流れ着く浜'];
const sets={'縫い殻3':['nuigara','nuigara','nuigara'],'蟹2':['kani','kani'],'混ぜ3':['nuigara','kani','funashizu']};
const fq={danger:e=>e.state==='wind'||e.state==='act',now:e=>e.state==='act',heavy:e=>e.atk?.heavy||e.atk?.noParry,open:e=>e.type==='kani'?e.state==='down':e.type==='nuigara'?!e.shell:true,hook:e=>e.type==='kani'?!(e.brace>0):e.shell};
for(const [name,ts] of globalThis.BOSS?[]:Object.entries(sets))for(const mode of['連打','様子見']){let hurt=0,sec=0,win=0;const N=5;
  for(let n=0;n<N;n++){for(const e of[...Z.entities])if(e.isFoe)Z.removeEntity(e);P.maxHp=P.hp=60;P.tools=[];P.place(a.x,Z.floor(a.x,a.z,a.y+1).y,a.z,0);P.set('move');P.inv=0;drop();
    const E=ts.map((t,i)=>{const g=(i-1)*.9,x=a.x+Math.sin(g)*6,z=a.z+Math.cos(g)*6;return spawnEnemy(Z,t,x,Z.floor(x,z,P.pos.y+2).y,z,{drop:false});}),B=brain();let t=0;
    for(;t<90*60;t++){const L=E.filter(e=>!e.dead&&Z.entities.includes(e));if(!L.length){win++;break;}B(mode,L,fq);G.tick(1/60);if(t%200===0)await sl();}
    hurt+=60-P.hp;sec+=t/60;}
  out[name+' '+mode]={傷:+(hurt/N).toFixed(1),秒:+(sec/N).toFixed(0),勝ち:win+'/'+N};}
drop();G.story.event=()=>{};
const gq={danger:b=>['windS','windV','windL','leap','sweep','slam'].includes(b.st),now:b=>b.st==='slam'||b.st==='windV'&&b.t>.9||b.st==='leap'&&b.t>.4,heavy:b=>b.st!=='windS'&&b.st!=='sweep',open:b=>b.st==='rest'||b.st==='stun'};
for(const mode of['連打','様子見']){let hurt=0,sec=0,win=0;const N=4;for(let n=0;n<N;n++){await settle(G.go('umi'));await settle(G.go('seki'));const z=G.zone,B=brain();for(let i=0;i<2000&&(G.cutscene||z.ph!==1);i++){G.run(.1);await sl();}P.maxHp=P.hp=60;let t=0;for(;t<150*60&&z.ph===1;t++){B(mode,[z.boss],gq);G.tick(1/60);if(t%200===0)await sl();}drop();hurt+=60-P.hp;sec+=t/60;if(z.ph!==1)win++;for(let i=0;i<300&&G.cutscene;i++){G.run(.1);await sl();}}
  out['ガンジ第一段 '+mode]={傷:+(hurt/N).toFixed(1),秒:+(sec/N).toFixed(0),勝ち:win+'/'+N};}
return out;
