// 人物の体。1人=なめらかに曲がる骨つきメッシュ+輪郭+顔(描画3回、影で+1)。身長約1.55
import * as THREE from 'three';
import {Batch,PAL,gradientMap,toonMat} from '../core/toon.js';
const L=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);},PI=Math.PI;
// ---- 輪郭線:遠いほど太くして、画面上の太さをそろえる
const OLM=new THREE.MeshBasicMaterial({color:0x1b2740,side:THREE.BackSide});
OLM.onBeforeCompile=s=>{s.vertexShader='attribute vec3 oN;\n'+s.vertexShader.replace('#include <begin_vertex>','float od=distance(cameraPosition,modelMatrix[3].xyz);vec3 transformed=position+oN*clamp(od*.0021,.0035,.026);');};
OLM.customProgramCacheKey=()=>'fig-ol';
const hash=(x,y,z)=>(Math.round(x*2e4)+5e4)+(Math.round(y*2e4)+5e4)*1e5+(Math.round(z*2e4)+5e4)*1e10;
/** 頂点の入れ物。a=輪郭あり b=輪郭なし */
class Skin{
  constructor(J,ix){this.J=J;this.ix=ix;this.a={p:[],n:[],o:[],c:[],i:[],w:[]};this.b={p:[],n:[],o:[],c:[],i:[],w:[]};this._c=new THREE.Color();}
  put(B,x,y,z,nx,ny,nz,c,k,w){B.p.push(x,y,z);B.n.push(nx,ny,nz);B.c.push(c.r*k,c.g*k,c.b*k);if(typeof w==='string'){B.i.push(this.ix[w],0,0,0);B.w.push(1,0,0,0);return;}
    const q=w.filter(e=>e[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,4);let s=0;for(const e of q)s+=e[1];for(let i=0;i<4;i++){B.i.push(q[i]?this.ix[q[i][0]]:0);B.w.push(q[i]?q[i][1]/s:0);}}
  /** 面。f(u,v)->[x,y,z] u:左回り v:上から下で外向き。col:色か(u,v)->色 w:骨名か(x,y,z)->[[骨,重み]] o:{at,sh(u,v),noOl,flip} */
  grid(nu,nv,f,col,w,o={}){const P=[],N=new Map(),at=o.at||{x:0,y:0,z:0},B=o.noOl?this.b:this.a,A=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);P.push([q[0]+at.x,q[1]+at.y,q[2]+at.z,q[3]]);}
    const add=(t,x,y,z)=>{const p=P[t],k=hash(p[0],p[1],p[2]);let n=N.get(k);if(!n)N.set(k,n=[0,0,0]);n[0]+=x;n[1]+=y;n[2]+=z;};
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1,c=a+1,d=b+1,u=(i+.5)/nu,v=(j+.5)/nv;for(const t of o.flip?[[a,c,b],[c,d,b]]:[[a,b,c],[c,b,d]]){const p=P[t[0]],q=P[t[1]],r=P[t[2]];const ax=q[0]-p[0],ay=q[1]-p[1],az=q[2]-p[2],bx=r[0]-p[0],by=r[1]-p[1],bz=r[2]-p[2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;if(x*x+y*y+z*z<1e-18)continue;for(const s of t)add(s,x,y,z);A.push(t,u,v);}}
    for(let k=0;k<A.length;k+=3){const c=typeof col==='function'?col(A[k+1],A[k+2]):col;if(c===null)continue;this._c.set(c);for(const s of A[k]){const p=P[s],n=N.get(hash(p[0],p[1],p[2])),l=Math.hypot(n[0],n[1],n[2])||1,x=n[0]/l,y=n[1]/l,z=n[2]/l,i=s%(nu+1),j=(s-i)/(nu+1);
      this.put(B,p[0],p[1],p[2],x,y,z,this._c,o.sh?o.sh(i/nu,j/nv):1,p[3]||(typeof w==='function'?w(p[0],p[1],p[2]):w));B.o.push(x,y,z);}}
    return this;}
  /** 帯・髪の束。C:[{p:Vector3,o:外向き,w:半幅,h:厚み,k:重み}] */
  tube(C,col,w,o={}){const T=new THREE.Vector3(),s=new THREE.Vector3(),n=o.seg||6,Q=C.map((q,i)=>{T.subVectors(C[Math.min(C.length-1,i+1)].p,C[Math.max(0,i-1)].p).normalize();s.crossVectors(T,q.o).normalize();const u=new THREE.Vector3().crossVectors(s,T);return{...q,s:s.clone(),u};});
    const m=Q.length+1;return this.grid(n,m,(u,v)=>{const j=Math.round(v*m),q=Q[cl(j-1,0,Q.length-1)],e=j===0||j===m?0:1,a=u*PI*2+PI/n,x=Math.cos(a)*q.w*e,y=Math.sin(a)*q.h*e;return[q.p.x+q.s.x*x+q.u.x*y,q.p.y+q.s.y*x+q.u.y*y,q.p.z+q.s.z*x+q.u.z*y,q.k];},col,w,o);}
  /** Batch の形をそのまま骨につける */
  prim(bone,b,o={}){const j=o.at||this.J[bone],s=o.s||1,B=o.noOl?this.b:this.a,N=new Map(),n=b.pos.length/3,K=[];for(let i=0;i<n;i++){const k=hash(b.pos[i*3],b.pos[i*3+1],b.pos[i*3+2]);K.push(k);let q=N.get(k);if(!q)N.set(k,q=[0,0,0]);for(let d=0;d<3;d++)q[d]+=b.nor[i*3+d];}
    for(let i=0;i<n;i++){const q=N.get(K[i]),l=Math.hypot(...q)||1;this.put(B,b.pos[i*3]*s+j.x,b.pos[i*3+1]*s+j.y,b.pos[i*3+2]*s+j.z,b.nor[i*3],b.nor[i*3+1],b.nor[i*3+2],{r:b.col[i*3],g:b.col[i*3+1],b:b.col[i*3+2]},1,bone);B.o.push(q[0]/l,q[1]/l,q[2]/l);}return this;}
  build(){const g=new THREE.BufferGeometry(),A=this.a,B=this.b,F=(k,n,T)=>g.setAttribute(n,new T(A[k].concat(B[k]),k==='i'||k==='w'?4:3));
    F('p','position',THREE.Float32BufferAttribute);F('n','normal',THREE.Float32BufferAttribute);F('o','oN',THREE.Float32BufferAttribute);F('c','color',THREE.Float32BufferAttribute);F('i','skinIndex',THREE.Uint16BufferAttribute);F('w','skinWeight',THREE.Float32BufferAttribute);
    const g2=new THREE.BufferGeometry();for(const k in g.attributes)g2.setAttribute(k,g.attributes[k]);g2.setDrawRange(0,A.p.length/3);return[g,g2];}
}
/** 表の値をなめらかに読む。rows:[[t,a,b..]..] t は増える順 */
const row=(R,t)=>{if(t<=R[0][0])return R[0];for(let i=1;i<R.length;i++)if(t<=R[i][0]){const a=R[i-1],b=R[i],k=(t-a[0])/(b[0]-a[0]);return a.map((x,j)=>x+(b[j]-x)*k);}return R[R.length-1];};
const mixHex=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k).getHex();
/** 人物の設定。どれも省ける。
 * 体: scale 身長 / wide 太さ / sh 肩幅の倍率 / leg 脚の長さ / headS 頭 / belly 腹 / bust / arm 腕の太さ / neck 首の長さ / stoop 背の曲がり0..1 / age:'old'|'child' / female
 * 顔: skin eye(目の色) face:{jaw:細さ0..5, w, len} brow(眉の太さ) lid(まぶたの重さ0..1) nose stubble cheek beard:'full|chin|mustache'(true=full) freckle
 * 髪: hair hairStyle:'bob|short|bun|long|bald|child|topknot|braid|tail' band(鉢巻き色) hat:'kasa|cloth|wrap' hatColor
 * 服: top bottom sash trim(襟) inner coat(丈 0なし .35半纏 1くるぶし) sleeves:'short|long|wide|none' legs:'momohiki|bare|monpe' feet:'waraji|bare' gaiter
 *     apron:{color,soot,bib,len} vest:色 mantle:{color,trim,w,len} scarf:色 obi(幅広帯) hem(裾の色) mark(背の目盛り印) beads keys pouch */
export class Figure{
  constructor(o={}){this.o=o={skin:PAL.hada,hair:0x2c3148,top:PAL.ai,bottom:PAL.kinari,sash:PAL.wara,trim:PAL.kinari,inner:PAL.shio,hairStyle:'short',scale:1,wide:1,sh:1,leg:1,headS:1,arm:1,belly:0,bust:o.female&&o.age!=='child'?1:0,neck:1,stoop:0,sleeves:'short',legs:'momohiki',feet:'waraji',gaiter:PAL.aiDark,coat:.35,face:{},brow:1,lid:0,...o};
    const W=o.wide,l=o.leg,sh=.158*W*o.sh,HY=.05+.735*l,nk=.07*o.neck;this.HY=HY;this.l1=.36*l;this.l2=.355*l;
    const bones=[['root',null,0,0,0],['hip','root',0,HY,0],['spine','hip',0,.1,0],['chest','spine',0,.2,0],['neck','chest',0,.2,0],['head','neck',0,nk,.008],
      ['armL','chest',sh,.13,0],['foreL','armL',0,-.24,0],['handL','foreL',0,-.23,0],['armR','chest',-sh,.13,0],['foreR','armR',0,-.24,0],['handR','foreR',0,-.23,0],
      ['legL','hip',.078*W,-.02,0],['shinL','legL',0,-this.l1,0],['footL','shinL',0,-this.l2,0],['legR','hip',-.078*W,-.02,0],['shinR','legR',0,-this.l1,0],['footR','shinR',0,-this.l2,0],['tail','hip',.05*W,.13,.1*W],['ties','head',0,.2*o.headS,-.15*o.headS],['hairB','head',0,.04*o.headS,-.13*o.headS]];
    const B={},J={},ix={},list=[];bones.forEach(([n,p,x,y,z],i)=>{const b=new THREE.Bone();b.name=n;b.position.set(x,y,z);B[n]=b;ix[n]=i;list.push(b);if(p)B[p].add(b);J[n]=(p?J[p].clone():new THREE.Vector3()).add(b.position);});
    this.b=B;this.J=J;const S=new Skin(J,ix);this.body(S);this.headParts(S);
    const[g,g2]=S.build(),mat=toonMat(),mesh=new THREE.SkinnedMesh(g,mat),ol=new THREE.SkinnedMesh(g2,OLM),grp=this.group=new THREE.Group();grp.add(B.root);grp.updateMatrixWorld(true);const sk=new THREE.Skeleton(list);mesh.bind(sk);ol.bind(sk);mesh.castShadow=true;mesh.frustumCulled=ol.frustumCulled=false;grp.add(mesh,ol);this.mesh=mesh;this.outline=ol;grp.scale.setScalar(o.scale);
    this.makeFace();this.mood='';this.blinkT=1+Math.random()*3;this.express('calm');this.phase=0;this.t=Math.random()*9;this.pose={};this.talkT=0;}
  // ======== 体と服 ========
  body(S){const o=this.o,J=this.J,W=o.wide,D=(1+W)/2,HY=this.HY,SH=J.armL.x,V=(x,y,z)=>new THREE.Vector3(x,y,z),coat=o.coat||0,skirtLen=coat?L(.1,this.l1+this.l2+.0,cl(coat)):.0,hem=HY-skirtLen-.02*(coat>0),bl=o.belly,bu=o.bust;
    // 胴の断面 [上からの距離, 横, 奥, 前へのずれ]
    const top=J.neck.y+.045,R=[[top,.05*W,.05,.0],[top-.03,.066*W,.058,-.004],[top-.055,SH*.72,.07*D,-.006],[top-.085,SH*.98,.082*D,-.004],[top-.13,SH*1.02,.098*D,.002+bu*.006],[top-.21,SH*.93,.1*D+bu*.012,.004+bu*.012],[HY+.24,.128*W+bl*.02,.092*D+bl*.03,.004+bl*.03],[HY+.14,.124*W+bl*.045-bu*.006,.09*D+bl*.05,.004+bl*.05],[HY+.06,.142*W+bl*.03,.104*D+bl*.03,bl*.03],[HY-.03,.158*W+bl*.01,.118*D+bl*.015,bl*.01]];
    if(coat){const f=.02+.05*cl(coat)*(o.flare??1);R.push([HY-.14,.17*W+f*.4,.13*D+f*.45,.0],[Math.min(hem,HY-.15),.17*W+f,.128*D+f*1.1,.0]);}else R.push([HY-.09,.13*W,.1*D,0],[HY-.115,.02,.02,0]);
    const RR=R.map(r=>[-r[0],...r.slice(1)]).sort((a,b)=>a[0]-b[0]),y0=-RR[0][0],y1=-RR[RR.length-1][0];
    // 断面の表と同じ格子で面を作り、上にのせる物も同じ格子から位置を取る(めり込みとちらつきを防ぐ)
    const SEG=24,ys=[];RR.forEach((r,i)=>{if(i){const a=-RR[i-1][0],b=-r[0],n=Math.max(1,Math.ceil((a-b)/.042));for(let j=1;j<=n;j++)ys.push(L(a,b,j/n));}else ys.push(-r[0]);});
    const bp=(a,y,lift=0)=>{const r=row(RR,-y),q=a/(PI*2)*SEG,i=Math.floor(q),t=q-i,A=i/SEG*PI*2,B=(i+1)/SEG*PI*2;return[(r[1]+lift)*L(Math.sin(A),Math.sin(B),t),y,(r[2]+lift)*L(Math.cos(A),Math.cos(B),t)+r[3]];};this.bp=bp;
    const wB=(x,y,z)=>{const c=sm(J.chest.y-.09,J.chest.y+.05,y),s=sm(HY+.03,HY+.13,y),q=[['chest',c],['spine',(1-c)*s]];let h=(1-c)*(1-s);const d=HY-.01-y;if(d>0){const g=sm(0,.16,d),r=sm(-.075*W,.075*W,x),k=sm(J.shinL.y+.12,J.shinL.y-.16,y)*.5;q.push(['legL',h*g*r*(1-k)],['legR',h*g*(1-r)*(1-k)],['shinL',h*g*r*k],['shinR',h*g*(1-r)*k]);h*=1-g;}q.push(['hip',h]);return q;};this.wB=wB;
    const nv=ys.length-1,dark=mixHex(o.top,0x101828,.35),hemC=o.hem??dark,vb=J.chest.y-.02;
    // 襟の線(中心からの角度)。合わせは右前
    const lapel=y=>{const k=cl((top-.03-y)/(top-.03-(HY+.14)));return L(.86,.04,Math.pow(k,.55));};
    S.grid(SEG,nv,(u,v)=>bp((u-.5)*PI*2,ys[Math.round(v*nv)]),(u,v)=>{const a=(u-.5)*PI*2,j=Math.floor(v*nv),y=(ys[j]+ys[j+1])/2;if(y>top-.025)return o.skin;if(coat&&j===nv-1)return hemC;return coat?o.top:y<HY+.09?o.bottom:o.top;},wB,{sh:(u,v)=>1-.16*sm(.45,1,v)});
    // 胸元(肌と肌着)。襟の内側にぴったり合わせた一枚
    const yn=[top-.018,...ys.filter(y=>y<top-.022&&y>HY+.125&&Math.abs(y-top+.082)>.006),top-.082,HY+.12].sort((a,b)=>b-a),nn=yn.length-1;S.grid(8,nn,(u,v)=>{const y=yn[Math.round(v*nn)],q=(lapel(y)+.05)*(u-.5)*2;return bp(q,y,.0035);},(u,v)=>yn[Math.floor(v*nn)]>top-.081?o.skin:o.inner,wB,{noOl:true});
    // 襟
    const strip=(pts,w,h,col,lift=.004,n=pts.length)=>S.tube(pts.map(([a,y,ww,up])=>{const l=lift+(up||0),p=bp(a,y,l),q=bp(a,y,l+.02),e=bp(a,y-.01,l),r=V(q[0]-p[0],0,q[2]-p[2]).normalize();const t=V(e[0]-p[0],e[1]-p[1],e[2]-p[2]).normalize();r.addScaledVector(t,-r.dot(t)).normalize();return{p:V(...p),o:r,w:ww??w,h,k:wB(...p)};}),col,null,{seg:6});this.strip=strip;
    const collar=(s,yE,aE)=>{const P=[[s*PI*.99,top-.008,0,.012],[s*2.3,top-.014,0,.012],[s*1.6,top-.02,0,.012],[s*1.15,top-.03,0,.008]].map(q=>[q[0],q[1],undefined,q[3]]);for(let i=1;i<=8;i++){const y=L(top-.045,yE,i/8);P.push([s*lapel(y),y]);}return P;};
    strip([[-.7,top-.07],[-.35,top-.082],[0,top-.09],[.35,top-.082],[.7,top-.07]],.008,.003,mixHex(o.inner,PAL.ai,.3),.003);
    const lowY=HY+.13;for(const s of[-1,1])strip(collar(s,lowY),.017*D,.007,o.trim,s>0?.005:.009);
    if(coat>=.3)strip([[ -.1,HY+.08],[-.09,HY-.02],[-.1,L(HY,hem,.5)],[-.1,hem+.03]],.014,.005,coat>.6?dark:o.trim,.003);
    // 帯
    const by=HY+.115,bh=o.obi?.05:.026,bL=.011;S.grid(SEG,5,(u,v)=>{const y=by+bh*(1-2*v),e=v<.01||v>.99?-.006:v<.25||v>.75?.75*bL:bL,b=bp((u-.5)*PI*2,y,e);return b;},(u,v)=>o.obi?o.sash:v>.4&&v<.6?mixHex(o.sash,0x6a4a28,.35):o.sash,wB);
    if(!o.obi){const b=new Batch().sph(.024,o.sash,{sz:.7,seg:8,hs:6}).capsule(.0095,.11,o.sash,{x:-.012,y:-.07,rz:-.14,seg:6}).capsule(.0095,.085,o.sash,{x:.016,y:-.06,rz:.2,seg:6});S.prim('tail',b);}
    else S.prim('hip',new Batch().sph(.05,o.sash,{y:.115,z:-.115*D-bl*.02,sx:1.1,sy:1.1,sz:.5,seg:10}).box(.05,.13,.02,o.sash,{x:.02,y:.05,z:-.125*D,rz:.15}));
    // 前掛け
    if(o.apron){const A=o.apron,aL=A.len??.42,yT=A.bib?J.chest.y+.09:by-.01,yB=HY-aL,am=A.w??1.05;S.grid(12,14,(u,v)=>{const y=L(yT,yB,v),w=A.bib&&y>by?L(am*.62,am*.95,sm(yT,by,y)):am;return bp((u-.5)*2*w,y,(A.bib?.021:.012)+(y<by&&y>by-.03?.006:0));},A.color,wB,{sh:(u,v)=>{let k=1-.18*v;if(A.soot)k*=1-A.soot*.62*sm(-.1,.75,Math.sin(u*7.3+v*4)*Math.cos(v*8-u*4)*.6+v*.75-.1);return k;}});
      if(A.bib)for(const s of[-1,1])strip([[s*am*.55,yT-.01],[s*.72,top-.09],[s*.85,top-.05],[s*1.6,top-.035],[s*2.6,top-.05]],.011,.004,mixHex(A.color,0,.25),.02);}
    // 袖なし羽織
    if(o.vest){const y2=HY-(o.vestLen??.02);const va=y=>L(.5,1.0,sm(HY+.12,top-.05,y));S.grid(20,10,(u,v)=>{const y=L(top-.035,y2,v),q=va(y);return bp(q+u*(PI*2-2*q),y,.013+.012*v);},o.vest,wB,{sh:(u,v)=>1-.14*v});for(const s of[-1,1])strip([[s*2.6,top-.03],[s*1.3,top-.028],[s*va(top-.06),top-.06],[s*va(top-.12),top-.12],[s*va(top-.2),top-.2],[s*.5,HY+.12],[s*.5,y2+.01]],.014,.006,mixHex(o.vest,0xffffff,.3),.02);}
    // 腕と袖
    for(const s of['L','R']){const sg=s==='L'?1:-1,A=J['arm'+s],F=J['fore'+s],H=J['hand'+s],ar=o.arm*D,wA=(x,y)=>{const e=sm(F.y+.055,F.y-.055,y);return[['arm'+s,1-e],['fore'+s,e]];},wS=(x,y,z)=>{const w=wA(x,y),c=sm(A.y-.06,A.y+.045,y)*.45;return[['chest',c],...w.map(q=>[q[0],q[1]*(1-c)])];};
      const limb=(rows,nu,col,w,oo)=>{const q=rows.map(r=>[-r[0],...r.slice(1)]),a=q[0][0],b=q[q.length-1][0];S.grid(nu,rows.length-1,(u,v)=>{const r=rows[Math.round(v*(rows.length-1))],t=(u-.5)*PI*2;return[A.x+sg*(r[3]||0)+r[1]*Math.sin(t),r[0],r[2]*Math.cos(t)+(r[4]||0)];},col,w,oo);};
      const bare=o.sleeves==='none'||o.sleeves==='short',cov=o.sleeves;
      if(bare){const N0=cov==='none',t=N0?A.y+.05:F.y+.12;limb([[t,.001,.001,N0?-.012:0],[t-.006,(N0?.022:.036)*ar,(N0?.026:.036)*ar,N0?-.01:0],[A.y+.026,.04*ar,.043*ar,-.004],[A.y-.005,.048*ar,.051*ar],[A.y-.04,.049*ar,.052*ar],[A.y-.12,.043*ar,.047*ar],[F.y+.03,.036*ar,.037*ar],[F.y,.035*ar,.036*ar],[F.y-.05,.037*ar,.04*ar],[F.y-.12,.031*ar,.033*ar],[H.y+.02,.024*ar,.026*ar],[H.y-.02,.022*ar,.022*ar]].filter((r,i)=>i<2||r[0]<t-.012),10,(u,v)=>o.skin,N0?wS:wA);
        if(o.cuff)limb([[H.y+.075,.029*ar,.031*ar],[H.y+.07,.034*ar,.037*ar],[H.y+.02,.031*ar,.033*ar],[H.y+.015,.026*ar,.027*ar]],10,o.cuff,wA);}
      if(cov!=='none'){const e=cov==='short'?F.y+.015:H.y+.02,C=o.top,q=(o.sleeveW??1)*ar;let rows=[[A.y+.058,.001,.001,-.03],[A.y+.05,.03*q,.034*q,-.022],[A.y+.028,.05*q,.052*q,-.01],[A.y-.01,.056*q,.06*q,-.002],[A.y-.07,.054*q,.06*q,.004]];
        if(cov==='short')rows.push([A.y-.13,.058*q,.066*q,.008],[e+.035,.064*q,.074*q,.012],[e+.03,.064*q,.074*q,.012],[e,.067*q,.078*q,.013],[e+.002,.05*q,.06*q,.013],[e+.03,.04*q,.045*q,.01]);
        else if(cov==='wide')rows.push([A.y-.15,.055*q,.068*q,.006,-.008],[F.y,.055*q,.085*q,.008,-.022],[F.y-.08,.054*q,.105*q,.01,-.04],[e+.04,.054*q,.118*q,.012,-.052],[e+.035,.054*q,.118*q,.012,-.052],[e,.054*q,.12*q,.012,-.054],[e+.002,.04*q,.1*q,.012,-.05],[e+.05,.03*q,.03*q,.01,-.01]);
        else rows.push([A.y-.15,.048*q,.053*q,.003],[F.y+.03,.044*q,.047*q],[F.y-.03,.044*q,.048*q],[F.y-.1,.042*q,.045*q],[e+.03,.041*q,.044*q],[e+.025,.041*q,.044*q],[e,.041*q,.044*q],[e+.002,.028*q,.03*q],[e+.03,.024,.024]);
        const n=rows.length-1;limb(rows,12,(u,v)=>{const j=Math.floor(v*n);return j===n-3?(o.cuffC??hemC):j>n-3?mixHex(C,0,.45):C;},wS,{sh:(u,v)=>1-.12*v});}
      // 手:軽く握る
      const q=(.9+.1*W)*(o.age==='child'?.9:1)*(o.handS||1),h=new Batch().sph(.03,o.skin,{y:-.035,sx:.82,sy:1.25,sz:1.05,seg:9,hs:6,shade:.05}).capsule(.0145,.03,o.skin,{x:-sg*.004,y:-.07,z:.012,rx:PI/2,seg:6,cs:2,shade:.05}).capsule(.0105,.026,o.skin,{x:-sg*.016,y:-.04,z:.026,rx:-.5,rz:-sg*.3,seg:6,cs:2,shade:.05});S.prim('hand'+s,h,{s:q});
      // 脚
      const Lg=J['leg'+s],K=J['shin'+s],N=J['foot'+s],lw=(W-1)*.7+1,x0=Lg.x,wL=(x,y)=>{const d=HY-.01-y,g=sm(0,.16,d),k=sm(K.y+.055,K.y-.055,y),n=0;return[['hip',1-g],['leg'+s,g*(1-k)],['shin'+s,g*k]];};
      const baggy=o.legs==='monpe',bareL=o.legs==='bare',C=bareL?o.skin:o.bottom,tY=coat?Math.min(HY-.02,Math.max(hem+.13,K.y-.1)):HY-.005,rr=[[tY,.001,.001,0]];
      const T=baggy?[[HY,.08,.09,0],[HY-.12,.092,.1,0],[K.y+.06,.09,.094,.004],[K.y-.05,.085,.09,.004],[K.y-.17,.076,.082,-.002],[N.y+.1,.058,.062,-.002],[N.y+.075,.036,.04,-.002],[N.y+.02,.034,.038,0]]:[[HY,.076,.09,0],[HY-.1,.078,.088,0],[HY-.2,.068,.077,.002],[K.y+.05,.055,.06,.004],[K.y,.05,.054,.005],[K.y-.06,.049,.055,-.004],[K.y-.13,.05,.058,-.01],[K.y-.21,.041,.046,-.006],[N.y+.06,.034,.037,-.002],[N.y,.032,.036,0]];const f=bareL?.86:1;
      const TT=T.map(r=>[-r[0],...r.slice(1)]),yy=[tY,tY-.006];for(let y=tY-.05;y>N.y+.015;y-=.045)yy.push(y);yy.push(N.y+.005);
      const pt=(u,y,e=0)=>{const r=row(TT,-y),t=(u-.5)*PI*2;return[x0+(r[1]*f*lw+e)*Math.sin(t),y,(r[2]*f*lw+e)*Math.cos(t)+r[3]];};
      S.grid(11,yy.length-1,(u,v)=>{const j=Math.round(v*(yy.length-1));return j?pt(u,yy[j]):[x0,tY+.01,0];},C,wL,{sh:(u,v)=>1-.12*v});
      if(!bareL&&!baggy&&o.gaiter!==null){const a=K.y-.07,b=N.y+.02;S.grid(11,6,(u,v)=>pt(u,L(a,b,v),v<.01||v>.99?.001:.006),(u,v)=>v<.17?o.trim:o.gaiter,wL);}
      // 足:足首は地面から.05
      const ft=(o.age==='child'?.9:1)*(.9+.1*W)*(o.footS||1),g=(x,y,z)=>[x*ft,y,z*ft],fk=o.feet==='bare'?o.skin:PAL.kinari,foot=(e,yA,yB,col,oo)=>S.grid(12,5,(u,v)=>{const t=u*PI*2,cz=Math.cos(t),sx=Math.sin(t),k=Math.sin(L(.18,1,v)*PI/2),w=.036+.008*cz,toe=cz>0?.125:.052,hh=cz>0?1-.45*cz:1;const y=L(yA*hh*(1-.55*(1-Math.cos(L(0,1,v)*1.2))),yB,v);return g(sx*(w+e)*(v<.01?.0:k)+(cz>0?-sg*.006*cz:0),y,(cz*(toe+e)+.012)*(v<.01?.0:k));},col,'foot'+s,{at:N,...oo});
      foot(0,.022,-.04,fk);if(o.feet!=='bare'){S.grid(12,3,(u,v)=>{const t=u*PI*2,cz=Math.cos(t),e=v<.01||v>.99?0:1;return g(Math.sin(t)*(.047+.007*cz)*e,v<.5?-.034:-.05,(cz*(cz>0?.14:.062)+.012)*e);},PAL.wara,'foot'+s,{at:N});
        S.prim('foot'+s,new Batch().box(.012,.014,.075,o.strap??PAL.sabi,{x:.02,y:-.002,z:.062,ry:-.45,rx:.32}).box(.012,.014,.075,o.strap??PAL.sabi,{x:-.02,y:-.002,z:.062,ry:.45,rx:.32}).cyl(.041,.043,.014,o.strap??PAL.sabi,{y:.012,seg:10}),{noOl:true});}
    }
    // 背の印:潮位の目盛り
    if(o.mark)[[.0,.05],[.045,.034],[.09,.05],[.135,.022]].forEach(([d,w])=>{const y=top-.115-d;strip([[PI-w/.13,y],[PI,y],[PI+w/.13,y]].map(([a,y])=>[a,y]),.007,.0025,o.mark,.002);});
    // 肩掛け・首巻き
    if(o.mantle){const m=o.mantle,ln=m.len??.3,mw=m.w??1.25;S.grid(24,8,(u,v)=>{const a=(u-.5)*PI*2,k=Math.sin(Math.min(1,v*1.6)*PI/2),y=top+.012-.055*k-ln*v*v*.6-ln*.4*v,rx=L(.062*W,SH*mw+.055,k)+.03*v,rz=L(.062,.125*D,k)+.035*v;const n=m.notch?1-.22*Math.max(0,Math.cos(a))**8*v:1;return[rx*Math.sin(a)*n,y,rz*Math.cos(a)];},(u,v)=>v>.86?(m.trim??m.color):m.stripe&&v>.66&&v<.76?m.stripe:m.color,(x,y,z)=>{const e=sm(SH*.75,SH*1.35,Math.abs(x))*sm(top-.05,top-.18,y)*.5,a=x>0?'armL':'armR';return[['chest',1-e],[a,e]];},{sh:(u,v)=>1-.15*v});
      S.grid(18,4,(u,v)=>{const a=(u-.5)*PI*2,b=v<.01||v>.99?0:.012;return[(.066*W+b)*Math.sin(a),top+.035-.05*v,(.066+b)*Math.cos(a)];},m.trim??m.color,'chest');}
    if(o.scarf){S.grid(18,6,(u,v)=>{const a=(u-.5)*PI*2,b=Math.sin(v*PI)*.03;return[(.058*W+b)*Math.sin(a),top+.05-.085*v-.012*Math.cos(a),(.056+b)*Math.cos(a)+.004];},o.scarf,(x,y)=>[['neck',.45],['chest',.55]]);strip([[.5,top-.02],[.45,top-.1],[.5,top-.2],[.42,top-.3]],.03,.008,o.scarf,.016);strip([[2.7,top-.03],[2.75,top-.12],[2.65,top-.24],[2.7,top-.38]],.034,.008,o.scarf,.016);}
    if(o.beads){const b=new Batch();for(let i=0;i<7;i++){const a=(i-3)*.27,p=bp(a,top-.08-.035*Math.cos(a*1.6),.017);b.sph(.011,i%3?PAL.shio:PAL.sabi,{x:p[0]-J.chest.x,y:p[1]-J.chest.y,z:p[2],seg:6,hs:4});}S.prim('chest',b);}
    if(o.keys){const p=bp(-.75,HY+.06,.02),b=new Batch().geo(new THREE.TorusGeometry(.035,.005,5,12),0x59616b,{ry:-.7});for(let i=0;i<4;i++)b.box(.011,.085,.006,i%2?0x59616b:PAL.sabi,{x:-.02+i*.012,y:-.07-.008*(i%2),z:.012*(i-1.5),rz:(i-1.5)*.16});S.prim('hip',b,{at:V(...p)});}
    if(o.pouch){const p=bp(1.15,HY+.05,.03);S.prim('hip',new Batch().sph(.045,o.pouch,{y:-.02,sy:1.15,sz:.8,seg:9}).cyl(.022,.03,.02,PAL.sumi,{y:.03}),{at:V(...p)});}
    // 首
    S.grid(12,4,(u,v)=>{const a=(u-.5)*PI*2,r=.043*(1+(W-1)*.7)*L(.98,1.15,v);return[r*Math.sin(a),L(J.head.y+.035,top-.02,v),r*Math.cos(a)+L(.006,.0,v)];},o.skin,(x,y)=>{const k=sm(J.neck.y,J.head.y,y);return[['neck',1-k*.4],['head',k*.4]];},{noOl:true,sh:(u,v)=>L(.72,.95,v)});
  }
  // ======== 頭と髪 ========
  /** 頭の表面。az:正面0 +で左 pol:頂0..π。原点は頭の中心 */
  H(az,pol,lift=0){const F=this.o.face,sx=Math.sin(pol),x=sx*Math.sin(az),y=Math.cos(pol),z=sx*Math.cos(az),t=Math.max(0,-y),jaw=(F.jaw??.3),ch=this.o.age==='child'?.012:0,fr=cl(z*1.4);
    let X=.129*x*(1-jaw*Math.pow(t,1.5))+(F.cheek??.004)*x*Math.exp(-Math.pow((y+.35)/.28,2))+ch*x*t,Y=.148*y*(y<0?(F.len??1):1),Z=.136*z*(1-.1*t)+.03*t*t*(z>-.2?1:.3)-.006*fr*Math.exp(-Math.pow((y+.02)/.22,2))*(1-Math.abs(x));
    X*=F.w??1;return[X+x*lift,Y+y*lift,Z+z*lift];}
  headParts(S){const o=this.o,k=o.headS,C=.13*k,at=this.J.head.clone().add(new THREE.Vector3(0,C,0));this.headC=C;const V=a=>new THREE.Vector3(a[0]*k,a[1]*k,a[2]*k),Hk=(a,p,l)=>this.H(a,p,l).map(q=>q*k),NU=28,NV=18;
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
  // ======== 顔(頭の表面と同じ形の透明な面に描く) ========
  makeFace(){const o=this.o,N=this.N=o.faceRes||(o.villager?256:512);this.cv=document.createElement('canvas');this.cv.width=this.cv.height=N;this.tex=new THREE.CanvasTexture(this.cv);this.tex.colorSpace=THREE.SRGBColorSpace;this.tex.anisotropy=4;
    const NU=28,NV=18,i0=8,i1=20,j0=5,j1=17,P=[],U=[],Q=[],k=o.headS,w=i1-i0+1;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const p=this.H((i/NU-.5)*PI*2,j/NV*PI);P.push(p[0]*k,p[1]*k,p[2]*k);U.push(.5+p[0]/.284,.5+(p[1]+.012)/.284);}
    for(let j=0;j<j1-j0;j++)for(let i=0;i<i1-i0;i++){const a=j*w+i,b=a+w;Q.push(a,b,a+1,a+1,b,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(Q);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<P.length/3;i++)g.attributes.position.setXYZ(i,P[i*3]+n.getX(i)*.0011,P[i*3+1]+n.getY(i)*.0011,P[i*3+2]+n.getZ(i)*.0011);
    this.face=new THREE.Mesh(g,new THREE.MeshToonMaterial({map:this.tex,transparent:true,gradientMap,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));this.face.position.y=this.headC;this.face.renderOrder=1;this.b.head.add(this.face);}
  /** calm smile angry sad shock closed pain */
  express(m){if(!MOODS[m])m='calm';if(this.mood===m&&!this.redraw)return;this.mood=m;this.redraw=false;this.draw(m,false,0);}
  draw(m,blink,mouth){const c=this.cv.getContext('2d'),o=this.o,M=MOODS[m]||MOODS.calm,k=this.N/512;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.N,this.N);c.setTransform(k,0,0,k,0,0);c.lineCap='round';c.lineJoin='round';
    const ink='#1d1a2a',hair='#'+new THREE.Color(o.hair).getHexString(),old=o.age==='old',child=o.age==='child',fem=!!o.female,skD='#'+new THREE.Color(mixHex(o.skin,0x7a2a1c,.42)).getHexString(),lip='#8a3a34';
    const ex=o.eyeX??(child?95:91),ey=o.eyeY??(child?286:276),ew=(o.eyeW??(child?42:fem?41:35)),eh=(o.eyeH??(child?45:old?25:fem?41:31))*(1-(o.lid||0)*.35),br=o.brow*(old?.9:1);
    // 頬
    const blush=m==='smile'?.42:(o.cheek||child)?.26:m==='pain'?.2:0;if(blush)for(const s of[-1,1]){const g=c.createRadialGradient(256+s*124,ey+62,3,256+s*124,ey+62,38);g.addColorStop(0,`rgba(216,84,66,${blush})`);g.addColorStop(1,'rgba(216,84,66,0)');c.fillStyle=g;c.fillRect(256+s*124-40,ey+20,80,84);}
    for(const s of[-1,1]){c.save();c.translate(256+s*ex,ey);c.scale(s,1);
      const shut=blink||M.shut,top=eh*M.open,bot=eh*.62*(M.low??1),ti=(M.tilt||0)+(o.stern||0)*8;
      const upper=()=>{c.moveTo(-ew,ti*.5+4);c.bezierCurveTo(-ew*.7,-top*1.18+ti*1.1,ew*.45,-top*1.28-ti*.35,ew*1.02,-2-ti*.45);};
      if(shut){c.strokeStyle=ink;c.lineWidth=M.shut==='tight'?9:7.5;c.beginPath();if(M.shut==='tight'){c.moveTo(-ew*.72,8);c.lineTo(ew*.9,-9);c.moveTo(-ew*.72,8);c.lineTo(ew*.75,19);}else if(M.shut==='arc'&&!blink){c.moveTo(-ew*.95,8);c.quadraticCurveTo(0,-26,ew,6);}else{c.moveTo(-ew,4);c.quadraticCurveTo(0,20,ew,3);}c.stroke();
        if(M.shut!=='tight'&&(fem||child)){c.lineWidth=5;c.beginPath();c.moveTo(ew*.9,5);c.lineTo(ew+10,M.shut==='arc'?12:0);c.stroke();}}
      else{const lid=()=>{c.beginPath();upper();c.bezierCurveTo(ew*.92,bot*1.0,-ew*.35,bot*1.45,-ew,ti*.5+4);c.closePath();};
        c.save();lid();c.fillStyle='#fcf8ef';c.fill();c.clip();c.fillStyle='rgba(70,80,120,.28)';c.fillRect(-ew-4,-top*1.3,ew*2+8,top*.55+ti*.3);
        const ir=M.iris||1,rx=(child?24:fem?22.5:18.5)*ir,ry=(child?33:fem?31:24)*ir*(old?.86:1),iy=(M.gaze||0)+0,ix=-3;const col=o.eye||'#4a3226';
        c.fillStyle=ink;c.beginPath();c.ellipse(ix,iy,rx+2.5,ry+2.5,0,0,7);c.fill();const g=c.createLinearGradient(0,iy-ry,0,iy+ry);g.addColorStop(0,'#15131f');g.addColorStop(.42,col);g.addColorStop(1,'#'+new THREE.Color(col).lerp(new THREE.Color('#dff0ff'),.42).getHexString());c.fillStyle=g;c.beginPath();c.ellipse(ix,iy,rx,ry,0,0,7);c.fill();
        c.fillStyle='#12101a';c.beginPath();c.ellipse(ix,iy-1,rx*.42,ry*.46,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(ix+(s>0?-7:7)*1,iy-ry*.42,6.2*ir,7.6*ir,0,0,7);c.fill();c.beginPath();c.arc(ix+(s>0?7:-7),iy+ry*.45,3,0,7);c.fill();c.restore();
        c.strokeStyle=ink;c.lineWidth=(fem||child?8.5:7);c.beginPath();upper();c.stroke();if(fem||child){c.lineWidth=5.5;c.beginPath();c.moveTo(ew*.96,-3-ti*.45);c.lineTo(ew+12,-13-ti*.45);c.stroke();}
        c.lineWidth=3;c.strokeStyle='rgba(60,30,34,.55)';c.beginPath();c.moveTo(-ew*.35,bot*1.08+2);c.quadraticCurveTo(ew*.3,bot*1.18+2,ew*.8,bot*.6);c.stroke();
        c.strokeStyle='rgba(110,50,40,.4)';c.lineWidth=3;c.beginPath();c.moveTo(-ew*.6,-top*1.02+ti*.9-9);c.quadraticCurveTo(0,-top*1.25-10,ew*.9,-top*.5-9);c.stroke();}
      // 眉
      const bi=M.brow[0]+(o.stern||0)*11,bo=M.brow[1]-(o.stern||0)*3,by=-Math.max(eh*1.02,24)-23;c.fillStyle=c.strokeStyle=hair;c.beginPath();const t=6.2*br*(M.bk||1);c.moveTo(-ew*.92,by+bi-t);c.quadraticCurveTo(ew*.1,by+(bi+bo)/2-13-(M.arch||0),ew*1.2,by+bo);c.quadraticCurveTo(ew*.1,by+(bi+bo)/2-13-(M.arch||0)+t*1.9,-ew*.92,by+bi+t*1.1);c.closePath();c.fill();c.lineWidth=2;c.stroke();
      if(m==='angry'||m==='pain'){c.strokeStyle='rgba(110,44,36,.6)';c.lineWidth=4;c.beginPath();c.moveTo(-ew-18,by+bi-6);c.lineTo(-ew-15,by+bi+14);c.stroke();}
      if(old||o.wrinkle){c.strokeStyle='rgba(112,58,44,.5)';c.lineWidth=3.5;c.beginPath();c.moveTo(-ew*.5,eh+13);c.quadraticCurveTo(ew*.3,eh+22,ew,eh+9);c.moveTo(ew+12,2);c.lineTo(ew+27,-6);c.moveTo(ew+12,11);c.lineTo(ew+27,14);c.stroke();}
      if(o.bags){c.strokeStyle='rgba(96,54,66,.55)';c.lineWidth=4;c.beginPath();c.moveTo(-ew*.6,eh*.8+9);c.quadraticCurveTo(ew*.2,eh+16,ew*.8,eh*.7+7);c.stroke();}
      c.restore();}
    if(old||o.wrinkle){c.strokeStyle='rgba(112,58,44,.5)';c.lineWidth=4;for(const s of[-1,1]){c.beginPath();c.moveTo(256+s*36,350);c.quadraticCurveTo(256+s*62,376,256+s*58,412);c.stroke();}if(old){c.lineWidth=3;c.beginPath();c.moveTo(216,178);c.quadraticCurveTo(256,170,296,178);c.stroke();}}
    if(o.freckle){c.fillStyle='rgba(150,70,44,.5)';for(const[x,y]of[[-86,46],[-70,56],[-102,58],[86,46],[70,56],[102,58]]){c.beginPath();c.arc(256+x,ey+y,3.4,0,7);c.fill();}}
    if(o.stubble){c.fillStyle='rgba(60,60,80,.16)';c.beginPath();c.ellipse(256,440,96,74,0,0,7);c.fill();}
    if(o.soot){c.fillStyle='rgba(40,34,40,.4)';c.beginPath();c.ellipse(352,346,30,9,-.35,0,7);c.fill();c.beginPath();c.ellipse(340,362,16,5,-.35,0,7);c.fill();}
    if(o.scar){c.strokeStyle='rgba(150,62,52,.75)';c.lineWidth=5;c.beginPath();c.moveTo(150,306);c.lineTo(136,372);c.stroke();}
    // 鼻の影と口
    c.strokeStyle=skD;c.lineWidth=4;c.beginPath();c.moveTo(245,353);c.quadraticCurveTo(256,359,267,353);c.stroke();
    const my=o.mouthY??398,mw=(o.mouthW??(child?1.0:1.12)),X=x=>256+x*mw;c.lineWidth=6.5;c.strokeStyle='#5c2229';c.fillStyle='#7c2a30';
    const open=(w,h,flat)=>{const q=new Path2D();q.moveTo(X(-w),my-(flat?0:4));q.quadraticCurveTo(256,my+(flat?-h*.5:5),X(w),my-(flat?0:4));q.bezierCurveTo(X(w*.8),my+h,X(-w*.8),my+h,X(-w),my-(flat?0:4));q.closePath();c.fill(q);c.save();c.clip(q);c.fillStyle='#d9736a';c.beginPath();c.ellipse(256,my+h*.95,w*.6,h*.42,0,0,7);c.fill();if(!flat){c.fillStyle='#fffaf0';c.fillRect(X(-w),my-6,w*2*mw,10);}c.restore();c.lineWidth=5;c.stroke(q);};
    const mm=M.mouth;c.beginPath();
    if(mm==='o'){c.ellipse(256,my+6,17*mw+mouth*3,24+mouth*8,0,0,7);c.fill();c.lineWidth=5;c.stroke();}
    else if(mouth>.1)open(mm==='smile'?38:mm==='down'?25:28,16+mouth*26,mm==='down'||mm==='grit');
    else if(mm==='smile')open(42,36);
    else if(mm==='down'){c.moveTo(X(-26),my+11);c.quadraticCurveTo(256,my-13,X(26),my+11);c.stroke();c.lineWidth=3.5;c.strokeStyle=skD;c.beginPath();c.moveTo(X(-10),my+22);c.lineTo(X(10),my+22);c.stroke();}
    else if(mm==='firm'){c.lineWidth=7.5;c.moveTo(X(-30),my+12);c.quadraticCurveTo(X(-16),my-3,256,my-2);c.quadraticCurveTo(X(16),my-3,X(30),my+12);c.stroke();}
    else if(mm==='grit'){c.fillStyle='#fffaf0';c.roundRect(X(-32),my-9,64*mw,25,9);c.fill();c.lineWidth=5.5;c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(X(-31),my+3);c.lineTo(X(31),my+3);for(const x of[-14,0,14]){c.moveTo(X(x),my-8);c.lineTo(X(x),my+15);}c.stroke();}
    else{c.moveTo(X(-23),my-2);c.quadraticCurveTo(256,my+9,X(23),my-3);c.stroke();c.lineWidth=3.5;c.strokeStyle=lip;c.globalAlpha=.4;c.beginPath();c.moveTo(X(-10),my+18);c.quadraticCurveTo(256,my+22,X(10),my+18);c.stroke();c.globalAlpha=1;}
    this.tex.needsUpdate=true;}
  /** anim: {speed(m/s), state, k(0..1進み), air, ...} を毎フレーム渡す。関節は目標へ寄せる。look:左右 lookY:上下 */
  update(dt,a={}){this.t+=dt;const b=this.b,o=this.o,T={},s=a.speed||0,run=cl((s-1.2)/3.8);this.phase+=dt*(s>.1?3.6+s*1.32:0)/Math.sqrt(o.leg*o.scale)*(a.back?-1:1);const p=this.phase,S=Math.sin(p),C=Math.cos(p),br=Math.sin(this.t*1.9);
    const set=(n,x,y=0,z=0)=>{T[n]=[x,y,z];};let hy=0,rate=18,plant=true;
    // 基本: 立つ〜走る
    const w=cl(s/1.3),am=L(.42,.86,run)*w,kn=L(.75,1.75,run)*w,sw=Math.sin(this.t*.55);
    const leg=(n,sn,cn)=>{const f=Math.max(0,-cn),x=sn*am-.16*run*w;set('leg'+n,x-f*.25*run*w,0,n==='L'?.025:-.025);set('shin'+n,f*kn+(.1+.16*run)*w+.03+Math.max(0,sn)*.35*run*w);set('foot'+n,Math.max(0,sn)*.55*w*L(.6,1,run)-Math.max(0,-sn)*.22*w);T['foot'+n].auto=1;};
    leg('L',S,C);leg('R',-S,-C);
    set('armL',-S*am*L(.75,1.05,run)+.04,0,.1+run*.1);set('armR',S*am*L(.75,1.05,run)+.04,0,-.1-run*.1);set('foreL',-.2-run*1.15-Math.max(0,S)*.25*w);set('foreR',-.2-run*1.15-Math.max(0,-S)*.25*w);set('handL',0);set('handR',0);
    set('spine',.02+run*.15+br*.008,S*.09*w,(1-w)*sw*.012);set('chest',br*.02+run*.05,-S*L(.12,.24,run)*w);set('neck',-.02-run*.08);set('head',-run*.1+br*.008,S*.08*w);set('hip',0,S*.1*w,C*.03*w);const hop=run*.05*(1-Math.abs(S));
    const k=a.k||0,POSE=POSES[a.state],lg=T.legL;if(POSE){const r=POSE({set,k,t:this.t,a,S,C,T,o});if(r){hy=r.hy??0;rate=r.rate??rate;plant=r.plant??(r.hy===undefined||r.hy>-.2&&a.state!=='jump');}}
    if(this.extra)this.extra(T,set,dt);
    if(o.stoop&&!['roll','swim','down'].includes(a.state)){const q=o.stoop;T.spine[0]+=q*.42;T.chest[0]+=q*.5;T.neck[0]-=q*.3;T.head[0]-=q*.45;T.armL[0]-=q*.55;T.armR[0]-=q*.55;T.legL[0]-=q*.12;T.legR[0]-=q*.12;T.shinL[0]+=q*.24;T.shinR[0]+=q*.24;}
    if(a.look!==undefined&&T.head){const y=cl(a.look,-1.1,1.1);T.head[1]+=y*.6;T.neck[1]+=y*.25;T.chest[1]+=y*.12;}if(a.lookY)T.head[0]-=cl(a.lookY,-.7,.6);
    // 袖や手が太ももに埋まらないよう体つきで腕を開く
    const op=.05*Math.max(0,o.wide-1)*4+o.belly*.08;T.armL[2]+=op;T.armR[2]-=op;
    // 足裏を地面へ
    const own=T.legL!==lg;if(plant)for(const n of['L','R'])if(!T['foot'+n]||T['foot'+n].auto){const lift=T['foot'+n]?.[0]||0;T['foot'+n]=[cl(-(T['leg'+n][0]+T['shin'+n][0]+T.hip[0])*(1-Math.min(.85,Math.max(0,n==='L'?-C:C)*w*run*(own?0:1)))+lift*(s>.1&&!own?1:0),-.95,.95),0,0];}
    // 揺れもの(鉢巻き・結び目・髪)
    const wind=Math.sin(this.t*2.3)*.05,f=Math.min(1,s/5);set('ties',.12+f*.95+wind+Math.sin(p*2)*.18*f,0,Math.sin(this.t*1.7)*.06);set('hairB',f*.45+wind*.6+Math.sin(p*2)*.12*f-(T.head[0]+T.neck[0])*.5);set('tail',-f*.35*Math.abs(S)+Math.sin(p*2)*.16*f,0,S*.18*w);
    const e=1-Math.exp(-dt*rate);for(const n in T){const q=b[n].rotation,g=T[n];q.x+=(g[0]-q.x)*e;q.y+=(g[1]-q.y)*e;q.z+=(g[2]-q.z)*e;}
    // 腰の高さ:立ち姿勢は低い方の足がちょうど地面につくように決める
    const h=b.hip.position;let ty=this.HY+hy;if(plant){let m=0;for(const n of['L','R']){const x=b['leg'+n].rotation.x+b.hip.rotation.x,z=b['leg'+n].rotation.z,y=x+b['shin'+n].rotation.x,f=y+b['foot'+n].rotation.x;m=Math.max(m,(this.l1*Math.cos(x)+this.l2*Math.cos(y))*Math.cos(z)+Math.max(.05*Math.cos(f)+.13*Math.sin(f),.05*Math.cos(f)-.05*Math.sin(f)));}ty=m+.02+hop*w+br*.002;if(s>.1&&(!POSE||a.state==='carry'||a.state==='shoulder'))ty=Math.max(ty,this.HY-(.035+.03*run)*o.leg);h.y+=(ty-h.y)*(1-Math.exp(-dt*40));}else h.y+=(ty-h.y)*e;
    this.blinkT-=dt;const bl=this.blinkT<0;if(this.blinkT<-.12)this.blinkT=1.5+Math.random()*4;let mo=0;if(this.talkT>0){this.talkT-=dt;mo=Math.round((.5+.5*Math.sin(this.t*19)*Math.sin(this.t*7.3+1))*2)/2;}
    const sig=(bl?1:0)+mo*10;if(sig!==this.sig){this.sig=sig;this.draw(this.mood,bl,mo);}}
  /** 使い終わったら呼ぶ(顔の画像と形を捨てる) */
  dispose(){this.mesh.geometry.dispose();this.outline.geometry.dispose();this.mesh.material.dispose();this.face.geometry.dispose();this.face.material.dispose();this.tex.dispose();}
}
/** 表情。brow:[内,外]の上下(+で下) open:上まぶた low:下まぶた tilt:内側の下がり */
const MOODS={calm:{open:1,brow:[0,3]},smile:{open:.9,low:.72,brow:[-7,0],arch:7,mouth:'smile'},angry:{open:.86,low:.85,tilt:17,brow:[21,-9],bk:1.35,iris:.92,mouth:'firm'},sad:{open:.76,tilt:-9,gaze:7,brow:[-15,13],mouth:'down'},shock:{open:1.32,low:1.2,iris:.66,brow:[-20,-14],arch:8,mouth:'o'},closed:{open:1,shut:'line',brow:[2,6]},pain:{open:1,shut:'tight',brow:[19,-5],bk:1.3,mouth:'grit'}};
const ease=x=>1-Math.pow(1-x,3);
/** 姿勢の追加はここに足す。set(骨,x,y,z) 腕はx負で前に上がる */
export const POSES={
  attack1:({set,k})=>{const e=ease(Math.min(1,k*2.2));set('chest',.1,L(-.9,.95,e));set('spine',.12,L(-.4,.4,e));set('armR',L(-1.3,-1.15,e),L(.6,-.3,e),L(-1.3,.5,e));set('foreR',-.35);set('armL',-.7,0,.5);set('foreL',-1);set('legL',-.5);set('legR',.45);set('shinL',.45);set('shinR',.2);return{rate:34,hy:-.09};},
  attack2:({set,k})=>{const e=ease(Math.min(1,k*2.2));set('chest',.1,L(1.0,-.95,e));set('spine',.1,L(.4,-.4,e));set('armR',L(-1.0,-1.3,e),L(-.5,.4,e),L(.8,-1.0,e));set('foreR',L(-.9,-.2,e));set('armL',.4,0,.5);set('foreL',-.6);set('legR',-.5);set('legL',.45);set('shinR',.45);set('shinL',.2);return{rate:34,hy:-.09};},
  attack3:({set,k})=>{const e=ease(Math.max(0,Math.min(1,(k-.22)*3)));set('spine',L(-.3,.42,e));set('chest',L(-.25,.35,e));set('armR',L(-2.9,-1.72,e),0,.22);set('armL',L(-2.8,-1.5,e),0,-.3);set('foreR',L(-.8,-.08,e));set('foreL',L(-.9,-.3,e));set('head',L(.2,-.42,e));set('legL',-.75);set('shinL',.7);set('legR',.5);set('shinR',.35);return{rate:30,hy:-.13};},
  charge:({set,t})=>{const j=Math.sin(t*40)*.015;set('chest',.1,-1.0+j);set('spine',.15,-.45);set('armR',-.5+j,.5,-1.2);set('foreR',-.7);set('armL',-.9,.3,.3);set('foreL',-1.2);set('legL',-.55);set('shinL',.7);set('legR',.35);set('shinR',.6);return{hy:-.14};},
  sweep:({set,k})=>{const e=ease(Math.min(1,k*1.6));set('chest',.15,L(-1,1.1,e));set('armR',-1.45,0,-.4);set('foreR',-.05);set('armL',-1.2,0,.9);set('legL',-.4);set('legR',.4);set('shinL',.5);set('shinR',.5);return{rate:30,hy:-.14};},
  hook:({set,k})=>{const e=k<.4?ease(k/.4):1-ease((k-.4)/.6);set('spine',.15+.2*e);set('chest',.05,L(-.5,.5,e));set('armR',L(-.8,-1.55,e),0,0);set('foreR',L(-1.4,-.05,e));set('armL',L(-.8,-1.35,e),0,-.2);set('foreL',L(-1.2,-.3,e));set('legL',-.6*e);set('shinL',.5);set('legR',.4);return{rate:28,hy:-.1};},
  guard:({set,T})=>{set('armR',-1.35,.35,.25);set('foreR',-.95);set('armL',-1.35,-.35,-.25);set('foreL',-.95);T.chest[0]+=.08;return{hy:-.06,rate:26};},
  parry:({set,k})=>{const e=ease(Math.min(1,k*3));set('armR',-1.55,.2,L(.45,-.5,e));set('foreR',L(-1.1,-.45,e));set('armL',L(-1.4,-.7,e),0,L(-.35,.45,e));set('foreL',-1.0);set('chest',L(.1,-.16,e),L(-.3,.5,e));set('head',.05,L(.15,-.35,e));set('legL',-.5);set('shinL',.55);set('legR',.35);set('shinR',.25);return{rate:34,hy:-.05};},
  jump:({set,a})=>{const u=a.vy>0;set('legL',u?-.9:-.45);set('shinL',u?1.2:.5);set('legR',u?.1:.2);set('shinR',u?.7:.5);set('armL',-.6,0,.75);set('armR',-.6,0,-.75);set('foreL',-.6);set('foreR',-.6);return{hy:0};},
  roll:({set})=>{for(const s of['L','R']){set('leg'+s,-2.15);set('shin'+s,2.25);set('foot'+s,.5);set('arm'+s,-1.25,0,s==='L'?.12:-.12);set('fore'+s,-1.5);}set('hip',.25);set('spine',.7);set('chest',.6);set('neck',.3);set('head',.45);return{hy:-.5,rate:34};},
  hurt:({set})=>{set('spine',-.32);set('chest',-.22,.25);set('head',-.25);set('armL',-.5,0,.9);set('armR',-.5,0,-.9);set('legL',-.35);set('shinL',.5);return{rate:28};},
  down:({set})=>{set('spine',.5);set('chest',.4);set('head',.5);set('legL',-1.7);set('shinL',2.3);set('legR',-.6);set('shinR',2.1);set('armL',-.5);set('armR',-.5);return{hy:-.42,rate:5};},
  flute:({set,t,a})=>{const y=(a.pitch??.5)-.5;set('armL',-1.05-y*.35,-.32,.34);set('armR',-1.05-y*.35,.32,-.34);set('foreL',-2.05,0,-.24);set('foreR',-2.05,0,.24);set('head',.1-y*.45,Math.sin(t*1.3)*.04);set('chest',.02-y*.16);set('spine',.02-y*.1,Math.sin(t*1.3)*.05);return{rate:9};},
  swim:({set,t,a})=>{const m=Math.min(1,(a.speed||0)/1.6),q=t*L(2.6,5.2,m),c=Math.sin(q),d=Math.cos(q);set('hip',L(.12,.85,m)+c*.04*m);set('spine',L(.1,.22,m));set('chest',L(.05,.12,m));set('neck',L(-.05,-.45,m));set('head',L(-.08,-.62,m)-c*.05);
    for(const s of['L','R']){const g=s==='L'?1:-1;set('arm'+s,L(-.95,-2.15+c*.6,m),0,g*L(.75+d*.3,.35+Math.max(0,d)*.75,m));set('fore'+s,L(-.7+c*.2,-.35-Math.max(0,-c)*.8,m));const k=Math.sin(q+(m>.5?0:g*1.4));set('leg'+s,L(-.45+k*.35,-.1-Math.max(0,k)*.75,m),0,g*L(.12,.1+Math.max(0,k)*.35,m));set('shin'+s,L(.75+k*.3,.2+Math.max(0,k)*1.35,m));set('foot'+s,.6);}return{hy:L(-.06,.2,m),rate:12,plant:false};},
  scull:({set,t,a})=>{const g=a.speed>.4?Math.min(1,a.speed/4):0,q=Math.sin(t*4.2)*g;set('hip',0,.25);set('spine',.1+q*.05,.2+q*.08);set('chest',.08+q*.06,.32+q*.12);set('neck',0,-.25);set('head',0,-.42-q*.15);set('armL',-.05-q*.12,.09,.52+q*.1);set('foreL',-1.53+q*.1,0,-.54);set('armR',-.64-q*.12,.6,q*.1);set('foreR',-1.03+q*.1,0,.35);set('legL',-.3+q*.06,0,.1);set('shinL',.3);set('legR',.2+q*.06,0,-.1);set('shinR',.18);return{rate:12};},
  boat:(...a)=>POSES.scull(...a),
  lift:({set})=>{set('armL',-2.7,0,-.1);set('armR',-2.7,0,.1);set('foreL',-.3);set('foreR',-.3);set('head',-.35);return{rate:8};},
  crank:({set,t})=>{const q=t*5;set('spine',.4);set('armL',-1.2+Math.sin(q)*.3);set('armR',-1.2+Math.sin(q+.5)*.3);set('foreL',-.6+Math.cos(q)*.3);set('foreR',-.6+Math.cos(q)*.3);return{rate:14};},
  sit:({set,t})=>{for(const s of['L','R']){set('leg'+s,-1.5,0,s==='L'?.15:-.15);set('shin'+s,1.6);set('foot'+s,-.1);set('arm'+s,-.55);set('fore'+s,-.7);}set('spine',.08);return{hy:-.4,plant:false};},
  bow:({set,k})=>{set('spine',.5);set('chest',.35);set('head',.25);return{rate:7};},
  fold:({set})=>{set('armL',-.42,-1.0,.16);set('foreL',-1.5);set('armR',-.62,1.0,-.16);set('foreR',-1.62);return{};},
  wave:({set,t})=>{set('armR',-2.6,0,-.5+Math.sin(t*8)*.12);set('foreR',-.5,0,Math.sin(t*8)*.45);set('chest',0,-.12);return{};},
  work:({set,t})=>{const q=Math.sin(t*2.4);set('spine',.45+q*.1);set('armL',-1+q*.35);set('armR',-1.1+q*.35);set('foreL',-.4);set('foreR',-.4);set('legL',-.3);set('shinL',.3);set('head',.1);return{hy:-.05};},
  // ---- 人物の待機と作業
  hipHands:({set,t})=>{set('armL',.25,0,.75);set('armR',.25,0,-.75);set('foreL',-.5,-.6,-1.5);set('foreR',-.5,.6,1.5);set('legL',-.04,0,.1);set('legR',.04,0,-.1);return{rate:9};},
  behind:({set,t})=>{set('armL',.72,0,.12);set('armR',.72,0,-.12);set('foreL',-.35,0,-.75);set('foreR',-.35,0,.75);return{rate:8};},
  think:({set,t})=>{set('armR',-.75,.3,.1);set('foreR',-2.1,0,.15);set('armL',-.6,-.45,-.1);set('foreL',-1.55,.4,0);set('head',.16,.1+Math.sin(t*.7)*.08);return{rate:8};},
  plead:({set,t})=>{set('armL',-.9,-.2,-.12);set('armR',-.9,.2,.12);set('foreL',-1.35,0,-.35);set('foreR',-1.35,0,.35);set('spine',.16);set('head',-.1);return{rate:9};},
  point:({set})=>{set('armR',-1.5,0,-.08);set('foreR',-.05);set('chest',0,.12);return{rate:14};},
  dig:({set,t})=>{const q=Math.sin(t*2.6),e=Math.max(0,q);set('spine',.35+e*.25);set('chest',.15+e*.1,-.25+q*.15);set('armL',-1.25+e*.45,0,-.2);set('armR',-.8+e*.4,0,.15);set('foreL',-.45);set('foreR',-.8);set('legL',-.45);set('shinL',.45);set('legR',.3);set('shinR',.25);return{rate:12};},
  haul:({set,t})=>{const q=Math.sin(t*1.8);set('spine',-.12-q*.14);set('armL',-1.35,0,-.12);set('armR',-1.2,0,.12);set('foreL',-.35-Math.max(0,q)*.7);set('foreR',-.35-Math.max(0,-q)*.7);set('legL',-.5);set('shinL',.35);set('legR',.3);set('shinR',.4);return{rate:12};},
  squat:({set,t})=>{const q=Math.sin(t*3);set('hip',.3);for(const s of['L','R']){const g=s==='L'?1:-1;set('leg'+s,-2.0,0,g*.28);set('shin'+s,2.25);set('arm'+s,-.75+q*g*.12,0,g*.05);set('fore'+s,-.75-q*g*.2);}set('spine',.25);set('head',.12);return{hy:-.46,plant:true};},
  carry:({set,S,a})=>{set('armL',-.75,0,.1);set('armR',-.75,0,-.1);set('foreL',-1.0,-.25,0);set('foreR',-1.0,.25,0);set('spine',-.06);return{rate:12};},
  shoulder:({set})=>{set('armR',-1.1,.3,-.35);set('foreR',-1.75,0,.2);return{rate:12};}};
