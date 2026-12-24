#!/bin/bash
# 合奏から終章まで
cd "$(dirname "$0")/.."
node tools/shot.mjs "${1:--}" "
G.ui.speed=900;G.ui.auto=.12;const I=G.input,F=G.flags,log=[];const sl=()=>new Promise(r=>setTimeout(r,2));
for(let i=0;i<100&&!G.story.busy;i++){G.run(.1);await sl();}
G.story.busy=false;Object.assign(F,{ch:5,soyo:true,flute:true,gate:true,ro_clear:true,seki_open:true,tou_clear:true,metKuga:true,metTomori:true});G.player.hasFlute=true;G.story.enemies();const before=G.zone.entities.filter(e=>e.onHit).length;
G.waits.length=0;G.cutscene=false;G.story.event('seki_clear');let last='',shot=0;
for(let i=0;i<2500&&!(F.ch===7&&!G.story.busy);i++){if(F.goal!==last){last=F.goal;log.push(last);}
  if(!G.cutscene){const r=G.zone.resonators.find(q=>q.r===12);if(r){if(G.player.state!=='flute'){I.press('flute');G.run(.05);}G.player.pitch=r.tone;}}else I.release('flute');
  G.run(.15);await sl();if(${2:-0}&&log.length>=${2:-0}&&!G.cutscene)break;}
return {log,ch:F.ch,before,after:G.zone.entities.filter(e=>e.onHit).length,west:G.tide.west,east:G.tide.east,busy:G.story.busy}" 1280 720 "&story&new"
