// 音。笛(ユルブエ)は芯、曲は music.js、効果音は sfx.js が受け持つ
import {SFX} from './sfx.js';import {Music} from './music.js';
export class Audio{
  constructor(G){this.G=G;this.ctx=null;this.vol={bgm:.7,se:.8};const go=()=>this.unlock();for(const e of['pointerup','keydown','touchend'])addEventListener(e,go);document.addEventListener('visibilitychange',()=>{if(!this.ctx)return;document.hidden?this.ctx.suspend():this.ctx.resume();});}
  unlock(){if(!this.ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.ctx=new A();this.master=c.createGain();this.comp=c.createDynamicsCompressor();this.comp.threshold.value=-14;this.master.connect(this.comp).connect(c.destination);this.bgm=c.createGain();this.se=c.createGain();
      const len=c.sampleRate*2.2,b=c.createBuffer(2,len,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}this.rev=c.createConvolver();this.rev.buffer=b;const rg=c.createGain();rg.gain.value=.5;this.rev.connect(rg).connect(this.master);
      this.bgm.connect(this.master);this.se.connect(this.master);this.bgmSend=c.createGain();this.bgmSend.gain.value=.35;this.bgm.connect(this.bgmSend).connect(this.rev);this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const n=this.noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;this.setVol();this.mus=new Music(this);if(this.want)this.mus.play(this.want);}
    if(this.ctx.state!=='running'&&!document.hidden)this.ctx.resume().catch(()=>{});}
  setVol(b=this.vol.bgm,s=this.vol.se){this.vol={bgm:b,se:s};if(this.ctx){this.bgm.gain.value=b;this.se.gain.value=s;}}
  sfx(n,o={}){if(!this.ctx||this.ctx.state!=='running')return;try{(SFX[n]||SFX.click)?.(this,this.ctx.currentTime,o);}catch(e){console.warn('sfx',n,e);}}
  /** 曲名: title irihama umi kanna ro tomyo tou shizume tatakai nushi arashi gasso owari null */
  music(n,o){if(this.want===n)return;this.want=n;this.mus?.play(n,o);}
  static freq(p){return 261.6*Math.pow(2,p*1.25);}
  fluteOn(){if(!this.ctx||this.fl)return;const c=this.ctx,t=c.currentTime,g=c.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.24,t+.08);const o=c.createOscillator(),o2=c.createOscillator(),g2=c.createGain(),n=c.createBufferSource(),bp=c.createBiquadFilter(),ng=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();o.type='sine';o2.type='triangle';g2.gain.value=.16;lfo.frequency.value=4.7;lg.gain.value=3;lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);n.buffer=this.noise;n.loop=true;bp.type='bandpass';bp.Q.value=2.5;ng.gain.value=.09;o.connect(g);o2.connect(g2).connect(g);n.connect(bp).connect(ng).connect(g);
    const r=c.createOscillator(),rg=c.createGain();r.type='sine';rg.gain.value=0;r.connect(rg);rg.connect(this.se);rg.connect(this.rev);g.connect(this.se);g.connect(this.rev);for(const x of[o,o2,n,lfo,r])x.start();this.fl={g,o,o2,bp,r,rg,all:[o,o2,n,lfo,r]};this.bgm.gain.setTargetAtTime(this.vol.bgm*.3,t,.3);}
  /** p:笛の高さ tone:相手の音(あれば、うなりが実際に聞こえる) */
  flutePitch(p,tone){if(!this.fl)return;const f=Audio.freq(p),t=this.ctx.currentTime,s=this.fl;for(const x of[s.o,s.o2])x.frequency.setTargetAtTime(f,t,.03);s.bp.frequency.setTargetAtTime(f*2,t,.03);if(tone!==null&&tone!==undefined)s.r.frequency.setTargetAtTime(Audio.freq(tone),t,.02);s.rg.gain.setTargetAtTime(tone!=null?.2:0,t,.08);}
  fluteOff(){const s=this.fl;if(!s)return;this.fl=null;const t=this.ctx.currentTime;s.g.gain.cancelScheduledValues(t);s.g.gain.setTargetAtTime(0,t,.09);s.rg.gain.setTargetAtTime(0,t,.09);for(const x of s.all)x.stop(t+.7);this.bgm.gain.setTargetAtTime(this.vol.bgm,t+.2,.5);}
}
