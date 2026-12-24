// 主要人物と村人の見た目。spawnNpc(zone,'ハマネ',x,y,z,ry,{fig:CAST.ハマネ, ...}) のように渡す
// 影だけで見分ける: ハマネ=曲がった背と団子髪 / ソヨ=大きな頭と横に跳ねた髪 / クガ=広い肩と太い腕・長い前掛け / トモリ=細長い筒と垂れ袖 / ガンジ=三角に張った肩掛け
import {PAL} from '../core/toon.js';
// 書き方: 使える項目は figure.js の「人物の設定」。服の形は fig-body.js、髪は fig-head.js、顔は fig-face.js。名前(キー)は物語が使うので変えない
// prop: 手に持つ小道具(fig-props.js) / idle: いつもの構え / talkPose: 会話のときの構え。決戦のガンジは dungeons/seki.js が prop:null battle:true を足して使う
export const CAST={
  // 17歳。樋門番(主人公)。player.js が使う
  トセ:{nose:.3,capeAt:[0,-.2,-.12],capeSeg:.1,tailAt:[-.15,.1,-.09],footS:1.15,tiesSeg:.32,idle:'shoulder',neck:0.9,leg:1.05,scale:0.94,headS:1.24,id:'tose',hairStyle:'bob',hair:0x2b3150,band:PAL.shio,cheek:true,female:true,eye:'#2f5fa0',mark:PAL.shio,cuff:PAL.kinari,trim:PAL.aiDark,inner:PAL.kinari,hem:PAL.kinari,coat:.17,face:{jaw:.3}},
  // 70代。先代の樋門番。綿入れの袖なし、もんぺ
  ハマネ:{nose:.3,footS:1.12,hairAt:[0,.44,-.035],id:'hamane',prop:'imo',age:'old',female:true,scale:0.88,leg:0.66,wide:1.02,sh:.86,stoop:.62,headS:1.75,belly:.35,neck:0.4,skin:0xdba783,hair:0xd9d6d2,hairStyle:'bun',tie:PAL.sabi,eye:'#4a4038',lid:.35,
    top:0x7d8794,inner:PAL.shio,trim:PAL.aiDark,vest:0x3a4a6a,vestLen:.1,bottom:0x4a5266,legs:'monpe',coat:.12,hem:0x5f6876,sleeves:'long',sash:PAL.sabi,apron:{color:PAL.kinari,len:.3,w:.85},face:{jaw:.2,w:1.04,cheek:.008},idle:'behind'},
  // 9歳。低い島の子。丈の足りない色あせた着物、はだし、貝の首飾り
  ソヨ:{nose:.3,tailAt:[0,.14,-.2],sleeveAt:[0,-.2,-.03],footS:1.2,hairLAt:[.125,.235,-.03],hairRAt:[-.135,.175,-.03],idle:'proud',id:'soyo',age:'child',female:true,scale:0.75,leg:0.7,wide:.8,sh:.88,headS:1.8,neck:0.5,arm:.92,skin:0xd99a6c,hair:0x5a3226,hairStyle:'child',band2:0xe8b33c,eye:'#8a4a1e',freckle:true,
    top:0xd9774a,inner:PAL.shio,trim:0x7a3a2a,hem:0x7a3a2a,sash:PAL.aiLight,coat:.27,flare:1.5,sleeves:'short',sleeveW:1.05,legs:'bare',feet:'bare',beads:true,face:{jaw:.14,w:1.03},},
  // 鞴踏み。大柄、袖なし、煤けた長い前掛け、頭に手ぬぐい
  クガ:{capeAt:[0,.1,-.12],hairAt:[-.13,.03,.06],hairSeg:.17,id:'kuga',prop:'hammer',female:true,scale:1.1,wide:1.24,sh:1.16,arm:1.36,leg:1.08,headS:1.04,handS:1.18,footS:1.05,neck:0.8,bust:1.1,skin:0xc07f58,hair:0x4a2a26,hairStyle:'braid',tie:PAL.sabi,hat:'wrap',hatColor:0xb5532f,eye:'#7a3d1c',brow:1.35,eyeH:35,
    top:0x4a3a3c,inner:0x4a3a3c,trim:0x2e2428,hem:0x2e2428,bottom:0x6a5a50,gaiter:0x2e2428,sash:0x2e2428,obi:true,coat:.12,sleeves:'none',cuff:0x5a412d,apron:{color:0xa8794c,soot:.75,bib:true,len:.46,w:1.15},soot:true,earring:PAL.wara,face:{jaw:.16,w:1.05},idle:'hammer'},
  // 灯守。痩せて背が高い。くるぶしまでの長着と垂れ袖、首巻き、低い一つ結び
  トモリ:{capeAt:[0,-.16,-.1],capeSeg:.32,footS:1.12,hairAt:[0,.045,-.125],hairSeg:.33,id:'tomori',prop:'staff',scale:1.06,wide:.78,sh:.84,leg:1.22,headS:1.02,arm:.9,neck:1.2,stoop:.14,skin:0xe6c6a8,hair:0x59616f,hairStyle:'tail',tie:PAL.wara,eye:'#5f7f86',lid:.38,brow:.8,bags:true,
    top:0x8fa3b0,inner:PAL.shio,trim:0x3c4a5e,hem:0x3c4a5e,bottom:0x3c4a5e,sash:0x3c4a5e,obi:true,coat:1,flare:.55,sleeves:'wide',sleeveW:1.08,scarf:PAL.wara,face:{jaw:.4,w:.93,len:1.06},nose:1.15,mouthW:.95,idle:'staff'},
  // 潮番頭。50代。張った肩掛け、重い長衣、鍵束、結い上げた髪と短い髭、目の隈
  ガンジ:{capeAt:[0,-.2,-.16],capeSeg:.28,footS:1.12,idle:'bar',talkPose:'fold',prop:'bar',id:'ganji',scale:1.235,wide:1.2,sh:1.12,arm:1.12,leg:1.1,headS:0.94,handS:1.12,belly:.2,neck:0.6,skin:0xc9936c,hair:0x4a4c56,hairStyle:'topknot',tie:PAL.sabi,beard:'full',eye:'#4a4a50',eyeH:26,lid:.3,stern:1,brow:1.7,bags:true,wrinkle:true,scar:true,
    top:0x2a3346,inner:0xb9b2a2,trim:PAL.sabi,hem:PAL.sabi,bottom:0x23222b,gaiter:0x23222b,sash:PAL.sabi,obi:true,coat:.8,flare:1.1,sleeves:'long',cuffC:PAL.sabi,mantle:{color:0x3d4a5c,trim:PAL.shio,stripe:PAL.sabi,w:1.42,len:.27,notch:true},keys:true,face:{jaw:.08,w:1.03,len:1.02},nose:1.3,mouthW:1.2}
};
const v=o=>({villager:true,headS:o.age==='child'?1.6:1.25,...o});
/** 村人10種。VILLAGERS[i] か VILLAGERS.find(q=>q.id==='…') */
export const VILLAGERS=[
  v({id:'塩とりの男',skin:0xd39a70,hair:0x2b2a30,hairStyle:'short',band:PAL.wara,scale:1.05,wide:1.06,sh:1.06,arm:1.1,top:PAL.kinari,inner:PAL.kinari,trim:0x8a7a5e,hem:0x8a7a5e,bottom:PAL.ai,coat:.1,stubble:true}),
  v({id:'浜の女',female:true,skin:0xe0a87e,hair:0x3a2a28,hairStyle:'bun',hat:'cloth',hatColor:PAL.shio,hatDot:true,top:PAL.aiLight,trim:PAL.ai,hem:PAL.ai,bottom:0x5d6b84,legs:'monpe',sleeves:'long',apron:{color:PAL.kinari,len:.34,w:.95},coat:.12}),
  v({id:'笠の漁師',skin:0xc98d63,hair:0x33302f,hairStyle:'short',hat:'kasa',beard:'chin',scale:1.03,top:0x55606e,trim:PAL.sumi,hem:PAL.sumi,bottom:0x55606e,legs:'bare',coat:.14,pouch:PAL.sabi,lid:.2}),
  v({id:'若い衆',skin:0xdba47a,hair:0x4a3326,hairStyle:'short',vol:1.25,top:PAL.sabi,inner:PAL.shio,trim:0x6e2f1c,hem:0x6e2f1c,bottom:PAL.kinari,sleeves:'none',coat:.08,scale:1.04,arm:1.12,brow:1.2,cuff:PAL.ai}),
  v({id:'縄ないの爺',age:'old',skin:0xd2a07c,hair:0xc9c6c2,hairStyle:'bald',beard:'full',scale:.98,stoop:.42,wide:.96,top:0x6f6552,trim:0x3e382c,hem:0x3e382c,bottom:0x8b8069,legs:'monpe',sleeves:'long',coat:.16,nose:1.25}),
  v({id:'貝むきの婆',age:'old',female:true,skin:0xd8a580,hair:0xbfbabb,hairStyle:'bun',hat:'cloth',hatColor:0x5a6f8c,scale:.92,leg:.88,stoop:.5,belly:.4,top:0x8a5a4a,trim:PAL.kinari,hem:0x5a382e,bottom:0x3d4452,legs:'monpe',sleeves:'long',coat:.13,apron:{color:0xb8ad95,len:.3,w:.9}}),
  v({id:'荷運びの大男',skin:0xc08a62,hair:0x26242a,hairStyle:'topknot',beard:'mustache',scale:1.16,wide:1.28,sh:1.12,arm:1.3,belly:.8,headS:.95,top:0x35506e,inner:0xd8c9a8,trim:PAL.kinari,hem:PAL.kinari,bottom:0x3a3a44,coat:.12,brow:1.5}),
  v({id:'糸つむぎの娘',female:true,cheek:true,skin:0xeab892,hair:0x2e2632,hairStyle:'long',scale:.98,wide:.93,top:0xc98a7a,inner:PAL.shio,trim:PAL.shio,hem:0x8a4a48,sash:PAL.ai,obi:true,coat:.86,flare:.7,sleeves:'wide',bottom:PAL.kinari}),
  v({id:'わんぱく',age:'child',skin:0xdc9f72,hair:0x33272a,hairStyle:'short',vol:1.2,scale:.76,leg:.84,wide:.84,sh:.88,neck:.8,top:PAL.aiLight,trim:PAL.ai,hem:PAL.ai,coat:.18,legs:'bare',feet:'bare',freckle:true,face:{jaw:.14}}),
  v({id:'帳場の男',skin:0xe2b38d,hair:0x55525a,hairStyle:'topknot',beard:'mustache',scale:1.02,wide:.94,belly:.3,top:0x596a5a,inner:PAL.shio,trim:0x2f3a34,hem:0x2f3a34,vest:0x3a3a48,vestLen:.16,sash:PAL.wara,obi:true,coat:.88,flare:.6,sleeves:'long',lid:.25,wrinkle:true})
];
