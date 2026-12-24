// 画面の文字と計器。DOM で作る
const $=(t,c,p,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;p?.appendChild(e);return e;};
const esc=s=>s.replace(/[<>&]/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[m]));
export const VOICE={トセ:520,ハマネ:300,ソヨ:690,クガ:360,トモリ:250,ガンジ:170};
export class UI{
  constructor(G){this.G=G;const r=this.root=document.getElementById('ui');this.hud=$('div','hud',r);this.hpEl=$('div','hp',this.hud);this.br=$('div','breath',this.hud,'<i></i>');this.tideEl=$('div','tide',this.hud,'<b class="w"><i></i><s>西</s></b><b class="e"><i></i><s>東</s></b>');this.obj=$('div','objective',this.hud);this.pr=$('div','prompt',this.hud);this.fl=$('div','flutebox',this.hud,'<svg viewBox="0 0 120 220"><path class="tr" d="M60 14V206"/><rect class="still" x="50" y="98" width="20" height="24"/><g class="tone"><path d="M22 0H98"/></g><circle class="ph" cx="60" cy="110" r="9"/><circle class="bt" cx="60" cy="110" r="9"/></svg><div class="cap"></div>');this.toastEl=$('div','toast',this.hud);this.boss=$('div','boss',this.hud,'<span></span><b><i></i></b>');
    this.dlg=$('div','dlg',r,'<div class="nm"></div><div class="tx"></div><div class="nx"></div><div class="ch"></div>');this.card=$('div','card',r);this.fd=$('div','fade',r);this.bar=$('div','bars',r,'<i></i><i></i>');this.over=$('div','over',r);this.hud.style.display='none';
    this.dlg.addEventListener('pointerup',e=>{if(!e.target.closest('button'))this.G.input.queued.add('act');});}
  show(v){this.hud.style.display=v?'':'none';}
  hp(){const P=this.G.player;this.hpEl.innerHTML=Array.from({length:P.maxHp},(_,i)=>`<svg viewBox="-12 -12 24 24" class="${P.hp>=i+1?'f':P.hp>i?'h':''}"><path d="M0-10 8.7-5V5L0 10-8.7 5V-5Z"/><path class="g" d="M0-10V0M8.7 5 0 0-8.7 5"/></svg>`).join('');}
  breath(v){this.br.style.opacity=v<.995?1:0;this.br.firstChild.style.width=v*100+'%';}
  objective(t){this.obj.textContent=t||'';this.obj.classList.remove('new');void this.obj.offsetWidth;if(t)this.obj.classList.add('new');}
  prompt(t){if(this._p===t)return;this._p=t;this.pr.innerHTML=t?`<kbd>${this.G.input.isTouch?'触':'E'}</kbd>${esc(t)}`:'';this.pr.classList.toggle('on',!!t);}
  toast(t,s=2.6){this.toastEl.textContent=t;this.toastEl.classList.add('on');clearTimeout(this._tt);this._tt=setTimeout(()=>this.toastEl.classList.remove('on'),s*1000);}
  bossBar(name,k){this.boss.classList.toggle('on',k!==undefined&&k!==null);if(k!=null){this.boss.firstChild.textContent=name;this.boss.querySelector('i').style.width=Math.max(0,k*100)+'%';}}
  flute(s){this.fl.classList.toggle('on',!!s);if(!s)return;const y=206-s.pitch*192,q=k=>this.fl.querySelector(k);q('.ph').setAttribute('cy',y);const b=q('.bt');b.setAttribute('cy',y);const tn=q('.tone');tn.style.display=s.res?'':'none';q('.still').style.display=s.res?'none':'';
    if(s.res){tn.setAttribute('transform',`translate(0 ${206-s.res.tone*192})`);tn.style.opacity=Math.max(0,.75-Math.abs(s.beat)*2.2);const w=Math.abs(Math.sin(this.G.time*Math.min(26,Math.abs(s.beat)*70)));b.setAttribute('r',Math.abs(s.beat)<.028?12+s.hold*26:10+w*16);b.style.opacity=Math.abs(s.beat)<.028?1:.7;q('.cap').textContent=Math.abs(s.beat)<.028?'うなりが止まった':s.beat>0?'うなり … 高い':'うなり … 低い';}
    else{b.setAttribute('r',10);b.style.opacity=.3;const d=s.pitch-.5;q('.cap').textContent=this.G.zone.noTide?'':Math.abs(d)<.08?'潮は止まる':d>0?'西が満ち 東が引く':'西が引き 東が満ちる';}}
  /** 会話。say('名前','文' または ['文',...],{mood}) を await */
  async say(name,lines,o={}){const G=this.G;for(const l of[].concat(lines)){this.dlg.classList.add('on');this.dlg.classList.toggle('narr',!name);this.dlg.querySelector('.nm').textContent=name||'';const tx=this.dlg.querySelector('.tx');this.dlg.classList.remove('wait');G.input.eat('act','attack','jump');let n=0,acc=0;const a=G.actors?.[name];a?.fig?.express?.(o.mood||'calm');
      await G.until(dt=>{acc+=dt*(this.speed||34);while(n<l.length&&acc>=1){n++;acc-=/[。、!?…]/.test(l[n-1])?5:1;if(n%2)G.audio.sfx('talk',{p:VOICE[name]||400});}tx.innerHTML=esc(l.slice(0,n))+`<u>${esc(l.slice(n))}</u>`;if(a?.fig)a.fig.talkT=n<l.length?.1:0;if(this.auto)return n>=l.length&&(this._a=(this._a||0)+dt)>(this.auto)&&!(this._a=0);if(G.input.hit('act')||G.input.hit('attack')||G.input.hit('jump')){G.input.eat('act','attack','jump');if(n<l.length)n=l.length;else return true;}this.dlg.classList.toggle('wait',n>=l.length);return false;});G.audio.sfx('click');}
    this.dlg.classList.remove('on');}
  /** 選択肢。番号を返す */
  async choice(q,opts){const c=this.dlg.querySelector('.ch');this.dlg.classList.add('on');this.dlg.querySelector('.nm').textContent='';this.dlg.querySelector('.tx').textContent=q||'';let sel=0,done=-1;c.innerHTML='';const bs=opts.map((o,i)=>{const b=$('button','',c);b.textContent=o;b.onpointerup=e=>{e.stopPropagation();done=i;};return b;});const I=this.G.input;I.eat('act','attack','jump');let py=0;document.exitPointerLock?.();await this.G.until(()=>{const y=Math.abs(I.move.y)>.5?Math.sign(I.move.y):0;if(y&&y!==py){sel=(sel+y+opts.length)%opts.length;this.G.audio.sfx('click');}py=y;bs.forEach((b,i)=>b.classList.toggle('sel',i===sel));if(I.hit('act')||I.hit('jump'))done=sel;if(this.auto)done=0;return done>=0;});I.eat('act','attack','jump');c.innerHTML='';this.dlg.classList.remove('on');this.G.audio.sfx('click');return done;}
  /** 章の題など中央の札 */
  async title(a,b='',s=3){this.card.innerHTML=`<h2>${esc(a)}</h2><p>${esc(b)}</p>`;this.card.classList.add('on');await this.G.wait(s);this.card.classList.remove('on');}
  bars(v){this.bar.classList.toggle('on',v);this.hud.classList.toggle('dim',v);}
  fade(v,s=.4,color='#10182a'){this.fd.style.transition=`opacity ${s}s`;this.fd.style.background=color;this.fd.style.opacity=v?1:0;}
}
