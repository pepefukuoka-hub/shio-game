// 倒れたとき
import {$,openScreen,buttons} from './menu.js';
/** await overScreen(G) → 'retry' | 'title' */
export function overScreen(G){return new Promise(r=>{const t=document.createElement('div');t.innerHTML=Array.from({length:26},(_,i)=>`<i style="left:${50+(Math.sin(i*7.3)*46)}%;animation-delay:${-(i*.37%5)}s;--s:${3+i%4}px"></i>`).join('');
  const s=openScreen(G,'fallen',{live:true,back:null});t.className='salt';s.el.append(t);const b=$('div','mid',s.el,'<svg viewBox="-60 -66 120 132"><path class="o" d="M0-60 52-30V30L0 60-52 30V-30Z"/><path class="w" d="M-52 6Q-26-6 0 6T52 6V30L0 60-52 30Z"/><path class="k" d="M-6-60 6-34-8-14 10 8"/></svg><h2>潮にほどけた</h2>');
  const end=v=>{s.close();r(v);};buttons(G,s,b,[['もう一度',()=>end('retry')],['タイトルへ',()=>end('title')]]);});}
