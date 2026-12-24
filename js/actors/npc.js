import * as THREE from 'three';import {Figure} from './figure.js';
export function spawnNpc(zone,name,x,y,z,ry=0,o={}){const G=zone.G,fig=new Figure(o.fig||{}),n={name,fig,pos:new THREE.Vector3(x,y,z),ry,radius:.35,height:1.55,solid:true,obj:fig.group,pose:o.pose||null,
  update(dt){fig.group.position.copy(n.pos);fig.group.rotation.y=n.ry;fig.update(dt,{speed:0,state:n.pose});}};
  if(o.talk)zone.interact.push(n.int={pos:n.pos,r:2.1,label:o.label||'話す',enabled:()=>!n.dead&&!o.mute,act:()=>n.talk()});n.talk=o.talk;G.actors[name]=n;return zone.spawnEntity(n);}
