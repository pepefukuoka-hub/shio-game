// 潮堰の決戦。倒すのではなく、割れる堰から連れ出す
import * as THREE from 'three';
import {Zone} from '../core/zone.js';import {Batch,PAL} from '../core/toon.js';import {waterPlane} from '../world/sea.js';import {Figure} from '../actors/figure.js';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),W=13,D=9; // 台の半分の幅と奥行
export class Seki extends Zone{
  constructor(G){
    super(G,'seki');this.sky='arashi';this.music='nushi';this.noTide=true;this.floorY=-14;this.spawn={x:0,y:0,z:6,ry:Math.PI};this.leaks=[];this.flood=-1;this.ph=0;
    this.build();this.buildGates();this.dress();
    this.reserv=waterPlane(90,60,{depth:6,deep:0x22394a,mid:0x35566a});this.add(this.reserv,0,1.1,-D-32);
    this.low=waterPlane(180,140,{depth:7,deep:0x22394a});this.add(this.low,0,-6,60);
    this.sheet=waterPlane(W*2,D*2,{depth:.5,mid:0x5f8796,shal:0x9fc0bd});this.sheet.visible=false;this.add(this.sheet,0,0,0);
  }
  water(){return this.flood;}
  /** 山場の飾り: 床の潮輪、かがり火、裂けた幟、土嚢、雨、稲光 */
  dress(){
    const b=new Batch(),ring=(a,c,w,y)=>b.geo(new THREE.RingGeometry(a,a+w,48),c,{y,rx:-Math.PI/2,shade:0});
    ring(1.2,0xf1ece0,.28,.022);ring(2.3,0xb5382a,.42,.022);ring(3.5,0xf1ece0,.2,.022);
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2,l=i%4?.45:.95;b.box(.14,.02,l,i%4?0xf1ece0:0xb5382a,{x:Math.sin(a)*(4.1+l/2),y:.016,z:Math.cos(a)*(4.1+l/2),ry:a,shade:0});}
    // 左右に積んだ土嚢と継ぎ板。ひとりで支えてきた跡
    let k=7;const rnd=()=>(k=(k*16807)%2147483647)/2147483647;
    for(const q of[-1,1]){for(let i=0;i<9;i++){const row=i<5?0:i<8?1:2;b.sph(.46,row%2?0xb9a582:0xa8956f,{x:q*(W-.95)+(rnd()-.5)*.2,y:.2+row*.34,z:-6.6+(i<5?i:i<8?i-4.5:i-6)*.82,sx:.8,sy:.45,sz:1,seg:9,hs:6});}
      for(let i=0;i<4;i++)b.box(.16,3+rnd(),.36,i%2?PAL.ki:PAL.kiDark,{x:q*(W-.65),y:1.3,z:1.5+i*.55,rz:q*(.16+rnd()*.1),shade:.3});}
    const F=[[-9.6,-5.4],[9.6,-5.4],[-11.4,5.6],[11.4,5.6]];
    for(const[x,z]of F){for(let i=0;i<3;i++){const a=i*2.09;b.cyl(.05,.05,1.75,PAL.sumi,{x:x+Math.sin(a)*.26,y:.8,z:z+Math.cos(a)*.26,rx:Math.cos(a)*-.28,rz:Math.sin(a)*.28,seg:6});}b.cyl(.48,.3,.42,0x3a3f4a,{x,y:1.62,z,seg:10}).cyl(.5,.5,.07,PAL.sabi,{x,y:1.82,z,seg:10});}
    this.add(b.mesh({outline:true}));for(const[x,z]of F)this.cyl(x,0,z,.45,2,{cam:false,noClimb:true});
    // 火と幟は毎こま形を変える
    const fm=new THREE.MeshBasicMaterial({vertexColors:true,fog:false});this.fires=F.map(([x,z],i)=>{const m=new THREE.Mesh(new Batch().cone(.36,1.05,0xff7a2a,{y:.5,seg:7,shade:0}).cone(.24,.75,0xffc34a,{y:.42,z:.06,seg:6,shade:0}).cone(.12,.45,0xfff3c4,{y:.34,z:.12,seg:5,shade:0}).geometry(),fm);this.add(m,x,1.8,z);return{m,i};});
    this.glow=[-1,1].map(q=>{const l=new THREE.PointLight(0xff9a4a,26,15,1.7);this.add(l,q*9.4,2.9,-4.6);return l;});
    this.flags=[-9.5,-3.2,3.2,9.5].map((x,i)=>{const g=new THREE.PlaneGeometry(.95,3.5,3,9);g.translate(0,-1.75,0);const c=[],P=g.attributes.position,A=new THREE.Color(i%3?0xb5382a:0x23407a),B=new THREE.Color(0xf1ece0);for(let j=0;j<P.count;j++){const y=-P.getY(j),q=y>.7&&y<1.2||y>1.9&&y<2.1?B:A;c.push(q.r,q.g,q.b);if(y>3.3)P.setY(j,-3.5+Math.abs((j*7)%5-2)*.22);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));this.add(m,x,6.1,-D+.72);return{m,base:P.array.slice()};});
    // 雨: 線の集まり1つ。頂点の計算だけで落とす
    const n=this.G.low||this.G.weak?260:620,v=[],e=[];for(let i=0;i<n;i++){const x=(rnd()-.5)*34,y=rnd()*14,z=(rnd()-.5)*30;v.push(x,y,z,x,y,z);e.push(0,1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('e',new THREE.Float32BufferAttribute(e,1));
    this.rain=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'attribute float e;uniform float t;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*17.,14.);p.x+=p.y*.16+e*.09;p.y+=e*.55;a=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.86,.92,.96,.1+.38*a);}'}));this.rain.frustumCulled=false;this.add(this.rain,0,0,0);
    this.bolt=new THREE.DirectionalLight(0xdfeaff,0);this.add(this.bolt,-6,14,-12);this.boltT=6;
  }
  mood(dt,t){
    for(const{m,i}of this.fires){const s=1+Math.sin(t*13+i*2)*.12+Math.sin(t*23+i)*.08;m.scale.set(1.05-.1*s,s,1.05-.1*s);m.rotation.set(Math.sin(t*5+i)*.08,t*1.7+i,-.14+Math.sin(t*7+i)*.07);}
    this.glow.forEach((l,i)=>l.intensity=26+Math.sin(t*11+i*3)*4+Math.sin(t*19+i)*3);this.rain.material.uniforms.t.value=t;
    for(const[i,f]of this.flags.entries()){const A=f.m.geometry.attributes.position;for(let j=0;j<A.count;j++){const y=-f.base[j*3+1];A.setZ(j,.1+y*.1+Math.sin(t*4.2+i*1.7-y*1.9)*.055*y);A.setX(j,f.base[j*3]+Math.sin(t*2.6+i-y)*.04*y);}A.needsUpdate=true;}
    // 稲光は弱く短く(画面の揺れを減らす設定では出さない)
    this.boltT-=dt;if(this.boltT<0){this.boltT=7+Math.random()*9;if(!this.G.calm)this.flash=.5;}this.flash=Math.max(0,(this.flash||0)-dt);this.bolt.intensity=this.flash*3.2;
  }
  build(){
    const b=new Batch(),st=[0x8d8f92,0xa09c92,0x7b8087];
    for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++)b.box(1.96,.6,1.96,st[Math.abs(i*7+j*3)%3],{x:i*2,y:-.3-(((i*5+j*11)%3+3)%3)*.015,z:j*2,shade:.1});
    for(let r=0;r<5;r++)for(let i=-6;i<=6;i++)b.box(1.9,1.5,1.2,st[(r+i+12)%3],{x:i*2+(r%2?.5:0),y:-1.4-r*1.55,z:D+.2+r*.35});
    for(const s of[-1,1]){b.box(.9,1.0,D*2+1,PAL.iwa,{x:s*(W+.1),y:.5});for(let k=0;k<4;k++)b.box(1.15,.35,1.1,0x9a9388,{x:s*(W+.1),y:1.1,z:-7+k*4.6});}
    b.box(W*2+2,.35,.5,PAL.kiDark,{y:.45,z:D-.1});for(let i=-4;i<=4;i++)b.box(.3,.9,.3,PAL.kiDark,{x:i*3,y:.3,z:D-.1});
    // 奥の大梁と柱
    for(const x of[-9.5,-3.2,3.2,9.5])b.box(1,8,1,PAL.kiDark,{x,y:3,z:-D});b.box(22,1,1.2,PAL.kiDark,{y:6.6,z:-D});b.box(20,.5,.6,PAL.ki,{y:5.2,z:-D+.2});
    for(const x of[-9.5,9.5])b.cone(1.5,1,PAL.kawara,{x,y:7.6,z:-D,seg:4,ry:Math.PI/4});
    this.add(b.mesh({outline:true}));
    this.box(0,-1,0,W*2+1,1,D*2+1);for(const s of[-1,1])this.box(s*(W+.1),0,0,.9,3.5,D*2+1,0,{noClimb:true,cam:false});
    this.box(0,0,D,W*2+2,3,.6,0,{noClimb:true,cam:false});this.box(0,0,-D,W*2+2,7,1,0,{noClimb:true});
    this.beam=new Batch().box(7,.7,.8,PAL.kiDark).box(.2,.8,.9,PAL.sumi,{x:-2.2}).box(.2,.8,.9,PAL.sumi,{x:2.2}).mesh();this.beam.visible=false;this.add(this.beam,0,3,-6);
  }
  /** 三つの水門。鉤(hook)か払い(heavy)で引き上げる */
  buildGates(){
    this.gates=[-6.35,0,6.35].map((x,i)=>{
      const o=new Batch().box(5,4.6,.5,PAL.ki,{y:2.3}).box(5.1,.35,.65,PAL.kiDark,{y:.9}).box(5.1,.35,.65,PAL.kiDark,{y:3.5}).geo(new THREE.TorusGeometry(.42,.09,8,18),PAL.sabi,{y:1.9,z:.42}).mesh();this.add(o,x,0,-D+.75);
      const g={i,pos:new THREE.Vector3(x,.9,-D+1.25),radius:.7,height:1.9,lockable:false,solid:false,dead:false,open:0,obj:null,mesh:o,x};
      g.onHit=h=>{if(this.ph!==2||g.open)return false;if(h.kind!=='hook'&&h.kind!=='heavy')return'guard';this.openGate(g);return'hit';};this.spawnEntity(g);return g;});
  }
  enter(){
    const G=this.G;G.checkpoint=null;this.reset();if(this.started)return;this.started=true;
    G.scene_(async()=>{G.cam.shot([5,2.4,3],[0,1.4,-3],0,42);await G.ui.say('ガンジ',['鉤棒か。樋門番の持ち方だ。','……ハマネと、同じだな。']);await G.ui.say('トセ',['止めます。あなたごと。']);});
  }
  onRetry(){this.reset();}
  exit(){this.G.ui.bossBar('',null);this.G.checkpoint=null;}
  reset(){
    const G=this.G;this.ph=1;this.flood=-1;this.sheet.visible=false;this.beam.visible=false;this.surge=0;this.done=false;
    for(const g of this.gates){g.open=0;g.lockable=false;g.mesh.position.y=0;}
    if(this.boss)this.removeEntity(this.boss);this.boss=new Ganji(this);this.spawnEntity(this.boss);G.checkpoint={x:0,y:0,z:6,ry:Math.PI};G.ui.bossBar('潮番頭　ガンジ',1);G.ui.objective('ガンジを止める');G.audio.music('nushi');
  }
  async phase2(){
    const G=this.G,B=this.boss;this.ph=0;B.go('kneel');G.cam.kick(.7);G.audio.sfx('crack');
    await G.scene_(async()=>{G.cam.shot([0,3.2,2],[0,2.2,-D],.8,50);await G.wait(.9);G.audio.sfx('water_down');G.cam.kick(.6);await G.ui.say('ガンジ',['板が……！ 押さえろ、押さえればまだ。'],{mood:'shock'});await G.ui.say('トセ',['押さえるから割れるんです。逃がさないと！']);});
    if(this.boss!==B)return;this.ph=2;B.go('idle');for(const g of this.gates)g.lockable=true;this.surge=5;G.ui.bossBar('堰の重み',1);G.ui.objective('奥の水門を三つ、鉤で引き上げる');G.ui.hint?.('水門の輪に「道具」か「払い」。高波は跳んでかわす',7);
  }
  openGate(g){
    const G=this.G;g.open=.01;g.lockable=false;G.audio.sfx('gate');G.audio.sfx('water_down');G.cam.kick(.4);const n=this.gates.filter(q=>q.open).length;G.ui.bossBar('堰の重み',1-n/3);if(n===3)this.phase3();
  }
  async phase3(){
    const G=this.G,B=this.boss;this.ph=0;this.wave=null;await G.wait(1);
    await G.scene_(async()=>{B.pos.set(0,0,-5.6);B.ry=0;B.go('hold');G.player.place(0,0,1.5,Math.PI);this.beam.visible=true;this.beam.position.set(0,2.25,-5.7);G.audio.sfx('crack');G.cam.kick(.9);G.cam.shot([2.6,1.5,-1.6],[0,1.5,-5.6],0,42);await G.wait(.7);
      await G.ui.say('ガンジ',['行け！ 梁はおれが持つ。……それが、番頭だ。'],{mood:'pain'});await G.ui.say('トセ',['その番、ひとりでやるって決めたのは、だれですか。']);});
    if(this.boss!==B)return;this.ph=3;this.pull=0;this.pullT=26;B.lockable=true;G.ui.objective('ガンジを鉤で引き出す');G.ui.hint?.('叩くのではなく「道具」の鉤で引く',6);G.ui.bossBar('梁の支え',1);
  }
  async finish(){
    const G=this.G,B=this.boss;if(this.done)return;this.done=true;this.ph=0;G.ui.bossBar('',null);B.go('kneel');B.pos.set(0,0,-1.2);
    await G.scene_(async()=>{G.cam.shot([5,2.6,3.4],[0,1.4,-4.5],.3,48);await G.until(dt=>{this.beam.position.y-=dt*7;return this.beam.position.y<.35;});G.cam.kick(1);G.audio.sfx('hitHeavy');G.audio.sfx('rumble');G.fx.burst(0,.5,-5.6,PAL.ki,24,7);await G.wait(1.1);
      await G.ui.say('ガンジ',['……なぜ引いた。'],{mood:'sad'});await G.ui.say('トセ',['樋門番だから。','重すぎるときは、引くんです。押さえるんじゃなくて。']);});
    G.story?.event('seki_clear');
  }
  update(dt,t){
    super.update(dt,t);this.mood(dt,t);const G=this.G,P=G.player;for(const m of[this.reserv,this.low,this.sheet]){m.material.uniforms.uT.value=t;m.material.uniforms.uSky.value.copy(G.env.cur.horizon);}
    this.reserv.position.y=1.1+Math.sin(t*.8)*.2;
    for(const g of this.gates){if(g.open){g.open=Math.min(1,g.open+dt/1.4);g.mesh.position.y=g.open*3.4;if(Math.random()<dt*40)G.fx.spawn(g.x+(Math.random()-.5)*4,1+Math.random(),-D+1,(Math.random()-.5)*2,1,5+Math.random()*4,.1,.7,0xe6efec);}
      else if(this.ph>=2||this.ph===0&&this.surge)if(Math.random()<dt*7)G.fx.spawn(g.x+(Math.random()-.5)*4,2+Math.random()*2,-D+1,0,.5,4+Math.random()*3,.06,.6,0xe6efec);}
    if(G.cutscene)return;
    // 板のすきまから来る高波。跳ぶか転がってかわす
    if(this.ph===2){this.surge-=dt;if(this.surge<1.1&&!this.warn){this.warn=true;G.audio.sfx('rumble');G.cam.kick(.15);}if(this.surge<0){this.surge=6.5;this.warn=false;this.wave={z:-D+1,hit:false};this.sheet.visible=true;G.audio.sfx('wave');}}
    if(this.wave){const w=this.wave;w.z+=dt*9;for(let i=0;i<4;i++)G.fx.spawn((Math.random()-.5)*W*2,.1,w.z,0,2.2+Math.random()*1.5,2,.13,.45,0xf2f6f2);this.sheet.position.set(0,.09,w.z-D);if(!w.hit&&Math.abs(P.pos.z-w.z)<.6&&P.pos.y<.55){w.hit=true;P.hurt(1,{x:P.pos.x,z:P.pos.z-1},{heavy:true});}if(w.z>D-.5){this.wave=null;this.sheet.visible=false;}}
    if(this.ph===3){this.pullT-=dt;G.ui.bossBar('梁の支え',this.pullT/26);this.beam.position.y=2.25-Math.sin(t*22)*.02;if(this.pullT<=0){this.pullT=14;G.cam.kick(.6);G.audio.sfx('crack');P.hurt(1,{x:0,z:-6},{heavy:true,noParry:true});}}
  }
}
/** ガンジ。大きな杭打ちの槌を使う */
class Ganji{
  constructor(z){
    this.z=z;this.G=z.G;this.fig=new Figure(z.G.story?.CAST?.['ガンジ']?{...z.G.story.CAST['ガンジ'],prop:null,battle:true}:{scale:1.14,wide:1.2,top:PAL.sumi,hairStyle:'topknot',beard:true});this.obj=this.fig.group;this.pos=new THREE.Vector3(0,0,-3);this.ry=0;this.radius=.5;this.height=1.8;this.lockable=true;this.solid=true;this.dead=false;this.hp=this.max=30;this.t=0;this.st='idle';this.cd=1.6;this.side=1;this.vel=new THREE.Vector3();
    const m=new Batch().cyl(.032,.036,1.7,PAL.ki,{y:.35}).cyl(.21,.21,.62,PAL.kiDark,{y:1.15,rz:Math.PI/2,seg:12}).cyl(.225,.225,.07,PAL.sumi,{x:.24,y:1.15,rz:Math.PI/2,seg:12}).cyl(.225,.225,.07,PAL.sumi,{x:-.24,y:1.15,rz:Math.PI/2,seg:12}).mesh();m.rotation.x=Math.PI/2;this.fig.b.handR.add(m);this.mallet=m;this.fig.express('angry');G_actor(z.G,this);
  }
  go(s){this.st=s;this.t=0;this.did=false;this.mallet.visible=s!=='hold';if(s==='kneel'||s==='hold')this.fig.express('pain');else if(s==='stun')this.fig.express('shock');else this.fig.express('angry');}
  onHit(h){
    const z=this.z,G=this.G;
    if(z.ph===3){if(h.kind!=='hook')return'guard';z.pull++;this.pos.z+=.95;G.audio.sfx('creak');G.cam.kick(.2);this.fig.express('shock');if(z.pull>=4)z.finish();return'hit';}
    if(z.ph===2){if(this.st!=='stun'){this.push(h,2);return'guard';}this.go('back');this.push(h,6);return'hit';}
    if(z.ph!==1)return false;
    if(this.st!=='stun'&&this.st!=='rest'){this.push(h,2.2);if(h.kind==='heavy'&&this.st==='idle'){this.go('stun');this.len=1.1;return'hit';}return'guard';}
    this.hp-=h.dmg;if(!this.half&&this.hp<=this.max*.5&&this.hp>0){this.half=true;this.go('back');G.cam.kick(.4);G.audio.sfx('rumble');G.fx.ring(this.pos.x,.08,this.pos.z,0xf7f4ea,4,.6,true);G.ui.toast('ガンジ「三千人ぶん、まだ押さえられる」',3);this.push(h,7);G.ui.bossBar('潮番頭　ガンジ',this.hp/this.max);return'hit';}this.push(h,h.kind==='heavy'?4:1.6);G.ui.bossBar('潮番頭　ガンジ',Math.max(0,this.hp/this.max));if(this.hp<=0){z.phase2();}return'hit';
  }
  push(h,s){this.vel.set(Math.sin(h.dir)*s,0,Math.cos(h.dir)*s);}
  strike(reach,arc,o){
    const P=this.G.player,dx=P.pos.x-this.pos.x,dz=P.pos.z-this.pos.z,d=Math.hypot(dx,dz);if(this.did||d>reach||Math.abs(wrap(Math.atan2(dx,dz)-this.ry))>arc||P.pos.y>1)return;this.did=true;
    if(P.hurt(1,this.pos,o)==='parry'){this.go('stun');this.len=2.1;this.vel.set(-Math.sin(this.ry)*4,0,-Math.cos(this.ry)*4);}
  }
  update(dt){
    const G=this.G,z=this.z,P=G.player,dx=P.pos.x-this.pos.x,dz=P.pos.z-this.pos.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz),low=this.hp<this.max*.5;let pose=null,k=0,sp=0,turn=0;this.t+=dt;
    const quiet=G.cutscene||P.state==='down';
    if(this.st==='idle'){
      turn=5;this.cd-=quiet?0:dt;const want=z.ph===2?3.4:2.6,v=quiet?0:d>want+.5?(z.ph===2?2.1:3.1):d<want-.6?-1.6:0;sp=Math.abs(v);this.pos.x+=(Math.sin(this.ry)*v+Math.cos(this.ry)*this.side*(quiet?0:.8))*dt;this.pos.z+=(Math.cos(this.ry)*v-Math.sin(this.ry)*this.side*(quiet?0:.8))*dt;if(Math.random()<dt*.4)this.side*=-1;
      if(this.cd<=0&&d<3.4){this.combo=z.ph===1?(low?3:Math.random()<.4?2:1):1;this.go(Math.random()<.5?'windS':'windV');G.audio.sfx('charge');}
      else if(this.cd<=0&&d>5.5&&z.ph===1){this.go('windL');G.audio.sfx('charge');}
    }else if(this.st==='windS'){pose='charge';turn=3;if(this.t>(low?.7:.85)){this.go('sweep');G.audio.sfx('swingHeavy');}}
    else if(this.st==='sweep'){pose='sweep';k=this.t/.5;if(this.t>.08&&this.t<.28)this.strike(3,1.5,{});if(this.t>.5)this.next();}
    else if(this.st==='windV'){pose='lift';turn=this.t<.75?4:0;if(this.t>1.05){this.go('slam');G.audio.sfx('swingHeavy');}}
    else if(this.st==='slam'){pose='attack3';k=.3+this.t*2.4;if(this.t>.06)this.strike(3.1,.55,{heavy:true});if(this.t>.12&&!this.boom){this.boom=true;const x=this.pos.x+Math.sin(this.ry)*2,zz=this.pos.z+Math.cos(this.ry)*2;G.cam.kick(.35);G.audio.sfx('hitHeavy');G.fx.ring(x,.08,zz,0xf7f4ea,3,.5,true);G.fx.burst(x,.2,zz,PAL.iwa,9);}if(this.t>.4){this.boom=false;this.go('rest');this.len=1.5;}}
    else if(this.st==='windL'){pose='charge';turn=5;if(this.t>.9){this.go('leap');G.audio.sfx('jump');}}
    else if(this.st==='leap'){pose='lift';const s=Math.min(12,Math.max(4,this.leap??=d/.6));this.pos.x+=Math.sin(this.ry)*s*dt;this.pos.z+=Math.cos(this.ry)*s*dt;this.pos.y=Math.sin(Math.min(1,this.t/.6)*Math.PI)*1.6;if(this.t>.6){this.pos.y=0;this.leap=null;this.go('slam');}}
    else if(this.st==='rest'||this.st==='stun'){pose=this.st==='stun'?'hurt':'down';if(this.t>this.len){this.go('idle');this.cd=low?.7:1.1;}}
    else if(this.st==='back'){pose='hurt';if(this.t>.8){this.go('idle');this.cd=1.8;}}
    else if(this.st==='kneel')pose='down';else if(this.st==='hold')pose='lift';
    if(turn&&!quiet)this.ry+=wrap(a-this.ry)*(1-Math.exp(-dt*turn));
    this.pos.addScaledVector(this.vel,dt);this.vel.multiplyScalar(Math.exp(-dt*6));if(this.st!=='hold'&&z.ph!==3)z.push(this.pos,.5,1.8);
    this.obj.position.copy(this.pos);this.obj.rotation.y=this.ry;this.fig.update(dt,{speed:sp,state:pose,k});
    this.mallet.rotation.x+=((pose==='charge'||pose==='lift'||pose==='sweep'||pose==='attack3'?Math.PI*.95:1.9)-this.mallet.rotation.x)*Math.min(1,dt*14);
  }
  next(){if(--this.combo>0){const v=Math.random()<.5;this.go(v?'windV':'windS');this.t=v?.35:.2;this.G.audio.sfx('charge');}else{this.go('rest');this.len=this.z.ph===2?1.6:1.2;}}
}
function G_actor(G,b){G.actors['ガンジ']=b;}
