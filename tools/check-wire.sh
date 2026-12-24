#!/bin/bash
cd "$(dirname "$0")/.."
bash tools/test-ch1.sh /tmp/shio/ch1.png 2>&1 | tail -3
bash tools/test-end.sh - 2>&1 | tail -3
node tools/shot.mjs /tmp/shio/t.png "for(let i=0;i<40;i++){G.run(.1);await new Promise(r=>setTimeout(r,3));}" 1280 720 "&story" 2>&1 | tail -3
node tools/shot.mjs /tmp/shio/m.png "G.run(1);return {c:G.renderer.info.render.calls,t:G.renderer.info.render.triangles}" 390 844 2>&1 | tail -3
node tools/shot.mjs /tmp/shio/z.png "G.tide.t=-.95;const a=G.anchors['沈め島の村'];G.ui.hud.style.display='none';G.cam.shot([a.x-26,9,a.z+26],[a.x,1.5,a.z-4],0,52);G.run(1);return {e:G.tide.east,c:G.renderer.info.render.calls,t:G.renderer.info.render.triangles}" 2>&1 | tail -3
