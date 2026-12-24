// 沈め島: 低い土地の高床の村。沈めた秒数に応じて壊れていく
import {THREE,Batch,Site,C,rng,tint,note,ladder,rope,bags,lamp} from './east-kit.js';
const GY=1.35;
// 家 [x,z,向き(戸口),幅,奥行,床高,屋根,壊れる段階(0=残る)]
const HOUSES=[[155,95,.95,6,4.6,1.25,'ita',0],[167,85,.35,5.4,4.4,1.15,'kaya',2],[184,84,-.15,6.2,4.8,1.35,'ita',0],[200,93,-.75,5.6,4.4,1.2,'ita',3],[207,109,-1.5,6,4.6,1.3,'kaya',0],[205,127,-2.1,5.2,4.4,1.1,'ita',3],[166,135,2.7,5.6,4.6,1.2,'kaya',0],[151,121,1.75,5.4,4.4,1.1,'ita',2]];
const SOYO=2;
export function shizume(zone,G,glow){
  const W=G.world,A=G.anchors,B=new Site(zone),r=rng(808);
  zone.reserve(178,112,42);zone.reserve(206,152,14);zone.reserve(120,110,20);for(let i=0;i<6;i++)zone.reserve(184+i*4,122+i*5,3);
  // 段階ごとの組。from<=段階<to の間だけ見える
  const sets=[];const set=(from,to)=>{let s=sets.find(q=>q.from===from&&q.to===to);if(!s){s={from,to,b:new Batch(),cols:[],on:null};sets.push(s);}return s;};
  const site=(s,x,y,z,ry,tilt)=>new Site(zone,x,y,z,ry,s?s.b:B.b,s?s.cols:B.cols,tilt);
  const deck=[];   // 渡り橋をかける縁の位置
  HOUSES.forEach(([x,z,ry,w,d,f,kind,br],n)=>{
    const s=br?set(0,br):null,H=site(s,x,GY,z,ry),h=2.15,D=2.2,soyo=n===SOYO,q=rng(n*77+5);
    // 杭と床
    for(const X of[-w/2+.2,0,w/2-.2])for(const Z of[-d/2+.2,.1,d/2-.1,d/2+D-.25]){H.cyl(.13,.16,f+.35,Z>d/2?C.itaD:0x5e4938,X,-.3,Z);H.pole(.17,f,X,0,Z,{cam:false});}
    for(const Z of[-d/2+.2,d/2-.1])H.beam([-w/2+.2,.25,Z],[w/2-.2,f-.25,Z],.05,C.ita);for(const Z of[-d/2+.2,.1,d/2-.1])H.box(w+.3,.18,.18,C.itaD,0,f-.3,Z);
    for(let u=-w/2+.2;u<w/2;u+=.42)H.box(.4,.08,d+D,tint(q()<.5?C.ita:C.itaL,(q()-.5)*.2),u,f-.08,D/2+(q()-.5)*.1,{shade:0});H.col(w,.2,d+D,0,f-.2,D/2);
    // 壁(しおれた板。家ごとに色)
    const c0=[C.ita,C.kare,0x9a7a56,C.itaD][n%4],wall=(L,X,Z,a,hh=h,y=0)=>{const t=H.sub(X,f+y,Z,a);for(let u=-L/2+.2;u<L/2;u+=.4)t.box(.38,hh+(q()-.5)*.05,.08,tint(q()<.25?C.kare:c0,(q()-.5)*.26),u,0,(q()-.5)*.03,{shade:.25});t.col(L,hh,.14,0,0,0,0,{noClimb:true});};
    wall(w,0,-d/2,0);wall(d,-w/2,0,Math.PI/2);wall(d*.55,w/2,-d*.225,Math.PI/2);wall(d*.45,w/2,d*.275,Math.PI/2,.85);wall(w*.3,-w*.35,d/2,0);wall(w*.28,w*.36,d/2,0,.8);
    for(const X of[-w/2,-w*.2,w*.22,w/2])for(const Z of[-d/2,d/2])H.cyl(.085,.1,h+.2,C.itaD,X,f,Z);H.box(w,.16,.16,C.itaD,0,f+h-.02,d/2);
    const rise=kind==='kaya'?1.9:1.35,ov=.65,ry0=f+h-rise*ov/(d/2+ov)+.05;H.roof(w,d,ry0,rise,kind,{over:ov,hole:soyo?(X,u)=>X>.5&&X<2.2&&u>.2&&u<.75:null});const top=ry0+rise;
    if(soyo){H.box(1.9,.05,1.6,C.wara,1.35,top-.9,1.45,{rx:.46,rz:.05,shade:0});H.beam([.5,top-.55,.9],[2.3,top-.6,1.0],.04,C.nawa);}
    // 屋根の逃げ棚と縄ばしご
    H.box(1.9,.1,1.7,C.itaL,0,top+.2,0,{shade:0});H.col(1.9,.3,1.7,0,top+.02,0);for(const X of[-.85,.85])for(const Z of[-.75,.75])H.cyl(.05,.05,.8,C.itaD,X,top-.1,Z);for(const Z of[-.75,.75])H.beam([-.85,top+.65,Z],[.85,top+.65,Z],.03,C.nawa,{seg:5});
    rope(H,[-w*.34,f,d/2+ov+.55],[-.6,top+.3,.9],.5);
    if(q()<.7)H.cyl(.28,.22,.5,C.ita,.55,top+.3,-.4,{seg:8});H.box(.05,1.5,.05,C.itaD,.8,top+.2,.7);H.box(.55,.4,.03,[C.sabi,C.ai,C.kinari][n%3],1.1,top+1.25,.7,{shade:0});
    {const lo=H.at(-w*.34,d/2+1.55),hi=H.at(0,.1),en=()=>zone.stage<(br||99);ladder(zone,G,[lo[0],GY+f,lo[1],ry+Math.PI],[hi[0],GY+top+.32,hi[1],ry],'縄ばしごで屋根へ','縄ばしごを降りる',{enabled:en});}
    // 上がり段
    for(let i=0;i<3;i++){const hh=f*(3-i)/4;H.solid(1.3,.12,.34,C.itaL,w*.05,hh-.12,d/2+D+.2+i*.36,{hit:{cam:false}});H.box(.1,hh,.1,C.itaD,w*.05-.55,0,d/2+D+.2+i*.36).box(.1,hh,.1,C.itaD,w*.05+.55,0,d/2+D+.2+i*.36);}
    // 縁の手すり、暮らしの物
    for(const s2 of[-1,1]){H.cyl(.05,.06,.8,C.itaD,s2*(w/2-.1),f,d/2+D-.15);H.beam([s2*(w/2-.1),f+.72,d/2+.1],[s2*(w/2-.1),f+.72,d/2+D-.15],.035,C.ita);}
    H.box(1.7,.04,1.5,C.wara,-w*.2,f,-.3,{shade:0}).box(.9,.35,.45,C.itaD,w*.3,f,-d/2+.4).cyl(.2,.15,.24,C.tetsu,w*.05,f,-.5,{seg:9}).cyl(.16,.2,.4,0x7a4632,-w*.38,f,-d/2+.35,{seg:9});for(let i=0;i<3;i++)H.cyl(.09,.07,.09,C.kinari,w*.3-.25+i*.25,f+.35,-d/2+.4,{seg:8});
    H.b.capsule(.17,1.0,[C.aiLight,C.sabi,C.kinari][n%3],{x:-w*.3,y:f+.17,z:-d/2+.7,rz:Math.PI/2,sz:.9,sy:1,parent:H.m,seg:7});
    if(!br)lamp(H,glow,w*.22,f+h-.55,d/2+.25);else H.cyl(.13,.15,.3,C.ita,w*.22,f+1.5,d/2+.2);
    // 干し網・浮き・魚
    if(n%2===0){for(let i=0;i<7;i++)H.beam([-w/2-.5+i*.02,f+h-.2,-1.4+i*.45],[-w/2-.75,f*.3,-1.4+i*.45+(i%2-.5)*.4],.018,C.kare,{seg:4});H.beam([-w/2-.5,f+h-.2,-1.6],[-w/2-.5,f+h-.2,1.6],.04,C.itaD);for(let i=0;i<4;i++)H.sph(.1,C.sabi,-w/2-.75,f*.3,-1.2+i*.8,{seg:6,hs:4});}
    else{H.beam([w*.32,f+1.75,d/2+.3],[w*.32,f+1.75,d/2+D-.2],.03,C.itaD);for(let i=0;i<5;i++)H.box(.03,.38,.13,i%2?C.kare:0x8f8b80,w*.32,f+1.35,d/2+.5+i*.3);}
    if(soyo){ // ソヨの家: 貝の鳴り物、床板が何枚もない、小さな草履、壁の絵
      for(let i=0;i<5;i++){H.beam([w*.02+i*.16,f+h-.05,d/2+.2],[w*.02+i*.16,f+h-.35-(i%3)*.12,d/2+.2],.012,C.nawa,{seg:4});H.sph(.065,i%2?C.shio:C.beni,w*.02+i*.16,f+h-.38-(i%3)*.12,d/2+.2,{seg:6,hs:4,sz:.5});}
      for(const X of[-.95,-.52,1.6])H.box(.4,.03,d*.55,0x2a241f,X,f+.0,-.2,{shade:0});for(const k of[0,1])H.box(.1,.04,.22,C.wara,.5+k*.16,f,d/2+.5,{ry:.1*k});for(let i=0;i<4;i++)H.box(.34,.26,.02,C.kinari,-w/2+.9+i*.55,f+1+(i%2)*.25,-d/2+.08,{rz:(q()-.5)*.2}).box(.16,.03,.02,i%2?C.ai:C.sabi,-w/2+.9+i*.55,f+1.1+(i%2)*.25,-d/2+.1,{rz:.3});
      const[a,b]=H.at(-w*.1,-d/2+1.1);zone.interact.push({pos:new THREE.Vector3(a,GY+f,b),r:1.6,label:'壁の絵を見る',act:note(G,['炭と赤土でかいた絵。屋根の上に、ふたり。水の線が、そのすぐ下まで来ている。','となりの絵では、水の線が一本ふえている。その次も、一本。'])});const[e,g]=H.at(.2,d/2+1.2);A['ソヨの家']={x:e,y:GY+f,z:g,ry};}
    // 水ぎわの跡: 段階ごとに高く、濃く
    for(const[st,hh]of[[1,.45],[2,.8],[3,f+.5]]){if(br&&st>=br)continue;const M=site(set(st,99),x,GY,z,ry);for(const X of[-w/2+.2,0,w/2-.2])for(const Z of[-d/2+.2,.1,d/2-.1,d/2+D-.25])M.cyl(.145+st*.008,.18+st*.008,Math.min(hh,f-.1),st===3?0x4a3a2b:C.doro,X,0,Z,{shade:0});
      if(st===3){for(const[L,X,Z,a]of[[w,0,-d/2-.05,0],[d,-w/2-.05,0,Math.PI/2],[d,w/2+.05,0,Math.PI/2]])for(let u=-L/2+.2;u<L/2;u+=.4){const T=M.sub(X,f,Z,a);T.box(.39,.3+q()*.35,.1,C.doro,u,0,0,{shade:0});}}}
    // 壊れたあと
    if(br){const K=set(br,99),R=site(K,x,GY,z,ry);for(const X of[-w/2+.2,0,w/2-.2])for(const Z of[-d/2+.2,.1,d/2-.1,d/2+D-.25]){const l=.3+q()*1.1;R.cyl(.12,.17,l,C.doro,X,-.2,Z,{rz:(q()-.5)*.6,rx:(q()-.5)*.6});if(l>.6)R.pole(.17,l-.3,X,0,Z,{cam:false});}
      const F=site(K,...(()=>{const[a,b]=R.at(.5,-.3);return[a,GY-ry0*.93+.2,b];})(),ry+.22,[.07,-.13]);F.roof(w,d,ry0,rise,kind,{over:ov,hit:false,hole:(X,u)=>Math.sin(X*7+u*9+n)>.62});R.col(w+1,1.0,d+.6,.5,-.2,-.3,.22,{noClimb:false});R.col(w,.75,1.4,.5,.75,-.3,.22);
      for(let i=0;i<16;i++)R.box(.36,.07,1.2+q()*1.5,tint(q()<.5?C.kare:C.ita,(q()-.5)*.3),(q()-.5)*w*1.5,.02+q()*.18,d/2+.6+q()*3.4,{ry:q()*3,rz:(q()-.5)*.25});for(let i=0;i<4;i++)R.beam([-w/2+q()*w,.05,d/2+1+q()*2],[-w/2+q()*w,.35+q()*.8,d/2-.5+q()*2],.08,C.itaD);
      R.cyl(.2,.15,.24,C.tetsu,w*.3,.05,d/2+2.2,{rz:1.3,seg:9}).box(.9,.35,.45,C.itaD,-w*.4,.02,d/2+2.6,{ry:.7,rz:.4});for(let i=0;i<3;i++)R.sph(1.1+q()*.7,C.doro,(q()-.5)*w,-.0,(q()-.2)*d,{sy:.12,seg:10,hs:5});}
    deck.push([H.at(-w/2+.1,d/2+D*.55),H.at(w/2-.1,d/2+D*.55),GY+f]);
  });
  // --- 板の渡り橋(家から家へ)。段階で流される
  const span=(p,q,y,from,to)=>site(set(from,to),0,0,0,0).plank(p,q,y,1.25,{foot:y-GY+.3,rail:1,every:2.9});
  for(const[i,j,gone]of[[0,1,2],[1,2,99],[2,3,99],[3,4,3],[4,5,99],[6,7,3]]){const a=deck[i],b=deck[j];let p=a[1],q=b[0],best=1e9;for(const u of[a[0],a[1]])for(const v of[b[0],b[1]]){const l=Math.hypot(u[0]-v[0],u[1]-v[1]);if(l<best){best=l;p=u;q=v;}}const y=Math.min(a[2],b[2]);const t=Math.min(gone,HOUSES[i][7]||99,HOUSES[j][7]||99);span(p,q,y,0,t);
    if(t<99){const K=site(set(t,99),0,GY,0,0);for(let u=.12;u<1;u+=.2)for(const s of[-.5,.5]){const x=p[0]+(q[0]-p[0])*u+s,z=p[1]+(q[1]-p[1])*u;K.cyl(.09,.11,.4+r()*.8,C.itaD,x,-.1,z,{rz:(r()-.5)*.7,rx:(r()-.5)*.5});}K.box(1.2,.07,.36,C.ita,(p[0]+q[0])/2,.02,(p[1]+q[1])/2,{ry:1.1});}}
  // --- 桟橋と、広場まで続く低い板道
  const P=B.plank([137,110],[104,110],2.55,2.6,{foot:6.5,every:3,rail:-1,p0:.5,thick:.3});B.gangi(2.6,104.1,2.55,110,-Math.PI/2,6.8,{deep:5});
  for(const[x,z]of[[105,108.6],[111,111.5],[119,108.6]]){B.cyl(.17,.2,4,C.itaD,x,.2,z);B.cyl(.22,.22,.25,C.nawa,x,3.1,z);B.pole(.2,3.6,x,.5,z);}
  B.plank([136.6,110],[139.4,110],2.18,2.4,{foot:1});B.plank([139.2,110],[168,111],1.78,2.2,{foot:.6,every:3.4,thick:.4});
  lamp(B,glow,137,3.5,111.6,1.2);B.cyl(.09,.11,2.2,C.itaD,137,1.3,111.9);
  // 船だまりの舟と干し場
  for(const[x,z,a,k]of[[140,101,.5,0],[143.5,99.5,.75,1]]){const h=W.at(x,z),t=B.sub(x,h,z,a);t.box(1.2,.5,3.6,k?C.kare:C.ita,0,.1,0,{shade:.4}).box(.9,.1,3.1,C.sumi,0,.56,0,{shade:0}).box(1.4,.1,3.8,C.itaD,0,.5,0).cone;t.beam([.2,.6,-1.5],[1.2,.75,2.2],.04,C.itaL);t.col(1.3,.65,3.7,0,0,0);}
  // --- 広場: 井戸(塩水よけの高い井桁)、流し台、集まりの火床
  {const t=B.sub(171,GY,120.5,.3);for(let j=0;j<4;j++)for(const s of[-1,1]){t.box(1.9,.2,.2,tint(C.ita,(r()-.5)*.2),0,j*.4,s*.75).box(.2,.2,1.9,tint(C.ita,(r()-.5)*.2),s*.75,.2+j*.4,0);}t.box(1.3,1.2,1.3,0x2b3138,0,0,0,{shade:0});t.col(1.8,1.6,1.8,0,0,0);for(const s of[-1,1])t.cyl(.08,.1,3,C.itaD,s*.95,0,0);t.beam([-1.2,2.8,0],[1.2,2.8,0],.08,C.itaD);t.beam([0,2.8,0],[0,1.7,0],.025,C.nawa);t.cyl(.2,.16,.3,C.ita,0,1.45,0,{seg:8});
    const f=B.sub(184,GY,103);for(let i=0;i<9;i++)f.rock(.22,C.ishi,Math.cos(i*.7)*.85,.06,Math.sin(i*.7)*.85,{detail:0,seed:i});f.cyl(.7,.7,.06,C.sumi,0,0,0,{seg:10});for(let i=0;i<4;i++)f.beam([Math.cos(i*1.6)*.6,.05,Math.sin(i*1.6)*.6],[0,.4,0],.06,C.itaD);for(const[a,b,k]of[[-2,.4,1.4],[.5,2.1,.1],[1.9,-.9,1.9]]){f.beam([a-Math.cos(k)*.8,.24,b+Math.sin(k)*.8],[a+Math.cos(k)*.8,.24,b-Math.sin(k)*.8],.22,C.ita,{seg:8});f.col(1.6,.42,.42,a,0,b,k);}}
  // 広場の暮らし: 網干し、かご、貝塚、家へ続く踏み板
  for(const[x,z,a]of[[163,104,.5],[193,113,1.9],[187,123,-.5]]){const t=B.sub(x,GY,z,a);for(const s of[-1.9,0,1.9]){t.cyl(.06,.08,2.1,C.itaD,s,-.1,0);t.pole(.1,1.9,s,0,0);}t.beam([-2.1,1.9,0],[2.1,1.9,0],.045,C.ita);for(let i=0;i<15;i++){const u=-1.85+i*.265,l=1.1+Math.sin(i*1.1)*.18;t.beam([u,1.9,0],[u+(i%2?.24:-.24),1.9-l,.12],.014,C.kare,{seg:3});t.beam([u,1.9,0],[u+(i%2?-.24:.24),1.9-l*.8,.06],.014,C.kare,{seg:3});}for(let i=0;i<6;i++)t.sph(.075,i%2?C.sabi:C.ita,-1.7+i*.68,1.98,.02,{seg:6,hs:4});}
  for(const[x,z]of[[165.5,107],[166.4,107.6],[190,109.5],[187.5,101],[173,123]]){B.cyl(.34,.25,.42,C.wara,x,GY,z,{seg:9}).cyl(.3,.3,.03,C.kiDark,x,GY+.38,z,{seg:9,shade:0});B.pole(.34,.42,x,GY,z);}
  for(const[x,z,s]of[[190,99,1],[163,118,.8]]){B.sph(1.3*s,C.shio,x,GY-.05,z,{sy:.28,seg:10});for(let i=0;i<22;i++)B.sph(.11,i%3?C.kinari:0xd9b7a4,x+(r()-.5)*3*s,GY+.05+r()*.2,z+(r()-.5)*3*s,{sy:.5,seg:5,hs:3});}
  HOUSES.forEach(([x,z,ry,,d])=>{const x0=x+Math.sin(ry)*(d/2+4.2),z0=z+Math.cos(ry)*(d/2+4.2),dx=178-x0,dz=111-z0,L=Math.hypot(dx,dz)-7.5;for(let u=0;u<L;u+=1.05){const j=(r()-.5)*.35;B.box(1.15+r()*.3,.09,.42,tint(r()<.4?C.kare:C.itaL,(r()-.5)*.25),x0+dx/(L+7.5)*u+j,GY-.02,z0+dz/(L+7.5)*u,{ry:Math.atan2(dx,dz)+(r()-.5)*.25,shade:0});}});
  // 土嚢: 家と広場を西の水から守る
  const G0=site(null,0,GY,0,0);for(const[a,b,n,k]of[[[146,103],[146,108],3,2],[[146,112.5],[147,117],3,3],[[160,103],[164,99],2,4],[[190,100],[195,104],2,5],[[176,128.5],[171,130.5],3,6],[[196,115],[197,120],2,7]])bags(G0,a,b,n,k);
  {const K=site(set(2,99),0,GY,0,0);for(let i=0;i<26;i++){const x=147+r()*52,z=96+r()*32;K.b.capsule(.2,.45,tint(0x8a744e,(r()-.5)*.3),{x,y:GY+.1,z,rx:Math.PI/2,ry:r()*6,sx:1.3,sz:.6,seg:7,cs:2});}}
  // --- 畑
  const crop=(X,Z,w,d,ry)=>{const h=W.at(X,Z),t=B.sub(X,h,Z,ry);const n=Math.floor(d/1.3);for(let i=0;i<n;i++)t.b.cyl(.42,.62,w,0x5b4630,{x:0,y:-.12,z:-d/2+.65+i*1.3,rz:Math.PI/2,sx:.62,seg:6,parent:t.m,shade:0});
    const live=site(set(0,1),X,h,Z,ry),half=site(set(1,2),X,h,Z,ry),dead=site(set(2,99),X,h,Z,ry);for(let i=0;i<n;i++)for(let u=-w/2+.5;u<w/2-.2;u+=.75){const z=-d/2+.65+i*1.3,k=r(),a=r()*6;const leaf=(s,c,y,L,o)=>{for(let j=0;j<3;j++)s.b.cone(.1,L,c,{x:u+Math.cos(a+j*2.1)*.1,y:y+L*.4,z:z+Math.sin(a+j*2.1)*.1,rz:-Math.cos(a+j*2.1)*o,rx:Math.sin(a+j*2.1)*o,seg:4,parent:s.m,shade:.3});};
      leaf(live,k<.5?0x5f7f3a:0x7a9446,.12,.55+k*.2,.5);if(k<.7)leaf(half,k<.3?0x6f7a44:0x9a8a52,.1,.45,.9);if(k<.45)leaf(dead,0x6b5a40,.08,.35,1.35);}
    for(let i=0;i<=5;i++)for(const s of[-1,1])t.cyl(.04,.05,.8,C.itaD,-w/2-.4+i*(w+.8)/5,-.1,s*(d/2+.4));for(const s of[-1,1])for(const y of[.35,.6])t.beam([-w/2-.4,y,s*(d/2+.4)],[w/2+.4,y,s*(d/2+.4)],.025,C.nawa,{seg:4});
    const S=site(set(1,99),X,h,Z,ry);for(let i=0;i<12;i++)S.sph(.35+r()*.5,C.shio,(r()-.5)*w,.05,(r()-.5)*d,{sy:.08,seg:8,hs:4,shade:0});
    const[a,b]=t.at(0,d/2+1);zone.interact.push({pos:new THREE.Vector3(a,W.at(a,b),b),r:2.2,label:'畑を見る',act:()=>note(G,zone.stage<1?['うねが高い。塩気が根に届かないよう、膝の高さまで土を盛ってある。']:zone.stage<2?['葉の先が白く焼けている。うねの間に、乾いた塩。','引いた水は、塩だけ置いていったらしい。']:['芽は残っていない。だれかが、もう一度うねを立て直しはじめている。'])()});};
  crop(222,99,11,8.5,.12);crop(186,146,10,7.5,-.3);crop(152,141,10,7,.2);
  // --- 記録の蔵(石の台の上、潮の配りを彫った板)
  {const f=1.5,K=site(null,184,GY,131,Math.PI+.25),w=7,d=5.6,h=2.9;K.box(w+1.6,f+.6,d+1.6,C.ishiD,0,-.6,0);K.col(w+1.6,f+.6,d+1.6,0,-.6,0);for(const[L,x,z,a]of[[w+1.6,-w/2-.8,d/2+.82,0],[w+1.6,w/2+.8,-d/2-.82,Math.PI],[d+1.6,w/2+.82,d/2+.8,Math.PI/2],[d+1.6,-w/2-.82,-d/2-.8,-Math.PI/2]])K.stones(L,f,x,0,z,a,{sh:.5,sw:.95,seed:L*9+z+30|0});
    for(let i=0;i<4;i++)K.solid(2,f*(4-i)/5,.42,tint(C.ishiL,i%2?.05:-.05),0,0,d/2+1.2+i*.42);
    const wh=0xe4dcc8;K.solid(w,h,.3,wh,0,f,-d/2,{hit:{noClimb:true}});for(const s of[-1,1]){K.solid(.3,h,d,wh,s*w/2,f,0,{hit:{noClimb:true}});K.solid(w/2-.8,h,.3,wh,s*(w/4+.4),f,d/2,{hit:{noClimb:true}});K.box(.34,1,d+.04,C.sumi,s*w/2,f,0,{shade:0});K.box(w/2-.8,1,.34,C.sumi,s*(w/4+.4),f,d/2,{shade:0});K.box(.9,2.2,.12,C.itaD,s*1.35,f,d/2+.3,{ry:s*.08});for(const y of[.5,1.7])K.box(.92,.1,.16,C.tetsu,s*1.35,f+y,d/2+.3);}K.box(1.7,h-2.2,.3,wh,0,f+2.2,d/2);K.box(w+.02,1,.34,C.sumi,0,f,-d/2,{shade:0});
    K.box(w,.06,d,C.itaL,0,f,0,{shade:0});K.roof(w,d,f+h-.35,1.7,'kawara',{over:.8,gable:wh});K.box(1.5,.36,.1,C.itaD,0,f+2.22,d/2+.24);
    // 並ぶ板
    const q=rng(61),plate=(t,x,y,z,a,c)=>{const s=t.sub(x,y,z,a);s.box(.62,1.25,.07,c,0,0,0,{rx:-.08,shade:.1});for(let i=0;i<4;i++)s.box(.035,.4+q()*.5,.02,C.sumi,-.2+i*.13,.3,.03,{rx:-.08,shade:0});};
    for(let i=0;i<7;i++)for(let j=0;j<2;j++)plate(K,-2.55+i*.85,f+.25+j*1.4,-d/2+.28,0,tint([0x6d5038,0x85643f,C.itaL][Math.min(2,Math.floor(i/2.4))],(q()-.5)*.14));for(const s of[-1,1])for(let i=0;i<4;i++)for(let j=0;j<2;j++)if(!(s>0&&i===3&&j===1))plate(K,s*(w/2-.28),f+.25+j*1.4,-1.7+i*.85,-s*Math.PI/2,tint(s>0?C.itaL:0x6d5038,(q()-.5)*.14));
    for(const y of[.16,1.56]){K.box(w-.4,.08,.3,C.itaD,0,f+y,-d/2+.3);for(const s of[-1,1])K.box(.3,.08,3.7,C.itaD,s*(w/2-.3),f+y,-.4);}
    K.solid(1.5,.6,.7,C.itaD,0,f+.05,-.3);K.box(.62,.07,1.2,C.itaL,-.2,f+.66,-.3,{ry:1.4}).cyl(.03,.03,.3,C.sabi,.5,f+.68,-.2,{rz:1.4});lamp(K,glow,0,f+2.3,-.3,1.1);K.beam([0,f+2.7,-.3],[0,f+3.6,-.3],.02,C.nawa);
    const rd=(x,z,l,t)=>{const[a,b]=K.at(x,z);zone.interact.push({pos:new THREE.Vector3(a,GY+f,b),r:1.25,label:l,act:note(G,t,()=>{G.flags.kura_read=(G.flags.kura_read||0)|1<<rd.n;})});rd.n++;};rd.n=0;
    rd(-w/2+1,-.6,'黒ずんだ板を読む',['「寄り潮の割り付け。西の浦へ五つ、東の浦へ五つ。島々立ち会いのうえ、定める」','字が深い。何人もの手で、同じ溝をなぞったようだ。']);
    rd(-.9,-d/2+1,'なかほどの板を読む',['「塩の値よし。西へ七つ、東へ三つ。満ちすぎた分は、東の低い所へ」','次の年の板も、その次の年の板も、ひと文字も変わらない。']);
    rd(1.6,-d/2+1,'小さな字の板を読む',['「床の下まで水が来る、と東の島より使いあり。聞いた」','聞いた、のあとには何も彫られていない。']);
    rd(w/2-1,.2,'新しい板を読む',['木の色がまだ明るい。配りの数は、西へ九つ、東へ一つ。','下のほうに、彫った者の名。濡れた指で何度もさわった跡がある。']);
    const[a,b]=K.at(0,.9);A['記録の蔵']={x:a,y:GY+f+.06,z:b,ry:K.ry};}
  // --- 小高い丘: 逃げ場
  {const y=3.2,t=B.sub(207,y,153,-2.2);for(const x of[-2.6,0,2.6])for(const z of[-1.7,1.7]){t.cyl(.12,.15,2.5,C.itaD,x,-.2,z);t.pole(.16,2.4,x,0,z);}t.roof(6.4,4,2.0,1.3,'kaya',{over:.6});t.solid(5.6,.4,1.3,C.ita,0,0,-1.1);for(let i=0;i<5;i++)t.b.capsule(.24,.5,tint(0xb79a63,(r()-.5)*.2),{x:-2+i*.75,y:.62,z:-1.2,rx:Math.PI/2,parent:t.m,seg:7,cs:2});for(let i=0;i<3;i++)t.cyl(.24,.28,.55,0x7a4632,1.9+i*.0,0+i*.0,.2+i*.6,{seg:9});
    // 板木(逃げろの合図)
    const m=B.sub(200.5,y,148.5,-2.2);for(const s of[-1,1])m.cyl(.09,.11,2.4,C.itaD,s*.9,-.2,0);m.beam([-1.2,2.15,0],[1.2,2.15,0],.09,C.itaD);m.box(1.1,.62,.12,C.ita,0,1.2,0);m.cyl(.13,.13,.13,0x4c3826,0,1.45,.02,{rx:Math.PI/2,seg:10});for(const s of[-.4,.4])m.beam([s,2.1,0],[s,1.8,0],.02,C.nawa);m.pole(.12,2,-.9,0,0);m.pole(.12,2,.9,0,0);
    zone.interact.push({pos:new THREE.Vector3(200.5,y,148.5),r:1.8,label:'板木をたたく',act(){G.audio.sfx('block');G.fx.ring(200.5,y+1.5,148.5,0xf7f4ea,1.6);G.ui.toast('かん、と乾いた音が、低い屋根の上を渡っていく');}});
    // 潮の高さを刻む柱
    const k=B.sub(212,y,147,.4);k.cyl(.16,.2,2.9,C.itaD,0,-.2,0,{seg:8});k.pole(.2,2.6,0,0,0);for(let i=0;i<7;i++)k.box(.36,.05,.36,[C.kinari,C.kinari,C.sabi][i%3],0,.35+i*.24+(i%2)*.06,0,{shade:0});zone.interact.push({pos:new THREE.Vector3(212,y,147),r:1.9,label:'刻み柱を読む',act:()=>note(G,['水が来た年ごとに、床からの高さを刻んだ柱。','同じ年の刻みが、二つ、三つと並ぶところがある。',...(G.tide.floodTime>0?['いちばん新しい刻みは、まだ木の粉がついている。']:[])])()});
    for(let i=0;i<14;i++){const u=i/13,x=186+u*15,z=124.5+u*20.5,h=W.at(x,z);B.box(1.8,.22,.5,tint(C.itaL,(r()-.5)*.25),x,h-.1,z,{ry:.63,shade:0});}
    for(let i=0;i<7;i++){const a=-.4+i*.62,x=206+Math.sin(a)*11,z=152+Math.cos(a)*11,h=W.at(x,z);B.cyl(.06,.08,1.1,C.itaD,x,h-.15,z);const x2=206+Math.sin(a+.62)*11,z2=152+Math.cos(a+.62)*11;if(i<6)B.beam([x,h+.8,z],[x2,W.at(x2,z2)+.8,z2],.03,C.nawa,{seg:4});}
    A['沈め島の丘']={x:203.5,y:zone.floor(203.5,150,5).y,z:150,ry:-2.2};}
  // --- 流れ着いた物(段階で増える)と泥
  for(const[st,nb,nm,k]of[[1,16,9,5],[2,34,14,6],[3,60,22,7]]){const K=site(set(st,99),0,0,0,0),q=rng(k*131);for(let i=0;i<nb;i++){const a=q()*6.28,d=Math.sqrt(q())*40,x=178+Math.cos(a)*d,z=112+Math.sin(a)*d*.95;if(Math.hypot(x-178,z-112)<5||Math.hypot(x-184,z-131)<7)continue;const h=W.at(x,z);K.box(.3+q()*.2,.06,.9+q()*2,tint(q()<.5?C.kare:C.ita,(q()-.5)*.35),x,h+.01+q()*.05,z,{ry:q()*6,rz:(q()-.5)*.12});if(q()<.18)K.b.capsule(.16,1.2,C.itaD,{x,y:h+.14,z,rx:Math.PI/2,ry:q()*6,seg:6,cs:2});}
    for(let i=0;i<nm;i++){const a=q()*6.28,d=6+q()*32,x=178+Math.cos(a)*d,z=112+Math.sin(a)*d*.95,s=1.2+q()*2.2;const c=tint(0x7d6340,(q()-.5)*.16);for(let j=0;j<4;j++){const X=x+(q()-.5)*s*1.9,Z=z+(q()-.5)*s*1.5;K.sph(s*(.35+q()*.45),c,X,W.at(X,Z)-.025-j*.004,Z,{sy:.05,sz:.55+q()*.5,ry:q()*3,seg:10,hs:4,shade:0});}}}
  B.mesh({outline:true});for(const s of sets){if(s.b.pos.length){s.m=s.b.mesh({outline:true});zone.group.add(s.m);}}
  // 沈んでいる間、村の中を漂う板と桶
  const F=new Batch(),fr=rng(17);for(let i=0;i<26;i++){const x=(fr()-.5)*48,z=(fr()-.5)*44;if(i%5===0)F.cyl(.26,.2,.34,C.ita,{x,y:.02,z,rz:1.2+fr()*.6,ry:fr()*6,seg:8});else F.box(.34,.07,1.1+fr()*1.3,i%2?C.kare:C.ita,{x,y:.02,z,ry:fr()*6});}const fm=F.mesh();fm.visible=false;zone.group.add(fm);
  A['沈め島の村']={x:178,y:GY,z:112,ry:-Math.PI/2};
  zone.enemySpots.push({x:145,y:GY,z:104,kind:'kani',at:'沈め島の西'},{x:216,y:GY,z:120,kind:'nuigara',at:'沈め島の東'},{x:180,y:W.at(180,165),z:165,kind:'kani',at:'沈め島の南'});
  zone.stage=0;const calc=()=>{const f=G.tide.floodTime;return f>=60?3:f>=20?2:f>0?1:0;};
  const apply=(n,show)=>{const old=zone.stage;zone.stage=G.flags.shizume_stage=n;for(const s of sets){const on=n>=s.from&&n<s.to;if(on===s.on)continue;s.on=on;if(s.m)s.m.visible=on;for(const c of s.cols)c.solid=on;}
    if(show&&n>old){G.audio.sfx('thud');G.cam.kick(.22);for(const[x,z,,,,,,b]of HOUSES)if(b===n&&Math.hypot(x-G.player.pos.x,z-G.player.pos.z)<70){for(let i=0;i<5;i++)G.fx.splash(x+(i-2)*1.3,G.tide.east,z+(i%2)*1.5,8);G.fx.burst(x,GY+2,z,C.ita,16,5);}}};apply(calc());
  return{update(dt,t){const n=calc();if(n!==zone.stage)apply(n,Math.hypot(G.player.pos.x-178,G.player.pos.z-112)<75);const e=G.tide.east;fm.visible=e>1.5;if(fm.visible){fm.position.set(178+Math.sin(t*.07)*2.2,e+Math.sin(t*1.3)*.04,112+Math.cos(t*.09)*2);fm.rotation.y=Math.sin(t*.05)*.05;}}};
}
