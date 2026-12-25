// 一時停止・設定・持ち物・操作の説明
import {$,esc,openScreen,buttons,sheet,confirm} from './menu.js';import {openMap} from './map.js';import {clue} from './guide.js';
const KEY='karishio-set',DEF={bgm:4,se:4,cam:1,inv:0,text:1,quality:0,calm:0},VOL=[0,.18,.35,.52,.7,.95];
const ROWS=[['bgm','曲の音量',['切','1','2','3','4','5']],['se','効果音の音量',['切','1','2','3','4','5']],['cam','カメラの速さ',['おそい','ふつう','はやい']],['inv','カメラの上下',['ふつう','逆']],['text','文字の速さ',['ゆっくり','ふつう','はやい','すぐ']],['quality','画質',['自動','軽い','きれい']],['calm','画面の揺れ',['あり','減らす']]];
export function loadSet(G){let o={};try{o=JSON.parse(localStorage.getItem(KEY))||{};}catch{}G.set={...DEF};for(const[k,,v]of ROWS)if(Number.isInteger(o[k])&&v[o[k]])G.set[k]=o[k];applySet(G);}
export function applySet(G,save){const s=G.set,I=G.input;G.audio.setVol(VOL[s.bgm],Math.min(1,VOL[s.se]*1.14));I.sens=[.6,1,1.55][s.cam];I.invertY=!!s.inv;G.ui.speed=[20,34,62,1e4][s.text];
  G.calm=!!s.calm;G.ui.root.classList.toggle('calm',G.calm);if(G.cam)G.cam.kick=function(a=.2){Object.getPrototypeOf(this).kick.call(this,G.calm?a*.12:a);};
  if(G._q!==s.quality&&!(G._q===undefined&&!s.quality)){G._pr0??=G.maxPR;G.maxPR=[G._pr0,Math.min(1,devicePixelRatio),Math.min(2,devicePixelRatio)][s.quality];G.pr=G.maxPR;const h=G.env?.sun.shadow,n=s.quality===1?1024:s.quality===2?2048:G.low?1024:2048;if(h&&h.mapSize.x!==n){h.mapSize.set(n,n);h.map?.dispose();h.map=null;}dispatchEvent(new Event('resize'));}G._q=s.quality;
  if(save)try{localStorage.setItem(KEY,JSON.stringify(s));}catch{}}
export function openSettings(G,o={}){const s=sheet(G,'set','設定',o);s.menu(ROWS.map(([k,name,vals])=>{const el=$('div','row',s.body,`<b>${name}</b>`),seg=$('div','seg',el),bs=vals.map((v,i)=>{const b=$('button','',seg);b.tabIndex=-1;b.textContent=v;b.onclick=e=>{e.stopPropagation();set(i);G.audio.sfx('click');};return b;});
    const show=()=>bs.forEach((b,i)=>b.classList.toggle('on',i===G.set[k])),set=i=>{G.set[k]=Math.max(0,Math.min(vals.length-1,i));applySet(G,true);show();};show();return{el,adj:d=>set(G.set[k]+d),act:null};}));return s;}
const HELP=[['move','歩く・こぐ'],['look','見回す'],['attack','叩く。押し続けて溜め払い'],['roll','転がる'],['jump','跳ぶ'],['guard','受ける。直前なら受け流し'],['focus','相手を見すえる'],['act','話す・使う・舟をおりる'],['flute','押す間、笛を吹く'],['pitch','笛の音の高さ'],['tool','道具を使う'],['swap','道具を替える'],['map','海図']];
export function openHelp(G){const s=sheet(G,'help','操作');const draw=()=>{const I=G.input;s.body.innerHTML='<dl>'+HELP.filter(([k])=>I.device!=='touch'||!['roll','jump','map','tool','swap'].includes(k)).map(([k,t])=>`<dt><kbd>${esc(I.label(k))}</kbd></dt><dd>${t}</dd>`).join('')+'</dl><p>高い音で西が満ち、低い音で東が満ちる。<br>片方が満ちれば、片方は引く。</p>';s.dev=I.device;};draw();s.o.tick=()=>{if(s.dev!==G.input.device)draw();};return s;}
export function openBag(G){const s=sheet(G,'bag','持ち物'),P=G.player,F=G.flags,u=G.ui,L=[];L.push(['kagi','鉤棒','叩く、引っかける、水門を回す。']);if(P.hasFlute)L.push(['fue','土笛 ユルブエ','息と音の高さで潮を動かす。']);for(const n of u.toolList())if(n!=='kagi'){const t=u.tool(n);L.push([n,t.name,t.text||'']);}
  for(const q of u.items)if(!q.has||q.has())L.push([q.icon||'',q.name,q.text||'']);
  s.body.innerHTML=`<div class="sum"><span>塩粒 <b>${P.maxHp}</b></span><span>貝銭 <b>${F.zeni||0}</b></span><span>澪標 <b>${(F.mio||[]).length}</b> / 12</span></div>`+L.map(([i,n,t])=>`<div class="it">${u.icon(i,n)}<div><b>${esc(n)}</b><p>${esc(t)}</p></div></div>`).join('');return s;}
/** タイトルへ。進行側が G.toTitle を持てばそれを使う */
export const goTitle=async G=>{if(G.toTitle)return G.toTitle();G.ui.fade(1,.3);await new Promise(r=>setTimeout(r,320));location.reload();};
/** 詰まったときの手がかり */
export function openClue(G,c){const s=sheet(G,'help','手がかり');s.body.innerHTML=`<p>${G.ui.keys(c)}</p>`;return s;}
export function openPause(G){const c=clue(G);const s=openScreen(G,'pause',{});const b=$('div','side',s.el,`<h2>ひと休み</h2><p class="ob">${esc(G.ui._ot||'')}</p>`);
  buttons(G,s,b,[['再開',()=>s.close()],['海図',()=>openMap(G)],['持ち物',()=>openBag(G)],['操作',()=>openHelp(G)],...(c?[['手がかり',()=>openClue(G,c)]]:[]),['設定',()=>openSettings(G)],['タイトルへ',async()=>{if(await confirm(G,'タイトルへ戻りますか。つづきは、最後に記録した所からです。','戻る','やめる'))goTitle(G);}]]);return s;}
