// 音のまとめ役。笛(ユルブエ)はここ、曲は music.js、効果音は sfx.js、環境音は ambient.js
import {SFX,LEVEL} from './sfx.js';import {Music} from './music.js';import {setAmbient} from './ambient.js';
export class Audio{
  constructor(G){this.G=G;this.ctx=null;this.vol={bgm:.7,se:.8};this.mus=new Music(this);
    // G.audio.music('umi') のほか G.audio.music.layer('tatakai',.5) G.audio.music.join(2) とも書ける
    this.music=Object.assign(this.music.bind(this),{layer:(n,v)=>this.layer(n,v),join:(i,on)=>this.join(i,on)});
    const go=()=>this.unlock();for(const e of['pointerup','keydown','touchend'])addEventListener(e,go);
    // iOS は電話などで interrupted になる。戻った時と、次に触れた時の両方で起こす
    document.addEventListener('visibilitychange',()=>{if(!this.ctx)return;document.hidden?this.ctx.suspend().catch(()=>{}):this.wake();});for(const e of['pageshow','focus'])addEventListener(e,()=>this.wake());}
  wake(){const c=this.ctx;if(c&&c.state!=='running'&&c.state!=='closed'&&!document.hidden)c.resume().catch(()=>{});}
  unlock(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C();this.build(c);c.onstatechange=()=>{if(c.state==='interrupted')this.wake();};}
    const c=this.ctx;if(c.state!=='running')this.wake();else if(!document.hidden){ // running なのに時計が止まる iOS の不具合：一度止めて起こす
      const w=performance.now(),k=this._ck;if(k&&w-k.w>1500&&c.currentTime===k.t)c.suspend().then(()=>c.resume()).catch(()=>{});if(!k||w-k.w>1500)this._ck={w,t:c.currentTime};}}
  /** 音の通り道を組む。bgmIn→笛の間の控えめ(duck)→bgm→master→おさえ→割れ止め */
  build(c,timer=true){this.ctx=c;const G=(v=1)=>{const g=c.createGain();g.gain.value=v;return g;};this.master=G(.9);this.comp=c.createDynamicsCompressor();const k=this.comp;k.threshold.value=-9;k.knee.value=6;k.ratio.value=8;k.attack.value=.004;k.release.value=.2;this.post=G(.8);this.clip=c.createWaveShaper();
    // .7 まではそのまま、上はなだらかに .97 へ寄せる。どれだけ重なっても 1 を超えない
    const n=4097,cv=new Float32Array(n),R=4;for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*R,a=Math.abs(x);cv[i]=Math.sign(x)*(a<.7?a:.7+.27*Math.tanh((a-.7)/.27));}this.clip.curve=cv;const inv=G(1/R);this.master.connect(k).connect(this.post).connect(inv).connect(this.clip).connect(c.destination);
    this.bgm=G();this.se=G();this.duck=G();this.bgmIn=G();this.bgmIn.connect(this.duck).connect(this.bgm).connect(this.master);this.se.connect(this.master);
    const len=Math.floor(c.sampleRate*2.2),b=c.createBuffer(2,len,c.sampleRate);for(let q=0;q<2;q++){const d=b.getChannelData(q);let l=0;for(let i=0;i<len;i++){const x=i/len;l+=((Math.random()*2-1)-l)*(.85-.6*x);d[i]=l*Math.pow(1-x,2.6)*Math.min(1,i/300);}}
    this.conv=c.createConvolver();this.conv.buffer=b;this.rev=G();this.rev.connect(this.conv);this.bgmSend=G(.35);this.bgm.connect(this.bgmSend).connect(this.conv); // rev は効果音と笛の響きの入口
    this.conv.connect(G(.55)).connect(this.master);
    this.amb=G();this.amb.connect(this.se);
    this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const nd=this.noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    this.setVol();this.mus.attach(c,timer);if(this.ambWant)setAmbient(this,...this.ambWant);}
  setVol(b=this.vol.bgm,s=this.vol.se){this.vol={bgm:b,se:s};if(this.ctx){this.bgm.gain.value=b;this.se.gain.value=s;this.rev.gain.value=s;}}
  /** 効果音。o.v 大きさ(1 が普通)、talk は o.p 声の高さ */
  sfx(n,o={}){const c=this.ctx;if(!c||(c.state!=='running'&&!this.test))return;const t=c.currentTime,L=this._last||={};if(!SFX[n]){console.warn('効果音がない',n);n='click';}if(t-(L[n]??-1)<.03)return;L[n]=t; // 同じ音の同時鳴りは一つに
    try{const g=c.createGain(),r=c.createGain();g.gain.value=r.gain.value=(o.v??1)*(LEVEL[n]??1);g.connect(this.se);r.connect(this.rev);this.out=g;this.outRev=r;SFX[n](this,t,o);}catch(e){console.warn('sfx',n,e);}}
  /** 曲名: title irihama umi kanna ro tomyo tou shizume tatakai nushi arashi gasso owari null。o.fade 秒、gasso は o.all で全員から始める */
  music(n,o){n??=null;if(this.want===n)return;this.want=n;this.mus.play(n,o);}
  /** 'tatakai' 0..1：どの曲にも戦いの打楽器を重ねる */
  layer(n,v){this.mus.layer(n,v);}
  /** 合奏に一人加える 0 入浜 1 鉄穴 2 灯明 3 沈め 4 潮堰。null で全員はずす */
  join(i,on){this.mus.join(i,on);}
  /** 環境音: nami kaze mushi ro。'nami+mushi' で重ね、null で消す */
  ambient(n,vol=1){this.ambWant=[n,vol];if(this.ctx)setAmbient(this,n,vol);}
  static freq(p){return 261.6*Math.pow(2,p*1.25);}
  fluteOn(){if(!this.ctx||this.fl)return;const c=this.ctx,t=c.currentTime,g=c.createGain();g.gain.value=0;g.gain.setTargetAtTime(.24,t,.035);const o=c.createOscillator(),o2=c.createOscillator(),g2=c.createGain(),n=c.createBufferSource(),bp=c.createBiquadFilter(),ng=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();o.type='sine';o2.type='triangle';g2.gain.value=.16;lfo.frequency.value=4.7;lg.gain.value=3;lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);n.buffer=this.noise;n.loop=true;bp.type='bandpass';bp.Q.value=2.5;ng.gain.value=.09;o.connect(g);o2.connect(g2).connect(g);n.connect(bp).connect(ng).connect(g);
    const r=c.createOscillator(),rg=c.createGain();r.type='sine';rg.gain.value=0;r.connect(rg);rg.connect(this.se);rg.connect(this.rev);g.connect(this.se);g.connect(this.rev);for(const x of[o,o2,n,lfo,r])x.start();this.fl={g,o,o2,bp,r,rg,all:[o,o2,n,lfo,r]};this.duck.gain.cancelScheduledValues(t);this.duck.gain.setTargetAtTime(.3,t,.3);}
  /** p:笛の高さ tone:相手の音(あれば、うなりが実際に聞こえる) */
  flutePitch(p,tone){if(!this.fl)return;const f=Audio.freq(p),t=this.ctx.currentTime,s=this.fl;for(const x of[s.o,s.o2])x.frequency.setTargetAtTime(f,t,.03);s.bp.frequency.setTargetAtTime(f*2,t,.03);if(tone!==null&&tone!==undefined)s.r.frequency.setTargetAtTime(Audio.freq(tone),t,.02);s.rg.gain.setTargetAtTime(tone!=null?.2:0,t,.08);}
  fluteOff(){const s=this.fl;if(!s)return;this.fl=null;const t=this.ctx.currentTime;s.g.gain.setTargetAtTime(0,t,.09);s.rg.gain.setTargetAtTime(0,t,.09);for(const x of s.all)x.stop(t+.9);s.o.onended=()=>{s.g.disconnect();s.rg.disconnect();};this.duck.gain.cancelScheduledValues(t);this.duck.gain.setTargetAtTime(1,t+.2,.5);}
}
