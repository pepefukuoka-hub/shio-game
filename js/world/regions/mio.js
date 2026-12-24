// 澪標(みおつくし)。倒れた標を鉤で立て直す。東西どちらからも使う
import * as THREE from 'three';
import {Batch,PAL} from '../../core/toon.js';
const rng=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
/** 立てた物は G.flags.mio(id の配列)で覚える。
 *  o:{top:根石の上の高さ, ry:倒れる向き}。根石は段になっていて、海底からも舟からも上がれる */
export function addMio(zone,G,id,x,z,o={}){
  const ground=zone.terrain(x,z),top=o.top??Math.max(ground+.35,Math.min(ground+3.2,-1)),lean=o.ry??((x*13+z*7)%6.28),r=rng(Math.abs(Math.round(x*31+z*17))+3);
  zone.reserve?.(x,z,3);
  // 根石(歩いて上がれる段)
  const b=new Batch(),st=.4,n=Math.max(1,Math.ceil((top-ground)/st)),col=[PAL.iwa,0x9c9588,0x736d66];
  for(let i=0;i<n;i++){const R=1.25+i*.42,y=top-i*st;b.cyl(R-.05,R+.08,st+.5,col[i%3],{x:x+(r()-.5)*.1,y:y-st/2-.25,z:z+(r()-.5)*.1,seg:9,ry:r()*3,shade:.35});zone.cyl(x,y-st-2,z,R-.02,st+2,{cam:false});}
  for(let i=0;i<7;i++){const a=i*.9+r(),R=1.25+(n-1)*.42+r()*.4;b.rock(.35+r()*.4,col[i%3],{x:x+Math.cos(a)*R,y:zone.terrain(x+Math.cos(a)*R,z+Math.sin(a)*R)+.05,z:z+Math.sin(a)*R,seed:i+x});}
  const base=b.mesh();zone.add(base);
  // 標: 太い柱に、斜めの板と横板、白と朱の帯、てっぺんに藁束
  const m=new Batch();m.cyl(.13,.17,5.6,PAL.ki,{y:2.3,seg:8,shade:.3}).cyl(.145,.15,.5,PAL.shio,{y:2.2,seg:8}).cyl(.14,.145,.5,PAL.sabi,{y:2.7,seg:8}).cyl(.14,.142,.5,PAL.shio,{y:3.2,seg:8});
  m.box(.2,1.9,.07,0xd9c9a4,{y:4.15,z:.15,rz:.62}).box(.2,1.9,.07,0xc9b78f,{y:4.15,z:-.15,rz:-.62}).box(1.25,.16,.08,PAL.kiDark,{y:4.15,z:.21}).cone(.3,.7,PAL.wara,{y:5.35,seg:8}).cyl(.2,.2,.1,PAL.sabi,{y:5.05,seg:8});
  m.geo(new THREE.TorusGeometry(.2,.035,5,12),PAL.sabi,{x:0,y:1.35,z:-.3});
  const pole=m.mesh(),piv=new THREE.Group();piv.add(pole);zone.add(piv,x,top,z,lean);
  const DOWN=1.64,q={id,x,z,top,up:false,k:0,pole:piv};let busy=false;
  const pose=()=>{const k=q.k;piv.rotation.set(DOWN*(1-k)+Math.sin(k*Math.PI*3)*.05*(1-k),lean,0,'YXZ');piv.position.y=top+(1-k)*.18;};pose();
  const post=zone.cyl(x,top,z,.2,4.6,{noClimb:true,cam:false});post.solid=false;
  const pos=new THREE.Vector3(x,top,z);
  zone.interact.push({pos,r:o.r||2.6,label:'倒れた澪標に鉤をかけて起こす',enabled:()=>!q.up&&!busy,act(){busy=true;G.scene_(async()=>{const P=G.player,a=lean+2.2;
      // 根石のふちに立って引き起こす
      P.pos.set(x+Math.sin(a)*.95,top,z+Math.cos(a)*.95);P.vel.set(0,0,0);P.ry=Math.atan2(x-P.pos.x,z-P.pos.z);const d=new THREE.Vector3(Math.sin(a),0,Math.cos(a));
      G.cam.shot([x+d.x*7+d.z*3,top+3,z+d.z*7-d.x*3],[x,top+1.6,z],.7,46);P.anim='crank';G.audio.sfx('swing');let t=0;
      await G.until(dt=>{t+=dt;q.k=Math.min(1,Math.pow(t/2.1,1.8));pose();if(Math.random()<dt*6)G.fx.dust(x,top,z,1);return t>=2.1;});
      stand();P.anim='lift';G.audio.sfx('thud');G.cam.kick(.15);G.buzz(40);G.fx.dust(x,top+.1,z,8);G.fx.ring(x,top+4.1,z,0xf7f4ea,2.6,.8);
      const f=G.flags.mio=G.flags.mio||[];if(!f.includes(id))f.push(id);await G.wait(.9);P.anim=null;busy=false;}).then(()=>G.story?.event('miotsukushi',{id}));}});
  function stand(){q.up=true;q.k=1;pose();post.solid=true;}
  function fall(){q.up=false;q.k=0;pose();post.solid=false;}
  zone.onUpdate(()=>{const c=G.camera.position,d=Math.hypot(c.x-x,c.z-z);base.visible=d<140;base.children[1].visible=d<55;piv.visible=d<300;pole.children[1].visible=d<70;
    if(busy)return;const on=!!G.flags.mio?.includes(id);if(on!==q.up)on?stand():fall();
    if(!q.up)q.pole.rotation.z=Math.sin(G.time*.9+x)*.015;});
  return q;}
