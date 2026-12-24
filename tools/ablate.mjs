// 実時間での速さを場所ごとに測る。 node tools/fps.mjs
import {createRequire} from 'module';import os from 'os';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire(os.homedir()+'/.cache/shio-tools/')('playwright-core');
// このMacの中だけ(127.0.0.1)で開き、測り終えたら閉じる
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),mt={'.js':'text/javascript','.html':'text/html','.css':'text/css'};
const sv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
await new Promise(r=>sv.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${sv.address().port}/`;
const b=await chromium.launch({channel:'chrome',args:['--use-angle=gl','--mute-audio']}),p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('[例外]',e.message));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url());});
await p.goto(url+'?story&new&fix');await p.waitForFunction(()=>window.G?.ready&&G.zone,null,{timeout:60000});
// 本物の動かし方のまま、1秒に何回描けたかを数える
const r=await p.evaluate(async()=>{const w=s=>new Promise(r=>setTimeout(r,s*1000)),out={};G.ui.auto=.05;G.ui.speed=900;let n=0;const f=G.frame;G.frame=d=>{n++;f(d);};
  for(let i=0;i<80&&G.cutscene;i++)await w(.25);
  const x=178,z=112;G.player.place(x,G.zone.floor(x,z,G.world.at(x,z)+2).y,z,-1.6);
  const me=async k=>{await w(1.2);n=0;const t=performance.now();await w(2.5);out[k]={'コマ/秒':+(n/(performance.now()-t)*1000).toFixed(1)};};
  const pr=p=>{G.renderer.setPixelRatio(p);G.renderer.setSize(innerWidth,innerHeight,false);},paper=document.getElementById('paper');
  for(const p of[1,.75]){pr(p);await me(p+' そのまま');paper.style.display='none';await me(p+' 紙なし');
    G.zone.land.group.visible=false;await me(p+' 紙・地面なし');G.zone.land.group.visible=true;G.zone.sea.group.visible=false;await me(p+' 紙・海なし');G.zone.sea.group.visible=true;
    G.env.sun.castShadow=false;await me(p+' 紙・影なし');G.env.sun.castShadow=true;G.zone.group.visible=false;await me(p+' 空だけ');G.zone.group.visible=true;paper.style.display='';}
  return out;});
console.table(r);await b.close();sv.close();
