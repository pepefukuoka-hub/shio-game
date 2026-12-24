// 灯明島: 船着き、椿の坂、トモリの小屋、灯明の塔
import {THREE,Batch,Site,C,rng,tint,note,bags,lamp} from './east-kit.js';
import {glowMat} from '../../core/toon.js';
const TX=172,TZ=-146,TY=20,TR=.927;   // 塔の場所と口の向き
export function tomyo(zone,G,glow){
  const W=G.world,A=G.anchors,S=new Site(zone),r=rng(303);
  for(const q of[[163,-90,13],[199,-122,8],[TX,TZ,13]])zone.reserve(...q);
  const way=[[162,-104],[176,-114],[190,-124],[185,-132],[180,-140]],pt=t=>{const L=way.length-1,i=Math.min(L-1,Math.floor(t*L)),k=t*L-i;return[way[i][0]+(way[i+1][0]-way[i][0])*k,way[i][1]+(way[i+1][1]-way[i][1])*k];};
  for(let i=0;i<=12;i++){const[x,z]=pt(i/12);zone.reserve(x,z,3.2);}
  // --- 船着き: 石の突堤と雁木
  const T=2.6,px=163;S.box(5,T+7,19,0x7d776a,px,-7,-86.5);S.col(5,T+7,19,px,-7,-86.5);S.stones(19,T+2.6,px+2.55,-2.6,-77,Math.PI/2);S.stones(19,T+2.6,px-2.55,-2.6,-96,-Math.PI/2);S.stones(1,T+2.6,px-2.5,-2.6,-76.95,0);S.stones(1,T+2.6,px+1.5,-2.6,-76.95,0);
  for(let z=-95;z<-77.5;z+=1.3)for(let k=0;k<3;k++)S.box(1.6,.08,1.22,tint(C.ishiL,(r()-.5)*.24),px-1.64+k*1.64,T-.03,z+(k%2)*.3,{shade:0});
  S.gangi(3.2,px,T,-77,0,6.9,{deep:4});
  for(const[x,z]of[[px-2,-78.5],[px+2,-78.5],[px+2,-86],[px-2,-92]]){S.cyl(.2,.26,.8,C.ishiL,x,T,z,{seg:8});S.sph(.25,C.ishiL,x,T+.82,z,{sy:.6});S.cyl(.27,.27,.12,C.nawa,x,T+.3,z,{seg:8});S.pole(.25,.8,x,T,z);}
  // 灯の台(火のない灯籠)
  S.solid(1,.5,1,C.ishiD,px+1.4,T,-89);S.box(.5,1.5,.5,C.ishiL,px+1.4,T+.5,-89).box(1.05,.16,1.05,C.ishiL,px+1.4,T+2,-89);for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])S.box(.14,.6,.14,C.ishiL,px+1.4+i*.36,T+2.16,-89+j*.36);S.b.cone(1,.55,C.ishiD,{x:px+1.4,y:T+3,z:-89,seg:4,ry:Math.PI/4});
  // 引き上げた舟小屋
  {const H=S.sub(149,2.15,-96,.5);for(const x of[-2.4,2.4])for(const z of[-3,0,3]){H.cyl(.13,.16,2.7,C.itaD,x,0,z);H.pole(.16,2.6,x,0,z);}const R=H.sub(0,0,0,Math.PI/2);R.roof(6.4,4.8,2.3,1.5,'ita',{over:.5});H.solid(2.2,.9,5.6,C.kare,0,.25,0,{hit:{noClimb:true}});H.box(1.7,.1,5,C.sumi,0,1.1,0,{shade:0});for(const z of[-1.6,1.4])H.box(2.7,.25,.3,C.itaD,0,0,z);for(let i=0;i<3;i++)H.beam([2.1,.1,-2.4+i*.2],[2.3,3,-1.8+i*.2],.04,C.ita);
    for(const[a,b]of[[3.6,1],[4.2,-.2]])H.cyl(.4,.45,.8,C.ita,a,0,b,{seg:9}).pole(.45,.8,a,0,b);}
  // --- 坂道: 飛び石と道ばたの低い石、落ち椿
  let prev=null;for(let i=0;i<=74;i++){const[x,z]=pt(i/74),h=W.at(x,z),q=pt(Math.min(1,i/74+.02)),ry=Math.atan2(q[0]-x,q[1]-z)||ry0;var ry0=ry;S.box(1.9+r()*.7,.2,.62,tint(i%2?C.ishi:C.ishiL,(r()-.5)*.2),x+(r()-.5)*.3,h-.12,z,{ry:ry+(r()-.5)*.12,shade:0});
    if(i%2===0)for(const s of[-1,1]){const u=1.75+r()*.35;const X=x+Math.cos(ry)*u*s,Z=z-Math.sin(ry)*u*s;S.rock(.2+r()*.16,C.ishi,X,W.at(X,Z)+.02,Z,{detail:0,seed:i+s,sy:.7});}
    if(i%3!==0)for(let k=0;k<4;k++){const X=x+(r()-.5)*5,Z=z+(r()-.5)*5,H=W.at(X,Z);const c=r()<.85?C.beni:0xe9d9d0;S.b.sph(.085,c,{x:X,y:H+.05,z:Z,sy:.5,seg:6,hs:3,shade:0});S.b.sph(.03,C.hi,{x:X,y:H+.1,z:Z,seg:4,hs:2,shade:0});}}
  // 椿(道の両がわに茂る)
  const cam=new Batch().cyl(.09,.16,1.5,0x6d6152,{y:.7,rz:.07,seg:6}).cyl(.05,.09,1.1,0x6d6152,{x:.28,y:1.5,rz:-.6,seg:5}).cyl(.05,.09,1.1,0x6d6152,{x:-.25,y:1.5,rz:.55,seg:5});
  const blobs=[[0,2.5,0,1.15],[.85,2.0,.3,.85],[-.8,2.1,-.2,.9],[.15,1.9,-.85,.8],[-.1,1.8,.85,.75],[.1,3.25,.1,.75]];for(const[x,y,z,s]of blobs)cam.rock(s,s>.8?C.tsuba:C.tsubaL,{x,y,z,sy:.85,seed:x*5+y,shade:.45});
  const plain=cam.geometry();for(let i=0;i<20;i++){const b=blobs[i%6],a=r()*6.28,e=(r()-.25)*1.2,q=b[3]*1.0;const x=b[0]+Math.cos(a)*Math.cos(e)*q,y=b[1]+Math.sin(e)*q*.85,z=b[2]+Math.sin(a)*Math.cos(e)*q;cam.sph(.095,i%7===6?0xf0e2da:C.beni,{x,y,z,seg:5,hs:3,shade:0}).sph(.042,C.hi,{x:x+Math.cos(a)*.07,y:y+Math.sin(e)*.07,z:z+Math.sin(a)*.07,seg:4,hs:2,shade:0});}
  const list=[];const put=(x,z,s,m=13.5)=>{const h=W.at(x,z);if(h<1.7||Math.hypot(x-199,z+122)<7.5||Math.hypot(x-TX,z-TZ)<m)return;list.push([x,h-.1,z,s,r()*6]);zone.reserve(x,z,1);zone.cyl(x,h-.5,z,.22,3,{noClimb:true,cam:false});};
  for(let i=1;i<=30;i++){const[x,z]=pt(i/30),q=pt(Math.min(1,i/30+.03)),p=pt(Math.max(0,i/30-.03)),a=Math.atan2(q[0]-p[0],q[1]-p[1]);for(const s of[-1,1]){const u=2.9+r()*.7;put(x+Math.cos(a)*u*s,z-Math.sin(a)*u*s,.85+r()*.35);if(r()<.5){const v=5.2+r()*3;put(x+Math.cos(a)*v*s,z-Math.sin(a)*v*s,.9+r()*.5);}}}
  for(let i=0;i<9;i++){const a=TR+1.1+i*.5;put(TX+Math.sin(a)*13.4,TZ+Math.cos(a)*13.4,.9+r()*.4,8);}
  {const g=cam.geometry(),o=new THREE.Object3D(),m=new THREE.InstancedMesh(g,G.matInst,list.length),q=new THREE.InstancedMesh(plain,G.olInst,list.length);list.forEach((s,i)=>{o.position.set(s[0],s[1],s[2]);o.rotation.y=s[4];o.scale.setScalar(s[3]);o.updateMatrix();m.setMatrixAt(i,o.matrix);q.setMatrixAt(i,o.matrix);});m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();q.computeBoundingSphere();zone.group.add(m,q);}
  // --- トモリの小屋(椿の油をしぼる)
  {const h0=W.at(199,-122),H=S.sub(199,h0,-122,-Math.PI/2-.2),w=6,d=4.6,h=2.3;H.solid(w+.5,.4,d+.5,C.ishiD,0,-.1,0);H.solid(w,.1,d,C.itaL,0,.3,0);
    const wall=(L,x,z,ry)=>{const t=H.sub(x,.4,z,ry);for(let u=-L/2+.21;u<L/2;u+=.42)t.box(.4,h,.1,tint(r()<.3?C.kare:C.ita,(r()-.5)*.24),u,0,0,{shade:.2});t.col(L,h+.4,.16,0,0,0);};
    wall(w,0,-d/2,0);wall(d,-w/2,0,Math.PI/2);wall(d,w/2,0,Math.PI/2);wall(1.9,-2.05,d/2,0);wall(1.9,2.05,d/2,0);H.box(w,.3,.14,C.itaD,0,2.45,d/2);for(const x of[-w/2,-1.1,1.1,w/2])for(const z of[-d/2,d/2])H.box(.2,h+.35,.2,C.itaD,x,.3,z);
    H.roof(w,d,2.35,2.1,'kaya',{over:.75});H.box(1.05,.95,.04,C.ai,-.52,1.75,d/2+.06,{rz:.02,shade:.05}).box(1.05,.95,.04,C.ai,.54,1.75,d/2+.06,{rz:-.02,shade:.05}).box(.3,.3,.03,C.kinari,0,2.1,d/2+.09,{rz:.78,shade:0});
    // 中: 囲炉裏、寝床、油しぼり、壺
    H.box(1.2,.12,1.2,C.itaD,0,.4,0).box(.95,.1,.95,0x4a443f,0,.45,0);H.cyl(.24,.17,.26,C.tetsu,0,.85,0,{seg:10});H.beam([0,1.1,0],[0,3.6,0],.025,C.nawa);glow.cyl(.2,.24,.06,0xff9a4a,{x:H.at(0,0)[0],y:h0+.58,z:H.at(0,0)[1],shade:0});
    H.box(1.1,.16,2.1,C.aiLight,-2.2,.4,-.9).box(1,.14,.4,C.kinari,-2.2,.55,-1.7);H.solid(.9,.9,1.6,C.itaD,2.35,.4,-1);H.beam([2.35,1.4,-1.8],[2.35,1.75,.7],.1,C.ita);H.cyl(.16,.13,.2,C.kinari,2.35,1.3,-.2,{seg:9});for(let i=0;i<5;i++)H.cyl(.15,.19,.42,i%2?C.sabi:0x7a4632,-1.1+i*.44,.4,-d/2+.35,{seg:9}).sph(.12,C.kinari,-1.1+i*.44,.84,-d/2+.35,{sy:.4});
    lamp(H,glow,1.45,1.9,d/2+.3,1.1);
    // 外: 椿の実を干すむしろ、薪、縁台
    H.box(2,.05,1.5,C.wara,-3.9,0,3.6,{shade:0});for(let i=0;i<40;i++)H.sph(.055,i%4?0x5d3426:C.beni,-3.9+(r()-.5)*1.7,.08,3.6+(r()-.5)*1.2,{seg:4,hs:3});H.solid(1.9,.42,.6,C.ita,2.4,0,3.2);for(let i=0;i<18;i++)H.beam([w/2+.35,.12+Math.floor(i/6)*.2,-1.7+(i%6)*.24],[w/2+1.15,.12+Math.floor(i/6)*.2,-1.7+(i%6)*.24],.1,tint(C.ita,(r()-.5)*.4));H.col(.9,.75,1.6,w/2+.75,0,-1.1);
    const[a,b]=H.at(0,3.4);A['トモリの小屋']={x:a,y:W.at(a,b),z:b,ry:H.ry};const[c,e]=H.at(2.35,.2);zone.interact.push({pos:new THREE.Vector3(c,h0+.4,e),r:1.5,label:'油しぼりを見る',act:note(G,['椿の実をつぶして、くさびで締める道具。受け皿に、まだ半分も溜まっていない。','壁に刻み目。一晩ぶんの油を一つと数えているらしい。四十本目で止まっている。'])});}
  // --- 灯明の塔
  const K=S.sub(TX,TY,TZ,TR),wa=new THREE.Vector3();
  K.cyl(6.6,7,.5,C.ishiD,0,-.35,0,{seg:16});K.pole(6.7,.5,0,-.35,0);
  K.cyl(4.35,5.5,8.2,0x7b7568,0,0,0,{seg:18});K.pole(5.35,8.2,0,0,0,{noClimb:true});
  for(let j=0;j<9;j++){const y=j*.91,R=5.52-1.15*(y+.45)/8.2,n=20-Math.floor(j/2),off=(j%2)*.5;for(let i=0;i<n;i++){const a=(i+off)/n*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.27&&y<3.3)continue;const wet=j<2;K.box(2*Math.PI*R/n-.06,.86,.4,tint(wet?C.moss:r()<.35?C.ishiD:r()<.8?C.ishi:C.ishiL,(r()-.5)*.2),Math.sin(a)*R,y,Math.cos(a)*R,{ry:a,rx:-.13});}}
  // 口
  for(const s of[-1,1]){K.solid(.95,3.6,1.9,C.ishiL,s*1.6,0,5.3,{hit:{noClimb:true}});K.box(1.1,.4,2.05,C.ishiD,s*1.6,0,5.3);}K.box(4.6,.75,2.2,C.ishiL,0,3.5,5.3);K.box(3.6,.4,1.9,C.ishi,0,4.2,5.25);K.box(2.3,3.5,.5,0x14171f,0,0,5.36,{shade:0});
  for(let i=0;i<3;i++)K.solid(3.6-i*.2,.16*(3-i),.55,tint(C.ishiL,i*.05),0,.1,6.9+i*.5);
  K.beam([-2.2,3.9,6.5],[2.2,3.9,6.5],.09,C.nawa);for(let i=-3;i<=3;i++){K.box(.28,.34,.03,C.kinari,i*.55,3.45,6.52,{rz:(r()-.5)*.2,shade:0});}
  // 木組み
  const y0=8.2,y1=18.2,R0=4.0,R1=2.9,P=(i,y)=>{const a=(i+.5)/8*Math.PI*2,R=R0+(R1-R0)*(y-y0)/(y1-y0);return[Math.sin(a)*R,y,Math.cos(a)*R];};
  K.cyl(4.9,4.9,.25,C.ita,0,y0,0,{seg:8,ry:Math.PI/8});for(let i=0;i<16;i++){const a=i/16*Math.PI*2;K.cyl(.06,.06,.95,C.itaD,Math.sin(a)*4.6,y0+.2,Math.cos(a)*4.6);const b=(i+1)/16*Math.PI*2;K.beam([Math.sin(a)*4.6,y0+1.1,Math.cos(a)*4.6],[Math.sin(b)*4.6,y0+1.1,Math.cos(b)*4.6],.05,C.ita);}
  K.cyl(2.0,3.0,y1-y0,0x4b3a2c,0,y0,0,{seg:8,ry:Math.PI/8});for(let i=0;i<24;i++){const a=i/24*Math.PI*2;if(i%6===0)continue;K.beam([Math.sin(a)*3.05,y0,Math.cos(a)*3.05],[Math.sin(a)*2.05,y1,Math.cos(a)*2.05],.3,tint(i%2?C.ita:C.itaD,(r()-.5)*.2),{sq:1,d:.05});}
  for(let i=0;i<8;i++){K.beam(P(i,y0),P(i,y1),.2,C.itaD);for(let j=0;j<4;j++){const a=y0+j*2.5,b=a+2.5;K.beam(P(i,b),P(i+1,b),.11,C.ita);if((i+j)%2)K.beam(P(i,a),P(i+1,b),.07,C.itaL);else K.beam(P(i+1,a),P(i,b),.07,C.itaL);}}
  // 火の間
  K.cyl(4.2,3.4,.3,C.itaD,0,y1,0,{seg:8,ry:Math.PI/8});K.cyl(4.2,4.2,.12,C.ita,0,y1+.3,0,{seg:8,ry:Math.PI/8});for(let i=0;i<8;i++){const q=i=>{const a=(i+.5)/8*Math.PI*2;return[Math.sin(a),Math.cos(a)];},[s,c]=q(i),[s2,c2]=q(i+1);K.beam([s*3.9,y1+.4,c*3.9],[s*3.9,y1+1.4,c*3.9],.07,C.itaD);K.beam([s*3.9,y1+1.35,c*3.9],[s2*3.9,y1+1.35,c2*3.9],.06,C.ita);K.beam([s*2.3,y1+.3,c*2.3],[s*2.3,y1+3.4,c*2.3],.12,C.itaD);K.beam([s*2.3,y1+3.2,c*2.3],[s*3.6,y1+3.5,c*3.6],.08,C.ita);}
  K.cyl(.5,.8,.7,C.ishiD,0,y1+.3,0,{seg:9}).cyl(1.25,.55,.5,C.tetsu,0,y1+1,0,{seg:12});
  K.b.cyl(1.1,4.6,1.7,0x5b4a3c,{y:y1+4.25,seg:8,ry:Math.PI/8,parent:K.m,shade:.3});K.b.cyl(4.75,4.75,.22,C.itaD,{y:y1+3.4,seg:8,ry:Math.PI/8,parent:K.m});for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;K.beam([Math.sin(a)*4.75,y1+3.45,Math.cos(a)*4.75],[Math.sin(a)*1.1,y1+5.15,Math.cos(a)*1.1],.12,C.kiDark);}
  K.cyl(.35,1.2,.7,C.tetsu,0,y1+5.05,0,{seg:8}).cyl(.08,.1,1.6,C.tetsu,0,y1+5.7,0).sph(.24,C.sabi,0,y1+7.3,0);
  // 丘: 低い石垣と舟人の石
  for(let i=0;i<12;i++){const a=TR+.9+i*.4;if(i>10)break;const X=TX+Math.sin(a)*12,Z=TZ+Math.cos(a)*12;const t=S.sub(X,W.at(X,Z)-.2,Z,a);t.solid(4.4,.95,.7,tint(C.ishi,(r()-.5)*.14),0,0,0,{shade:.3});for(let k=0;k<3;k++)t.box(1.4,.14,.8,tint(C.ishiL,(r()-.5)*.2),-1.45+k*1.45,.93,0,{ry:(r()-.5)*.06});}
  for(let i=0;i<7;i++){const[X,Z]=K.at(-6.5-(i%4)*.95,5.2+Math.floor(i/4)*1.1);S.rock(.34+r()*.12,C.ishiL,X,TY+.3,Z,{sy:1.7,seed:i+2});}{const[X,Z]=K.at(-7.8,6.6);zone.interact.push({pos:new THREE.Vector3(X,TY,Z),r:2.2,label:'並んだ石を見る',act:note(G,['名のない石が七つ。どれも、海のほうを向いて据えてある。','いちばん新しい石の前に、水を張った椀。椿の花が一輪、浮いている。'])});}
  S.mesh({outline:'thick'});
  // 扉
  const door=new Batch();for(let i=0;i<4;i++)door.box(.56,3.3,.14,tint(i%2?C.ita:C.itaD,.04),{x:-.86+i*.57,y:1.75,shade:.3});for(const y of[.7,2.7])door.box(2.25,.2,.08,C.tetsu,{y,z:.1});door.geo(new THREE.TorusGeometry(.14,.035,6,12),C.tetsu,{x:.12,y:1.6,z:.16});const dm=door.mesh();dm.rotation.y=TR;const dp=K.at(0,5.75);dm.position.set(dp[0],TY,dp[1]);zone.group.add(dm);const dc=K.col(2.3,3.4,.4,0,0,5.75,0,{noClimb:true});
  const[ix,iz]=K.at(0,6.7),ip=new THREE.Vector3(ix,TY+.4,iz);let going=false;
  zone.interact.push({pos:ip,r:2,label:()=>G.flags.tou_open?'塔へ入る':'塔の戸を調べる',act(){if(!G.flags.tou_open)return note(G,['戸は内がわから、水の重みで押さえられているようだ。びくともしない。'])();if(going)return;going=true;setTimeout(()=>going=false,1500);if(G.story?.event)G.story.event('enter_tou');else G.go('tou');}});
  // 灯と光の帯
  const fire=new THREE.Group(),fm=glowMat(0xffd27a),f1=new THREE.Mesh(new THREE.SphereGeometry(.72,12,8),fm);f1.scale.y=1.35;fire.add(f1);
  const hm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;uniform float k;void main(){float d=length(u);gl_FragColor=vec4(vec3(1.,.72,.34)*k*(pow(max(0.,1.-d),2.2)*.75+step(d,.42)*.10),1.);}'});fire.add(new THREE.Mesh(new THREE.PlaneGeometry(15,15),hm));fire.position.set(TX,TY+y1+2.1,TZ);zone.group.add(fire);
  const bp=[],bu=[],bi=[],BL=210;for(const s of[1,-1])for(const[ex,ey]of[[1,0],[0,1]]){const o=bp.length/3;for(const[l,w]of[[1.2,.7],[BL,13]])for(const e of[-1,1]){bp.push(ex*e*w*(ey?0:1),ey*e*w*.45-(l>9?9:0),s*l);bu.push(e,l/BL);}bi.push(o,o+1,o+2,o+2,o+1,o+3);}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(bu,2));bg.setIndex(bi);const bm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k;void main(){float e=1.-abs(u.x);float a=(smoothstep(0.,.5,e)*.6+step(.45,e)*.25)*pow(1.-u.y,1.3)*k;gl_FragColor=vec4(vec3(1.,.70,.34)*a*1.5,1.);}'});
  const beam=new THREE.Mesh(bg,bm);beam.position.copy(fire.position);beam.renderOrder=4;beam.frustumCulled=false;zone.group.add(beam);
  A['灯明の船着き']={x:163,y:zone.floor(163,-93,3).y,z:-93,ry:Math.PI*.95};{const[x,z]=K.at(0,9.5);A['塔の口']={x,y:Math.max(W.at(x,z),zone.floor(x,z,TY+.6).y),z,ry:TR+Math.PI};}
  zone.enemySpots.push({x:152,y:W.at(152,-106),z:-106,kind:'kani',at:'灯明島の浜'},{x:177,y:W.at(177,-103),z:-103,kind:'nuigara',at:'灯明島の浜'},{x:164,y:W.at(164,-152),z:-152,kind:'funashizu',at:'塔の丘'});
  return{update(dt,t){const F=G.flags,lit=!!F.tou_clear,op=!!F.tou_open;dm.visible=!op;dc.solid=!op;fire.visible=lit;const n=Math.max(G.env.night,G.env.name==='arashi'?.5:G.env.name==='yuu'?.35:0);beam.visible=lit&&n>.03;if(lit){f1.scale.set(1+Math.sin(t*9)*.05,1.35+Math.sin(t*13)*.09,1);hm.uniforms.k.value=.45+n*.65+Math.sin(t*7)*.04;bm.uniforms.k.value=n*.5;beam.rotation.y=t*.32;}}};
}
