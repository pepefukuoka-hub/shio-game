// 人物の体。1人=なめらかに曲がる骨つきメッシュ+輪郭+顔(描画3回、影で+1)。身長約1.55
// 分け方: figure.js=骨・動き・ばね・輪郭・姿勢(担当A) / fig-body.js=体と服 / fig-head.js=頭・髪・帽子 / fig-face.js=顔 / fig-core.js=共通部品 / cast.js=設定
// 骨(32本) root hip spine chest neck head / arm fore hand・leg shin foot(L,R) / 揺れる骨 ties ties2 ties3・hairB hairB2 hairB3・hairL hairR(headの下) cape cape2 cape3(chest) sleeveL sleeveR(fore) tail(hip)
// 揺れる骨は springs() だけが回す。POSES から set('ties',x,0,z) とすると、垂れる向きへの足し算になる
// 外から使える物: new Figure(設定) update express group b(骨) J(骨の位置) o(設定) mesh outline dispose talkT eyeHeight(今の目の高さ・足元から) eyeRest(立ち姿の目の高さ)
import * as THREE from 'three';
import {toonMat,PAL,figRamp} from '../core/toon.js';import {props,BESIDE} from './fig-props.js';
import {L,cl,sm,PI,Skin} from './fig-core.js';
import {body} from './fig-body.js';import {H,headParts} from './fig-head.js';import {makeFace,express,draw,eyeY,MOODS} from './fig-face.js';
export {Skin,MOODS};
// ---- 輪郭線:遠いほど太くして、画面上の太さをそろえる。色はその場所の色を濃くしたもの(髪は髪の、肌は肌の濃い色)
const OLM=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.BackSide,vertexColors:true});
OLM.onBeforeCompile=s=>{s.vertexShader='attribute vec3 oN;\n'+s.vertexShader.replace('#include <begin_vertex>','float od=distance(cameraPosition,modelMatrix[3].xyz);vec3 transformed=position+oN*clamp(od*.0016,.0024,.0145)/length(modelMatrix[0].xyz);');
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','vec3 oc=min(vColor.rgb,vec3(1.));diffuseColor.rgb=diffuse*(oc*oc*.11+oc*.05+vec3(.007,.01,.024));');};
OLM.customProgramCacheKey=()=>'fig-ol2';
// ---- 揺れる骨。x+で後ろ(-z)へなびく。k 硬さ c 減り方 drag 風の受けやすさ g 垂れ下がる強さ lo..hi 前後の限界(体へめり込む側を狭く) zm 左右の限界 i 鎖の何節目か
const spr=(up,o)=>({up,k:90,c:11,drag:1,g:1,lo:-.3,hi:1.3,zm:.7,i:0,...o});
const SPR={ties:spr('head',{hi:1.75,lo:-.35,fast:1,k:80,c:9}),ties2:spr('ties',{k:63,c:8.5,lo:-.6,hi:.9,zm:.5,i:1}),ties3:spr('ties2',{k:44,c:7,lo:-.7,hi:1,zm:.5,i:2}),
  hairB:spr('head',{drag:.5,lo:-.25,hi:1.2,zm:.5}),hairB2:spr('hairB',{k:63,c:8.5,lo:-.25,hi:.7,zm:.4,i:1}),hairB3:spr('hairB2',{k:44,c:7,lo:-.3,hi:.8,zm:.4,i:2}),
  hairL:spr('head',{drag:.4,g:.5,k:120,c:9,lo:-.6,hi:.8,zm:.4}),hairR:spr('head',{drag:.4,g:.5,k:120,c:9,lo:-.6,hi:.8,zm:.4}),
  cape:spr('chest',{drag:.6,k:70,lo:0,hi:1.1,zm:.35}),cape2:spr('cape',{k:50,c:8,lo:-.12,hi:.6,zm:.25,i:1}),cape3:spr('cape2',{k:36,c:6.5,lo:-.2,hi:.7,zm:.25,i:2}),
  sleeveL:spr('foreL',{drag:.5,k:75,c:8,lo:-1.4,hi:1.4,zm:.9}),sleeveR:spr('foreR',{drag:.5,k:75,c:8,lo:-1.4,hi:1.4,zm:.9}),
  tail:spr('hip',{drag:.15,lo:-1,hi:.06,zm:.4,kick:.35})};
const PCH=[['spine','hip'],['chest','spine'],['neck','chest'],['head','neck'],['armL','chest'],['foreL','armL'],['armR','chest'],['foreR','armR']],PQ={hip:new THREE.Quaternion()};for(const[n]of PCH)PQ[n]=new THREE.Quaternion();
const PP={hip:new THREE.Vector3()};for(const[n]of PCH)PP[n]=new THREE.Vector3();
const DV=new THREE.Vector3(),EV=new THREE.Vector3(),IQ=new THREE.Quaternion(),Q1=new THREE.Quaternion(),V1=new THREE.Vector3(),V2=new THREE.Vector3(),V3=new THREE.Vector3(),V4=new THREE.Vector3(),M1=new THREE.Matrix4(),M2=new THREE.Matrix4(),E1=new THREE.Euler();
/** 両手を使う身ぶり。小道具はそばに立てておく */
const STAND=new Set(['fold','think','hipHands','wave','point','plead','flute','bow','crossed']);
/** 人物の設定。どれも省ける。
 * 体: scale 身長 / wide 太さ / sh 肩幅の倍率 / leg 脚の長さ / headS 頭 / belly 腹 / bust / arm 腕の太さ / neck 首の長さ / stoop 背の曲がり0..1 / age:'old'|'child' / female
 * 顔: skin eye(目の色) face:{jaw:細さ0..5, w, len} brow(眉の太さ) lid(まぶたの重さ0..1) nose stubble cheek beard:'full|chin|mustache'(true=full) freckle
 * 髪: hair hairStyle:'bob|short|bun|long|bald|child|topknot|braid|tail' band(鉢巻き色) hat:'kasa|cloth|wrap' hatColor
 * 服: top bottom sash trim(襟) inner coat(丈 0なし .35半纏 1くるぶし) sleeves:'short|long|wide|none' legs:'momohiki|bare|monpe' feet:'waraji|bare' gaiter
 * 大きさ: armLen 腕の長さ(.88〜1.15) handS footS 手足 / 揺れる骨の置き場所: tiesAt tiesSeg hairAt hairSeg hairLAt hairRAt capeAt capeSeg sleeveAt tailAt(各ファイルの先頭に説明)
 *     apron:{color,soot,bib,len} vest:色 mantle:{color,trim,w,len} scarf:色 obi(幅広帯) hem(裾の色) mark(背の目盛り印) beads keys pouch */
export class Figure{
  constructor(o={}){this.o=o={skin:PAL.hada,hair:0x2c3148,top:PAL.ai,bottom:PAL.kinari,sash:PAL.wara,trim:PAL.kinari,inner:PAL.shio,hairStyle:'short',scale:1,wide:1,sh:1,leg:1,headS:1,arm:1,belly:0,bust:o.female&&o.age!=='child'?1:0,neck:1,stoop:0,sleeves:'short',legs:'momohiki',feet:'waraji',gaiter:PAL.aiDark,coat:.35,face:{},brow:1,lid:0,...o};
    const W=o.wide,l=o.leg,sh=.158*W*o.sh,HY=.05+.735*l,nk=.07*o.neck,hS=o.headS,al=o.armLen??1,D=(1+W)/2,at=(q,d,k=1)=>(o[q]||d).map(x=>x*k),hl=at('hairLAt',[.135,.202,-.033],hS),hr=o.hairRAt?at('hairRAt',0,hS):[-hl[0],hl[1],hl[2]],sl=at('sleeveAt',[0,-.16,-.02]),ts=(o.tiesSeg??.16)*hS,bs=(o.hairSeg??.12)*hS,cs=o.capeSeg??.2;this.ft=(o.age==='child'?.9:1)*(.9+.1*W)*(o.footS||1);this.HY=HY;this.l1=.36*l;this.l2=.355*l;
    const bones=[['root',null,0,0,0],['hip','root',0,HY,0],['spine','hip',0,.1,0],['chest','spine',0,.2,0],['neck','chest',0,.2,0],['head','neck',0,nk,.008],
      ['armL','chest',sh,.13,0],['foreL','armL',0,-.24*al,0],['handL','foreL',0,-.23*al,0],['armR','chest',-sh,.13,0],['foreR','armR',0,-.24*al,0],['handR','foreR',0,-.23*al,0],
      ['legL','hip',.078*W,-.02,0],['shinL','legL',0,-this.l1,0],['footL','shinL',0,-this.l2,0],['legR','hip',-.078*W,-.02,0],['shinR','legR',0,-this.l1,0],['footR','shinR',0,-this.l2,0],['tail','hip',...at('tailAt',[.05*W,.13,.1*W])],['ties','head',...at('tiesAt',[0,.2,-.15],hS)],['hairB','head',...at('hairAt',[0,.04,-.13],hS)],
      ['ties2','ties',0,-ts,0],['ties3','ties2',0,-ts,0],['hairB2','hairB',0,-bs,0],['hairB3','hairB2',0,-bs,0],['hairL','head',...hl],['hairR','head',...hr],
      ['cape','chest',...at('capeAt',[0,.12,-.1*D])],['cape2','cape',0,-cs,0],['cape3','cape2',0,-cs,0],['sleeveL','foreL',sl[0],sl[1],sl[2]],['sleeveR','foreR',-sl[0],sl[1],sl[2]],['prop','root',0,0,0]];
    const B={},J={},ix={},list=[];bones.forEach(([n,p,x,y,z],i)=>{const b=new THREE.Bone();b.name=n;b.position.set(x,y,z);B[n]=b;ix[n]=i;list.push(b);if(p)B[p].add(b);J[n]=(p?J[p].clone():new THREE.Vector3()).add(b.position);});
    this.b=B;this.J=J;const S=new Skin(J,ix);this.body(S);this.headParts(S);props(S,o);this.ps=0;
    const[g,g2]=S.build(),mat=toonMat({gradientMap:figRamp}),mesh=new THREE.SkinnedMesh(g,mat),ol=new THREE.SkinnedMesh(g2,OLM),grp=this.group=new THREE.Group();grp.add(B.root);grp.updateMatrixWorld(true);const sk=new THREE.Skeleton(list);mesh.bind(sk);ol.bind(sk);B.prop.scale.setScalar(1e-4);mesh.castShadow=true;mesh.frustumCulled=ol.frustumCulled=false;grp.add(mesh,ol);this.mesh=mesh;this.outline=ol;grp.scale.setScalar(o.scale);
    this.eyeL=(this.headC??.13*hS)+((.5-eyeY(o)/512)*.284-.012)*hS;this.eyeRest=(J.head.y+this.eyeL)*o.scale-(o.stoop||0)*.12*o.scale;this.initSprings();this.makeFace();this.face.material.gradientMap=figRamp;this.mood='';this.blinkT=1+Math.random()*3;this.express('calm');this.phase=0;this.t=Math.random()*9;this.pose={};this.talkT=0;}
  /** anim: {speed(m/s), state, k(0..1進み), air, ...} を毎フレーム渡す。関節は目標へ寄せる。look:左右 lookY:上下 */
  update(dt,a={}){this.t+=dt;const b=this.b,o=this.o,T={},s=a.speed||0,run=cl((s-1.2)/3.8);this.phase+=dt*(s>.1?3.6+s*1.32:0)/Math.sqrt(o.leg*o.scale)*(a.back?-1:1);const p=this.phase,S=Math.sin(p),C=Math.cos(p),br=Math.sin(this.t*1.9);
    const set=(n,x,y=0,z=0)=>{T[n]=[x,y,z];};let hy=0,rate=18,plant=true;
    // 基本: 立つ〜走る
    const w=cl(s/1.3),am=L(.42,.86,run)*w,kn=L(.75,1.75,run)*w,sw=Math.sin(this.t*.55);
    const leg=(n,sn,cn)=>{const f=Math.max(0,-cn),x=sn*am-.16*run*w;set('leg'+n,x-f*.25*run*w,0,n==='L'?.025:-.025);set('shin'+n,f*kn+(.1+.16*run)*w+.03+Math.max(0,sn)*.35*run*w);set('foot'+n,Math.max(0,sn)*.55*w*L(.6,1,run)-Math.max(0,-sn)*.22*w);T['foot'+n].auto=1;};
    leg('L',S,C);leg('R',-S,-C);
    set('armL',-S*am*L(.75,1.05,run)+.04,0,.1+run*.1);set('armR',S*am*L(.75,1.05,run)+.04,0,-.1-run*.1);set('foreL',-.2-run*1.15-Math.max(0,S)*.25*w);set('foreR',-.2-run*1.15-Math.max(0,-S)*.25*w);set('handL',0);set('handR',0);
    set('spine',.02+run*.15+br*.008,S*.09*w,(1-w)*sw*.012);set('chest',br*.02+run*.05,-S*L(.12,.24,run)*w);set('neck',-.02-run*.08);set('head',-run*.1+br*.008,S*.08*w);set('hip',0,S*.1*w,C*.03*w);const hop=run*.05*(1-Math.abs(S));
    const k=a.k||0,POSE=POSES[a.state],lg=T.legL;let R=null;if(!POSE)R=this.gait(T,set,{S,C,w,run,s,p});if(POSE){R=POSE({set,k,t:this.t,a,S,C,T,o,f:this});const r=R;if(r){hy=r.hy??0;if(hy<0)hy*=o.leg;rate=r.rate??rate;plant=r.plant??(r.hy===undefined||r.hy>-.2&&a.state!=='jump');}}
    if(this.extra)this.extra(T,set,dt);
    if(o.stoop&&!['roll','swim','down'].includes(a.state)){const q=o.stoop;T.spine[0]+=q*.42;T.chest[0]+=q*.5;T.neck[0]-=q*.3;T.head[0]-=q*.45;T.armL[0]-=q*.55;T.armR[0]-=q*.55;T.legL[0]-=q*.12;T.legR[0]-=q*.12;T.shinL[0]+=q*.24;T.shinR[0]+=q*.24;}
    if(a.look!==undefined&&T.head){const y=cl(a.look,-1.1,1.1);T.head[1]+=y*.6;T.neck[1]+=y*.25;T.chest[1]+=y*.12;}if(a.lookY)T.head[0]-=cl(a.lookY,-.7,.6);
    // 袖や手が太ももに埋まらないよう体つきで腕を開く
    const op=.05*Math.max(0,o.wide-1)*4+o.belly*.08;T.armL[2]+=op;T.armR[2]-=op;
    // 頭が大きい人は、腕を高く上げたとき頭をよけて開く
    const hw=Math.max(0,.129*o.headS+.029-this.J.armL.x)/.3;if(hw){T.armL[2]+=hw*sm(1.7,2.5,-T.armL[0]);T.armR[2]-=hw*sm(1.7,2.5,-T.armR[0]);}
    this.reach(T,R,a.state);this.pole=R?.pole||null;
    // 足裏を地面へ
    const own=T.legL!==lg;if(plant)for(const n of['L','R'])if(!T['foot'+n]||T['foot'+n].auto){const lift=T['foot'+n]?.[0]||0;T['foot'+n]=[cl(-(T['leg'+n][0]+T['shin'+n][0]+T.hip[0])*(1-Math.min(.85,Math.max(0,n==='L'?-C:C)*w*run*(own?0:1)))+lift*(s>.1&&!own?1:0),-.95,.95),T['foot'+n]?.[1]||0,-(T['leg'+n][2]+T.hip[2])*.85];}
    const e=1-Math.exp(-dt*rate);for(const n in T){if(SPR[n])continue;const q=b[n].rotation,g=T[n];q.x+=(g[0]-q.x)*e;q.y+=(g[1]-q.y)*e;q.z+=(g[2]-q.z)*e;}
    this.springs(dt,s,{T,w,back:a.back});
    // 腰の高さ:立ち姿勢は低い方の足がちょうど地面につくように決める
    const h=b.hip.position;let ty=this.HY+hy;if(plant){let m=0;for(const n of['L','R']){const x=b['leg'+n].rotation.x+b.hip.rotation.x,hz=b.hip.rotation.z,dy=b['leg'+n].position.x*Math.sin(hz),z=b['leg'+n].rotation.z+hz,y=x+b['shin'+n].rotation.x,f=y+b['foot'+n].rotation.x;m=Math.max(m,(this.l1*Math.cos(x)+this.l2*Math.cos(y))*Math.cos(z)+Math.max(.05*Math.cos(f)+.13*this.ft*Math.sin(f),.05*Math.cos(f)-.05*this.ft*Math.sin(f))-dy);}h.x+=((R?.hx||0)-h.x)*e;ty=m+.02+hop*w+br*.002;if(s>.1&&(!POSE||a.state==='carry'))ty=Math.max(ty,this.HY-(.035+.03*run)*o.leg);h.y+=(ty-h.y)*(1-Math.exp(-dt*40));}else{h.y+=(ty-h.y)*e;h.x-=h.x*e;}
    this.placeProp(R,a.state,e);
    this.blinkT-=dt;const bl=this.blinkT<0;if(this.blinkT<-.12)this.blinkT=1.5+Math.random()*4;let mo=0;if(this.talkT>0){this.talkT-=dt;mo=Math.round((.5+.5*Math.sin(this.t*19)*Math.sin(this.t*7.3+1))*2)/2;}
    const sig=(bl?1:0)+mo*10;if(sig!==this.sig){this.sig=sig;this.draw(this.mood,bl,mo);}}
  // ======== 手を物へ届かせる・小道具 ========
  /** 胴と頭の今の位置と向き(倍率前・足元が原点)を PQ と PP に入れる */
  frame(){const b=this.b;PQ.hip.copy(b.hip.quaternion);PP.hip.copy(b.hip.position);for(const[n,p]of PCH){PQ[n].multiplyQuaternions(PQ[p],b[n].quaternion);PP[n].copy(b[n].position).applyQuaternion(PQ[p]).add(PP[p]);}}
  /** 姿勢の中の点を足元基準へ。sp: 省くと足元基準 / 'chest' 'hip' は立ち姿での場所を書けば体と一緒に動く / 'head' は頭の骨から */
  at(p,sp,out){out.set(...p);if(!sp)return out;if(sp!=='head')out.sub(this.J[sp]);return out.applyQuaternion(PQ[sp]).add(PP[sp]);}
  /** 姿勢が返した ik:{L:{p,sp,e},R:…} に手のひらを届かせ、腕の角度へ直す。e:ひじを向ける向き */
  reach(T,R){if(!R?.ik)return;this.frame();const al=this.o.armLen??1,A=.24*al,B=.23*al+.045*(this.o.handS||1);
    for(const n in R.ik){const g=R.ik[n],v=this.at(g.p,g.sp,V1).sub(PP['arm'+n]),d=cl(v.length(),.12,(A+B)*.995),cf=cl((d*d-A*A-B*B)/(2*A*B),-1,1),fi=Math.acos(cf);
      const base=(M,x,z)=>{x.normalize();z.addScaledVector(x,-z.dot(x)).normalize();return M.makeBasis(x,z,V4.crossVectors(x,z));};
      base(M1,V2.set(0,-A-B*cf,B*Math.sin(fi)),V3.set(0,0,-1));V3.set(...(g.e||[n==='L'?1:-1,-.6,-.3]));if(g.sp&&g.sp!=='head')V3.applyQuaternion(PQ[g.sp]);base(M2,v,V3);
      E1.setFromQuaternion(IQ.copy(PQ.chest).invert().multiply(Q1.setFromRotationMatrix(M2.multiply(M1.transpose()))));
      // 同じ向きを表す角度のうち、今の腕に近いものを選ぶ(遠回りしない)
      const c=this.b['arm'+n].rotation,near=(x,y)=>x+2*PI*Math.round((y-x)/(2*PI)),c1=[near(E1.x,c.x),E1.y,near(E1.z,c.z)],c2=[near(E1.x+PI,c.x),PI-E1.y,near(E1.z+PI,c.z)],df=q=>Math.abs(q[0]-c.x)+Math.abs(near(q[1],c.y)-c.y)+Math.abs(q[2]-c.z);
      T['arm'+n]=df(c1)<=df(c2)+.4?c1:c2;T['fore'+n]=[-fi,0,0];T['hand'+n]=g.h||[0,0,0];}}
  /** 小道具を置く。prop:{at 点, y 柄のどこがその点に来るか, up 柄の向き, yaw 柄まわりの回し, sp} */
  placeProp(R,st,e){const o=this.o,q=this.b.prop;if(!o.prop)return;let r=R?.prop;if(!r&&BESIDE[o.prop]&&STAND.has(st))r=BESIDE[o.prop](o);
    this.ps+=((r?1:0)-this.ps)*Math.min(1,e*1.4);const seen=this.ps>.02;q.scale.setScalar(seen?this.ps:1e-4);if(!r)return;this.frame();
    V1.set(...(r.up||[0,1,0])).normalize();if(r.sp)V1.applyQuaternion(PQ[r.sp]);Q1.setFromUnitVectors(V2.set(0,1,0),V1).multiply(IQ.setFromAxisAngle(V2,r.yaw||0));
    let P;if(r.hand){P=V3.set(0,-.045*(o.handS||1),.01).applyQuaternion(IQ.copy(PQ['fore'+r.hand]).multiply(this.b['hand'+r.hand].quaternion)).add(V4.copy(this.b['hand'+r.hand].position).applyQuaternion(PQ['fore'+r.hand])).add(PP['fore'+r.hand]);}else P=this.at(r.at,r.sp,V3);
    P.addScaledVector(V1,-(r.y||0));const k=!this.propOn||r.hand?1:Math.min(1,e*1.2);this.propOn=seen;q.position.lerp(P,k);q.quaternion.slerp(Q1,k);}
  /** 右手の骨から見た向き(鉤棒を持つ角度に使う)。d:足元基準の向き */
  handDir(d,sp,out){this.frame();out.set(...d).normalize();if(sp)out.applyQuaternion(PQ[sp]);return out.applyQuaternion(IQ.copy(PQ.foreR).multiply(this.b.handR.quaternion).invert());}
  /** 歩き・走りの癖。人物ごと(o.id) */
  gait(T,set,q){const g=GAIT[this.o.id];return g?g(T,set,q,this):null;}
  // ======== ばね(鉢巻き・髪・外套・袖・帯の端) ========
  initSprings(){this.spr=Object.keys(SPR).map(n=>({n,x:0,z:0,vx:0,vz:0,...SPR[n],b:this.b[n]}));this.sprBy={};for(const p of this.spr)this.sprBy[p.n]=p;
    if((this.o.hairAt?.[2]||0)>0)for(const n of['hairB','hairB2','hairB3'])Object.assign(this.sprBy[n],{lo:-1.3,hi:.06});
    if((this.o.tailAt?.[2]||0)<0)Object.assign(this.sprBy.tail,{lo:-.06,hi:1.2,kick:0});
    this.sp0=new THREE.Vector3(1e9,0,0);this.sv=new THREE.Vector3();this.sry=0;this.sw=0;}
  /** 布と髪を半拍遅れて揺らす。重力・進む速さ・向きの変化・風の合力へ、骨ごとの角度を引き寄せる。s:歩く速さ */
  springs(dt,s,c={}){const g=this.group,p0=this.sp0,V=this.sv,b=this.b,T=c.T||{},w=c.w||0,ry=g.rotation.y;let snap=false;
    // 体の動き(人物の向きから見た速さ)。その場で足踏みしているときは s を使う
    const dx=g.position.x-p0.x,dy=g.position.y-p0.y,dz=g.position.z-p0.z,mv=Math.hypot(dx,dy,dz);p0.copy(g.position);
    if(mv>1&&mv>dt*25){snap=true;V.set(0,0,0);this.sw=0;}else if(dt>0){const q=1-Math.exp(-dt*12),sn=Math.sin(ry),cs=Math.cos(ry),h=Math.hypot(dx,dz)>dt*.05,lim=x=>cl(x,-9,9);V.x+=(lim(h?(dx*cs-dz*sn)/dt:0)-V.x)*q;V.y+=(lim(dy/dt)-V.y)*q;V.z+=(lim(h?(dx*sn+dz*cs)/dt:(c.back?-s:s))-V.z)*q;
      this.sw+=(cl(Math.atan2(Math.sin(ry-this.sry),Math.cos(ry-this.sry))/dt,-9,9)-this.sw)*q;}
    this.sry=ry;
    // 親の骨の向き(胴から手先へ)
    const Q=PQ;Q.hip.copy(b.hip.quaternion);for(const[n,p]of PCH)Q[n].multiplyQuaternions(Q[p],b[n].quaternion);
    const S=Math.sin(this.phase),n=Math.min(3,Math.ceil(dt*60)),h=n?Math.min(dt/n,1/40):0;
    for(const p of this.spr){const wind=Math.sin(this.t*2.3-p.i*.9)*.05+Math.sin(this.t*3.7-p.i*1.3)*.025+Math.sin(this.phase*2-p.i*1.5)*(p.n[0]==='t'&&p.n[1]==='i'?.26:.16)*w*Math.min(1,s/5);let tx,tz;
      if(p.i){ // 2節目から先は、前の節の遅れを追いかける
        const u=this.sprBy[p.up];tx=u.vx*-.035+wind*.8;tz=u.vz*-.035;}
      else{const k=p.drag*(p.fast?.55+.24*Math.hypot(V.x,V.z):1);DV.set(-V.x*.2*k+this.sw*.07*k,Math.min(-.15,-1-V.y*.09*k),-V.z*.2*k-wind*k-.03).applyQuaternion(IQ.copy(Q[p.up]).invert()).normalize();tz=Math.asin(cl(DV.x,-1,1));tx=Math.atan2(-DV.z,-DV.y);if(Math.abs(tx)>2.2)tx=Math.abs(tx)*(p.x<0?-1:1);tx*=p.g;tz*=p.g;
        if(p.kick)tx-=p.kick*Math.abs(S)*w*Math.min(1,s/5);}
      const e=T[p.n];if(e){tx+=e[0];tz+=e[2];}
      tx=cl(tx,p.lo,p.hi);tz=cl(tz,-p.zm,p.zm);
      if(snap){p.x=tx;p.z=tz;p.vx=p.vz=0;}
      else for(let i=0;i<n;i++){p.vx+=((tx-p.x)*p.k-p.vx*p.c)*h;p.vz+=((tz-p.z)*p.k-p.vz*p.c)*h;p.x+=p.vx*h;p.z+=p.vz*h;if(p.x<p.lo){p.x=p.lo;p.vx*=-.2;}else if(p.x>p.hi){p.x=p.hi;p.vx*=-.2;}p.z=cl(p.z,-p.zm-.2,p.zm+.2);}
      p.b.rotation.set(p.x,0,p.z);}}
  /** 今の目の高さ(足元から。しゃがみ・背の曲がり・倍率こみ)。会話カメラが使う */
  get eyeHeight(){this.b.head.updateWorldMatrix(true,false);return DV.set(0,this.eyeL,.1*this.o.headS).applyMatrix4(this.b.head.matrixWorld).y-this.group.getWorldPosition(EV).y;}
  /** 使い終わったら呼ぶ(顔の画像と形を捨てる) */
  dispose(){this.mesh.geometry.dispose();this.outline.geometry.dispose();this.mesh.material.dispose();this.face.geometry.dispose();this.face.material.dispose();this.tex.dispose();}
}
Object.assign(Figure.prototype,{body,H,headParts,makeFace,express,draw});
const ease=x=>1-Math.pow(1-x,3);
/** 姿勢で使う寸法: s 肩の幅の半分 y 肩の高さ H 腰の高さ k 頭の倍率 */
const dim=f=>({s:f.J.armL.x,y:f.J.armL.y,H:f.HY,k:f.o.headS});
/** 歩き・走りの癖。基本の動き T を書きかえる。q:{S,C 足の振り, w 歩きの強さ, run 走りの強さ, s 速さ} */
const GAIT={
  // 前のめりに蹴り出す。右手の鉤棒は低く引き、左手を大きく振る
  tose:(T,set,{S,C,w,run})=>{T.spine[0]+=.1*run;T.head[0]-=.12*run;T.armR[0]=T.armR[0]*L(1,.45,run)+.42*run;T.armR[2]-=.14*run;T.foreR[0]*=L(1,.4,run);T.armL[2]+=.1*run;T.chest[2]=C*.05*w;T.head[2]=-C*.04*w;return w>.4?{pole:{d:[-.2,.1-S*.1*w,-1],off:-.12}}:null;},
  // 両手を横に広げ、左右によちよち。袖をばたつかせる
  soyo:(T,set,{S,C,w,run,s})=>{T.hip[2]+=C*.1*w;T.spine[2]-=C*.08*w;T.head[2]=C*.09*w;T.armL=[-S*.35*w+.1*w,0,L(.16,1.15,w)+Math.abs(C)*.16*w];T.armR=[S*.35*w+.1*w,0,-L(.16,1.15,w)-Math.abs(C)*.16*w];T.foreL=[-.25,0,0];T.foreR=[-.25,0,0];T.chest[0]-=.08*w;return null;},
  // 後ろ手のまま、すり足で体を左右へ。急ぐときだけ手を前へ
  hamane:(T,set,{S,C,w,run},f)=>{T.hip[2]+=C*.09*w;T.spine[2]-=C*.04*w;T.head[2]=-C*.05*w;for(const n of['L','R']){T['leg'+n][0]*=.72;T['shin'+n][0]*=.7;}if(run>.35)return null;const r=POSES.behind({set:()=>{},t:f.t,f});return{ik:r.ik};},
  // 肩で風を切る大股。大槌は右肩に担ぐ
  kuga:(T,set,{S,C,w,run},f)=>{const{s,y}=dim(f);T.chest[1]*=1.35;T.chest[2]=C*.07*w;T.hip[2]+=C*.05*w;T.legL[2]+=.07*w;T.legR[2]-=.07*w;T.armL[2]+=.16;if(!f.o.prop)return null;return{ik:{R:{p:[-s*1.1,y-.08,.3],sp:'chest',e:[-.6,-1,0]}},prop:{hand:'R',y:.92,up:[.12,-.38,.9],yaw:0,sp:'chest'}};},
  // 音を立てずに滑るように。灯杖を立てたまま、うつむきがち
  tomori:(T,set,{S,C,w,run},f)=>{const{s,y}=dim(f);T.armL[0]*=.45;T.armL[2]+=.06;T.head[0]+=.08*(1-run);T.chest[1]*=.5;if(!f.o.prop)return null;const l=Math.max(0,S)*.05*w;return{ik:{R:{p:[-s-.14,y-.1+l,.24+S*.03*w],e:[-.7,-1,-.2]}},prop:{at:[-s-.15,l,.24+S*.05*w],up:[0,1,.05+.12*run]}};},
  // 上体を揺らさない重い足取り。閂は右手に提げる
  ganji:(T,set,{S,C,w,run},f)=>{T.chest[1]*=.4;T.armL[0]*=.55;T.armL[2]+=.12;T.legL[2]+=.06;T.legR[2]-=.06;T.hip[2]+=C*.03*w;if(!f.o.prop)return null;T.armR=[.1-S*.12*w,0,-.24];T.foreR=[-.18,0,0];return{prop:{hand:'R',y:.5,up:[.05,.22,1]}};}
};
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
  flute:({set,t,a,f})=>{const y=(a.pitch??.5)-.5,k=f.o.headS,z=.14*k+.045;set('head',.1-y*.45,Math.sin(t*1.3)*.04);set('chest',.02-y*.16);set('spine',.02-y*.1,Math.sin(t*1.3)*.05);set('legL',-.1,.12,.06);set('shinL',.14);return{rate:9,ik:{L:{p:[.075,.005*k,z+.02],sp:'head',e:[.8,-1,0],h:[0,0,-.3]},R:{p:[-.075,.005*k,z+.02],sp:'head',e:[-.8,-1,0],h:[0,0,.3]}}};},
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
  hipHands:({set,t})=>{set('armL',.25,0,.75);set('armR',.25,0,-.75);set('foreL',-.5,-.6,-1.5);set('foreR',-.5,.6,1.5);set('hip',0,0,.05);set('spine',0,0,-.05);set('legL',-.12,.1,.12);set('shinL',.18);set('legR',.04,0,-.12);return{rate:9,hx:-.02};},
  // トセ: 半身で鉤棒を右肩に担ぐ。重心は右足、左手は腰
  shoulder:({set,t,f})=>{const{s,y,H}=dim(f),b=Math.sin(t*1.7);set('hip',0,.42,.09);set('spine',-.03+b*.008,-.12,-.07);set('chest',-.07+b*.012,.1,-.06);set('neck',.02,-.1,.05);set('head',.03+b*.01,-.3,.1);
    set('legR',.04,-.1,-.13);set('shinR',.05);set('legL',-.3,.22,.1);set('shinL',.42);
    return{rate:10,hx:-.035,ik:{R:{p:[-s*1.12,y-.03+b*.004,.26],sp:'chest',e:[-.55,-1,.1]},L:{p:[s*1.02,H+.09,.055],sp:'hip',e:[1,.1,-.75],h:[0,0,.5]}},pole:{d:[-.16,.4,-.9],off:-.32,sp:'chest'}};},
  // トセの崩れ1: 鉤棒を立ててもたれ、重ねた手に顎を乗せる
  chin:({set,t,f})=>{const{s,y}=dim(f),b=Math.sin(t*1.3),n=Math.max(0,Math.sin(t*.9))**6;set('hip',.05,.12,-.09);set('spine',.16,0,.1);set('chest',.2+b*.012,.05,.06);set('neck',.05,0,.05);set('head',.12+n*.12,-.02,.2);
    set('legL',.0,.1,.13);set('shinL',.08);set('legR',-.22,-.2,.02);set('shinR',.5);set('footR',.5);
    const px=-.17,py=y-.005,pz=.25;return{rate:7,hx:.03,ik:{R:{p:[px,py-.05,pz],e:[-1,-.7,-.1]},L:{p:[px+.01,py+.03,pz+.01],e:[1,-.5,0]}},pole:{d:[-.05,1,0],gy:py-.05}};},
  // トセの崩れ2: 顔に張りついた鉢巻きを、左手でむっと払う
  harau:({set,t,f,a})=>{const{s,y,k}=dim(f),u=(t-(f.h0??=t)),c=u%1.5,e=c<.45?ease(c/.45):c<.75?1-0*c:1,o=c<.75?0:ease(Math.min(1,(c-.75)/.28)),j=c<.75?Math.sin(t*26)*.05:0;f.h1=t;
    set('hip',0,.2,.07);set('spine',-.02,-.05,-.05);set('chest',-.05,.05,-.04);set('head',.12-o*.2,-.12+j-o*.25,.08+o*.1);set('legR',.04,0,-.13);set('legL',-.16,.15,.12);set('shinL',.22);
    const p=[L(L(.2,.03*k,e),.3*k,o),L(L(-.2,.12*k,e),.2*k,o),L(L(.25,.17*k+.03,e),-.02,o)];set('ties',c<.75?-.5:.9,0,0);
    return{rate:15,hx:-.03,ik:{R:{p:[-s*1.12,y-.03,.26],sp:'chest',e:[-.55,-1,.1]},L:{p,sp:'head',e:[1,-.4,.1]}},pole:{d:[-.16,.4,-.9],off:-.32,sp:'chest'}};},
  // ソヨ: 腰に手、胸を張って見上げる。ときどき踵が浮く
  proud:({set,t,f})=>{const{s,H}=dim(f),b=Math.sin(t*2.2),u=Math.max(0,Math.sin(t*.8))**8;set('hip',-.06,.12,.05);set('spine',-.12,-.04,-.05);set('chest',-.16+b*.015,-.04,-.04);set('neck',-.05,0,0);set('head',-.14-u*.06,-.05,-.1+Math.sin(t*.9)*.03);
    for(const n of['L','R']){const g=n==='L'?1:-1;set('leg'+n,n==='L'?-.1:.08,g*.25,g*.17);set('shin'+n,n==='L'?.12:.02);if(u>.05){set('foot'+n,.45*u);}}
    return{rate:10,hx:-.015,ik:{L:{p:[s*1.35,H+.1,.03],sp:'hip',e:[1,.25,-.5]},R:{p:[-s*1.35,H+.12,.03],sp:'hip',e:[-1,.35,-.5]}}};},
  // ハマネ: 後ろ手。体を片側へ預け、うなずくようにゆれる
  behind:({set,t,f})=>{const{s,H}=dim(f),old=f.o.age==='old',b=Math.sin(t*1.1);set('hip',0,.1,old?.05:.03);set('spine',.02,0,-.04+b*.015);set('chest',.02,-.05,-.03);set('head',.06+b*.03,-.04,.1+Math.sin(t*.7)*.03);set('legL',-.12,.16,.08);set('shinL',.16);set('legR',.04,-.16,-.08);
    const z=-.17-.05*f.o.belly;return{rate:8,hx:-.015,ik:{L:{p:[-.03,H+.12,z],sp:'hip',e:[1,-.1,-.35]},R:{p:[.03,H+.08,z-.03],sp:'hip',e:[-1,-.1,-.35]}}};},
  // ハマネ: 都合が悪いと、そっぽを向いて干し芋を差し出す
  imo:({set,t,f})=>{const{s,y,H}=dim(f),b=Math.sin(t*2.6)*.012;set('hip',0,-.1,.04);set('spine',.02,.05,-.03);set('chest',.02,.22,0);set('neck',0,.12,0);set('head',-.02,.42,.14);set('legL',-.08,.16,.08);set('legR',-.16,-.12,-.06);set('shinR',.2);
    const p=[-s*.55,y-.13+b,.4];return{rate:9,ik:{R:{p,e:[-.7,-1,-.1]},L:{p:[.02,H+.12,-.17],sp:'hip',e:[1,-.1,-.35]}},prop:{hand:'R',up:[.15,1,.35]}};},
  // クガ: 立てた大槌の柄に右ひじを預け、重心は左足、左手は腰
  hammer:({set,t,f})=>{const{s,y,H}=dim(f),b=Math.sin(t*1.5);set('hip',0,-.1,-.1);set('spine',-.02,0,.13);set('chest',-.06+b*.012,.05,.09);set('neck',0,.02,-.06);set('head',.02,.08,-.13);
    set('legL',.03,.18,.15);set('legR',-.3,-.3,-.05);set('shinR',.38);
    return{rate:8,hx:.045,ik:{R:{p:[-s*1.25,y-.2,.3],e:[-1,-.55,-.35]},L:{p:[s*.98,H+.11,.06],sp:'hip',e:[1,.15,-.45]}},prop:{at:[-s*1.64,1.05,.036],y:1.05,up:[.13,1.05,-.03],yaw:.3}};},
  // トモリ: 灯杖を体の右に立て、灯のほうへ首をかしげる
  staff:({set,t,f})=>{const{s,y,H}=dim(f),b=Math.sin(t*1.2);set('hip',0,.14,.06);set('spine',.02,-.05,-.04);set('chest',.03+b*.012,-.06,-.04);set('neck',.04,-.06,.04);set('head',.1+b*.01,-.12,.13);set('legR',.02,-.1,-.05);set('legL',-.12,.16,.06);set('shinL',.2);
    const x=-s-.17,z=.17;return{rate:7,hx:-.03,ik:{R:{p:[x+.01,y-.06,z],e:[-.7,-1,-.2]},L:{p:[.03,y-.2,.17],sp:'chest',e:[1,-.6,-.1]}},prop:{at:[x,0,z],up:[.015,1,0]}};},
  // ガンジ: 閂を両手で前に突き、足を開いて動かない
  bar:({set,t,f})=>{const{s,y}=dim(f),b=Math.sin(t*.9);set('hip',0,-.08,0);set('spine',.0,0,.02);set('chest',-.05+b*.008,.05,.02);set('neck',.05,0,0);set('head',.1,.1,-.04);
    set('legL',-.06,.3,.2);set('legR',.02,-.3,-.2);set('shinL',.1);set('shinR',.02);
    return{rate:7,ik:{R:{p:[-.03,1.0,.3],e:[-1,-.15,-.35]},L:{p:[.02,1.045,.32],e:[1,-.15,-.35]}},prop:{at:[-.01,0,.32],yaw:.78}};},
  think:({set,t,f})=>{const k=f.o.headS;set('head',.12,.1+Math.sin(t*.7)*.08,.08);set('hip',0,0,.04);set('legL',-.12,.1,.06);set('shinL',.18);return{rate:8,hx:-.015,ik:{R:{p:[-.03*k,-.035*k,.135*k+.02],sp:'head',e:[-.5,-1,.1]},L:{p:[-.09,f.J.armL.y-.23,.17],sp:'chest',e:[1,-.8,0]}}};},
  plead:({set,t})=>{set('armL',-.9,-.2,-.12);set('armR',-.9,.2,.12);set('foreL',-1.35,0,-.35);set('foreR',-1.35,0,.35);set('spine',.16);set('head',-.1);return{rate:9};},
  point:({set})=>{set('armR',-1.5,0,-.08);set('foreR',-.05);set('chest',0,.12);return{rate:14};},
  dig:({set,t})=>{const q=Math.sin(t*2.6),e=Math.max(0,q);set('spine',.35+e*.25);set('chest',.15+e*.1,-.25+q*.15);set('armL',-1.25+e*.45,0,-.2);set('armR',-.8+e*.4,0,.15);set('foreL',-.45);set('foreR',-.8);set('legL',-.45);set('shinL',.45);set('legR',.3);set('shinR',.25);return{rate:12};},
  haul:({set,t})=>{const q=Math.sin(t*1.8);set('spine',-.12-q*.14);set('armL',-1.35,0,-.12);set('armR',-1.2,0,.12);set('foreL',-.35-Math.max(0,q)*.7);set('foreR',-.35-Math.max(0,-q)*.7);set('legL',-.5);set('shinL',.35);set('legR',.3);set('shinR',.4);return{rate:12};},
  squat:({set,t})=>{const q=Math.sin(t*3);set('hip',.3);for(const s of['L','R']){const g=s==='L'?1:-1;set('leg'+s,-2.0,0,g*.28);set('shin'+s,2.25);set('arm'+s,-.75+q*g*.12,0,g*.05);set('fore'+s,-.75-q*g*.2);}set('spine',.25);set('head',.12);return{hy:-.46,plant:true};},
  carry:({set,S,a})=>{set('armL',-.75,0,.1);set('armR',-.75,0,-.1);set('foreL',-1.0,-.25,0);set('foreR',-1.0,.25,0);set('spine',-.06);return{rate:12};}};
