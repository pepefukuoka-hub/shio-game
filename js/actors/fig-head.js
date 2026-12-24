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
/** 頭の表面。az:正面0 +で左 pol:頂0..π。原点は頭の中心 */
export function H(az,pol,lift=0){const F=this.o.face,sx=Math.sin(pol),x=sx*Math.sin(az),y=Math.cos(pol),z=sx*Math.cos(az),t=Math.max(0,-y),jaw=(F.jaw??.3),ch=this.o.age==='child'?.012:0,fr=cl(z*1.4);
    let X=.129*x*(1-jaw*Math.pow(t,1.5))+(F.cheek??.004)*x*Math.exp(-Math.pow((y+.35)/.28,2))+ch*x*t,Y=.148*y*(y<0?(F.len??1):1),Z=.136*z*(1-.1*t)+.03*t*t*(z>-.2?1:.3)-.006*fr*Math.exp(-Math.pow((y+.02)/.22,2))*(1-Math.abs(x));
    X*=F.w??1;return[X+x*lift,Y+y*lift,Z+z*lift];}
/** 頭・耳・鼻・髪・髭・帽子 */
export function headParts(S){const o=this.o,k=o.headS,C=.13*k,at=this.J.head.clone().add(new THREE.Vector3(0,C,0));this.headC=C;const V=a=>new THREE.Vector3(a[0]*k,a[1]*k,a[2]*k),Hk=(a,p,l)=>this.H(a,p,l).map(q=>q*k),NU=28,NV=18;
    S.grid(NU,NV,(u,v)=>Hk((u-.5)*PI*2,v*PI),o.skin,'head',{at,sh:(u,v)=>1-.1*sm(.72,1,v)});
    // 耳・鼻(輪郭なしで小さく)
    for(const s of[-1,1]){const e=this.H(s*1.62,1.68,.004);S.prim('head',new Batch().sph(.021,o.skin,{x:e[0],y:e[1],z:e[2]-.004,sx:.55,sy:1.35,sz:.95,ry:s*.35,seg:8,hs:6}),{at,s:k});}
    if(o.earring)S.prim('head',new Batch().sph(.0095,o.earring,{x:.133,y:-.05,z:-.008,seg:6,hs:4}),{at,s:k});
    const ns=o.nose??1,nb=this.H(0,1.55),nt=this.H(0,1.9);S.grid(8,5,(u,v)=>{const a=(u-.5)*PI,w=Math.sin(Math.min(1,v*1.25)*PI/2)*.0125*ns*(v>.99?.3:1),d=[0,.004,.009,.0145,.0165,.0][Math.round(v*5)]*ns,y=L(nb[1],nt[1]-.004,v);return[w*Math.sin(a)*k,y*k,(L(nb[2],nt[2],v)-.003+(d+.002)*Math.cos(a))*k];},o.skin,'head',{at,noOl:true,sh:(u,v)=>v>.9?.8:1});
    // ---- 髪
    const h=o.hair,h2=mixHex(h,0xdfe4f0,.1),h3=mixHex(h,0x000008,.28),st=o.hairStyle,old=o.age==='old';
    const LINE={bald:[[0,1.75],[.9,1.75],[1.25,1.62],[1.7,1.72],[2.2,2.15],[PI,2.3]],topknot:[[0,.78],[.5,.72],[.85,.95],[1.2,1.4],[1.6,1.72],[2.2,2.15],[PI,2.3]]}[st]||[[0,o.fore??.86],[.6,.9],[1.0,1.2],[1.25,1.5],[1.6,1.75],[2.2,2.18],[PI,2.36]];
    const lim=a=>row(LINE,Math.abs(a))[1],vol=o.vol??1;
    const lift=(a,p)=>(.009+.013*Math.sin(cl(p/1.5)*PI/2)*sm(.6,2.4,Math.abs(a))+.012*Math.cos(cl(p,0,1.5))+.0)*vol;this.lift=lift;
    if(st==='bald')S.grid(20,5,(u,v)=>{const a=L(1.15,PI*2-1.15,u),b=a>PI?a-PI*2:a,p1=lim(b);return Hk(b,L(1.36,p1,v),v<.01||v>.99||u<.01||u>.99?-.004:.012);},h,'head',{at});
    else S.grid(26,8,(u,v)=>{const a=(u-.5)*PI*2,p1=lim(a),p=v*p1;return Hk(a,p,v>.99?-.003:lift(a,p));},(u,v)=>Math.floor(u*26)%5===2?h2:h,'head',{at});
    /** 束。頭の表面に沿って(az,pol)から(az,pol)へ、先だけ浮かせる */
    const lk=(a0,p0,a1,p1,w,l1=.016,c=h,o2={})=>{const n=6,Q=[];for(let i=0;i<=n;i++){const t=i/n,a=L(a0,a1,t)+(o2.bend||0)*Math.sin(t*PI),p=L(p0,p1,t),l=L(o2.l0??lift(a0,p0)*.75,l1,t*t),c0=V(this.H(a,p,l)),c1=V(this.H(a,p,l+.03));Q.push({p:c0,o:c1.sub(c0).normalize(),w:w*k*(t<.35?L(.6,1,t/.35):Math.pow(1-(t-.35)/.65,.7)+.02),h:(o2.h??.011)*k*(1-t*.6)});}S.tube(Q,c,o2.bone||'head',{at,seg:o2.seg||5});};
    /** 頭から離れる束。pts は頭の中心から */
    const st3=(pts,w,c,bone='head',hh=.6,out=[0,0,1])=>{const cu=new THREE.CatmullRomCurve3(pts.map(p=>V(p))),n=8,Q=[];for(let i=0;i<=n;i++){const t=i/n;Q.push({p:cu.getPoint(t),o:new THREE.Vector3(...out),w:w*k*(Math.sin(Math.min(1,t*2+.35)*PI/2)*Math.pow(1-Math.max(0,t-.45)/.55,.6)+.03),h:w*hh*k*(1-t*.75)});}S.tube(Q,c,bone,{at,seg:7});};
    if(st==='bob'||st==='short'){const b=st==='bob';
      // 前髪(中央をあけて左右へ流す)
      [[-.02,.36,-.5,1.44,.036],[.14,.36,.12,1.3,.03],[.25,.4,.62,1.47,.034],[-.2,.45,-.14,1.27,.024],[.45,.5,.98,1.68,.03],[-.45,.5,-.92,1.66,.032]].forEach((q,i)=>lk(q[0],q[1],q[2],q[3],q[4],.02,i%2?h2:h,{bend:(q[2]>0?1:-1)*.07}));
      for(const s of[-1,1]){lk(s*1.05,.75,s*1.2,b?2.0:1.75,.024,.018,s>0?h:h2);lk(s*1.5,.9,s*1.72,b?2.28:2.0,.034,b?.034:.02,h,{h:.014});lk(s*2.0,1.0,s*2.15,b?2.44:2.25,.04,b?.045:.03,h2,{h:.015});}
      for(let i=0;i<5;i++){const a=PI+(i-2)*.34;lk(a,1.1,a+(i%2?.08:-.08),b?2.56:2.42,.036,(b?.05:.03)+.008*(i%2),i%2?h2:h,{h:.016});}
      lk(PI-.5,.35,PI-1.1,.55,.026,.024,h2);lk(PI+.3,.3,PI+.2,.85,.03,.026,h);}
    if(st==='child'){[[0,.35,-.42,1.28,.032],[.1,.35,.2,1.22,.03],[.25,.4,.75,1.35,.03],[-.3,.45,-.95,1.45,.03]].forEach((q,i)=>lk(q[0],q[1],q[2],q[3],q[4],.022,i%2?h2:h));
      for(const s of[-1,1]){st3([[s*.115,.06,-.03],[s*.17,.085,-.04],[s*.21,.05,-.045],[s*.225,s>0?-.03:-.005,-.04]],.036,h,'head',.8,[0,.2,1]);S.prim('head',new Batch().sph(.021,o.band2??PAL.sabi,{x:s*.135,y:.072,z:-.033,sx:.7,seg:8,hs:6}),{at,s:k});lk(s*1.2,.85,s*1.3,1.85,.02,.016,h);}
      for(let i=0;i<4;i++)lk(PI+(i-1.5)*.4,1.2,PI+(i-1.5)*.42,2.45,.034,.026,i%2?h2:h);}
    if(st==='bun'||st==='tail'||st==='braid'||st==='long'){const g=old?.95:1.12;for(const s of[-1,1]){lk(s*.08,.42,s*.95,1.32,.036,.012,s>0?h:h2,{bend:s*.12});lk(s*.12,.38,s*.6,g,.03,.014,h2,{bend:s*.1});lk(s*1.1,.8,s*1.28,old?1.7:2.0,.017,.014,h);}}
    if(st==='bun'&&o.hat!=='cloth')S.prim('head',new Batch().sph(.056,h,{y:.125,z:-.105,sy:.88,seg:12,hs:8}).cyl(.03,.036,.02,o.tie??PAL.sabi,{y:.1,z:-.09,rx:-.75}).box(.13,.009,.009,PAL.wara,{y:.13,z:-.115,rz:.3}),{at,s:k});
    if(st==='topknot'){for(let i=0;i<6;i++){const s=i%2?1:-1,a=s*(1.0+Math.floor(i/2)*.55);lk(a,1.35,s*2.6,.62,.03,.016,i%3?h:h2);}st3([[0,.145,-.055],[0,.185,-.06],[0,.2,-.015],[0,.178,.03]],.027,h,'head',.8,[1,0,0]);S.prim('head',new Batch().cyl(.02,.024,.028,o.tie??PAL.kinari,{y:.165,z:-.062,rx:.1}),{at,s:k});}
    if(st==='tail'){st3([[0,.02,-.14],[0,-.05,-.185],[.01,-.17,-.18],[-.005,-.3,-.165]],.04,h,'hairB',.75,[0,0,-1]);S.prim('hairB',new Batch().cyl(.026,.028,.025,o.tie??PAL.sabi,{y:.0,z:-.158,rx:.7}),{at,s:k});}
    if(st==='long'){for(let i=0;i<5;i++){const q=(i-2);st3([[q*.042,.03,-.125+.012*Math.abs(q)],[q*.052,-.08,-.14+.014*Math.abs(q)],[q*.05,-.2,-.135+.012*Math.abs(q)],[q*.042,-.32-.02*(i%2),-.125]],.04,i%2?h2:h,'hairB',.55,[0,0,-1]);}}
    if(st==='braid'){const b=new Batch();for(let i=0;i<6;i++)b.sph(.036-.003*i,i%2?h2:h,{x:(i%2?.008:-.008),y:-.045-i*.052,z:-.15-.022*Math.sin(i*.8),sy:.92,seg:8,hs:6});b.cone(.022,.06,h,{y:-.36,z:-.145,rx:PI}).cyl(.02,.02,.02,o.tie??PAL.sabi,{y:-.33,z:-.145});S.prim('hairB',b,{at,s:k});}
    // ---- 髭
    if(o.beard){const t=o.beard===true?'full':o.beard;if(t!=='chin')for(const s of[-1,1])lk(s*.02,2.03,s*.4,2.24,.0105,.007,h,{l0:.006,h:.006});
      if(t==='full'){const up=[[0,2.4],[.3,2.36],[.5,2.12],[.95,1.98],[1.3,1.62],[1.55,1.4]];S.grid(18,6,(u,v)=>{const a=(u-.5)*3.1,q=row(up,Math.abs(a))[1],p=L(q,Math.max(q+.25,2.78-.35*sm(.9,1.5,Math.abs(a))),v),e=v<.01||v>.99||u<.01||u>.99?-.002:.011+.008*v*Math.cos(a);return Hk(a,p,e);},(u,v)=>Math.floor(u*18)%4===1?h2:h,'head',{at});for(const s of[-1,0,1])lk(s*.42,2.5,s*.3,s?2.95:3.02,.026,s?.022:.04,s?h2:h,{l0:.012,h:.013});}
      else if(t==='chin')for(const s of[-1,0,1])lk(s*.16,2.5,s*.1,3.0,.013,.045,s?h2:h,{l0:.004,h:.01});}
    // ---- 鉢巻き・被り物
    const ring=(pA,pB,l,c,n=24,bk=0)=>S.grid(n,4,(u,v)=>{const a=(u-.5)*PI*2,e=v<.01||v>.99?.004:l,b=bk*Math.sin(a/2)**2;return Hk(a,L(pA,pB,v)+b,lift(a,L(pA,pB,v))+e);},c,'head',{at});
    if(o.band!==undefined&&o.band!==null){const c=o.band,cd=mixHex(c,0x6a7fa0,.3);ring(.76,.98,.016,c,26,.36);const b=new Batch().sph(.02,c,{sx:1.15,seg:8,hs:6}).box(.03,.15,.007,c,{x:.028,y:-.075,z:-.012,rz:.28,rx:.12}).box(.03,.115,.007,cd,{x:-.026,y:-.058,z:-.014,rz:-.4,rx:.16});const p=this.H(PI,1.24,.034);S.prim('ties',b,{at:at.clone().add(V(p)),s:k});}
    if(o.hat==='kasa'){const c=o.hatColor??PAL.wara;S.grid(22,6,(u,v)=>{const a=(u-.5)*PI*2,r=[.001,.05,.14,.235,.29,.285,.12][Math.round(v*6)],y=[.215,.205,.15,.085,.045,.036,.07][Math.round(v*6)];return[r*Math.sin(a)*k,y*k,r*Math.cos(a)*k];},(u,v)=>v>.68?mixHex(c,0x3a2a18,.4):Math.floor(v*6)%2?mixHex(c,0x7a5a28,.22):c,'head',{at});for(const s of[-1,1])lk(s*1.35,1.2,s*.25,2.75,.006,.006,o.tie??PAL.sabi,{l0:.02,h:.004});}
    if(o.hat==='cloth'||o.hat==='wrap'){const c=o.hatColor??PAL.shio,w=o.hat==='wrap',c2=mixHex(c,PAL.ai,.35);S.grid(26,8,(u,v)=>{const a=(u-.5)*PI*2,q=Math.abs(a),p1=w?row([[0,1.0],[1.2,1.12],[PI,1.75]],q)[1]:row([[0,.84],[.8,1.0],[1.3,1.62],[1.7,2.0],[2.3,2.3],[PI,2.42]],q)[1],p=v*p1;return Hk(a,p,v>.99?.002:lift(a,p)+.014+(w?0:.012*sm(.8,1.6,q)));},(u,v)=>v>.85?(o.hatTrim??c2):o.hatDot&&(Math.floor(u*26)+Math.floor(v*8)*3)%7===0?c2:c,'head',{at});
      if(w){S.prim('ties',new Batch().sph(.026,c,{sx:1.2,seg:8,hs:6}).box(.05,.1,.009,c,{x:.035,y:-.045,z:-.01,rz:.55}).box(.05,.085,.009,c2,{x:-.03,y:-.04,z:-.012,rz:-.6}),{at:at.clone().add(V(this.H(PI,1.55,.036))),s:k});}
      else{for(const s of[-1,1])lk(s*1.5,1.7,s*.35,2.8,.018,.01,c,{l0:.012,h:.006,bend:s*.35});S.prim('head',new Batch().sph(.017,c,{x:0,y:-.158,z:.075,seg:8,hs:6}).box(.02,.05,.008,c,{x:.015,y:-.185,z:.08,rz:.35}).box(.02,.045,.008,c2,{x:-.014,y:-.182,z:.08,rz:-.35}),{at,s:k});}}
    if(o.hat==='hood'){const c=o.hatColor??PAL.sumi;S.grid(24,9,(u,v)=>{const a=.62+u*(PI*2-1.24),b=a>PI?a-PI*2:a,p=L(.0,2.55,v);return Hk(b,p,.03+.012*Math.sin(v*PI));},c,'head',{at});}
  }
