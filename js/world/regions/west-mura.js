// 入浜の村: 家・釜屋・井戸・干し網・舟着きの雁木・割れた舟
import * as THREE from 'three';
import {PAL,glowMat} from '../../core/toon.js';import {C,rng,loft,house,wood,jar,tub,wall,smoke} from './west-kit.js';
export function mura(zone,G,K){
  const land=zone.land,h=(x,z)=>land.at(x,z),up=[],R=(x,z,r)=>zone.reserve(x,z,r);
  R(-172,112,9);R(-160,107,5);R(-150,107.5,5);R(-140,107.5,5);R(-184,99,6);R(-191,91,6);R(-196,82,7);R(-165,122,5);R(-157,128,5);
  const S=(at,x,z,ry=0,y)=>at(x,y??h(x,z),z,ry);
  // ---- 西の家並み(ハマネの家と隣)
  K.make((b,at)=>{
    const q=S(at,-187,120,1.25);R(-187,120,6);house(q,{w:7.6,d:5,rh:2.9,door:-1.5,win:[1.1,2.8],seed:3,color:0x7f6248,noren:PAL.ai});
    // 縁台・漬け物の甕・干した菜
    q.box(1.9,.1,.6,C.woodL,{x:1.9,y:.62,z:3.05}).box(.1,.6,.5,C.woodD,{x:1.15,y:.3,z:3.05}).box(.1,.6,.5,C.woodD,{x:2.65,y:.3,z:3.05});q.hit(1.9,0,3.05,1.9,.67,.6,{noClimb:false,cam:false});
    jar(q,-3.2,3.0,1.1);jar(q,-3.75,2.45,.8,0x5c4a42);q.rod([.6,2.5,3.05],[3.4,2.5,3.05],.025,C.woodL);
    for(let i=0;i<6;i++){const x=.85+i*.45;q.cone(.09,.5,0xefe6cf,{x,y:2.13,z:3.05,rx:Math.PI,seg:6}).box(.14,.24,.05,PAL.matsu,{x,y:2.45,z:3.05,rz:.2*(i%2?1:-1)});}
    // 先代の古い鉤棒が立てかけてある
    q.rod([-2.85,.1,3.0],[-2.7,2.3,2.72],.03,0x6d5a48).cyl(.05,.05,.12,PAL.sabi,{x:-2.72,y:2.0,z:2.76,rx:-.12});
    const e=S(at,-193,103,.95);R(-193,103,5.5);house(e,{w:5.6,d:4.2,roof:'kawara',door:1.1,win:[-1.3],seed:11,color:C.grey,noren:null});
    wood(S(at,-196.4,99.6,.95),2,4);tub(e,-2.2,2.75,.34,.4);
  });
  // ---- 北の家並み
  K.make((b,at)=>{
    const a=S(at,-171.5,94.5,.1);R(-171.5,94.5,5.5);house(a,{w:6.6,d:4.6,door:-1.4,win:[1.4],seed:5,color:0x8f7150,noren:PAL.sabi,thatch:0xa98d56});
    const c=S(at,-159.5,95.5,-.22);R(-159.5,95.5,6);house(c,{w:6.8,d:4.8,roof:'kawara',door:1.5,win:[-1.6,0],seed:9,color:0x776049,noren:PAL.aiLight});
    const d=S(at,-149.5,99,-.75);R(-149.5,99,5.5);house(d,{w:5.4,d:4.4,door:-.9,win:[1.3],seed:13,color:C.grey,noren:null,thatch:0x9f8756});
    jar(a,2.9,2.9,1);tub(a,3.4,3.3,.3,.34);tub(c,-3.0,3.0,.42,.5,{fill:0xe7dfcb});
    // 物干し
    const p=S(at,-165.4,99.8,.12);for(const x of[-1.7,1.7])p.rod([x,-.3,-.2],[x*.98,2.1,.02],.045,C.woodD).rod([x,-.3,.24],[x*.98,2.1,-.02],.04,C.woodD);p.rod([-2.1,2.05,0],[2.1,2.05,0],.03,C.woodL);
    [[-1.2,.8,PAL.ai],[-.3,.7,PAL.kinari],[.45,.55,0xcaa98c],[1.15,.75,PAL.aiLight]].forEach(([x,w,k],i)=>p.box(w,1.02-(i%2)*.2,.04,k,{x,y:1.5+(i%2)*.1,z:.02,rx:.05*(i%2?1:-1),shade:.1}));
    for(const x of[-1.7,1.7])p.hitc(x,-.3,0,.12,2.3,{cam:false});
    wood(S(at,-154.9,96.2,-.4),2,5);
  });
  // ---- 南の家と釜屋
  K.make((b,at)=>{
    const d=S(at,-176.5,129.5,Math.PI-.35);R(-176.5,129.5,5.5);house(d,{w:6.2,d:4.5,roof:'kawara',door:1.2,win:[-1.3],seed:17,color:0x846a4e,noren:PAL.ai});
    jar(d,-2.6,2.8,.9);
    kamaya(S(at,-158.5,119.2,Math.PI-.12));R(-158.5,119,7);
    const w=S(at,-166.2,120.6,-.2);wood(w,4,5,1);wood(S(at,-165.6,118.5,-.2),3,3,1);
    // 塩の俵
    const t=S(at,-151.6,121.2,.5,2.55);for(let i=0;i<5;i++){const x=(i<3?(i-1)*.62:(i-3.5)*.62),y=i<3?.26:.74;t.cyl(.27,.27,.9,PAL.wara,{x,y,rx:Math.PI/2,seg:9,shade:.15}).cyl(.285,.285,.06,C.thatchD,{x,y,z:.25,rx:Math.PI/2,seg:9}).cyl(.285,.285,.06,C.thatchD,{x,y,z:-.25,rx:Math.PI/2,seg:9});}t.hit(0,-.3,0,1.9,1.15,.95,{noClimb:false});
  });
  function kamaya(q){ // 塩を煮る小屋。前と後ろが開いていて中に入れる
    const w=9.2,d=6.6,H=2.7;for(const x of[-w/2,-w/6,w/6,w/2])for(const z of[-d/2,d/2]){q.box(.24,H+.3,.24,C.woodD,{x,y:H/2,z});q.hit(x,-.3,z,.26,H+.3,.26,{cam:false});}
    for(const s of[-1,1]){q.box(.1,1.9,d,C.wood,{x:s*w/2,y:1.0,shade:.3});for(let z=-d/2+.4;z<d/2;z+=.7)q.box(.14,1.9,.06,C.woodD,{x:s*w/2,y:1,z});q.hit(s*w/2,-.3,0,.2,2.4,d,{});}
    q.box(w/3,1.9,.1,C.wood,{x:-w/3,y:1,z:-d/2}).box(w/3,1.9,.1,C.wood,{x:w/3,y:1,z:-d/2});q.hit(-w/3,-.3,-d/2,w/3,2.4,.2);q.hit(w/3,-.3,-d/2,w/3,2.4,.2);
    q.box(w-.1,.1,d-.1,0x7d6a50,{y:0,shade:0});q.box(w+.3,.2,.2,C.woodD,{y:H,z:d/2}).box(w+.3,.2,.2,C.woodD,{y:H,z:-d/2});
    const y=H+.1;q.loft([[w/2+.7,d/2+.7,-.4],[w/2+.9,d/2+.9,-.05]],C.thatchD,{y}).loft([[w/2+.9,d/2+.9,-.05],[w/2+.8,d/2+.8,.08],[w*.4,d*.36,1.5],[w*.31,.5,2.5]],0xa78b57,{y,shade:.42});
    // 煙出し
    for(const x of[-1.8,0,1.8])q.box(.12,.5,.7,C.dark,{x,y:y+2.65});q.loft([[2.7,1.0,0],[2.5,.1,.85]],C.thatchD,{y:y+2.85,shade:.3});q.hit(0,y,0,w+.4,2.2,d);
    // かまどと平釜
    q.loft([[1.95,1.35,-.2],[1.75,1.15,.85]],C.clay,{z:-.5,shade:.35}).box(3.2,.16,2,C.iron,{y:.93,z:-.5}).box(3,.05,1.8,0xf1eee2,{y:1.0,z:-.5,shade:0});q.box(.95,.6,.1,C.dark,{y:.3,z:.83,rx:-.17,shade:0});q.hit(0,-.2,-.5,3.6,1.15,2.5);
    const g=new THREE.Mesh(new THREE.PlaneGeometry(.75,.4),glowMat(0xf2873a));const[gx,gz]=q.w(0,.93);zone.add(g,gx,q.y+.26,gz,q.ry);
    jar(q,3.4,-2.3,1.2);jar(q,3.5,-1.4,1);tub(q,-3.5,-2.1,.5,.7,{fill:0xf1eee2});tub(q,-3.4,-.8,.4,.5);q.rod([-3.9,0,.9],[-4.3,2.1,.7],.03,C.woodL).box(.7,.05,.22,C.woodL,{x:-4.3,y:2.1,z:.7});
    const[a,c]=q.w(0,-.5);up.push(smoke(zone,G,a,q.y+y+3.3,c,{h:11,s:1.25}),smoke(zone,G,a,q.y+1.1,c,{h:2.2,s:.45,a:.35,far:45}));}
  // ---- 広場の井戸・腰掛け石・飛び石
  K.make((b,at)=>{
    const w=S(at,-165.6,107.3,.3);R(-165.6,107.3,3);w.cyl(1.0,1.1,1.1,C.stone,{y:.25,seg:12,shade:.35}).cyl(1.06,1.06,.14,C.stoneL,{y:.8,seg:12}).cyl(.78,.78,.03,0x24435a,{y:.865,seg:12,shade:0});w.hitc(0,-.3,0,1.08,1.17);
    for(const x of[-1.15,1.15]){w.box(.15,2.7,.15,C.woodD,{x,y:1.3});w.hitc(x,0,0,.1,2.6,{cam:false});}w.box(2.7,.13,.13,C.woodD,{y:2.35});w.loft([[1.75,1.05,0],[1.6,.08,.72]],C.thatch,{y:2.55,shade:.35}).cyl(.17,.17,.1,C.woodL,{y:2.12,rx:Math.PI/2}).rod([0,2.1,.17],[0,1.25,.17],.015,C.rope);tub(w,0,.17,.15,.22,{y:1.0,hit:false});
    tub(w,1.8,.5,.36,.4);tub(w,1.6,-.6,.24,.3,{fill:C.dark});
    // 満ちなくなって四十日。集まって相談する丸太と火の跡
    const f=S(at,-176.6,107.2,0);f.cyl(.62,.7,.06,0x57504a,{y:.05,seg:10});for(let i=0;i<8;i++){const a=i*.785;f.rock(.15,C.stoneD,{x:Math.cos(a)*.68,y:.08,z:Math.sin(a)*.68,seed:i});}for(const[x,z,r]of[[-1.9,.2,1.5],[.3,-1.9,.1],[.2,2,-.1]]){f.cyl(.2,.22,1.7,C.wood,{x,y:.2,z,rx:Math.PI/2,ry:r===1.5?0:Math.PI/2+r,seg:8,shade:.1});f.hit(x,-.2,z,r===1.5?.42:1.7,.6,r===1.5?1.7:.42,{noClimb:false,cam:false});}
    const r=rng(41);for(const[x1,z1,x2,z2]of[[-195,84,-184,101],[-184,101,-177,110],[-168,111,-140,107.6],[-171,114,-162.5,124.5],[-178,115,-183,118]]){const L=Math.hypot(x2-x1,z2-z1),n=Math.round(L/1.15);for(let i=0;i<n;i++){const k=(i+.5)/n,x=x1+(x2-x1)*k+(r()-.5)*.7,z=z1+(z2-z1)*k+(r()-.5)*.7,s=.28+r()*.2;b.cyl(s,s*1.1,.14,[C.stone,C.stoneL,C.stoneD][Math.floor(r()*3)],{x,y:h(x,z)-.015,z,sz:.75,ry:r()*3,seg:7,shade:0});}}
  },{line:45,far:150});
  // ---- 東の浜: 干し網・割れた舟を見上げる小屋道具
  K.make((b,at)=>{
    for(const[x,z,ry]of[[-141.5,113.6,.35],[-136.3,114.8,.1]]){const n=S(at,x,z,ry);R(x,z,3.5);for(const s of[-2.2,2.2]){n.rod([s,-.4,0],[s*1.03,2.3,0],.06,C.woodD);n.hitc(s,-.3,0,.13,2.5,{cam:false});}n.rod([-2.4,2.2,0],[2.4,2.2,0],.03,C.woodL);
      for(let i=0;i<=11;i++){const u=-2.1+i*.38;n.rod([u,2.18,.03],[u*.97,.55+.12*Math.sin(i),.12],.012,0x7d8c84,{seg:3,shade:0});}for(let j=0;j<5;j++)n.box(4.2-j*.04,.022,.02,0x7d8c84,{y:1.95-j*.32,z:.04+j*.02,shade:0});for(let i=0;i<6;i++)n.sph(.085,PAL.sabi,{x:-2+i*.8,y:2.16,z:.05,seg:7,hs:5});}
    // 干物の棚
    const s=S(at,-145.2,113.2,1.1);for(const x of[-.9,.9])for(const z of[-.45,.45])s.rod([x,-.2,z],[x,.95,z*.8],.035,C.woodD);s.box(2.1,.05,1.0,C.wara||PAL.wara,{y:.95,rx:.12});for(let i=0;i<10;i++)s.box(.13,.03,.3,i%3?0xb9b3a4:0xa79c8c,{x:-.82+(i%5)*.4,y:1.0+(i<5?-.03:.03)*1,z:i<5?.24:-.24,rx:.12,ry:.1});s.hit(0,-.2,0,2.1,1.15,1,{noClimb:false,cam:false});
    // 伏せた櫂・籠・浮き
    const o=S(at,-136.6,104.2,.2);for(let i=0;i<3;i++)o.rod([i*.18,-.1,1.4+i*.1],[i*.16,.34,-1.5],.035,C.woodL).box(.16,.03,.8,C.woodL,{x:i*.16,y:.36,z:-1.75,rx:.15});o.loft([[.45,.35,0],[.55,.42,.5]],PAL.wara,{x:1.2,z:.4}).loft([[.3,.3,0],[.4,.4,.42]],C.thatchD,{x:1.4,z:-.7});o.hit(1.25,-.2,-.1,1,.7,1.6,{noClimb:false,cam:false});
  },{line:45,far:150});
  // ---- 舟着き: 石の突堤と雁木。段の色で潮位が分かる
  const QZ=107.5,QX=-124.5,top=2.35;R(-131,QZ,8);R(-116,QZ,8);
  K.make((b,at)=>{
    b.geo(loft([[8.6,3.1,-5.2],[7.9,2.65,top-.18]]),C.stone,{x:-132.4,z:QZ,shade:.35}).geo(loft([[8.05,2.8,0],[8.05,2.8,.2]]),C.stoneL,{x:-132.4,y:top-.2,z:QZ,shade:0});
    const r=rng(5);for(let i=0;i<9;i++)b.box(.05,.025,5.2,C.stoneD,{x:-139.6+i*1.75,y:top+.005,z:QZ,shade:0});for(let j=0;j<5;j++)for(const s of[-1,1])b.box(15.4,.05,.06,C.stoneD,{x:-132.5,y:top-.75-j*.62,z:QZ+s*(2.72+j*.045),shade:0});
    zone.box(-132.4,-6,QZ,16.1,6+top,5.6,0,{noClimb:false});zone.box(-141,top-1.5,QZ,2,1.4,5,0);
    // 段 0.3 ごと。白い線は五段ごと、-3.0 の段だけ朱
    const n=22,run=.72;for(let i=0;i<n;i++){const y=top-.3*(i+1),x=QX+run*(i+.5),mark=i===17?PAL.sabi:(i%5===4?PAL.shio:null);b.box(run+.02,1.2,5.2,i%2?C.stone:C.stoneL,{x,y:y-.6,z:QZ,shade:.25});if(mark)b.box(.2,.03,5.22,mark,{x:x+run/2-.1,y:y+.008,z:QZ,shade:0});zone.box(x,y-3,QZ,run+.02,3,5.2,0,{noClimb:false,cam:false});}
    for(const s of[-1,1])b.geo(loft([[8.4,.42,0],[8.4,.36,.5]]),C.stoneD,{x:QX+7.9,y:-2.45,z:QZ+s*2.95,rz:-Math.atan2(.3,run),shade:.2});
    // もやい杭・石灯籠がわりの杭灯り
    for(const[x,z]of[[-125.4,QZ-2.2],[-125.4,QZ+2.2],[-131,QZ+2.3]]){b.cyl(.17,.2,1.1,C.woodD,{x,y:top+.45,z,seg:8}).cyl(.215,.215,.16,C.rope,{x,y:top+.55,z,seg:8});zone.cyl(x,top-.2,z,.2,1.15,{cam:false,noClimb:true});}
    b.box(.13,2.8,.13,C.woodD,{x:-126.6,y:top+1.4,z:QZ-2.4}).box(.75,.1,.1,C.woodD,{x:-126.3,y:top+2.65,z:QZ-2.4}).box(.34,.42,.34,PAL.kinari,{x:-126.05,y:top+2.3,z:QZ-2.4}).box(.42,.07,.42,C.dark,{x:-126.05,y:top+2.54,z:QZ-2.4});zone.cyl(-126.6,top,QZ-2.4,.12,2.7,{cam:false,noClimb:true});
  });
  // ---- 干上がって割れた舟(直ったら消える)
  const bx=-129.5,bz=98.6,by=h(bx,bz);R(bx,bz,5);
  const boat=K.make((b,at)=>{const q=at(bx,by+.42,bz,.55),r=rng(9);
    const sec=[[-2.6,.52,.62],[-1.5,.82,.46],[0,.92,.40],[1.4,.74,.5],[2.5,.32,.8],[3.1,.05,1.06]],P=[];const T=(...v)=>P.push(...v.flat());for(const s of[-1,1])for(let i=0;i<sec.length-1;i++){if(s>0&&i===1)continue;const[a,w,k]=sec[i],[c,v,l]=sec[i+1],p=[[s*w,k,a],[s*w*.6,0,a*.94],[s*v*.6,0,c*.94],[s*v,l,c],[0,-.03,a*.94],[0,-.03,c*.94]];const f=(i,j,k,l)=>{T(p[i],p[j],p[k],p[i],p[k],p[l]);T(p[i],p[k],p[j],p[i],p[l],p[k]);};f(0,1,2,3);f(1,4,5,2);}
    T([-.52,.62,-2.6],[-.31,0,-2.45],[.31,0,-2.45],[-.52,.62,-2.6],[.31,0,-2.45],[.52,.62,-2.6]);T([-.52,.62,-2.6],[.31,0,-2.45],[-.31,0,-2.45],[-.52,.62,-2.6],[.52,.62,-2.6],[.31,0,-2.45]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();q.geo(g,0x9a8468,{rz:.14,shade:.4});
    // むき出しの肋材と、はがれて落ちた板
    for(const z of[-1.35,-.75,-.1])q.box(.07,.62,.09,C.woodD,{x:.72,y:.25,z,rz:-.42});q.box(1.5,.05,.24,C.woodL,{y:.42,z:.9,rz:.14}).box(1.3,.05,.24,C.woodL,{y:.44,z:-1.7,rz:.14});for(let i=0;i<4;i++)q.box(.2,.04,1.4+r()*.5,0x8b765c,{x:1.35+r()*.8,y:-.36+i*.03,z:-1+r()*1.1,ry:-.5+r()*1.2,rz:.06});
    for(const z of[-1.6,1.4])q.box(2,.3,.26,C.woodD,{y:-.27,z});q.rod([-1.4,-.5,.2],[-.75,.4,.2],.05,C.woodD);q.hit(0,-.6,.1,1.9,1.05,5.2,{noClimb:false,cam:false});
  },{line:60});
  // ---- 石垣と塀
  K.make((b,at)=>{for(const[x1,z1,x2,z2,H]of[[-181,87.6,-176,88.6,1],[-165,88.5,-154,90,1.05],[-153,90.5,-145,95.5,1],[-143.5,97.5,-141,102.6,.95],[-170.5,126.6,-164,127.6,.8],[-183,126,-190,125.5,1.05],[-192.5,122.5,-196.5,113,1.1],[-197.5,110.5,-198,99,1]])wall(b,zone,x1,z1,x2,z2,H);
    // 塩田へおりる石段の両わき
    for(let i=0;i<7;i++){const z=124.3+i*.62,x=-162.6-i*.0,y=2.6-i*.36;b.box(2.6,.7,.66,i%2?C.stone:C.stoneL,{x,y:y-.35,z,shade:.2});zone.box(x,y-2,z,2.6,2,.66,0,{noClimb:false,cam:false});}
  },{line:55});
  return{update(dt,t){for(const u of up)u.update(t);if(boat){const s=!G.player.hasBoat;boat.children[0].visible=s;if(!s)boat.children[1].visible=false;if(s!==this.was){this.was=s;const q=zone.near(bx,bz).find(k=>Math.abs(k.x-bx)<.3&&Math.abs(k.z-bz)<.3&&k.d===5.2);if(q)q.solid=s;}}}};
}
