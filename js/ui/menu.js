// 重ねて開く画面と、その中の選び物。止まっている間も動く(waits の ui 印)
export const $=(t,c,p,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;p?.appendChild(e);return e;};
export const esc=s=>String(s).replace(/[<>&]/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[m]));
/** 画面を1枚重ねる。o:{live:時間を止めない, tick(s), back(s)} → {el,close()}。一番上だけが操作を受ける */
export function openScreen(G,cls,o={}){const I=G.input,ui=G.ui,S=ui.screens,el=$('div','scr '+cls,ui.root),was=G.paused;if(!o.live)G.paused=true;
  const s={el,o,items:[],sel:0,py:1,rep:.4,closed:false,
    close(){if(s.closed)return;s.closed=true;el.remove();const i=S.indexOf(s);if(i>=0)S.splice(i,1);if(!o.live)G.paused=was;I.hits.clear();I.queued.clear();I.menu=S.length>0;ui.root.classList.toggle('open',I.menu);o.onClose?.();S.at(-1)?.refresh?.();},
    /** 選び物。各 {el, act(), adj(±1)}。el を押しても act */
    menu(items){s.items=items;s.sel=Math.max(0,items.findIndex(q=>!q.off));for(const[i,q]of items.entries()){q.el.onclick=e=>{if(q.off||s.closed||S.at(-1)!==s||!q.act)return;s.sel=i;mark();G.audio.sfx('click');q.act(e);};q.el.onpointerenter=e=>{if(e.pointerType==='mouse'&&!q.off&&s.sel!==i){s.sel=i;mark();}};}mark();}};
  const mark=(scroll)=>s.items.forEach((q,i)=>{q.el.classList.toggle('sel',i===s.sel);if(scroll&&i===s.sel)q.el.scrollIntoView({block:'nearest'});});
  el.addEventListener('mousedown',e=>e.preventDefault());
  S.push(s);I.reset();I.hits.clear();I.menu=true;ui.root.classList.add('open');document.exitPointerLock?.();
  G.waits.push({ui:true,r(){},f(dt){if(s.closed)return true;if(S.at(-1)!==s)return false;const m=I.move,ax=Math.abs(m.y)>=Math.abs(m.x)?'y':'x',v=Math.abs(m[ax])>.5?Math.sign(m[ax])*(ax==='y'?1:2):0;let go=0;
    if(!v){s.py=0;}else if(v!==s.py){s.py=v;s.rep=.42;go=v;}else if((s.rep-=dt)<0){s.rep=.13;go=v;}
    if(Math.abs(go)===1&&s.items.length){let n=s.sel;do n=(n+go+s.items.length)%s.items.length;while(s.items[n].off&&n!==s.sel);if(n!==s.sel){s.sel=n;mark(true);G.audio.sfx('click');}}
    else if(go&&s.items[s.sel]?.adj){s.items[s.sel].adj(go/2);G.audio.sfx('click');}
    o.tick?.(s,dt);if(s.closed)return true;
    if(I.hit('pause')||I.hit('roll')){I.hits.clear();if(o.back!==null){G.audio.sfx('click');(o.back||(()=>s.close()))(s);}}
    else if(I.hit('act')||I.hit('jump')){I.hits.clear();const q=s.items[s.sel];if(q&&!q.off&&q.act){G.audio.sfx('click');q.act();}}
    return s.closed;}});
  return s;}
/** 縦に並ぶ札。list:[文, 押したとき, 使えない?] */
export function buttons(G,s,parent,list){const box=$('div','menu',parent);s.menu(list.map(([t,act,off])=>{const el=$('button',off?'off':'',box);el.tabIndex=-1;el.textContent=t;return{el,act,off};}));return box;}
/** 見出しと戻る札のある紙 */
export function sheet(G,cls,title,o={}){const s=openScreen(G,'paper '+cls,o),p=$('div','sheet',s.el),h=$('div','head',p,`<h2>${esc(title)}</h2>`),b=$('button','back',h);b.tabIndex=-1;b.textContent=o.backText||'戻る';b.onclick=()=>{G.audio.sfx('click');(o.back||(()=>s.close()))(s);};s.body=$('div','body',p);return s;}
/** はい・いいえ */
export function confirm(G,text,yes='はい',no='やめる'){return new Promise(r=>{let a=false;const s=openScreen(G,'ask',{onClose:()=>r(a)});const b=$('div','box',s.el,`<p>${esc(text)}</p>`);buttons(G,s,b,[[no,()=>s.close()],[yes,()=>{a=true;s.close();}]]);});}
