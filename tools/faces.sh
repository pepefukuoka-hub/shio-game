#!/bin/bash
# 表情の一覧を撮る: tools/faces.sh 出力.png [表情,…] [cast|mura] [影なら shade]
cd "$(dirname "$0")/.."
out="${1:-/tmp/shio/faces.png}"
node tools/shot.mjs "$out" "
const MO='${2:-calm,smile,angry,sad,shock,closed,pain}'.split(','),MU='${3:-cast}'==='mura',SH='${4:-}'==='shade',{Figure}=await import('/js/actors/figure.js'),{CAST,VILLAGERS}=await import('/js/actors/cast.js');
const T=await import('/vendor/three.module.js'),a=G.anchors['流れ着く浜'];G.player.obj.visible=false;G.scene.background=new T.Color(0xe6dcc4);G.scene.fog=null;
const D=MU?VILLAGERS:['ソヨ','トセ','ハマネ','クガ','トモリ','ガンジ'].map(n=>CAST[n]),F=D.map(d=>new Figure(d));
F.forEach((f,i)=>{f.group.position.set(a.x+i*3,80,a.z);f.group.rotation.y=.12;G.zone.group.add(f.group);for(let k=0;k<60;k++)f.update(1/60,{speed:0,look:0,lookY:0});});
G.ui.show(false);G.sunHold=1;G.zone.update=()=>{};G.tick=()=>{};const R=G.renderer,c=G.camera,W=innerWidth,H=innerHeight,cw=W/D.length,ch=H/MO.length;
const r=()=>{R.setRenderTarget(null);R.setScissorTest(true);MO.forEach((m,j)=>F.forEach((f,i)=>{f.redraw=true;f.express(m);const y=80+f.eyeRest,z=.52*f.o.headS*f.o.scale;c.fov=30;c.aspect=cw/ch;c.position.set(a.x+i*3,y+.02,a.z+z*2.1);c.lookAt(a.x+i*3,y+.02*f.o.headS,a.z);c.updateProjectionMatrix();c.updateMatrixWorld();
G.env.sun.position.set(a.x+i*3+(SH?-6:6),85,a.z+(SH?-12:12));G.env.sun.target.position.set(a.x+i*3,80,a.z);G.scene.updateMatrixWorld(true);R.shadowMap.needsUpdate=true;R.setViewport(i*cw,H-(j+1)*ch,cw,ch);R.setScissor(i*cw,H-(j+1)*ch,cw,ch);R.render(G.scene,c);}));};
G.cam.update=()=>{};G.frame=r;r();requestAnimationFrame(r);" ${W:-1500} ${H:-1500} "&hi"
