import * as THREE from 'three';
const v=new THREE.Vector3(),w=new THREE.Vector3(),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/** 後ろから追うカメラ。shot() で演出、yaw は「カメラが向く方向」 */
export class Cam{
  constructor(G){this.G=G;this.c=G.camera;this.yaw=0;this.pitch=.28;this.dist=5;this.cur=5;this.look=new THREE.Vector3();this.shake=0;this.shotData=null;this.idle=0;this.fov=56;}
  /** 演出カメラ。pos,look:Vector3 か [x,y,z]、sec:移る秒数(0で即切替)。shot(null)で戻る */
  shot(pos,look,sec=1.2,fov=48){if(!pos){this.shotData=null;this.snapT=.001;return;}const a=p=>Array.isArray(p)?new THREE.Vector3(...p):p.clone();this.shotData={p0:this.c.position.clone(),l0:this.look.clone(),p:a(pos),l:a(look),k:sec?0:1,sec,fov};}
  /** 人物同士の会話用: b を a の肩ごしに */
  talk(a,b,sec=.7){const d=v.subVectors(b,a).setY(0).normalize(),s=new THREE.Vector3(-d.z,0,d.x);const p=a.clone().addScaledVector(d,-1.5).addScaledVector(s,1.15);p.y+=1.75;const l=b.clone();l.y+=1.25;const r=this.G.zone.ray(l,p);p.lerpVectors(l,p,Math.max(.35,r));this.shot(p,l,sec,40);}
  kick(a=.2){this.shake=Math.max(this.shake,a);}
  behind(){this.yaw=this.G.player.ry;}
  update(dt){const G=this.G,P=G.player,L=G.input.takeLook(),c=this.c;const portrait=c.aspect<1;
    if(this.shotData){const s=this.shotData;s.k=Math.min(1,s.k+dt/Math.max(.001,s.sec));const e=s.k*s.k*(3-2*s.k);c.position.lerpVectors(s.p0,s.p,e);this.look.lerpVectors(s.l0,s.l,e);this.fov+=(s.fov-this.fov)*Math.min(1,dt*4);}
    else{
      const foc=P.focus,fl=P.state==='flute',boat=P.state==='boat';
      if(L.x||L.y){this.yaw-=L.x;this.pitch=Math.max(-.45,Math.min(1.2,this.pitch+L.y));this.idle=0;}else this.idle+=dt;
      if(foc){const a=Math.atan2(foc.pos.x-P.pos.x,foc.pos.z-P.pos.z);this.yaw+=wrap(a+.18-this.yaw)*Math.min(1,dt*5);this.pitch+=(.27-this.pitch)*Math.min(1,dt*3);}
      else if(this.idle>1.4&&P.speed>2){const d=wrap(P.ry-this.yaw);if(Math.abs(d)<2.5)this.yaw+=d*Math.min(1,dt*(boat?1.4:.75));this.pitch+=(.28-this.pitch)*dt*.6;}
      const want=(boat?9:fl?8.5:foc?5.6:4.9)*(portrait?1.22:1)*(G.zone.camScale||1);this.dist+=(want-this.dist)*Math.min(1,dt*3);
      v.copy(P.pos);v.y+=boat?1.8:1.45;if(foc){w.copy(foc.pos);w.y+=(foc.height||1)*.5;const d=Math.min(1,3.2/Math.max(1,v.distanceTo(w)));v.lerp(w,.28*d+.08);}
      this.look.lerp(v,1-Math.exp(-dt*(this.snapT?1e4:14)));
      // 後ろが壁なら、上から見下ろす角度へ逃がす
      const at=l=>{const q=Math.min(1.3,this.pitch+l),cp=Math.cos(q);return w.set(this.look.x-Math.sin(this.yaw)*cp*this.dist,this.look.y+Math.sin(q)*this.dist,this.look.z-Math.cos(this.yaw)*cp*this.dist);};
      if((this.probe=(this.probe||0)-dt)<=0){this.probe=.12;let best=0,len=G.zone.ray(this.look,at(0),.25)*this.dist;if(len<2.6)for(const l of[.35,.7,1]){const d=G.zone.ray(this.look,at(l),.25)*this.dist;if(d>len+.5){best=l;len=d;}}this.liftTo=best;}
      this.lift=(this.lift||0)+((this.liftTo||0)-(this.lift||0))*(1-Math.exp(-dt*4));at(this.lift);
      const r=G.zone.ray(this.look,w,.25)*this.dist;this.cur=r<this.cur||this.snapT?Math.max(.3,r):this.cur+(r-this.cur)*(1-Math.exp(-8*dt));this.snapT=0;
      c.position.copy(this.look).addScaledVector(w.sub(this.look).normalize(),this.cur);
      const wl=G.zone.water(c.position.x,c.position.z);if(c.position.y<wl+.35)c.position.y=wl+.35;
      this.fov+=((fl?60:56)-this.fov)*Math.min(1,dt*4);}
    const q=this.shotData;P.obj.visible=q?!(q.on&&q.on!=='トセ'&&Math.hypot(q.p.x-P.pos.x,q.p.z-P.pos.z)<1.7):this.cur>.85;   // 近すぎるときは自分を消して前を見せる
    if(this.shake>.001){const s=this.shake;c.position.x+=(Math.random()-.5)*s;c.position.y+=(Math.random()-.5)*s;this.shake*=Math.exp(-dt*7);}
    c.lookAt(this.look);const f=portrait?Math.min(78,this.fov*1.22):this.fov;if(Math.abs(c.fov-f)>.01){c.fov=f;c.updateProjectionMatrix();}}
}
