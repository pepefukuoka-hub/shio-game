// 雑魚1体と8回ずつ戦い、受けた傷と時間の平均を出す。人の反応の遅れ(0.35秒)を入れた2種類の動き
// 使い方: S=$(cat tools/test-fight.js); node tools/shot.mjs - "$S"
const {spawnEnemy}=await import('/js/actors/enemies.js');
const P=G.player,I=G.input,Z=G.zone,out={},sl=()=>new Promise(r=>setTimeout(r)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
G.gameOver=async()=>{};const a=G.anchors['流れ着く浜'];
const drop=()=>{I.keys.clear();for(const n of['attack','guard','roll','focus'])I.release(n);};
for(const type of['nuigara','kajiko','kani','funashizu'])for(const mode of['連打','様子見']){
  let hurt=0,time=0,win=0,died=0;const N=8;
  for(let n=0;n<N;n++){
    for(const e of[...Z.entities])if(e.isFoe)Z.removeEntity(e);
    P.maxHp=P.hp=40;P.tools=type==='kajiko'?['fuigo']:[];const y=Z.floor(a.x,a.z,a.y+1).y;P.place(a.x,y,a.z,0);P.inv=0;P.set('move');
    const e=spawnEnemy(Z,type,a.x,Z.floor(a.x,a.z+6,y+2).y,a.z+6,{drop:false});let cd=0,see=0,t=0,hold=0;drop();G.tick(1/60);I.press('focus');G.tick(1/60);I.release('focus');
    for(;t<90*60;t++){
      if(e.dead||!Z.entities.includes(e)){win++;break;}
      const d=Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z);G.cam.yaw=Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z);I.keys.clear();I.release('attack');I.release('roll');I.release('tool');cd--;
      const danger=e.state==='wind'||e.state==='act';see=danger?see+1:0;const near=d<1.5+e.radius;
      if(mode==='様子見'&&see>21&&d<4.2){if(e.atk?.heavy||e.atk?.noParry){if(cd<=0&&e.state==='act'){I.keys.add('KeyD');I.press('roll');cd=40;}else I.keys.add('KeyS');}else{I.press('guard');hold=12;}}
      else{if(--hold<=0)I.release('guard');if(mode==='様子見'&&danger){}else if(mode==='様子見'&&cd<=0&&hold<=0&&d<3.4&&(type==='kani'?e.state!=='down'&&!(e.brace>0):e.shell)){I.press('tool');cd=45;}else if(!near)I.keys.add('KeyW');else if(cd<=0&&hold<=0){I.press('attack');cd=12;}}
      G.tick(1/60);if(t%200===0)await sl();}
    drop();hurt+=40-P.hp;time+=t/60;if(40-P.hp>=4)died++;}
  out[type+' '+mode]={傷:+(hurt/N).toFixed(1),秒:+(time/N).toFixed(1),勝ち:win,体力4なら負け:died};await sl();}
return out;
