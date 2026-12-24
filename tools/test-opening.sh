#!/bin/bash
# 冒頭(目覚め〜樋門)を自動で進める
cd "$(dirname "$0")/.."
node tools/shot.mjs "${1:--}" "
G.ui.speed=400;G.ui.auto=.25;
for(let i=0;i<400&&G.flags.goal!=='鉤棒で樋門を引き上げる';i++){
  if(G.flags.goal&&!G.cutscene){const h=G.actors['ハマネ'].pos;G.player.place(h.x-2,h.y,h.z,0);}
  G.run(.2);await new Promise(r=>setTimeout(r,2));}
return {goal:G.flags.goal,ch:G.flags.ch,actors:Object.keys(G.actors).length,anchors:Object.keys(G.anchors).length}" 1280 720 "&story&new"
