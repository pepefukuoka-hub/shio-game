// 「呼ばぬ灯」を最初から最後まで自動で通す試験。 node tools/test-tou.mjs [画像の出力先]
// 位置は飛ばさない。歩く・泳ぐ・跳ぶ・笛・灯壺だけで進み、部屋の間を当たり判定で通れることも確かめる。
import {createRequire} from 'module';import os from 'os';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire(os.homedir()+'/.cache/shio-tools/')('playwright-core'),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=process.argv[2]||'/tmp/shio/tou';fs.mkdirSync(out,{recursive:true});
const mt={'.js':'text/javascript','.html':'text/html','.css':'text/css'};const sv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0].replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0);
const b=await chromium.launch({channel:'chrome',args:['--use-angle=gl','--mute-audio']}),p=await b.newPage({viewport:{width:960,height:540}});let bad=0;
p.on('console',m=>{const t=m.text();if(/GPU stall|favicon|404/.test(t))return;if(m.type()==='error')bad++;console.log(t.slice(0,500));});p.on('pageerror',e=>{bad++;console.log('[例外]',e.stack);});
await p.goto(`http://localhost:${sv.address().port}/index.html?test&fix`);await p.waitForFunction(()=>window.G?.ready,null,{timeout:60000});
await p.exposeFunction('shot',async n=>{await p.waitForTimeout(120);await p.screenshot({path:`${out}/run-${n}.png`});});
const r=await p.evaluate(async()=>{
  const PI=Math.PI,I=G.input,yieldT=()=>new Promise(r=>setTimeout(r)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));let n=0,hits=0,maxCalls=0,maxAt='';
  const st=async(k=3)=>{for(let i=0;i<k;i++)G.tick(1/60);if(!G.zone){await yieldT();return;}G.cam.update(k/60);G.camera.updateMatrixWorld();if(++n%10===0){G.frame(1/60);{const c=G.renderer.info.render.calls;if(c>maxCalls){maxCalls=c;maxAt=where();}}await yieldT();}};
  const settle=async(pr,max=90)=>{let d=0;Promise.resolve(pr).then(()=>d=1,e=>{console.error(e.stack);d=1;});for(let i=0;i<max*20&&!d;i++){await st();await Promise.resolve();if(i%4===0)await yieldT();}if(!d)throw new Error('待ち切れ');};
  await settle(new Promise(r=>{const f=()=>G.zone?r():setTimeout(f);f();}));
  // 物語の割りこみを切り離して、塔だけを試す
  const ev=[];G.story={event:(n,d)=>ev.push(n)};G.ui.auto=.02;G.flags.tou=undefined;delete G.zones.tou;await settle(G.wait(.1));
  const P=G.player,t0=()=>G.time;
  const press=async(k,h=2)=>{I.press(k);await st(h);I.release(k);await st(1);};
  const keys=(...k)=>{for(const c of['KeyW','KeyS'])k.includes(c)?I.keys.add(c):I.keys.delete(c);};
  const where=()=>`(${P.pos.x.toFixed(2)},${P.pos.y.toFixed(2)},${P.pos.z.toFixed(2)}) ${P.state} W=${G.zone.W?.toFixed(2)} 部屋${G.zone.cur?.name}`;
  /** 歩く/泳ぐ。o.jump: 縁まで来たら跳ぶ  o.y: 着いたときの高さ */
  const walk=async(x,z,o={})=>{let stuck=0,j=0;const lim=(o.max||16)*20;for(let i=0;i<lim;i++){const dx=x-P.pos.x,dz=z-P.pos.z,d=Math.hypot(dx,dz);if(d<(o.r||.3)){keys();await st(3);for(let q=0;q<20&&!P.grounded;q++)await st();if(o.y!==undefined&&Math.abs(P.pos.y-o.y)>(o.dy||.35))throw new Error(`高さが違う 望み${o.y} ${where()}`);return;}G.cam.yaw=Math.atan2(dx,dz);keys('KeyW');const ox=P.pos.x,oz=P.pos.z;
      if(o.jump&&P.grounded&&P.state==='move'&&i>=(o.wait||0)&&!j){I.press('jump');j=1;}await st(d<1?1:3);I.release('jump');if(P.grounded)j=0;
      if(Math.hypot(P.pos.x-ox,P.pos.z-oz)<.01){if(++stuck>50){if(o.soft){keys();return;}throw new Error(`進めない →(${x},${z}) ${where()}`);}if(stuck%12===0)await press('attack');}else stuck=0;}
    keys();throw new Error(`着けない →(${x},${z}) ${where()}`);};
  /** 笛で水位を合わせる。亡者が近くにいれば先に鎮める */
  const tide=async(w,tol=.06,o={})=>{I.press('flute');await st(3);for(let i=0;i<20*90;i++){const Z=G.zone,e=w-Z.W;if(P.state!=='flute'){if(P.state==='swim'){I.release('flute');keys();if(o.swim)return;throw new Error('笛の途中で水に浮いた '+where());}I.release('flute');await st(3);I.press('flute');await st(3);continue;}
      const res=P.res&&!P.res.done?P.res:null;if(!res&&Math.abs(e)<tol)break;const want=res?res.tone:.5-Math.sign(e)*Math.min(.5,.1+Math.abs(e)*.45),d=want-P.pitch;keys(Math.abs(d)<.012?'':d>0?'KeyW':'KeyS');await st(Math.abs(d)<.05?1:2);if(o.until?.())break;}
    keys();I.release('flute');await st(20);const Z=G.zone;if(!o.until&&Math.abs(w-Z.W)>tol+.35)throw new Error(`水位が合わない 望み${w} ${where()}`);};
  const act=async want=>{for(let i=0;i<40&&!G.near;i++)await st(3);const l=G.near&&(typeof G.near.label==='function'?G.near.label():G.near.label);if(!l||!l.includes(want))throw new Error(`「${want}」が出ない(出たのは ${l}) ${where()}`);await press('act');for(let i=0;i<20*60&&G.cutscene;i++)await st();await st(6);};
  const oil=async(fwd)=>{if(fwd!==undefined){G.cam.yaw=fwd;keys('KeyW');await st(2);}await press('tool',1);keys();await st(20);};
  const ok=(c,m)=>{if(!c)throw new Error('確かめ失敗: '+m+' '+where());},shotAt=async(name,yaw)=>{if(yaw!==undefined)G.cam.yaw=yaw;for(let i=0;i<12;i++)await st();G.frame(1/60);await shot(name);};
  const T=[];let last=0;const mark=m=>{T.push(m);console.log(`○ ${m}  [${(G.time-last).toFixed(0)}秒] ${where()}`);last=G.time;};
  try{
    await settle(G.go('tou'));last=G.time;maxCalls=0;const Z=G.zone,F=G.flags.tou;P.maxHp=P.hp=4;P.tools=[];P.tool=null;
    const calm=()=>{P.inv=1e9;};calm();   // 道中は敵の攻撃だけ受けない
    await walk(0,8);await walk(0,5.6);ok(Z.lb.y===9.2,'昇り台は止まっている');
    await walk(3,3.4+1.4);await walk(-4.5,5.7);await walk(-6.1,5);await tide(.7);mark('入口→石段の上。水を引かせた');
    await walk(-6.1,-6.5,{y:.4,dy:.5});await walk(-3,-5.2);await walk(0,0);await walk(5.5,0);await walk(9.4,0,{y:0});ok(Z.cur.name==='B','樽蔵に入れた');mark('樽蔵(東の底の戸)');
    await walk(12,.2);await walk(12,-2.6,{jump:1,y:Z.W+.25});await tide(4.5);await walk(16,-2.5,{jump:1});ok(P.pos.y>4.4,'先の筏に乗れた');await shotAt('B',PI/2);await tide(6.3);await walk(19,-2.6,{jump:1,y:6.4});await walk(19.7,-2.6);await act('心棒');ok(F.shin,'心棒');mark('心棒');
    await walk(19.4,4.9);await walk(18.4,5);await walk(14,5,{y:9.6});await walk(8.9,5);await act('閂');await walk(6,5,{y:9.6});ok(F.sc1,'近道1');mark('近道1で広縁へ');
    await tide(5.5);await walk(-3.6,5.2);await walk(-3.4,2,{r:.6});ok(P.state==='swim','水に入った');await walk(0,-4.5);await walk(0,-7.2);await walk(0,-9.6);ok(Z.cur.name==='C','浮き扉をくぐった');mark('浮き扉をくぐって水路へ');
    await walk(-1,-13.6,{r:.7});ok(P.grounded&&P.state==='move','筏に乗れた');await tide(5.95);await walk(2,-13.3,{jump:1,y:6.4});await shotAt('C',PI);await tide(6.42);await walk(-3.6,-13.2,{r:.5});await walk(-3.8,-17.2,{r:.4});ok(P.pos.z<-15.6,'垂れ壁をくぐった');await walk(-1,-16.9,{r:.6});ok(P.state==='move','筏にもう一度乗れた');mark('垂れ壁をくぐった');
    await tide(9,.12);await walk(0,-27.2,{jump:1,y:9,dy:.8});/* 蟹に押されて綱の台(高さ.7)に乗ることがある */await act('綱');ok(F.tsuna===1,'綱一');await walk(4.1,-26);await walk(4.1,-8.7);await act('閂');await walk(4.1,-6,{y:9.6});ok(F.sc2,'近道2');mark('綱一と近道2');
    await walk(5.6,-4);await walk(5.6,-2);ok(Math.abs(Z.liftY-9.6)<.1,'台は広縁の高さ');await walk(.2,-2);await act('はめる');ok(F.maki===1,'昇り台が直った');await tide(5.7);ok(Math.abs(Z.liftY-16)<.05,'16で止まる');await walk(1.5,-5,{y:16});await walk(1.5,-9.5,{y:16});mark('灯壺の間へ');
    await walk(.2,-11.3);await act('灯壺');ok(F.toko&&ev.includes('tou_tool'),'灯壺の印');mark('灯壺');
    await walk(1.6,-14);await walk(3,-15.9);await oil();await shotAt('D1',PI);await walk(3,-19,{y:16});await walk(3,-22.6,{y:16});await walk(.4,-23.4);await oil();await shotAt('D2',PI);await walk(.3,-25.6);await act('綱');ok(F.tsuna===2,'綱二');mark('見えない梁と幻の壁、綱二');
    await walk(1.5,-23);await walk(3,-22.4);await walk(3,-16,{y:16});await walk(1.5,-10);await walk(1.5,-5);await walk(-.2,-2.2);await act('綱を継ぐ');await tide(3.6);ok(Math.abs(Z.liftY-20.4)<.25,'20.4で止まる');await walk(1.5,5,{y:20.4});await walk(1.5,9.4,{y:20.4});mark('途中で止めて南の梁の間へ');
    await walk(5,10.3);await oil();await walk(5,16.5,{y:20.4});await oil();await walk(-5,16.5,{y:20.4});await oil();await walk(-5,23,{y:20.4});await oil();await shotAt('E',PI/2);await walk(5,23,{y:20.4});await oil();await walk(5,29.2,{y:20.4});await act('灯をうつす');await walk(.9,29.6);await act('魚油');ok(F.uo&&F.oil==='uo','魚油');mark('梁を渡りきり、魚油');
    await walk(5,29);for(const[x,z]of[[5,23],[-5,23],[-5,16.5],[5,16.5],[5,10]])await walk(x,z,{y:20.4});await walk(1.5,9.4);await walk(1.5,5);await walk(1.5,0);await tide(9,.1);ok(Math.abs(Z.liftY-9.6)<.25,'台が下りた');await walk(5.6,0);await walk(5.6,5.6);await walk(-4,5.7);await walk(-9.3,5.7,{y:9.6});mark('西の暗い井戸へ');
    await tide(4.8);await walk(-14.6,5.6);await oil(PI);await st(60);if(Z.called?.length)console.log('  亡者が来た',Z.called.length);await tide(3,.1,{});for(let i=0;i<60;i++)await st();await tide(4.75);await shotAt('H',PI*1.05);await walk(-15.8,0,{r:.6});await walk(-15.8,-6.5,{r:.5});await walk(-15.8,-9.5,{r:.5});await walk(-15.8,-13.1,{y:5.2});await act('綱');ok(F.tsuna===3,'綱三');mark('幻の石の奥の横穴、綱三');
    await walk(-15.8,-9);await walk(-15.8,-5,{r:.6});await walk(-16.6,3.6,{r:.6});await walk(-16.4,6,{r:.5});await walk(-9.6,5.8,{y:9.6});await walk(-6,5.8);await walk(5.6,5.6);await tide(9,.1);await walk(5.6,-2);await walk(.2,-2);await act('綱を継ぐ');ok(F.maki===3,'綱を継ぎきった');await tide(1.8);ok(Math.abs(Z.liftY-24)<.3,'24で止まる');await walk(5.6,0,{y:24});await walk(9.4,0,{y:24});mark('柄杓の間へ');
    I.press('guard');await st(4);await press('tool',1);I.release('guard');await st(4);ok(F.oil==='na','油の入れ替え');await walk(13,-3.2);await oil();await shotAt('F',PI);
    {const w=Z.rackF.it.findIndex(q=>!q.hole),g=Z.rackF.it.findIndex(q=>q.hole),X=[10.7,12.2,13.7,15.2];await walk(X[w],-4.6,{r:.15});await act('柄杓を取る');await walk(14.9,-.2);await act('渡す');ok(!F.hisyaku,'底のある柄杓では鎮まらない');for(let i=0;i<20;i++)await st();const h=Z.rackF.it.findIndex(q=>q.hole);await walk(X[h],-4.6,{r:.15});await act('柄杓を取る');await walk(14.9,-.2);await act('渡す');ok(F.hisyaku,'束を得た');}mark('柄杓の見分けと束');
    await walk(9.4,0);await walk(2,0);await tide(0,.05);ok(Z.liftY>27.4,'いちばん上');await walk(1.5,-4.9,{y:27.6});await act('差し出す');ok(F.tobira,'手の戸');mark('手の戸が開いた');
    // 途中経過の復元: 作り直しても同じ状態か
    {const save=JSON.parse(JSON.stringify(F));G.flags.tou=JSON.parse(JSON.stringify(F));delete G.zones.tou;await settle(G.go('tou',{x:1.5,y:27.6,z:-4.9,ry:PI}));const f=G.flags.tou;ok(JSON.stringify(f)===JSON.stringify(save),'保存が変わらない');ok(P.tools.includes('toko')&&!G.zone.boss.db.solid&&G.zone.lights.some(l=>l.I===46&&l.on),'戸・灯・道具が復元された');}mark('入り直しで復元');
    const Z2=G.zone,B=Z2.boss,F2=G.flags.tou;P.inv=0;P.hp=4;P.tool='toko';const realHurt=P.hurt.bind(P);let falls=0;P.hurt=(...a)=>{const r=realHurt(...a);if(r==='hit'){hits++;}return r;};
    await walk(1.5,-9.4,{max:8,soft:1}).catch(()=>{});keys();const phase=async s=>{for(let i=0;i<20*40&&B.st!==s;i++)await st();ok(B.st===s,'段階 '+s+' になる(いま '+B.st+')');};await phase('p1');mark('主の間、始まり');
    // 倒れたら主の間の前から
    P.hurt(9,null,{});for(let i=0;i<20*8;i++)await st();ok(P.pos.z>-6&&P.pos.y>27&&P.hp===P.maxHp&&!B.on,'主の間の前から再開');hits=0;mark('倒れて再開');await walk(1.5,-9.4,{soft:1}).catch(()=>{});keys();await phase('p1');
    P.maxHp=P.hp=30;   // 下手な自動操作のぶん体力を足す。当たった数は数える
    /** 叩きつけの輪から逃げつつ歩く */
    const go=async(x,z,cond,r=.35)=>{for(let i=0;i<20*25;i++){if(cond?.())return true;const a=B.arms.find(a=>(a.m==='tele'||a.m==='slam'&&a.t<.3)&&Math.hypot(P.pos.x-a.tg.x,P.pos.z-a.tg.z)<2.3&&a.t>.4);let dx=x-P.pos.x,dz=z-P.pos.z;if(a){dx=P.pos.x-a.tg.x||.3;dz=P.pos.z-a.tg.z||.5;if(Math.abs(P.pos.x)>11)dx=-Math.sign(P.pos.x);if(P.state==='move')I.press('roll');}else if(Math.hypot(dx,dz)<r){keys();return true;}G.cam.yaw=Math.atan2(dx,dz);keys('KeyW');await st(2);I.release('roll');}keys();return false;};
    while(B.st==='p1'){await st(3);const q=[];B.racks.forEach(r=>r.it.forEach((o,i)=>{if(o?.hole)q.push([r.pl[i],Math.hypot(P.pos.x-r.pl[i][0],P.pos.z-r.pl[i][2])]);}));if(!q.length)continue;q.sort((a,b)=>a[1]-b[1]);const pl=q[0][0],s=Math.sign(pl[0]);
      if(!Z2.carry?.hole){await go(pl[0]-s*1.3,pl[2],null,.2);keys();G.cam.yaw=P.ry;if(!Z2.toko.lit(P.pos,1))await oil();if(B.got===0)await shotAt('N1a',s*PI/2);if(G.near?.label==='柄杓を取る')await press('act');continue;}
      if(B.arms[0].m!=='offer'){await go(0,-15,()=>B.arms[0].m==='offer',.6);continue;}await go(B.palm.pos.x,B.palm.pos.z+.9,null,.4);keys();await st(3);if(G.near?.label==='柄杓を渡す')await press('act');}
    mark(`一段目(手) 受けた傷${hits}`);await phase('p2');
    let k=0;while(B.st==='p2'){if(B.ws==='come'){if(k!==B.wn+1&&B.wz>-24){await go(0,-13,()=>B.wz>-19,.5);keys();await oil();k=B.wn+1;}const d=P.pos.z-B.wz;if(Z2.toko.lit(P.pos,.3)&&d<2.6){G.cam.yaw=PI;if(B.wn===0&&!T.w){T.w=1;await shotAt('N2');}keys('KeyW');}else if(!Z2.toko.lit(P.pos,.6)&&k===B.wn+1){k=0;}else keys();}else{keys();if(B.ws==='wait')k=0;if(B.ws==='wait'&&P.pos.z<-15)await go(0,-12.5,()=>B.ws!=='wait');}await st(2);}
    mark(`二段目(壁) 受けた傷${hits}`);await phase('p3');
    while(B.st==='p3'){const v=B.voices[B.vi],x=v.x-Math.sign(v.x)*2.4,z=v.z+(v.z<-16?1.2:-1.2);if(Math.hypot(P.pos.x-x,P.pos.z-z)>1.6)await go(x,z,null,.6);keys();const L=Z2.toko.lit(P.pos,.5);if(!L){await oil();continue;}if(P.state!=='flute'){I.release('flute');await st(2);const a=B.arms.find(a=>a.m==='tele');if(a)await go(x,z,()=>a.m!=='tele');I.press('flute');await st(3);continue;}
      if(B.vi===0&&!T.v){T.v=1;await shotAt('N3');}const d=(P.res?.tone??.5)-P.pitch;keys(Math.abs(d)<.012?'':d>0?'KeyW':'KeyS');await st(1);if(P.res?.done||v.done){I.release('flute');keys();await st(3);}}
    I.release('flute');keys();mark(`三段目(声) 受けた傷${hits}`);await phase('light');await go(0,-20.6,null,.4);keys();await act('大灯');for(let i=0;i<20*30&&!F2.clear;i++)await st();ok(F2.clear&&ev.includes('tou_clear'),'tou_clear');await shotAt('Z',PI);mark('大灯がともった');
    // 鎮めた後も、歩いて外まで出られる
    P.inv=1e9;await walk(1.5,-10);await walk(1.5,-5);await tide(0,.05);await walk(1.5,0);await tide(9,.1);await walk(5.6,0);await walk(5.6,5.6);await walk(0,5.6);await walk(0,16.4);for(let i=0;i<10&&!G.near;i++)await st();ok(/外/.test(G.near?.label||''),'出口');mark('歩いて出口まで戻れた');
    // どの水位で入っても行き来できるか
    for(const w of[0,4.5,9]){G.tide.t=1-w/4.5;G.tide.vel=0;await st(3);await walk(0,8.4);await walk(0,5.6);await walk(-4.5,5.7);await walk(-6.1,5);for(let i=0;i<14;i++)await st();await tide(9-w,.12);await walk(0,5.6);await walk(0,16);}mark('水位 0・4.5・9 のどれからでも、広縁で戻せる');
    return{ok:true,秒:Math.round(G.time),最大描画:maxCalls,描画の場所:maxAt,印:ev,傷:hits};
  }catch(e){keys();G.frame(1/60);await shot('NG');return{ok:false,失敗:e.message,済み:T.length,st:e.stack.split('\n').slice(1,4)};}
});
console.log(JSON.stringify(r));if(bad)console.log('エラー表示',bad);await b.close();sv.close();process.exit(r.ok&&!bad?0:1);
