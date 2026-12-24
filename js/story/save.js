const K='karishio-save';
export const hasSave=()=>{try{return!!localStorage.getItem(K);}catch{return false;}};
export const clearSave=()=>{try{localStorage.removeItem(K);}catch{}};
export function save(G){
  const P=G.player,z=G.zone;if(P.hp<=0||G.over)return;
  const boat=P.state==='boat',s=!boat&&P.grounded&&P.state!=='swim'?P.pos:P.lastSafe;
  const d={v:1,flags:G.flags,hp:P.hp,maxHp:P.maxHp,tools:P.tools,tool:P.tool,hasFlute:P.hasFlute,t:G.tide.t,base:G.tide.base,flood:G.tide.floodTime,zone:z.name,at:{x:s.x,y:s.y,z:s.z,ry:P.ry},boat:boat?{x:P.pos.x,z:P.pos.z,ry:P.ry}:G.boatPos||null};
  try{localStorage.setItem(K,JSON.stringify(d));}catch{}
}
export function load(G){
  let d;try{d=JSON.parse(localStorage.getItem(K));}catch{}
  if(!d||d.v!==1)return null;
  const P=G.player;Object.assign(G.flags,d.flags);
  P.maxHp=d.maxHp;P.hp=Math.min(d.maxHp,Math.max(d.hp,3));P.tools=d.tools||[];P.tool=d.tool;P.hasFlute=d.hasFlute;
  G.tide.t=d.t;G.tide.base=d.base;G.tide.floodTime=d.flood||0;G.ui.hp();if(d.boat)G.moorBoat(d.boat);
  return d;
}
