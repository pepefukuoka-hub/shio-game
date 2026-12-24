// ヒビ。ひびの入った盃を背負う、浜のやどかり。トセの後ろをついてくる
//  spawnHibi(zone) を海域を作ったあとに1度だけ呼ぶ。G.flags.soyo が立つまでは見えない
//  返り値 h: pos obj update(dt) mood(0しょんぼり〜1ごきげん) state('go' 'hide' 'fall' 'boat') scare(秒)で盃に隠れる
//  当たりなし・狙われない・話せない(solid lockable onHit を持たない)。描画は体と輪郭の2回(影の絵で+1)
import * as THREE from 'three';
import {buildRig,PAL} from '../core/toon.js';
const S=.225,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),V=new THREE.Vector3(),V2=new THREE.Vector3();
const COR=0xff7d62,COR2=0xffb59a,TIP=0xfff0de,CUP=0xe3f4f1,INK=0x1b1626;
// 輪郭は遠いほど太く(人物と同じ考え)
const OL=new THREE.MeshBasicMaterial({color:0x1b2740,side:THREE.BackSide});
OL.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`float od=distance(cameraPosition,modelMatrix[3].xyz);vec3 transformed=position+normalize(normal)*clamp(od*.0016,.0028,.014)/${S.toFixed(3)};`);};OL.customProgramCacheKey=()=>'hibi-ol';
const LEGS=[];for(const s of[1,-1])for(let i=0;i<3;i++)LEGS.push({n:'leg'+(s>0?'L':'R')+i,s,i,x:s*.2,y:.24,z:.12-i*.15,ph:(i+(s>0?0:1))%2*PI});
/** 形。高さ1で作り、S倍して置く。正面 +z、大きな爪は人物の右(-x) */
function build(){
  const bones=[{name:'all'},{name:'body',parent:'all',y:.3},{name:'eyeL',parent:'body',x:.13,y:.17,z:.16},{name:'eyeR',parent:'body',x:-.13,y:.17,z:.16},{name:'ballL',parent:'eyeL',y:.16},{name:'ballR',parent:'eyeR',y:.16},
    {name:'mouth',parent:'body',y:.02,z:.284},{name:'claw',parent:'body',x:-.24,y:-.03,z:.16},{name:'jaw',parent:'claw',x:-.1,y:.15,z:.13},{name:'claw2',parent:'body',x:.23,y:-.06,z:.17},{name:'cup',parent:'all',y:.4,z:-.12},{name:'water',parent:'cup',y:.3},...LEGS.map(l=>({name:l.n,parent:'all',x:l.x,y:l.y,z:l.z}))];
  const r=buildRig(bones,on=>{
    on('body').sph(.29,COR,{sy:.8,sz:.95,seg:16,hs:12,shade:.1}).sph(.2,COR2,{y:-.05,z:.115,sx:1.05,sy:.7,sz:.86,seg:12,shade:0});
    for(const s of[-1,1])on('body').sph(.045,0xff5a58,{x:s*.17,y:.0,z:.222,sy:.62,sz:.4,seg:8,hs:6,shade:0});
    on('mouth').geo(new THREE.TorusGeometry(.05,.004,4,9,PI),INK,{y:.025,rz:PI,shade:0});
    for(const q of['L','R']){const s=q==='L'?1:-1;on('eye'+q).capsule(.045,.1,COR,{y:.04,seg:8,shade:0});
      // 目玉: 白い球に、丸い蓋を重ねる(瞳 → 下の照り返し → 光)
      const cap=(r,th,c,ax,ay)=>on('ball'+q).geo(new THREE.SphereGeometry(r,16,3,0,PI*2,0,th).rotateX(PI/2),c,{rx:-ay,ry:ax,shade:0});
      on('ball'+q).sph(.145,0xfffdf6,{seg:16,hs:12,shade:0});cap(.1475,.86,INK,-s*.1,.02);cap(.1495,.5,0x2fa7a4,-s*.1,-.3);cap(.1515,.27,0x9ff0e2,-s*.1,-.46);cap(.154,.27,0xffffff,-s*.1+.3,.36);cap(.154,.12,0xffffff,-s*.1-.34,-.2);}
    // 大きな爪: まるい握りの上に、はさみが2本。上へ構える
    on('claw').capsule(.05,.12,COR,{x:-.05,y:.0,z:.05,rx:.5,rz:.9}).sph(.175,COR,{x:-.16,y:.06,z:.12,sy:.92,sz:.82,seg:14,hs:10,shade:.1}).sph(.082,COR,{x:-.265,y:.215,z:.13,sy:1.7,sz:.85,rz:.2,seg:10,shade:0}).cone(.056,.17,TIP,{x:-.262,y:.365,z:.13,rz:-.38,seg:9,shade:0});
    on('jaw').sph(.07,COR,{x:.03,y:.07,sy:1.6,sz:.85,rz:-.25,seg:10,shade:0}).cone(.047,.15,TIP,{x:.035,y:.2,rz:.42,seg:9,shade:0});
    on('claw2').capsule(.034,.07,COR,{x:.03,z:.04,rz:-.9}).sph(.09,COR,{x:.09,y:.03,z:.07,seg:10,shade:.1}).cone(.042,.15,TIP,{x:.13,y:.13,z:.075,rz:-.1,seg:7,shade:0}).cone(.034,.12,TIP,{x:.06,y:.125,z:.075,rz:.2,seg:7,shade:0});
    for(const l of LEGS)on(l.n).capsule(.042,.12,COR,{x:l.s*.08,y:.02,rz:l.s*-1.15,seg:7,shade:0}).cone(.043,.27,TIP,{x:l.s*.2,y:-.1,rz:PI+l.s*.32,seg:7,shade:0});
    // 盃: 高台・胴・口・内側。藍の線1本と、ひび
    const c=on('cup');c.lathe([[0,0],[.15,0],[.155,.045],[.21,.07],[.325,.2],[.372,.4],[.355,.418],[.335,.4],[.29,.21],[.16,.1],[0,.09]],CUP,{seg:22,shade:.1}).lathe([[.349,.285],[.363,.325]],PAL.ai,{seg:22,shade:0});
    const rad=y=>y<.2?.21+(y-.07)/.13*.115:.325+(y-.2)/.2*.047,Z=[[.14,.41],[.02,.34],[.17,.27],[.05,.2],[.14,.12]];
    for(const[a0,k]of[[-.55,1],[2.3,.8]])for(let i=0;i<Z.length-1;i++){const p=[0,1].map(j=>{const[a,y]=Z[i+j];return new THREE.Vector3(Math.sin(a0+a*k)*(rad(y)+.004),y,Math.cos(a0+a*k)*(rad(y)+.004));}),d=p[1].clone().sub(p[0]),l=d.length();const g=new THREE.BoxGeometry(.004,l+.004,.004),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.applyQuaternion(q);c.geo(g,0x3d5a80,{x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,z:(p[0].z+p[1].z)/2,shade:0});}
    on('water').cyl(.3,.3,.012,0x4fc3cd,{seg:20,shade:0}).cyl(.17,.17,.006,0x9be4e4,{x:.05,y:.007,z:.04,seg:16,shade:0});
  });
  r.group.children.find(o=>o.isSkinnedMesh&&o!==r.mesh).material=OL;r.mat.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.3;diffuseColor.rgb*=.8;');};r.mat.customProgramCacheKey=()=>'hibi';r.group.scale.setScalar(S);return r;}
export function spawnHibi(zone){
  const G=zone.G,R=build(),B=R.bones,obj=R.group,P=()=>G.player,A={};let side=1,crumbs=[],last=new THREE.Vector3(1e9,0,0),phase=0,hop=null,moving=false,dash=false,beat=0,faceT=0,want=0,blink=2,snap=3,fallAt=22,level=.5,vis=0,first=true,look=0,boatK=0,hideT=0,spd=0,tilt=0;
  const h={name:'ヒビ',pos:new THREE.Vector3(0,-50,0),ry:0,obj,rig:R,t:0,st:0,mood:.5,state:'go',dead:false,scare(s=1.6){if(h.state==='fall'||h.state==='boat')return;if(h.state!=='hide'){h.state='hide';h.st=0;}hideT=Math.max(hideT,s);}};
  const surf=(x,z,y,step=.45)=>{const f=zone.floor(x,z,y,step,.05).y,w=zone.water(x,z);return w>f+.07?{y:w-.045,wet:true}:{y:f,wet:false};};
  /** 見えない所へ置き直す: カメラの後ろ > トセの背中側 > 足元 */
  const relocate=(near)=>{const p=P().pos,cy=G.cam.yaw,by=P().ry;let q=null;for(const[a,d]of near?[[by+PI-.5,1.3],[by+PI+.5,1.1],[by+PI,.7]]:[[cy+PI,7],[cy+PI+.35,6.5],[cy+PI-.35,6.5],[by+PI,1.6],[by+PI+.6,1.4],[by+PI-.6,1.4]]){const x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d,s=surf(x,z,p.y+.3);if(!isFinite(s.y)||Math.abs(s.y-p.y)>1.3)continue;V.set(p.x,p.y+.6,p.z);V2.set(x,s.y+.5,z);if(zone.ray(V,V2,.05)<.98)continue;q=[x,s.y,z];break;}
    if(!q){const s=surf(p.x,p.z,p.y+.2);q=[p.x,isFinite(s.y)?s.y:p.y,p.z];}h.pos.set(...q);crumbs=[];last.copy(p);hop=null;h.state='go';moving=dash=false;hideT=0;};
  const toCam=()=>Math.atan2(G.camera.position.x-h.pos.x,G.camera.position.z-h.pos.z);
  const seen=()=>{V.copy(h.pos).project(G.camera);return V.z<1&&Math.abs(V.x)<1.05&&Math.abs(V.y)<1.05;};
  const jump=(y,hi=.16)=>{hop={t:0,d:.26+.13*Math.min(2,Math.abs(y-h.pos.y)),y0:h.pos.y,y1:y,hi:hi+Math.max(0,y-h.pos.y)*.18};};
  /** 目当ての点へ1コマぶん進む */
  const step=(tx,tz,v,dt,ref)=>{const p=h.pos,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);if(d<1e-4)return 0;const m=Math.min(d,v*dt);p.x+=dx/d*m;p.z+=dz/d*m;h.dir=Math.atan2(dx,dz);const s=surf(p.x,p.z,Math.max(p.y,ref??-1e9)+.1);h.wet=s.wet;h.gy=isFinite(s.y)?s.y:p.y;return m;};
  h.update=dt=>{
    const p=h.pos,pl=P(),pp=pl.pos,cut=G.cutscene;obj.visible=!!G.flags.soyo;if(!obj.visible){first=true;return;}if(!dt)return;h.t+=dt;h.st+=dt;
    const so=G.actors['ソヨ'],soyo=so&&so.pos&&!so.dead&&zone.entities.includes(so)?so:null;
    if(first){first=false;if(cut&&soyo){const a=soyo.ry+.7;p.set(soyo.pos.x+Math.sin(a)*.6,0,soyo.pos.z+Math.cos(a)*.6);p.y=surf(p.x,p.z,soyo.pos.y+.3).y;last.copy(pp);}else relocate(true);h.gy=p.y;h.ry=toCam();}
    // きげん: 西の潮
    const T=G.tide,m=cl((T.west+2.6)/3.6);h.mood+=(m-h.mood)*Math.min(1,dt*1.5);
    // 舟
    if(pl.state==='boat'){const b=pl.boat;b.updateMatrixWorld();V.set(0,.665,1.62).applyMatrix4(b.matrixWorld);if(h.state!=='boat'){h.state='boat';h.st=0;boatK=p.distanceTo(V)<7?0:1;h.from=p.clone();crumbs=[];}
      boatK=Math.min(1,boatK+dt/.55);p.lerpVectors(h.from,V,boatK);p.y+=Math.sin(boatK*PI)*.7;const back=Math.sin(h.t*.6)>.35;want=pl.ry+(back?PI:0);h.ry+=wrap(want-h.ry)*Math.min(1,dt*5);last.copy(pp);tilt=Math.sin(h.t*1.7)*.06;spd=0;return pose(dt,{air:boatK<1});}
    tilt=0;if(h.state==='boat'){h.state='go';h.st=0;const s=surf(pp.x-Math.sin(pl.ry)*.9,pp.z-Math.cos(pl.ry)*.9,pp.y+.3);if(Math.abs(s.y-pp.y)<1){h.from=p.clone();p.x=pp.x-Math.sin(pl.ry)*.9;p.z=pp.z-Math.cos(pl.ry)*.9;h.gy=s.y;jump(s.y,.5);}else relocate(true);crumbs=[];last.copy(pp);}
    // トセの歩いた跡を残す。一気に遠くへ動いたら(場所移動)跡は捨てる
    const mv=last.distanceTo(pp);if(mv>4){crumbs=[];last.copy(pp);}else if(mv>.35&&(pl.grounded||pl.state==='swim')){crumbs.push(pp.clone());last.copy(pp);if(crumbs.length>60)crumbs.shift();}
    const far=p.distanceTo(pp);if(!cut&&(far>24||far>12&&!seen())||cut&&far>12&&!(soyo&&D(soyo.pos,p)<12)&&!seen())relocate(false);
    // こわいもの: 近くで敵が動いているか、トセが痛い目にあった
    if((h.ck=(h.ck||0)-dt)<0){h.ck=.25;if(!cut&&(pl.state==='hurt'||zone.entities.some(e=>e.isFoe&&!e.dead&&['notice','chase','circle','approach','wind','act'].includes(e.state)&&D(e.pos,p)<5&&Math.abs(e.pos.y-p.y)<3)))h.scare(1.4);}
    let v=0,tx,tz,ref;
    if(h.state==='hide'){hideT-=dt;if(hideT<=0||far>6){h.state='go';h.st=0;hideT=0;jump(p.y,.12);}}
    else if(h.state==='fall'){if(h.st>1.75){h.state='go';h.st=0;jump(p.y,.16);}else if(far>7){h.state='go';h.st=0;}}
    if(h.state==='go'){
      if(cut){ // 会話中はソヨの足元へ
        crumbs=[];last.copy(pp);if(soyo&&D(soyo.pos,p)<11&&Math.abs(soyo.pos.y-p.y)<3){const a=soyo.ry+.95;tx=soyo.pos.x+Math.sin(a)*.52;tz=soyo.pos.z+Math.cos(a)*.52;ref=soyo.pos.y;const d=Math.hypot(tx-p.x,tz-p.z);moving=d>(moving?.05:.3);v=moving?(d>2?4.5:1.7):0;want=toCam()+.3;}else moving=false;}
      else{ // 跡をたどって、トセの1.5m後ろへ
        for(let i=crumbs.length-1;i>0;i--)if(D(crumbs[i],p)<.45&&Math.abs(crumbs[i].y-p.y)<.6){crumbs.splice(0,i);break;}
        while(crumbs.length&&D(crumbs[0],p)<.12)crumbs.shift();
        let rem=0,q=p;for(const c of crumbs){rem+=D(c,q);q=c;}rem+=D(q,pp);const d=D(p,pp);if(d<1.35&&Math.abs(pp.y-p.y)<.7){crumbs=[];rem=d;}
        rem-=1.5;if(moving?rem<.06:rem<.55)moving=dash=false;else moving=true;if(rem>2.1)dash=true;else if(rem<.35)dash=false;
        // 踏まれそうなら、よける
        if(d<.55&&pl.speed>.3&&Math.abs(pp.y-p.y)<.6){const a=pl.ry+(wrap(Math.atan2(p.x-pp.x,p.z-pp.z)-pl.ry)>0?1.4:-1.4);tx=p.x+Math.sin(a);tz=p.z+Math.cos(a);v=2.6;ref=p.y;const n=surf(tx,tz,p.y+.1);if(Math.abs(n.y-p.y)>.5)v=0;}
        else if(moving){const c=crumbs[0]||pp;tx=c.x;tz=c.z;ref=c.y;
          if(dash)v=Math.min(10,3+rem*2.2);else{beat=(beat+dt)%.72;v=beat<.42?2.9:0;} // とと、と(3歩で、ひと休み)
          fallAt-=dt;if(fallAt<0&&!dash&&!h.wet&&!hop&&far<4){fallAt=20+Math.random()*20;h.state='fall';h.st=0;moving=false;v=0;}}
        else{beat=0;fallAt-=dt*.4;}}
    }
    const ox=p.x,oz=p.z;if(v&&tx!==undefined&&step(tx,tz,v,dt,ref)){if(!moving||!h.was){const ca=toCam();side=Math.abs(wrap(h.dir+PI/2-ca))<Math.abs(wrap(h.dir-PI/2-ca))?1:-1;}h.was=true;want=h.dir+side*PI/2;}
    else{const s=surf(p.x,p.z,p.y+.1);h.wet=s.wet;h.gy=isFinite(s.y)?s.y:p.y;if(!moving){h.was=false;if(!cut&&(faceT-=dt)<0){faceT=2.5+Math.random()*3.5;h.fp=Math.random()<.4;}if(!cut)want=h.fp?Math.atan2(pp.x-p.x,pp.z-p.z):toCam()+.35;}}
    spd=Math.hypot(p.x-ox,p.z-oz)/dt;h.speed=spd;
    if(!hop&&Math.abs(h.gy-p.y)>.2)jump(h.gy);
    if(hop){hop.t+=dt;const k=Math.min(1,hop.t/hop.d);hop.y1=h.gy;p.y=hop.y0+(hop.y1-hop.y0)*k+Math.sin(k*PI)*hop.hi;if(k>=1){hop=null;h.land=.16;if(h.wet)G.fx?.splash?.(p.x,p.y+.05,p.z,2);}}
    else p.y+=(h.gy-p.y)*Math.min(1,dt*(h.wet?7:18));
    h.ry+=wrap(want-h.ry)*(1-Math.exp(-dt*(v?16:7)));pose(dt,{air:!!hop});};
  /** 骨を目標へ寄せる */
  function pose(dt,o){
    const t=h.t,e=1-Math.exp(-dt*16),w=cl(spd/2.4),run=cl((spd-3)/4),st=h.state,go=(n,k,x)=>{const key=n+k;A[key]=(A[key]??x)+(x-(A[key]??x))*e;return A[key];},rot=(n,x,y=0,z=0)=>B[n].rotation.set(go(n,'x',x),go(n,'y',y),go(n,'z',z));
    phase+=dt*(10+spd*7.5)*(spd>.15?1:0);const s1=Math.sin(phase),bob=Math.abs(Math.sin(phase))*w,hide=st==='hide',hk=go('hide','k',hide?1:0),fk=st==='fall'?h.st:9,wet=h.wet&&st==='go';
    // 転ぶ: ころん → じたばた → ひょい
    let rz=side*w*-.1+s1*.07*w+tilt,ry0=0;if(fk<1.75){rz=side*-(fk<.3?2.5*Math.pow(fk/.3,1.6):fk<1.45?2.5+Math.sin(t*13)*.13:2.5*(1-(fk-1.45)/.3));}
    if(h.land>0)h.land-=dt;const sq=h.land>0?-.16*Math.sin(h.land/.16*PI):o.air?.1:Math.sin(t*2.4)*.012,al=B.all;al.rotation.z=go('all','z',rz);al.position.y=(fk<1.75?.5*Math.sin(cl(fk/.3)*PI/2)*(fk>1.45?1-(fk-1.45)/.3:1):0)+bob*.05+(wet?Math.sin(t*2.6)*.05-.04:0);al.scale.set(1-sq*.6,1+sq,1-sq*.6);
    // きげん → 目柄の角度と盃の水
    const md=cl(h.mood),droop=(1-md)*.95,sing=G.player.state==='flute'?Math.sin(t*3.2)*.18:0;
    B.body.position.y=.3-hk*.12-(1-md)*.03;const bs=1-hk*.32;B.body.scale.setScalar(bs);rot('body',.06*w,0,sing*.6);
    if((blink-=dt)<0)blink=hide?.5:1.6+Math.random()*3.4;const bl=blink<.11?.12:1,peek=hide&&h.st>.7?.5+.5*Math.sin(h.st*3):0;
    B.mouth.rotation.z=go('mouth','z',md<.28?PI:0);
    look+=((spd>.2?side*-.5:Math.sin(t*.7)*.5)-look)*Math.min(1,dt*4);
    for(const[q,s]of[['L',1],['R',-1]]){rot('eye'+q,.1+droop*.55+(o.air?-.35:0)-Math.cos(phase*2)*.08*w,0,-s*(.12+droop*.75)+Math.sin(t*2.1+s)*.05+sing*.5-look*.12);B['eye'+q].scale.setScalar(1-hk*.45);const b=B['ball'+q];b.scale.set(1,go('bl'+q,'k',bl)*(1-(1-md)*.14),1);b.rotation.set(droop*.15,look*.5,s*(.12+droop*.75)*.6);}
    // 爪: 歩くと弾む。うれしいと、ときどき大きな爪を振る
    if((snap-=dt)<0)snap=4+Math.random()*5;const wave=snap<1.1&&!w&&md>.45&&st==='go';rot('claw',wave?-.25:fk<1.75?Math.sin(t*17)*.6-.5:-.12+s1*.16*w,hk*.9,wave?-.35+Math.sin(t*15)*.3:-.05*md+(1-md)*.5);rot('jaw',0,0,-(wave?.05+.3*Math.sin(t*22):.05*Math.sin(t*2)));rot('claw2',fk<1.75?Math.sin(t*19)*.6:-s1*.2*w+Math.sin(t*2.7)*.06,-hk*.9);
    for(const n of['claw','claw2'])B[n].scale.setScalar(1-hk*.55);
    for(const l of LEGS){const q=phase+l.ph,b=B[l.n],kick=fk<1.75?Math.sin(t*21+l.ph+l.i)*.55:0;b.rotation.set(0,(1-l.i)*-.5*l.s,l.s*(Math.max(0,Math.sin(q))*.5*w+(wet?.35+.25*Math.sin(t*9+l.ph):0)+(o.air?.45:0)+kick)+Math.cos(q)*.42*w*side);b.scale.setScalar(1-hk*.7);}
    // 盃: ふだんは背中へ斜め。隠れるときは、ぐるんと返してかぶる
    const c=B.cup;c.rotation.set(-.5+hk*(PI+.5)-peek*.13*hk+go('cup','x',-.12*w+(o.air?-.12:0)),0,-.2*(1-hk)+Math.sin(phase*1.0+.8)*.07*w+sing*-.5);c.position.set(0,.4+hk*.035+Math.sin(hk*PI)*.35+peek*.05*hk,-.12+hk*.13);c.scale.setScalar(1+hk*.12);
    const lv=fk<1.9||hk>.3?0:md;level+=(lv-level)*Math.min(1,dt*(lv<level?9:1.1));const wy=.13+level*.235;B.water.position.y=wy;B.water.scale.setScalar(.66+level*.44);B.water.rotation.set(go('w','x',.5*.35+Math.sin(t*5)*.03+.12*w*s1),0,go('w','z',Math.sin(t*4.1)*.04));B.water.visible=true;
    obj.position.copy(h.pos);obj.rotation.y=h.ry;}
  obj.visible=false;return zone.spawnEntity(h);}
