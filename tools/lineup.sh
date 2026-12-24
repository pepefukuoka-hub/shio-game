#!/bin/bash
# 主要人物を並べて撮る: tools/lineup.sh 出力の頭 [撮る種類…]
# 種類: zenshin 全身 / kao 顔 / yoko 斜め後ろ / ushiro 真後ろ / kage 黒い影 / chiisai 高さ約60px / chiisaikage 高さ約60pxの黒い影 / hashiri 走り(揺れ物の確認・横向き)
cd "$(dirname "$0")/.."
out="${1:-/tmp/shio/cast}"; shift
[ $# -gt 0 ] || set -- zenshin kao yoko ushiro kage chiisai chiisaikage hashiri
for v in "$@"; do
w=1500; h=760; case $v in chiisai*) w=760; h=160;; esac
node tools/shot.mjs "$out-$v.png" "
const V='$v',{Figure}=await import('/js/actors/figure.js'),{CAST}=await import('/js/actors/cast.js'),pl=await import('/js/actors/player.js');
const T=await import('/vendor/three.module.js');const P=G.player,a=G.anchors['流れ着く浜'];P.obj.visible=false;
const N=['ハマネ','ソヨ','トセ','クガ','トモリ','ガンジ'],F=N.map(n=>new Figure(n==='トセ'?(CAST['トセ']||P.fig.o):CAST[n]));
const y=6;const fl=new T.Mesh(new T.BoxGeometry(30,.2,12),new T.MeshBasicMaterial({color:0xcfc4ac}));fl.position.set(a.x,y+59.9,a.z);const bg=new T.Mesh(new T.BoxGeometry(40,20,.2),new T.MeshBasicMaterial({color:0xe6dcc4}));bg.position.set(a.x,y+66,a.z-4);G.scene.add(fl,bg);
const w=V==='kao'?1.15:1.35;F.forEach((f,i)=>{f.group.position.set(a.x+(i-2.5)*w,y+60,a.z);f.group.rotation.y=V==='yoko'?1.9:V==='ushiro'?Math.PI+.15:V==='hashiri'?1.3:.15;G.zone.group.add(f.group);});
const pole=pl.makePole?.();if(pole)F[2].b.handR.add(pole);
for(let i=0;i<90;i++)F.forEach((f,j)=>{f.update(1/60,{speed:V==='hashiri'?5:0,state:V==='hashiri'?null:f.o.idle||null,k:1,look:0,lookY:0});if(j===2&&pole)pl.holdPole(f,pole,1/60);});
if(V.includes('kage')){const k=new T.MeshBasicMaterial({color:0});for(const f of F){f.group.traverse(o=>{if(o.isMesh&&o!==f.outline)o.material=k;});f.face.visible=false;f.outline.material.color.set(0);}}
G.ui.show(false);G.sunHold=1;const c=G.camera;G.zone.update=()=>{};G.env.sun.position.set(a.x+8,y+80,a.z+14);G.env.sun.target.position.set(a.x,y+60,a.z);
const r=()=>{c.fov=V==='kao'?16:V.startsWith('chiisai')?19:24;c.position.set(a.x,y+61.1+(V==='kao'?.25:0),a.z+(V==='kao'?14:13));c.lookAt(a.x,y+(V==='kao'?61.25:60.95),a.z);c.updateProjectionMatrix();c.updateMatrixWorld();G.scene.updateMatrixWorld(true);G.scene.fog=null;G.renderer.setRenderTarget(null);G.renderer.shadowMap.needsUpdate=true;G.renderer.render(G.scene,c);};
G.cam.update=()=>{};G.frame=r;r();requestAnimationFrame(r);" $w $h "&hi"
done
