// 入浜式の塩田: 畝・沼井・溝・土手と、鉤で開ける樋門
import * as THREE from 'three';
import {Batch,PAL,toonMat} from '../../core/toon.js';import {waterPlane} from '../sea.js';import {C,rng,loft,tub,Spot} from './west-kit.js';
// 土手の芯。この内側は外の潮から守られている(水位が別)
const RING=[[-146,121],[-127,127],[-117.5,139],[-117,150],[-118.5,162],[-127,174],[-142,182],[-158,182],[-173,174],[-190,163],[-189,146],[-180,129],[-168,123]];
const inside=(x,z)=>{let c=false;for(let i=0,j=RING.length-1;i<RING.length;j=i++){const a=RING[i],b=RING[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
export function enden(zone,G,K){
  const h=(x,z)=>zone.land.at(x,z),GX=-117,GZ=150,FL=-.95,BRIM=.17,BED=-1.35;zone.reserve(-150,150,36);
  // 区画 [中心x,中心z,幅x,幅z]
  const plots=[];for(const x of[-168,-156,-144,-132])for(const z of[133.3,144.1,155.9,166.7]){const c=(x===-168||x===-132)&&(z===133.3||z===166.7);plots.push(c?[x+(x<-150?1.6:-1.6),z+(z<150?1.1:-1.1),7.6,7.4]:[x,z,10.9,9.6]);}
  const cracks=new Batch();
  for(let g=0;g<4;g++)K.make((b,at)=>{const r=rng(100+g);plots.filter((p,i)=>(p[0]<-150?0:1)+(p[1]<150?0:2)===g).forEach(([x,z,w,d],i)=>{
      const c=[0xa08f76,0xa9987d,0x99886f][(i+g)%3];b.geo(loft([[w/2+.12,d/2+.12,-.7],[w/2,d/2,.35]]),c,{x,z,shade:.3});zone.box(x,-2,z,w,2.35,d,0,{noClimb:false,cam:false});
      // 縁の板と畝の筋
      for(const s of[-1,1])b.box(w,.16,.1,C.woodD,{x,y:.31,z:z+s*d/2}).box(.1,.16,d,C.woodD,{x:x+s*w/2,y:.31,z});
      for(let u=-d/2+.55;u<d/2-.3;u+=.62)b.box(w-1-r()*.8,.07,.2,(Math.round(u*10)%3)?0xbdae90:0xcfc3a8,{x:x+(r()-.5)*.4,y:.375,z:z+u,shade:0});
      // 塩の花
      for(let k=0;k<5;k++)b.cyl(.35+r()*.6,.4+r()*.6,.05,PAL.shio,{x:x+(r()-.5)*(w-2.4),y:.37,z:z+(r()-.5)*(d-2),seg:7,sz:.45+r()*.4,shade:0});
      // ひび(水が入ると消える)
      for(let k=0;k<13;k++){let px=x+(r()-.5)*(w-2),pz=z+(r()-.5)*(d-2),a=r()*6.28;for(let m=0;m<6;m++){const l=.22+r()*.36,nx=px+Math.cos(a)*l,nz=pz+Math.sin(a)*l;if(Math.abs(nx-x)>w/2-.3||Math.abs(nz-z)>d/2-.3)break;cracks.box(.055-m*.006,.02,l+.03,0x5d4b3a,{x:(px+nx)/2,y:.425,z:(pz+nz)/2,ry:Math.atan2(nx-px,nz-pz),shade:0});px=nx;pz=nz;a+=(r()-.5)*2.4;if(m===2&&r()<.6)a+=1.1;}}
      // 沼井: 塩のついた砂を入れて海水でこす台
      if(w>9&&(i+g)%2===0){const q=new Spot(zone,b,x+(x<-150?2.9:-2.9),.35,z+(z<150?-1.6:1.6),(r()-.5)*.2);nui(q,r);}
    });
    if(g===1){const q=at(-137.3,.35,141.6,.5);rake(q);}if(g===2){const q=at(-160,.35,158,-.4);rake(q);sand(b,-154,.35,159,1.5);sand(b,-157.5,.35,153.6,1.1);}if(g===0){sand(b,-163.5,.35,146.4,1.4);const q=at(-159.6,.35,141,.2);tub(q,0,0,.34,.42,{fill:0xe9e4d4});tub(q,1.5,.1,.34,.42);q.rod([-.25,.62,.3],[1.75,.62,.3],.03,C.woodL);}
  },{line:42,far:260});
  function sand(b,x,y,z,s){b.geo(loft([[s,s*.8,-.1],[s*.62,s*.5,s*.42],[s*.12,s*.1,s*.72]]),0xd6c7a4,{x,y,z,ry:x,shade:.3});zone.cyl(x,y-.3,z,s*.6,s*.6+.3,{cam:false});}
  function rake(q){q.rod([0,0,0],[.5,1.05,2.6],.03,C.woodL).box(1.5,.16,.05,C.wood,{x:0,y:.08,z:-.02});for(let i=0;i<8;i++)q.box(.04,.16,.04,C.woodD,{x:-.65+i*.185,y:0,z:-.02});q.box(.7,.42,.42,C.wood,{x:.55,y:.21,z:2.75});q.hit(.55,-.2,2.75,.7,.62,.42,{noClimb:false,cam:false});}
  function nui(q){q.loft([[1.5,1.15,-.1],[1.28,.95,.62]],C.clay,{shade:.35}).box(2.2,.2,.1,C.woodD,{y:.68,z:.82}).box(2.2,.2,.1,C.woodD,{y:.68,z:-.82}).box(.1,.2,1.7,C.woodD,{x:1.1,y:.68}).box(.1,.2,1.7,C.woodD,{x:-1.1,y:.68}).box(2.1,.05,1.56,0x7a684f,{y:.64,shade:0});
    q.cyl(.05,.05,.7,0x9aa05c,{x:1.55,y:.36,z:0,rz:Math.PI/2-.35,seg:6});tub(q,2.1,0,.34,.36,{fill:0x7f9a96});q.rod([-.4,.62,-1.3],[-.9,1.75,.3],.025,C.woodL).box(.34,.05,.26,C.wood,{x:-.92,y:1.8,z:.36});q.hit(0,-.2,0,2.6,.95,2.05,{noClimb:false,cam:false});}
  const crack=cracks.mesh({outline:false,cast:false});zone.add(crack);
  // ---- 樋門(石の袖・床・柱)
  const st=rng(23);
  K.make((b0,at)=>{const b=at(0,0,0);
    for(const s of[-1,1]){ // 袖の石垣
      const z=GZ+s*3.35;b.geo(loft([[4.35,1.78,-4],[4,1.65,2.6]]),C.stone,{x:GX,z,shade:.4});b.box(8.3,.22,3.5,C.stoneL,{x:GX,y:2.68,z,shade:0});zone.box(GX,-5,z,8.1,7.79,3.35,0,{noClimb:true});
      for(let j=0;j<8;j++){const y=2.2-j*.42;b.box(8.1+j*.04,.045,.05,C.stoneD,{x:GX,y,z:GZ+s*(1.69-j*.0),shade:0});for(let i=0;i<5;i++)b.box(.05,.4,.05,C.stoneD,{x:GX-3.4+i*1.7+(j%2)*.8,y:y-.2,z:GZ+s*1.69,shade:0});}
      // 潮の跡(白い塩と黒い藻)
      b.box(3.7,.5,.04,0x4f6250,{x:GX+2.1,y:-.65,z:GZ+s*1.685,shade:0}).box(3.6,.1,.045,PAL.shio,{x:GX+2.1,y:.3,z:GZ+s*1.685,shade:0});
      // 内と外へ広がる低い袖
      b.geo(loft([[2.3,.55,-3],[2.2,.42,.62]]),C.stoneD,{x:GX-6,z:GZ+s*2.5,ry:s*.16,shade:.3});zone.box(GX-6,-3,GZ+s*2.5,4.4,3.62,.9,s*.16,{noClimb:false});
      b.geo(loft([[2.4,.7,-5],[2.2,.5,.3]]),C.stoneD,{x:GX+5.9,z:GZ+s*2.7,ry:s*-.22,shade:.3});zone.box(GX+5.9,-5,GZ+s*2.7,4.4,5.3,1,s*-.22,{noClimb:false});
      // 柱
      b.box(.42,7.3,.42,C.woodD,{x:GX,y:2.5,z:GZ+s*1.78,shade:.25}).box(.5,.16,.5,C.iron,{x:GX,y:3.0,z:GZ+s*1.78}).box(.5,.16,.5,C.iron,{x:GX,y:5.3,z:GZ+s*1.78}).rod([GX-1.7,2.7,GZ+s*1.95],[GX-.1,5.1,GZ+s*1.8],.1,C.woodD).rod([GX+1.7,2.7,GZ+s*1.95],[GX+.1,5.1,GZ+s*1.8],.1,C.woodD);zone.cyl(GX,2.7,GZ+s*1.85,.3,3.5,{noClimb:true,cam:false});}
    b.box(.5,.42,5,C.woodD,{x:GX,y:5.95,z:GZ}).box(.66,.12,5.5,C.wood,{x:GX,y:6.22,z:GZ});b.cyl(.2,.2,3.3,C.wood,{x:GX,y:5.35,z:GZ,rx:Math.PI/2,seg:8});for(const s of[-1,1])b.cyl(.26,.26,.3,C.rope,{x:GX,y:5.35,z:GZ+s*.9,rx:Math.PI/2,seg:9});
    // 床石。水門の真下だけ窪んでいる
    const F=(x0,x1,z0,z1,y)=>{b.box(x1-x0,1.4,z1-z0,C.stoneL,{x:(x0+x1)/2,y:y-.7,z:(z0+z1)/2,shade:0});zone.box((x0+x1)/2,y-3,(z0+z1)/2,x1-x0,3,z1-z0,0,{noClimb:false,cam:false});};
    F(GX-4,GX-.62,GZ-1.75,GZ+1.75,FL);F(GX+.62,GX+4,GZ-1.75,GZ+1.75,FL);F(GX-.62,GX+.62,GZ-1.75,GZ-.55,FL);F(GX-.62,GX+.62,GZ+.55,GZ+1.75,FL);F(GX-.62,GX+.62,GZ-.55,GZ+.55,FL-.36);
    b.box(1.2,.02,1.06,0x4c4438,{x:GX,y:FL-.345,z:GZ,shade:0});b.rock(.1,C.stoneD,{x:GX+.4,y:FL-.31,z:GZ-.36}).rock(.08,C.stoneL,{x:GX-.43,y:FL-.31,z:GZ+.33,seed:4});for(let i=0;i<4;i++)b.box(.03,.012,3.4,C.stoneD,{x:GX-3.4+i*.85,y:FL+.006,z:GZ,shade:0});
    for(let i=0;i<3;i++)F(GX-4-.8*(i+1),GX-4-.8*i,GZ-1.95,GZ+1.95,FL+.28*(i+1));
    for(let i=0;i<5;i++)F(GX+4+.7*i,GX+4+.7*(i+1),GZ-1.95,GZ+1.95,FL-.36*(i+1));
    // 土手をつなぐ渡り板
    for(let i=0;i<5;i++)b.box(.33,.12,3.6,i%2?C.woodL:C.wood,{x:GX+1.4+i*.36,y:2.75,z:GZ,shade:0});zone.box(GX+2.12,2.6,GZ,1.85,.21,3.6,0,{noClimb:false,cam:false});b.box(.09,.09,3.6,C.woodD,{x:GX+3.15,y:3.7,z:GZ});for(const s of[-1,0,1]){b.box(.1,1,.1,C.woodD,{x:GX+3.15,y:3.25,z:GZ+s*1.7});}zone.box(GX+3.15,2.7,GZ,.12,1.05,3.5,0,{noClimb:true,cam:false});
    // 土手の外の捨て石
    const r=rng(77);for(let i=0;i<34;i++){const a=RING[2+(i%7)],c=RING[3+(i%7)],k=r(),x0=a[0]+(c[0]-a[0])*k,z0=a[1]+(c[1]-a[1])*k,dx=x0+150,dz=z0-150,l=Math.hypot(dx,dz),o=4+r()*2.2,x=x0+dx/l*o,z=z0+dz/l*o;if(Math.abs(z-GZ)<6)continue;b.rock(.5+r()*.7,[C.stone,C.stoneD,C.stoneL][i%3],{x,y:h(x,z)+.1,z,seed:i,sy:.75});}
  },{line:75});
  // ---- 水門の戸(動く)
  const L=new Batch(),LH=3.62;for(let i=0;i<7;i++)L.box(.2,LH,.44,[C.wood,0x7a5d42,C.woodL][i%3],{x:0,y:LH/2,z:-1.35+i*.45,shade:.45});for(const y of[.35,1.5,2.7])L.box(.32,.2,3.1,C.woodD,{y}).box(.34,.07,3.12,C.iron,{y:y+.02});
  L.box(.3,.5,.5,C.iron,{x:-.08,y:1.35}).geo(new THREE.TorusGeometry(.24,.055,7,14),PAL.sabi,{x:-.24,y:1.12,ry:Math.PI/2,rx:0});L.box(.08,1.1,3.1,0x5d7058,{x:.09,y:.55,shade:.2});
  const leaf=L.mesh();K.track(zone.add(leaf,GX,FL,GZ),{c:[GX,2,GZ],moved:true});
  const rb=new Batch();for(const s of[-1,1])rb.cyl(.035,.035,1,C.rope,{y:.5,z:s*.9,seg:5});const rope=zone.add(rb.mesh({outline:false,cast:false}),GX,0,GZ);
  const lb=zone.box(GX,FL,GZ,.36,LH,3.3,0,{noClimb:true});
  const S=zone.enden={level:BED,open:false,lift:0,gate:[GX,FL,GZ]};
  // 外の潮を塩田に見せない覆い(色を描かず奥行きだけ) → 海面(renderOrder 2)より先
  const shp=new THREE.Shape(RING.map(p=>new THREE.Vector2(p[0],-p[1]))),capG=new THREE.ShapeGeometry(shp).rotateX(-Math.PI/2),cap=new THREE.Mesh(capG,new THREE.MeshBasicMaterial({colorWrite:false,transparent:true}));cap.renderOrder=1;zone.add(cap);
  const wat=waterPlane(74,62,{depth:.42,shal:0x7fb9ae});wat.renderOrder=.5;zone.add(wat,-154,0,152);
  const base=zone.water.bind(zone);zone.water=(x,z)=>x<-116&&x>-191&&z>120&&z<183&&inside(x,z)&&x<GX?S.level:base(x,z);
  const toggle=async()=>{const P=G.player,open=!G.flags.yui_open,first=open&&!G.flags.yui_gate_done;busy=true;
    await G.scene_(async()=>{const low=P.pos.y<1.5;if(low){P.pos.set(GX-1.05,FL,GZ);P.ry=Math.PI/2;}else{P.pos.set(GX+1.45,2.81,GZ);P.ry=-Math.PI/2;}P.vel.set(0,0,0);
      if(low)G.cam.shot([GX-5.2,1.5,GZ+1.25],[GX,.95,GZ-.15],.8,56);else G.cam.shot([GX+7,6.2,GZ+5],[GX,3,GZ],.8,50);
      P.anim='hook';G.audio.sfx('swing');await G.wait(.35);G.audio.sfx('clang');G.cam.kick(.08);P.anim=open?'crank':'work';await G.wait(.45);G.audio.sfx('thud');G.flags.yui_open=open;
      let t=0;await G.until(dt=>{t+=dt;if(Math.random()<dt*5)G.fx.dust(GX,S.y,GZ+(Math.random()-.5)*3,1);return t>(open?2.6:1.9);});
      if(open)P.anim='lift';G.audio.sfx('thud');G.cam.kick(.14);G.buzz(50);await G.wait(.6);P.anim=null;});
    busy=false;if(first){G.flags.yui_gate_done=true;G.story?.event('yui_gate');}};
  let busy=false;const lab=()=>G.flags.yui_open?'鉤をはずして樋門を下ろす':'樋門に鉤をかけて引き上げる',ok=()=>!busy&&!(G.flags.ch===1&&G.flags.yui_open); // 一章のあいだは閉め直せない(水が入る場面のため)
  zone.interact.push({pos:new THREE.Vector3(GX-1.3,FL,GZ),r:1.9,label:lab,enabled:ok,act:toggle},{pos:new THREE.Vector3(GX+1.6,2.8,GZ),r:1.6,label:lab,enabled:ok,act:toggle});
  let wet=0;crack.visible=true;S.y=FL;
  return{update(dt,t){const W=G.tide.west,open=!!G.flags.yui_open;S.open=open;
      // 戸: 開いていても潮が高いと自分の重みで下がり、下のすき間からだけ水を入れる
      const want=open?(W>-.45?.62:2.62):0,sp=open&&want>S.lift?1.25:1.7;S.lift+=Math.max(-sp*dt,Math.min(sp*dt,want-S.lift));S.y=FL+S.lift;leaf.position.y=S.y+(Math.abs(want-S.lift)>.05?Math.sin(t*38)*.012:0);lb.y=S.y;rope.position.y=S.y+LH-.05;rope.scale.y=Math.max(.05,5.35-rope.position.y);rope.visible=leaf.visible;
      const tgt=open&&S.lift>.2?Math.max(BED,Math.min(BRIM,W+.55*Math.max(0,Math.min(1,(W+1)/.5)))):Math.max(BED,S.level-dt*.004);S.level+=Math.max(-.22*dt,Math.min(.8*dt,tgt-S.level));
      if(!this.init){this.init=true;if(open){S.lift=want;S.level=tgt;}}
      if(S.level>.02)wet=Math.min(1,wet+dt*.4);if(wet>=1)G.flags.enden_wet=true;crack.visible=!G.flags.enden_wet&&K.G.camera.position.distanceTo(cap.position.set(0,W+.17,0).clone().set(-150,0,150))<130;
      cap.visible=W>-1.25;wat.visible=S.level>-1.2;wat.position.y=S.level;wat.material.uniforms.uT.value=t;wat.material.uniforms.uSky.value.copy(G.env.cur.horizon);
      if(open&&W>S.level+.35&&W>-.6&&Math.random()<dt*9){const p=G.player.pos;if(Math.hypot(p.x-GX,p.z-GZ)<60)G.fx.splash(GX-1,S.level+.05,GZ+(Math.random()-.5)*2.6,3);}}};
}
