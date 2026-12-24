import {spawnHibi} from './actors/hibi.js';
import * as THREE from 'three';
import {Input} from './core/input.js';import {Cam} from './core/camera.js';import {FX} from './core/fx.js';import {Env} from './world/env.js';import {Tide} from './world/sea.js';import {Overworld} from './world/overworld.js';import {Player} from './actors/player.js';import {Audio} from './audio/audio.js';import {UI} from './ui/ui.js';import {toonMat,outlineMat} from './core/toon.js';import {ZONES} from './dungeons/index.js';import {startStory} from './story/index.js';
const Q=new URLSearchParams(location.search),cv=document.getElementById('c');
const G=window.G={q:Q,flags:{},toolUse:{},actors:{},anchors:{},time:0,cutscene:false,paused:false,zones:{},waits:[]};
G.isTouch=matchMedia('(pointer:coarse)').matches;G.low=G.isTouch||Q.has('low');
/* 内蔵GPUなど非力な機械は、最初から軽い設定にする(?hi で解除) */
G.weak=(()=>{if(Q.has('hi'))return false;try{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info'),n=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'';g.getExtension('WEBGL_lose_context')?.loseContext();return/Intel|SwiftShader|Mali-[GT][1-7]|Adreno.*[ (][3-6]\d\d/i.test(n);}catch{return false;}})();
G.renderer=new THREE.WebGLRenderer({canvas:cv,antialias:!G.low&&!G.weak,powerPreference:'high-performance'});G.renderer.shadowMap.enabled=true;G.renderer.shadowMap.type=G.weak||G.low?THREE.BasicShadowMap:THREE.PCFShadowMap;if(G.weak||G.low)document.getElementById('paper').style.display='none';G.renderer.toneMapping=THREE.NoToneMapping;G.renderer.shadowMap.autoUpdate=false;let shN=0;
G.scene=new THREE.Scene();G.camera=new THREE.PerspectiveCamera(56,1,.1,1400);G.matInst=toonMat();G.olInst=outlineMat(.03);
G.input=new Input(cv);G.audio=new Audio(G);G.tide=new Tide();G.ui=new UI(G);G.cam=new Cam(G);
G.maxPR=G.weak?1:G.low?1.5:Math.min(2,devicePixelRatio);G.pr=Math.min(G.maxPR,devicePixelRatio);
const size=()=>{G.renderer.setPixelRatio(G.pr);G.renderer.setSize(innerWidth,innerHeight,false);G.camera.aspect=innerWidth/innerHeight;G.camera.updateProjectionMatrix();};addEventListener('resize',size);size();
// ---- 時間を使う小道具(await できる)
G.until=f=>new Promise(r=>G.waits.push({f,r}));G.wait=s=>{let t=0;return G.until(dt=>(t+=dt)>=s);};
G.hitstop=s=>{G.stop=Math.max(G.stop||0,s);};G.buzz=ms=>{try{G.isTouch&&navigator.vibrate?.(ms);}catch{}};
G.fade=async(s,mid)=>{G.ui.fade(1,s);await G.wait(s+.05);await mid?.();await G.wait(.12);G.ui.fade(0,s);await G.wait(s);};
/** 会話や演出の間は操作を止める。await G.scene_(async()=>{...}) */
G.scene_=async fn=>{const was=G.cutscene;G.cutscene=true;G.ui.bars(true);G.player.focus=null;try{return await fn();}finally{if(!was){G.cutscene=false;G.ui.bars(false);G.cam.shot(null);G.player.anim=null;G.player.lookAt=null;G.input.eat('act','attack','jump','roll');}}};
G.interact=()=>{const q=G.near;if(q){G.audio.sfx('click');q.act();}};
G.moorBoat=a=>{if(!G.boatObj){G.boatObj=G.player.boat.clone(true);G.boatObj.visible=true;}const z=G.zones.umi;z.group.add(G.boatObj);G.boatPos=a;if(!G.boatInt){G.boatInt={pos:new THREE.Vector3(),r:4.2,label:'舟に乗る',act(){G.boatObj.visible=false;G.player.board(G.boatPos.x,G.boatPos.z,G.boatPos.ry);}};z.interact.push(G.boatInt);}G.boatObj.visible=true;};
/** 場所を移る。await G.go('ro',{x,y,z,ry}) */
G.go=async(name,at)=>{await G.fade(.45,async()=>{const old=G.zone;if(old){old.exit();G.scene.remove(old.group);}let z=G.zones[name];if(!z){z=G.zones[name]=new(ZONES[name])(G);}G.zone=z;G.scene.add(z.group);z.group.add(G.player.obj,G.player.trail,G.fx.group);const s=at||z.spawn;G.player.place(s.x,s.y??z.floor(s.x,s.z,999).y,s.z,s.ry||0);z.enter();G.audio.music(z.music);if(z.sky)G.env.set(z.sky,0);});};
G.over=false;G.gameOver=async()=>{if(G.over)return;G.over=true;G.audio.sfx('die');await G.wait(1.4);if(G.onGameOver)await G.onGameOver();else await G.fade(.6,()=>{const s=G.checkpoint||G.zone.spawn;G.player.hp=G.player.maxHp;G.ui.hp();G.player.inv=1.5;G.player.set('move');G.player.place(s.x,s.y??G.zone.floor(s.x,s.z,999).y,s.z,s.ry||0);G.zone.onRetry?.();});G.over=false;};
// ---- 組み立て
G.player=new Player(G);G.env=new Env(G);G.fx=new FX(G);G.ui.hp();
G.zones.umi=new Overworld(G);spawnHibi(G.zones.umi);ZONES.umi=Overworld;
const step=1/60;let acc=0,last=performance.now(),slow=0,fast=0;
G.tick=dt=>{G.input.poll();G.time+=dt;if(G.input.hit('pause')&&G.onPause)G.onPause();
  for(const w of[...G.waits])if(!G.paused||w.ui){if(w.f(dt)){G.waits.splice(G.waits.indexOf(w),1);w.r();}}
  if(G.paused||!G.zone)return;G.ui.speedup=0;let d=dt;if(G.stop>0){G.stop-=dt;d=0;}
  G.tide.update(d);if(d){G.player.update(d);G.zone.update(d,G.time);}
  let n=null,bd=99;if(!G.cutscene&&['move','boat'].includes(G.player.state)&&G.player.state!=='boat')for(const q of G.zone.interact){if(q.enabled&&!q.enabled())continue;if(q===G.boatInt){if(!G.boatObj.visible)continue;q.pos.set(G.boatPos.x,G.zone.water(G.boatPos.x,G.boatPos.z),G.boatPos.z);G.boatObj.position.set(q.pos.x,Math.max(q.pos.y,G.zone.terrain(q.pos.x,q.pos.z)+.1)+Math.sin(G.time*1.4)*.05,q.pos.z);G.boatObj.rotation.y=G.boatPos.ry;}const pp=G.player.pos,e=q===G.boatInt&&Math.abs(q.pos.y-pp.y)<5?Math.hypot(q.pos.x-pp.x,q.pos.z-pp.z):q.pos.distanceTo(pp);if(e<(q.r||2)&&e<bd){bd=e;n=q;}}G.near=n;G.ui.prompt(n?(typeof n.label==='function'?n.label():n.label):'');
  G.env.update(dt,G.time);};
G.frame=dt=>{if(!G.zone)return;G.fx.update(G.stop>0?0:dt);G.cam.update(dt);const T=G.tide,h=v=>Math.max(2,Math.min(98,(v+3.8)/6*100))+'%',b=G.ui.tideEl.children;b[0].firstChild.style.height=h(T.west);b[1].firstChild.style.height=h(T.east);if(shN++%(G.weak||G.low?3:2)===0||G.cam.snapT)G.renderer.shadowMap.needsUpdate=true;G.renderer.render(G.scene,G.camera);};
function loop(now){requestAnimationFrame(loop);let dt=Math.min(.1,(now-last)/1000);last=now;acc+=dt;let n=0;while(acc>=step&&n<5){G.tick(step);acc-=step;n++;}if(n===5)acc=0;if(n)G.frame(n*step);
  // 重ければ解像度を下げる
  if(!Q.has('fix')){if(dt>.024)slow++;else{slow=Math.max(0,slow-.5);if(dt<.0175)fast++;}if(slow>50&&G.pr>.6){G.pr=Math.max(.6,G.pr-.2);slow=fast=0;size();}if(fast>1500&&G.pr<G.maxPR){G.pr=Math.min(G.maxPR,G.pr+.15);fast=0;size();}}}
// 試験用: ?test なら自動では進まず G.run(秒) で進める
G.run=(s)=>{for(let i=0;i<s*60;i++)G.tick(step);G.frame(step);};
startStory(G).then?.(()=>{}).catch?.(e=>console.error(e));if(!Q.has('test'))requestAnimationFrame(loop);G.ready=true;
