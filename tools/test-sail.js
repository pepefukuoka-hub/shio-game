// 炉を出てから決戦の前まで、位置を飛ばさず歩きと舟だけで島を渡る(塔の中だけ飛ばす)
// 使い方: S=$(cat tools/test-sail.js); node tools/shot.mjs - "const T0=0;$S" 1280 720 "&story&new"
const S=G.story,P=G.player,F=G.flags,I=G.input,log=[],t00=performance.now(),sl=()=>new Promise(r=>setTimeout(r));
log.push=function(m){console.log(((performance.now()-t00)/1000|0)+'秒 '+m);return Array.prototype.push.call(this,m);};
G.ui.speed=9999;G.ui.auto=.1;
for(let i=0;i<100&&!S.busy;i++){G.run(.1);await sl();}
G.waits.splice(0,1e9,...G.waits.filter(w=>String(w.f).includes('side()')));G.cutscene=false;S.busy=false;G.ui.fade(0,0);
Object.assign(F,{ch:3,soyo:true,flute:true,gate:true,yui_gate_done:true,lesson:true,metKuga:true,ro_open:true,ro_clear:true,boat:true,sky:'hiru'});P.hasFlute=true;S.give('fuigo');P.maxHp=5;
S.stage();S.enemies();G.tide.t=T0;G.run(.1);S.moorNear('鉄穴の船着き');S.goal('舟で、海のまんなかの潮堰へ','閘門西');
{const a=S.at('クガの鍛冶場');P.place(a.x,a.y,a.z,a.ry);}
const Z=()=>G.zone,quiet=async()=>{for(let i=0,q=0;i<1500&&q<5;i++){G.run(.1);await sl();q=!G.cutscene&&!S.busy?q+1:0;}};
const FC=.5,k2=(i,j)=>(i+4096)*8192+j+4096;
const free=(x,y,z,r)=>{const q={x,y,z};Z().push(q,r,1.5);return Math.hypot(q.x-x,q.z-z)<.06;};
// 歩ける範囲。start から広げ、各ますに来た元を残す
const flood=(x0,y0,z0,stop,max=220000)=>{const o={x:x0,z:z0},m=new Map([[k2(0,0),{i:0,j:0,x:x0,y:y0,z:z0,p:null}]]),q=[m.get(k2(0,0))];
  for(let h=0;h<q.length&&m.size<max;h++){const n=q[h];if(stop&&stop(n))return{hit:n,m};for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const i=n.i+a,j=n.j+b,k=k2(i,j);if(m.has(k))continue;const x=o.x+i*FC,z=o.z+j*FC,f=Z().floor(x,z,n.y,.45).y;if(Math.abs(f-n.y)>.44||f<Z().water(x,z)-.75||!free(x,f,z,.34))continue;const c={i,j,x,y:f,z,p:n};m.set(k,c);q.push(c);}}return{hit:null,m};};
const chain=n=>{const r=[];for(;n;n=n.p)r.unshift(n);return r;};
const drive=async(path,r,boat)=>{let k=0,st=0,best=1e9,esc=0;for(let i=0;i<60*240;i++){const e=path[path.length-1];while(k<path.length-1&&Math.hypot(path[k].x-P.pos.x,path[k].z-P.pos.z)<(boat?3.4:.7))k++;
    if(Math.hypot(e.x-P.pos.x,e.z-P.pos.z)<r)break;const a=Math.atan2(path[k].x-P.pos.x,path[k].z-P.pos.z);G.cam.yaw=a;I.keys.add('KeyW');P.inv=3;P.hp=P.maxHp;G.tick(1/60);
    const left=path.length-k;if(left<best){best=left;st=0;}else if(++st===60*5&&(esc=esc+1)<6){const m=[],e0=P.pos.toArray().map(v=>+v.toFixed(1));for(let q=0;q<8;q++){const o=P.pos.clone();G.cam.yaw=a+Math.PI+q*.785;for(let w=0;w<180;w++){G.cam.yaw=a+Math.PI+q*.785;G.tick(1/60);}m.push(+P.pos.distanceTo(o).toFixed(1));if(m[m.length-1]>5)break;}log.push('つかえた '+JSON.stringify([boat?'舟':'歩き',e0,m]));st=0;k=Math.max(0,k-4);}
    else if(st>60*12){I.keys.clear();for(let w=0;w<30;w++)G.frame(1/60);return{ok:0,at:P.pos.toArray().map(v=>+v.toFixed(1)),next:[path[k].x,path[k].z],st:P.state};}if(i%30===0)await sl();if(G.cutscene)break;}
  I.keys.clear();for(let i=0;i<20;i++)G.tick(1/60);return{ok:1};};
const walk=async(name,to,r=1.2)=>{const f=flood(P.pos.x,P.pos.y,P.pos.z,n=>Math.hypot(n.x-to.x,n.z-to.z)<r&&Math.abs(n.y-(to.y??n.y))<2.2);if(!f.hit){log.push('NG 歩く道がない '+name+' ます'+f.m.size+' いる所'+P.pos.toArray().map(v=>v.toFixed(1)));return 0;}const c=chain(f.hit),d=await drive(c,.6,0);log.push((d.ok?'ok 歩き ':'NG 歩き ')+name+' '+(c.length*FC|0)+'m'+(d.ok?'':JSON.stringify(d)));return d.ok;};
const act=()=>{I.press('act');G.tick(1/60);I.release('act');G.run(.2);};
const board=async()=>{const b=G.boatPos;if(!b){log.push('NG 舟がない');return 0;}if(!await walk('舟へ',{x:b.x,z:b.z},3.3))return 0;act();if(P.state!=='boat'){log.push('NG 舟に乗れない '+(G.near&&G.near.label));return 0;}return 1;};
// 舟の道。着いて降りた先が to まで歩ける所を探す
const SC=2,sea=(x,z,s)=>Z().water(x,z)-Z().terrain(x,z)>.75&&(s===0||Math.sign(x)===s)&&(()=>{const q={x,y:Z().water(x,z),z};Z().push(q,1.35,1.5,0);return Math.hypot(q.x-x,q.z-z)<.1;})();
const route=goal=>{const s=Math.sign(P.pos.x),o=P.pos.clone(),m=new Set([k2(0,0)]),q=[{i:0,j:0,x:o.x,z:o.z,p:null}];for(let h=0;h<q.length&&h<90000;h++){const n=q[h];if(goal(n))return chain(n);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const i=n.i+a,j=n.j+b,k=k2(i,j);if(m.has(k))continue;m.add(k);const x=o.x+i*SC,z=o.z+j*SC;if(Math.abs(x)>290||Math.abs(z)>230||!sea(x,z,s))continue;q.push({i,j,x,z,p:n});}}return null;};
const sail=async(name,to)=>{const land=flood(to.x,to.y,to.z,null,220000).m,spots=[...land.values()],grid=new Map();for(const n of spots){const w=Z().water(n.x,n.z);if(n.y>w-.4&&n.y<w+2.2){const k=k2(Math.floor(n.x/4),Math.floor(n.z/4));if(!grid.has(k))grid.set(k,[]);grid.get(k).push(n);}}
  const c=route(n=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const s of grid.get(k2(Math.floor(n.x/4)+a,Math.floor(n.z/4)+b))||[])if(Math.hypot(s.x-n.x,s.z-n.z)<2.6)return 1;return 0;});
  if(!c){log.push('NG 舟の道がない '+name+' 陸'+land.size+' 降り場'+grid.size);return 0;}
  const d=await drive(c,1.6,1);if(!d.ok){log.push('NG 舟 '+name+JSON.stringify(d));return 0;}G.run(1);act();if(P.state==='boat'){log.push('NG 降りられない '+name+P.pos.toArray().map(v=>v.toFixed(1)));return 0;}log.push('ok 舟 '+name+' '+c.length*SC+'m');return walk(name,to,1.6);};
const near=(n,d=1.5)=>{const a=G.actors[n];return{x:a.pos.x,y:a.pos.y,z:a.pos.z};};
const talk=async n=>{if(!await walk(n,near(n),1.7))return 0;const l=G.near&&(typeof G.near.label==='function'?G.near.label():G.near.label);act();await quiet();log.push('ok 話す '+n+' '+l+' → '+F.goal);return 1;};
const lock=async()=>{const s=Math.sign(P.pos.x),c=route(n=>Math.abs(n.z-18)<1.6&&Math.abs(n.x)<13);if(!c){log.push('NG 閘門への道がない');return 0;}const d=await drive(c,1.6,1);G.run(.3);const q0=[P.pos.toArray().map(v=>+v.toFixed(1)),document.querySelector('.prompt')?.textContent,P.state];act();const q1=P.state;for(let i=0;i<60;i++){G.run(.1);await sl();}const ok=Math.sign(P.pos.x)===-s;log.push((ok?'ok':'NG')+' 閘門 '+JSON.stringify([d,q0,q1,P.pos.toArray().map(v=>+v.toFixed(1))]));return ok;};
const plan=[async()=>await board()&&await sail('閘門の輪',{x:-25.2,y:4.65,z:12.0}),
  async()=>{await walk('輪のそば',{x:-25.2,y:4.65,z:11.9},.7);const l=G.near&&G.near.label;act();await quiet();log.push((F.seki_open?'ok':'NG')+' 閘門を開ける '+l+' '+P.pos.toArray().map(v=>v.toFixed(1)));G.run(4);return F.seki_open;},
  async()=>await board()&&await lock()&&await sail('灯明の船着き',S.at('灯明の船着き')),
  ()=>talk('トモリ'),()=>walk('塔の口',S.at('塔の口'),2),
  async()=>{S.event('tou_tool');S.event('tou_clear');await quiet();return Z().name==='umi';},
  async()=>await board()&&await sail('沈め島の村',S.at('沈め島の村')),
  async()=>{await quiet();log.push('目的 '+F.goal);return walk('記録の蔵',S.at('記録の蔵'),2.6);},
  async()=>{await quiet();log.push('目的 '+F.goal);return await board()&&await sail('堰の上',near('ガンジ'));}];
let n=0;for(const f of plan){if(!await f())break;n++;}
return {潮:T0,済:n+'/'+plan.length,ch:F.ch,目的:F.goal,NG:log.filter(l=>l.startsWith('NG')).length};
