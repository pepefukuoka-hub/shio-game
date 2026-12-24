// 割れ岩の浅瀬と、鉄穴島の外(船着き・鉄穴流し・炭・鍛冶場・高殿)
import * as THREE from 'three';
import {Batch,PAL,glowMat,toonMat} from '../../core/toon.js';import {C,rng,loft,house,wood,jar,tub,wall,smoke,redFlow,poolMat} from './west-kit.js';
/** 浅瀬の道の芯 */
export const midX=z=>-190+Math.sin(z*.035)*14;
export const DRY=-2.98; // 西の水位がこれより下なら歩いて渡れる
export function asase(zone,G,K){
  const h=(x,z)=>zone.land.at(x,z),r=rng(501),side=z=>{const e=.5,dx=midX(z+e)-midX(z-e),l=Math.hypot(dx,2*e);return[2*e/l,-dx/l,Math.atan2(dx,2*e)];};
  for(let z=30;z>=-52;z-=8)zone.reserve(midX(z),z,9.5);
  const at2=(z,o)=>{const[a,b]=side(z),x=midX(z);return[x+a*o,z+b*o];};
  // 岩・杭・藻を三つに分ける
  for(const[z1,z0]of[[24,2],[2,-22],[-22,-50]])K.make((b,at)=>{
    for(let z=z1;z>z0;z-=4.6)for(const s of[-1,1]){const o=s*(8.6+r()*3.6),[x,zz]=at2(z-r()*2,o),R=1.3+r()*1.9;if(Math.abs(z+11)<8)continue;const y=h(x,zz),sy=1.05+r()*.55;b.rock(R,[C.stoneD,0x7c766c,0x686259][Math.floor(r()*3)],{x,y:y+R*.45,z:zz,sy,ry:r()*6,seed:r()*20,shade:.45,detail:1});zone.cyl(x,y-3,zz,R*.95,3+R*.45+R*sy*.72,{noClimb:true,cam:R>2});
      if(r()<.8){const k=.5+r()*.5,[x2,z2]=at2(z-2.4,s*(6+r()*1.4));b.rock(k,C.stone,{x:x2,y:h(x2,z2)+.05,z:z2,seed:r()*9,sy:.6,shade:.4});}}
    // 昔の杭。朱の帯がすべて出たら渡れる
    let i=0;for(let z=z1-1;z>z0+1;z-=5.2,i++){const s=i%2?1:-1,[x,zz]=at2(z,s*4.3),y=h(x,zz),t=-1.35+r()*.8,q=at(x,0,zz,r()*6),lx=(r()-.5)*.22;q.rod([0,y-.6,0],[lx,t,lx*.6],.15,0x5b4b3d,{r2:.12,seg:7,shade:.35});q.cyl(.168,.175,.26,PAL.sabi,{x:lx*.3,y:-2.82,z:lx*.2,seg:8,shade:0}).cyl(.16,.165,.1,PAL.shio,{x:lx*.45,y:-2.55,z:lx*.3,seg:8,shade:0});zone.cyl(x,y-1,zz,.17,t-y+1,{noClimb:true,cam:false});
      if(i%2===0){const[xb,zb]=at2(z-1.4,s*4.4);q.zone&&b.cyl(.09,.12,1.1,0x54473b,{x:xb,y:h(xb,zb)+.35,z:zb,rx:.2,rz:s*.35,seg:6});}}
    // 藻・貝・ひとで
    for(let k=0;k<26;k++){const z=z1-r()*(z1-z0),[x,zz]=at2(z,(r()-.5)*11),y=h(x,zz),u=r();if(u<.6)for(let e=0;e<3;e++)b.cone(.07,.35+r()*.3,[0x3f5a3c,0x55683a,0x6b4a35][e],{x:x+(r()-.5)*.4,y:y+.12,z:zz+(r()-.5)*.4,rx:(r()-.5)*1.3,rz:(r()-.5)*1.3,seg:4,shade:.2});else if(u<.82)b.sph(.13,0xe9dcc4,{x,y:y+.04,z:zz,sy:.45,seg:7,hs:4});else for(let e=0;e<5;e++)b.box(.07,.04,.24,PAL.sabi,{x:x+Math.sin(e*1.257)*.11,y:y+.04,z:zz+Math.cos(e*1.257)*.11,ry:e*1.257,shade:0});}
  },{line:55,far:240});
  // 潮だまり
  const pm=poolMat(),pg=[];K.make((b,at)=>{for(const[z,o,s]of[[9,3.0,1.5],[-1,-3.1,1.2],[-20,3.0,1.7],[-26,-3.2,1.3],[-34,2.7,1.1]]){const[x,zz]=at2(z,o),y=h(x,zz);b.cyl(s,s,.05,0x3f6f6c,{x,y:y+.03,z:zz,seg:12,shade:0});const g=new THREE.CircleGeometry(s,16).rotateX(-Math.PI/2).translate(x,y+.12,zz);pg.push(g);
      for(let i=0;i<13;i++){const a=i*.483+r()*.2;b.rock(.2+r()*.16,[C.stone,C.stoneD][i%2],{x:x+Math.cos(a)*(s+.08),y:h(x+Math.cos(a)*s,zz+Math.sin(a)*s)+.02,z:zz+Math.sin(a)*(s+.08),seed:i,sy:.7});}
      for(let i=0;i<4;i++){const a=r()*6.28,d=r()*s*.6;b.sph(.11,[0xc4574a,0x6f8a4e,0xe2c48a][i%3],{x:x+Math.cos(a)*d,y:y+.08,z:zz+Math.sin(a)*d,sy:.7,seg:7,hs:4});}}},{line:40,far:140});
  const mg=new THREE.BufferGeometry(),V=[],I=[];for(const g of pg){const o=V.length/3;V.push(...g.attributes.position.array);for(const i of g.index.array)I.push(i+o);}mg.setAttribute('position',new THREE.Float32BufferAttribute(V,3));mg.setIndex(I);const pools=new THREE.Mesh(mg,pm);pools.renderOrder=1;zone.add(pools);
  // 割れ岩: ひとつの大岩が縦に割れ、道がその間を抜ける
  K.make((b,at)=>{const z0=-11,[a,c,ry]=side(z0),x0=midX(z0);for(const s of[-1,1]){const g=new THREE.IcosahedronGeometry(1,3),P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const k=1+.13*Math.sin(x*4+s)*Math.cos(z*3.3)+.08*Math.sin(y*7+z*2)+.05*Math.sin(z*11);x*=k*6;y=y*k*(s<0?7.4:6.2);z*=k*5.6;if(x*s<.3){y*=.95;z*=.95;}x=Math.max(x*s,.16*Math.sin(y*.9+z*.5))*s;P.setXYZ(i,x,y,z);}
      g.computeVertexNormals();const o=s*2.5;b.geo(g,s<0?0x7f786d:0x877f72,{x:x0+a*o,y:-2.4,z:z0+c*o,ry,shade:.5});
      const H=s<0?5.4:4.5,m=(u,v,w,d,hh)=>{const X=x0+a*(o+s*u)+Math.sin(ry)*v,Z=z0+c*(o+s*u)+Math.cos(ry)*v;zone.box(X,-8,Z,w,5.6+hh,d,ry,{noClimb:true});};m(2.4,0,4.6,7.2,H);m(1.3,0,2.4,9.6,H*.6);}
    // 上のほうにはさまった石と、しめ縄がわりの古い綱
    b.rock(2.7,0x746d63,{x:x0+.1,y:2.7,z:z0+.4,seed:5,sy:.62,sz:.8,ry:ry+.4,shade:.45,detail:2});
    // 両端の高い潮見杭
    for(const[z,o]of[[25,4.2],[-47,4.2],[25,-4.2],[-47,-4.2]]){const[x,zz]=at2(z,o),y=h(x,zz),q=at(x,y,zz,ry);q.box(.24,3.9,.24,C.woodD,{y:1.5}).box(.9,.14,.3,C.wood,{y:3.3});q.box(.26,.3,.26,PAL.shio,{y:2.75,shade:0}).box(.26,.3,.26,PAL.sabi,{y:2.45,shade:0}).box(.26,.3,.26,PAL.shio,{y:2.15,shade:0});q.hitc(0,-1,0,.2,4.3,{cam:false});}
  },{line:90});
  // ---- 流れ: 潮が引ききらないうちは押し流される
  let acc=0,told=0;const area=(x,z)=>z<22&&z>-44&&x>-300&&x<-70;
  return{update(dt,t){pm.uniforms.uT.value=t;pm.uniforms.uSky.value.copy(G.env.cur.horizon);pools.visible=G.tide.west<-3.1&&G.camera.position.distanceTo(new THREE.Vector3(-190,0,-10))<160;
      const P=G.player,p=P.pos,W=G.tide.west;told-=dt;if(P.state==='boat'||P.busy||P.state==='down'||!area(p.x,p.z)||W<DRY||p.y>W-.22||h(p.x,p.z)>W-.3){acc=Math.max(0,acc-dt*.6);return;}
      const k=Math.min(1,(W-DRY)/.25);p.x+=(2+4.5*k)*dt;acc+=dt;if(Math.random()<dt*14)G.fx.splash(p.x-.4,W,p.z+(Math.random()-.5),3);
      if(told<=0){told=7;G.ui.toast('流れが速い。潮がもっと引けば、朱の帯の杭ぞいに歩けそうだ',3.4);}
      if(acc>1.15){acc=-1;const s=P.lastSafe;if(area(s.x,s.z)){if(p.z>-11)s.set(-178,h(-178,34),34);else s.set(-203,h(-203,-57),-57);}P.returnSafe();}}};
}
export function kanna(zone,G,K){
  const h=(x,z)=>zone.land.at(x,z),up=[],R=(x,z,r)=>zone.reserve(x,z,r),S=(at,x,z,ry=0,y)=>at(x,y??h(x,z),z,ry);
  R(-172,-92,10);R(-166,-78,8);R(-161,-112,7);R(-155,-121,7);R(-150,-128,7);R(-160,-131,7);R(-172,-136,10);
  // ---- 船着き: 丸太の雁木と荷
  K.make((b,at)=>{const X=-164.5,Z0=-74.5,top=2.42;b.box(5.2,.25,5,C.wood,{x:X,y:top-.12,z:Z0-1.4});for(let i=0;i<9;i++)b.box(5.25,.03,.05,C.woodD,{x:X,y:top+.01,z:Z0-3.7+i*.56,shade:0});zone.box(X,top-3,Z0-1.4,5.2,3,5,0,{noClimb:false});
    for(let i=0;i<20;i++){const y=top-.3*(i+1),z=Z0+1.1+.68*(i+.5);b.cyl(.2,.2,4.4,i===17?PAL.sabi:(i%5===4?PAL.shio:i%2?C.wood:C.woodL),{x:X,y:y-.19,z:z+.14,rz:Math.PI/2,seg:7,shade:0}).box(4.3,.16,.5,C.woodD,{x:X,y:y-.09,z:z-.12,shade:0});zone.box(X,y-3,z,4.4,3,.7,0,{noClimb:false,cam:false});}
    for(const s of[-1,1]){for(let i=0;i<5;i++){const z=Z0+1+i*3.1,y=top-.3*(z-Z0-1.1)/.68;b.cyl(.16,.19,Math.max(2,y-h(X+s*2.4,z)+2.2),C.woodD,{x:X+s*2.4,y:(y+1+h(X+s*2.4,z)-.6)/2,z,seg:7});zone.cyl(X+s*2.4,y-4,z,.2,5,{noClimb:true,cam:false});}}
    const c=S(at,-170.5,-79.5,.2);for(const[x,y,z,ry]of[[0,0,0,0],[1.15,0,.1,.1],[.5,.72,0,.3]]){c.box(1,.7,.8,C.woodL,{x,y:y+.35,z,ry}).box(1.04,.08,.84,C.woodD,{x,y:y+.35,z,ry});}c.hit(.55,-.2,0,2.3,.92,.95,{noClimb:false,cam:false});c.hit(.5,.7,0,1,.72,.8,{ry:.3,noClimb:false,cam:false});
    const e=S(at,-181.5,-90,1.15);R(-181.5,-90,5.5);house(e,{w:6,d:4.4,door:1.1,win:[-1.4],seed:21,color:0x6f5d4c,noren:0x6b5a49,thatch:0x94804f});wood(S(at,-178.3,-95.3,1.1),3,4);
    const f=S(at,-161.5,-86.5,-.5);R(-161.5,-86.5,5);house(f,{w:5.2,d:4.2,door:0,win:[],seed:25,color:C.grey,noren:null,thatch:0x9a854f});
  });
  // ---- ノロ(黒い滓)の山と道の標
  K.make((b,at)=>{const r=rng(61);for(const[x,z,s]of[[-171.5,-101.5,1.5],[-148.2,-119.5,1.7],[-158,-137.5,1.3],[-145,-124,1.2]]){R(x,z,2.5);for(let i=0;i<9;i++){const a=r()*6.28,d=r()*s;b.rock(s*(.35+r()*.3),i%4?C.slag:0x59505a,{x:x+Math.cos(a)*d,y:h(x+Math.cos(a)*d,z+Math.sin(a)*d)+s*.1,z:z+Math.sin(a)*d,seed:i+x,sy:.7,detail:0,shade:.3});}zone.cyl(x,h(x,z)-2,z,s*1.1,2+s*.6,{noClimb:false,cam:false});}
    // 坂の横木と手すり
    const P=[[-170,-99.3],[-150.5,-127.2]],n=13;for(let i=0;i<n;i++){const k=(i+.5)/n,x=P[0][0]+(P[1][0]-P[0][0])*k,z=P[0][1]+(P[1][1]-P[0][1])*k;b.cyl(.1,.1,3,C.woodD,{x,y:h(x,z)-.03,z,ry:-Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]),rx:Math.PI/2,seg:6,shade:0});}
    for(let i=0;i<9;i++){const k=(i+.5)/9,x=-151+(-172+151)*k,z=-128+(-136+128)*k;b.cyl(.1,.1,3,C.woodD,{x,y:h(x,z)-.03,z,ry:-Math.atan2(-8,-21),rx:Math.PI/2,seg:6,shade:0});}
  },{line:45,far:170});
  // ---- 鉄穴流し: 山から木の樋で砂を流し、軽い土を赤い水が運び去る
  const F=[];{const A=[[-160,-152.5],[-154,-147.5],[-147.5,-141.5],[-141,-135],[-135,-127.5],[-129.5,-118.5],[-124,-109.5]],H=[0,.7,1.3,1.8,2.1,1.7,.9];let y=1e9;A.forEach((p,i)=>{y=Math.min(y-.5,Math.max(h(...p)+.5,h(...p)+H[i]));F.push([p[0],y,p[1],1.15]);R(p[0],p[1],5);});}
  K.make((b,at)=>{for(let i=0;i<F.length-1;i++){const a=F[i],c=F[i+1],dx=c[0]-a[0],dy=c[1]-a[1],dz=c[2]-a[2],hl=Math.hypot(dx,dz),l=Math.hypot(hl,dy)+.1,ry=Math.atan2(dx,dz),rx=-Math.atan2(dy,hl),x=(a[0]+c[0])/2,y=(a[1]+c[1])/2,z=(a[2]+c[2])/2,nx=Math.cos(ry),nz=-Math.sin(ry);
      b.box(1.35,.09,l,C.wood,{x,y:y-.16,z,ry,rx,shade:0});for(const s of[-1,1])b.box(.1,.46,l,s>0?C.woodL:C.wood,{x:x+nx*s*.66,y:y+.05,z:z+nz*s*.66,ry,rx,shade:.2});
      for(let k=0;k<3;k++){const u=k/3,px=a[0]+dx*u,py=a[1]+dy*u,pz=a[2]+dz*u,g=h(px,pz);for(const s of[-1,1]){const t=at(px,0,pz,ry);t.rod([s*1.05,g-.6,0],[s*.62,py-.05,0],.085,C.woodD);}b.box(1.75,.13,.13,C.woodD,{x:px,y:py-.27,z:pz,ry});if(py-g>1.2)zone.box(px,g-.5,pz,1.7,py-g+.5,.4,ry,{cam:false});}
      const n=Math.max(1,Math.round(hl/3));for(let k=0;k<n;k++){const u=(k+.5)/n,Y=a[1]+dy*u;zone.box(a[0]+dx*u,Y-1.4,a[2]+dz*u,1.4,1.7,hl/n+.1,ry,{cam:false,noClimb:true});}}
    // 取り入れ口の崩した崖と、下の沈殿池
    const r=rng(71),e=F[F.length-1];for(let i=0;i<8;i++){const a=r()*6.28,x=-162.5+Math.cos(a)*2.6,z=-155+Math.sin(a)*2;b.rock(.8+r()*.9,[0x8a5238,0x7a4a35,0x95624a][i%3],{x,y:h(x,z)+.1,z,seed:i,sy:.8,shade:.4});}
    for(let i=0;i<22;i++){const a=i/22*6.28;if(Math.abs(a-1.0)<.32)continue;const x=e[0]+2.4+Math.cos(a)*4.6,z=e[2]+3.6+Math.sin(a)*3.7;b.rock(.42+r()*.25,[C.stone,C.stoneD][i%2],{x,y:h(x,z)+.08,z,seed:i,sy:.75});zone.cyl(x,h(x,z)-1,z,.42,1.4,{noClimb:false,cam:false});}
    // 砂鉄をすくう箱と鍬
    const q=S(at,e[0]-4.6,e[2]+5.6,.5);q.box(1.6,.5,1,C.woodL,{y:.25}).box(1.4,.06,.8,C.charcoal,{y:.5,shade:0});q.hit(0,-.2,0,1.6,.72,1,{noClimb:false,cam:false});q.rod([.9,0,.6],[1.3,1.6,.2],.03,C.woodL).box(.3,.05,.25,C.iron,{x:.9,y:.04,z:.65});tub(q,-1.4,.3,.35,.4,{fill:C.charcoal});R(q.x,q.z,3);
  },{line:70,far:260});
  const e=F[F.length-1],flows=[];const water=F.map(p=>[p[0],p[1]+.1,p[2],1.24]);water.push([e[0]+.7,e[1]-.25,e[2]+1,1.3],[e[0]+1,h(e[0]+1,e[2]+1.6)+.25,e[2]+1.6,1.5]);flows.push(redFlow(water,{speed:3.6}));
  // 池から浜へ、そして海へ
  const G1=[],P=[[e[0]+2.4,e[2]+.2,.6],[e[0]+2.4,e[2]+1.2,6],[e[0]+2.6,e[2]+3.6,8.6],[e[0]+3.6,e[2]+6.2,5.4],[e[0]+5.4,e[2]+8.2,2],[e[0]+9,e[2]+10.6,1.7],[e[0]+13,e[2]+12.4,2],[e[0]+17,e[2]+15.6,2.6],[e[0]+21,e[2]+18.5,3.6],[e[0]+26,e[2]+22,5]];
  for(let i=0;i<P.length-1;i++)for(let k=0;k<4;k++){const u=k/4,x=P[i][0]+(P[i+1][0]-P[i][0])*u,z=P[i][1]+(P[i+1][1]-P[i][1])*u;G1.push([x,h(x,z)+.13,z,P[i][2]+(P[i+1][2]-P[i][2])*u]);if(i>3)R(x,z,3);}
  R(e[0]+2.4,e[2]+3.6,6);flows.push(redFlow(G1,{speed:1.1}));
  const ex=P[8][0],ez=P[8][1],pl=[];for(let i=0;i<14;i++){const k=i/13;pl.push([ex-2+k*46,0,ez-2+k*30+Math.sin(k*5)*3,3.4+k*17]);}const plume=redFlow(pl,{speed:.5,fade:.65,order:3});flows.push(plume);
  flows.forEach(f=>zone.add(f));zone.redwater={x:ex,z:ez};
  // ---- 炭の山と鍛冶場
  K.make((b,at)=>{const r=rng(81);for(const[x,z,s]of[[-175.5,-126.5,2.1],[-179.8,-125.4,1.6]]){R(x,z,3.5);const y=h(x,z);b.geo(loft([[s*1.25,s*1.05,-.3],[s*.75,s*.6,s*.6],[s*.15,s*.12,s*.95]]),C.charcoal,{x,y,z,ry:x,shade:.35});for(let i=0;i<26;i++){const a=r()*6.28,d=Math.pow(r(),.7)*s*1.15;b.cyl(.07,.08,.5+r()*.3,i%4?0x37343a:0x4b464c,{x:x+Math.cos(a)*d,y:y+Math.max(.06,s*.82*(1-d/(s*1.2))),z:z+Math.sin(a)*d*.85,rx:r()*3,ry:r()*6,seg:5,shade:0});}zone.cyl(x,y-.5,z,s*.85,s*.62+.5,{noClimb:false,cam:false});}
    // 炭俵
    const k=S(at,-171.6,-127.6,.5);for(let i=0;i<6;i++){const x=(i%3-1)*.66+(i>2?.3:0),y=i<3?.28:.78;k.cyl(.29,.29,.95,0x8d7a4c,{x,y,rx:Math.PI/2,seg:8,shade:.2}).cyl(.2,.2,.97,C.charcoal,{x,y,rx:Math.PI/2,seg:8,shade:0});}k.hit(0,-.2,0,2.1,1.2,1,{noClimb:false,cam:false});
    // クガの鍛冶場: 吹きさらしの小屋
    const q=S(at,-169.6,-147.2,-.25);R(q.x,q.z,5.5);const w=5.6,d=4.4;q.loft([[w/2+.3,d/2+.3,-.8],[w/2+.2,d/2+.2,.1]],C.stoneD,{shade:.2});q.hit(0,-1,0,w+.4,1.1,d+.4,{noClimb:false,cam:false});
    for(const x of[-w/2,w/2])for(const z of[-d/2,d/2]){q.box(.2,z>0?2.7:2.5,.2,C.woodD,{x,y:1.35,z});q.hit(x,0,z,.22,2.7,.22,{cam:false});}
    q.box(w,2.1,.1,0x6f5a45,{y:1.15,z:-d/2,shade:.3});for(let i=0;i<9;i++)q.box(.06,2.1,.05,C.woodD,{x:-w/2+.35+i*.62,y:1.15,z:-d/2+.07});q.hit(0,0,-d/2,w,2.6,.2);q.box(.1,1.2,d,0x6f5a45,{x:-w/2,y:.7});q.hit(-w/2,0,0,.2,1.4,d,{cam:false});
    q.loft([[w/2+.55,d/2+.75,0],[w/2+.5,.1,1.25]],0x6e6256,{y:2.65,shade:.3});for(let i=0;i<5;i++)for(const s of[-1,1])q.rock(.17,C.stone,{x:-2.4+i*1.2,y:3.3,z:s*1.72,seed:i});q.hit(0,2.65,0,w+.6,1,d+.4);
    // 火床・金床・鞴・水桶・道具掛け
    q.loft([[.85,.65,0],[.75,.55,.62]],C.clay,{x:-1.7,z:-1.2,y:.1,shade:.3}).box(1,.04,.7,0x3a1c16,{x:-1.7,y:.73,z:-1.2,shade:0});q.hit(-1.7,0,-1.2,1.6,.75,1.2,{cam:false});for(let i=0;i<7;i++)q.rock(.1,i%2?C.charcoal:0xd4552c,{x:-1.95+r()*.5,y:.77,z:-1.35+r()*.35,seed:i,detail:0});
    q.cyl(.3,.36,.55,C.wood,{x:.35,y:.37,z:.1,seg:9}).box(.62,.22,.3,C.iron,{x:.35,y:.75,z:.1}).cone(.13,.34,C.iron,{x:.8,y:.77,z:.1,rz:-Math.PI/2});q.hitc(.35,0,.1,.38,.88,{cam:false});q.rod([.05,.9,.15],[.72,.92,.05],.025,C.woodL).box(.13,.12,.24,C.iron,{x:.1,y:.92,z:.14});
    q.box(.65,.62,1.35,C.woodL,{x:-1.75,y:.41,z:.35}).box(.69,.07,1.39,C.woodD,{x:-1.75,y:.7,z:.35}).rod([-1.75,.45,1.0],[-1.75,.45,1.55],.035,C.woodD);q.hit(-1.75,0,.35,.7,.8,1.4,{cam:false});tub(q,1.6,-1.2,.42,.55,{y:.1});
    q.box(2.2,.09,.09,C.woodD,{x:1.3,y:1.75,z:-2.05});for(let i=0;i<5;i++)q.rod([.45+i*.42,1.72,-2.0],[.45+i*.42,1.0-.1*(i%2),-2.0],.022,C.iron).box(.16,.08,.05,C.iron,{x:.45+i*.42,y:1.0-.1*(i%2),z:-2.0});
    const[gx,gz]=q.w(-1.7,-1.2);const gl=new THREE.Mesh(new THREE.CircleGeometry(.24,10).rotateX(-Math.PI/2),glowMat(0xff8a3c));zone.add(gl,gx,q.y+.8,gz);wood(S(at,-165.8,-146.2,-.25),3,4);
    up.push(smoke(zone,G,gx,q.y+3.8,gz,{h:7,s:.7,color:0xcfc8be}));
  });
  // ---- 高殿
  const T={x:-189,z:-140,ry:Math.PI/2,w:11.4,d:13};R(T.x,T.z,11);R(-178,-140,7);let doors;
  K.make((b,at)=>{const y=17,q=at(T.x,y,T.z,T.ry),{w,d}=T,H=3.1;
    q.loft([[w/2+.6,d/2+.6,-1.5],[w/2+.45,d/2+.45,.12]],C.stoneD,{shade:.3});q.hit(0,-1.5,0,w+.9,1.62,d+.9,{noClimb:false,cam:false});
    // 壁(正面に大口)
    const wal=(x,z,W,D)=>{q.box(W,H,D,0x6a5644,{x,y:H/2+.1,z,shade:.4});q.hit(x,0,z,W,H+.6,D);};wal(-w/2,0,.2,d);wal(w/2,0,.2,d);wal(0,-d/2,w,.2);const op=3.4,sw=(w-op)/2;wal(-(op+sw)/2,d/2,sw,.2);wal((op+sw)/2,d/2,sw,.2);
    for(let i=0;i<17;i++)for(const s of[-1,1])q.box(.08,H,.1,C.woodD,{x:s*(w/2+.1),y:H/2+.1,z:-d/2+.4+i*.76});for(let i=0;i<5;i++)for(const s of[-1,1])q.box(.1,H,.08,C.woodD,{x:s*(op/2+.45+i*.8),y:H/2+.1,z:d/2+.1});
    for(const x of[-w/2,-op/2-.12,op/2+.12,w/2])q.box(.34,H+.5,.34,C.woodD,{x,y:H/2+.2,z:d/2+.05});q.box(w+1,.42,.42,C.woodD,{y:H+.25,z:d/2+.05}).box(op+1.2,.3,.5,C.wood,{y:H-.15,z:d/2+.12});
    // 大きな切妻。棟は奥へのびる
    const e=1.5,g=(x,hw,yy)=>[hw,x,yy];q.loft([[w/2+e-.15,d/2+1.1,-.35],[w/2+e,d/2+1.25,0]],0x5e5137,{y:H-.15,shade:.2});q.loft([[w/2+e,d/2+1.25,0],[w/2*.72,d/2+1.2,2.3],[.35,d/2+1.05,7.2]],0x857046,{y:H-.15,shade:.45});
    // 妻面の板・大きな丸い煙出し
    q.loft([[w/2+.95,.06,.12],[w/2*.67,.06,2.2],[.12,.06,6.5]],0x75604b,{y:H-.1,z:d/2+1.27,shade:.25});for(let i=-6;i<=6;i++){const x=i*.88,ax=Math.abs(x),t=ax>4?2.2*(6.4-ax)/2.6:2.2+4.3*(3.82-Math.min(3.82,ax))/3.7;q.box(.07,Math.max(.1,t-.25),.06,C.woodD,{x,y:H+.1+(t-.25)/2,z:d/2+1.35,shade:0});}q.box(9.4,.26,.14,C.woodD,{y:H+2.0,z:d/2+1.36});q.cyl(.95,.95,.16,C.woodD,{y:H+3.5,z:d/2+1.4,rx:Math.PI/2,seg:16}).cyl(.74,.74,.18,C.dark,{y:H+3.5,z:d/2+1.41,rx:Math.PI/2,seg:16,shade:0});for(let i=-2;i<=2;i++)q.box(.08,1.4-Math.abs(i)*.18,.06,PAL.sabi,{x:i*.28,y:H+3.5,z:d/2+1.52,shade:0});
    for(const s of[-1,1])q.rod([s*(w/2+e+.1),H-.2,d/2+1.42],[s*(w/2*.74),H+2.25,d/2+1.42],.17,C.woodD).rod([s*(w/2*.74),H+2.25,d/2+1.42],[0,H+7.25,d/2+1.25],.17,C.woodD);
    // 棟の煙出し屋根
    for(let i=0;i<5;i++)q.box(1.1,.7,.14,C.dark,{y:H+7.2,z:-4.2+i*2.1});q.loft([[1.35,5.2,0],[.12,4.9,.95]],0x6e5c3b,{y:H+7.45,shade:.3});
    for(let i=0;i<5;i++)for(const s of[-1,1])q.rod([s*(w/2+1.2),H+.45,-5.4+i*2.7],[s*(w/2*.72+.1),H+2.35,-5.4+i*2.7],.07,C.thatchD);
    q.hit(0,H+.6,0,w+1.2,2.4,d+1.4);q.hit(0,H+3,0,w*.5,3.4,d+1.2);
    // 中: 炭の壁・太い柱・炉の口
    q.box(w-.4,.06,d-.4,0x3d3230,{y:.13,shade:0});for(const x of[-3.4,3.4])for(const z of[-2.4,2.6]){q.cyl(.26,.3,H+.8,C.woodD,{x,y:H/2+.3,z,seg:9});q.hitc(x,0,z,.32,3.4,{cam:false});}
    q.loft([[2.9,2.4,0],[2.5,2.0,1.6],[1.7,1.3,2.5]],0x9a6a4c,{y:.1,z:-3.4,shade:.45}).loft([[1.5,.4,0],[1.35,.4,1.9],[.8,.35,2.35]],0x7d4f3a,{y:.1,z:-1.35,shade:.3});q.hit(0,0,-3.4,5.6,2.6,4.2);
    for(const s of[-1,1]){for(let i=0;i<3;i++)q.cyl(.09,.12,1.2,0x7a6a45,{x:s*(3.0+i*.02),y:.55+i*.3,z:-3.9+i*.8,rz:s*1.2,seg:7});q.box(1.3,1,1.7,C.woodL,{x:s*4.5,y:.6,z:-3.6}).box(1.36,.1,1.76,C.woodD,{x:s*4.5,y:1.02,z:-3.6});q.hit(s*4.5,0,-3.6,1.4,1.2,1.8,{cam:false});}
    q.box(1.9,.05,1.5,0x5a2a1c,{y:.17,z:-.35,shade:0});
    up.push(smoke(zone,G,T.x,y+H+8.2,T.z,{h:15,s:2,far:380,color:0xbdb6ae}));},{line:110,far:460});
  const q0={x:T.x,z:T.z},gm=glowMat(0xf07a35),glo=new THREE.Mesh(loft([[.95,.05,0],[.88,.05,1.45],[.45,.05,1.85]]),gm);const lz=-.93;zone.add(glo,T.x+lz,17.15,T.z,T.ry);const dk=new THREE.Mesh(loft([[.72,.05,0],[.66,.05,1.2],[.3,.05,1.5]]),glowMat(0x240c0a));zone.add(dk,T.x+lz+.05,17.15,T.z,T.ry);
  // 大戸(ro_open で左右へ引かれる)
  {const mk=s=>{const b=new Batch();for(let i=0;i<4;i++)b.box(.43,2.95,.14,i%2?0x6b4f38:0x7a5b41,{x:-.65+i*.435,y:1.5,shade:.35});for(const y of[.5,1.5,2.5])b.box(1.76,.16,.2,C.iron,{y});for(let i=0;i<3;i++)b.sph(.06,0x8d929a,{x:-.6+i*.6,y:1.5,z:.12,seg:6,hs:4});b.box(.12,.5,.1,PAL.sabi,{x:-s*.7,y:1.35,z:.14});const g=b.mesh();K.track(zone.add(g,T.x+T.d/2+.28,17.1,T.z-s*.87,T.ry),{c:[T.x+7,18,T.z],moved:true});return g;};doors=[mk(-1),mk(1)];}
  const db=zone.box(T.x+T.d/2+.28,17,T.z,3.6,3.4,.3,T.ry,{noClimb:true});let k=0;
  zone.trigger(T.x+.2,T.z,2.4,()=>G.story?.event('enter_ro'),{once:false,y:17,when:()=>!!G.flags.ro_open&&!G.cutscene});
  // 閉まっている間は叩ける
  zone.interact.push({pos:new THREE.Vector3(T.x+T.d/2+1.2,17,T.z),r:2,label:'大戸を調べる',enabled:()=>!G.flags.ro_open,act(){G.audio.sfx('thud');G.cam.kick(.05);G.ui.toast('重い戸だ。内から閂がかかっている。すき間が熱い');}});
  let ini=false;
  return{update(dt,t){for(const u of up)u.update(t);const o=G.flags.ro_open?1:0;if(!ini){ini=true;k=o;}k+=Math.max(-dt/1.8,Math.min(dt/1.8,o-k));doors[0].position.z=T.z+.87+k*1.82;doors[1].position.z=T.z-.87-k*1.82;db.solid=k<.75;
      const c=G.camera.position,d=c.distanceTo(new THREE.Vector3(T.x,18,T.z));glo.visible=dk.visible=d<80;gm.color.setRGB(.95,.30+.09*Math.sin(t*3.1)+.04*Math.sin(t*7.7),.07);
      const near=Math.hypot(c.x+135,c.z+115)<230;for(const f of flows){f.visible=near;f.material.uniforms.uT.value=t;}plume.position.y=G.tide.west+.14;}};
}
