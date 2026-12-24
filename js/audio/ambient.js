// 土地の環境音。nami 波 / kaze 風 / mushi 虫 / ro 炉のうなり。'nami+kaze' のように重ねられる
import {rng} from './inst.js';
const loop=(c,b,out,rate=1)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=rate;s.connect(out);s.start(0,Math.random()*b.duration);return s;};
const flt=(c,type,f,q=.7)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b;};
const gn=(c,v)=>{const g=c.createGain();g.gain.value=v;return g;};
const lfo=(c,f,a,p,type='sine')=>{const o=c.createOscillator(),g=gn(c,a);o.type=type;o.frequency.value=f;o.connect(g).connect(p);o.start();return o;};
function mk(A,k,sec,f){const c=A.ctx;A.ambBuf||={};if(!A.ambBuf[k]){const b=c.createBuffer(1,Math.floor(c.sampleRate*sec),c.sampleRate);f(b.getChannelData(0),c.sampleRate);A.ambBuf[k]=b;}return A.ambBuf[k];}
const chirps=(d,sr)=>{const R=rng(41);for(const [f,rep,n,a,ph] of[[4150,1.1,4,.5,0],[3620,1.65,7,.32,.4],[4870,2.2,2,.28,.9]])for(let t=ph;t<6.4;t+=rep*(rep===2.2?1:.99+R()*.02))for(let k=0;k<n;k++){const s=Math.floor((t+k*.052)*sr),L=Math.floor(.036*sr);for(let i=0;i<L&&s+i<d.length;i++)d[s+i]+=Math.sin(2*Math.PI*f*i/sr)*Math.sin(Math.PI*i/L)**2*a*(.6+.4*k/n);}};
const crackle=(d,sr)=>{const R=rng(43);for(let n=0;n<46;n++){const s=Math.floor(R()*(d.length-sr*.05)),a=.15+R()**3*.8,L=sr*(.004+R()*.012);for(let i=0;i<L*3;i++)d[s+i]+=(R()*2-1)*a*Math.exp(-i/L*2);}};
export const AMB={
  nami(A,o){const c=A.ctx,r=[];for(const [f,rt,sp,g] of[[420,.7,.087,.36],[1150,1,.131,.11]]){const l=flt(c,'lowpass',f),v=gn(c,g*.55);r.push(loop(c,A.noise,l,rt),lfo(c,sp,g*.4,v.gain),lfo(c,sp*.37,f*.35,l.frequency));l.connect(v).connect(o);}return r;},
  kaze(A,o){const c=A.ctx,r=[];for(const [f,sp,g] of[[330,.071,.5],[760,.113,.2]]){const l=flt(c,'bandpass',f,1.7),v=gn(c,g*.55);r.push(loop(c,A.noise,l,.8),lfo(c,sp,g*.42,v.gain),lfo(c,sp*1.7,f*.35,l.frequency));l.connect(v).connect(o);}return r;},
  mushi(A,o){const c=A.ctx,v=gn(c,.09);v.connect(o);return[loop(c,mk(A,'mushi',6.6,chirps),v),lfo(c,.05,.03,v.gain)];},
  ro(A,o){const c=A.ctx,l=flt(c,'lowpass',210),v=gn(c,.6),h=gn(c,.05),k=gn(c,.13);l.connect(v).connect(o);h.connect(o);k.connect(o);const a=c.createOscillator(),b=c.createOscillator();a.type=b.type='triangle';a.frequency.value=73;b.frequency.value=110.6;a.connect(h);b.connect(h);a.start();b.start();return[loop(c,A.noise,l,.6),lfo(c,.33,.16,v.gain),lfo(c,.33,60,l.frequency),a,b,loop(c,mk(A,'ro',5.3,crackle),k)];},
};
const ALIAS={wave:'nami',sea:'nami',wind:'kaze',insect:'mushi',fire:'ro',furnace:'ro','波':'nami','風':'kaze','虫':'mushi','炉':'ro'};
/** 今の環境音を名前の並びに合わせる(1.5秒で移る) */
export function setAmbient(A,names,vol=1){const c=A.ctx,t=c.currentTime,want=new Set((names||'').split(/[+\s,]+/).filter(Boolean).map(n=>ALIAS[n]||n).filter(n=>AMB[n]||console.warn('環境音がない',n)));A.ambOn||={};
  for(const n in A.ambOn)if(!want.has(n)){const s=A.ambOn[n];delete A.ambOn[n];s.g.gain.cancelScheduledValues(t);s.g.gain.setTargetAtTime(0,t,.4);for(const x of s.src)x.stop(t+3);s.src[0].onended=()=>s.g.disconnect();}
  for(const n of want){let s=A.ambOn[n];if(!s){const g=gn(c,0);g.connect(A.amb);s=A.ambOn[n]={g,src:AMB[n](A,g)};}s.g.gain.cancelScheduledValues(t);s.g.gain.setTargetAtTime(vol,t,.5);}}
