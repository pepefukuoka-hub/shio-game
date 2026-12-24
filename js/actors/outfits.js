// 主要6人の服(担当B)。fig-body.js の body() から OUTFITS[o.id].dress(S,体の情報) として呼ばれる
// 作り方: cloth()=厚みと裏地のある布1枚 / shell()=高さごとの表から決まる服の丸み / limb()=袖。角度は正面0、+が人物の左、背中がπ
// 布の角度は「左の前端→左脇→背中→右脇→右の前端(2π-…)」の順に増やすと外向きになる
// 重み: wB 胴と裾 / back() 背の裾だけ cape の鎖へ / 袖の下がりは sleeve / 抜いた袖・帯の端は tail
import * as THREE from 'three';
import {Batch} from '../core/toon.js';
import {L,cl,sm,PI,row,mixHex} from './fig-core.js';
const T2=PI*2,V=(x,y,z)=>new THREE.Vector3(x,y,z),range=(n,a=0,b=1)=>Array.from({length:n+1},(_,i)=>L(a,b,i/n));
const mix=(A,B,t)=>t<=0?A:t>=1?B:[...A.map(q=>[q[0],q[1]*(1-t)]),...B.map(q=>[q[0],q[1]*t])];
/** 端を細く分けた目盛り(縁取りの色を置くため) */
const edged=(n,a=0,b=0)=>[...(a?[0]:[]),...range(n,a,1-b),...(b?[1]:[])];
/** 6人ぶんの共通の道具 */
function kit(S,C){const{J,W,D,HY,SH,top,bp,wB,o}=C,K={...C,S};
  /** 厚みのある布。us,vs:0..1 の目盛り f(u,v)->[x,y,z,重み?] c:{out,lin,trim(縁),w,th,closed(輪)} */
  K.cloth=(us,vs,f,c)=>{const nu=us.length-1,nv=vs.length-1,th=(c.th??.008)/2,e=.004,P=(i,j)=>{const u=us[i],v=vs[j],a=f(u,v),p=f(c.closed?u-e:Math.max(0,u-e),v),q=f(c.closed?u+e:Math.min(1,u+e),v),r=f(u,Math.max(0,v-e)),s=f(u,Math.min(1,v+e)),n=V(s[0]-r[0],s[1]-r[1],s[2]-r[2]).cross(V(q[0]-p[0],q[1]-p[1],q[2]-p[2])).normalize();return[a,n,a[3]||(typeof c.w==='function'?c.w(a[0],a[1],a[2]):c.w)];};
    const G=us.map((_,i)=>vs.map((_,j)=>P(i,j))),at=(i,j,s)=>{const[a,n,k]=G[i][j];return[a[0]+n.x*th*s,a[1]+n.y*th*s,a[2]+n.z*th*s,k];},col=(q,u,v)=>typeof q==='function'?q(u,v):q,um=i=>(us[i]+us[i+1])/2,vm=j=>(vs[j]+vs[j+1])/2,tr=c.trim??c.out,sh=c.sh;
    if(c.closed){const M=nv*2+1;S.grid(nu,M,(u,v)=>{const j=Math.round(v*M),i=Math.round(u*nu);return j<=nv?at(i,j,1):at(i,M-j,-1);},(u,v)=>{const j=Math.floor(v*M),i=Math.floor(u*nu);return j<nv?col(c.out,um(i),vm(j)):j===nv?col(tr,um(i),1):col(c.lin??c.out,um(i),vm(M-1-j));},c.w,{sh:sh&&((u,v)=>{const j=Math.round(v*M);return j<=nv?sh(u,vs[j]):.92;})});return;}
    const M=nu*2+2,N=nv+2;S.grid(M,N,(u,v)=>{const m=Math.round(u*M)%M,j=Math.round(v*N),i=m<=nu?m:2*nu+1-m,s=m<=nu?1:-1;return j===0?at(i,0,0):j===N?at(i,nv,0):at(i,j-1,s);},(u,v)=>{const m=Math.floor(u*M),j=Math.floor(v*N);if(m===nu||m===M-1)return col(tr,m===nu?1:0,vs[cl(j,0,nv)]);if(j===0||j===N-1)return col(tr,.5,j?1:0);return m<nu?col(c.out,um(m),vm(j-1)):col(c.lin??c.out,um(2*nu-m),vm(j-1));},c.w,{sh:sh&&((u,v)=>{const m=Math.round(u*M)%M;return m<=nu?sh(us[m],vs[cl(Math.round(v*N)-1,0,nv)]):.92;}),noOl:c.noOl});};
  /** 高さの表 [[y,横,奥,前ずれ]…](上から) → (角度,高さ,浮き)=>[x,y,z] */
  K.shell=R=>{const Q=R.map(r=>[-r[0],...r.slice(1)]).sort((a,b)=>a[0]-b[0]);return(a,y,l=0)=>{const r=row(Q,-y);return[(r[1]+l)*Math.sin(a),y,(r[2]+l)*Math.cos(a)+(r[3]||0)];};};
  /** 角度 a0..a1、高さ yT..yB の布を丸み g に沿わせる。どれも関数か数 */
  const fn=(q,...x)=>typeof q==='function'?q(...x):q;K.wrap=(us,vs,q,c)=>K.cloth(us,vs,(u,v)=>{const a=L(fn(q.a0,v),fn(q.a1,v),u),y=L(fn(q.yT,a),fn(q.yB,a),v),p=q.g(a,y,q.l?q.l(a,y,v):0);return p;},c);
  /** 輪の帯 */
  K.belt=(y,h,l,col,g=bp,n=20,tilt=()=>0)=>S.grid(n,4,(u,v)=>{const a=(u-.5)*T2,e=v<.01||v>.99?-.008:l;return g(a,y+h*(1-2*v)+tilt(a),e);},col,wB);
  /** 太い縄 */
  K.rope=(pts,r,c1,c2,w,o2={})=>{const cv=new THREE.CatmullRomCurve3(pts,!!o2.closed),n=o2.n||30,fr=cv.computeFrenetFrames(n,!!o2.closed);S.grid(6,n,(u,v)=>{const i=Math.round(v*n),p=cv.getPointAt(i/n),a=-u*T2+i*T2/6,q=r*(o2.closed||(i&&i<n)?1:.2),N=fr.normals[i],B=fr.binormals[i],x=Math.cos(a)*q,y=Math.sin(a)*q;return[p.x+N.x*x+B.x*y,p.y+N.y*x+B.y*y,p.z+N.z*x+B.z*y];},(u,v)=>Math.floor(u*6)%3?c1:c2,w,{noOl:true});};
  /** 帯や縁の細い布。pts:[[Vector3,外向き,半幅,重み?]…] */
  K.band=(pts,h,col,w,oo)=>S.tube(pts.map(q=>({p:q[0],o:q[1],w:q[2],h,k:q[3]})),col,w,{seg:6,...oo});
  /** 面 g の上に沿う細い線(縁取り・印) pts:[[角度,高さ,半幅?,浮き?]…] */
  K.line=(g,pts,w,h,col,lift=.006,wt=wB,oo)=>S.tube(pts.map(([a,y,ww,up])=>{const l=lift+(up||0),p=V(...g(a,y,l)),q=V(...g(a,y,l+.02)),e=V(...g(a+.03,y,l)).sub(V(...g(a-.03,y,l))),f=V(...g(a,y-.01,l)).sub(V(...g(a,y+.01,l))),n=f.cross(e).normalize();if(n.dot(q.sub(p))<0)n.negate();return{p,o:n,w:ww??w,h};}),col,wt,{seg:6,...oo});
  /** 腕の重み */
  K.wA=(s,sh=.45)=>{const A=J['arm'+s],F=J['fore'+s];return(x,y)=>{const e=sm(F.y+.055,F.y-.055,y),c=sm(A.y-.06,A.y+.045,y)*sh;return[['chest',c],['arm'+s,(1-e)*(1-c)],['fore'+s,e*(1-c)]];};};
  /** 腕まわりの輪。rows:[y,横,奥,外ずれ,前ずれ] 途中から上へ戻すと袖の裏になる col(段,u) */
  K.limb=(s,rows,col,w,n=12,oo={})=>{const A=J['arm'+s],sg=s==='L'?1:-1,m=rows.length-1;S.grid(n,m,(u,v)=>{const r=rows[Math.round(v*m)],t=(u-.5)*T2;return[A.x+sg*(r[3]||0)+r[1]*Math.sin(t),r[0],r[2]*Math.cos(t)+(r[4]||0)];},typeof col==='function'?(u,v)=>col(Math.floor(v*m),u):col,w,oo);};
  /** 体に沿う腕(肌・肌着)。q 太さ */
  K.arm=(s,col,q,o2={})=>{const A=J['arm'+s],F=J['fore'+s],H=J['hand'+s],m=o2.mus||0;K.limb(s,[[A.y+.054,.001,.001,-.03],[A.y+.044,.034*q,.036*q,-.02],[A.y+.018,(.047+.006*m)*q,(.052+.004*m)*q,-.006],[A.y-.03,(.049+.008*m)*q,(.054+.006*m)*q,.002*m],[A.y-.085,(.044+.002*m)*q,(.049+.004*m)*q],[A.y-.14,.041*q,(.046+.004*m)*q],[F.y+.03,.037*q,.04*q],[F.y-.03,(.04+.006*m)*q,(.043+.006*m)*q,.002],[F.y-.085,(.04+.006*m)*q,(.043+.005*m)*q],[F.y-.15,.035*q,.037*q],[H.y+.015,.029*q,.031*q],[H.y-.012,.02*q,.022*q]],col,K.wA(s),10);};
  /** 脚。rows:[腰からの割合でなく実際の高さ y,横,奥,前ずれ] col(y) */
  K.leg=(s,rows,col,n=12)=>{const g=J['leg'+s],k=J['shin'+s],x0=g.x*(o.legX??1),w=(x,y)=>{const d=HY-.01-y,a=sm(0,.16,d),e=sm(k.y+.055,k.y-.055,y);return[['hip',1-a],['leg'+s,a*(1-e)],['shin'+s,a*e]];},m=rows.length-1;K['wL'+s]=w;K['pL'+s]=(a,y,l=0)=>{const r=row(rows.map(r=>[-r[0],...r.slice(1)]),-y);return[x0+(r[1]+l)*Math.sin(a),y,(r[2]+l)*Math.cos(a)+(r[3]||0)];};
    S.grid(n,m,(u,v)=>{const r=rows[Math.round(v*m)],t=(u-.5)*T2;return[x0+r[1]*Math.sin(t),r[0],r[2]*Math.cos(t)+(r[3]||0)];},typeof col==='function'?(u,v)=>col(Math.floor(v*m)):col,w,{sh:(u,v)=>1-.1*v});};
  /** 脚に巻く紐(ばってんに) */
  K.cords=(s,y0,y1,n,col,r=.006)=>{const g=K['pL'+s],P=d=>{const q=[];for(let i=0;i<=n*4;i++)q.push([d*i*PI/4*1.0,L(y0,y1,i/(n*4))]);return q;};for(const d of[1,-1])K.line(g,P(d),r,.004,col,.004,K['wL'+s],{noOl:true,seg:4});};
  /** 胴の肌着。上端は首。col(y) */
  K.torso=(col,yB=HY-.115)=>{const ys=C.ys.filter(y=>y>yB-.001),n=ys.length-1;S.grid(12,n,(u,v)=>bp((u-.5)*T2,ys[Math.round(v*n)]),typeof col==='function'?(u,v)=>col(ys[Math.floor(v*n)],(u-.5)*T2):col,wB);};
  /** 背の裾だけ外套の鎖へ。k:どれだけ任せるか(角度で決めるときは関数) */
  K.back=(k=1,y0=J.cape.y+.03,y1=J.cape.y-.07)=>(x,y,z)=>{const t=sm(y0,y1,y)*(typeof k==='function'?k(x,y,z):k);return mix(wB(x,y,z),S.chain('cape',y),t);};
  /** 胸の小物を胴の表面へ */
  K.on=(a,y,l=0,g=bp)=>V(...g(a,y,l));
  return K;}
const sc=(q,k)=>q.map(r=>r.map((x,i)=>i?x*k:x));

// ======================== トセ: 引き潮を蹴る樋門番。後ろ姿が主役 ========================
const WH=0xf8f5ea,NV=0x1d3a78,NVD=0x162a58,RED=0xee4a2c;
function tose(S,C){const K=kit(S,C),{J,HY,SH,top,bp,wB,W,D,hand,foot,neckSkin}=C;
  neckSkin();K.torso(y=>y>top-.02?C.o.skin:NV);
  K.belt(top-.022,.016,.008,NVD,bp,16);
  // 股引・脚絆・朱の紐
  for(const s of['L','R']){const k=J['shin'+s].y,n=J['foot'+s].y;K.leg(s,[[HY+.01,.074,.09,0],[HY-.1,.086,.095,0],[HY-.2,.088,.093,.004],[k+.05,.08,.084,.008],[k-.015,.072,.076,.006],[k-.05,.05,.054,0],[k-.055,.056,.06,-.004],[k-.12,.06,.066,-.01],[k-.2,.053,.057,-.008],[n+.05,.044,.046,-.002],[n+.0,.041,.044,0]],j=>j<5?NV:WH);
    K.cords(s,k-.075,n+.03,2,RED,.0065);K.line(K['pL'+s],range(8).map(t=>[t*T2-PI,k-.062]),.012,.007,RED,.005,K['wL'+s]);foot(s);}
  // 腕:濃藍の長袖に白い手甲
  for(const s of['L','R']){const H=J['hand'+s];K.arm(s,NV,1.0);K.limb(s,[[H.y+.115,.03,.032],[H.y+.11,.041,.044],[H.y+.05,.039,.042],[H.y-.005,.037,.04],[H.y-.01,.02,.02]],j=>j===3?RED:WH,K.wA(s));hand(s);}
  // 半纏:左は着て、右は脱いで脇の下へ。上の端が左肩から右脇へ斜めに落ちる
  const hem=a=>{const b=Math.abs(a-PI);return HY-.16-.19*sm(1.9,.4,b)+.25*Math.max(0,1-b/.34)-.045*sm(2.2,2.9,b);};
  const fl=y=>Math.max(0,HY+.1-y),G=(a,y,l=0)=>{const t=fl(y),p=bp(a,Math.max(y,HY+.05),.02+l+t*.42+.012*sm(.03,.2,t)*Math.cos(a*6+.6));p[1]=y;p[2]-=t*.2*sm(.3,-1,Math.cos(a));return p;};
  const yT=a=>row([[-.6,HY+.2],[.55,top-.075],[.95,top-.05],[1.25,top-.05],[2.5,top-.038],[3.5,top-.05],[3.95,top-.1],[4.5,HY+.275],[5.1,HY+.235],[6.3,HY+.16],[6.6,HY+.13]],a)[1];
  const a0=v=>row([[0,.85],[.35,.28],[.52,-.08],[.62,-.05],[1,.42]],v)[1],a1=v=>T2-row([[0,-.1],[.3,-.05],[.5,.05],[1,.62]],v)[1],wH=K.back((x,y,z)=>sm(.02,-.08,z));
  const us=[0,.014,...range(16,.05,.95),.986,1],vs=edged(9,0,.075);K.wrap(us,vs,{a0,a1,yT,yB:hem,g:G},{out:(u,v)=>v>.925?RED:WH,lin:RED,trim:RED,w:wH,th:.014,sh:(u,v)=>1-.1*v});
  // 返した襟(裏地の朱が見える太い線):左の前端→首の後ろ→右脇へ落ちる
  const col=[];for(const v of range(7,.5,.0)){const a=a0(v);col.push([a,L(yT(a),hem(a),v)-.0]);}for(const a of[1.15,1.9,2.6,3.3,3.7,4.05,4.4,4.8,5.3,5.8,6.25])col.push([a,yT(a)-.012]);K.line(G,col,.024,.012,RED,.014,wB);
  // 背の大きな潮位の目盛り:朱の波の弧と、藍の横線
  const M=(p,w,c)=>K.line(G,p,w,.003,c,.009,wH,{noOl:true,seg:4}),mc=PI-.05,my=HY+.225,A=t=>[mc+Math.cos(t)*1.12,my+Math.sin(t)*.165];
  M(range(10,-.1,PI+.1).map(A),.02,RED);M(range(8,.1,PI-.1).map(t=>[mc+Math.cos(t)*.6,my+Math.sin(t)*.085]),.017,RED);
  M(range(4,-1.15,1.15).map(t=>[mc+t,my-.032]),.0135,NV);
  for(const[y,w]of[[-.02,.3],[-.065,.17],[-.11,.3],[-.155,.17]])M([PI-.95,PI-.95+w,PI-.95+w*2].map(a=>[a,HY+y]),.0125,NV);
  // 太い縄帯。結びは左前、端が跳ねる
  const by=HY+.095;K.rope(range(15).slice(0,-1).map(t=>V(...G(t*T2,by,.016+.0))),.03,0xd9a94e,0x9a6a2c,wB,{closed:true,n:36,tw:.7});
  {const p=K.on(.5,by,.045,G);S.prim('hip',new Batch().sph(.046,0xd9a94e,{sz:.75,seg:9,hs:6}),{at:p});K.rope([p.clone(),p.clone().add(V(.03,-.06,.025)),p.clone().add(V(.045,-.17,.02))],.018,0xd9a94e,0x9a6a2c,'hip',{n:8});K.rope([p.clone(),p.clone().add(V(-.035,-.05,.02)),p.clone().add(V(-.04,-.12,.015))],.018,0xd9a94e,0x9a6a2c,'hip',{n:7});}
  // 左の袖:ひじ先までの広い筒袖。裏は朱
  {const s='L',a=J.armL,f=J.foreL,w0=K.wA(s,.5),e=f.y-.055,w=(x,y,z)=>mix(w0(x,y),[['sleeveL',1]],sm(f.y+.02,e,y)*sm(-.02,-.1,z)*.8);
    K.limb(s,[[a.y+.075,.001,.001,-.05,-.004],[a.y+.066,.04,.044,-.035,-.004],[a.y+.036,.062,.068,-.012,-.002],[a.y-.03,.072,.08,.004],[a.y-.12,.076,.094,.01,-.01],[f.y+.02,.08,.114,.014,-.026],[e+.035,.084,.134,.017,-.042],[e+.03,.085,.135,.017,-.042],[e,.086,.138,.018,-.044],[e+.006,.074,.126,.018,-.044],[e+.05,.05,.085,.014,-.03],[e+.08,.02,.02,.01,-.02]],j=>j===7||j===8?RED:j>8?0xc73a20:WH,w,14);}
  // 抜いた右袖:腰の右後ろから、裾より長く垂れる。口が開いて朱がのぞく
  {const t=J.tail,q=Math.hypot(t.x,t.z),ox=t.x/q,oz=t.z/q,tx=-oz,tz=ox,Y=t.y;const rows=[[-.0,.01,.01],[-.02,.058,.03],[-.1,.075,.036],[-.22,.098,.04],[-.33,.12,.044],[-.335,.121,.045],[-.385,.13,.05],[-.38,.112,.034],[-.28,.07,.012]],m=rows.length-1,w=(x,y)=>{const k=sm(Y+.03,Y-.07,y);return[['tail',k],['hip',1-k]];};
    S.grid(12,m,(u,v)=>{const r=rows[Math.round(v*m)],g=(u-.5)*T2,d=Math.max(0,-r[0]),x=r[1]*Math.sin(g)*-1,z=r[2]*Math.cos(g)+.055+d*.5-(d>.1?.02*Math.cos(x*30)*d*3:0);return[t.x+tx*x+ox*z,Y+r[0]-x*.35*cl(d*3),t.z+tz*x+oz*z];},(u,v)=>{const j=Math.floor(v*m);return j>=5?RED:j===3?WH:WH;},w);}
}

// ======================== ソヨ: 余り袖の小台風 ========================
const OR=0xff7a45,YE=0xffd257,TE=0x3fb8b5;
function soyo(S,C){const K=kit(S,C),{J,HY,SH,top,bp,wB,W,D,hand,foot,neckSkin}=C;
  neckSkin();K.torso(y=>y>top-.02?C.o.skin:y>HY+.06?0xfff3dc:YE);
  for(const s of['L','R']){const k=J['shin'+s].y,n=J['foot'+s].y;K.leg(s,[[HY+.0,.07,.08,0],[HY-.1,.086,.084,.004],[k+.05,.094,.094,.006],[k-.01,.09,.092,.004],[k-.045,.06,.062,0],[k-.055,.05,.052,0],[k-.075,.052,.054,0],[k-.08,.036,.038,-.002],[k-.13,.037,.041,-.005],[n+.03,.029,.031,0],[n,.028,.03,0]],j=>j<4?YE:j<7?TE:C.o.skin);foot(s);}
  // てるてる坊主の羽織:肩からそのまま広がる。前は斜めに合わせ、裾がひるがえる
  const yb=HY-.12,G0=K.shell([[top-.02,.06,.06,0],[top-.05,SH*.86,.078,0],[top-.09,SH*1.06,.098,0],[top-.16,SH*1.12,.118,0],[HY+.12,.142,.142,0],[HY,.168,.186,-.008],[yb,.205,.236,-.02],[yb-.08,.215,.25,-.03]]),G=(a,y,l=0)=>{const t=sm(HY+.2,yb,y);return G0(a,y,l+.014*t*Math.cos(a*5+.5));};
  const a0=v=>row([[0,.5],[.35,-.12],[.6,-.1],[1,.5]],v)[1],a1=v=>T2-row([[0,.5],[.35,.12],[.6,-.02],[1,.3]],v)[1],yB=a=>yb-.05*sm(1.8,3.1,a)*sm(4.5,3.1,a)+.03*Math.cos(a*2+.8);
  K.wrap(edged(18,.02,.02),edged(8,0,.12),{a0,a1,yT:top-.028,yB,g:G},{out:(u,v)=>v>.88?YE:OR,lin:TE,trim:YE,w:wB,th:.014,sh:(u,v)=>1-.1*v});
  // 太い襟
  {const p=[];for(const v of range(5,.42,0)){const a=a0(v);p.push([a,L(top-.028,yB(a),v)]);}for(const a of[1,1.7,2.5,PI,3.8,4.6,5.3])p.push([a,top-.03,.026]);for(const v of range(5,0,.4)){const a=a1(v);p.push([a,L(top-.028,yB(a),v)]);}K.line(G,p,.021,.011,YE,.012);}
  // 前の大きな留め
  S.prim('spine',new Batch().sph(.026,TE,{sz:.6,seg:10,hs:6}).sph(.011,0xfff3dc,{z:.014,seg:6,hs:4}),{at:K.on(-.1,HY+.135,.022,G)});
  // 余り袖:手の先まで隠して、三角に広がる
  for(const s of['L','R']){const a=J['arm'+s],f=J['fore'+s],h=J['hand'+s],w0=K.wA(s,.5),e=h.y-.2,w=(x,y,z)=>mix(w0(x,y),[['sleeve'+s,1]],sm(h.y+.05,h.y-.1,y)*.9);K.limb(s,[[f.y-.17,.001,.001],[f.y-.173,.024,.026],[h.y,.024,.026],[h.y-.01,.01,.01]],C.o.skin,w0,8);hand(s);
    K.limb(s,[[a.y+.05,.001,.001,-.03],[a.y+.042,.034,.04,-.02],[a.y+.018,.054,.056,.004],[a.y-.06,.062,.066,.02],[f.y+.03,.07,.078,.036],[f.y-.08,.08,.094,.052,-.004],[h.y+.02,.09,.11,.068,-.01],[h.y-.08,.102,.126,.082,-.016],[e+.07,.108,.135,.088,-.019],[e+.065,.109,.137,.089,-.019],[e,.118,.148,.098,-.022],[e+.006,.104,.134,.098,-.022],[e+.1,.08,.1,.08,-.016],[h.y-.06,.04,.05,.06,-.01]],j=>j===8||j===9||j===10?YE:j>9?TE:OR,w,12);}
  // 背の大きな結び目:左右で大きさの違う輪と、揺れる端
  {const p=K.on(PI,HY+.16,.03,G);const loop=(sx,k,r)=>S.grid(8,7,(u,v)=>{const q=(u-.5)*T2,b=Math.sin(Math.pow(v,.8)*PI),x=v*.15*k,y=Math.sin(q)*.062*k*b,z=Math.cos(q)*.034*b-.012;return[p.x+sx*(x*Math.cos(r)-y*Math.sin(r)),p.y+x*Math.sin(r)+y*Math.cos(r),p.z-z*sx*-1*0-z*1+0-.01];},YE,'spine',{flip:sx>0});
    loop(1,1.15,.5);loop(-1,.9,.25);S.prim('spine',new Batch().sph(.036,TE,{sz:.8,seg:9,hs:6}),{at:p.clone().add(V(0,0,-.018))});
    for(const[x,l,w]of[[.035,.24,.034],[-.045,.17,.03]])K.band(range(4).map(t=>[p.clone().add(V(x*(1+t*1.8),-.02-l*t,-.022-.035*t)),V(0,.1,-1),w*(.6+.6*t),[['tail',cl(t*1.4)],['spine',1-cl(t*1.4)]]]),.006,(u,v)=>v>.72?TE:YE);}
  // 首の貝3つ
  {const b=new Batch(),c=J.chest;for(const i of[-1,0,1]){const p=K.on(i*.42,top-.075-.022*(1-Math.abs(i)),.035,G);b.sph(i?.024:.031,0xfff7ea,{x:p.x-c.x,y:p.y-c.y,z:p.z-c.z,sz:.55,seg:8,hs:5}).box(.004,i?.026:.034,.004,0xd98a72,{x:p.x-c.x,y:p.y-c.y,z:p.z-c.z+(i?.0095:.0125)});}S.prim('chest',b,{noOl:true});}
}

// ======================== ハマネ: 饅頭ばあちゃん ========================
const MU=0x7c82cc,MUD=0x565ca6,CR=0xfff3dc,CO=0xe0604e;
function hamane(S,C){const K=kit(S,C),{J,HY,SH,top,bp,wB,W,D,hand,foot,neckSkin}=C;
  neckSkin();K.torso(y=>y>top-.02?C.o.skin:y>HY+.05?CR:MUD);
  // 提灯もんぺ
  for(const s of['L','R']){const k=J['shin'+s].y,n=J['foot'+s].y,h=HY-n;K.leg(s,[[HY+.0,.08,.09,0],[HY-h*.2,.115,.118,0],[HY-h*.42,.136,.138,.004],[HY-h*.62,.13,.132,.002],[HY-h*.78,.086,.09,0],[HY-h*.84,.05,.054,0],[HY-h*.92,.054,.058,0],[n+.01,.044,.048,0]],j=>j>4?CR:j===3?0x4c5296:MUD);foot(s);}
  // 丸い綿入れ:横に3段ふくらむ。前は開いて朱の裏地がのぞく
  const yb=HY-.055,R=[[top+.0,.1,.1,.0],[top-.03,.135,.125,.0],[top-.09,.186,.16,.004],[top-.18,.226,.178,.026],[HY+.14,.25,.19,.036],[HY+.05,.25,.19,.036],[yb,.226,.176,.03]],G0=K.shell(R),H=top-yb,G=(a,y,l=0)=>G0(a,y,l+.03*Math.sqrt(Math.abs(Math.sin((top-.0-y)/H*PI*3)))-.02);
  const a0=v=>row([[0,.55],[.3,.2],[.7,.16],[1,.42]],v)[1],a1=v=>T2-row([[0,.55],[.3,.2],[.7,.16],[1,.42]],v)[1];
  K.wrap(edged(18,.02,.02),range(12),{a0,a1,yT:top-.004,yB:yb,g:G},{out:(u,v)=>v>.94?CO:MU,lin:CO,trim:CO,w:wB,th:.026,sh:(u,v)=>.62+.38*Math.sqrt(Math.abs(Math.sin(v*PI*3)))});
  // ふっくらした朱の襟
  {const p=[];for(const v of range(6,.72,0))p.push([a0(v),L(top,yb,v)]);for(const a of[1,1.7,2.4,PI,3.9,4.6,5.3])p.push([a,top-.0,.034]);for(const v of range(6,0,.72))p.push([a1(v),L(top,yb,v)]);K.line(G,p,.026,.02,CO,.014);}
  // 腕:綿の袖
  for(const s of['L','R']){const a=J['arm'+s],f=J['fore'+s],h=J['hand'+s],e=h.y+.035;K.limb(s,[[a.y+.05,.001,.001,-.03],[a.y+.04,.04,.045,-.012],[a.y+.0,.062,.068,.012],[a.y-.06,.07,.075,.016],[a.y-.12,.06,.066,.012],[f.y+.05,.07,.076,.012],[f.y-.01,.072,.078,.01],[f.y-.07,.06,.066,.006],[e+.05,.064,.07,.002],[e+.03,.064,.07],[e,.058,.064],[e+.004,.04,.044],[e+.04,.02,.02]],j=>j>=9?CO:MU,K.wA(s));hand(s);}
  // 前掛けと、干し芋の入ったポケット
  const ga=(a,y,l=0)=>G(a,Math.max(y,yb),l+.03+Math.max(0,yb-y)*.25).map((q,i)=>i===1?y:q),yt=HY+.12,yB=HY-.16;K.belt(yt,.018,.042,CO,G,20);
  K.wrap(edged(10,.05,.05),edged(6,0,.1),{a0:-.62,a1:.62,yT:yt,yB:a=>yB+.03*a*a,g:ga},{out:CR,lin:0xe9d3ae,trim:CO,w:wB,th:.008});
  K.wrap(range(6),range(3),{a0:-.36,a1:.3,yT:HY+.035,yB:HY-.075,g:ga,l:()=>.016},{out:0xf2b98a,trim:MUD,w:wB,th:.012});
  {const p=K.on(-.03,HY+.045,.04,ga);S.prim('hip',new Batch().box(.026,.075,.014,0xffa63d,{x:-.034,rz:.22}).box(.028,.09,.014,0xf28c28,{x:.002,y:.008,rz:-.08}).box(.024,.066,.014,0xffb552,{x:.036,rz:-.3}),{at:p});}
  // 腰の木札3枚
  {const p=K.on(1.12,HY+.08,.05,G),b=new Batch().sph(.02,CO,{seg:7,hs:5});for(let i=0;i<3;i++)b.box(.04,.09,.01,[0xd9a765,0xc48d4c,0xe6bd82][i],{x:-.036+i*.036,y:-.07-.012*(i%2),z:.008*i,rz:(i-1)*.2}).box(.02,.008,.012,CO,{x:-.036+i*.036-(i-1)*.004,y:-.05-.012*(i%2),z:.008*i+.001});S.prim('hip',b,{at:p});}
}

// ======================== クガ: 岩の体 ========================
const CH=0x3a3036,CHD=0x241c22,LE=0xb4472c,EM=0xff8a3a,IR=0x66707c,IRD=0x434b57;
function kuga(S,C){const K=kit(S,C),{J,HY,SH,top,bp,wB,W,D,hand,foot,neckSkin}=C;
  neckSkin();K.torso((y,a)=>y>top-.05?C.o.skin:y<HY+.06?0x51444a:CH,HY-.07);
  // 胴着:高い襟、前は斜めの合わせ
  K.line(bp,[[-.75,top-.045],[-.45,top-.09],[-.1,top-.15],[.05,top-.175]],.02,.008,EM,.007);K.line(bp,[[.75,top-.045],[.5,top-.08],[.2,top-.12],[-.02,top-.15]],.02,.008,EM,.004);
  K.line(bp,[.75,1.4,2.2,PI,4.08,4.88,5.53].map(a=>[a,top-.04]),.024,.01,EM,.008);
  // もんぺ風の太い股引と、鉄を打った革の脛当て
  for(const s of['L','R']){const k=J['shin'+s].y,n=J['foot'+s].y;K.leg(s,[[HY+.0,.1,.115,0],[HY-.12,.115,.122,0],[k+.1,.108,.114,.006],[k+.0,.1,.104,.006],[k-.05,.075,.08,0],[k-.055,.084,.09,0],[k-.09,.086,.093,-.004],[k-.18,.076,.084,-.01],[n+.06,.06,.064,-.002],[n+.0,.058,.062,0]],j=>j<4?0x51444a:j===4||j===5?EM:j===7?0x7e3524:LE);
    S.prim('shin'+s,new Batch().sph(.05,IR,{y:-.02,z:.085,sy:1.25,sz:.45,seg:10,hs:6}));foot(s);}
  // 腕:左は素肌に黒い巻き布、右はひじまでの大きな籠手
  K.arm('L',C.o.skin,1.5,{mus:1});K.arm('R',C.o.skin,1.5,{mus:1});
  {const h=J.handL;K.limb('L',[[h.y+.1,.04,.042],[h.y+.095,.057,.06],[h.y+.05,.053,.056],[h.y+.005,.05,.053],[h.y-.0,.02,.02]],j=>j===2?EM:CHD,K.wA('L'));hand('L');}
  {const h=J.handR,f=J.foreR;K.limb('R',[[f.y+.0,.05,.05],[f.y+.035,.098,.104],[f.y+.028,.103,.11],[f.y-.005,.092,.098],[f.y-.01,.088,.094],[f.y-.075,.08,.086],[f.y-.08,.086,.092],[f.y-.115,.082,.088],[f.y-.12,.076,.081],[h.y+.02,.068,.072],[h.y-.015,.066,.07],[h.y-.02,.03,.03]],j=>j<2?EM:j===6||j===7?IR:j>9?EM:LE,K.wA('R'),14);hand('R',0x8c3a26,1.22);
    const b=new Batch();for(let i=0;i<3;i++)b.sph(.014,IR,{x:-.088+i*.005,y:-.035-i*.055,z:.03,seg:6,hs:4});S.prim('foreR',b,{noOl:true});}
  // 左肩の鉄の肩当て:3枚重ね。縁は熾火色
  {const A=J.armL,w=(x,y,z)=>[['chest',.35],['armL',.65]];for(let i=2;i>=0;i--){const r=.112+.016*i,y0=A.y+.085-.062*i,tl=-.32-.2*i;K.cloth(range(10),[0,.35,.7,.88,1],(u,v)=>{const q=L(-1.95,1.95,u),R=r*(i?1:Math.sin(L(.12,1,v)*PI/2)),x=Math.cos(q)*R*1.02,z=Math.sin(-q)*R*1.12,y=y0-(i?.095*v:.11*(1-Math.cos(v*PI/2)))-.02*Math.cos(q)*v;return[A.x+.004+x+.012*i+.02*v,y+x*.12,z];},{out:(u,v)=>v>.88?EM:i%2?IRD:IR,lin:CHD,trim:EM,w,th:.012});}
    S.prim('armL',new Batch().sph(.018,EM,{x:.075,y:.075,z:.0,seg:7,hs:5}));K.line(bp,[[.9,top-.08],[.55,top-.14],[.1,top-.2],[-.45,HY+.3],[-1.1,HY+.22],[-1.9,HY+.24],[-2.7,HY+.32],[-3.4,HY+.4],[-4.3,top-.1],[-4.9,top-.07]].map(q=>q),.017,.007,0x7e3524,.016);}
  // 幅広の帯と鉄の留め具
  K.belt(HY+.1,.052,.018,LE,bp,20);K.belt(HY+.1,.016,.026,CHD,bp,20);S.prim('hip',new Batch().cyl(.062,.062,.02,IR,{rx:PI/2,seg:8}).cyl(.034,.034,.028,EM,{rx:PI/2,seg:8}),{at:K.on(0,HY+.1,.03)});
  // 左右に割れた厚革の前掛け:外へ反って炎のように開く。裏は橙
  const kn=J.shinL.y,g=K.shell([[HY+.09,.168,.128,.004],[HY-.05,.2,.16,.004],[HY-.2,.235,.185,.01],[kn,.275,.205,.012],[kn-.2,.34,.24,.012]]);
  for(const d of[1,-1]){const yB=a=>{const t=Math.abs(a);return kn-.02+.2*Math.pow(t,1.2)*0-(.21*sm(.15,.8,t)-.26*sm(.85,1.5,t));};K.wrap(edged(6,.06,.06),edged(6,0,.07),d>0?{a0:v=>.05+.2*v*v,a1:v=>1.42+.12*v,yT:HY+.075,yB,g}:{a0:v=>-1.42-.12*v,a1:v=>-.05-.2*v*v,yT:HY+.075,yB,g},{out:(u,v)=>v>.93||u<.06||u>.94?EM:LE,lin:EM,trim:EM,w:wB,th:.02,sh:(u,v)=>1-.22*v*v});
    const b=new Batch();for(const y of[HY-.02,HY-.12])for(const a of[.35,1.05]){const p=K.on(d*a,y,.016,g);b.sph(.013,IR,{x:p.x,y:p.y-HY,z:p.z,seg:6,hs:4});}S.prim('hip',b,{noOl:true});}
  // 音叉の鉄飾り
  {const p=K.on(0,top-.155,.03);S.prim('chest',new Batch().geo(new THREE.TorusGeometry(.027,.0085,5,10,PI),0xc9d2da,{rz:PI,y:0}).capsule(.0085,.06,0xc9d2da,{x:-.027,y:.032,seg:5,cs:2}).capsule(.0085,.06,0xc9d2da,{x:.027,y:.032,seg:5,cs:2}).capsule(.0085,.05,0xc9d2da,{y:-.055,seg:5,cs:2}).sph(.014,EM,{y:-.09,seg:7,hs:5}),{at:p});}
}

// ======================== トモリ: 夜をひとりで支える灯 ========================
const NI=0x24396f,NID=0x18244c,SN=0xdce6ea,LT=0xffc94a;
function tomori(S,C){const K=kit(S,C),{J,HY,SH,top,bp,wB,W,D,hand,foot,neckSkin}=C,n=J.footL.y,kn=J.shinL.y;
  neckSkin();K.torso(y=>y>top-.01?C.o.skin:SN);
  for(const s of['L','R']){const k=kn;K.leg(s,[[HY,.066,.08,0],[HY-.2,.062,.07,.002],[k,.048,.052,.004],[k-.05,.05,.055,0],[k-.055,.056,.06,-.002],[k-.16,.053,.058,-.008],[n+.05,.042,.046,0],[n,.04,.044,0]],j=>j<3?NID:j===3?LT:SN);foot(s);}
  // 長外套:肩から細く落ち、前は膝で斜めに切れ、後ろは2枚が長く割れて開く
  const G0=K.shell([[top-.03,.07,.064,0],[top-.055,SH*.84,.078,-.004],[top-.085,SH*1.08,.09,-.004],[top-.15,SH*1.08,.1,0],[HY+.24,.115,.092,0],[HY+.14,.11,.09,0],[HY,.138,.116,-.004],[HY-.25,.165,.14,-.012],[kn,.19,.165,-.03],[n+.02,.24,.23,-.085]]),G=(a,y,l=0)=>G0(a,y,l+.012*sm(HY+.05,HY-.3,y)*Math.cos(a*5));
  const wC=K.back((x,y,z)=>sm(.03,-.07,z)),ed=v=>row([[0,.75],[.18,.35],[.4,-.55],[.5,-.5],[1,.95]],v)[1];
  const bk=a=>{const b=Math.abs(a-PI);return row([[0,HY-.0],[.16,kn+.1],[.5,n-.0],[.8,n+.03],[1.25,kn+.0],[1.9,kn+.08],[2.6,kn+.14],[3.6,kn+.16]],b)[1];};
  const spl=(a,y,l)=>{const p=G(a,y,l),b=a-PI,t=sm(HY-.1,n,y);p[0]+=(b>0?-1:1)*.06*t*sm(1.4,.3,Math.abs(b));return p;};
  K.wrap([0,.014,...range(20,.05,.95),.986,1],edged(12,0,.035),{a0:ed,a1:v=>T2-row([[0,.75],[.18,.4],[.4,.2],[.5,.1],[1,.8]],v)[1],yT:top-.034,yB:bk,g:spl},{out:(u,v)=>v>.97?LT:NI,lin:LT,trim:LT,w:wC,th:.01,sh:(u,v)=>1-.12*v});
  // 前の合わせの線(灯の黄)
  {const p=[];for(const v of range(9,.02,.47)){const a=ed(v);p.push([a,L(top-.034,bk(a),v)]);}K.line(spl,p,.011,.006,LT,.01);}
  // 高い襟:前が開いた、花びらのような立ち襟
  K.cloth(edged(14,.05,.05),edged(3,0,.18),(u,v)=>{const a=L(.42,T2-.42,u),t=1-v,b=sm(.4,1.6,Math.min(a,T2-a)),r=.066+.034*t*b+.006;return[r*Math.sin(a)*1.02,top-.06+t*(.055+.06*b),r*Math.cos(a)-.004-.012*t*b];},{out:(u,v)=>v<.0?LT:NI,lin:LT,trim:LT,w:(x,y)=>[['chest',.8],['neck',.2]],th:.008});
  // 首巻き:あごの下まで。端は背へ長く流れる
  S.grid(18,7,(u,v)=>{const a=(u-.5)*T2,b=Math.sin(v*PI)*.03+.004*Math.cos(a*4+v*5);return[(.056+b)*Math.sin(a),top+.045-.095*v-.012*Math.cos(a+.6),(.054+b)*Math.cos(a)+.006];},SN,()=>[['neck',.5],['chest',.5]]);
  K.band(range(7).map(t=>{const y=top-.03-.6*t,p=G(PI+.5+.1*Math.sin(t*5),y,.03+.02*t);return[V(...p),V(-.35,.1,-1),.034+.022*t,wC(...p)];}),.007,(u,v)=>v>.72?LT:SN);
  // 細い帯と湯呑み2つ
  K.belt(HY+.12,.022,.01,SN,G,18);{const p=K.on(-.62,HY+.085,.035,G),q=K.on(-1.1,HY+.06,.04,G);for(const[a,c]of[[p,0xeef4f4],[q,0x8fb7c4]])S.prim('hip',new Batch().cyl(.034,.026,.056,c,{seg:10,y:-.03}).cyl(.029,.029,.004,0x2a3a5a,{seg:10,y:-.001}).cyl(.0345,.033,.01,NI,{seg:10,y:-.022}).capsule(.004,.05,LT,{y:.015,seg:4,cs:2}),{at:a});}
  // 広い袖:手首から後ろへ三角に垂れる。内側は灯の黄
  for(const s of['L','R']){const a=J['arm'+s],f=J['fore'+s],h=J['hand'+s],e=h.y+.02,w0=K.wA(s,.5),w=(x,y,z)=>mix(w0(x,y),[['sleeve'+s,1]],sm(f.y+.06,f.y-.12,y)*sm(-.02,-.15,z)*.85);K.arm(s,SN,.7);
    K.limb(s,[[a.y+.05,.001,.001,-.03],[a.y+.042,.03,.036,-.02],[a.y+.016,.046,.054,-.006],[a.y-.06,.05,.06,.002,-.002],[f.y+.05,.052,.074,.005,-.016],[f.y-.03,.054,.112,.004,-.05],[f.y-.11,.056,.156,.004,-.09],[e+.02,.058,.2,.004,-.13],[e+.015,.058,.203,.004,-.133],[e-.01,.06,.212,.004,-.142],[e-.006,.048,.198,.004,-.142],[e+.09,.05,.13,.014,-.08],[f.y+.0,.034,.05,.006,-.02]],j=>j===8?LT:j>8?(j===11?0xe09a28:LT):NI,w,14);hand(s);}
}

// ======================== ガンジ: 海を止めた男 ========================
const IN=0x26345a,IND=0x18213c,SR=0xb5382a,GO=0xd8b45a,BD=0x7d8fa0,BD2=0x5f7186;
function ganji(S,C){const K=kit(S,C),{J,HY,SH,top,bp,wB,W,D,hand,foot,neckSkin}=C,n=J.footL.y,kn=J.shinL.y,bare=C.fig.o.mantle===null||!!C.fig.o.battle;
  neckSkin();K.torso((y,a)=>y>top-.02?C.o.skin:y>HY+.05?0x3a4566:0x2f3a5c);
  // 胸元の合わせ
  K.line(bp,[[-.8,top-.05],[-.45,top-.1],[-.1,top-.17],[.2,HY+.26],[.4,HY+.18]],.02,.008,0xe6dcc4,.007);K.line(bp,[[.8,top-.05],[.45,top-.1],[.12,top-.16],[0,top-.19]],.02,.008,0xe6dcc4,.004);
  for(const s of['L','R']){const k=kn;K.leg(s,[[HY+.0,.1,.115,0],[HY-.15,.112,.118,0],[k+.08,.108,.112,.004],[k-.02,.098,.102,.004],[k-.06,.07,.075,0],[k-.065,.078,.084,-.002],[k-.14,.08,.088,-.008],[k-.22,.07,.077,-.008],[n+.05,.057,.062,0],[n,.055,.06,0]],j=>j<4?0x2f3a5c:j===4||j===5?GO:0x4a5878);
    K.cords(s,k-.09,n+.04,2,SR,.008);foot(s);}
  // 重い外套:前は大きく開いて脚を見せ、裾へ末広がり。裏は朱
  const yb=n+.05,G0=K.shell([[top-.03,.085,.07,0],[top-.055,SH*.86,.09,-.006],[top-.085,SH*1.12,.112,-.004],[top-.15,SH*1.14,.13,.002],[HY+.24,.196,.142,.002],[HY+.1,.196,.142,0],[HY-.1,.232,.175,-.01],[kn,.29,.25,-.065],[yb,.355,.315,-.125]]),G=(a,y,l=0)=>G0(a,y,l+.02*sm(HY,HY-.35,y)*Math.cos(a*5+.4));
  const op=[[0,.72],[.12,.6],[.3,.5],[.42,.52],[1,1.02]],a0=v=>row(op,v)[1],a1=v=>T2-row(op,v)[1],wC=(q=>(x,y,z)=>mix(q(x,y,z),[['hip',1]],.3*sm(HY,HY-.2,y)*sm(-.06,.08,z)))(K.back((x,y,z)=>sm(.1,-.13,z)*L(1,.8,sm(kn+.1,kn-.15,y)))),hem=a=>yb+.03*Math.cos(a*3)+.05*sm(1.3,.8,Math.min(a,T2-a));
  const wet=u=>.03*Math.sin(u*25)+.02*Math.sin(u*13+1),vs=[0,.07,.15,.25,.36,.47,.58,.68,.74,.765,.87,1],wv=(u,v)=>v+wet(u)*sm(.45,.74,v)*sm(1,.77,v);
  K.cloth([0,.022,...range(16,.06,.94),.978,1],vs,(u,v)=>{const q=wv(u,v),a=L(a0(q),a1(q),u);return G(a,L(top-.034,hem(a),q));},{out:(u,v)=>u<.022||u>.978?SR:v>.766?IND:v>.74?0xa9bccb:IN,lin:SR,trim:SR,w:wC,th:.018,sh:(u,v)=>1-.08*v});
  // 折り返した朱の大襟
  for(const d of[1,-1]){const p=range(8,.03,.42).map(v=>{const a=row(op,v)[1]+.1;return[d*a,L(top-.034,yb,v),.018+.03*Math.sin(cl(v/.42)*PI)];});K.line(G,p,.03,.01,SR,.014);}
  K.line(G,[.78,1.4,2.2,PI,4.08,4.88,5.5].map(a=>[a,top-.036]),.034,.014,SR,.012);
  // 幅広の帯・金の紐
  K.belt(HY+.12,.055,.012,SR,bp,20);K.belt(HY+.12,.014,.022,GO,bp,20);S.prim('hip',new Batch().sph(.03,GO,{sz:.7,seg:8,hs:6}).capsule(.011,.13,GO,{x:-.02,y:-.09,rz:-.12,seg:6,cs:2}).capsule(.011,.1,GO,{x:.022,y:-.075,rz:.16,seg:6,cs:2}),{at:K.on(.12,HY+.12,.03)});
  // 潮堰の大鍵1本と小鍵
  {const p=K.on(-.4,HY+.06,.055),b=new Batch().geo(new THREE.TorusGeometry(.036,.008,5,10),IRD,{y:.0}).geo(new THREE.TorusGeometry(.034,.012,5,8),GO,{y:-.062}).cyl(.012,.012,.2,GO,{y:-.19,seg:6}).box(.062,.024,.014,GO,{x:-.03,y:-.27}).box(.044,.022,.014,GO,{x:-.022,y:-.232}).box(.012,.11,.008,IR,{x:.036,y:-.075,rz:.3}).box(.012,.095,.008,IRD,{x:.055,y:-.055,rz:.55});S.prim('hip',b,{at:p});}
  // 腕:太い袖と、朱の大きな折り返し
  for(const s of['L','R']){const a=J['arm'+s],f=J['fore'+s],h=J['hand'+s],e=h.y+.03;K.limb(s,[[a.y+.06,.001,.001,-.04],[a.y+.05,.045,.05,-.02],[a.y+.015,.07,.076,-.004],[a.y-.05,.078,.085,.002],[f.y+.04,.07,.077,.002],[f.y-.04,.072,.08,.002],[f.y-.085,.072,.08,.002],[f.y-.09,.088,.098,.002],[e+.012,.098,.11,.002,-.004],[e,.098,.11,.002,-.004],[e+.004,.08,.09,.002,-.004],[e+.05,.045,.05]],j=>j===8?GO:j>8?0x7e241b:j>5?SR:IN,K.wA(s));hand(s);}
  // 堰板の肩:厚い板を重ね、鉄の帯で留める。左3枚・右1枚(決戦では右が落ち、左は残る)
  const plank=(s,i,N)=>{const d=s==='L'?1:-1,A=J['arm'+s],AX=Math.abs(A.x),w=()=>[['chest',.62],['arm'+s,.38]],g=N>1,len=g?.215+.03*i:.17,x0=AX-.09+.1*i,y0=A.y+(g?.155:.13)-.09*i,ti=.36+.19*i,hw=g?.108:.082,cs=Math.cos(ti),sn=Math.sin(ti);
    K.cloth(d>0?[0,.14,.18,.5,.82,.86,1]:[0,.14,.18,.5,.82,.86,1],[0,.1,.5,.9,1],(u,v)=>{const z=(u-.5)*2*len*(d>0?-1:1),q=v*2-1,b=.05*(z/len)*(z/len),t=q*hw;return[d*(x0+hw*cs+t*cs-b*.5),y0-hw*sn-t*sn-b,z+.004*i];},{out:(u,v)=>(u>.14&&u<.18)||(u>.82&&u<.86)?GO:v>.9||v<.1?0xb9c8d2:i%2?BD2:BD,lin:0x3c4a5c,trim:i%2?0x4b5a6d:0x667a8d,w,th:.036});
    const b=new Batch();for(const z of[-.66,.66])b.sph(.016,GO,{x:d*(x0+hw*cs+.02*sn),y:y0-hw*sn+.018*cs-.022,z:z*len,sy:.6,seg:6,hs:4});S.prim(w(),b,{at:V(0,0,0)});};
  for(let i=2;i>=0;i--)plank('L',i,3);if(!bare)plank('R',0,1);
}
/** base:体つきの上書き(色は cast.js の skin だけ使う) torso(R,…):胴の断面の作り替え dress:着せる */
export const OUTFITS={
  tose:{base:{coat:0,feet:'waraji',tabi:WH,sole:0xc9964a,strap:RED},dress:tose},
  soyo:{base:{coat:0,feet:'waraji',tabi:undefined,sole:0xd9a94e,strap:TE},dress:soyo},
  hamane:{base:{coat:0,feet:'waraji',tabi:CR,sole:0xc9964a,strap:CO},dress:hamane},
  kuga:{base:{coat:0,feet:'waraji',tabi:0x4a3a40,sole:CHD,strap:EM},torso:(R,{HY,SH,D})=>{for(const r of R){if(Math.abs(r[0]-HY-.24)<1e-6){r[1]=.148;r[2]=.108;}if(Math.abs(r[0]-HY-.14)<1e-6){r[1]=.134;r[2]=.1;}}},dress:kuga},
  tomori:{base:{coat:0,feet:'waraji',tabi:SN,sole:0x3a4a70,strap:LT},dress:tomori},
  ganji:{base:{coat:0,belly:0,feet:'waraji',tabi:0x4a5878,sole:0x1a2036,strap:SR},torso:(R,{HY})=>{for(const r of R)if(Math.abs(r[0]-HY-.24)<1e-6){r[1]=.17;r[2]=.118;}},dress:ganji}
};
