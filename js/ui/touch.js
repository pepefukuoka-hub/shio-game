// スマホの操作。左=触れた所に出るスティック、右=視点(input.js)とボタン。笛の間は縦の帯になる
import {$,esc} from './menu.js';
const BT=[['attack','叩く'],['roll','転がる'],['jump','跳ぶ'],['guard','受ける'],['focus','見すえ'],['tool','道具'],['swap','替える'],['flute','笛'],['act','話す'],['map','海図'],['pause','休む']],R=54;
export class Touch{
  constructor(G,ui){this.G=G;this.ui=ui;const el=this.el=$('div','touch');ui.root.insertBefore(el,ui.dlg);this.ptr=new Map();this.b={};this.want=.5;this.latch=false;
    this.zone=$('div','zone',el);this.stick=$('div','stick',el,'<i></i>');this.knob=this.stick.firstChild;this.band=$('div','band',el);
    for(const[n,t]of BT){const e=this.b[n]=$('button','tb b-'+n,el,`<svg viewBox="-50 -50 100 100"><path d="M0-48 42-24V24L0 48-42 24V-24Z"/></svg><span>${t}</span>`);e.tabIndex=-1;e.dataset.n=n;}
    this.stop=$('button','tb b-stop',el,'<svg viewBox="-50 -50 100 100"><path d="M0-48 42-24V24L0 48-42 24V-24Z"/></svg><span>やめる</span>');
    el.addEventListener('pointerdown',e=>this.start(e));el.addEventListener('contextmenu',e=>e.preventDefault());
    addEventListener('pointermove',e=>this.ptr.get(e.pointerId)?.move?.(e));const end=e=>{const p=this.ptr.get(e.pointerId);if(p){this.ptr.delete(e.pointerId);p.end?.(e.type!=='pointerup');}};for(const n of['pointerup','pointercancel'])addEventListener(n,end);
    G.input.onReset=()=>this.clear();G.input.pre.push(()=>this.pre());}
  /** 全部の指を離したことにする */
  clear(){for(const[k,p]of[...this.ptr]){this.ptr.delete(k);p.end?.(true);}this.stopFlute();const t=this.G.input.touch;t.x=t.y=0;this.stick.classList.remove('on');}
  start(e){if(e.pointerType==='mouse'&&e.button)return;e.preventDefault();const G=this.G,I=G.input,b=e.target.closest('.tb'),id=e.pointerId;G.audio.unlock();if(this.ptr.has(id))return;
    if(this.mode==='flute'&&(!b||b!==this.stop)){if(e.target===this.zone)this.ptr.set(id,this.looker(e));else this.ptr.set(id,this.slider(e));return;}
    if(b===this.stop){this.stopFlute();return;}
    if(b){const n=b.dataset.n;b.classList.add('on');if(n==='flute'){this.ptr.set(id,this.flutePress(e,b));return;}I.press(n,'b'+n);let ox=e.clientX,oy=e.clientY,far=false;
      this.ptr.set(id,{move:q=>{const dx=q.clientX-ox,dy=q.clientY-oy;if(!far&&Math.hypot(dx,dy)<16)return;if(far)I.drag(dx,dy);far=true;ox=q.clientX;oy=q.clientY;},end:()=>{b.classList.remove('on');I.release(n,'b'+n);}});return;}
    if(e.target===this.zone&&![...this.ptr.values()].some(p=>p.stick))this.ptr.set(id,this.stickPress(e));}
  stickPress(e){const I=this.G.input,st=this.stick;let bx=Math.max(R+6,e.clientX),by=Math.min(innerHeight-R-6,e.clientY);const put=()=>{st.style.left=bx+'px';st.style.top=by+'px';},move=q=>{let x=q.clientX-bx,y=q.clientY-by,l=Math.hypot(x,y);if(l>R*1.5){const k=(l-R*1.5)/l;bx+=x*k;by+=y*k;x-=x*k;y-=y*k;l=R*1.5;put();}const m=Math.min(1,Math.max(0,l/R-.14)/.8),u=l||1;I.touch.x=x/u*m;I.touch.y=y/u*m;const v=Math.min(R,l)/u;this.knob.style.transform=`translate(${x*v}px,${y*v}px)`;};
    st.classList.add('on');put();move(e);return{stick:true,move,end:()=>{I.touch.x=I.touch.y=0;st.classList.remove('on');st.style.left=st.style.top='';this.knob.style.transform='';}};}
  looker(e){let x=e.clientX,y=e.clientY;return{move:q=>{this.G.input.drag(q.clientX-x,q.clientY-y);x=q.clientX;y=q.clientY;}};}
  // 笛: 押したままなぞる。ちょんと触れて離したときは吹き続け、帯をなぞって「やめる」で終わる
  flutePress(e,b){const I=this.G.input,y0=e.clientY,t0=performance.now();this.want=.5;this.latch=true;this.wait=.3;I.press('flute','bf');const dn=Math.min(120,innerHeight-y0-14);let moved=false;
    return{move:q=>{const d=q.clientY-y0;if(Math.abs(d)>10)moved=true;if(moved)this.want=Math.max(0,Math.min(1,.5-d/(d>0?dn:120)*.5));},end:c=>{b.classList.remove('on');if(c||moved||performance.now()-t0>380)this.stopFlute();}};}
  slider(e){const mv=q=>{const r=this.ui.fl.querySelector('svg').getBoundingClientRect();this.want=Math.max(0,Math.min(1,(206-(q.clientY-r.top)/r.height*220)/192));};mv(e);return{move:mv};}
  stopFlute(){if(!this.latch)return;this.latch=false;const t=this.G.input.touch;t.y=0;this.G.input.release('flute','bf');}
  pre(){const G=this.G,P=G.player,I=G.input;if(!P)return;const show=I.device==='touch'&&this.ui.playing&&P.state!=='down';if(show!==this.vis){this.vis=show;this.el.classList.toggle('show',show);if(!show&&this.ptr.size+this.latch)this.clear();}if(!show)return;
    const md=['boat','flute','swim'].includes(P.state)?P.state:'walk';if(md!==this.mode){if(md==='flute')for(const[k,p]of[...this.ptr])if(p.stick){this.ptr.delete(k);p.end();}this.mode=md;this.el.dataset.mode=md;}
    if(this.latch){if(md==='flute'){this.wait=0;I.touch.x=0;I.touch.y=Math.max(-1,Math.min(1,(P.pitch-this.want)*45));}else if((this.wait-=1/60)<0)this.stopFlute();}
    if((this.n=(this.n||0)+1)%6)return;const free=['move','guard'].includes(P.state)&&P.grounded&&!P.lock,fight=/^(attack|charge|sweep|hook|parry|roll)/.test(P.state),B=this.b,dim=(n,v)=>B[n].classList.toggle('dim',!!v),txt=(n,t)=>{const s=B[n].lastChild;if(s._t!==t){s._t=t;s.innerHTML=t;}},near=G.near,lb=near?(typeof near.label==='function'?near.label():near.label)||'使う':'話す';
    const boat=md==='boat';dim('attack',!free&&!fight);const soft=free||fight;dim('jump',!soft);dim('guard',!soft);dim('flute',!soft||!P.hasFlute);dim('tool',!soft);dim('focus',!P.focus&&!P.findFocus());dim('act',!boat&&!near);B.act.classList.toggle('hot',!!near);dim('roll',!boat&&!free&&!fight);
    B.flute.classList.toggle('no',!P.hasFlute);B.swap.classList.toggle('no',this.ui.toolList().length<2);
    txt('roll',boat?'強くこぐ':'転がる');txt('act',boat?'降りる':lb.length<4?esc(lb):'使う');txt('focus',P.focus?'はずす':'見すえ');const t=this.ui.tool(P.tool);txt('tool',this.ui.icon(P.tool||'kagi',t.name)+esc(t.short||t.name));}
}
