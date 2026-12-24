// 西の地域: 入浜の村・塩田・割れ岩の浅瀬・鉄穴島の外・澪標
import {Clusters} from './west-kit.js';import {mura} from './west-mura.js';import {enden} from './west-enden.js';import {asase,kanna} from './west-kanna.js';import {addMio} from './mio.js';
export const MIO=[[0,-117,92],[1,-106,172],[2,-195,-27],[3,-244,52],[4,-246,-92],[5,-122,-71]];
export function west(zone,G){
  const n0=zone.group.children.length,K=new Clusters(zone,G),parts=[mura(zone,G,K),enden(zone,G,K),asase(zone,G,K),kanna(zone,G,K)];
  // 澪標 6本
  for(const[id,x,z]of MIO)addMio(zone,G,id,x,z);
  zone.westObjs=zone.group.children.slice(n0); // 描画数の計測用
  // 立ち位置
  const A=(n,x,z,ry,y)=>G.anchors[n]={x,y:y??zone.land.at(x,z),z,ry};
  A('村の広場',-172,112,2.4);A('ハマネの家',-182.6,119.6,1.25);A('樋門',-124.4,150,Math.PI/2,-.05);A('塩田',-146.5,152.8,Math.PI/2,.35);A('流れ着く浜',-131,115.6,1.2);A('入浜の舟着き',-127.5,107.5,Math.PI/2,2.35);A('北の口',-196,78,Math.PI);
  A('鉄穴の船着き',-168.7,-77.5,Math.PI);A('クガの鍛冶場',-168.6,-143.4,2.8);A('炉の口',-179.2,-140,-Math.PI/2);
  // 補助
  A('土笛の窪み',-117,150,Math.PI/2,-1.31);A('入浜の舟つなぎ',-112.5,102.5,Math.PI/2,-2.15);A('鉄穴の舟つなぎ',-160.2,-61,0,-2.15);
  // 敵を置くとよい場所
  (zone.enemySpots??=[]).push(...[['kani',-131,95],['kani',-190,-4],['kani',-201,-29],['nuigara',-187,40],['nuigara',-176,48],['nuigara',-204,-57],['nuigara',-160,-106],['nuigara',-187,-74],['kajiko',-152,-124],['kajiko',-176,-133],['kajiko',-163,-133]].map(([type,x,z])=>({type,x,z})));
  return{update(dt,t){for(const p of parts)p.update?.(dt,t);K.update();}};
}
