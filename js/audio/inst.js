// 楽器の合成。弦をはじく音・打楽器・鈴は最初に鳴らす時だけ波形を計算して使い回し、笛と弓の弦はその場で鳴らす
export const hz=m=>440*2**((m-69)/12);
/** 種を決めた乱数。毎回おなじ音色になる */
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
function norm(d,pk=.9){let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<d.length;i++)d[i]*=pk/m;return d;}
/** はじいた弦：雑音をひと回り分の長さの遅れに通し、回るたびに高い音を削る */
function pluck(sr,midi){const f=hz(midi),R=rng(midi*977),per=sr/f,k=Math.max(0,Math.min(1,(midi-45)/45)),S=.5-.28*k,P=per-S,p0=Math.floor(P),fr=P-p0,T=3.4-1.7*k,g=10**(-3/(f*T)),d=new Float32Array(Math.floor(sr*2.4)),N=Math.ceil(per),ex=new Float32Array(N);
  let lp=0,mean=0;for(let i=0;i<N;i++){lp+=((R()*2-1)-lp)*(.42+.3*k);ex[i]=lp;mean+=lp/N;}const c=Math.max(1,Math.round(N*.17));
  const at=i=>i<0?0:d[i];for(let i=0;i<d.length;i++){let x=i<N?ex[i]-mean:0;if(i>=c&&i-c<N)x-=(ex[i-c]-mean)*.8;const a=at(i-p0)*(1-fr)+at(i-p0-1)*fr,b=at(i-p0-1)*(1-fr)+at(i-p0-2)*fr;d[i]=x+g*((1-S)*a+S*b);}
  const e=sr*.25;for(let i=0;i<e;i++)d[d.length-1-i]*=i/e;return norm(d);}
/** 板・鉄・皮。固有の高さ[Hz,消える秒,強さ]の足し合わせ */
function modal(sr,len,ms,{noise=0,nd=.02,nlp=.5,sweep=0,sd=.05,seed=1}={}){const d=new Float32Array(Math.floor(sr*len)),R=rng(seed);let l=0;
  for(const [f,dc,a] of ms){let ph=0;for(let i=0;i<d.length;i++){const t=i/sr;ph+=2*Math.PI*f*(1+sweep*Math.exp(-t/sd))/sr;d[i]+=Math.sin(ph)*a*Math.exp(-t/dc*3);}}
  for(let i=0;i<d.length;i++){l+=((R()*2-1)-l)*nlp;d[i]+=l*noise*Math.exp(-i/sr/nd);const e=(d.length-i)/(sr*.02);if(e<1)d[i]*=e;if(i<sr*.0008)d[i]*=i/(sr*.0008);}return norm(d);}
const DRUM={
  o:sr=>modal(sr,.9,[[68,.75,1],[112,.42,.55],[171,.25,.34],[236,.14,.2]],{noise:1.5,nd:.012,nlp:.25,sweep:.55,sd:.03,seed:3}),   // 大太鼓
  s:sr=>modal(sr,.24,[[348,.16,1],[561,.11,.6],[812,.07,.4],[1190,.04,.25]],{noise:1.3,nd:.018,nlp:.8,sweep:.18,sd:.012,seed:5}),  // 締太鼓
  k:sr=>modal(sr,.14,[[1130,.09,1],[2480,.05,.5],[3710,.03,.25]],{noise:.4,nd:.003,nlp:.9,seed:7}),                                 // 拍子木
  m:sr=>modal(sr,.26,[[392,.2,1],[655,.09,.35],[1010,.05,.2]],{noise:.5,nd:.005,nlp:.5,sweep:.06,seed:9}),                          // くりぬいた木
  g:sr=>modal(sr,1,[[611,.7,.7],[987,.55,1],[1629,.4,.6],[2703,.25,.45],[3911,.14,.25]],{noise:.6,nd:.004,nlp:.9,seed:11}),          // 鉄を打つ
  n(sr){const d=modal(sr,.5,[[4210,.4,.5],[5330,.45,.5],[6470,.35,.45],[7390,.3,.4]],{noise:.5,nd:.05,nlp:1,seed:13});for(let i=0;i<d.length;i++){const t=i/sr;d[i]*=.35+.65*Math.abs(Math.sin(t*74))*Math.exp(-t*3);}return norm(d);}, // 鈴
  f(sr){const d=new Float32Array(Math.floor(sr*.62)),R=rng(15);let a=0,b=0;for(let i=0;i<d.length;i++){const x=i/d.length;a+=((R()*2-1)-a)*(.05+.16*Math.sin(Math.PI*x));b+=(a-b)*.03;d[i]=(a-b)*Math.sin(Math.PI*x)**1.4;}return norm(d);} // 鞴の息
};
const LV={o:.5,s:.3,k:.2,m:.34,g:.17,n:.17,f:.3};
export class Kit{
  constructor(ctx,noise){this.c=ctx;this.noise=noise;this.b={};
    const w=(...a)=>{const im=new Float32Array(a.length+1);a.forEach((v,i)=>im[i+1]=v);return ctx.createPeriodicWave(new Float32Array(im.length),im);};
    this.wF=w(1,.13,.17,.03,.05,.01);this.wL=w(1,.62,.42,.3,.2,.15,.1,.08,.05,.04);this.wK=w(1,.7,.55,.24,.3,.16,.1,.1,.05);
    this.lfo=ctx.createOscillator();this.lfo.frequency.value=5.1;this.lfo.start();}
  buf(k,mk){let b=this.b[k];if(!b){const d=mk(this.c.sampleRate);b=this.b[k]=this.c.createBuffer(1,d.length,this.c.sampleRate);b.getChannelData(0).set(d);}return b;}
  shot(b,out,t,g,rate=1,end){const s=this.c.createBufferSource(),v=this.c.createGain();s.buffer=b;s.playbackRate.value=rate;v.gain.setValueAtTime(g,t);s.connect(v).connect(out);s.start(t);if(end){v.gain.setTargetAtTime(0,t+end,.18);s.stop(t+end+1);}s.onended=()=>v.disconnect();return s;}
  drum(k,out,t,v){this.shot(this.buf(k,DRUM[k]),out,t,LV[k]*v,k==='o'?1:.985+v*.03);}
  koto(out,t,m,len,v){const q=Math.round(m/2)*2,s=this.shot(this.buf('p'+q,sr=>pluck(sr,q)),out,t,.95*v,1,len+.5),r=2**((m-q)/12);s.playbackRate.setValueAtTime(r*1.006,t);s.playbackRate.setTargetAtTime(r,t+.01,.035);}
  bell(out,t,m,len,v){this.shot(this.buf('bell',sr=>modal(sr,3.2,[[523.25,3,1],[1052,2,.42],[1444,1.3,.3],[2820,.7,.16],[4460,.3,.08]],{noise:.1,nd:.004,seed:21})),out,t,.2*v,2**((m-72)/12));}
  env(v,t,len,g,a,r){v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+Math.min(a,len*.5));v.gain.setTargetAtTime(g*.82,t+a,.4);v.gain.setTargetAtTime(0,t+len,r);return t+len+r*7;}
  osc(w,f,t,end,vib,out){const c=this.c,o=c.createOscillator();o.setPeriodicWave(w);o.frequency.value=f;if(vib){const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(vib,t+.22,.25);this.lfo.connect(g).connect(o.detune);o.onended=()=>{try{this.lfo.disconnect(g);}catch{}out.disconnect();};}else o.onended=()=>o.disconnect();o.connect(out);o.start(t);o.stop(end);return o;}
  /** 土笛：基音の強い丸い音に息の雑音 */
  fue(out,t,m,len,v){const c=this.c,f=hz(m),g=c.createGain(),L=Math.max(.06,len-.03),end=this.env(g,t,L,.15*v,.045,.06);g.connect(out);const o=this.osc(this.wF,f,t,end,len>.45?13:4,g);o.detune.setValueAtTime(len>.7?-70:-25,t);o.detune.setTargetAtTime(0,t,len>.7?.05:.02);
    const n=c.createBufferSource(),b=c.createBiquadFilter(),ng=c.createGain();n.buffer=this.noise;n.loop=true;b.type='bandpass';b.frequency.value=f*2;b.Q.value=1.6;ng.gain.setValueAtTime(.3,t);ng.gain.setTargetAtTime(.07,t+.02,.05);n.connect(b).connect(ng).connect(g);n.start(t,(m*.137)%1);n.stop(end);}
  /** 低い弦(弓)。二本をわずかにずらす */
  low(out,t,m,len,v){const c=this.c,f=hz(m),g=c.createGain(),lp=c.createBiquadFilter(),L=Math.max(.1,len-.02),end=this.env(g,t,L,.15*v,Math.min(.22,len*.3),.13);lp.type='lowpass';lp.Q.value=.5;lp.frequency.setValueAtTime(260+f*1.5,t);lp.frequency.linearRampToValueAtTime(420+f*3,t+Math.min(.6,len*.6));lp.connect(g).connect(out);this.osc(this.wL,f,t,end,0,lp).detune.value=-5;this.osc(this.wL,f,t,end,5,lp).detune.value=5;}
  /** 高めの擦り弦(歌う役) */
  kok(out,t,m,len,v){const c=this.c,f=hz(m),g=c.createGain(),lp=c.createBiquadFilter(),L=Math.max(.08,len-.02),end=this.env(g,t,L,.15*v,Math.min(.1,len*.35),.09);lp.type='lowpass';lp.Q.value=.8;lp.frequency.value=900+f*2.4;lp.connect(g).connect(out);const o=this.osc(this.wK,f,t,end,len>.4?17:6,lp);o.detune.setValueAtTime(-45,t);o.detune.setTargetAtTime(0,t,.035);}
}
