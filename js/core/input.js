// キーボード・マウス・ゲームパッド・タッチを1つの状態にまとめる
// down(名)=押している / hit(名)=この刻みで押した / up(名)=離した。名: jump roll attack guard focus act flute tool swap pause map up down
// device='key'|'pad'|'touch' は最後に使った物。label(名) はその物での呼び名
const KEY={Space:'jump',ShiftLeft:'roll',ShiftRight:'roll',KeyJ:'attack',KeyK:'guard',KeyQ:'focus',KeyL:'focus',KeyE:'act',Enter:'act',KeyF:'flute',KeyR:'tool',KeyT:'swap',Escape:'pause',KeyM:'map'};
const PAD={0:'act',1:'roll',2:'attack',3:'jump',4:'focus',5:'guard',6:'flute',7:'tool',8:'map',9:'pause',12:'swap'};
const NAMES={
  key:{act:'E',attack:'クリック',guard:'右クリック',focus:'Q',roll:'Shift',jump:'Space',flute:'F',tool:'R',swap:'T',map:'M',pause:'Esc',move:'WASD',look:'マウス',pitch:'W・S',ok:'E',back:'Esc'},
  touch:{act:'話す・使う',attack:'叩く',guard:'受ける',focus:'見すえ',roll:'転がる',jump:'跳ぶ',flute:'笛',tool:'道具',swap:'替える',map:'海図',pause:'休む',move:'左をなぞる',look:'右をなぞる',pitch:'帯をなぞる',ok:'触れる',back:'戻る'},
  pad:{act:'A',attack:'X',guard:'RB',focus:'LB',roll:'B',jump:'Y',flute:'LT',tool:'RT',swap:'十字上',map:'BACK',pause:'START',move:'左スティック',look:'右スティック',pitch:'左スティック上下',ok:'A',back:'B'}};
const PS={act:'✕',roll:'○',attack:'□',jump:'△',guard:'R1',focus:'L1',flute:'L2',tool:'R2',map:'SHARE',pause:'OPTIONS',ok:'✕',back:'○'},NIN={act:'B',roll:'A',attack:'Y',jump:'X',guard:'R',focus:'L',flute:'ZL',tool:'ZR',map:'−',pause:'＋',ok:'B',back:'A'};
export class Input{
  constructor(el){this.el=el;this.held=new Map();this.now={};this.prev={};this.hits=new Set();this.queued=new Set();this.keys=new Set();this.fresh=new Set();this.gpd={};this.touch={x:0,y:0};this.look={x:0,y:0};this.move={x:0,y:0,len:0};this.pad={x:0,y:0};
    this.device=matchMedia('(pointer:coarse)').matches?'touch':'key';this.padName='';this.sens=1;this.invertY=false;this.menu=false;this.wantLock=false;this.noLock=false;this.pre=[];this.post=[];
    addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();if(e.repeat||e.metaKey||e.ctrlKey)return;this.use('key');this.keys.add(e.code);this.fresh.add(e.code);if(KEY[e.code])this.press(KEY[e.code],e.code);});
    addEventListener('keyup',e=>{this.keys.delete(e.code);if(KEY[e.code])this.release(KEY[e.code],e.code);if(e.key==='Meta')this.keys.clear();});
    addEventListener('blur',()=>this.reset());
    let drag=null,tapT=-1e4;const MB=['attack','focus','guard'];
    // マウスは mousedown で受ける(2つのボタンを同時に押せるように)。指のあとに来るにせの mouse は捨てる
    addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){tapT=performance.now();this.use('touch');}else this.use('key');},true);
    addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')tapT=performance.now();},true);
    el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||drag)return;e.preventDefault();drag={id:e.pointerId,x:e.clientX,y:e.clientY};});
    el.addEventListener('mousedown',e=>{if(performance.now()-tapT<900)return;e.preventDefault();if(this.wantLock&&!this.noLock&&!this.locked){try{const p=el.requestPointerLock?.();p?.catch?.(x=>{if(x?.name!=='SecurityError')this.noLock=true;});if(!el.requestPointerLock)this.noLock=true;}catch{this.noLock=true;}return;}
      if(MB[e.button])this.press(MB[e.button],'m'+e.button);if(!this.locked&&e.button===0)this.mouse=true;});
    addEventListener('mouseup',e=>{if(MB[e.button])this.release(MB[e.button],'m'+e.button);this.mouse=false;});
    const end=e=>{if(drag?.id===e.pointerId)drag=null;};addEventListener('pointerup',end);addEventListener('pointercancel',end);
    addEventListener('mousemove',e=>{if(this.locked||(this.mouse&&this.noLock)){this.look.x+=e.movementX*.0026;this.look.y+=e.movementY*.0022;}});
    addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){this.drag(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;}});
    el.addEventListener('contextmenu',e=>e.preventDefault());}
  get locked(){return document.pointerLockElement===this.el;}
  get isTouch(){return this.device==='touch';}
  use(d){if(this.device===d)return;this.device=d;this.onDevice?.(d);}
  label(n){const p=this.padName,x=this.device==='pad'&&(/054c|playstation|dual/i.test(p)?PS:/057e|nintendo|joy-con/i.test(p)?NIN:null);return x?.[n]||NAMES[this.device][n]||n;}
  /** 画面をなぞった分だけ視点を回す(px) */
  drag(dx,dy){this.look.x+=dx*.006;this.look.y+=dy*.005;}
  press(n,src='t'){if(!this.held.has(n))this.held.set(n,new Set());this.held.get(n).add(src);this.queued.add(n);}
  release(n,src='t'){this.held.get(n)?.delete(src);}
  /** 全部離したことにする */
  reset(){this.keys.clear();this.fresh.clear();this.held.clear();this.queued.clear();this.touch.x=this.touch.y=0;this.onReset?.();}
  poll(){for(const f of this.pre)f();const k={has:c=>this.keys.has(c)||this.fresh.has(c)};let x=(k.has('KeyD')||k.has('ArrowRight')?1:0)-(k.has('KeyA')||k.has('ArrowLeft')?1:0),y=(k.has('KeyS')||k.has('ArrowDown')?1:0)-(k.has('KeyW')||k.has('ArrowUp')?1:0);
    this.fresh.clear();
    const gp=[...(navigator.getGamepads?.()||[])].find(Boolean);
    if(gp){const d=v=>Math.abs(v)<.16?0:v,ax=gp.axes;x+=d(ax[0]);y+=d(ax[1]);this.look.x+=d(ax[2]||0)*.05;this.look.y+=d(ax[3]||0)*.035;if(ax.slice(0,4).some(v=>Math.abs(v)>.35)||gp.buttons.some(b=>b.pressed)){this.padName=gp.id;this.use('pad');}
      for(const i in PAD){const b=!!gp.buttons[i]?.pressed,h=!!this.gpd[i];this.gpd[i]=b;if(b&&!h)this.press(PAD[i],'g'+i);else if(!b&&h)this.release(PAD[i],'g'+i);}if(this.menu){y+=(gp.buttons[13]?.pressed?1:0)-(gp.buttons[12]?.pressed?1:0);x+=(gp.buttons[15]?.pressed?1:0)-(gp.buttons[14]?.pressed?1:0);}}
    x+=this.touch.x;y+=this.touch.y;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}this.move={x,y,len:Math.min(1,l)};
    this.prev=this.now;this.now={};for(const[n,s]of this.held)if(s.size)this.now[n]=true;for(const n of this.queued)this.now[n]=true;this.hits=this.queued;this.queued=new Set();for(const f of this.post)f();}
  down(n){return!!this.now[n];} hit(n){return this.hits.has(n);} up(n){return!!this.prev[n]&&!this.now[n];}
  /** 使った入力を消す(会話の決定が攻撃に化けないように) */
  eat(...n){for(const i of n)this.hits.delete(i);}
  takeLook(){const s=this.menu?0:this.sens,l={x:this.look.x*s,y:this.look.y*s*(this.invertY?-1:1)};this.look.x=this.look.y=0;return l;}
}
