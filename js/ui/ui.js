// 画面の文字と計器。DOM で作る
import {$,esc} from './menu.js';import {Touch} from './touch.js';import {Guide} from './guide.js';import {openPause,loadSet,goTitle} from './pause.js';import {openMap} from './map.js';import {overScreen} from './over.js';
export {titleScreen} from './title.js';export {overScreen} from './over.js';
export const VOICE={トセ:520,ハマネ:300,ソヨ:690,クガ:360,トモリ:250,ガンジ:170};
const ICON={kagi:'<path d="M9 29 21 9"/><path d="M21 9Q26 2 29 8T23 15"/>',fuigo:'<path class="f" d="M5 11Q14 3 22 10L22 24Q13 31 5 23Z"/><path d="M22 17H31M10 9V26M15 8V27"/>',toko:'<path class="f" d="M9 17H25L23 29H11Z"/><path d="M12 17Q17 11 22 17M17 13Q12 8 18 3 21 8 17 13"/>',fue:'<path class="f" d="M5 18Q8 9 18 10 29 11 29 20 27 28 16 27 6 26 5 18Z"/><path d="M12 10 11 5H16L17 10M12 19H13M18 18H19M23 20H24"/>'};
const TOOLS={kagi:{name:'鉤棒',short:'引っかけ',text:''},fuigo:{name:'鞴袋',text:'風を吹き出し、物や火の粉を動かす。'},toko:{name:'灯壺',text:'油をともし、暗がりを照らす。'}};TOOLS.hitsubo=TOOLS.tou=TOOLS.toko;ICON.hitsubo=ICON.tou=ICON.toko;
export class UI{
  constructor(G){this.G=G;const r=this.root=document.getElementById('ui');this.screens=[];this.items=[];this.mio=[];for(const f of['east','west'])import(`../world/regions/${f}.js`).then(m=>this.mio.push(...(m.MIO||[]))).catch(()=>{});this.tools=TOOLS;this.on=false;this.speed=34;
    const h=this.hud=$('div','hud',r);this.hpEl=$('div','hp',h);this.br=$('div','breath',h,'<i></i>');this.zeni=$('div','zeni',h,'<svg viewBox="0 0 24 24"><path d="M12 3Q22 8 20 16 16 22 12 21 8 22 4 16 2 8 12 3Z"/><path d="M12 5V20M8 7 9 19M16 7 15 19"/></svg><b></b>');this.toolEl=$('div','slot',h);
    this.tideEl=$('div','tide',h,'<b class="w"><i></i><s>西</s></b><b class="e"><i></i><s>東</s></b>');this.obj=$('div','objective',h);this.pr=$('div','prompt',h);this.fl=$('div','flutebox',h,'<svg viewBox="0 0 120 220"><path class="tr" d="M60 14V206"/><path class="tk" d="M48 14H72M52 62H68M52 158H68M48 206H72"/><rect class="still" x="48" y="96" width="24" height="28"/><g class="tone"><path d="M22 0H98"/></g><circle class="ph" cx="60" cy="110" r="9"/><circle class="bt" cx="60" cy="110" r="9"/><text x="86" y="19">高</text><text x="86" y="211">低</text></svg><div class="cap"></div>');this.hintEl=$('div','hint',h);this.toastEl=$('div','toast',h);this.boss=$('div','boss',h,'<span></span><b><i></i></b>');
    this.bar=$('div','bars',r,'<i></i><i></i>');this.dlg=$('div','dlg',r,'<div class="nm"></div><div class="tx"></div><div class="nx"></div><div class="ch"></div>');this.card=$('div','card',r);this.fd=$('div','fade',r);this.over=$('div','over',r);h.style.display='none';
    // 会話は、画面のどこに触れても進む(選択肢の間は札だけ)
    const adv=e=>{if(this.dlg.classList.contains('on')&&!this.screens.length&&!this.dlg.querySelector('.ch button'))G.input.queued.add('act');};this.dlg.addEventListener('click',adv);document.getElementById('c').addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')adv();});
    this.pr.addEventListener('pointerdown',e=>{e.preventDefault();G.audio.unlock();if(this.playing)G.input.queued.add('act');});
    this.touch=new Touch(G,this);this.guide=new Guide(G,this);const dev=()=>{r.classList.toggle('t',G.input.device==='touch');this._p=this._s=null;if(this._h)this.hintEl.innerHTML=this.keys(this._h);};G.input.onDevice=dev;dev();G.input.post.push(()=>this.tick());
    for(const n of['gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault());
    // Esc は、マウスを捕まえている間はブラウザが受け取るので、外れたことで気づく
    let lk=false;document.addEventListener('pointerlockchange',()=>{const n=G.input.locked;if(lk&&!n&&this.playing&&document.hasFocus())this.pause();lk=n;});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&this.playing)this.pause();});
    G.onPause=()=>this.pause();if(!G.q?.has('test'))G.onGameOver=()=>this.fallen();}
  /** 遊んでいる最中か(演出・画面・倒れたときは false) */
  get playing(){const G=this.G;return this.on&&!!G.zone&&!G.cutscene&&!G.over&&!this.screens.length&&!this.dlg.classList.contains('on');}
  show(v){this.on=!!v;if(v)this.root.classList.remove('boot');this.hud.style.display=v?'':'none';}
  /** 一時停止を開く */
  pause(){if(this.screens.length||!this.on||this.G.over)return;this.G.input.hits.clear();openPause(this.G);}
  map(){if(this.playing&&this.G.world)openMap(this.G);}
  /** 進行側が G.onGameOver を決めていないときの流れ */
  async fallen(){const G=this.G;if(await overScreen(G)==='title')return goTitle(G);await G.fade(.6,()=>{const s=G.checkpoint||G.zone.spawn,P=G.player;P.hp=P.maxHp;this.hp();P.inv=1.5;P.breath=1;this.breath(1);P.set('move');P.place(s.x,s.y??G.zone.floor(s.x,s.z,999).y,s.z,s.ry||0);G.zone.onRetry?.();});}
  tick(){const G=this.G,I=G.input,P=G.player;if(!P)return;if(!this._set){this._set=1;loadSet(G);}if(P.state!=='flute'&&this.fl.classList.contains('on'))this.flute(null);I.wantLock=this.playing&&I.device==='key';
    if(this._ht>0&&!G.paused&&(this._ht-=1/60)<=0)this.hint(null);
    if(this.playing){if(I.hit('map')){I.eat('map');return this.map();}if(I.hit('swap'))this.swap();if(G.zone.name==='umi')this.seaPos={x:P.pos.x,z:P.pos.z};}
    if((this._n=(this._n||0)+1)%8||!this.on)return;if(!G.paused)this.guide.tick(8/60);const z=G.flags.zeni;if(z!==this._z){this.zeni.classList.toggle('on',z!==undefined);this.zeni.lastChild.textContent=z||0;if(this._z!==undefined){this.zeni.classList.remove('up');void this.zeni.offsetWidth;this.zeni.classList.add('up');}this._z=z;}
    const many=this.toolList().length>1,k=(P.tool||'kagi')+many+I.device;if(k!==this._s){this._s=k;const t=this.tool(P.tool);this.toolEl.innerHTML=`<kbd>${esc(I.label('tool'))}</kbd>${this.icon(P.tool||'kagi',t.name)}<span>${esc(t.short||t.name)}</span>${many?`<em><kbd>${esc(I.label('swap'))}</kbd>替える</em>`:''}`;}
    const T=G.tide,d=T.t-(this._td??T.t);this._td=T.t;const s=Math.abs(d)<2e-4?0:Math.sign(d),b=this.tideEl.children;b[0].dataset.d=s;b[1].dataset.d=-s;this.tideEl.classList.toggle('mv',!!s);}
  // ---- 道具
  tool(n){return this.tools[n||'kagi']||{name:String(n)};}
  toolList(){return[...new Set(['kagi',...(this.G.player?.tools||[])])];}
  swap(){const P=this.G.player,L=this.toolList();if(L.length<2)return;P.tool=L[(L.indexOf(P.tool||'kagi')+1)%L.length];this.G.audio.sfx('click');}
  icon(n,name=''){return ICON[n]?`<svg class="ic" viewBox="0 0 34 34">${ICON[n]}</svg>`:`<svg class="ic" viewBox="0 0 34 34"><text x="17" y="24" text-anchor="middle">${esc(name[0]||'')}</text></svg>`;}
  // ---- 計器
  hp(){const P=this.G.player;this.hpEl.classList.toggle('low',P.hp<=1);this.hpEl.innerHTML=Array.from({length:P.maxHp},(_,i)=>`<svg viewBox="-12 -12 24 24" class="${P.hp>=i+1?'f':P.hp>i?'h':''}"><path d="M0-10 8.7-5V5L0 10-8.7 5V-5Z"/><path class="g" d="M0-10V0M8.7 5 0 0-8.7 5"/></svg>`).join('');}
  breath(v){this.br.style.opacity=v<.995?1:0;this.br.firstChild.style.width=Math.max(0,v*100)+'%';}
  /** 目的。at に立ち位置の名か {x,z,name} を渡すと海図に印が付く */
  objective(t,at){if(at!==undefined)this.goal(at);this._ot=this.obj.textContent=t||'';this.obj.classList.remove('new');void this.obj.offsetWidth;if(t)this.obj.classList.add('new');}
  /** 海図の目的地の印。立ち位置の名 | {x,z,name} | null */
  goal(at){this.G.goal=at;}
  goalAt(){const G=this.G,g=G.goal;if(!g)return G.goalPos?{x:G.goalPos.x,z:G.goalPos.z,name:typeof G.flags.goalAt==='string'?G.flags.goalAt:''}:null;if(typeof g==='string'){const a=this.G.anchors[g];return a?{x:a.x,z:a.z,name:g}:null;}return g;}
  /** 澪標の一覧 [{x,z,on}]。地域の export const MIO=[[id,x,z]] と G.flags.mio(立てた id)から */
  poles(){const on=this.G.flags.mio||[];return this.mio.map(([id,x,z])=>({id,x,z,on:on.includes(id)}));}
  /** 文の中の {act} などを、いま使っている物の呼び名にかえる */
  keys(t){return esc(t).replace(/\{(\w+)\}/g,(_,n)=>`<kbd>${esc(n==='tool'&&this.G.input.isTouch?this.tool(this.G.player?.tool).short||this.tool(this.G.player?.tool).name:this.G.input.label(n))}</kbd>`);}
  prompt(t){if(this._p===t)return;this._p=t;if(t)this.pr.innerHTML=`<kbd>${this.G.input.isTouch?'触':esc(this.G.input.label('act'))}</kbd>${esc(t)}`;this.pr.classList.toggle('on',!!t);}
  toast(t,s=2.6){this.toastEl.innerHTML=this.keys(t);this.toastEl.classList.add('on');clearTimeout(this._tt);this._tt=setTimeout(()=>this.toastEl.classList.remove('on'),s*1000);}
  /** 操作の案内。hint('{flute}で笛を吹く',5)。hint(null) で消す */
  hint(t,s=5){this._h=t;this._ht=t?s:0;if(t)this.hintEl.innerHTML=this.keys(t);this.hintEl.classList.toggle('on',!!t);}
  bossBar(name,k){const on=k!==undefined&&k!==null;this.boss.classList.toggle('on',on);this.hud.classList.toggle('fight',on);if(on){this.boss.firstChild.textContent=name;this.boss.querySelector('i').style.width=Math.max(0,k*100)+'%';}}
  flute(s){this.fl.classList.toggle('on',!!s);if(!s){this._bz=0;return;}const y=206-s.pitch*192,q=k=>this.fl.querySelector(k);q('.ph').setAttribute('cy',y);const b=q('.bt');b.setAttribute('cy',y);const tn=q('.tone');tn.style.display=s.res?'':'none';q('.still').style.display=s.res?'none':'';
    if(s.res){const a=Math.abs(s.beat),ok=a<.028;tn.setAttribute('transform',`translate(0 ${206-s.res.tone*192})`);tn.style.opacity=Math.max(0,.75-a*2.2);const w=Math.abs(Math.sin(this.G.time*Math.min(26,a*70)));b.setAttribute('r',ok?12+s.hold*26:10+w*16);b.style.opacity=ok?1:.7;q('.cap').textContent=ok?'うなりが止まった':s.beat>0?'うなり … 高い':'うなり … 低い';
      // うなりを振動でも伝える。合うほど間があく
      if(!ok&&a<.4&&(this._bz=(this._bz||0)-1/60)<=0){this._bz=Math.min(.9,.05/a);this.G.buzz(14);}}
    else{b.setAttribute('r',10);b.style.opacity=.3;const d=s.pitch-.5;q('.cap').textContent=this.G.zone.noTide?'':Math.abs(d)<.08?'潮は止まる':d>0?'西が満ち 東が引く':'西が引き 東が満ちる';}}
  /** 会話。say('名前','文' または ['文',...],{mood}) を await */
  async say(name,lines,o={}){const G=this.G;for(const l of[].concat(lines)){this.dlg.classList.add('on');this.dlg.classList.toggle('narr',!name);this.dlg.querySelector('.nm').textContent=name||'';const tx=this.dlg.querySelector('.tx');tx.textContent='';this.dlg.classList.remove('wait');G.input.eat('act','attack','jump');let n=0,acc=0;const a=G.actors?.[name];a?.fig?.express?.(o.mood||'calm');
      await G.until(dt=>{acc+=dt*(this.speed||34);while(n<l.length&&acc>=1){n++;acc-=/[。、!?…]/.test(l[n-1])?5:1;if(n%2)G.audio.sfx('talk',{p:VOICE[name]||400});}tx.innerHTML=esc(l.slice(0,n))+`<u>${esc(l.slice(n))}</u>`;if(a?.fig)a.fig.talkT=n<l.length?.1:0;if(this.auto)return n>=l.length&&(this._a=(this._a||0)+dt)>(this.auto)&&!(this._a=0);if(G.input.hit('act')||G.input.hit('attack')||G.input.hit('jump')){G.input.eat('act','attack','jump');if(n<l.length)n=l.length;else return true;}this.dlg.classList.toggle('wait',n>=l.length);return false;});G.audio.sfx('click');}
    this.dlg.classList.remove('on');}
  /** 選択肢。番号を返す */
  async choice(q,opts){const c=this.dlg.querySelector('.ch');this.dlg.classList.add('on');this.dlg.classList.remove('wait','narr');this.dlg.querySelector('.nm').textContent='';this.dlg.querySelector('.tx').textContent=q||'';let sel=0,done=-1;c.innerHTML='';const bs=opts.map((o,i)=>{const b=$('button','',c);b.tabIndex=-1;b.textContent=o;b.onclick=e=>{e.stopPropagation();done=i;};b.onpointerenter=e=>{if(e.pointerType==='mouse')sel=i;};return b;});const I=this.G.input;I.eat('act','attack','jump');let py=1;document.exitPointerLock?.();
    try{await this.G.until(()=>{const y=Math.abs(I.move.y)>.5?Math.sign(I.move.y):0;if(y&&y!==py){sel=(sel+y+opts.length)%opts.length;this.G.audio.sfx('click');}py=y;bs.forEach((b,i)=>b.classList.toggle('sel',i===sel));if(done<0&&(I.hit('act')||I.hit('jump')))done=sel;if(this.auto)done=0;return done>=0;});}finally{I.eat('act','attack','jump');c.innerHTML='';this.dlg.classList.remove('on');}this.G.audio.sfx('click');return done;}
  /** 章の題など中央の札 */
  async title(a,b='',s=3){this.card.innerHTML=`<h2>${esc(a)}</h2><p>${esc(b)}</p>`;this.card.classList.add('on');await this.G.wait(s);this.card.classList.remove('on');}
  bars(v){this.bar.classList.toggle('on',v);this.hud.classList.toggle('dim',v);}
  fade(v,s=.4,color='#10182a'){this.fd.style.transition=`opacity ${s}s`;this.fd.style.background=color;this.fd.style.opacity=v?1:0;}
}
