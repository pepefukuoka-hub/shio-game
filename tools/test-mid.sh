#!/bin/bash
# 二章の頭から潮堰の決戦の前まで(ダンジョンの中身は飛ばし、終わった合図だけ送る)
cd "$(dirname "$0")/.."
node tools/shot.mjs "${1:--}" "
G.ui.speed=900;G.ui.auto=.1;const P=G.player,I=G.input,F=G.flags,S=G.story,log=[],bad=[];let last='',same=0;
const sl=()=>new Promise(r=>setTimeout(r,2));
for(let i=0;i<100&&!S.busy;i++){G.run(.1);await sl();}
G.waits.length=0;G.cutscene=false;S.busy=false;G.ui.fade(0,0);
Object.assign(F,{ch:2,soyo:true,flute:true,gate:true,yui_gate_done:true,lesson:true,sky:'hiru'});P.hasFlute=true;S.stage();S.goal('クガを訪ねる','クガの鍛冶場');
const tap=n=>{I.press(n);G.run(.05);I.release(n);G.run(.1);};
const beside=(n,d=1.6)=>{const a=G.actors[n];if(!a){bad.push('いない '+n);return;}for(let k=0;k<16;k++){const g=k*.393,x=a.pos.x+Math.sin(g)*d,z=a.pos.z+Math.cos(g)*d,f=G.zone.floor(x,z,a.pos.y+.5);if(Math.abs(f.y-a.pos.y)<.4){const q={x,y:f.y,z};G.zone.push(q,.3,1.5);if(Math.hypot(q.x-x,q.z-z)<.05){P.place(x,f.y,z,g+Math.PI);return;}}}bad.push('横に立てない '+n);P.place(a.pos.x,a.pos.y,a.pos.z+1.2,0);};
const to=n=>{const a=S.at(n);P.place(a.x,a.y,a.z,a.ry);};
const talk=async(n)=>{beside(n);P.inv=5;G.run(.3);const l=G.near&&(typeof G.near.label==='function'?G.near.label():G.near.label);if(l!=='話す')bad.push(n+' に話せない: '+l);tap('act');};
let did={},t=0;
for(let i=0;i<3000&&F.ch<6;i++){
  if(F.goal!==last){last=F.goal;log.push('['+F.ch+'] '+last);same=0;}else same++;
  if(same>420){bad.push('止まった: '+last);break;}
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
    else if(z==='seki')break;}
  G.run(.15);await sl();}
return {log,bad,did,ch:F.ch,zone:G.zone.name,hp:P.maxHp,tools:P.tools,flood:G.tide.floodTime}" 1280 720 "&story&new"
