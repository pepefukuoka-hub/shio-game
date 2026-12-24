// 人物づくりの共通部品(担当A)。fig-body / fig-head / fig-face はここから読む。figure.js からは読まない(循環を避ける)
// 頂点の入れ物 Skin の約束:
//  S.grid(nu,nv,(u,v)=>[x,y,z,重み?],色|(u,v)=>色|null,重み,{at,sh,noOl,flip})  面
//  S.tube([{p,o,w,h,k}],色|(u,v)=>色,重み,{at,seg})                            房・帯。v が 0根元→1先なので、色を v で変えれば毛先の色や光の帯になる
//  S.prim(骨名,Batch,{at,s,noOl})                                            1本の骨に固定する小物
//  座標は「立ち姿・倍率前・足元が原点・+z が正面・+x が人物の左(L)」。at を渡すとその点が原点になる
//  重み: '骨名' か [[骨名,量],…](4本まで・自動で合計1) か (x,y,z)=>重み。tube は節ごとの k が優先
//  揺れる物の重み: S.chain('ties',y) が、高さ y に応じて ties→ties2→ties3 へなめらかに配る([[骨,量],…])。y は at を足した後の高さ
//  輪郭(+影)でも同じ形を描き直す。小物は noOl:true。色の面は1人1万三角が目標、1.2万が上限
import * as THREE from 'three';
export const L=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);},PI=Math.PI;
const hash=(x,y,z)=>(Math.round(x*2e4)+5e4)+(Math.round(y*2e4)+5e4)*1e5+(Math.round(z*2e4)+5e4)*1e10;
/** 頂点の入れ物。a=輪郭あり b=輪郭なし */
export class Skin{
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
  /** 揺れる骨の鎖へ重みを配る。first:鎖の先頭の骨 y:高さ(立ち姿) */
  chain(first,y){const N=[first];for(const i of[2,3])if(this.J[first+i])N.push(first+i);if(N.length<2)return[[first,1]];
    const len=this.J[N[0]].y-this.J[N[1]].y,t=(this.J[first].y-y)/len,W=[];let rest=1;for(let i=N.length-1;i>0;i--){const a=sm(i-.3,i+.3,t);W.push([N[i],rest*a]);rest*=1-a;}W.push([first,rest]);return W;}
}
/** 表の値をなめらかに読む。rows:[[t,a,b..]..] t は増える順 */
export const row=(R,t)=>{if(t<=R[0][0])return R[0];for(let i=1;i<R.length;i++)if(t<=R[i][0]){const a=R[i-1],b=R[i],k=(t-a[0])/(b[0]-a[0]);return a.map((x,j)=>x+(b[j]-x)*k);}return R[R.length-1];};
export const mixHex=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k).getHex();
