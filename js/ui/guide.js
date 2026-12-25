// 道しるべ。島の上では行き先の向きと遠さ、ダンジョンと主との戦いでは、進まないときだけ手がかりを出す
// 手がかりは「休む」の画面からも見られる(clue(G))
const RO=[
  [F=>!F.g0,'戸の輪に、鉤を引っかけて引く'],
  [F=>!F.night&&!F.k_bell,'東の踏み鞴の廊へ。二枚の板を交互に踏むと、台が上がっていく'],
  [F=>!F.night&&!F.l1,'踏み鞴を踏むと風が起きる。その風で、火を行灯へ飛ばす'],
  [F=>!F.night&&!F.l2,'吹き口はまわせる。じゃまな衝立は、鉤で引いてどける'],
  [F=>!F.night&&!F.l3,'三つ目の行灯は、すだれが開く拍に合わせて踏む'],
  [F=>!F.night&&!F.ember,'行灯が三つともり、西の囲いが開いた。奥で種火をもらう'],
  [F=>!F.night,'種火を持って炉の間へ。一階の炉の口に入れる'],
  [F=>F.night===1&&!F.wheel,'熱で平らになった鉄板を渡り、西の鉄穴の樋へ。樋を切り替えて、水車に水を当てる'],
  [F=>F.night===1&&!F.sand,'水車のほかの樋も切り替えて、砂鉄を北の部屋へ流す'],
  [F=>F.night===1&&!F.scale,'秤は、桶ふたつと自分の重さで釣り合う。余った水は、桶からあける'],
  [F=>F.night===1,'炉の間の二階、北がわで、砂鉄を炉へ落とす'],
  [F=>F.night===2&&!(F.s1&&F.s2),'松脂の戸が溶けた。その奥の石に笛を合わせる。動く音は、追いかけて止める'],
  [F=>F.night===2&&!F.tool,'うなりの石戸の奥で、鞴袋を取る'],
  [F=>F.night===2&&!F.pin,'鞴袋の風を風車に当てると、戸の重りが巻き上がる'],
  [F=>F.night===2&&!F.wind&&!F.v_gre,'風車も、いかだも、後ろから風を送れば動く。縦穴を上がって、三階へ'],
  [F=>F.night===2&&!(F.a&&F.b),'火の粉は、吹いた者の反対へ走る。行灯の反対がわから、鞴袋で吹く'],
  [F=>F.night===2&&!F.wind,'大鞴は十二息。止まらずに、交互に踏みつづける'],
  [F=>F.night===2,'炉の間の三階で、風の口をひらく'],
  [F=>!F.clear,'炉の間の一階、下の煙の道が空いた。北へ抜けて、底へ下りる']];
const KERA=['','身を伏せた隙に、正面から鉤をかける。浮いた殻は、溜め払いではがす','風を続けて当て、芯を赤くしてから叩く','炉壁の前で待ち、突っこんできたら横へ転がる','池の側へまわり、のしかかりのすぐあとに鉤で引く'];
const TOU=[
  [F=>!F.shin,'水を引かせると、東の底の戸に入れる。中では水を満たして、筏を足場にする'],
  [F=>!F.tsuna,'水を途中まで満たし、北の浮き扉を泳いでくぐる。奥でも、水位で筏の高さを変える'],
  [F=>F.tsuna>F.maki||!F.maki,'昇り台の巻き胴へ戻って、綱を継ぐ'],
  [F=>!F.toko,'水が引くと、昇り台は上がる。笛を高く吹いて、北の棚へ'],
  [F=>F.tsuna<2,'灯に照らされた所だけ、ほんとうの姿が見える。灯壺を置きながら進む'],
  [F=>F.tsuna<3&&!F.uo,'笛を途中で止めれば、台も途中で止まる。南の棚の先は、灯を置いて梁を確かめる'],
  [F=>F.tsuna<3,'西の井戸では、水に浮かべた灯を水位で上げ下げする。幻の石は、灯の中なら通り抜けられる'],
  [F=>!F.hisyaku,'柄杓を灯で照らし、底のない一本を、水の中の手に渡す'],
  [F=>!F.tobira,'台をいちばん上まで上げ、手の戸に柄杓を差し出す'],
  [F=>!F.clear,'手の戸の奥、灯室へ']];
const SOKO={p1:'柄杓を灯で照らし、底のない一本を、差し出された手に渡す',p2:'足もとに灯壺を置いて待つ。壁が来たら、灯の中から前へ走る',p3:'またたく舟灯りのそばに灯を置き、笛を吹く。うなりが止まる高さを保つ',light:'まんなかの大灯に、火をうつす'};
const SEKI=['','光ったら、受けるか転がる。息が切れた隙に叩く','三つの水門の輪に、鉤をかける。高波は、跳んでかわす','ガンジを叩かず、鉤で引き出す'];
const UMI=[['石に笛を合わせ','うなりが遅くなるほど、音は近い。止まった高さで、そのまま吹きつづける'],['北の浅瀬へ','低い音で、西の潮が引く。海の底が出たら、北へ歩く'],['笛を高く吹いて','{flute} を押したまま、音を上へ。西の潮が満ちるまで吹く']];
/** いま役に立つ手がかり。なければ '' */
export function clue(G){
  const z=G.zone,F=G.flags,pick=(L,f)=>L.find(([q])=>q(f))?.[1]||'';if(!z)return'';
  if(z.name==='ro'){const K=z.kera;return K?.fight&&KERA[K.mode]||pick(RO,z.F);}
  if(z.name==='tou')return z.boss?.on&&SOKO[z.boss.st]||pick(TOU,z.F);
  if(z.name==='seki')return SEKI[z.ph]||'';
  return z.name==='umi'&&UMI.find(([k])=>(F.goal||'').startsWith(k))?.[1]||'';
}
/** 進み具合。これが変わらない間を「詰まっている」と数える */
const sign=G=>{const z=G.zone;return z.name+(G.flags.goal||'')+JSON.stringify(z.name==='umi'?0:z.F||0)+JSON.stringify(z.kera?.fight?[z.kera.mode,z.kera.hp]:z.boss?.on?[z.boss.st,z.boss.got,z.boss.wn,z.boss.vi]:z.ph||0);};
export class Guide{
  constructor(G,ui){this.G=G;this.ui=ui;this.t=0;this.sig='';this.el=document.createElement('span');this.el.className='way';this.el.innerHTML='<svg viewBox="-12 -12 24 24"><path d="M0-10 7.5 8 0 4-7.5 8Z"/></svg><i></i>';}
  /** ui.tick から dt 秒ごと */
  tick(dt){
    const G=this.G,P=G.player,ui=this.ui,g=G.zone?.name==='umi'&&ui._ot?ui.goalAt():null;
    if(g){if(this.el.parentNode!==ui.obj)ui.obj.appendChild(this.el);const dx=g.x-P.pos.x,dz=g.z-P.pos.z,d=Math.hypot(dx,dz),near=d<8;this.el.classList.toggle('near',near);
      // 画面の右は、カメラの向きから見て負の角
      this.el.firstChild.style.transform=`rotate(${((G.cam.yaw-Math.atan2(dx,dz))*57.2958).toFixed(0)}deg)`;const s=near?'すぐ近く':(d<100?Math.round(d/5)*5:Math.round(d/10)*10)+'m';if(s!==this.s)this.el.lastChild.textContent=this.s=s;}
    else this.el.remove();
    if(!ui.playing)return;const boss=ui.hud.classList.contains('fight');
    if((this.k=(this.k||0)-dt)<=0){this.k=.5;const s=sign(G);if(s!==this.sig){this.sig=s;this.t=0;}}
    if((this.t+=dt)>(boss?75:150)&&!ui._h){this.t=0;const c=clue(G);if(c)ui.hint(c,9);}
  }
}
