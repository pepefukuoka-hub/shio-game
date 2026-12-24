#!/bin/bash
# ヒビを撮る: tools/hibi.sh 出力の頭 [yori|ugoki]  yori=寄り(向き・きげん・隠れる・転ぶ) ugoki=後ろをついて来る連続写真
cd "$(dirname "$0")/.."
out="${1:-/tmp/shio/hibi}"; shift; [ $# -gt 0 ] || set -- yori ugoki
for v in "$@"; do node tools/shot.mjs "$out-$v.png" "
const T=await import('/vendor/three.module.js'),{spawnHibi}=await import('/js/actors/hibi.js'),Z=G.zone,P=G.player,c=G.camera,R=G.renderer,V='$v';G.flags.soyo=true;const h=Z.entities.find(e=>e.name==='ヒビ')||spawnHibi(Z);
G.ui.show(false);const a=G.anchors['村の広場'];P.place(a.x,Z.floor(a.x,a.z,a.y+2).y,a.z+3,0);for(let i=0;i<80;i++)G.tick(1/60);
const W=innerWidth,H=innerHeight,nx=V==='yori'?4:5,ny=2,cw=W/nx,ch=H/ny,cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.style.cssText='position:fixed;inset:0;z-index:99';document.body.append(cv);const x=cv.getContext('2d');let n=0;
const snap=()=>{G.scene.updateMatrixWorld(true);R.shadowMap.needsUpdate=true;R.render(G.scene,c);const e=R.domElement,k=e.width/W,sw=Math.min(e.width,e.height*cw/ch),sh=sw*ch/cw;x.drawImage(e,(e.width-sw)/2,(e.height-sh)/2,sw,sh,(n%nx)*cw,(n/nx|0)*ch,cw,ch);n++;};
const near=(ry,d=.85,up=.38)=>{const p=h.pos;c.fov=26;c.position.set(p.x+Math.sin(ry)*d,p.y+up,p.z+Math.cos(ry)*d);c.lookAt(p.x,p.y+.1,p.z);c.updateProjectionMatrix();c.updateMatrixWorld();snap();},run=s=>{for(let i=0;i<s*60;i++)G.tick(1/60);};
if(V==='yori'){const st=(w,s)=>{G.tide.t=(w+.8)/3;for(let i=0;i<s*60;i++){h.update(1/60);}};
st(1,3);near(h.ry+.35);near(h.ry-1.2);near(h.ry+Math.PI-.4,.85,.5);st(-2.8,3);near(h.ry+.3);h.scare(3);for(let i=0;i<8;i++)h.update(1/60);near(h.ry+.3);for(let i=0;i<70;i++)h.update(1/60);near(h.ry+.3);h.state='fall';h.st=0;for(let i=0;i<50;i++)h.update(1/60);near(h.ry+.5);st(1,3);near(h.ry+.1,.6,.2);}
else{const log=[];G.input.keys.add('KeyW');for(let i=0;i<10;i++){if(i===6)G.input.keys.clear();run(.35);c.fov=42;c.position.set(P.pos.x-3.2,P.pos.y+1.7,P.pos.z-Math.cos(P.ry)*4.4);c.lookAt(P.pos.x-Math.sin(P.ry)*1,P.pos.y+.5,P.pos.z-Math.cos(P.ry)*1);c.updateProjectionMatrix();c.updateMatrixWorld();snap();log.push(+h.pos.distanceTo(P.pos).toFixed(2));}console.log(JSON.stringify(log));}
G.frame=()=>{};" 1600 800 "&hi"; done
