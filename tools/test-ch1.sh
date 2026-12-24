#!/bin/bash
# 一章を通しで自動操作(移動だけは位置を飛ばす)
cd "$(dirname "$0")/.."
node tools/shot.mjs "${1:--}" "
G.ui.speed=900;G.ui.auto=.12;const P=G.player,I=G.input,F=G.flags,log=[];let last='';
const go=(x,z,dy=1.5)=>{const y=G.zone.floor(x,z,G.world.at(x,z)+dy).y;P.place(x,y,z,0);};
for(let i=0;i<1500&&!(F.ch===2&&F.goalAt==='北の口'&&!G.cutscene);i++){
  if(F.goal!==last){last=F.goal;log.push(last);}
  if(!G.cutscene&&!G.over){const g=F.goal||'';
    if(g.startsWith('樋門にいる')){const h=G.actors['ハマネ'].pos;go(h.x-2,h.z);}
    else if(g.startsWith('鉤棒')&&!F.yui_gate_done){P.place(-119.6,-.95,150,Math.PI/2);G.run(.2);I.press('act');G.run(.05);I.release('act');G.run(2);}
    else if(g.startsWith('笛を高く')){if(P.state!=='flute'){const h=G.actors['ハマネ'].pos;go(h.x-2,h.z);G.run(.2);I.press('flute');I.keys.add('ArrowUp');}}
    else if(g.startsWith('浜へ')){I.release('flute');I.keys.clear();const s=G.actors['ソヨ'].pos;go(s.x-2,s.z);}}
  G.run(.2);await new Promise(r=>setTimeout(r,2));}
for(let i=0;i<30;i++){G.run(.2);await new Promise(r=>setTimeout(r,2));}return {log,ch:F.ch,west:G.tide.west,foes:G.zone.entities.filter(e=>e.onHit).length,calls:G.renderer.info.render.calls,tri:G.renderer.info.render.triangles}" 1280 720 "&story&new"
