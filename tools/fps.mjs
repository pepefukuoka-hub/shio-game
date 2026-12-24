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
  const spots=[['村',-172,112,0],['塩田',-150,135,0],['浅瀬の口',-196,78,Math.PI],['鍛冶場',-168,-141,0],['沈め島',178,112,-1.6],['灯明の船着き',163,-93,.6]];
  const gl=G.renderer.getContext(),px=new Uint8Array(4);
  for(const[n,x,z,yaw]of spots){G.player.place(x,G.zone.floor(x,z,G.world.at(x,z)+2).y,z,yaw);for(let i=0;i<20;i++){G.tick(1/60);G.frame(1/60);await raf();}
    let cpu=0;const t0=performance.now();for(let i=0;i<40;i++){const a=performance.now();G.tick(1/60);G.frame(1/60);cpu+=performance.now()-a;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);}
    const ms=(performance.now()-t0)/40;out[n]={ms:+ms.toFixed(1),fps:Math.round(1000/ms),cpu:+(cpu/40).toFixed(1),calls:G.renderer.info.render.calls,tri:G.renderer.info.render.triangles};await raf();}
  return out;});
console.table(r);await b.close();sv.close();
