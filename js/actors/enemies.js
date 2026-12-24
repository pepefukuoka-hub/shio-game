// 敵の入口。spawnEnemy(zone,'nuigara|kani|kajiko|funashizu',x,y,z,opts)
import {Nuigara} from './enemy-nuigara.js';import {Kani} from './enemy-kani.js';import {Kajiko} from './enemy-kajiko.js';import {Funashizu} from './enemy-funashizu.js';
export {dropItem} from './enemy-core.js';
const KIND={nuigara:Nuigara,kani:Kani,kajiko:Kajiko,funashizu:Funashizu};
/** y を null にすると床の高さに置く。opts:
 *  共通 onDie(e,how) hp scale ry sight territory attackers(同時に攻める数 1か2) power(与える傷の倍率) still(ぶらつかない) asleep(true|m 近づくまで動かない) calmness(攻めの間の倍率) drop(false|{zeni,shio:0..1})
 *  nuigara: bare(殻なし) reshell(false で殻を戻さない)
 *  funashizu: tone(0..1) hishaku(柄杓を求める型) canGive(e) onGive(e)→false で怒る patience(秒)
 *  返り値 e: e.die(how) e.stun(秒) e.remove() e.state e.attacking e.hp、funashizu は e.calm() e.give() */
export function spawnEnemy(zone,type,x,y,z,o={}){const K=KIND[type];if(!K){console.warn('spawnEnemy: 知らない敵',type);return null;}const e=new K(zone,x,y,z,{...o});return zone.spawnEntity(e);}
