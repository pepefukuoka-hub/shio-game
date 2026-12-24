// キーボード・マウス・ゲームパッド・タッチを1つの状態にまとめる
// down(名)=押している / hit(名)=この刻みで押した / up(名)=離した。名: jump roll attack guard focus act flute tool pause map up down
const KEY={Space:'jump',ShiftLeft:'roll',ShiftRight:'roll',KeyJ:'attack',KeyK:'guard',KeyQ:'focus',KeyL:'focus',KeyE:'act',Enter:'act',KeyF:'flute',KeyR:'tool',KeyT:'swap',Escape:'pause',KeyM:'map'};
const PAD={0:'act',1:'roll',2:'attack',3:'jump',4:'focus',5:'guard',6:'flute',7:'tool',8:'map',9:'pause',12:'swap'};
export class Input{
  constructor(el){this.el=el;this.held=new Map();this.now={};this.prev={};this.queued=new Set();this.keys=new Set();this.touch={x:0,y:0};this.look={x:0,y:0};this.isTouch=matchMedia('(pointer:coarse)').matches;this.pad={x:0,y:0};this.locked=false;
    addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();if(e.repeat)return;this.keys.add(e.code);if(KEY[e.code])this.press(KEY[e.code],e.code);});
    addEventListener('keyup',e=>{this.keys.delete(e.code);if(KEY[e.code])this.release(KEY[e.code],e.code);});
    addEventListener('blur',()=>{this.keys.clear();this.held.clear();this.touch.x=this.touch.y=0;});
    let drag=null;
    el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){if(document.pointerLockElement!==el&&this.wantLock)el.requestPointerLock?.()?.catch?.(()=>{});this.press(e.button===2?'guard':e.button===1?'focus':'attack','m'+e.button);}else drag={id:e.pointerId,x:e.clientX,y:e.clientY};});
    addEventListener('pointerup',e=>{if(e.pointerType==='mouse'){this.release('guard','m2');this.release('focus','m1');this.release('attack','m0');}if(drag?.id===e.pointerId)drag=null;});
    addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)drag=null;});
    addEventListener('pointermove',e=>{if(document.pointerLockElement===el){this.look.x+=e.movementX*.0026;this.look.y+=e.movementY*.0022;}else if(drag?.id===e.pointerId){this.look.x+=(e.clientX-drag.x)*.006;this.look.y+=(e.clientY-drag.y)*.005;drag.x=e.clientX;drag.y=e.clientY;}});
    el.addEventListener('contextmenu',e=>e.preventDefault());}
  press(n,src='t'){if(!this.held.has(n))this.held.set(n,new Set());this.held.get(n).add(src);this.queued.add(n);}
  release(n,src='t'){this.held.get(n)?.delete(src);}
  poll(){const k=this.keys;let x=(k.has('KeyD')||k.has('ArrowRight')?1:0)-(k.has('KeyA')||k.has('ArrowLeft')?1:0),y=(k.has('KeyS')||k.has('ArrowDown')?1:0)-(k.has('KeyW')||k.has('ArrowUp')?1:0);
    const gp=[...(navigator.getGamepads?.()||[])].find(Boolean);
    if(gp){const d=v=>Math.abs(v)<.16?0:v;x+=d(gp.axes[0]);y+=d(gp.axes[1]);this.look.x+=d(gp.axes[2]||0)*.05;this.look.y+=d(gp.axes[3]||0)*.035;for(const i in PAD){const b=gp.buttons[i]?.pressed,h=this.held.get(PAD[i])?.has('g'+i);if(b&&!h)this.press(PAD[i],'g'+i);else if(!b&&h)this.release(PAD[i],'g'+i);}}
    x+=this.touch.x;y+=this.touch.y;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}this.move={x,y,len:Math.min(1,l)};
    this.prev=this.now;this.now={};for(const[n,s]of this.held)if(s.size)this.now[n]=true;for(const n of this.queued)this.now[n]=true;this.hits=this.queued;this.queued=new Set();}
  down(n){return!!this.now[n];} hit(n){return this.hits.has(n);} up(n){return!!this.prev[n]&&!this.now[n];}
  /** 使った入力を消す(会話の決定が攻撃に化けないように) */
  eat(...n){for(const i of n)this.hits.delete(i);}
  takeLook(){const l={x:this.look.x,y:this.look.y};this.look.x=this.look.y=0;return l;}
}
