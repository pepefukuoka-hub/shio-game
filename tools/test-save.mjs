// 目的が変わるたびに画面を閉じて「つづきから」で開き直し、二章〜五章を最後まで進められるか
import {createRequire} from 'module';import os from 'os';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire(os.homedir()+'/.cache/shio-tools/')('playwright-core'),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mt={'.js':'text/javascript','.html':'text/html','.css':'text/css'};const sv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0,'127.0.0.1');
const b=await chromium.launch({channel:'chrome',args:['--use-angle=gl','--mute-audio']}),p=await b.newPage({viewport:{width:960,height:540}});let errs=[];
p.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text()))errs.push(m.text().slice(0,400));});p.on('pageerror',e=>errs.push(e.stack.slice(0,400)));
const url=n=>`http://127.0.0.1:${sv.address().port}/index.html?test&fix&story${n?'&new':''}`;
const open=async n=>{await p.goto(url(n));await p.waitForFunction(()=>window.G?.ready,null,{timeout:60000});};
const HELP=`const P=G.player,I=G.input,F=G.flags,S=G.story,bad=[];G.ui.speed=900;G.ui.auto=.1;const sl=()=>new Promise(r=>setTimeout(r,2));
const tap=n=>{I.press(n);G.run(.05);I.release(n);G.run(.1);};
const beside=(n,d=1.6)=>{const a=G.actors[n];if(!a){bad.push('いない '+n);return;}for(let k=0;k<16;k++){const g=k*.393,x=a.pos.x+Math.sin(g)*d,z=a.pos.z+Math.cos(g)*d,f=G.zone.floor(x,z,a.pos.y+.5);if(Math.abs(f.y-a.pos.y)<.4){const q={x,y:f.y,z};G.zone.push(q,.3,1.5);if(Math.hypot(q.x-x,q.z-z)<.05){P.place(x,f.y,z,g+Math.PI);return;}}}bad.push('横に立てない '+n);P.place(a.pos.x,a.pos.y,a.pos.z+1.2,0);};
const to=n=>{const a=S.at(n);P.place(a.x,a.y,a.z,a.ry);};
const talk=async(n)=>{beside(n);P.inv=5;G.run(.3);const l=G.near&&(typeof G.near.label==='function'?G.near.label():G.near.label);if(l!=='話す')bad.push(n+' に話せない: '+l);tap('act');};
`;
await open(true);
await p.evaluate(`(async()=>{${HELP}for(let i=0;i<100&&!S.busy;i++){G.run(.1);await sl();}G.waits.length=0;G.cutscene=false;S.busy=false;G.ui.fade(0,0);
Object.assign(F,{ch:2,soyo:true,flute:true,gate:true,yui_gate_done:true,lesson:true,sky:'hiru'});P.hasFlute=true;S.stage();S.goal('クガを訪ねる','クガの鍛冶場');const a=S.at('村の広場');P.place(a.x,a.y,a.z,0);G.run(.5);})()`);
const cont=()=>p.evaluate(`(async()=>{for(let i=0;i<300;i++){G.run(.1);await new Promise(r=>setTimeout(r,5));const e=[...document.querySelectorAll('button')].find(e=>e.textContent.trim().startsWith('つづきから')&&!e.disabled);if(e){e.click();for(let k=0;k<600&&!G.flags.ch;k++){G.run(.1);await new Promise(r=>setTimeout(r,3));}for(let k=0;k<20;k++){G.run(.1);await new Promise(r=>setTimeout(r,3));}return true;}}return false;})()`);
let did={},fail=0;
for(let n=0;n<16;n++){
  const before=await p.evaluate(()=>({goal:G.flags.goal,ch:G.flags.ch,zone:G.zone.name,tools:[...G.player.tools],max:G.player.maxHp,boat:!!G.boatPos}));
  await open(false);                                   // ここで画面を閉じて開き直す
  const clicked=await cont();
  const after=await p.evaluate(()=>({goal:G.flags.goal,ch:G.flags.ch,zone:G.zone.name,tools:[...G.player.tools],max:G.player.maxHp,boat:!!G.boatPos,y:+G.player.pos.y.toFixed(2),swim:G.player.state}));
  const same=['goal','ch','zone','max','boat'].every(k=>before[k]===after[k]||(k==='zone'&&before.zone==='seki'))&&before.tools.join()===after.tools.join();
  if(!clicked||!same)fail++;console.log(clicked&&same?'ok':'NG',`[${after.ch}] ${after.goal} / ${after.zone} y=${after.y} ${after.swim}`,clicked&&same?'':JSON.stringify({clicked,before,after}));
  if(before.zone==='seki')break;
  const r=await p.evaluate(`(async()=>{${HELP}const did=${JSON.stringify(did)},g0=F.goal,z0=G.zone.name;let same=0,quiet=0;
for(let i=0;i<1500;i++){
  if((F.goal!==g0||G.zone.name!==z0)&&!G.cutscene&&!S.busy){if(++quiet>6)return {did,bad};G.run(.15);await sl();continue;}same++;
  P.hp=P.maxHp;
  if(!G.cutscene&&!G.over){const g=F.goal||'',z=G.zone.name;
    if(g==='クガを訪ねる')await talk('クガ');
    else if(g.startsWith('石に')){const r=G.zone.resonators.find(q=>q.tone===.68);if(r){if(P.state!=='flute'){beside('クガ',1.4);I.press('flute');G.run(.05);}P.pitch=.68;}}
    else if(g==='三夜の炉へ入る'&&!did.ro){I.release('flute');did.ro=1;S.event('enter_ro');}
    else if(z==='ro'&&!did.roc){did.roc=1;S.event('ro_tool');S.event('ro_clear');}
    else if(g.startsWith('舟で')&&!did.sg){did.boat=!!G.boatPos;did.depth=G.boatPos?G.zone.water(G.boatPos.x,G.boatPos.z)-G.world.at(G.boatPos.x,G.boatPos.z):0;did.sg=1;S.event('seki_gate');}
    else if(g.startsWith('閘門を')&&!F.metTomori)await talk('トモリ');
    else if(g.startsWith('灯明の塔')&&!did.tou){did.tou=1;S.event('enter_tou');}
    else if(z==='tou'&&!did.touc){did.touc=1;S.event('tou_tool');S.event('tou_clear');}
    else if(g==='沈め島へ')to('沈め島の村');
    else if(g.startsWith('記録の蔵'))to('記録の蔵');
    else if(g.startsWith('潮堰の上')&&z==='umi'&&same>10)await talk('ガンジ');
    }

  G.run(.15);await sl();}
return {did,bad,stuck:F.goal};})()`);
  did=r.did;if(r.bad.length||r.stuck){fail++;console.log('NG 進まない',JSON.stringify(r));if(r.stuck)break;}
}
// 場所の途中で閉じた場合
for(const [name,flags,ev,tool,want] of [['炉に入った直後',{ch:2,metKuga:true,ro_open:true},'enter_ro',null,'ro'],['炉で道具を得た後',{},null,'ro_tool','ro'],['塔に入った直後',{ch:3,boat:true,seki_open:true,metTomori:true,ro_clear:true},'enter_tou',null,'tou'],['塔で道具を得た後',{},null,'tou_tool','tou'],['終章',{ch:7,tou_clear:true,sky:'asa'},'@umi',null,'umi']]){
  const x=await p.evaluate(`(async()=>{${HELP}Object.assign(F,${JSON.stringify(flags)});const idle=async()=>{for(let i=0,q=0;i<900&&q<8;i++){G.run(.15);await sl();q=!G.cutscene&&!S.busy?q+1:0;}};
  ${ev==='@umi'?"await settle0(G.go('umi',S.at('村の広場')));S.stage();":ev?`S.event('${ev}');`:''}${tool?`S.event('${tool}');`:''}await idle();return {zone:G.zone.name,tools:[...P.tools]};})()`.replace("await settle0(G.go('umi',S.at('村の広場')));","{let d=0;G.go('umi',S.at('村の広場')).then(()=>d=1);while(!d){G.run(.1);await sl();}}"));
  await open(false);const c=await cont(),y=await p.evaluate(()=>({zone:G.zone.name,tools:[...G.player.tools],hp:G.player.hp,st:G.player.state,over:!!G.over}));
  const ok=c&&x.zone===want&&y.zone===want&&x.tools.join()===y.tools.join()&&!y.over&&y.hp>0;if(!ok)fail++;console.log(ok?'ok':'NG',name,JSON.stringify(ok?y:{c,x,y}));
}
console.log('例外',errs.length,errs.slice(0,3).join('\n'),'/ 失敗',fail);await b.close();sv.close();
