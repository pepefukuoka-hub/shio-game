// 実時間での速さを場所ごとに測る。 node tools/fps.mjs
import {createRequire} from 'module';import os from 'os';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire(os.homedir()+'/.cache/shio-tools/')('playwright-core');
// このMacの中だけ(127.0.0.1)で開き、測り終えたら閉じる
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),mt={'.js':'text/javascript','.html':'text/html','.css':'text/css'};
const sv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
await new Promise(r=>sv.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${sv.address().port}/`;
const b=await chromium.launch({channel:'chrome',args:['--use-angle=gl','--mute-audio']}),p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('[例外]',e.message));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url());});
await p.goto(url+'?story&new');await p.waitForFunction(()=>window.G?.ready&&G.zone,null,{timeout:60000});
// 本物の動かし方のまま、1秒に何回描けたかを数える
const r=await p.evaluate(async()=>{const w=s=>new Promise(r=>setTimeout(r,s*1000)),out={};G.ui.auto=.05;G.ui.speed=900;let n=0;const f=G.frame;G.frame=d=>{n++;f(d);};
  for(let i=0;i<80&&G.cutscene;i++)await w(.25);
  for(const[k,x,z,yaw]of[['村',-172,112,0],['塩田',-150,135,0],['鍛冶場',-168,-141,0],['沈め島',178,112,-1.6],['灯明の船着き',163,-93,.6]]){G.player.place(x,G.zone.floor(x,z,G.world.at(x,z)+2).y,z,yaw);await w(4);n=0;const t=performance.now();await w(3);out[k]={'コマ/秒':+(n/(performance.now()-t)*1000).toFixed(1),'解像度':+G.pr.toFixed(2),'非力':G.weak};}
  return out;});
console.table(r);await b.close();sv.close();
