// 人物を置く。近づくと顔を向ける・待機のしぐさ・見回り・作業・moveTo/face
import * as THREE from 'three';import {Figure} from './figure.js';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
/** o: {fig, pose, talk, label, mute, height, radius, solid,
 *   idle:待機の姿勢(省くと fig.idle), work:作業の姿勢('dig' 'haul' 'squat' 'work' 'crank' 'carry'…),
 *   patrol:[[x,z,秒?,'姿勢'?],…] 順に歩いて立ち止まる, speed:見回りの速さ, look:false で顔を向けない, lookR:顔を向ける距離, mood, turn:false で話すとき体を向けない}
 * 返り値 n: moveTo(x,z,speed)→Promise<着いたか>, face(pos)→Promise, stop(), stay(true)で見回りを止める, n.pose n.ry n.pos n.lookAt n.mood(名) n.talk を後から変えてよい */
export function spawnNpc(zone,name,x,y,z,ry=0,o={}){const G=zone.G,fo=o.fig||{},fig=new Figure(fo),hs=(fo.scale||1),seed=(name.length*7.3+Math.abs(x*3.1+z*1.7))%10;
  const n={name,fig,pos:new THREE.Vector3(x,y,z),ry,radius:o.radius||.35,height:o.height||1.55*hs,solid:o.solid!==false,obj:fig.group,pose:o.pose||null,work:o.work||null,home:{x,z,ry},lookAt:null,speed:0,talking:false,
    /** 地面に沿って歩く。着くと true、別の指示や行き止まりで止まると false */
    moveTo(tx,tz,sp=1.4){n.stop();return new Promise(r=>{n.go={x:tx,z:tz,sp,r,stuck:0};});},
    /** その方へ体を向ける。pos か角度(数) */
    face(p){n.turnR?.();return new Promise(r=>{n.turnTo=typeof p==='number'?()=>p:()=>{const q=p.pos||p;return Math.atan2(q.x-n.pos.x,q.z-n.pos.z);};n.turnR=()=>{n.turnTo=n.turnR=null;r();};});},
    stop(){const g=n.go;n.go=null;g?.r(false);},
    stay(on=true){n.held=on;if(on)n.stop();},
    mood(m){fig.express(m);},
    update(dt){const P=G.player,c=G.cutscene;let sp=0;
      if(n.go){const g=n.go,dx=g.x-n.pos.x,dz=g.z-n.pos.z,d=Math.hypot(dx,dz);
        if(d<.06){n.go=null;g.r(true);}
        else{const a=Math.atan2(dx,dz),w=wrap(a-n.ry);n.ry+=w*(1-Math.exp(-dt*9));const f=Math.max(0,Math.cos(w)),want=g.sp*f*Math.min(1,.35+d*1.2);let st=Math.min(d,want*dt);
          // 主人公にぶつかりそうなら待つ
          if(!c&&n.solid&&P.state!=='boat'&&D(P.pos,n.pos)<.95&&Math.abs(wrap(Math.atan2(P.pos.x-n.pos.x,P.pos.z-n.pos.z)-a))<.9){st=0;g.wait=(g.wait||0)+dt;}
          const ox=n.pos.x,oz=n.pos.z;n.pos.x+=dx/d*st;n.pos.z+=dz/d*st;zone.push(n.pos,.25,1.4);const mv=Math.hypot(n.pos.x-ox,n.pos.z-oz);sp=mv/Math.max(dt,1e-4);
          if(st>0&&mv<st*.25){g.stuck+=dt;if(g.stuck>1.5){n.go=null;g.r(false);}}else g.stuck=Math.max(0,g.stuck-dt);}
        const fl=zone.floor(n.pos.x,n.pos.z,n.pos.y,.6);if(fl.y>-Infinity){const e=fl.y-n.pos.y;n.pos.y+=Math.abs(e)<1.2?e*Math.min(1,dt*14):e;}}
      else if(n.turnTo){const w=wrap(n.turnTo()-n.ry);n.ry+=w*(1-Math.exp(-dt*8));if(Math.abs(w)<.05)n.turnR();}
      n.speed+=(sp-n.speed)*Math.min(1,dt*10);
      // 見回り
      if(o.patrol&&!n.held&&!n.talking&&!c&&!n.go&&!n.turnTo){if(n.restT===undefined)n.restT=seed%3;n.restT-=dt;if(n.restT<=0){n.pi=((n.pi??-1)+1)%o.patrol.length;const q=o.patrol[n.pi];n.spot=null;n.restT=1e9;n.moveTo(q[0],q[1],o.speed||1.1).then(()=>{n.restT=q[2]??2.5+seed%2;n.spot=q[3]||null;});}}
      // 顔を向ける:呼ばれた相手 > 近くの主人公 > ときどきよそ見
      let look=0,lookY=0,t=n.lookAt;const near=!c&&o.look!==false&&!fig.o.blind&&D(P.pos,n.pos)<(o.lookR||4.5)&&Math.abs(P.pos.y-n.pos.y)<2.5;if(!t&&(near||n.talking))t=P;
      if(t){const q=t.pos||t,a=wrap(Math.atan2(q.x-n.pos.x,q.z-n.pos.z)-n.ry);if(Math.abs(a)<2.1){look=a;const hy=q.y+(t.fig?.eyeRest??(t.height?t.height*.9:1.4));lookY=Math.atan2(hy-(n.pos.y+fig.eyeRest),Math.max(.6,D(q,n.pos)));}}
      else if(!n.go){const k=G.time*.23+seed,s=Math.sin(k*2.1)+Math.sin(k*.83+2);look=Math.abs(s)>1.05?Math.sign(s)*.55:0;}
      const e=Math.min(1,dt*5);n._l=(n._l||0)+(look-(n._l||0))*e;n._ly=(n._ly||0)+(lookY-(n._ly||0))*e;
      // 姿勢:指定 > 歩き > 話 > 立ち寄り先 > 作業 > 待機のしぐさ
      let st=n.pose;const mv=n.speed>.12;if(!st){if(mv)st=o.walkPose||null;else if(n.talking||c)st=n.talkPose||n.idle||null;else st=n.spot||n.work||gesture(n,G.time+seed*9);}
      fig.group.position.copy(n.pos);fig.group.rotation.y=n.ry;fig.update(dt,{speed:mv?n.speed:0,state:st,k:1,look:n._l,lookY:n._ly});}};
  n.idle=o.idle!==undefined?o.idle:fo.idle||null;n.talkPose=fo.talkPose||null;if(o.mood)fig.express(o.mood);
  // 話す:向き直り、終われば元へ
  const act=async()=>{if(n.talking)return;n.talking=true;const back=n.ry,wasGo=n.go;n.stop();if(o.turn!==false&&!['sit','squat','down'].includes(n.pose||n.work))n.face(G.player);G.player.lookAt=n;try{await n.talk?.();}finally{n.talking=false;if(G.player.lookAt===n)G.player.lookAt=null;if(!n.go&&!n.moved&&!o.patrol&&D(n.pos,n.home)<.3)n.face(back);if(o.patrol&&wasGo)n.restT=.5;}};
  if(o.talk)zone.interact.push(n.int={pos:n.pos,r:2.1,label:o.label||'話す',enabled:()=>!n.dead&&!o.mute,act});n.talk=o.talk;G.actors[name]=n;return zone.spawnEntity(n);}
/** 固有の構えを崩さない人たち */
const MAIN=new Set(['tose','soyo','kuga','tomori','ganji']);
/** 待機のしぐさ:ふだんの姿勢の合間に、ときどき別の姿勢をはさむ */
function gesture(n,t){const u=(t/7.5),i=Math.floor(u),f=u-i;if(f>.3)return n.idle;const id=n.fig.o.id;if(id==='hamane')return Math.abs(Math.sin(i*7.7)*999)%1<.35?'imo':n.idle;if(MAIN.has(id))return n.idle;const h=Math.abs(Math.sin(i*12.9898+n.home.x)*43758.5)%1,A=n.fig.o.age;return h<.45?n.idle:h<.62?(A==='old'?'behind':'hipHands'):h<.78?'think':h<.9?'fold':n.idle;}
