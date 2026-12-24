// 効果音(その場で合成)。A.out(その音だけの出口)へ出し、rev を付けた物は響きにも送る
const con=(A,v,rev)=>{v.connect(A.out);if(rev){const s=A.ctx.createGain();s.gain.value=rev;v.connect(s).connect(A.outRev);}};
const E=x=>Math.max(1,x);
/** 雑音：d 秒、f0→f1Hz、鋭さ q、強さ g、立ち上がり a */
function nz(A,t,d,f0,f1,q,g,{type='bandpass',a=.006,rev=0,rate=1}={}){const c=A.ctx,n=c.createBufferSource(),b=c.createBiquadFilter(),v=c.createGain();n.buffer=A.noise;n.loop=true;n.playbackRate.value=rate;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(E(f0),t);b.frequency.exponentialRampToValueAtTime(E(f1),t+d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+Math.min(a,d*.8));v.gain.exponentialRampToValueAtTime(.0008,t+d);n.connect(b).connect(v);con(A,v,rev);n.start(t,Math.random()*1.5);n.stop(t+d+.03);}
/** 音程のある音 */
function tn(A,t,d,f0,f1,g,type='sine',{a=.004,rev=0,vib=0,vf=6}={}){const c=A.ctx,o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.setValueAtTime(E(f0),t);o.frequency.exponentialRampToValueAtTime(E(f1),t+d);if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=vf;lg.gain.value=vib;l.connect(lg).connect(o.detune);l.start(t);l.stop(t+d+.03);}v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+Math.min(a,d*.8));v.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(v);con(A,v,rev);o.start(t);o.stop(t+d+.03);}
/** 固有の高さの束(鉄・石・木) [倍率,秒,強さ] */
const md=(A,t,f,ms,g,rev=0)=>{for(const [r,d,a] of ms)tn(A,t,d,f*r,f*r*.997,g*a,'sine',{rev,a:.002});};
const IRON=[[1,.5,1],[1.62,.42,.8],[2.41,.3,.6],[3.73,.18,.4],[5.2,.1,.25]],WOOD=[[1,.12,1],[2.3,.07,.5],[3.9,.04,.3]],STONE=[[1,.16,1],[1.43,.12,.7],[2.17,.08,.5]],BELL=[[.5,2.6,.35],[1,3.2,1],[1.19,2.4,.4],[2.01,1.8,.4],[2.74,1.1,.3],[4.1,.5,.15]];
const r=(a,b)=>a+Math.random()*(b-a);
const drop=(A,t,f,g)=>tn(A,t,.07,f,f*1.9,g,'sine',{a:.003,rev:.15});
export const SFX={
  click:(A,t)=>md(A,t,1050,WOOD,.12),
  swing:(A,t)=>{const k=r(.92,1.1);nz(A,t,.2,600*k,2700*k,1.6,.34,{a:.07});nz(A,t+.02,.14,1500*k,4200*k,1,.08,{a:.05});},
  swingHeavy:(A,t)=>{nz(A,t,.34,260,1700,1.3,.5,{a:.13});nz(A,t+.05,.24,900,3200,1,.12,{a:.1});tn(A,t,.26,90,150,.14,'sine',{a:.1});},
  hit:(A,t)=>{const k=r(.92,1.08);nz(A,t,.07,3000*k,700,.7,.5,{a:.002});tn(A,t,.12,210*k,70,.45);md(A,t,540*k,WOOD,.18);},
  hitHeavy:(A,t)=>{nz(A,t,.18,2200,240,.6,.55,{a:.002,rev:.12});tn(A,t,.3,165,40,.6);md(A,t,360,WOOD,.26);nz(A,t+.03,.25,500,120,.8,.22,{type:'lowpass'});},
  clang:(A,t)=>{const k=r(.95,1.06);md(A,t,1180*k,IRON,.12,.35);nz(A,t,.03,5200,3000,1,.22,{a:.001});},
  parry:(A,t)=>{md(A,t,930,IRON,.12,.5);md(A,t+.015,1395,IRON,.09,.5);nz(A,t,.05,6500,3200,1,.28,{a:.001});tn(A,t,.12,240,120,.3);nz(A,t+.04,.5,5200,7800,3,.05,{a:.1,rev:.4});},
  block:(A,t)=>{md(A,t,310,WOOD,.36);nz(A,t,.06,1600,600,1,.3,{a:.002});tn(A,t,.12,170,90,.3);},
  hurt:(A,t)=>{tn(A,t,.2,300,115,.2,'sawtooth');nz(A,t,.11,1100,260,.9,.42,{a:.002});tn(A,t,.18,130,55,.4);},
  roll:(A,t)=>{nz(A,t,.32,380,1100,.9,.22,{a:.12});nz(A,t+.17,.1,300,140,.8,.24);},
  jump:(A,t)=>{nz(A,t,.14,500,1500,1,.15,{a:.03});tn(A,t,.1,180,260,.07,'triangle');},
  land:(A,t)=>{nz(A,t,.12,480,130,.7,.36,{a:.003});tn(A,t,.09,110,55,.26);},
  climb:(A,t)=>{nz(A,t,.12,900,420,1.1,.2,{a:.03});nz(A,t+.11,.09,420,200,.9,.2);},
  step:(A,t)=>{const k=r(.8,1.25);nz(A,t,.045,620*k,260,.9,.14,{a:.002});nz(A,t+.03,.05,1900*k,1200,1.4,.035);},
  stepWater:(A,t)=>{const k=r(.85,1.2);nz(A,t,.15,850*k,2100*k,1.1,.14,{a:.02});drop(A,t+.07,r(500,900),.03);},
  splash:(A,t)=>{nz(A,t,.5,2300,420,.6,.34,{a:.01,rev:.12});for(let i=0;i<4;i++)drop(A,t+.14+i*.07+r(0,.03),r(420,1000),.05);},
  splash_big:(A,t)=>{nz(A,t,1.1,1600,180,.5,.5,{type:'lowpass',a:.02,rev:.2});nz(A,t+.08,.9,3400,900,.6,.24,{a:.08,rev:.2});tn(A,t,.4,95,34,.46);for(let i=0;i<8;i++)drop(A,t+.35+i*.08+r(0,.05),r(360,1100),.05);},
  focus:(A,t)=>{tn(A,t,.09,660,990,.1,'triangle');tn(A,t+.05,.12,990,990,.06);},
  charge:(A,t)=>{tn(A,t,.45,170,430,.12,'triangle',{a:.25});nz(A,t,.45,500,2400,3,.1,{a:.3});},
  resonate:(A,t)=>{for(const [i,s] of[0,7,2,9,14].entries())tn(A,t+i*.09,1.7,392*2**(s/12),392*2**(s/12),.11,'sine',{rev:.6,a:.02});tn(A,t,1.6,196,196,.12,'sine',{rev:.4,a:.05,vib:8});},
  get:(A,t)=>{for(const [i,s] of[0,5,3,10,15].entries()){tn(A,t+i*.12,.8,466*2**(s/12),466*2**(s/12),.13,'triangle',{rev:.4});tn(A,t+i*.12,.5,932*2**(s/12),932*2**(s/12),.03);}},
  board:(A,t)=>{md(A,t,190,WOOD,.4);tn(A,t,.18,130,75,.3);nz(A,t+.06,.35,1300,480,.7,.2,{a:.06});SFX.creak(A,t+.12,{k:.5});},
  thud:(A,t)=>{tn(A,t,.24,125,42,.55);nz(A,t,.14,520,140,.7,.4,{type:'lowpass'});md(A,t,210,STONE,.14);},
  open:(A,t)=>{nz(A,t,1.1,190,330,1.1,.45,{a:.15,rev:.15});tn(A,t,1.05,72,54,.24,'triangle',{a:.12});SFX.creak(A,t+.1,{k:.6});SFX.thud(A,t+1.02);},
  door:(A,t)=>{md(A,t,260,WOOD,.3);for(let i=0;i<5;i++)nz(A,t+.05+i*.09,.08,420+i*30,300,2,.22,{a:.02});md(A,t+.55,175,WOOD,.4,.15);nz(A,t+.55,.12,500,160,.8,.3);},
  gate:(A,t)=>{for(let i=0;i<7;i++)md(A,t+i*.17,430+i%2*60,IRON,.06,.2);nz(A,t,1.5,130,260,.9,.45,{type:'lowpass',a:.3,rev:.2});nz(A,t+.5,1.4,900,1900,.6,.2,{a:.7});tn(A,t+1.3,.4,90,40,.5,'sine',{rev:.2});},
  crank:(A,t)=>{for(let i=0;i<3;i++){md(A,t+i*.085,720+i*35,IRON.slice(0,3).map(([a,d,g])=>[a,d*.25,g]),.12);md(A,t+i*.085,300,WOOD,.16);}SFX.creak(A,t,{k:.35});},
  creak:(A,t,{k=1}={})=>{const c=A.ctx,o=c.createOscillator(),b=c.createBiquadFilter(),b2=c.createBiquadFilter(),v=c.createGain(),f=r(58,78);o.type='sawtooth';o.frequency.setValueAtTime(f,t);for(let i=1;i<7;i++)o.frequency.linearRampToValueAtTime(f*r(.75,1.7),t+i*.1);b.type=b2.type='bandpass';b.frequency.value=r(620,820);b.Q.value=6;b2.frequency.value=1500;b2.Q.value=5;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.42*k,t+.12);v.gain.setValueAtTime(.42*k,t+.4);v.gain.linearRampToValueAtTime(0,t+.62);o.connect(b).connect(v);o.connect(b2).connect(v);con(A,v,.12);o.start(t);o.stop(t+.65);},
  crack:(A,t)=>{for(const [d,g] of[[0,.6],[.045,.35],[.11,.45],[.19,.22]]){nz(A,t+d,.06,r(2600,4200),700,.7,g,{a:.001,rev:.15});md(A,t+d,r(480,700),STONE,g*.4);}tn(A,t,.25,140,48,.4);},
  rumble:(A,t)=>{nz(A,t,2.1,75,48,.7,1.1,{type:'lowpass',a:.6});nz(A,t,1.9,210,120,.9,.42,{a:.5});tn(A,t,2,46,38,.3,'triangle',{a:.5,vib:60,vf:9});for(let i=0;i<6;i++)nz(A,t+.3+r(0,1.3),.08,r(300,900),180,1,.13);},
  fire:(A,t)=>{nz(A,t,.8,320,900,.7,.36,{a:.12});nz(A,t,.7,130,90,.7,.35,{type:'lowpass',a:.1});for(let i=0;i<7;i++)nz(A,t+r(.05,.7),.025,r(1800,4800),1200,1.5,r(.08,.24),{a:.001});},
  lamp:(A,t)=>{nz(A,t,.05,4200,1800,1.5,.2,{a:.002});nz(A,t+.06,.4,280,820,.8,.3,{a:.09});for(const [i,s] of[0,7,14].entries())tn(A,t+.12+i*.06,1.1,587*2**(s/12),587*2**(s/12),.05,'sine',{a:.05,rev:.5});},
  wind:(A,t)=>{nz(A,t,1.3,300,900,2,.6,{a:.4,rev:.1});nz(A,t+.1,1,900,2100,2.6,.18,{a:.35});},
  wave:(A,t)=>{nz(A,t,2.2,300,950,.5,.4,{type:'lowpass',a:.8});nz(A,t+.7,1.7,2600,1100,.5,.16,{a:.35});},
  water_up:(A,t)=>{nz(A,t,1.4,220,1300,.9,.36,{a:.6});tn(A,t,1.3,150,330,.1,'sine',{a:.6,rev:.2});for(let i=0;i<7;i++)drop(A,t+.15+i*.15,300+i*75,.05);},
  water_down:(A,t)=>{nz(A,t,1.4,1300,190,.9,.36,{a:.25});tn(A,t,1.3,330,130,.1,'sine',{a:.3,rev:.2});for(let i=0;i<7;i++)tn(A,t+.1+i*.16,.09,760-i*70,420-i*30,.05);},
  bell:(A,t)=>md(A,t,392,BELL,.2,.45),
  drum_hit:(A,t)=>{tn(A,t,.55,150,62,.6,'sine',{rev:.12});tn(A,t,.3,245,170,.2);nz(A,t,.03,1500,400,.7,.4,{a:.001});},
  boss_roar:(A,t)=>{const c=A.ctx,ws=c.createWaveShaper(),b=c.createBiquadFilter(),v=c.createGain(),x=new Float32Array(257);for(let i=0;i<257;i++)x[i]=Math.tanh((i/128-1)*4);ws.curve=x;b.type='lowpass';b.Q.value=2;b.frequency.setValueAtTime(260,t);b.frequency.linearRampToValueAtTime(1300,t+.4);b.frequency.exponentialRampToValueAtTime(180,t+1.7);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.34,t+.18);v.gain.setValueAtTime(.34,t+.8);v.gain.exponentialRampToValueAtTime(.001,t+1.75);
    for(const [f,d] of[[58,0],[61.5,0],[87,.05]]){const o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.8,t);o.frequency.linearRampToValueAtTime(f*1.5,t+.4+d);o.frequency.exponentialRampToValueAtTime(f*.6,t+1.7);l.frequency.value=23+d*90;lg.gain.value=170;l.connect(lg).connect(o.detune);o.connect(ws);o.start(t);l.start(t);o.stop(t+1.8);l.stop(t+1.8);}ws.connect(b).connect(v);con(A,v,.3);nz(A,t,1.5,500,240,.8,.34,{a:.25,rev:.2});},
  ghost:(A,t)=>{for(const [f,g] of[[311,.09],[329,.08],[466,.05]])tn(A,t,1.7,f,f*.84,g,'sine',{a:.6,rev:.7,vib:34,vf:3.7});nz(A,t,1.6,900,480,5,.22,{a:.6,rev:.4});},
  heal:(A,t)=>{for(const [i,s] of[0,4,9,16].entries())tn(A,t+i*.08,1,523*2**(s/12),523*2**(s/12),.09,'sine',{a:.03,rev:.5});nz(A,t,.7,2600,6200,2,.05,{a:.3,rev:.3});},
  save:(A,t)=>{md(A,t,660,WOOD,.12);tn(A,t+.08,.7,587,587,.1,'sine',{rev:.4,a:.01});tn(A,t+.24,1,880,880,.1,'sine',{rev:.4,a:.01});},
  menu_open:(A,t)=>{nz(A,t,.18,900,2600,1.3,.14,{a:.06});md(A,t+.06,720,WOOD,.12);},
  menu_move:(A,t)=>md(A,t,1320,WOOD,.07),
  cancel:(A,t)=>{md(A,t,620,WOOD,.12);md(A,t+.07,440,WOOD,.12);},
  talk:(A,t,o)=>{const p=(o.p||420)*r(.95,1.12);tn(A,t,.05,p,p*.93,.05,'triangle');tn(A,t,.03,p*2.4,p*2.2,.01);},
  die:(A,t)=>{nz(A,t,.6,1500,110,.7,.36,{rev:.15});tn(A,t,.5,290,46,.26,'triangle');tn(A,t+.05,.9,196,98,.1,'sine',{rev:.4});},
  coin:(A,t)=>{md(A,t,1480,IRON.slice(0,3),.07,.2);md(A,t+.08,1975,IRON.slice(0,3),.08,.3);},
};
/** 音ごとの大きさ。tools/test-audio.mjs で測った最大値をもとにそろえた */
export const LEVEL={click:2.56,swing:2.2,swingHeavy:1.79,hit:2.42,hitHeavy:2.51,clang:3.03,parry:2.36,block:2.57,hurt:3.52,roll:2.88,jump:3.54,land:3.41,climb:3.56,step:5.84,stepWater:3.41,splash:3.12,splash_big:2.26,focus:3.5,charge:1.62,resonate:1.07,get:1.93,board:2.57,thud:2.85,open:1.06,door:1.13,gate:1.15,crank:0.99,creak:1.47,crack:1.26,rumble:1.63,fire:3.07,lamp:1.93,wind:2.35,wave:1.93,water_up:1.82,water_down:1.46,bell:1.33,drum_hit:2.18,boss_roar:0.72,ghost:1.41,heal:1.57,save:1.82,menu_open:1.12,menu_move:3.35,cancel:1.18,talk:3.98,die:2.36,coin:1.52};
