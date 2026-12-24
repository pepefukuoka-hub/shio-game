// 実時間での速さを場所ごとに測る。 node tools/fps.mjs
import {createRequire} from 'module';import os from 'os';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire(os.homedir()+'/.cache/shio-tools/')('playwright-core');
// このMacの中だけ(127.0.0.1)で開き、測り終えたら閉じる
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),mt={'.js':'text/javascript','.html':'text/html','.css':'text/css'};
const sv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
await new Promise(r=>sv.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${sv.address().port}/`;
const b=await chromium.launch({channel:'chrome',args:['--use-angle=gl','--mute-audio']}),p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('[例外]',e.message));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url());});
await p.goto(url+'?test&fix');await p.waitForFunction(()=>window.G?.ready,null,{timeout:60000});
const r=await p.evaluate(async()=>{
  const raf=()=>new Promise(r=>requestAnimationFrame(r)),out={};for(let i=0;i<200&&!G.zone;i++){G.tick(1/60);await raf();}for(let i=0;i<60;i++){G.tick(1/60);await raf();}
  const gl=G.renderer.getContext(),px=new Uint8Array(4),Z=G.zone,x=178,z=112;G.player.place(x,Z.floor(x,z,G.world.at(x,z)+2).y,z,-1.6);
  for(let i=0;i<20;i++){G.tick(1/60);G.frame(1/60);await raf();}
  const me=async n=>{for(let i=0;i<4;i++)G.frame(1/60);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const v=[];for(let i=0;i<24;i++){const a=performance.now();G.frame(1/60);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);v.push(performance.now()-a);}v.sort((a,b)=>a-b);out[n]={ms:+v[8].toFixed(1),calls:G.renderer.info.render.calls,tri:G.renderer.info.render.triangles};await raf();};
  const hide=async(n,l)=>{const o=l.map(m=>m.visible);l.forEach(m=>m.visible=false);await me(n);l.forEach((m,i)=>m.visible=o[i]);};
  await me('全部');await hide('海なし',[Z.sea.group]);await hide('地面なし',[Z.land.group]);await hide('草なし',Z.grass);await hide('空なし',[G.env.sky]);
  const inst=[];Z.group.traverse(m=>{if(m.isInstancedMesh&&!Z.grass.includes(m)&&m!==G.fx.im)inst.push(m);});await hide('松と岩なし',inst);
  const ol=[];Z.group.traverse(m=>{if(m.isMesh&&m.material.side===1)ol.push(m);});await hide('輪郭なし',ol);
  await hide('人なし',Z.entities.filter(e=>e.obj).map(e=>e.obj));
  G.env.sun.castShadow=false;await me('影なし');G.env.sun.castShadow=true;
  const pr=G.pr;G.renderer.setPixelRatio(.6);await me('解像度0.6倍');G.renderer.setPixelRatio(pr);
  await hide('世界なし',[Z.group]);await me('全部(もう一度)');
  return out;});
console.table(r);await b.close();sv.close();
