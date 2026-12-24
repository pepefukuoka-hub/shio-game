// 頭の形・髪・髭・帽子(担当C)。Figure の H() と headParts(S) として呼ばれる。this は Figure
// ★ H(az,pol,lift) → [x,y,z]  頭の表面。az:正面0・+が人物の左(ラジアン) pol:頭頂0〜あご下π lift:表面からの浮き
//   原点は頭の中心、大きさは headS=1 のとき(使う側で headS を掛ける)。髪・帽子・顔(fig-face.js)の全部がこれを使う
//   引数と返り値の形は変えない。形(中の数値)を変えたら顔の貼り付け面も同時に変わる。顔担当に知らせる
// 決まった寸法(headS=1): 半幅 .129 / 半高 .148 / 奥行き .136。頭の中心は head の骨から上へ this.headC=.13*headS(顔・目の高さ・土笛が使うので残す)
// 残す物: this.headC / this.lift(az,pol) 髪の地の浮き
// 使える骨: head(固定) / 揺れる骨 ties→ties2→ties3(鉢巻き・布の結び目) hairB→hairB2→hairB3(後ろの長い髪・三つ編み) hairL hairR(左右の結び・横の大房。1節)
//  重みは S.chain('ties',y) S.chain('hairB',y)。y は at を足した後の高さ。tube の節ごとに k へ入れる。hairL/R は '骨名' か [['head',a],['hairL',b]]
//  根元の位置 this.J.ties / J.hairB / J.hairL(…R)。置き場所と長さは設定で変えられる(headS は自動で掛かる):
//   tiesAt[0,.2,-.15] hairAt[0,.04,-.13] hairLAt[.135,.202,-.033](右は左右反転。hairRAt で別指定) =head の骨から / tiesSeg .16 hairSeg .12 =1節の長さ
//   hairAt の z を正にすると「前へ垂らす髪」とみなし、体へめり込む側を止める向きも逆になる
// 帽子の人は、つばより上に突き出す房を作らない。書き方の約束は fig-core.js の先頭
import * as THREE from 'three';
import {Batch,PAL} from '../core/toon.js';
import {L,cl,sm,PI,row,mixHex} from './fig-core.js';
import {hairKit,palOf,HERO,FOLK,folkBeard} from './hair.js';
/** 頭の表面。az:正面0 +で左 pol:頂0..π。原点は頭の中心 */
export function H(az,pol,lift=0){const F=this.o.face,sx=Math.sin(pol),x=sx*Math.sin(az),y=Math.cos(pol),z=sx*Math.cos(az),t=Math.max(0,-y),jaw=(F.jaw??.3),ch=this.o.age==='child'?.012:0,fr=cl(z*1.4);
    let X=.129*x*(1-jaw*Math.pow(t,1.5))+(F.cheek??.004)*x*Math.exp(-Math.pow((y+.35)/.28,2))+ch*x*t,Y=.148*y*(y<0?(F.len??1):1),Z=.136*z*(1-.1*t)+.03*t*t*(z>-.2?1:.3)-.006*fr*Math.exp(-Math.pow((y+.02)/.22,2))*(1-Math.abs(x));
    X*=F.w??1;return[X+x*lift,Y+y*lift,Z+z*lift];}
/** 生え際(角度,頭頂からの深さ)と下地の色 */
const HLINE={ganji:[[0,.72],[.5,.66],[.85,.9],[1.2,1.4],[1.6,1.72],[2.2,2.15],[PI,2.3]],hamane:[[0,.74],[.6,.8],[1.0,1.1],[1.25,1.5],[1.6,1.75],[2.2,2.18],[PI,2.36]]},CAPC={tose:0x161f40,soyo:0x6e2e1c,hamane:0xc9c4d6,kuga:0x351d19,tomori:0x5c6f92,ganji:0x1a1e28};
/** 頭・耳・鼻・髪・髭・帽子 */
export function headParts(S){const o=this.o,k=o.headS,C=.13*k,at=this.J.head.clone().add(new THREE.Vector3(0,C,0));this.headC=C;const V=a=>new THREE.Vector3(a[0]*k,a[1]*k,a[2]*k),Hk=(a,p,l)=>this.H(a,p,l).map(q=>q*k),NU=28,NV=18;
    S.grid(NU,NV,(u,v)=>Hk((u-.5)*PI*2,v*PI),o.skin,'head',{at,sh:(u,v)=>1-.1*sm(.72,1,v)});
    // 耳・鼻(輪郭なしで小さく)
    for(const s of[-1,1]){const e=this.H(s*1.62,1.68,.004);S.prim('head',new Batch().sph(.021,o.skin,{x:e[0],y:e[1],z:e[2]-.004,sx:.55,sy:1.35,sz:.95,ry:s*.35,seg:8,hs:6}),{at,s:k});}
    if(o.earring)S.prim('head',new Batch().sph(.0095,o.earring,{x:.133,y:-.05,z:-.008,seg:6,hs:4}),{at,s:k});
    const ns=o.nose??1,nb=this.H(0,1.55),nt=this.H(0,1.9);S.grid(8,5,(u,v)=>{const a=(u-.5)*PI,w=Math.sin(Math.min(1,v*1.25)*PI/2)*.0125*ns*(v>.99?.3:1),d=[0,.004,.009,.0145,.0165,.0][Math.round(v*5)]*ns,y=L(nb[1],nt[1]-.004,v);return[w*Math.sin(a)*k,y*k,(L(nb[2],nt[2],v)-.003+(d+.002)*Math.cos(a))*k];},o.skin,'head',{at,noOl:true,sh:(u,v)=>v>.9?.8:1});
    // ---- 髪(房は hair.js)。主要人物は id で選び、帽子の設定は使わない
    const hero=HERO[o.id],h=o.hair,st=o.hairStyle,K=hairKit(this,S,at,k),bald=!hero&&st==='bald';
    const LINE=(!hero&&st==='topknot')?[[0,.78],[.5,.72],[.85,.95],[1.2,1.4],[1.6,1.72],[2.2,2.15],[PI,2.3]]:HLINE[o.id]||[[0,o.fore??.8],[.6,.86],[1.0,1.15],[1.25,1.5],[1.6,1.75],[2.2,2.18],[PI,2.36]];
    const lim=a=>row(LINE,Math.abs(a))[1],lift=(a,p)=>.009+.006*Math.sin(cl(p/1.5)*PI/2)*sm(.6,2.4,Math.abs(a));this.lift=lift;
    const p=palOf(h),q=palOf(mixHex(h,0x000008,.2),mixHex(h,0xe8e4ff,.06));
    if(bald)S.grid(20,5,(u,v)=>{const a=L(1.15,PI*2-1.15,u),b=a>PI?a-PI*2:a,p1=b=>row([[1.15,1.68],[1.7,1.78],[2.2,2.15],[PI,2.3]],Math.abs(b))[1];return Hk(b,L(1.36,p1(b),v),v<.01||v>.99||u<.01||u>.99?-.004:.01);},p.r,'head',{at});
    else K.cap(hero?CAPC[o.id]:mixHex(h,0x000008,.25),lim,lift);
    if(hero)hero(K,this);else{(FOLK[st]||FOLK.short)(K,this,p,q,o);if(o.beard)folkBeard(K,o.beard===true?'full':o.beard,p,q);}
    // ---- 鉢巻き・被り物
    if(o.band!==undefined&&o.band!==null){const tose=o.id==='tose',c=tose?0xf4f1e6:o.band,cd=mixHex(c,0x6a7fa0,.3),pA=tose?.6:.7,pB=tose?.9:.92,bk=tose?.42:.42,l=tose?.036:.034;
      S.grid(28,4,(u,v)=>{const a=(u-.5)*PI*2,b=bk*Math.sin(a/2)**2;return Hk(a,L(pA,pB,v)+b,v<.01||v>.99?.006:l);},(u,v)=>v>.75?cd:c,'head',{at});
      const kn=this.H(PI,(pA+pB)/2+bk,l+.01),kp=at.clone().add(V(kn));S.prim('ties',new Batch().sph(.026,c,{sx:1.25,sz:.8,seg:8,hs:6}),{at:kp,s:k});
      const tie=(s,pts,w,cc,n)=>K.blade(pts,{at:kp,w,h:.006,flat:true,n,seg:4,out:[s*.25,.1,-1],bone:y=>S.chain('ties',y),pal:cc});
      if(tose){const RED=0xe5482d,len=(kp.y-(this.J.shinL.y-.04))/k;for(const s of[-1,1]){const m=s>0?1:.92,P=[[0,0,0],[s*.05,-.035,-.035]];for(let i=1;i<=6;i++){const t=i/6;P.push([s*(.055+.075*t)+.018*Math.sin(t*7+s),-.05-(len*m-.05)*t,-.04-.05*Math.sin(t*2.6)-.012*Math.sin(t*9+s)]);}
          tie(s,P,.0225,(u,v)=>v>.8?RED:v>.765?0x1d3566:Math.floor(u*4)%2?c:cd,12);K.blade([[0,0,-.01],[s*.045,.035,-.03],[s*.085,.02,-.03],[s*.03,-.01,-.02]],{at:kp,w:.02,h:.009,n:5,seg:5,out:[0,0,-1],bone:'ties',pal:()=>s>0?c:cd});}}
      else for(const s of[-1,1])tie(s,[[0,0,0],[s*.03,-.03,-.02],[s*.05,-.1,-.03],[s*.06,-.17+.03*s,-.025]],.018,()=>s>0?c:cd,5);}
    if(hero)return;
    if(o.hat==='kasa'){const c=o.hatColor??PAL.wara;S.grid(22,6,(u,v)=>{const a=(u-.5)*PI*2,r=[.001,.05,.14,.235,.29,.285,.12][Math.round(v*6)],y=[.215,.205,.15,.085,.045,.036,.07][Math.round(v*6)];return[r*Math.sin(a)*k,y*k,r*Math.cos(a)*k];},(u,v)=>v>.68?mixHex(c,0x3a2a18,.4):Math.floor(v*6)%2?mixHex(c,0x7a5a28,.22):c,'head',{at});for(const s of[-1,1])K.sweep(s*1.35,1.2,s*.25,2.75,.008,{l:[.02,.012,.006],h:.005,sharp:6,pal:()=>o.tie??PAL.sabi});}
    if(o.hat==='cloth'||o.hat==='wrap'){const c=o.hatColor??PAL.shio,w=o.hat==='wrap',c2=mixHex(c,PAL.ai,.35);S.grid(26,8,(u,v)=>{const a=(u-.5)*PI*2,q=Math.abs(a),p1=w?row([[0,1.0],[1.2,1.12],[PI,1.75]],q)[1]:row([[0,.84],[.8,1.0],[1.3,1.62],[1.7,2.0],[2.3,2.3],[PI,2.42]],q)[1],p=v*p1;return Hk(a,p,v>.99?.002:lift(a,p)+.014+(w?0:.012*sm(.8,1.6,q)));},(u,v)=>v>.85?(o.hatTrim??c2):o.hatDot&&(Math.floor(u*26)+Math.floor(v*8)*3)%7===0?c2:c,'head',{at});
      if(w){S.prim('ties',new Batch().sph(.026,c,{sx:1.2,seg:8,hs:6}).box(.05,.1,.009,c,{x:.035,y:-.045,z:-.01,rz:.55}).box(.05,.085,.009,c2,{x:-.03,y:-.04,z:-.012,rz:-.6}),{at:at.clone().add(V(this.H(PI,1.55,.036))),s:k});}
      else{for(const s of[-1,1])K.sweep(s*1.5,1.7,s*.3,2.8,.024,{l:[.014,.016,.012],h:.009,bend:s*.3,sharp:5,pal:()=>c});S.prim('head',new Batch().sph(.017,c,{x:0,y:-.158,z:.075,seg:8,hs:6}).box(.02,.05,.008,c,{x:.015,y:-.185,z:.08,rz:.35}).box(.02,.045,.008,c2,{x:-.014,y:-.182,z:.08,rz:-.35}),{at,s:k});}}
    if(o.hat==='hood'){const c=o.hatColor??PAL.sumi;S.grid(24,9,(u,v)=>{const a=.62+u*(PI*2-1.24),b=a>PI?a-PI*2:a,p=L(.0,2.55,v);return Hk(b,p,.03+.012*Math.sin(v*PI));},c,'head',{at});}
  }
