#!/bin/bash
# 潮堰の決戦を自動で最後まで
cd "$(dirname "$0")/.."
node tools/shot.mjs "${1:--}" "
const log=[];let clear=0;G.story.event=n=>{log.push(n);clear=1;};G.ui.speed=900;G.ui.auto=.1;
await settle(G.go('seki'));const z=G.zone,I=G.input;const tap=n=>{I.press(n);G.run(.02);I.release(n);};
const sleep=()=>new Promise(r=>setTimeout(r));let seen={},hurt=0,hp=G.player.hp,stop=${2:-0};
for(let i=0;i<9000&&!clear;i++){
  const P=G.player,B=z.boss;seen[z.ph+':'+B.st]=1;if(P.hp<hp)hurt++;hp=P.hp;if(P.hp<3)P.hp=4;
  if(stop&&z.ph===stop&&B.t>.5&&!G.cutscene)break;
  if(!G.cutscene){
    if(z.ph===1){const d=P.pos.distanceTo(B.pos);if((B.st==='rest'||B.st==='stun')&&P.state==='move'){if(d>1.9){P.pos.lerp(B.pos,.1);}P.ry=Math.atan2(B.pos.x-P.pos.x,B.pos.z-P.pos.z);tap('attack');}
      else if(B.st==='sweep'&&B.t<.07&&P.state==='move'){P.ry=Math.atan2(B.pos.x-P.pos.x,B.pos.z-P.pos.z);I.press('guard');G.run(.12);I.release('guard');}
      else if(B.st==='windV'&&B.t>.95&&P.state==='move')tap('roll');}
    if(z.ph===2&&P.state==='move'){const g=z.gates.find(q=>!q.open);if(g){P.pos.set(g.x,0,-5.2);P.ry=Math.PI;tap('tool');}}
    if(z.ph===3&&P.state==='move'){P.pos.set(0,0,B.pos.z+2.6);P.ry=Math.PI;tap('tool');}
  }
  G.run(.05);if(i%4===0)await sleep();}
return {log,ph:z.ph,seen:Object.keys(seen),hurt,gates:z.gates.map(g=>g.open),calls:G.renderer.info.render.calls}" 1280 720
