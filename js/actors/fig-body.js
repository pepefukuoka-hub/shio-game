// 人物の体と服(担当B)。Figure の body(S) として呼ばれる。this は Figure
// 受け取る物: this.o 設定(cast.js) / this.J 骨の位置(立ち姿, Vector3) / this.HY 腰の高さ / this.l1 this.l2 もも・すねの長さ / this.ft 足の大きさ(接地計算と共用。勝手に変えない)
// 残す物: this.bp(角度,高さ,浮き)=>[x,y,z] 胴の表面。角度0が正面 / this.wB(x,y,z)=>重み 胴と裾 / this.strip(点列,…) 胴に沿う帯
// 使える骨: hip spine chest neck head / arm fore hand / leg shin foot(末尾 L・R)
//  揺れる骨: cape→cape2→cape3(chest の子。背の布・外套) / sleeveL sleeveR(fore の子。袖の下がり) / tail(hip の子。腰の前の帯の端・抜いた袖)
//  重みは S.chain('cape',y) か [['foreL',.6],['sleeveL',.4]] のように渡す。袖は腕寄り=fore、下端=sleeve へ増やす
//  骨の置き場所と長さは設定で変えられる: capeSeg(1節の長さ .2) capeAt([x,y,z] chest から) sleeveAt([外,y,z] 肘から) tailAt([x,y,z] hip から)
// 主要6人(o.id)の服は outfits.js。ここには胴の断面・手・足・首と、村人の服だけがある。cast.js の色や apron/mantle などの服の項目は6人には効かない
// 手足: 手首は J.handL、足首は地面から .05。腕の長さは armLen(.88〜1.15)で変える。関節の位置をここで動かさない
// 頭と首の境目は J.neck.y+.045 より上が首。髪・帽子・首巻きより上は fig-head.js の担当。書き方の約束は fig-core.js の先頭
import * as THREE from 'three';
import {Batch,PAL} from '../core/toon.js';
import {L,cl,sm,PI,row,mixHex} from './fig-core.js';
import {OUTFITS} from './outfits.js';
/** 体と服 */
const vivid=c=>{const q=new THREE.Color(c),h={};q.getHSL(h);return q.setHSL(h.h,Math.min(1,h.s*1.22),h.s>.08?Math.min(.9,h.l*1.05):h.l).getHex();};
export function body(S){const O=OUTFITS[this.o.id],vl=this.o.villager,o=O?{...this.o,...O.base}:{...this.o},J=this.J,W=o.wide,D=(1+W)/2,HY=this.HY,SH=J.armL.x,V=(x,y,z)=>new THREE.Vector3(x,y,z),coat=o.coat||0,skirtLen=coat?L(.1,this.l1+this.l2+.0,cl(coat)):.0,hem=HY-skirtLen-.02*(coat>0),bl=o.belly,bu=o.bust;
    if(vl){for(const q of['top','bottom','sash','trim','hem','vest','gaiter'])if(o[q]!==undefined&&o[q]!==null)o[q]=vivid(o[q]);if(o.apron)o.apron={...o.apron,color:vivid(o.apron.color)};}
    // 胴の断面 [上からの距離, 横, 奥, 前へのずれ]
    const top=J.neck.y+.045,R=[[top,.05*W,.05,.0],[top-.03,.066*W,.058,-.004],[top-.055,SH*.72,.07*D,-.006],[top-.085,SH*.98,.082*D,-.004],[top-.13,SH*1.02,.098*D,.002+bu*.006],[top-.21,SH*.93,.1*D+bu*.012,.004+bu*.012],[HY+.24,.128*W+bl*.02,.092*D+bl*.03,.004+bl*.03],[HY+.14,.124*W+bl*.045-bu*.006,.09*D+bl*.05,.004+bl*.05],[HY+.06,.142*W+bl*.03,.104*D+bl*.03,bl*.03],[HY-.03,.158*W+bl*.01,.118*D+bl*.015,bl*.01]];
    if(O?.torso)O.torso(R,{top,HY,SH,W,D});
    if(coat){const f=.02+.05*cl(coat)*(o.flare??1);R.push([HY-.14,.17*W+f*.4,.13*D+f*.45,.0],[Math.min(hem,HY-.15),.17*W+f,.128*D+f*1.1,.0]);}else R.push([HY-.09,.13*W,.1*D,0],[HY-.115,.02,.02,0]);
    const RR=R.map(r=>[-r[0],...r.slice(1)]).sort((a,b)=>a[0]-b[0]),y0=-RR[0][0],y1=-RR[RR.length-1][0];
    // 断面の表と同じ格子で面を作り、上にのせる物も同じ格子から位置を取る(めり込みとちらつきを防ぐ)
    const SEG=24,ys=[];RR.forEach((r,i)=>{if(i){const a=-RR[i-1][0],b=-r[0],n=Math.max(1,Math.ceil((a-b)/.042));for(let j=1;j<=n;j++)ys.push(L(a,b,j/n));}else ys.push(-r[0]);});
    const bp=(a,y,lift=0)=>{const r=row(RR,-y),q=a/(PI*2)*SEG,i=Math.floor(q),t=q-i,A=i/SEG*PI*2,B=(i+1)/SEG*PI*2;return[(r[1]+lift)*L(Math.sin(A),Math.sin(B),t),y,(r[2]+lift)*L(Math.cos(A),Math.cos(B),t)+r[3]];};this.bp=bp;
    const wB=(x,y,z)=>{const c=sm(J.chest.y-.09,J.chest.y+.05,y),s=sm(HY+.03,HY+.13,y),q=[['chest',c],['spine',(1-c)*s]];let h=(1-c)*(1-s);const d=HY-.01-y;if(d>0){const g=sm(0,.16,d),r=sm(-.075*W,.075*W,x),k=sm(J.shinL.y+.12,J.shinL.y-.16,y)*.5;q.push(['legL',h*g*r*(1-k)],['legR',h*g*(1-r)*(1-k)],['shinL',h*g*r*k],['shinR',h*g*(1-r)*k]);h*=1-g;}q.push(['hip',h]);return q;};this.wB=wB;
    const nv=ys.length-1,dark=mixHex(o.top,0x101828,.35),hemC=o.hem??dark,vb=J.chest.y-.02;
    // 襟の線(中心からの角度)。合わせは右前
    const lapel=y=>{const k=cl((top-.03-y)/(top-.03-(HY+.14)));return L(.86,.04,Math.pow(k,.55));};
    // 胴に沿う帯
    const strip=(pts,w,h,col,lift=.004,oo)=>S.tube(pts.map(([a,y,ww,up])=>{const l=lift+(up||0),p=bp(a,y,l),q=bp(a,y,l+.02),e=bp(a,y-.01,l),r=V(q[0]-p[0],0,q[2]-p[2]).normalize();const t=V(e[0]-p[0],e[1]-p[1],e[2]-p[2]).normalize();r.addScaledVector(t,-r.dot(t)).normalize();return{p:V(...p),o:r,w:ww??w,h,k:wB(...p)};}),col,null,{seg:6,...oo});this.strip=strip;
    // 手:大きめのミトン。4本の指はひとかたまりで軽く握り、親指を前に立てる。棒は手の (0,-.05,.02) を z の向きに通る
    const hand=(s,c=o.skin,m=1)=>{const sg=s==='L'?1:-1,q=m*(.9+.1*W)*(o.age==='child'?.92:1)*(o.handS||1)*1.16,h=new Batch().sph(.034,c,{y:-.03,sx:.8,sy:1.12,sz:1.08,seg:9,hs:6,shade:.05}).sph(.033,c,{x:-sg*.007,y:-.071,z:.002,sx:.95,sy:.78,sz:1.2,rz:sg*.35,seg:9,hs:5,shade:.12}).capsule(.0128,.03,c,{x:-sg*.02,y:-.046,z:.034,rx:-.5,rz:-sg*.55,seg:6,cs:2,shade:.05});S.prim('hand'+s,h,{s:q});};
    // 足:足首は地面から.05
    const foot=s=>{const sg=s==='L'?1:-1,N=J['foot'+s],ft=this.ft,g=(x,y,z)=>[x*ft,y,z*ft],fk=o.feet==='bare'?o.skin:o.tabi??PAL.kinari,foot=(e,yA,yB,col,oo)=>S.grid(12,5,(u,v)=>{const t=u*PI*2,cz=Math.cos(t),sx=Math.sin(t),k=Math.sin(L(.18,1,v)*PI/2),w=.036+.008*cz,toe=cz>0?.125:.052,hh=cz>0?1-.45*cz:1;const y=L(yA*hh*(1-.55*(1-Math.cos(L(0,1,v)*1.2))),yB,v);return g(sx*(w+e)*(v<.01?.0:k)+(cz>0?-sg*.006*cz:0),y,(cz*(toe+e)+.012)*(v<.01?.0:k));},col,'foot'+s,{at:N,...oo});
      foot(0,.022,-.04,fk);if(o.feet!=='bare'){S.grid(12,3,(u,v)=>{const t=u*PI*2,cz=Math.cos(t),e=v<.01||v>.99?0:1;return g(Math.sin(t)*(.047+.007*cz)*e,v<.5?-.034:-.05,(cz*(cz>0?.14:.062)+.012)*e);},o.sole??PAL.wara,'foot'+s,{at:N});
        S.prim('foot'+s,new Batch().box(.012,.014,.075,o.strap??PAL.sabi,{x:.02,y:-.002,z:.062,ry:-.45,rx:.32}).box(.012,.014,.075,o.strap??PAL.sabi,{x:-.02,y:-.002,z:.062,ry:.45,rx:.32}).cyl(.041,.043,.014,o.strap??PAL.sabi,{y:.012,seg:10}),{noOl:true});}};
    // 首
    const neckSkin=()=>S.grid(12,4,(u,v)=>{const a=(u-.5)*PI*2,r=.043*(1+(W-1)*.7)*L(.98,1.15,v);return[r*Math.sin(a),L(J.head.y+.035,top-.02,v),r*Math.cos(a)+L(.006,.0,v)];},o.skin,(x,y)=>{const k=sm(J.neck.y,J.head.y,y);return[['neck',1-k*.4],['head',k*.4]];},{noOl:true,sh:(u,v)=>L(.72,.95,v)});
    if(O){O.dress(S,{fig:this,o,J,W,D,HY,SH,top,bp,wB,strip,hand,foot,neckSkin,SEG,ys});return;}
    S.grid(SEG,nv,(u,v)=>bp((u-.5)*PI*2,ys[Math.round(v*nv)]),(u,v)=>{const a=(u-.5)*PI*2,j=Math.floor(v*nv),y=(ys[j]+ys[j+1])/2;if(y>top-.025)return o.skin;if(coat&&j===nv-1)return hemC;return coat?o.top:y<HY+.09?o.bottom:o.top;},wB,{sh:(u,v)=>1-.16*sm(.45,1,v)});
    // 胸元(肌と肌着)。襟の内側にぴったり合わせた一枚
    const yn=[top-.018,...ys.filter(y=>y<top-.022&&y>HY+.125&&Math.abs(y-top+.082)>.006),top-.082,HY+.12].sort((a,b)=>b-a),nn=yn.length-1;S.grid(8,nn,(u,v)=>{const y=yn[Math.round(v*nn)],q=(lapel(y)+.05)*(u-.5)*2;return bp(q,y,.0035);},(u,v)=>yn[Math.floor(v*nn)]>top-.081?o.skin:o.inner,wB,{noOl:true});
    // 襟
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
      hand(s);
      // 脚
      const Lg=J['leg'+s],K=J['shin'+s],N=J['foot'+s],lw=(W-1)*.7+1,x0=Lg.x,wL=(x,y)=>{const d=HY-.01-y,g=sm(0,.16,d),k=sm(K.y+.055,K.y-.055,y),n=0;return[['hip',1-g],['leg'+s,g*(1-k)],['shin'+s,g*k]];};
      const baggy=o.legs==='monpe',bareL=o.legs==='bare',C=bareL?o.skin:o.bottom,tY=coat?Math.min(HY-.02,Math.max(hem+.13,K.y-.1)):HY-.005,rr=[[tY,.001,.001,0]];
      const T=baggy?[[HY,.08,.09,0],[HY-.12,.092,.1,0],[K.y+.06,.09,.094,.004],[K.y-.05,.085,.09,.004],[K.y-.17,.076,.082,-.002],[N.y+.1,.058,.062,-.002],[N.y+.075,.036,.04,-.002],[N.y+.02,.034,.038,0]]:[[HY,.076,.09,0],[HY-.1,.078,.088,0],[HY-.2,.068,.077,.002],[K.y+.05,.055,.06,.004],[K.y,.05,.054,.005],[K.y-.06,.049,.055,-.004],[K.y-.13,.05,.058,-.01],[K.y-.21,.041,.046,-.006],[N.y+.06,.034,.037,-.002],[N.y,.032,.036,0]];const f=bareL?.86:1;
      const TT=T.map(r=>[-r[0],...r.slice(1)]),yy=[tY,tY-.006];for(let y=tY-.05;y>N.y+.015;y-=.045)yy.push(y);yy.push(N.y+.005);
      const pt=(u,y,e=0)=>{const r=row(TT,-y),t=(u-.5)*PI*2;return[x0+(r[1]*f*lw+e)*Math.sin(t),y,(r[2]*f*lw+e)*Math.cos(t)+r[3]];};
      S.grid(11,yy.length-1,(u,v)=>{const j=Math.round(v*(yy.length-1));return j?pt(u,yy[j]):[x0,tY+.01,0];},C,wL,{sh:(u,v)=>1-.12*v});
      if(!bareL&&!baggy&&o.gaiter!==null){const a=K.y-.07,b=N.y+.02;S.grid(11,6,(u,v)=>pt(u,L(a,b,v),v<.01||v>.99?.001:.006),(u,v)=>v<.17?o.trim:o.gaiter,wL);}
      foot(s);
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
    neckSkin();
  }
