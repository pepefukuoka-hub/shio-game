// 道具「灯壺」。油をこぼして明かりをともす。塔の外でも使える
import * as THREE from 'three';
import {LAMPS,GLOW} from './tou-kit.js';import {Batch} from '../core/toon.js';
export const OIL={na:{name:'菜種油',note:'狭く、静かに照らす',r:4.4,I:8,col:0xffc26a},uo:{name:'魚油',note:'広く照らすが、亡者を呼ぶ',r:9,I:17,col:0xffdd96}};
const MAX=3;let tex=null;
function glowTex(){if(tex)return tex;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(const[r,a]of[[64,.10],[50,.12],[35,.16],[20,.25]]){x.fillStyle=`rgba(255,190,95,${a})`;x.beginPath();x.arc(64,64,r,0,7);x.fill();}return tex=new THREE.CanvasTexture(c);}
export function toko(G){if(G.toko)return G.toko;const T=G.toko={lamps:[],zones:new Set()};
  const st=()=>(G.flags.tou??={});
  T.oil=()=>OIL[st().oil]?st().oil:'na';
  T.swap=()=>{const s=st();if(!s.uo){G.ui.toast('いまある油は菜種油だけ');return;}s.oil=T.oil()==='na'?'uo':'na';G.audio.sfx('focus');G.ui.toast(`油を替えた ― ${OIL[s.oil].name}(${OIL[s.oil].note})`);};
  /** その場所を使えるようにする(光源2つ) */
  T.attach=z=>{if(T.zones.has(z))return;T.zones.add(z);z.lights??=[];const L=z._tl=[0,1].map(()=>{const l=new THREE.PointLight(0xffb866,0,20,1.25);z.group.add(l);return l;});z.onUpdate((dt,t)=>T.update(z,dt,t,L));};
  T.remove=(q,quiet)=>{const i=T.lamps.indexOf(q);if(i<0)return;T.lamps.splice(i,1);q.obj.parent?.remove(q.obj);if(!quiet)for(let k=0;k<5;k++)G.fx.spawn(q.pos.x,q.pos.y+.4,q.pos.z,(Math.random()-.5)*.6,.8+Math.random(),(Math.random()-.5)*.6,.07,.8,0x6f8090,-.4,.1);};
  T.clear=quiet=>{for(const q of[...T.lamps])T.remove(q,quiet);};
  /** その点を照らしている灯(なければ null) */
  T.lit=(p,m=0)=>T.lamps.find(q=>q.pos.distanceTo(p)<q.r-m)||null;
  T.place=(x,y,z,type)=>{const Z=G.zone;T.attach(Z);while(T.lamps.length>=MAX)T.remove(T.lamps[0]);const o=OIL[type],g=new THREE.Group(),b=new Batch();b.cyl(.34,.36,.03,0x6b4a1c,{y:.02,seg:14}).cyl(.24,.26,.035,0xc98a34,{y:.03,seg:12});b.cone(.15,.46,0xf08a34,{y:.3,seg:7}).cone(.09,.34,0xffd98a,{y:.25,z:.03,seg:7}).cone(.09,.28,0xf08a34,{x:.15,y:.2,seg:6}).cone(.07,.22,0xffc060,{x:-.13,y:.17,z:.06,seg:6});
    const f=new THREE.Mesh(b.geometry(),GLOW);g.add(f);const d=new THREE.Mesh(new THREE.PlaneGeometry(o.r*1.7,o.r*1.7).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));d.position.y=.05;d.renderOrder=3;g.add(d);
    const q={type,pos:new THREE.Vector3(x,y,z),r:o.r,I:o.I,col:o.col,obj:g,f,d,t:0,zone:Z,hit:new Map()};g.position.copy(q.pos);Z.group.add(g);T.lamps.push(q);G.audio.sfx('swing');G.audio.sfx('coin');G.fx.burst(x,y+.3,z,0xffc26a,6,2);Z.onLamp?.(q);return q;};
  /** 使う: 止まっていれば足元、倒して使えば前へ放る。構えながら使うと油の入れ替え */
  T.use=P=>{const Z=G.zone;if(P.state==='guard'||G.input.down('guard'))return T.swap();const far=G.input.move?.len>.3||P.focus,a=P.focus?Math.atan2(P.focus.pos.x-P.pos.x,P.focus.pos.z-P.pos.z):P.ry;let D=far?3.2:.75;if(P.focus)D=Math.min(4.5,P.pos.distanceTo(P.focus.pos)*.8);
    const from=P.pos.clone();from.y+=.9;const to=from.clone();to.x+=Math.sin(a)*D;to.z+=Math.cos(a)*D;D*=Math.max(0,Z.ray(from,to,.1)-.05);let x=P.pos.x+Math.sin(a)*D,z=P.pos.z+Math.cos(a)*D;const h=()=>Math.max(Z.floor(x,z,P.pos.y+.3,.3).y,Z.water(x,z));let y=h();if(!far&&y<P.pos.y-.6){x=P.pos.x;z=P.pos.z;y=h();}if(y<Z.floorY)return;
    P.freeze=.12;for(let i=0;i<6;i++){const k=i/6;G.fx.spawn(from.x+(x-from.x)*k,from.y-.1,from.z+(z-from.z)*k,0,.4,0,.05,.35,0xffc26a);}T.place(x,y,z,T.oil());};
  T.update=(Z,dt,t,L)=>{if(G.zone!==Z)return;const P=G.player;
    for(const q of[...T.lamps]){if(q.zone!==Z){T.remove(q,true);continue;}q.t+=dt;const f=Z.floor(q.pos.x,q.pos.z,q.pos.y,.5,.05),w=Z.water(q.pos.x,q.pos.z);q.afloat=w>f.y;   // 油は水に浮く
      const ty=Math.max(f.y,w);if(ty<Z.floorY){T.remove(q,true);continue;}q.pos.y=ty>q.pos.y?ty:Math.max(ty,q.pos.y-6*dt);if(!q.afloat&&f.box?.vx)q.pos.x+=f.box.vx*dt;if(!q.afloat&&f.box?.vz)q.pos.z+=f.box.vz*dt;if(q.afloat)Z.drift?.(q,dt);
      q.obj.position.copy(q.pos);if(q.afloat)q.obj.position.y+=.05+Math.sin(t*1.5+q.pos.x)*.03;const k=Math.min(1,q.t*3);q.f.scale.set(k,k*(1+.12*Math.sin(t*13+q.pos.x*7)),k);q.d.scale.setScalar(k*(1+.02*Math.sin(t*9)));q.d.material.opacity=Math.max(.22,Math.min(1,1.3-G.env.hemi.intensity*.85));
      for(const e of Z.entities){if(!e.onHit||e.dead||(q.hit.get(e)||0)>t||Math.hypot(e.pos.x-q.pos.x,e.pos.z-q.pos.z)>q.r*.6||Math.abs(e.pos.y-q.pos.y)>3)continue;q.hit.set(e,t+3);e.onHit({dmg:0,kind:'light',from:q.pos,dir:Math.atan2(e.pos.x-q.pos.x,e.pos.z-q.pos.z),oil:q.type});}}
    const c=[...T.lamps,...Z.lights.filter(l=>l.on!==false)].map(q=>({q,d:q.pos.distanceTo(P.pos)-(q.type?3:q.pri||0)})).sort((a,b)=>a.d-b.d);
    L.forEach((l,i)=>{const e=c[i];if(!e||e.d>26){l.intensity=0;return;}const q=e.q;l.position.copy(q.pos);l.position.y+=q.type?1:0;l.color.set(q.col||0xffb866);l.distance=q.type?q.r*2:q.dist||15;l.intensity=q.I*(q.type?Math.min(1,q.t*2):1)*(1+.05*Math.sin(t*11+i*2));});
    for(let i=0;i<3;i++){const q=T.lamps[i],u=LAMPS.value[i];q?u.set(q.pos.x,q.pos.y+.3,q.pos.z,q.r*Math.min(1,q.t*2.5)):u.w=0;}};
  G.toolUse['toko']=T.use;return T;}
// 塔に入り直さなくても使えるように、起動後に1度だけ登録する
(function reg(n=0){if(typeof window==='undefined')return;const G=window.G;if(G?.player&&G.ui)toko(G);else if(n<400)setTimeout(reg,50,n+1);})();
