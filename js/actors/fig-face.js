// 顔(担当D)。頭の表面 H() と同じ形の透明な面に、画像を描いて貼る。Figure の makeFace() express() draw() として呼ばれる。this は Figure
// 約束:
//  makeFace() は this.N(画像の一辺。主要人物512・村人256) this.cv this.tex this.face を作り、face を this.b.head の子にする(位置 y=this.headC)
//  express(名) は MOODS の名。this.redraw=true にしてから呼ぶと同じ表情でも描き直す
//  draw(名,まばたき bool,口の開き 0〜1.2) は update() からも呼ばれる(まばたき・会話のとき)。視線が動いたときは描画の直前に自分で描き直す
//  座標は必ず512四方で書く(256は自動で縮む)
//  画像→頭: x=(px/512-.5)*.284, y=(.5-py/512)*.284-.012(headS=1、頭の中心が原点)。px 256 が真ん中、px の大きい側が人物の左。あご先は約501、頭のてっぺんは約-33
//  目の高さは eyeY(o) だけで決める。会話カメラ(Figure.eyeHeight)も同じ関数を読むので、draw の中で別に決めない
//  面の範囲は az ±77°、頭の上から28%〜94%。はみ出す絵は切れる。面の格子は頭の格子(28×18)と同じ割りにする(変えるとちらつく)
//  MOODS の名 calm smile angry sad shock closed pain は物語が使う。消さない(足すのは可)
//  主要人物の値は o.id ごとに FACE が持つ(cast.js の eye brow lid などは村人だけに効く)
import * as THREE from 'three';
import {gradientMap} from '../core/toon.js';
import {PI,cl,mixHex} from './fig-core.js';
/** 主要人物の顔。y目の高さ x左右の間 w,h半幅と半高 rx,ry瞳 eye瞳の色 lash上まつげの太さ wing目尻の跳ね box角ばり(1で縦長の丸)
 *  flat上まぶたの直線(0..1) inY,outY目頭・目尻の高さ(hに対して) lights光の数 brow[上下の間,太さ,長さ,山] nose,mouth縦位置 mw口の幅 cheek[x,y,半径,濃さ] */
const FACE={
  soyo:{y:314,x:101,w:51,h:68,rx:43,ry:61,eye:'#f0982c',dk:0x5a1408,lash:15,wing:12,box:.95,lights:2,brow:[24,9,.62,10],nose:392,mouth:434,mw:1.2,cheek:[134,92,34,.6],calm:'grin'},
  tose:{y:288,x:99,w:47,h:60,rx:37.5,ry:52,eye:'#2fb5a6',lash:14.5,wing:23,box:.78,lights:2,outY:-.2,brow:[21,14,.86,5],nose:374,mouth:416,mw:1,cheek:[150,70,28,.24],calm:'smirk'},
  hamane:{y:314,x:98,w:43,h:47,rx:33,ry:43,eye:'#2fb5a6',lash:11,wing:7,box:.72,lights:2,brow:[34,11,.8,13],nose:0,mouth:430,mw:.9,cheek:[136,58,45,.6],calm:'soft',arcs:true},
  kuga:{y:261,x:93,w:51,h:37,rx:28,ry:36,eye:'#f0a132',lash:15,wing:20,box:.6,flat:1,lights:1,inY:.2,outY:-.5,brow:[10,18,1.05,1],bs:5,nose:344,mouth:398,mw:1.45,cheek:[142,66,30,0],calm:'wide'},
  tomori:{y:261,x:92,w:50,h:34,rx:28,ry:37,eye:'#f2cb62',dk:0x7a3c08,lash:14,wing:17,box:.62,flat:.75,lights:2,inY:.14,outY:.08,brow:[24,10,.95,6],nose:342,mouth:398,mw:.72,cheek:[138,60,28,0],calm:'line',under:true},
  ganji:{y:261,x:88,w:45,h:27,rx:21,ry:28,eye:'#9db6c8',lash:14,wing:10,box:.55,flat:1.15,lights:1,inY:.34,outY:-.4,brow:[3,21,1.15,0],bs:9,nose:342,mouth:408,mw:1.25,cheek:[138,60,28,0],calm:'stern'}
};
/** 村人の顔。目は頭の15%(子は22%)。形・色・まぶたは人ごとに少しずつ変える */
const vill=o=>{const c=o.age==='child',old=o.age==='old',f=!!o.female,n=[...(o.id||'')].reduce((a,ch)=>a+ch.charCodeAt(0),0),k=n%3,lid=1-(o.lid||0)*.45;
  return{y:c?300:266,x:(c?100:91)+(n%5-2)*1.5,w:c?43:old?36:f?42:39,h:(c?56:old?28:f?41:36)*lid,rx:c?31:old?20:f?28:23,ry:c?44:old?25:f?35:29,eye:o.eye||['#7a4a26','#4a5a78','#5f5a3a'][k],lash:f||c?11:9,wing:f?14:c?8:5,box:c?.9:f?.74:.64,flat:f||c?0:k===1?.5:.2,
    lights:old?1:2,inY:.05,outY:[.05,-.16,.18][k],brow:[c?22:19,(f?8:12)*o.brow,.88,[7,3,10][k]],nose:c?380:346,mouth:c?420:400,mw:o.mouthW??(c?1:1.1),cheek:[c?146:138,c?70:62,30,o.cheek||c?.45:f?.22:0],calm:old?'soft':['soft','line','grin'][k],under:false};};
const face=o=>FACE[o.id]||vill(o);
/** 目の高さ(512四方の縦位置)。顎から ソヨ・ハマネ35% トセ40% 大人45% */
export const eyeY=o=>o.eyeY??face(o).y;
/** 表情。brow:[内,外]の上下(+で下) open:上まぶた low:下まぶた tilt:内側の下がり bk:眉の太さ iris:瞳の大きさ gy:視線の上下 shut:閉じた形 tear:涙 puff:ふくれ頬 blush:頬の足し算 */
export const MOODS={
  calm:{open:1,brow:[0,2]},
  smile:{shut:'arc',brow:[-9,-2],mouth:'smile',blush:.22},
  angry:{open:.84,low:.86,tilt:.34,brow:[17,-9],bk:1.25,iris:.94,mouth:'firm'},
  sad:{open:.82,tilt:-.2,gy:5,brow:[-16,12],mouth:'down',tear:.5},
  shock:{open:1.14,low:1.08,iris:.7,brow:[-22,-16],mouth:'o'},
  closed:{shut:'line',brow:[2,5]},
  pain:{shut:'tight',brow:[18,-4],bk:1.25,mouth:'grit'},
  // ここから下は新しく足したもの
  laugh:{shut:'arc',brow:[-14,-8],mouth:'laugh',blush:.3},          // 大笑い
  smug:{open:.66,low:.78,brow:[-3,-12],mouth:'cat',blush:.12},       // どや顔・得意
  pout:{open:.8,low:.92,tilt:.16,brow:[12,-3],mouth:'pout',puff:1,blush:.25,gx:1},  // ふくれっ面
  shy:{open:.8,low:.95,tilt:-.1,gx:1,gy:7,brow:[-10,7],mouth:'wavy',blush:.6},  // 照れ
  cry:{open:.9,low:1,tilt:-.24,brow:[-20,13],mouth:'wavy',tear:1,blush:.2},      // 泣くのをこらえる
  glare:{open:.8,low:.82,tilt:.26,brow:[21,-3],bk:1.2,iris:.96,lights:1,mouth:'firm'},     // 敵を見すえる
  blow:{open:.62,low:.9,brow:[-5,2],mouth:'blow',puff:.7,gy:6}       // 笛を吹く
};
/** 人ごとの上書き */
const OWN={
  soyo:{smile:{shut:null,open:.98,low:.94,mouth:'laugh'},angry:{mouth:'pout',puff:.8,open:.9,tilt:.24},sad:{tear:1,mouth:'wavy',open:.95}},
  tose:{smile:{shut:null,open:.94,low:.84,mouth:'smile'},sad:{mouth:'down'}},
  hamane:{sad:{open:.86},angry:{shut:'line',mouth:'firm'},smug:{shut:'arc'},shy:{shut:'line',mouth:'pout',gx:0},pout:{shut:'line'},cry:{open:.9},glare:{open:.74}},
  kuga:{smile:{blush:.4},shy:{blush:.95,shut:'arc',mouth:'wavy'},shock:{open:1.45,flat:.2,low:1.15,iris:.78}},
  tomori:{smile:{shut:null,open:.95,low:.8,mouth:'soft',blush:.35},shock:{open:1.62,flat:0,low:1.2,iris:.86,mouth:'o'},shy:{blush:.75}},
  ganji:{smile:{shut:null,open:.95,low:.72,tilt:-.3,brow:[-12,14],mouth:'soft',blush:0,flat:.5},shock:{open:1.6,flat:.3,low:1.25,iris:.72,brow:[-16,-10]},sad:{open:.92,tilt:-.36,flat:.6,brow:[-13,12],tear:0},angry:{open:.92,brow:[7,-7],tilt:.2},glare:{brow:[7,-5],open:.86,tilt:.12},laugh:{blush:0}}
};
export function makeFace(){const o=this.o,N=this.N=o.faceRes||(o.villager?256:512);this.cv=document.createElement('canvas');this.cv.width=this.cv.height=N;this.tex=new THREE.CanvasTexture(this.cv);this.tex.colorSpace=THREE.SRGBColorSpace;this.tex.anisotropy=4;
  const NU=28,NV=18,i0=8,i1=20,j0=5,j1=17,P=[],U=[],Q=[],k=o.headS,w=i1-i0+1;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const p=this.H((i/NU-.5)*PI*2,j/NV*PI);P.push(p[0]*k,p[1]*k,p[2]*k);U.push(.5+p[0]/.284,.5+(p[1]+.012)/.284);}
  for(let j=0;j<j1-j0;j++)for(let i=0;i<i1-i0;i++){const a=j*w+i,b=a+w;Q.push(a,b,a+1,a+1,b,b+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(Q);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<P.length/3;i++)g.attributes.position.setXYZ(i,P[i*3]+n.getX(i)*.0011,P[i*3+1]+n.getY(i)*.0011,P[i*3+2]+n.getZ(i)*.0011);
  // 影の中でも目が沈まないよう、明るさの4割は自分で持つ
  this.face=new THREE.Mesh(g,new THREE.MeshToonMaterial({map:this.tex,color:0xc8c8c8,emissive:0xaaaaaa,emissiveMap:this.tex,transparent:true,gradientMap,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));this.face.position.y=this.headC;this.face.renderOrder=1;this.b.head.add(this.face);
  // 視線: 首が向く側へ瞳が先に動く。ときどき、ちらりとよそを見る
  this.gz=0;this.fd=['calm',false,0];this.face.onBeforeRender=()=>{const y=this.b.head.rotation.y+this.b.neck.rotation.y,q=this.t*.37+k*5,f=q%1,s=Math.sin(Math.floor(q)*12.99)*43758.5%1;const z=Math.abs(y)>.16?Math.sign(y)*(Math.abs(y)>.42?2:1):f<.16&&Math.abs(s)>.55?Math.sign(s):0;if(z!==this.gz){this.gz=z;this.draw(...this.fd);}};}
/** 表情を変える。名は MOODS */
export function express(m){if(!MOODS[m])m='calm';if(this.mood===m&&!this.redraw)return;this.mood=m;this.redraw=false;this.draw(m,false,0);}
const css=(c,a)=>{const q=new THREE.Color(c);return a===undefined?'#'+q.getHexString():`rgba(${[q.r,q.g,q.b].map(x=>Math.round(new THREE.Color(x,x,x).convertLinearToSRGB().r*255))},${a})`;},mx=(a,b,k)=>css(mixHex(a,b,k));
const bez=(p,t)=>{const u=1-t;return[0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i]);};
export function draw(m,blink,mouth){this.fd=[m,blink,mouth];
  const c=this.cv.getContext('2d'),o=this.o,F=face(o),M={open:1,low:1,brow:[0,0],...(MOODS[m]||MOODS.calm),...OWN[o.id]?.[m]},kk=this.N/512;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.N,this.N);c.setTransform(kk,0,0,kk,0,0);c.lineCap=c.lineJoin='round';
  const old=o.age==='old',child=o.age==='child',ink='#1b1626',skD=mx(o.skin,0x7a2418,.5),ey=eyeY(o),id=o.id;
  const el=(x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill();},line=(w,col,f)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();f();c.stroke();};
  // ---- 頬(ふち付きの丸。遠目でも色が残るよう、にじませるのは外側だけ)
  const[bx,byy,brr,b0]=F.cheek,ba=Math.min(.85,b0+(M.blush||0)),br=brr*(1+(M.puff||0)*.22);
  if(ba>0)for(const s of[-1,1]){const x=256+s*bx,y=ey+byy,g=c.createRadialGradient(x,y,br*.35,x,y,br);const col=id==='hamane'?'255,122,122':'255,104,84';g.addColorStop(0,`rgba(${col},${ba})`);g.addColorStop(.72,`rgba(${col},${ba*.8})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.save();c.translate(x,y);c.scale(1,.78);c.translate(-x,-y);el(x,y,br,br);c.restore();
    if(m==='shy')for(const q of[-1,0,1])line(4,'rgba(190,50,44,.6)',()=>{c.moveTo(x+q*13+4,y-8);c.lineTo(x+q*13-4,y+8);});
    if(m==='shy'&&id==='tose'){c.fillStyle='rgba(232,80,60,.5)';el(256+s*214,ey+26,26,46);}}
  if(M.puff)for(const s of[-1,1])line(4.5,skD,()=>{c.arc(256+s*(bx-6),ey+byy-2,br*1.05,s>0?PI*.42:PI*.12,s>0?PI*.88:PI*.58);});
  // ---- 目
  const W=F.w,H=F.h,flat=M.flat??F.flat??0,shut=blink?'line':M.shut!==undefined?M.shut:(F.arcs&&(m==='calm'||m==='smug'))?'arc':null;
  for(const s of[-1,1]){c.save();c.translate(256+s*F.x,ey);c.scale(s,1);
    const top=H*M.open,bot=H*(M.low??1),ti=(M.tilt||0)*H,inY=(F.inY||0)*H+ti*.75,outY=(F.outY||0)*H-ti*.2,bxs=F.box;
    // 上まぶた。flat が大きいほど、ひと筆のまっすぐな線
    const up=[[-W,inY],[-W*bxs,inY*flat+(-top*1.32+ti)*(1-flat*.55)],[W*bxs*(1-flat*.4),outY*flat*.6-top*1.34*(1-flat*.32)-ti*.2],[W,outY]];
    if(shut){const lw=F.lash*(F.arcs?1.05:.95);
      if(shut==='arc'){line(lw,ink,()=>{c.moveTo(-W*.98,H*.18+8);c.bezierCurveTo(-W*.6,-H*.42-8,W*.5,-H*.46-8,W,H*.12+6);});if(!F.arcs||o.female&&!old)line(lw*.55,ink,()=>{c.moveTo(W*.93,H*.1+4);c.lineTo(W+F.wing*.8,H*.1+1);});if(F.arcs)line(5,css(skD,.55),()=>{c.moveTo(W+8,-2);c.lineTo(W+24,-9);c.moveTo(W+9,10);c.lineTo(W+25,12);});}
      else if(shut==='tight')line(lw,ink,()=>{c.moveTo(-W*.75,8);c.lineTo(W*.92,-H*.24-4);c.moveTo(-W*.75,8);c.lineTo(W*.85,H*.3+10);});
      else{const y=H*.2;line(lw,ink,()=>{c.moveTo(-W,y-6);c.bezierCurveTo(-W*.5,y+H*.2+7,W*.5,y+H*.2+7,W,y-6);});if(o.female||child||F.wing>10)line(lw*.55,ink,()=>{c.moveTo(W*.92,y-3);c.lineTo(W+F.wing*.7,y+3);});}}
    else{const lid=()=>{c.beginPath();c.moveTo(...up[0]);c.bezierCurveTo(...up[1],...up[2],...up[3]);c.bezierCurveTo(W*1.0,bot*1.3,-W*bxs*.9,bot*1.36,...up[0]);c.closePath();};
      c.save();lid();c.fillStyle='#fffdf6';c.fill();c.clip();
      const ir=M.iris||1,rx=F.rx*ir,ry=F.ry*ir,gx=(M.gx?s*M.gx*W*.14:0)+s*this.gz*W*.085,ix=-W*.045+gx,iy=(M.gy||0)+(flat>.4?H*.04:H*.02),col=F.eye,dk=mx(col,0x140c24,.86);
      // 瞳: 濃い縁 → 上が暗く下が明るい → 瞳孔 → 三日月の照り返し → 光
      c.fillStyle=dk;el(ix,iy,rx+4.5,ry+4.5);const g=c.createLinearGradient(0,iy-ry,0,iy+ry);g.addColorStop(0,mx(col,0x120a26,.8));g.addColorStop(.36,mx(col,F.dk||0x2a1236,.42));g.addColorStop(.62,css(col));g.addColorStop(1,mx(col,0xffffff,.32));c.fillStyle=g;el(ix,iy,rx,ry);
      c.fillStyle=mx(col,0x100818,.9);el(ix,iy-ry*.04,rx*.4,ry*.42);const L1=M.lights||F.lights;
      if(F.lights>1){c.save();c.beginPath();c.ellipse(ix,iy,rx-2,ry-2,0,0,7);c.clip();c.fillStyle=mx(col,0xfffbe0,.68);c.beginPath();c.ellipse(ix,iy+ry*.5,rx*.86,ry*.44,0,0,PI);c.ellipse(ix,iy+ry*.5,rx*.86,ry*.13,0,PI,0,true);c.fill();c.restore();}
      c.fillStyle='rgba(38,26,70,.30)';c.beginPath();c.moveTo(-W-6,inY-H*2);c.lineTo(-W-6,inY+H*.24);c.bezierCurveTo(up[1][0],up[1][1]+H*.36,up[2][0],up[2][1]+H*.36,W+6,outY+H*.24);c.lineTo(W+6,-H*2);c.closePath();c.fill();
      c.fillStyle='#fff';const hy=Math.max(iy-ry*.46,up[1][1]*.75+ry*.36);el(ix-s*rx*.34,hy,rx*.32,ry*(flat>.4?.2:.25),-s*.25);if(L1>1)el(ix+s*rx*.42,iy+ry*.4,rx*.17,ry*.13);
      if(M.tear){c.fillStyle='rgba(214,240,255,.85)';c.beginPath();c.ellipse(0,bot*.98,W*.8,H*.2*M.tear,0,0,7);c.fill();c.fillStyle='#fff';el(ix-s*rx*.1,iy+ry*.55,rx*.2,ry*.1);}
      c.restore();
      // 下まぶたは外側だけ
      line(4.5,css(mx(o.skin,0x3a1020,.72)),()=>{c.moveTo(-W*.2,bot*.985);c.bezierCurveTo(W*.35,bot*1.04,W*.8,bot*.72,W*.96,bot*.28);});
      // 上まつげ: 目尻へ太く、先を跳ねる
      const A=[],B=[];for(let i=0;i<=16;i++){const t=i/16,p=bez(up,t),q=bez(up,Math.min(1,t+.02)),r=bez(up,Math.max(0,t-.02)),dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1,th=F.lash*(.42+.75*Math.pow(t,.8));A.push([p[0]-dy/l*-th*.72,p[1]+dx/l*-th*.72]);B.push([p[0]+dy/l*-th*.28,p[1]+dx/l*th*.28]);}
      c.fillStyle=ink;c.beginPath();A.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.lineTo(W+F.wing,outY-F.wing*(id==='tomori'?-.25:.62)-F.lash*.4);c.lineTo(W+1,outY+F.lash*.62);B.reverse().forEach(p=>c.lineTo(...p));c.closePath();c.fill();c.lineWidth=2.5;c.strokeStyle=ink;c.stroke();
      if(o.female&&!old||child)line(5.5,ink,()=>{const p=bez(up,.86);c.moveTo(p[0]+2,p[1]-2);c.lineTo(p[0]+F.wing*.62+4,p[1]-F.wing*.55-7);});
      if(F.under)for(const q of[.3,.62])line(3.5,ink,()=>{c.moveTo(W*q,bot*(1.02-q*.12));c.lineTo(W*q+5,bot*(1.02-q*.12)+8);});
      // ふたえ
      if(flat<.9)line(3.2,css(skD,.6),()=>{const d=-F.lash*.8-6;c.moveTo(-W*.5,bez(up,.24)[1]+d);c.quadraticCurveTo(W*.1,bez(up,.5)[1]+d-5,W*.86,bez(up,.88)[1]+d);});
      if(M.tear===1){c.fillStyle='rgba(206,236,255,.95)';c.beginPath();c.moveTo(W*.7,bot*.8);c.quadraticCurveTo(W*.7+15,bot*.8+26,W*.7,bot*.8+29);c.quadraticCurveTo(W*.7-15,bot*.8+26,W*.7,bot*.8);c.fill();line(2.5,'rgba(70,120,160,.7)',()=>{c.moveTo(W*.7+9,bot*.8+20);c.quadraticCurveTo(W*.7,bot*.8+34,W*.7-9,bot*.8+20);});}}
    // ---- 眉
    const[bd,bt,bl,arc]=F.brow,bs=(M.brow[0]<-8?0:F.bs||0),bi=M.brow[0]+bs,bo=M.brow[1]-bs*.7,y0=-Math.max(shut?H*.72:H*Math.max(.9,Math.min(1.1,M.open))*(1-flat*.22),20)-bd-F.lash*.5,t=bt*(M.bk||1)*.5,x0=-W*.86*Math.min(1,bl+.1),x1=W*1.12*bl,mid=(bi+bo)/2-arc;
    c.fillStyle=old?mx(o.hair,0x8a6a78,.34):mx(o.hair,0x1a1020,.22);c.beginPath();c.moveTo(x0,y0+bi-t);c.quadraticCurveTo((x0+x1)*.55,y0+mid-t*1.5,x1,y0+bo);c.quadraticCurveTo((x0+x1)*.45,y0+mid+t*1.3,x0+2,y0+bi+t);c.closePath();c.fill();c.lineWidth=3;c.strokeStyle=c.fillStyle;c.stroke();
    if(id==='kuga'&&s<0)line(6,css(o.skin),()=>{c.moveTo(W*.42,y0+mid-t-6);c.lineTo(W*.56,y0+bo+t+8);});
    if((m==='angry'||m==='pain')&&!child)line(4,css(skD,.7),()=>{c.moveTo(-W-13,y0+bi-2);c.lineTo(-W-11,y0+bi+16);});
    if(old&&!F.arcs||o.wrinkle)line(3.5,css(skD,.55),()=>{c.moveTo(-W*.5,H+15);c.quadraticCurveTo(W*.3,H+23,W,H+10);c.moveTo(W+14,3);c.lineTo(W+29,-4);c.moveTo(W+14,12);c.lineTo(W+29,16);});
    if(o.bags){c.fillStyle=id==='tomori'?'rgba(120,80,130,.24)':'rgba(70,40,70,.36)';c.beginPath();c.moveTo(-W*.72,bot*.72+4);c.quadraticCurveTo(W*.1,bot+27,W*.86,bot*.55+4);c.quadraticCurveTo(W*.1,bot+7,-W*.72,bot*.72+4);c.fill();}
    c.restore();}
  // ---- しわ・そばかす・煤・傷・塩の跡
  if(old||o.wrinkle){for(const s of[-1,1])line(4,css(skD,.5),()=>{const y=F.arcs?404:350;c.moveTo(256+s*38,y);c.quadraticCurveTo(256+s*(F.arcs?52:62),y+20,256+s*(F.arcs?47:58),F.mouth+10);});if(old)line(3.5,css(skD,.4),()=>{c.moveTo(214,ey-118);c.quadraticCurveTo(256,ey-126,298,ey-118);});}
  if(o.freckle){c.fillStyle='rgba(150,62,34,.75)';for(const s of[-1,1])for(const[x,y]of[[-15,-5],[0,6],[15,-6]])el(256+s*(bx-6)+x,ey+byy+y,4,4);}
  if(o.stubble){c.fillStyle='rgba(60,60,80,.16)';el(256,446,96,68);}
  if(o.soot){c.fillStyle='rgba(38,30,36,.5)';el(256+126,ey+72,33,10,-.4);el(256+112,ey+90,17,5.5,-.4);}
  if(o.scar){line(9,'rgba(120,40,38,.35)',()=>{c.moveTo(152,ey+34);c.lineTo(138,ey+112);});line(4.5,'#8e3530',()=>{c.moveTo(152,ey+34);c.lineTo(138,ey+112);});}
  if(id==='tose'){c.fillStyle='rgba(255,253,244,.92)';el(256-158,ey+62,13,4.4,.5);el(256-146,ey+76,8,3.4,.5);el(256-170,ey+78,4,3);}
  // ---- 鼻と口
  if(F.nose)line(child?5:4.5,skD,()=>{c.moveTo(250-(child?0:3),F.nose);c.quadraticCurveTo(258,F.nose+(child?6:7),264,F.nose-1);});
  const my=o.mouthY??F.mouth,mw=F.mw,X=x=>256+x*mw,dark='#6d1f28',ln='#4a1a22',LW=child?7:7;
  /** 開いた口。f:上の線の下がり(0で平ら) */
  const open=(w,h,f=6,teeth=true,tongue=true)=>{const q=new Path2D(),y=my-h*.3;q.moveTo(X(-w),y);q.quadraticCurveTo(256,y+f*2,X(w),y);q.bezierCurveTo(X(w*.94),y+h*1.15,X(-w*.94),y+h*1.15,X(-w),y);q.closePath();c.fillStyle=dark;c.fill(q);c.save();c.clip(q);if(tongue){c.fillStyle='#f0796f';el(256,y+h*1.0,w*mw*.62,h*.42);}
    if(teeth){c.fillStyle='#fffdf4';c.beginPath();c.moveTo(X(-w),y-4);c.lineTo(X(w),y-4);c.lineTo(X(w),y+h*.12);c.quadraticCurveTo(256,y+f+h*.3,X(-w),y+h*.12);c.fill();if(id==='soyo'){c.fillStyle=dark;c.fillRect(260,y-4,17,h*.6);}}
    c.restore();c.lineWidth=5.5;c.strokeStyle=ln;c.stroke(q);};
  let mm=M.mouth||F.calm;
  if(mouth>.1&&mm!=='blow'){const w={smile:32,laugh:36,down:21,o:18,wavy:20,firm:27,grit:27}[mm]||24;open(w*(child?1:.95),14+mouth*24,mm==='down'||mm==='firm'?-3:4,mouth>.6&&mm!=='o');}
  else if(mm==='o'){c.fillStyle=dark;el(256,my+4,16*mw,21);line(5.5,ln,()=>c.ellipse(256,my+4,16*mw,21,0,0,7));c.fillStyle='#f0796f';el(256,my+15,9*mw,7);}
  else if(mm==='laugh')open(child?46:42,child?50:44,5);
  else if(mm==='smile')open(36,31,6);
  else if(mm==='grin')line(LW,ln,()=>{c.moveTo(X(-27),my-7);c.quadraticCurveTo(256,my+17,X(27),my-7);c.moveTo(X(-32),my-6);c.lineTo(X(-24),my-11);c.moveTo(X(32),my-6);c.lineTo(X(24),my-11);});
  else if(mm==='smirk')line(LW,ln,()=>{c.moveTo(X(-19),my+3);c.quadraticCurveTo(X(8),my+9,X(27),my-9);c.moveTo(X(23),my-14);c.lineTo(X(32),my-7);});
  else if(mm==='cat')line(LW,ln,()=>{c.moveTo(X(-31),my-8);c.quadraticCurveTo(X(-17),my+13,256,my);c.quadraticCurveTo(X(17),my+13,X(31),my-8);});
  else if(mm==='wide')line(LW+1,ln,()=>{c.moveTo(X(-27),my-2);c.quadraticCurveTo(256,my+9,X(27),my-5);c.moveTo(X(24),my-10);c.lineTo(X(30),my-2);});
  else if(mm==='soft')line(LW,ln,()=>{c.moveTo(X(-21),my-4);c.quadraticCurveTo(256,my+12,X(21),my-4);});
  else if(mm==='line')line(6,ln,()=>{c.moveTo(X(-19),my);c.quadraticCurveTo(256,my+4,X(19),my-1);});
  else if(mm==='stern')line(8,ln,()=>{c.moveTo(X(-28),my+6);c.quadraticCurveTo(256,my-5,X(28),my+6);});
  else if(mm==='firm')line(LW+1,ln,()=>{c.moveTo(X(-25),my+9);c.quadraticCurveTo(X(-12),my-4,256,my-3);c.quadraticCurveTo(X(12),my-4,X(25),my+9);});
  else if(mm==='down')line(LW,ln,()=>{c.moveTo(X(-23),my+9);c.quadraticCurveTo(256,my-13,X(23),my+9);});
  else if(mm==='pout')line(LW+1,ln,()=>{c.moveTo(X(-15),my+7);c.quadraticCurveTo(256,my-12,X(15),my+7);});
  else if(mm==='wavy')line(LW,ln,()=>{c.moveTo(X(-26),my+2);c.quadraticCurveTo(X(-17),my-10,X(-9),my);c.quadraticCurveTo(256,my+9,X(9),my);c.quadraticCurveTo(X(17),my-10,X(26),my+2);});
  else if(mm==='blow'){c.fillStyle=dark;el(256,my,8,7);line(5.5,ln,()=>c.ellipse(256,my,9,8,0,0,7));}
  else if(mm==='grit'){const q=new Path2D();q.roundRect(X(-29),my-11,58*mw,25,10);c.fillStyle='#fffdf4';c.fill(q);c.lineWidth=5.5;c.strokeStyle=ln;c.stroke(q);line(3,ln,()=>{c.moveTo(X(-28),my+1);c.lineTo(X(28),my+1);for(const x of[-12,3,17]){c.moveTo(X(x),my-10);c.lineTo(X(x),my+13);}});}
  this.tex.needsUpdate=true;}
