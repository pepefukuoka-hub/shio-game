// 舟の墓場: 砂州と澪の迷路、傾いた骨組み、霧
import {THREE,Batch,Site,C,rng,tint,note} from './east-kit.js';
// 船の形: u=0(船尾)..1(船首) の半幅と、肋の曲線 a=0(竜骨)..1(縁)
const half=(u,W)=>W*Math.pow(Math.sin(Math.PI*Math.min(1,.16+u*.84)),.62)*(u>.97?.4:1),sheer=(u,H)=>H*(1+.55*Math.pow(Math.abs(u-.42)*1.7,2.2));
export function hakaba(zone,G){
  const W=G.world,A=G.anchors,S=new Site(zone),r=rng(919);
  /** 骨だけになった船。tilt=[前後,横] hole:残っていない肋 */
  function wreck(x,y,z,ry,L,Wd,H,tilt,o={}){const b=o.b||S.b,t=new Site(zone,x,y,z,ry,b,S.cols,tilt),f=new Site(zone,x,y,z,ry,b,S.cols),q=rng(o.seed||(x*7+z*3|0)+500),n=Math.round(L/1.15),c=[0x6f655a,0x7f7566,0x5c5249,0x8d8474],pt=(u,a,s)=>{const w=o.open?Wd*(.72+.28*Math.sin(Math.PI*u)):half(u,Wd),h=sheer(u,H),k=Math.sin(a*Math.PI/2);return[s*w*Math.pow(k,.75),h*(1-Math.cos(a*Math.PI/2))*1.0+.15,(u-.5)*L];};
    const rib=o.r||.13;t.beam([0,.1,-L/2],[0,.1,L/2],rib*1.5,c[2],{sq:1,d:rib*1.6});if(!o.open){t.beam([0,.1,L/2],[0,sheer(1,H)*1.25,L/2+H*.45],rib*1.4,c[0],{sq:1});t.beam([0,.1,-L/2],[0,sheer(0,H)*.9,-L/2-H*.12],rib*1.3,c[0],{sq:1});}
    for(let i=1;i<n;i++){const u=i/n;for(const s of[-1,1]){if(o.miss&&q()<o.miss)continue;const cut=o.cut&&q()<o.cut?.45+q()*.4:1,m=6;let p=pt(u,0,s);const col=tint(c[i%4],(q()-.5)*.15);for(let j=1;j<=m;j++){const a=j/m;if(a>cut)break;const e=pt(u,a,s);t.beam(p,e,rib*(1.05-a*.35),col,{sq:1,d:rib*.8});p=e;}}}
    // 残った外板と縁
    for(const s of[-1,1])for(const a of[.35,.55,.8,1]){for(let i=0;i<n;i++){if(q()<(o.bare??.62)-(a===1?.35:0))continue;const p=pt(i/n,a,s*1.03),e=pt((i+1)/n,a,s*1.03);t.beam(p,e,.05,tint(a===1?c[2]:c[(i+a*10|0)%4],(q()-.5)*.2),{sq:1,d:a===1?.12:.2});}}
    if(o.mast){const m=o.mast;t.beam([0,.2,L*.06],[m*.22,m,L*.06-m*.12],.19,c[0],{r2:.1,seg:7});t.beam([m*.16-L*.16,m*.72,L*.06-m*.09],[m*.16+L*.15,m*.78,L*.06-m*.09],.09,c[2]);for(const s of[-1,1])t.beam([m*.2,m*.92,L*.06-m*.11],pt(.72,1,s),.022,C.nawa,{seg:4});
      const g=new THREE.BufferGeometry(),P=[],e=5;for(let i=0;i<e;i++){const x0=-L*.13+i*L*.052,x1=x0+L*.047,yy=m*.74,d=1.2+q()*m*.24;P.push(x0,yy,0,x0+.1,yy-d,.25,x1,yy,0, x1,yy,0,x0+.1,yy-d,.25,x0,yy,0);}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();t.geo(g,0xb8ad97,m*.16,0,L*.06-m*.09,{shade:.3});}
    // 当たり(傾きは無視して足元だけ)
    if(!o.nocol){f.col(.7,1.1,L*.92,0,-.3,0,0,{cam:false});const sh=Math.sin(tilt?.[1]||0);for(const s of[-1,1])for(let i=0;i<4;i++){const u=(i+.5)/4,w=half(u,Wd),up=H*(.75-s*sh*.9);if(up<.5)continue;f.col(.5,up,L/4*.96,s*w*.86-sh*H*.35,-.2,(u-.5)*L,0,{noClimb:up>1.4,cam:false});}}
    return t;}
  // 砂州と浅瀬の骨組み
  const g=(x,z,s=.35)=>W.at(x,z)-s;
  wreck(127,g(127,-27),-27,.75,15,2.7,2.9,[.03,.32],{mast:8.5,miss:.1,cut:.2});
  wreck(150,g(150,-37),-37,1.75,18,3,3.3,[-.05,-.38],{miss:.12,cut:.25,mast:10});
  wreck(181,g(181,-20),-20,.35,13,2.4,2.6,[.06,.42],{miss:.2,cut:.35});
  wreck(186,g(186,2),2,-.25,11,2,2.2,[0,-.5],{miss:.15,cut:.3});
  wreck(160,g(160,36),36,1.45,17,2.9,3.1,[.04,.3],{mast:7.5,miss:.12,cut:.25});
  wreck(123,g(123,22),22,-.7,13,2.4,2.7,[-.05,-.36],{miss:.18,cut:.3});
  wreck(163,g(163,-5),-5,2.6,10,1.9,2.1,[.03,.55],{miss:.2,cut:.4});
  wreck(141,g(141,-15),-15,2.2,12,2.2,2.4,[.05,-.3],{miss:.15,cut:.4});
  // 澪をまたぐ大船。舟のまま腹の中を通れる
  {const x=142.5,z=18.5,ry=Math.atan2(19,9),t=wreck(x,-5.2,z,ry,27,5.6,8.6,[0,.05],{r:.24,miss:.06,cut:.12,bare:.7,nocol:true,open:true,seed:77});const f=new Site(zone,x,-5.2,z,ry,S.b,S.cols);for(const s of[-1,1])for(let i=1;i<6;i++){const u=i/6;f.col(.9,8.8,2.6,s*(5.6*(.72+.28*Math.sin(Math.PI*u))+.1),0,(u-.5)*27,0,{noClimb:true,cam:false});}for(let i=0;i<5;i++)t.beam([-5.4,8.9,(i*.12-.25)*27],[5.4,8.9,(i*.12-.25)*27],.2,0x5c5249,{sq:1});}
  // まん中の小島: 伏せた舟を屋根にした、だれかの野宿の跡
  {const h=W.at(150,-2),t=S.sub(151.5,h,-4,.5);const sec=[];for(let i=0;i<=8;i++){const u=i/8,w=half(u,1.7);for(let j=0;j<6;j++){const a=-1+(j+.5)/3,a2=a*Math.PI/2;if(i<8){const x=Math.sin(a2)*w,y=1.5+Math.cos(a2)*1.0-(Math.abs(u-.5)*.5);t.box(.62,.09,.9,tint([0x7f7566,0x6f655a,0x8d8474][(i*3+j)%3],(r()-.5)*.16),x,y,(u-.44)*6.4,{rz:-a2*.9,shade:.1});}}}
    for(const s of[-1,1])for(const z of[-2,2]){t.beam([s*1.7,0,z*1.1],[s*1.15,2,z],.08,C.itaD);t.pole(.14,1.8,s*1.5,0,z);}for(let i=0;i<7;i++)t.rock(.16,C.ishi,Math.cos(i*.9)*.5,.03,3.6+Math.sin(i*.9)*.5,{detail:0,seed:i});t.cyl(.4,.4,.05,C.sumi,0,0,3.6,{seg:8});t.box(1,.05,1.9,C.wara,0,.02,-.2,{shade:0});t.cyl(.16,.2,.4,0x7a4632,.8,0,1,{seg:8});
    // 柄杓の列
    for(let i=0;i<9;i++){const x=-3+i*.42,z=2.6+Math.sin(i)*.25;t.cyl(.022,.022,1+(i%3)*.15,C.itaL,x,0,z,{rz:(r()-.5)*.25});t.cyl(.12,.1,.15,C.ita,x,1+(i%3)*.15,z,{seg:7,open:i%2});}
    const[a,b]=t.at(-1.4,3.3);zone.interact.push({pos:new THREE.Vector3(a,h,b),r:2,label:'立ててある柄杓を見る',act:note(G,['柄杓が九本、砂に立ててある。どれも底が抜いてある。','「汲めない物を、渡すこと」。流木に、そう彫ってある。'])});A['墓場']={x:148.5,y:h,z:1.2,ry:Math.PI*.25};zone.enemySpots.push({x:152,y:h,z:2,kind:'funashizu',at:'墓場'},{x:131,y:W.at(131,-31),z:-31,kind:'funashizu',at:'墓場'},{x:178,y:W.at(178,30),z:30,kind:'kani',at:'墓場'});}
  // 散らばる木片、錨、澪のへりの細い竹
  for(let i=0;i<70;i++){const a=r()*6.28,d=8+r()*34,x=150+Math.cos(a)*d,z=-2+Math.sin(a)*d*1.1,h=W.at(x,z);if(h<-2.6)continue;if(r()<.6)S.box(.2+r()*.2,.12,1+r()*2.4,tint([0x7f7566,0x6f655a,0x5c5249][i%3],(r()-.5)*.2),x,h-.02,z,{ry:r()*6,rx:(r()-.5)*.35});else S.beam([x,h-.4,z],[x+(r()-.5)*1.2,h+.8+r()*1.8,z+(r()-.5)*1.2],.09,0x6f655a,{sq:1});}
  for(const[x,z,a]of[[134,-29,.4],[172,29,2]]){const h=W.at(x,z),t=S.sub(x,h,z,a);t.beam([0,.1,0],[.7,2.1,0],.09,C.tetsu);t.beam([-.55,.75,.0],[.55,.05,0],.08,C.tetsu);t.beam([.3,1.85,-.7],[.9,1.75,.7],.07,C.itaD);t.geo(new THREE.TorusGeometry(.18,.045,6,10),C.tetsu,.75,2.3,0);}
  const mio=[[108,-4],[124,-3],[133,14],[152,23],[170,16],[190,20]];for(let i=0;i<mio.length-1;i++){const[p,q]=[mio[i],mio[i+1]],L=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let u=2;u<L;u+=9){const s=(i+(u/9|0))%2?1:-1,k=u/L,x=p[0]+(q[0]-p[0])*k-(q[1]-p[1])/L*5.2*s,z=p[1]+(q[1]-p[1])*k+(q[0]-p[0])/L*5.2*s,h=W.at(x,z);S.cyl(.035,.05,5.4-h*.4,0x9a9a72,x,h-.3,z,{seg:5,rz:(r()-.5)*.2,rx:(r()-.5)*.2});S.box(.3,.16,.02,C.kinari,x+.1,h+4.3-h*.4,z,{rz:.3,shade:0});}}
  S.mesh({outline:true});
  // 霧: 大きな柔らかい板をまとめて1回で描く
  const N=26,ce=[],uv=[],ix=[];for(let i=0;i<N;i++){const a=r()*6.28,d=Math.sqrt(r())*46,x=150+Math.cos(a)*d,z=-2+Math.sin(a)*d*1.05,s=11+r()*11,o=i*4;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){ce.push(x,z,s);uv.push(u,v);}ix.push(o,o+1,o+2,o,o+2,o+3);}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(ce,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));fg.setIndex(ix);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uY:{value:0},uC:{value:new THREE.Color()}},vertexShader:`varying vec2 u;varying float s,f;uniform float uT,uY;void main(){u=uv;s=position.x*.37+position.y;vec3 c=vec3(position.x+sin(uT*.05+s)*5.,uY+position.z*.13,position.y+cos(uT*.04+s*1.3)*4.);c.y+=position.z*.24;vec4 p=viewMatrix*vec4(c,1.);f=smoothstep(7.,24.,-p.z);p.xy+=uv*vec2(position.z,position.z*.26);gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec2 u;varying float s,f;uniform float uT;uniform vec3 uC;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
    void main(){float d=1.-length(u*vec2(1.,1.));float k=n(u*vec2(3.,2.)+vec2(uT*.06+s,s))*.6+n(u*vec2(7.,4.)-vec2(uT*.05,s))*.4;float a=smoothstep(.0,.6,d)*(.35+.65*smoothstep(.3,.62,k));gl_FragColor=vec4(uC,a*.42*f);
    #include <colorspace_fragment>
    }`});
  const fog=new THREE.Mesh(fg,m);fog.frustumCulled=false;fog.renderOrder=5;zone.group.add(fog);let was=0;
  return{update(dt,t){const p=G.player.pos,d=Math.hypot(p.x-150,p.z+2),e=G.env.cur,F=G.scene.fog;let k=Math.max(0,Math.min(1,(74-d)/34));k=k*k*(3-2*k);if(k>0||was){F.near=e.near*(1-k)+16*k;F.far=e.far*(1-k)+Math.min(e.far,165)*k;}was=k>0;
    fog.visible=d<190;m.uniforms.uT.value=t;m.uniforms.uY.value=Math.max(G.tide.east,-1.2);m.uniforms.uC.value.copy(e.horizon);}};
}
