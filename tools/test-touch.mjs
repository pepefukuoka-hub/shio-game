// 指だけで全部の操作ができるか。本物と同じ複数指のタッチを送る。 node tools/test-touch.mjs [画像の出力先]
import {createRequire} from 'module';import os from 'os';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire(os.homedir()+'/.cache/shio-tools/')('playwright-core'),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=process.argv[2];if(out)fs.mkdirSync(out,{recursive:true});
const mt={'.js':'text/javascript','.html':'text/html','.css':'text/css'};const sv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0].replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0,'127.0.0.1');
const b=await chromium.launch({channel:'chrome',args:['--use-angle=gl','--mute-audio']});let bad=0;
for(const [n,w,h] of [['縦',390,844],['小さい縦',360,640],['横',844,390],['小さい横',667,375]]){
  const c=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true}),p=await c.newPage(),cdp=await c.newCDPSession(p);p.on('pageerror',e=>{bad++;console.log(n,'例外',e.message);});
  await p.goto(`http://127.0.0.1:${sv.address().port}/?test&fix&story&new`);await p.waitForFunction(()=>window.G?.ready,null,{timeout:60000});
  const ok=(v,m,x='')=>{if(!v)bad++;console.log(v?'ok':'NG',n,m,x);return v;};
  const ev=(f,a)=>p.evaluate(f,a),run=s=>ev(async s=>{for(let i=0;i<s*60;i++){G.tick(1/60);if(i%6===0)G.frame(1/60);if(i%30===0)await new Promise(r=>setTimeout(r));}G.frame(1/60);},s);
  // 指。id ごとに位置を持つ
  const F=new Map(),pts=()=>[...F].map(([id,[x,y]])=>({x,y,id}));
  const dn=async(id,x,y)=>{F.set(id,[x,y]);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pts()});},mv=async(id,x,y)=>{F.set(id,[x,y]);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:pts()});/* 移動は次の描画でまとめて届く */await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r)))));},up=async id=>{const q=F.get(id);if(!q)return;F.delete(id);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:F.size?[{x:q[0],y:q[1],id}]:[]});}/* 送るのは離す指 */;
  const at=async s=>ev(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return r.width?[r.x+r.width/2,r.y+r.height/2]:null;},s),btn=async(id,name)=>{const q=await at('.b-'+name);if(!q)return ok(false,'ボタンが無い',name);await dn(id,...q);return q;};
  const st=()=>ev(()=>({s:G.player.state,x:G.player.pos.x,z:G.player.pos.z,yaw:G.cam.yaw,pitch:G.player.pitch,foc:!!G.player.focus,dev:G.input.device})),wait=async(want,s=.5)=>{for(let i=0;i<s*20;i++){await run(.05);if(want.includes((await st()).s))return true;}return false;};
  const tap=async(name,s=.05)=>{await btn(9,name);await run(s);await up(9);};
  const snap=async k=>{if(out){await p.waitForTimeout(350);await p.screenshot({path:`${out}/${n}-${k}.png`});}};
  // 冒頭の語りを飛ばし、広い所に立つ
  await ev(async()=>{const sl=()=>new Promise(r=>setTimeout(r,3)),S=G.story,P=G.player;G.input.use('touch');G.ui.speed=900;G.ui.auto=.1;for(let i=0;i<3000&&(G.cutscene||S.busy||!G.flags.goal);i++){G.run(.2);await sl();}G.ui.auto=0;G.flags.flute=true;P.hasFlute=true;P.tools=['fuigo','toko'];const a=S.at('流れ着く浜');P.place(a.x,a.y,a.z,0);G.cam.yaw=0;P.inv=1e9;});await run(1);
  // 置き方: はみ出し・重なり・小ささ
  const lay=await ev(()=>{const L=[...document.querySelectorAll('.tb')].map(e=>[e.dataset.n||'stop',e.getBoundingClientRect(),getComputedStyle(e)]).filter(([,r,s])=>r.width&&s.visibility!=='hidden'),o=[];for(const[a,r]of L){if(r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight)o.push(a+'がはみ出す');if(r.width<44)o.push(a+'が小さい'+r.width.toFixed(0));for(const[b,q]of L)if(a<b){const d=Math.hypot(r.x+r.width/2-q.x-q.width/2,r.y+r.height/2-q.y-q.height/2);if(d<(r.width+q.width)/2*.9)o.push(a+'と'+b+'が重なる');}const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(!t?.closest('.b-'+a))o.push(a+'の上に別の物 '+(t?.className?.baseVal??t?.className));}return[L.length,o];});ok(lay[0]>=10&&!lay[1].length,'ボタンの置き方',lay.join(' / '));await snap('歩く');
  const sx=w*.2,sy=h*.78;let a=await st();ok(a.dev==='touch','指の操作になる');
  await dn(1,sx,sy);await mv(1,sx,sy-50);await run(.8);let q=await st();ok(Math.hypot(q.x-a.x,q.z-a.z)>1.5,'左で歩く',Math.hypot(q.x-a.x,q.z-a.z).toFixed(1)+'m');
  await btn(2,'roll');ok(await wait(['roll'],.2),'歩きながら転がる');await up(2);await run(.7);
  await btn(2,'jump');await run(.1);ok(await ev(()=>!G.player.grounded),'歩きながら跳ぶ');await up(2);await run(1);await btn(2,'attack');ok(await wait(['attack1'],.2),'歩きながら叩く');await up(2);await up(1);await run(.8);
  a=await st();await run(.3);q=await st();ok(Math.hypot(q.x-a.x,q.z-a.z)<.1,'指を離すと止まる');
  await btn(2,'attack');await run(1.2);await up(2);ok(await wait(['sweep'],.2),'長押しで薙ぎ払い',(await st()).s);await run(1);
  await btn(2,'guard');ok(await wait(['guard'],.3),'受ける');await up(2);await run(.4);
  await ev(()=>{G.player.tool=null;});await run(.2);await btn(2,'tool');ok(await wait(['hook'],.2),'鉤で引っかける');await up(2);await run(.8);
  const t0=await ev(()=>G.player.tool);await tap('swap');await run(.3);ok(await ev(()=>G.player.tool)!==t0,'道具を替える');
  a=await st();const lx=w*.62,ly=h*.3;await dn(3,lx,ly);await mv(3,lx+60,ly);await run(.2);await up(3);q=await st();ok(Math.abs(q.yaw-a.yaw)>.15,'右をなぞって見回す',(q.yaw-a.yaw).toFixed(2));
  // 笛: 押したままなぞる / ちょんと触れて帯で合わせ、やめる
  let f=await btn(2,'flute');await run(.5);await mv(2,f[0],f[1]-90);await run(1);q=await st();ok(q.s==='flute'&&q.pitch>.7,'笛を押したまま上へなぞると高い音',q.pitch.toFixed(2));await up(2);await run(.6);ok((await st()).s!=='flute','離すと笛をやめる',(await st()).s);
  await btn(2,'flute');await up(2);await run(.6);ok((await st()).s==='flute','ちょんと触れると吹き続ける');await snap('笛');const g=await ev(()=>{const r=G.ui.fl.querySelector('svg').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height*.85];});await dn(2,...g);await run(1);q=await st();ok(q.pitch<.35,'帯の下をなぞると低い音',q.pitch.toFixed(2));await up(2);await run(.2);await tap('stop');await run(.6);ok((await st()).s!=='flute','「やめる」で終わる');
  // 見すえ
  await ev(async()=>{G.story.enemies?.();const {spawnEnemy}=await import('/js/actors/enemies.js'),P=G.player,x=P.pos.x+3,f=G.zone.floor(x,P.pos.z,P.pos.y+2);G.cam.yaw=P.ry=Math.PI/2;spawnEnemy(G.zone,'nuigara',x,f.y,P.pos.z,{drop:false});});await run(.4);await tap('focus');await run(.3);ok((await st()).foc,'見すえる');{const o=await ev(async()=>{const R=s=>document.querySelector(s).getBoundingClientRect(),hit=(a,b)=>a.x<b.right&&b.x<a.right&&a.y<b.bottom&&b.y<a.bottom,o=[];G.ui.toast('怒って突っこんでくる。炉壁を背にして、さそえ',9);await new Promise(r=>setTimeout(r,60));const t=[...document.querySelectorAll('.tide b')].map(e=>e.getBoundingClientRect()),l=[...document.querySelectorAll('.tide s')].map(e=>e.getBoundingClientRect());for(const s of['.hint','.toast'])if([...t,...l].some(q=>hit(R(s),q)))o.push(s+'が潮位計に重なる');for(const n of['map','pause'])if(hit(R('.toast'),R('.b-'+n)))o.push('.toastが'+n+'に重なる');if(hit(R('.toast'),R('.hint')))o.push('.toastと.hintが重なる');return o;});ok(!o.length,'文字の重なり',o.join(' '));}await snap('戦う');await tap('focus');await run(.3);
  // 会話・海図・休む
  await ev(()=>{const h=G.actors['ハマネ'].pos,P=G.player;P.place(h.x-1.8,h.y,h.z,Math.PI/2);G.cam.yaw=Math.PI/2;G.ui.speed=900;});await run(.6);if(!await ev(()=>G.cutscene||G.story.busy))await tap('act');/* 目的の相手は近づくだけで話しだす */await run(1.2);ok(await ev(()=>G.cutscene||G.story.busy),'話しかける');await snap('会話');
  let m=0;for(;m<60&&await ev(()=>G.cutscene||G.story.busy);m++){const s=await at('.sel button, .choice button, .opts button');if(s){await dn(2,...s);}else await dn(2,w/2,h*.8);await run(.1);await up(2);await run(.4);}ok(m<60,'触れるだけで会話が終わる',m+'回');await run(.5);
  for(const[k,t]of[['map','海図'],['pause','休む']]){await tap(k,.1);await run(.4);await p.waitForTimeout(350);const open=await ev(()=>G.input.menu);ok(open,t+'を開く');await snap(t);
    const back=await ev(()=>{const e=[...document.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width&&!e.closest('.touch')).find(e=>/再開|とじる/.test(e.textContent));if(!e)return null;const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,r.height];});if(ok(back,t+'に戻るボタンがある')){ok(back[2]>=40,'戻るボタンの高さ',back[2].toFixed(0));await dn(2,back[0],back[1]);await up(2);await run(.5);await p.waitForTimeout(300);ok(!await ev(()=>G.input.menu),t+'を閉じる');}}
  // 舟: 指だけで乗る・こぐ・曲がる・強くこぐ・海図・降りる
  await ev(async()=>{const S=G.story,P=G.player,F=G.flags;Object.assign(F,{ch:3,soyo:true,gate:true,yui_gate_done:true,lesson:true,metKuga:true,ro_open:true,ro_clear:true,boat:true,sky:'hiru'});G.cutscene=false;S.busy=false;S.stage();G.tide.t=0;G.run(.1);S.moorNear('鉄穴の船着き');const b=G.boatPos;let best=null;for(let r=1.5;r<4;r+=.5)for(let q=0;q<24;q++){const x=b.x+Math.sin(q*.262)*r,z=b.z+Math.cos(q*.262)*r,f=G.zone.floor(x,z,b.y+3).y;if(f>G.zone.water(x,z)-.1&&(!best||r<best[3]))best=[x,f,z,r];}P.place(best[0],best[1],best[2],Math.atan2(b.x-best[0],b.z-best[2]));P.inv=1e9;});await run(.8);
  m=0;for(;m<60&&await ev(()=>G.cutscene||G.story.busy);m++){await dn(2,w/2,h*.8);await run(.1);await up(2);await run(.4);}
  await tap('act');await run(.6);if(ok((await st()).s==='boat','舟に乗る',await ev(()=>G.near?.label||''))){await snap('舟');
    const bl=await ev(()=>[...document.querySelectorAll('.tb')].filter(e=>e.getBoundingClientRect().width).map(e=>e.dataset.n).sort().join());ok(bl==='act,map,pause,roll','舟のボタン',bl);
    // 広い水面へ向ける
    await ev(()=>{const P=G.player,Z=G.zone;let bd=-1,ba=0;for(let q=0;q<32;q++){const a=q*.196;let d=0;while(d<60&&Z.water(P.pos.x+Math.sin(a)*d,P.pos.z+Math.cos(a)*d)-Z.terrain(P.pos.x+Math.sin(a)*d,P.pos.z+Math.cos(a)*d)>.75)d+=1;if(d>bd){bd=d;ba=a;}}G.cam.yaw=P.ry=ba;});
    a=await st();await dn(1,sx,sy);await mv(1,sx,sy-50);await run(2);q=await st();const v1=await ev(()=>G.player.speed);ok(Math.hypot(q.x-a.x,q.z-a.z)>3,'左でこぐ',Math.hypot(q.x-a.x,q.z-a.z).toFixed(1)+'m');
    await btn(2,'roll');await run(.8);const v2=await ev(()=>G.player.speed);ok(v2>v1*1.1,'強くこぐと速い',v1.toFixed(1)+'→'+v2.toFixed(1));await up(2);
    const r0=await ev(()=>G.player.ry);await mv(1,sx+45,sy-22);await run(1.2);const r1=await ev(()=>G.player.ry);ok(Math.abs(r1-r0)>.3,'なぞる向きへ曲がる',(r1-r0).toFixed(2));
    a=await st();await dn(3,lx,ly);await mv(3,lx-60,ly);await run(.1);await up(3);q=await st();ok(Math.abs(q.yaw-a.yaw)>.1,'こぎながら見回す',(q.yaw-a.yaw).toFixed(2));await up(1);await run(.3);
    await tap('map',.1);await run(.4);await p.waitForTimeout(350);ok(await ev(()=>G.input.menu),'舟の上で海図');await snap('舟の海図');const x=await at('.map .head button, .head button');if(ok(x,'海図のとじる')){await dn(2,...x);await up(2);await run(.5);await p.waitForTimeout(300);}
    await tap('act');await run(.5);ok((await st()).s==='boat','沖では降りない',await ev(()=>document.querySelector('.toast').textContent));
    await ev(()=>{const b=G.anchors['鉄穴の船着き'];G.story.moorNear?.('鉄穴の船着き');const q=G.boatPos,P=G.player;P.pos.set(q.x,G.zone.water(q.x,q.z),q.z);P.vel.set(0,0,0);P.bv=0;});await run(.4);await tap('act');await run(.6);ok((await st()).s!=='boat','岸で降りる',(await st()).s);await tap('act');await run(.6);ok((await st()).s==='boat','もう一度乗れる');}
  await c.close();}
console.log(bad?`失敗 ${bad}`:'すべて合格');await b.close();sv.close();process.exit(bad?1:0);
