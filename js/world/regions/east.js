// 東の海と中央の潮堰。中身は east-*.js
import {THREE,Batch,C} from './east-kit.js';
import {glowMat,MAT} from '../../core/toon.js';
import {seki} from './east-seki.js';import {tomyo} from './east-tomyo.js';import {shizume} from './east-shizume.js';import {hakaba} from './east-hakaba.js';
export const MIO=[[6,62,34,{top:-1.6}],[7,116,-90],[8,176,-2],[9,104,66],[10,238,64],[11,238,-108]];
export function east(zone,G){
  zone.enemySpots??=[];const parts=[],n0=zone.group.children.length;
  for(const f of[seki,tomyo,shizume,hakaba]){const g=new Batch();parts.push(f(zone,G,g)||{});if(g.pos.length){const m=new THREE.Mesh(g.geometry(),glowMat(0xffffff,{vertexColors:true}));zone.group.add(m);}}
  zone.eastObjs=zone.group.children.slice(n0);   // 描画数を測る用
  // 遠い所は輪郭線と影をやめて軽くする(大きさのぶんは引いて測る)
  const far=[];for(const o of zone.eastObjs){const m=o.main||(o.isMesh&&o.material===MAT?o:null);if(!m)continue;m.geometry.computeBoundingSphere();const s=m.geometry.boundingSphere;far.push({m,ol:o.main?o.children[1]:null,x:s.center.x+o.position.x,z:s.center.z+o.position.z,r:s.radius});}
  let lt=0;const lod=()=>{const p=G.camera.position;for(const q of far){const d=Math.hypot(p.x-q.x,p.z-q.z)-q.r;if(q.ol)q.ol.visible=d<55;q.m.castShadow=d<30;}};
  // 澪標は西の担当の部品を借りる
  import('./mio.js').then(m=>{for(const[id,x,z,o]of MIO)m.addMio(zone,G,id,x,z,o);}).catch(e=>console.log('mio.js はまだ使えない: '+e.message));
  return{update(dt,t){if((lt-=dt)<0){lt=.4;lod();}for(const p of parts)p.update?.(dt,t);}};
}
