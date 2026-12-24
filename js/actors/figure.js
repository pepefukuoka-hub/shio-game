// 人物の体。1人=骨つきメッシュ1枚+輪郭+顔。身長約1.55
import * as THREE from 'three';
import {buildRig,PAL,gradientMap} from '../core/toon.js';
const L=(a,b,k)=>a+(b-a)*k;
/** o: {skin,hair,top,bottom,sash,hairStyle:'short|bun|long|bald|child|topknot', band(鉢巻き色), scale, wide, sleeves:'short|long', coat(長着の丈0..1), beard, hat:'kasa', eye, age:'old', female} */
export class Figure{
  constructor(o={}){this.o=o={skin:PAL.hada,hair:0x2a2426,top:PAL.ai,bottom:PAL.kinari,sash:PAL.wara,hairStyle:'short',scale:1,wide:1,sleeves:'short',coat:.35,...o};const W=o.wide;
    const bones=[{name:'root'},{name:'hip',parent:'root',y:.78},{name:'spine',parent:'hip',y:.1},{name:'chest',parent:'spine',y:.2},{name:'neck',parent:'chest',y:.2},{name:'head',parent:'neck',y:.07},
      {name:'armL',parent:'chest',x:.185*W,y:.13},{name:'foreL',parent:'armL',y:-.24},{name:'handL',parent:'foreL',y:-.23},{name:'armR',parent:'chest',x:-.185*W,y:.13},{name:'foreR',parent:'armR',y:-.24},{name:'handR',parent:'foreR',y:-.23},
      {name:'legL',parent:'hip',x:.09*W,y:-.02},{name:'shinL',parent:'legL',y:-.36},{name:'footL',parent:'shinL',y:-.35},{name:'legR',parent:'hip',x:-.09*W,y:-.02},{name:'shinR',parent:'legR',y:-.36},{name:'footR',parent:'shinR',y:-.35},{name:'tail',parent:'hip',y:.06,z:-.1}];
    const r=buildRig(bones,on=>{
      on('hip').lathe([[.001,-.1],[.125*W,-.08],[.15*W,.02],[.135*W,.12],[.001,.13]],o.bottom,{sz:.8});
      on('spine').cyl(.142*W,.146*W,.075,o.sash,{y:-.02,sz:.82,seg:12});
      on('chest').lathe([[.001,-.2],[.138*W,-.19],[.158*W,-.02],[.165*W,.08],[.12*W,.16],[.05,.195],[.001,.2]],o.top,{sz:.78,seg:14}).box(.035,.3,.012,PAL.kinari,{x:.05,y:.03,z:.124,rz:-.34,rx:-.1}).box(.035,.3,.012,PAL.kinari,{x:-.05,y:.03,z:.127,rz:.34,rx:-.1});
      on('neck').cyl(.046,.052,.12,o.skin,{y:.02});
      if(o.coat){const d=.14+.5*o.coat;on('hip').lathe([[.151*W,.1],[.165*W,0],[(.175+.09*o.coat)*W,-d]],o.top,{sz:.84,seg:14,shade:.3}).lathe([[(.17+.09*o.coat)*W,-d],[.16*W,0]],o.top,{sz:.82,seg:14});}
      const h=on('head');h.sph(.142,o.skin,{y:.12,sy:1.06,sz:.98,seg:18,hs:14,shade:.08}).sph(.026,o.skin,{x:.14,y:.1}).sph(.026,o.skin,{x:-.14,y:.1}).sph(.017,o.skin,{y:.095,z:.142,seg:8});
      const H=o.hair;
      if(o.hairStyle!=='bald'){h.sph(.156,H,{y:.155,z:-.022,sy:.98,seg:16,hs:12});h.sph(.12,H,{y:.09,z:-.062,seg:12});
        for(let i=0;i<5;i++)h.cone(.042,.1,H,{x:(i-2)*.05,y:.215-.012*Math.abs(i-2),z:.112-.012*Math.abs(i-2),rx:2.55,rz:(i-2)*-.22,seg:5});
        if(o.hairStyle==='short')for(let i=0;i<6;i++)h.cone(.045,.13,H,{x:(i-2.5)*.045,y:.05,z:-.13,rx:-2.7,rz:(i-2.5)*.18,seg:5});
        if(o.hairStyle==='bun')h.sph(.066,H,{y:.27,z:-.1}).cyl(.03,.036,.03,PAL.sabi,{y:.23,z:-.09});
        if(o.hairStyle==='topknot')h.capsule(.03,.09,H,{y:.3,z:-.04,rx:1.1});
        if(o.hairStyle==='long')h.capsule(.085,.24,H,{y:-.06,z:-.105,sz:.6});
        if(o.hairStyle==='child')h.sph(.05,H,{x:.14,y:.05,z:-.03}).sph(.05,H,{x:-.14,y:.05,z:-.03}).cone(.03,.09,H,{y:.33,z:-.02});}
      else h.sph(.135,H,{y:.07,z:-.045,sy:.7});
      if(o.beard)h.cone(.07,.2,H,{y:-.03,z:.095,rx:2.95,seg:7}).box(.1,.02,.02,H,{y:.062,z:.142});
      if(o.band!==undefined)h.cyl(.152,.156,.042,o.band,{y:.2,z:-.004,rx:.08,seg:18}).box(.035,.15,.012,o.band,{x:.03,y:.12,z:-.17,rz:.3,rx:.25}).box(.035,.12,.012,o.band,{x:-.03,y:.13,z:-.17,rz:-.4,rx:.3});
      if(o.hat==='kasa')h.cone(.34,.17,PAL.wara,{y:.3,seg:16});
      for(const s of['L','R']){const long=o.sleeves==='long';
        on('arm'+s).sph(.05*W,o.top,{y:-.005}).capsule(.05,.15,o.top,{y:-.1}).cyl(.052,.08,.15,o.top,{y:-.14,seg:10,shade:.25});
        on('fore'+s).capsule(long?.046:.037,.16,long?o.top:o.skin,{y:-.1});if(!long)on('fore'+s).cyl(.041,.041,.06,PAL.kinari,{y:-.17});
        on('hand'+s).sph(.045,o.skin,{y:-.035,sy:1.15,sz:.85}).sph(.018,o.skin,{x:s==='L'?-.03:.03,y:-.025,z:.03});
        on('leg'+s).capsule(.074*W,.24,o.bottom,{y:-.17});on('shin'+s).capsule(.05,.24,o.bottom,{y:-.15}).cyl(.053,.047,.17,PAL.ai,{y:-.21});
        on('foot'+s).box(.085,.045,.2,PAL.kinari,{y:-.03,z:.045}).box(.095,.022,.225,PAL.wara,{y:-.05,z:.045}).box(.09,.012,.03,PAL.sabi,{y:0,z:.05});}
    });
    this.group=r.group;this.b=r.bones;this.mesh=r.mesh;this.group.scale.setScalar(o.scale);
    this.cv=document.createElement('canvas');this.cv.width=this.cv.height=256;this.tex=new THREE.CanvasTexture(this.cv);this.tex.colorSpace=THREE.SRGBColorSpace;
    const fg=new THREE.SphereGeometry(.1465,20,14,Math.PI/2-.95,1.9,.95,1.35);this.face=new THREE.Mesh(fg,new THREE.MeshToonMaterial({map:this.tex,transparent:true,gradientMap,polygonOffset:true,polygonOffsetFactor:-2}));this.face.scale.set(1,1.06,.98);this.face.position.y=.12;this.face.renderOrder=1;this.b.head.add(this.face);
    this.mood='';this.blinkT=2;this.express('calm');this.phase=0;this.t=Math.random()*9;this.pose={};this.talkT=0;}
  /** calm smile angry sad shock closed pain */
  express(m){if(this.mood===m&&!this.redraw)return;this.mood=m;this.redraw=false;this.draw(m,false,0);}
  draw(m,blink,mouth){const c=this.cv.getContext('2d'),o=this.o;c.clearRect(0,0,256,256);c.lineCap='round';c.lineJoin='round';const ink='#241c22',ex=54,ey=106;
    for(const s of[-1,1]){const x=128+s*ex,cl=blink||m==='closed'||m==='pain';c.save();c.translate(x,ey);c.scale(s,1);
      if(cl||m==='smile'&&blink){c.strokeStyle=ink;c.lineWidth=6;c.beginPath();c.arc(0,m==='pain'?0:-5,15,.25,Math.PI-.25);c.stroke();}
      else{const sh=m==='shock'?1.18:m==='sad'?.92:1,hh=(o.age==='old'?13:20)*sh;c.fillStyle='#fbf7ee';c.beginPath();c.ellipse(0,0,17,hh,0,0,7);c.fill();c.fillStyle=o.eye||'#3a2a28';c.beginPath();c.ellipse(-2,2,m==='shock'?7:10.5,Math.min(hh-2,m==='shock'?9:14.5),0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-5,-4,3.6,0,7);c.fill();
        c.strokeStyle=ink;c.lineWidth=6;c.beginPath();c.moveTo(-17,-hh*.45);c.quadraticCurveTo(0,-hh*1.35,19,-hh*.35);c.stroke();if(o.female){c.lineWidth=4;c.beginPath();c.moveTo(18,-hh*.4);c.lineTo(26,-hh*.75);c.stroke();}}
      c.strokeStyle='#'+new THREE.Color(o.hair).getHexString();c.lineWidth=o.age==='old'?9:7;c.beginPath();const a={angry:[-17,-22,20,-40],sad:[-16,-40,20,-28],shock:[-15,-44,18,-46],pain:[-16,-24,20,-38]}[m]||[-16,-33,20,-34];c.moveTo(a[0],a[1]);c.quadraticCurveTo(2,Math.min(a[1],a[3])-5,a[2],a[3]);c.stroke();
      if(o.age==='old'){c.strokeStyle='rgba(90,50,40,.45)';c.lineWidth=3;c.beginPath();c.moveTo(-14,25);c.quadraticCurveTo(4,31,18,22);c.stroke();}
      if(m==='smile'||o.cheek){c.fillStyle='rgba(222,110,90,.30)';c.beginPath();c.ellipse(8,34,15,9,0,0,7);c.fill();}c.restore();}
    c.strokeStyle='#7a3430';c.fillStyle='#7a3430';c.lineWidth=5;c.beginPath();const my=172;
    if(mouth>.1||m==='shock'){c.ellipse(128,my,11+mouth*4,5+mouth*11+(m==='shock'?6:0),0,0,7);c.fill();}
    else if(m==='smile'){c.arc(128,my-14,21,.45,Math.PI-.45);c.stroke();}else if(m==='sad'||m==='pain'){c.arc(128,my+16,18,Math.PI+.6,-.6);c.stroke();}else if(m==='angry'){c.moveTo(114,my+2);c.lineTo(142,my+2);c.stroke();}else{c.moveTo(117,my);c.quadraticCurveTo(128,my+5,139,my);c.stroke();}
    this.tex.needsUpdate=true;}
  /** anim: {speed(m/s), state, k(0..1進み), air, ...} を毎フレーム渡す。関節は目標へ寄せる */
  update(dt,a={}){this.t+=dt;const b=this.b,T={},s=a.speed||0,run=Math.min(1,s/5.2);this.phase+=dt*(s>.1?3.4+s*1.35:0)*(a.back?-1:1);const p=this.phase,S=Math.sin(p),C=Math.cos(p),br=Math.sin(this.t*1.9);
    const set=(n,x,y=0,z=0)=>{T[n]=[x,y,z];};let hy=0,rate=16;
    // 基本: 立つ〜走る
    const w=Math.min(1,s/1.6),am=L(.45,.95,run)*w;
    set('legL',S*am-.12*run,0,.02);set('legR',-S*am-.12*run,0,-.02);set('shinL',(Math.max(0,-C)*1.25*L(.6,1.15,run)+.1)*w+.03);set('shinR',(Math.max(0,C)*1.25*L(.6,1.15,run)+.1)*w+.03);set('footL',-.12*w+Math.max(0,S)*-.2*w);set('footR',-.12*w+Math.max(0,-S)*-.2*w);
    set('armL',-S*am*.85+.05,0,.13+run*.08);set('armR',S*am*.85+.05,0,-.13-run*.08);set('foreL',-.18-run*1.0);set('foreR',-.18-run*1.0);set('handL',0);set('handR',0);
    set('spine',.05+run*.17+br*.008,S*.10*w);set('chest',br*.018,-S*.16*w);set('neck',-.02-run*.08);set('head',-run*.07+br*.008,0);set('hip',0,S*.08*w,0);hy=-Math.abs(C)*.045*w*L(.6,1,run)+br*.003;
    const k=a.k||0,POSE=POSES[a.state];if(POSE){const r=POSE({set,k,t:this.t,a,S,C,T});if(r){hy=r.hy??hy;rate=r.rate??rate;}}
    if(this.extra)this.extra(T,set,dt);
    if(a.look!==undefined&&T.head){T.head[1]+=Math.max(-1,Math.min(1,a.look))*.7;T.neck[1]=(T.neck[1]||0)+Math.max(-1,Math.min(1,a.look))*.3;}
    const e=1-Math.exp(-dt*rate);for(const n in T){const q=b[n].rotation,g=T[n];q.x+=(g[0]-q.x)*e;q.y+=(g[1]-q.y)*e;q.z+=(g[2]-q.z)*e;}
    const h=b.hip.position;h.y+=(.78+hy-h.y)*e;
    this.blinkT-=dt;const bl=this.blinkT<0;if(this.blinkT<-.12)this.blinkT=1.5+Math.random()*4;let mo=0;if(this.talkT>0){this.talkT-=dt;mo=Math.round((.5+.5*Math.sin(this.t*19))*2)/2;}
    const sig=(bl?1:0)+mo*10;if(sig!==this.sig){this.sig=sig;this.draw(this.mood,bl,mo);}}
}
const ease=x=>1-Math.pow(1-x,3);
/** 姿勢の追加はここに足す。set(骨,x,y,z) 腕はx負で前に上がる */
export const POSES={
  attack1:({set,k})=>{const e=ease(Math.min(1,k*2.2));set('chest',.1,L(-.9,.95,e));set('spine',.12,L(-.4,.4,e));set('armR',L(-1.3,-1.15,e),L(.6,-.3,e),L(-1.3,.5,e));set('foreR',-.35);set('armL',-.7,0,.5);set('foreL',-1);set('legL',-.5);set('legR',.45);set('shinL',.45);set('shinR',.2);return{rate:34,hy:-.09};},
  attack2:({set,k})=>{const e=ease(Math.min(1,k*2.2));set('chest',.1,L(1.0,-.95,e));set('spine',.1,L(.4,-.4,e));set('armR',L(-1.0,-1.3,e),L(-.5,.4,e),L(.8,-1.0,e));set('foreR',L(-.9,-.2,e));set('armL',.4,0,.5);set('foreL',-.6);set('legR',-.5);set('legL',.45);set('shinR',.45);set('shinL',.2);return{rate:34,hy:-.09};},
  attack3:({set,k})=>{const e=ease(Math.max(0,Math.min(1,(k-.22)*3)));set('spine',L(-.3,.42,e));set('chest',L(-.25,.35,e));set('armR',L(-3.0,-.75,e),0,.12);set('armL',L(-3.0,-.85,e),0,-.15);set('foreR',L(-.7,-.1,e));set('foreL',L(-.7,-.1,e));set('head',L(.2,-.3,e));set('legL',-.75);set('shinL',.7);set('legR',.5);set('shinR',.35);return{rate:30,hy:-.13};},
  charge:({set,t})=>{const j=Math.sin(t*40)*.015;set('chest',.1,-1.0+j);set('spine',.15,-.45);set('armR',-.5+j,.5,-1.2);set('foreR',-.7);set('armL',-.9,.3,.3);set('foreL',-1.2);set('legL',-.55);set('shinL',.7);set('legR',.35);set('shinR',.6);return{hy:-.14};},
  sweep:({set,k})=>{const e=ease(Math.min(1,k*1.6));set('chest',.15,L(-1,1.1,e));set('armR',-1.45,0,-.4);set('foreR',-.05);set('armL',-1.2,0,.9);set('legL',-.4);set('legR',.4);set('shinL',.5);set('shinR',.5);return{rate:30,hy:-.14};},
  hook:({set,k})=>{const e=k<.4?ease(k/.4):1-ease((k-.4)/.6);set('spine',.15+.2*e);set('chest',.05,L(-.5,.5,e));set('armR',L(-.8,-1.55,e),0,0);set('foreR',L(-1.4,-.05,e));set('armL',L(-.8,-1.35,e),0,-.2);set('foreL',L(-1.2,-.3,e));set('legL',-.6*e);set('shinL',.5);set('legR',.4);return{rate:28,hy:-.1};},
  guard:({set,T})=>{set('armR',-1.35,.35,.25);set('foreR',-.95);set('armL',-1.35,-.35,-.25);set('foreL',-.95);T.chest[0]+=.08;return{hy:-.06,rate:26};},
  parry:({set,k})=>{const e=ease(Math.min(1,k*3));set('armR',-1.7,.3,L(.2,-.9,e));set('armL',-1.6,-.3,L(-.2,.7,e));set('foreR',-.5);set('foreL',-.5);set('chest',-.12,.35*e);return{rate:34,hy:-.05};},
  jump:({set,a})=>{const u=a.vy>0;set('legL',u?-.9:-.45);set('shinL',u?1.2:.5);set('legR',u?.1:.2);set('shinR',u?.7:.5);set('armL',-.6,0,.75);set('armR',-.6,0,-.75);set('foreL',-.6);set('foreR',-.6);return{hy:0};},
  roll:({set})=>{for(const s of['L','R']){set('leg'+s,-2.0);set('shin'+s,2.2);set('arm'+s,-1.1);set('fore'+s,-1.6);}set('spine',.75);set('chest',.55);set('head',.6);return{hy:-.42,rate:30};},
  hurt:({set})=>{set('spine',-.32);set('chest',-.22,.25);set('head',-.25);set('armL',-.5,0,.9);set('armR',-.5,0,-.9);set('legL',-.35);set('shinL',.5);return{rate:28};},
  down:({set})=>{set('spine',.5);set('chest',.4);set('head',.5);set('legL',-1.7);set('shinL',2.3);set('legR',-.6);set('shinR',2.1);set('armL',-.5);set('armR',-.5);return{hy:-.42,rate:5};},
  flute:({set,t,a})=>{const y=(a.pitch??.5)-.5;set('armL',-.95,-.15,.12);set('armR',-.95,.15,-.12);set('foreL',-1.55,0,-.5);set('foreR',-1.55,0,.5);set('head',.16-y*.45,Math.sin(t*1.3)*.04);set('chest',.02-y*.16);set('spine',.02-y*.1,Math.sin(t*1.3)*.05);return{rate:9};},
  swim:({set,t,a})=>{const q=t*(a.speed>.4?7:3.2);set('spine',.55);set('chest',.3);set('head',-.75);set('armL',-2.1+Math.sin(q)*.7,0,.4);set('armR',-2.1+Math.sin(q)*.7,0,-.4);set('foreL',-.5);set('foreR',-.5);set('legL',.35+Math.sin(q*1.6)*.35);set('legR',.35-Math.sin(q*1.6)*.35);set('shinL',.35);set('shinR',.35);return{hy:0,rate:10};},
  scull:({set,t,a})=>{const q=Math.sin(t*(a.speed>.4?4.2:0));set('armL',-1.05,0,.25);set('armR',-1.05,0,-.25);set('foreL',-.85+q*.3);set('foreR',-.85-q*.3);set('chest',.1,q*.35);set('spine',.12,q*.15);set('legL',-.25,0,.08);set('legR',.2,0,-.08);return{rate:12};},
  lift:({set})=>{set('armL',-2.7,0,-.1);set('armR',-2.7,0,.1);set('foreL',-.3);set('foreR',-.3);set('head',-.35);return{rate:8};},
  crank:({set,t})=>{const q=t*5;set('spine',.4);set('armL',-1.2+Math.sin(q)*.3);set('armR',-1.2+Math.sin(q+.5)*.3);set('foreL',-.6+Math.cos(q)*.3);set('foreR',-.6+Math.cos(q)*.3);return{rate:14};},
  sit:({set})=>{for(const s of['L','R']){set('leg'+s,-1.5,0,s==='L'?.15:-.15);set('shin'+s,1.6);set('arm'+s,-.55);set('fore'+s,-.7);}return{hy:-.44};},
  bow:({set,k})=>{set('spine',.5);set('chest',.35);set('head',.25);return{rate:7};},
  fold:({set})=>{set('armL',-.75,-.5,-.1);set('foreL',-1.6,.5);set('armR',-.75,.5,.1);set('foreR',-1.6,-.5);return{};},
  wave:({set,t})=>{set('armR',-2.7,0,-.3+Math.sin(t*8)*.3);set('foreR',-.3);return{};},
  work:({set,t})=>{const q=Math.sin(t*2.4);set('spine',.45+q*.1);set('armL',-1+q*.35);set('armR',-1.1+q*.35);set('foreL',-.4);set('foreR',-.4);set('legL',-.3);set('shinL',.3);return{hy:-.05};}};
