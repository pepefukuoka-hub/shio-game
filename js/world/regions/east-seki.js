// 潮堰: 石垣の台、大潮溜め、閘門、番所、見張り台
import {THREE,Batch,Site,C,rng,tint,note,ladder,rope,bags,lamp} from './east-kit.js';
import {waterPlane} from '../sea.js';
const T=4.65,W=7,LV=6.45,CZ=18;   // 台の高さ、溜めの石垣の高さ、溜めの水位、閘門の中心z
const inPool=(x,z)=>x>-27&&x<27&&z>-28&&z<-11;
export function seki(zone,G,glow){
  zone.reserve(0,0,46);const S=new Site(zone),A=G.anchors;
  // --- 石垣(面だけ石を積み、当たりは大きな箱)
  const block=(x0,x1,z0,z1,top,c=0x807a6d)=>{S.box(x1-x0,top+8,z1-z0,c,(x0+x1)/2,-8,(z0+z1)/2,{shade:.1});S.col(x1-x0,top+8,z1-z0,(x0+x1)/2,-8,(z0+z1)/2,0,{noClimb:true});};
  block(-30,-27,-31,-8,W);block(27,30,-31,-8,W);block(-27,27,-31,-28,W);block(-27,27,-11,-8,W);block(-30,30,-8,14.5,T);block(-30,30,21.5,31,T);
  S.box(56,4,19,0x2c4654,0,-1,-19.5);S.col(56,11,19,0,-8,-19.5);
  const B=-4.7,face=(len,top,x,z,ry,bot=B)=>S.stones(len,top-bot,x,bot,z,ry);
  for(const s of[-1,1]){const ry=s>0?Math.PI/2:-Math.PI/2,X=s*30.05,q=(z0,z1,top)=>s>0?face(z1-z0,top,X,z1,ry):face(z1-z0,top,X,z0,ry);
    q(-31,-26.2,W);q(-12.8,-8,W);q(-26.2,-12.8,-.6);q(-8,14.5,T);q(21.5,31,T);}
  face(60,T,-30,14.55,0);face(60,T,30,21.45,Math.PI);          // 閘門の両岸
  face(60,W,-30,-7.95,0,T);                                      // 溜めの内側から見える壁
  S.stones(54,1.6,-27,5.4,-27.95,0);S.stones(54,1.6,27,5.4,-11.05,Math.PI);
  for(const s of[-1,1])S.stones(17,1.6,s*26.95,5.4,s>0?-11:-28,s>0?-Math.PI/2:Math.PI/2);
  face(60,T,-30,31.05,0);face(60,W,30,-31.05,Math.PI);
  // 天端の笠石と敷石
  const r=rng(51);const cope=(x0,z0,x1,z1,y)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/1.7),ry=Math.atan2(x1-x0,z1-z0),t=S.sub(x0,y,z0,ry);for(let i=0;i<n;i++)t.box(.85,.16,L/n-.05,tint(C.ishiL,(r()-.5)*.2),0,-.1,(i+.5)*L/n);};
  for(const q of[[-29.7,-31,-29.7,-8,W],[29.7,-31,29.7,-8,W],[-27.3,-28.3,27.3,-28.3,W],[-27.3,-10.7,27.3,-10.7,W],[-29.7,-8.35,29.7,-8.35,W],[-29.7,-7.6,-29.7,10,T],[29.7,-7.6,29.7,10,T],[-29.7,14.1,29.7,14.1,T],[-29.7,21.9,29.7,21.9,T],[-29.7,22,-29.7,31,T],[29.7,22,29.7,31,T]])cope(...q);
  for(let i=0;i<210;i++){const x=-28+r()*56,z=r()<.75?-7+r()*20:22.6+r()*8;S.box(.9+r()*1.3,.05,.7+r()*.8,tint(C.ishi,.1+(r()-.5)*.24),x,T-.02,z,{ry:(r()-.5)*.12,shade:0});}
  // 溜めの石垣へ上がる段
  const st=S.sub(9,W,-7.7,0);for(let i=0;i<6;i++){const h=2.35-i*.39;st.solid(2.6,h,.6,tint(C.ishi,i%2?.06:-.04),0,-2.35,.3+i*.6);}
  // 溜めの水: 石垣の縁すれすれまで盛り上がる
  const pool=waterPlane(54,17,{depth:5,deep:0x173a5c,mid:0x2b6a86});pool.position.set(0,LV,-19.5);{const P=pool.geometry.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i)/27,v=P.getZ(i)/8.5;P.setY(i,.42*(1-u*u)*(1-v*v));}}zone.group.add(pool);
  let lv=G.flags.seki_clear?.4:LV;const w0=zone.water.bind(zone);zone.water=(x,z)=>inPool(x,z)?lv:w0(x,z);
  // --- 巨大な樋門(東西の面)
  const D=new Site(zone);  // 扉板(堰が割れたら消す)
  for(const s of[-1,1]){const F=S.sub(s*30,0,-19.5,s*Math.PI/2),f=D.sub(s*30,0,-19.5,s*Math.PI/2);
    S.box(1.6,7.5,13.6,0x4a5a60,s*28.6,-1.2,-19.5);S.col(3,15,14,s*28.5,-8,-19.5,0,{noClimb:true});
    for(const k of[-1,1]){F.box(1.5,17.4,1.7,C.itaD,k*6.4,-5,.3,{shade:.3});F.box(1.7,.5,1.9,C.tetsu,k*6.4,3.2,.3);F.box(1.7,.5,1.9,C.tetsu,k*6.4,8.2,.3);F.col(1.5,17,1.7,k*6.4,-5,.3,0,{noClimb:true});
      F.beam([k*6.4,11.4,.3],[k*6.4,W,-4.6],.24,C.itaD,{sq:1});F.beam([k*4.9,11.6,.3],[k*6.4,9.6,.3],.2,C.itaD,{sq:1});}
    F.box(17,1.2,1.5,C.itaD,0,12.2,.3,{shade:.3});F.box(15,.55,1.1,C.ita,0,10.1,.3);F.box(18,.22,2.6,C.ita,0,13.4,.3,{shade:.05});
    // 巻き上げの胴と縄
    F.beam([-4.6,11.55,1.1],[4.6,11.55,1.1],.42,C.ita,{seg:10});for(const k of[-3.4,-1.1,1.1,3.4]){F.beam([k,11.5,1.35],[k,7.3,1.0],.09,C.nawa);F.beam([k-.22,11.55,1.1],[k+.22,11.55,1.1],.5,C.nawa,{seg:10});}
    // 扉: 縦の太い板と横木、鉄の帯、あとから当てた継ぎ板とつっかい棒
    const q=rng(s+7);for(let i=0;i<9;i++)f.box(1.26,11.8,.5,tint(i%3?C.ita:C.itaD,(q()-.5)*.24),-5.16+i*1.29,-4.6,.62+(q()-.5)*.08,{shade:.35});
    for(const y of[-2,1.2,4.4,6.4])f.box(12,.42,.35,C.itaD,0,y,1.0);for(const x of[-3.9,3.9])f.box(.35,11.4,.18,C.tetsu,x,-4.4,1.22);for(const y of[-1.8,1.4,4.6])for(let x=-5;x<=5;x+=1.25)f.sph(.11,C.tetsu,x,y,1.24,{seg:5,hs:4});
    for(const[x,y,a,w]of[[-2.1,2.4,.12,3.2],[1.9,3.1,-.18,2.7],[2.7,5.2,.07,2.9],[-3,5.4,-.1,2.3],[.2,.2,.2,2.6]])f.box(w,.5,.12,C.kare,x,y,1.3,{rz:a});
    for(const k of[-1,1])f.beam([k*2.4,5,1.3],[k*4.4,-4.6,5.6],.24,C.itaD);
    F.solid(9.6,1.4,1,C.itaD,0,W-1.4,-.2,{hit:{noClimb:true}});}
  D.mesh({outline:'thick'});
  // 漏れる水
  const lk=[],lu=[];const strip=(x,y,z,w,s)=>{const o=lk.length/3;for(let i=0;i<=6;i++){const t=i/6,d=t*2.0,yy=y-t*t*(y+4.4);for(const k of[-1,1]){lk.push(x+s*(.1+d),yy,z+k*w*(.5+t*.35));lu.push(k*.5+.5,t);}}return o;};const li=[];
  for(const s of[-1,1])for(const[z,y,w]of[[-23.2,4.4,.35],[-21.3,2.6,.7],[-18.6,3.4,.3],[-16.8,5.6,.55],[-15.1,1.9,.4],[-10.4,3.3,.3],[-28.6,2.4,.35]]){const o=strip(s*31.2,y,z,w,s);for(let i=0;i<6;i++){const a=o+i*2;li.push(a,a+1,a+2,a+2,a+1,a+3);}}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lk,3));lg.setAttribute('uv',new THREE.Float32BufferAttribute(lu,2));lg.setIndex(li);
  const lm=new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:{uT:{value:0},uC:{value:new THREE.Color(1,1,1)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform float uT;uniform vec3 uC;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float k=n(vec2(u.x*6.,u.y*7.-uT*5.)),e=smoothstep(0.,.25,u.x)*smoothstep(1.,.75,u.x);float a=step(.32+u.y*.25,k*.7+e*.5);gl_FragColor=vec4(mix(vec3(.62,.80,.86),vec3(.95,.98,.97),step(.55,k))*uC,a*.85);
    #include <colorspace_fragment>
    }`});
  const leak=new THREE.Mesh(lg,lm);leak.renderOrder=3;zone.group.add(leak);
  // --- 閘門: 西と東に観音開きの扉、まん中に水を分ける扉
  S.box(2.6,T+7.6,7.2,C.ishiD,0,-7.6,CZ,{shade:.3});S.col(2.6,T+8,7,0,-8,CZ,0,{noClimb:true});
  for(const s of[-1,1]){for(let i=0;i<6;i++)S.box(.3,10.6,1.12,tint(i%2?C.ita:C.itaD,(r()-.5)*.2),s*1.4,-6,CZ-2.9+i*1.16,{shade:.35});for(const y of[-1.4,1.2,3.6])S.box(.25,.36,6.8,C.itaD,s*1.62,y,CZ);S.beam([s*1.7,T+.9,CZ],[s*1.7,1.5,CZ],.1,C.nawa);}
  S.box(3.6,.1,7.4,C.ita,0,T,CZ,{shade:0});S.col(3.4,.12,7.4,0,T-.02,CZ);for(const s of[-1,1]){for(const z of[-3.6,0,3.6])S.cyl(.07,.08,1.05,C.itaD,s*1.6,T,CZ+z);S.beam([s*1.6,T+.95,CZ-3.6],[s*1.6,T+.95,CZ+3.6],.05,C.ita);S.col(.16,1.05,7.2,s*1.6,T,CZ,0,{noClimb:true,cam:false});}
  const leaves=[];for(const s of[-1,1]){const gx=s*27;
    for(const k of[-1,1]){const z=CZ+k*3.6;S.box(1.3,16.4,1.3,C.itaD,gx,-6.6,z+k*.35,{shade:.3});S.col(1.3,16,1.3,gx,-6.6,z+k*.35,0,{noClimb:true});S.box(1.5,.35,1.5,C.tetsu,gx,T+.1,z+k*.35);S.beam([gx,8.2,z],[gx,9.3,z-k*1.5],.16,C.itaD,{sq:1});
      const b=new Batch();for(let i=0;i<3;i++)b.box(1.1,11.4,.34,tint(i%2?C.ita:C.itaD,(r()-.5)*.2),{x:.6+i*1.14,y:-.6,shade:.35});for(const y of[-4.4,-1.2,2,4.5])b.box(3.4,.34,.2,C.itaD,{x:1.75,y,z:.24}).box(3.4,.34,.2,C.itaD,{x:1.75,y,z:-.24});b.box(.3,11,.42,C.tetsu,{x:3.3,y:-.6});b.geo(new THREE.TorusGeometry(.26,.06,6,12),C.tetsu,{x:3,y:3.6,z:.4*(s>0?1:-1)*k});
      const o=b.mesh();o.position.set(gx,0,z-k*.05);zone.group.add(o);leaves.push({o,k,s});}
    S.box(1.1,.8,9.6,C.itaD,gx,9.3,CZ,{shade:.2});S.box(2.2,.16,10.6,C.ita,gx,10.1,CZ,{shade:0});
    for(const k of[-1,1])lamp(S,glow,gx+s*.2,8.55,CZ+k*2.2,1.5);
    // 目盛り板(潮位)
    for(let y=-4;y<=4;y++)S.box(.06,.12,y%2?.5:.9,y%2?C.kinari:C.sabi,s*30.5,y,CZ-4.2);S.box(.05,9,.06,C.kinari,s*30.48,-4.2,CZ-4.68);
    // ろくろ
    const L=S.sub(s*23.5,T,11.8,0);L.cyl(.85,.95,.3,C.itaD,0,0,0,{seg:10}).cyl(.3,.34,1.5,C.ita,0,.3,0,{seg:10}).cyl(.42,.42,.5,C.nawa,0,.5,0,{seg:10});for(let i=0;i<2;i++)L.beam([-1.25*Math.cos(i*1.57+.4),1.35,-1.25*Math.sin(i*1.57+.4)],[1.25*Math.cos(i*1.57+.4),1.35,1.25*Math.sin(i*1.57+.4)],.06,C.ita);L.pole(.8,1.5,0,0,0,{noClimb:true});L.beam([0,.75,.4],[s*3,.5,2.9],.05,C.nawa);
    for(let i=0;i<9;i++)L.geo(new THREE.TorusGeometry(.12,.035,5,8),C.tetsu,s*(.9+i*.2),.62,1.0+i*.17,{ry:i%2*1.5,rx:.5});}
  const leafCol=[-1,1].map(s=>zone.box(s*27,-7,CZ,.7,12.2,7,0,{noClimb:true}));
  let open=G.flags.seki_open?1:0;const setLeaf=()=>{const e=open*open*(3-2*open);for(const q of leaves)q.o.rotation.y=q.k*Math.PI/2+q.s*q.k*e*1.5;for(const c of leafCol)c.solid=open<.6;};setLeaf();
  // 鉤をかける所(西の台、水ぎわの鉄の輪)
  zone.interact.push({pos:new THREE.Vector3(-25.2,T,12.9),r:2.4,label:'閘門の輪に鉤をかける',enabled:()=>!G.flags.seki_open,act(){G.audio.sfx('clang');if(G.story?.event)G.story.event('seki_gate');else G.flags.seki_open=true;}});
  // --- 舟で抜ける(乗ったまま)。main は舟の間 interact を出さないので自分で案内する
  let msg='',busy=false;const p0=G.ui.prompt.bind(G.ui);G.ui.prompt=t=>p0(t||(!G.cutscene&&!G.paused?msg:''));
  const side=()=>{const P=G.player,p=P.pos;if(G.zone!==zone||busy||open<.99||P.state!=='boat'||G.cutscene||Math.abs(p.z-CZ)>3.4||Math.abs(p.x)>15)return 0;return Math.sign(p.x)||1;};
  G.until(()=>{const s=side();msg=s?(s<0?'水の高さをそろえて東の海へ':'水の高さをそろえて西の海へ'):'';if(s&&G.input.hit('act')){G.input.eat('act');cross(s);}return false;});
  async function cross(s){busy=true;const P=G.player;P.lock=true;P.bv=0;G.audio.sfx('open');G.cam.kick(.08);await G.fade(.7,async()=>{G.audio.sfx('splash');await G.wait(.7);const x=-s*7,ry=-s*Math.PI/2;P.pos.set(x,zone.water(x,CZ),CZ);P.ry=ry;P.bv=1.5;P.vel.set(0,0,0);G.cam.yaw=ry;G.cam.look.copy(P.pos);G.cam.snapT=1;});P.lock=false;busy=false;}
  // --- 雁木(東西とも。潮位計になる)
  for(const s of[-1,1]){S.solid(3.4,T+8,3.2,C.ishiD,s*31.7,-8,9.6);S.gangi(3.4,s*31.7,T,8.0,Math.PI,9.2,{deep:6});S.stones(3.2,8.6,s>0?33.45:30.05,-4,11.25,0);
    S.solid(.9,1.3,.9,C.ishiL,s*32.8,T,10.6);S.sph(.36,C.ishiL,s*32.8,T+1.4,10.6);for(let z=5;z>-7;z-=3.6)S.geo(new THREE.TorusGeometry(.2,.05,6,10),C.tetsu,s*30.45,(z-8)*.58+T+1.4,z,{ry:Math.PI/2});}
  // --- 番所(瓦葺き。腰高の窓から両方の海を見る)
  {const H=S.sub(-17,T,1.5,Math.PI/2),w=7,d=5,h=2.7;H.solid(w+.6,.4,d+.6,C.ishiD,0,0,0);H.solid(w,.12,d,C.itaL,0,.4,0);
    H.solid(w,h,.16,C.kinari,0,.5,-d/2);for(const k of[-1,1]){H.solid(.16,h,d,C.kinari,k*w/2,.5,0);H.box(.2,.9,d+.02,C.ai,k*w/2,.5,0,{shade:0});H.solid(2.3,1,.16,C.itaD,k*2.3,.5,d/2);H.box(2.3,.4,.16,C.kinari,k*2.3,2.8,d/2);}
    H.box(w+.02,.9,.2,C.ai,0,.5,-d/2,{shade:0});for(const x of[-w/2,-1.15,1.15,w/2])for(const z of[-d/2,d/2])H.box(.22,h+.1,.22,C.itaD,x,.4,z);H.roof(w,d,3.05,1.7,'kawara',{over:.8,gable:C.kinari});
    H.solid(2.2,.75,.9,C.ita,-1.6,.5,-1.6);H.box(.7,.02,.5,C.kinari,-1.7,1.26,-1.6,{ry:.2}).box(.3,.06,.2,C.sabi,-1,1.25,-1.5).cyl(.05,.07,.16,C.sumi,-.8,1.25,-1.8);for(let i=0;i<4;i++)H.beam([2.2+i*.3,.5,-2.1],[2.3+i*.3,2.6,-2.3],.035,C.ita);H.box(1.5,1.1,.06,C.kinari,.8,1.4,-2.38);for(let i=0;i<7;i++)H.box(.04,.12+.1*Math.abs(3-i),.02,i%2?C.ai:C.sabi,.25+i*.18,1.6,-2.34);
    lamp(H,glow,-1.5,2.1,0);const[a,b]=H.at(-1.6,-.6);zone.interact.push({pos:new THREE.Vector3(a,T+.5,b),r:1.7,label:'番所の帳面を見る',act:note(G,['「一の刻、溜め 満水。二の刻、満水。三の刻、満水」','どの日も同じ言葉が並んでいる。筆は、日を追うごとに太く、乱れていく。','欄外に小さく「継ぎ板、あと何枚もつか」。'])});}
  // --- 見張り台
  {const M=S.sub(18,T,-2.5,0),h=8;for(const x of[-1,1])for(const z of[-1,1]){M.beam([x*2.1,0,z*2.1],[x*1.4,h+3,z*1.4],.15,C.itaD);M.pole(.18,3,x*2,0,z*2,{noClimb:true,cam:false});}
    for(const y of[2.6,5.4])for(const[p,q]of[[[-1,-1],[1,1]],[[1,-1],[-1,1]]]){const e=2.1-.7*y/11,e2=2.1-.7*(y+2.2)/11;for(const z of[-1,1])M.beam([p[0]*e,y,z*e],[q[0]*e2,y+2.2,z*e2],.06,C.ita);for(const x of[-1,1])M.beam([x*e,y,p[1]*-e*-1],[x*e2,y+2.2,-p[1]*e2],.06,C.ita);}
    M.solid(4,.18,4,C.ita,0,h,0);for(const[x,z,w,d]of[[0,1.9,4,.08],[-1.9,0,.08,4],[1.9,0,.08,4],[1.2,-1.9,1.6,.08],[-1.5,-1.9,1,.08]]){M.box(w,.1,d,C.itaL,x,h+1,z);M.box(w,.45,d*.6||.05,C.ita,x,h+.2,z);M.col(Math.max(w,.12),1.1,Math.max(d,.12),x,h+.1,z,0,{noClimb:true,cam:false});}
    M.roof(3.4,3.4,h+3,1.1,'ita',{over:.5,hit:false});rope(M,[0,0,-2.6],[0,h+.2,-2.02],.55);M.cyl(.28,.22,.5,C.tetsu,1.3,h+2,.9);
    const y=T+h+.2;ladder(zone,G,[18,T,-5.6,0],[18,y,-3.7,0],'見張り台に登る','縄ばしごを降りる');lamp(M,glow,-1.4,h+.2,1.4,1.1);}
  // --- 台の上の道具: 継ぎ板の山、俵、縄、旗
  {let k=rng(9);for(let i=0;i<14;i++)S.box(4+k()*1.4,.12,.4,tint(k()<.4?C.kare:C.ita,(k()-.5)*.2),-6+(k()-.5)*.3,T+Math.floor(i/3)*.13,-5.6+(i%3)*.44,{ry:(k()-.5)*.06});S.col(5,.7,1.4,-6,T,-5.2);
    bags(S.sub(0,T,0),[2,-7.1],[7,-7.1],3,4);bags(S.sub(0,T,0),[12.4,-7.1],[24,-7.1],4,8);bags(S.sub(0,T,0),[-24,-7.1],[-10,-7.1],4,12);bags(S.sub(0,W,0),[-20,-9.9],[4,-9.9],1,5);bags(S.sub(0,W,0),[13,-9.9],[24,-9.9],1,15);
    for(const[x,z]of[[10,9],[-9,10.5],[22,5]]){S.cyl(.55,.6,.24,C.nawa,x,T,z,{seg:10}).cyl(.42,.5,.2,tint(C.nawa,-.15),x,T+.22,z,{seg:10});}
    for(const[x,z]of[[11.5,8.6],[12.4,9.4],[-26,2]]){S.cyl(.42,.42,.95,C.ita,x,T,z,{seg:9}).cyl(.45,.45,.08,C.tetsu,x,T+.2,z,{seg:9}).cyl(.45,.45,.08,C.tetsu,x,T+.68,z,{seg:9});S.pole(.42,.95,x,T,z);}
    // 南の台: 材木小屋
    const H=S.sub(-13,T,27,Math.PI);for(const x of[-3.6,0,3.6])for(const z of[-1.9,1.9]){H.cyl(.13,.15,2.6,C.itaD,x,0,z);H.pole(.16,2.6,x,0,z);}H.roof(7.6,4.2,2.4,1.1,'ita',{over:.5});for(let i=0;i<9;i++)H.beam([-3,.25+Math.floor(i/3)*.38,-1.2+(i%3)*.42],[3,.25+Math.floor(i/3)*.38,-1.2+(i%3)*.42],.18,tint(C.ita,(k()-.5)*.3),{seg:7});H.col(6.2,1.2,1.4,0,0,-.8);
    bags(S.sub(0,T,0),[10,25],[20,25],3,21);S.rock(1.1,C.ishi,24,T+.2,27,{seed:3});S.pole(1,1,24,T,27);
    for(const[x,z]of[[-27.5,-2],[-27.5,7],[27.5,-2],[27.5,4]]){S.cyl(.1,.12,3.4,C.itaD,x,T,z);S.box(.9,.08,.08,C.itaD,x,T+3.2,z);lamp(S,glow,x+.35,T+2.62,z,1.2);S.pole(.14,3,x,T,z);}}
  // 石柱(堰の由来)
  S.solid(1.3,.4,1,C.ishiD,-5,T,7);S.solid(.8,1.9,.45,C.ishiL,-5,T+.4,7,{rz:.02});for(let i=0;i<3;i++)S.box(.05,1.1,.02,C.sumi,-5.2+i*.2,T+.8,7.23);zone.interact.push({pos:new THREE.Vector3(-5,T,8),r:1.8,label:'石柱を読む',act:note(G,['「この堰、満ちすぎた年に潮を抱き、枯れた年に放つためのもの」','「抱くは一潮かぎり」。そのあとの字は、だれかが漆喰でふさいでいる。'])});
  S.mesh({outline:'thick'});
  A['閘門西']={x:-21.5,y:T,z:10.5,ry:Math.PI*.3};A['閘門東']={x:21.5,y:T,z:10.5,ry:Math.PI*-.3};A['堰の上']={x:0,y:T,z:3,ry:0};
  zone.enemySpots.push({x:-22,y:T,z:-3,kind:'kani',at:'潮堰'},{x:12,y:T,z:3,kind:'nuigara',at:'潮堰'},{x:4,y:T,z:26,kind:'nuigara',at:'潮堰'});
  let was=!!G.flags.seki_open;
  return{update(dt,t){const f=G.flags;if(!!f.seki_open!==was){was=!!f.seki_open;if(was){G.audio.sfx('open');G.cam.kick(.15);}}const g=was?1:0;if(open!==g){open+=Math.sign(g-open)*dt/3.2;open=Math.abs(open-g)<dt/3?g:Math.max(0,Math.min(1,open));setLeaf();}
    const to=f.seki_clear?Math.min(1,(G.tide.west+G.tide.east)/2+.6):LV;lv+=(to-lv)*Math.min(1,dt*.5);if(Math.abs(to-lv)>50)lv=to;pool.position.y=lv-.42*(f.seki_clear?1:.6);leak.visible=!f.seki_clear;pool.material.uniforms.uT.value=lm.uniforms.uT.value=t;pool.material.uniforms.uSky.value.copy(G.env.cur.horizon);const n=1-.55*G.env.night;lm.uniforms.uC.value.setScalar(n);}};
}
