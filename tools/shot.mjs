// 使い方: node tools/shot.mjs 出力先.png "ブラウザ内で動かすJS(await可)" [幅 高さ] [追加クエリ]
import {createRequire} from 'module';import os from 'os';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire(os.homedir()+'/.cache/shio-tools/')('playwright-core'),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mt={'.js':'text/javascript','.html':'text/html','.css':'text/css'};const sv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0);
const [out,code='',w=1280,h=720,qs='']=process.argv.slice(2);const b=await chromium.launch({channel:'chrome',args:['--use-angle=gl','--mute-audio']});const p=await b.newPage({viewport:{width:+w,height:+h},hasTouch:+w<700,isMobile:+w<700});
p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|favicon/.test(m.text()))console.log('['+m.type()+']',m.text().slice(0,900));else if(m.type()==='log')console.log(m.text());});p.on('pageerror',e=>console.log('[例外]',e.stack));
await p.goto(`http://localhost:${sv.address().port}/index.html?test&fix${qs}`);await p.waitForFunction(()=>window.G?.ready,null,{timeout:60000});
// go() などは G.run を回しながら待つ
await p.evaluate(()=>{window.settle=async(pr,max=60)=>{let d=0;Promise.resolve(pr).then(()=>d=1,e=>{console.error(e.stack);d=1;});for(let i=0;i<max*10&&!d;i++){G.run(.1);await 0;await new Promise(r=>setTimeout(r));}return d;};});
await p.evaluate(()=>settle(new Promise(r=>{const f=()=>G.zone?r():setTimeout(f);f();})).then(()=>G.run(.7)));
const res=await p.evaluate(`(async()=>{${code}})()`);if(res!==undefined)console.log(JSON.stringify(res));if(out&&out!=='-')await p.waitForTimeout(700);if(out&&out!=='-')await p.screenshot({path:out});await b.close();sv.close();
