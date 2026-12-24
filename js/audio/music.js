// 曲の演奏。songs.js の譜面を音の列に直し、25ミリ秒ごとに 0.1秒先まで予約して鳴らす
//  A.music('umi') 曲を替える(約1.5秒で重なる)   A.layer('tatakai',0..1) 戦いの打楽器   A.join(0..4) 合奏に一人加える(join(null) で全員はずす)
import {SONGS,Q} from './songs.js';import {Kit,rng} from './inst.js';
export const AHEAD=.1,TICK=25,FADE=1.5;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
/** 潮 x(-1 引き..1 満ち、その土地の側)での各層の大きさ */
export const TIDE={fueE:x=>1.05*(1-sm(-.8,-.05,x)),fue:x=>1.12-.3*sm(-.4,1,x),koto:x=>1.15*sm(-.95,.55,x),arp:x=>1.25*sm(-.9,.6,x),low:x=>1.3*sm(-.8,.6,x),kok:x=>1.1*sm(-.9,.4,x),bell:x=>.25+.75*sm(-1,.4,x),atsu:x=>sm(-.1,.9,x),perc:x=>1.12-.35*sm(-.5,1,x)};
// 層ごとの基本の大きさと左右
const LAY={fue:[1,-.12],fueE:[.9,-.12],koto:[1,.2],arp:[.58,.3],low:[.8,-.05],atsu:[.6,.1],kok:[.95,.14],bell:[.8,-.3],perc:[1.5,0],ftO:[1.1,0],ftS:[1.2,.12],zen:[.6,.1],g0:[.85,-.35],g1:[.75,.35],g2:[.8,-.5],g3:[.75,.2],g4:[.95,0]};
export function parse(s){return s.split('|').map(b=>b.trim().split(/\s+/).map(k=>{const [a,l]=k.split('/');return{r:a==='r',raw:a[0]==='=',n:a==='r'?0:+a.replace('=',''),l:l?+l:1};}));}
export const semi=(S,n)=>{const k=S.length;return S[((n%k)+k)%k]+12*Math.floor(n/k);};
export function chord(c){const m=/^(\d+)(\w)$/.exec(c),r=+m[1];return Q[m[2]].map(i=>i+r-(r>6?24:12));}
/** 譜面 → {ev:[{u,l,lay,ins,m,v}],total,from} */
export function compile(S){
  const ev=[],B=S.bar,R=rng(S.root*31+S.bpm);let u0=0,from=0;const cv=(v,k)=>v[((k%v.length)+v.length)%v.length]+12*Math.floor(k/v.length);
  const mel=(lay,ins,src,oct,v,at)=>{parse(src).forEach((b,bi)=>{let u=0;for(const k of b){if(!k.r){const m=S.root+12*oct+(k.raw?k.n:semi(S.scale,k.n)),ac=u===0?1:u%S.beat===0?.9:.8;ev.push({u:at+bi*B+u,l:k.l,lay,ins,m,v:v*ac,main:1});if(ins==='koto'&&k.l>=4&&lay==='koto')ev.push({u:at+bi*B+u+k.l/2,l:k.l/2,lay,ins,m:m>84?m-12:m+12,v:v*.32,orn:1});}u+=k.l;}});};
  const drum=(lay,pat,at,n,v=1)=>{for(const [k,p0] of Object.entries(pat)){const p=p0.replaceAll('|','');for(let i=0;i<n;i++){const c=p[(at+i)%p.length];if(c!=='.')ev.push({u:at+i,l:1,lay,ins:'drum',k,v:v*({X:1.15,x:.9,i:.45}[c])*(.93+R()*.1)});}}};
  S.form.forEach((f,si)=>{if(si===S.loop)from=u0;const [ph,...tk]=f.split(' '),[line,pr]=S.ph[ph],ch=pr.split(' ').map(chord),n=ch.length*B,o={};let hasF=0;
    for(const t of tk){if(t.includes('=')){const [k,v]=t.split('=');o[k]=v;continue;}const m=/^(\w+)([+-]?)(?::(\w+))?$/.exec(t),oct=m[2]==='+'?1:m[2]==='-'?-1:0;if(m[1]==='fue'&&!m[3])hasF=1;mel(m[1],m[1],m[3]?S.ph[m[3]][0]:line,oct,m[3]?.62:m[1]==='kok'&&tk.includes('fue')?.7:1,u0);}
    if(S.tide&&!hasF)mel('fueE','fue',line,0,.85,u0);                                           // 引き潮で撥弦が消えた時は土笛が旋律を引き取る
    if(S.arp&&o.arp){const P=parse(S.arp[o.arp]);ch.forEach((v,bi)=>{let u=0;for(const k of P[bi%P.length]){if(!k.r){const m=S.root+cv(v,k.n);ev.push({u:u0+bi*B+u,l:k.l+1,lay:'arp',ins:'koto',m,v:(u===0?1:.78)*(.92+R()*.12)});if(u%S.beat===0)ev.push({u:u0+bi*B+u,l:k.l,lay:'atsu',ins:'koto',m:m>80?m-12:m+12,v:.5});}u+=k.l;}});}
    if(o.low){ch.forEach((v,bi)=>{const at=u0+bi*B,L=(u,l,k,g)=>ev.push({u:at+u,l,lay:'low',ins:'low',m:S.root+cv(v,k),v:g});if(o.low==='p'){L(0,B,0,1);L(0,B,1,.6);}else{const P=parse(S.low[o.low]);let u=0;for(const k of P[bi%P.length]){if(!k.r)L(u,k.l,k.n,u===0?1.1:.95);u+=k.l;}}
      ev.push({u:at,l:B,lay:'atsu',ins:'low',m:S.root+v[0]-12,v:.9});});}
    if(o.dr){const [a,b]=o.dr.split('/');drum('perc',S.dr[a],u0,b?n-B:n);if(b)drum('perc',S.dr[b],u0+n-B,B);}
    if(o.v){S.voices.forEach((V,i)=>{const e0=ev.length;mel('g'+i,V.ins,V[ph]||line,V.oct,1,u0);drum('g'+i,V.dr,u0,n,.8);for(let k=e0;k<ev.length;k++)ev[k].lay='g'+i;});
      const P=parse(S.arp[o.v])[0];ch.forEach((v,bi)=>{let u=0;const at=u0+bi*B;for(const k of P){ev.push({u:at+u,l:2,lay:'zen',ins:'koto',m:S.root+cv(v,k.n),v:.7});u+=k.l;}ev.push({u:at,l:B,lay:'zen',ins:'low',m:S.root+v[0],v:.8},{u:at,l:B,lay:'zen',ins:'low',m:S.root+v[1],v:.6},{u:at,l:B,lay:'low',ins:'low',m:S.root+v[0],v:.55},{u:at,l:B,lay:'low',ins:'low',m:S.root+v[1],v:.4});});drum('zen',S.zen,u0,n,.8);}
    // 戦いの層：強い所に大太鼓、間を締太鼓で刻む。遅い曲は刻みを倍にする
    const half=60/S.bpm/S.beat>.3?.5:1;for(let b=0;b<ch.length;b++)for(let u=0;u<B;u+=half){const a=S.acc.includes(u);if(a)ev.push({u:u0+b*B+u,l:1,lay:'ftO',ins:'drum',k:'o',v:u?.85:1.1});if(!a||b%2)ev.push({u:u0+b*B+u,l:1,lay:'ftS',ins:'drum',k:'s',v:a?.9:u%1?.4:.5+.15*((b+u)%3===0)});}
    u0+=n;});
  ev.sort((a,b)=>a.u-b.u);return{ev,total:u0,from};}
const cache={};
class Track{
  constructor(M,name){const c=M.c,S=this.S=SONGS[name];this.M=M;this.name=name;this.p=cache[name]||=compile(S);this.spu=60/S.bpm/S.beat;this.i=0;this.lap=0;this.bus=c.createGain();this.bus.gain.value=0;this.bus.connect(M.A.bgmIn);this.lay={};this.t0=c.currentTime+.07;this.R=rng(7);this.f={a:0,b:0,t:0,d:1};this.jb={};
    for(const e of this.p.ev)if(!this.lay[e.lay]){const g=c.createGain(),v=this.want(e.lay);g.gain.value=v;const pan=c.createStereoPanner?.();if(pan){pan.pan.value=LAY[e.lay][1];g.connect(pan).connect(this.bus);}else g.connect(this.bus);this.lay[e.lay]={g,v};}}
  fade(b,d){const t=this.M.c.currentTime,f=this.f,a=f.a+(f.b-f.a)*cl((t-f.t)/f.d);this.f={a,b,t,d};const g=this.bus.gain;g.cancelScheduledValues(t);g.setValueAtTime(a,t);g.linearRampToValueAtTime(b,t+d);if(!b)this.end=t+d;}
  /** 今あるべき層の大きさ */
  want(l){const M=this.M,S=this.S;let v=LAY[l][0]*(M.user[l]??1)*S.gain;if(S.tide&&TIDE[l])v*=TIDE[l](cl((M.A.G?.tide?.t??0)*S.tide,-1,1));else if(l==='atsu')v*=.45;
    const f=M.user.tatakai||0;if(l==='ftO')v*=sm(0,.6,f);else if(l==='ftS')v*=sm(.25,1,f);else if(l==='zen')v*=M.joined.size===5?1:0;else if(/^g\d/.test(l))v*=M.joined.has(+l[1])?1:0;return v;}
  pump(ahead){const M=this.M,c=M.c,now=c.currentTime,P=this.p;
    for(const l in this.lay){const y=this.lay[l],v=this.want(l);if(Math.abs(v-y.v)>.004||(v===0&&y.v)){y.v=v;y.g.gain.setTargetAtTime(v,now,.3);}}
    if(this.end&&now>this.end+.1)return false;
    for(;;){if(this.i>=P.ev.length){this.i=P.ev.findIndex(e=>e.u>=P.from);this.t0+=(P.total-P.from)*this.spu;this.lap++;}
      const e=P.ev[this.i];let t=this.t0+e.u*this.spu;if(t>=now+ahead)break;if(t<now-.03){this.t0+=now+.03-t;t=now+.03;}  // 処理が詰まった時は曲ごと後ろへずらす
      this.i++;const y=this.lay[e.lay];if(y.v<.012)continue;
      if(/^g\d$|zen/.test(e.lay)){const bar=Math.floor(e.u/this.S.bar)+this.lap*1e4;const k=this.jb[e.lay]??=(this.i<3?bar:bar+(e.u%this.S.bar?1:0));if(bar<k)continue;}       // 合奏は小節の頭から入る
      const at=Math.max(now,t+this.R()*(e.ins==='drum'?.004:.009)),len=e.l*this.spu;M.log?.push({t,at,len,bus:this.name,...e,l:len,units:e.l});
      if(e.ins==='drum')M.kit.drum(e.k,y.g,at,e.v);else M.kit[e.ins](y.g,at,e.m,len,e.v*(.95+this.R()*.08));}
    return true;}
  drop(){this.bus.disconnect();}
}
export class Music{
  constructor(A){this.A=A;this.user={tatakai:0};this.joined=new Set();this.tr=[];}
  /** 音の口が開いた後に一度だけ */
  attach(ctx,timer=true){this.c=ctx;this.kit=new Kit(ctx,this.A.noise);if(timer)this.timer=setInterval(()=>{if(ctx.state==='running')this.pump();},TICK);if(this.name)this.start();}
  play(n,o={}){if(n===undefined)n=null;if(n&&!SONGS[n]){console.warn('曲がない',n);n=null;}this.name=n;this.fd=o.fade??FADE;if(o.all)for(let i=0;i<5;i++)this.joined.add(i);if(this.c)this.start();}
  start(){for(const t of this.tr)if(!t.end)t.fade(0,this.fd??FADE);if(this.name){const t=new Track(this,this.name);t.fade(1,this.tr.length?this.fd:.5);this.tr.push(t);this.pump();}}
  /** 層の大きさ 0..1。'tatakai' は戦いの打楽器、ほかは層の名(fue koto arp low kok bell perc) */
  layer(n,v){this.user[n]=cl(+v||0);}
  /** 合奏に加わる 0 入浜 1 鉄穴 2 灯明 3 沈め 4 潮堰。on=false で抜ける。null で全員はずす */
  join(i,on=true){if(i===null||i===undefined||i<0)this.joined.clear();else on?this.joined.add(+i):this.joined.delete(+i);for(const t of this.tr)for(const k in t.jb)if(k==='zen'?this.joined.size<5:!this.joined.has(+k[1]))delete t.jb[k];}
  pump(ahead=AHEAD){this.tr=this.tr.filter(t=>t.pump(ahead)||(t.drop(),false));}
}
