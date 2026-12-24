// 海図。地形の高さと、いまの潮位から版画ふうに刷る
import {$,esc,sheet} from './menu.js';
const N=640,HALF=320,C=[[31,52,92],[62,102,140],[164,196,190],[226,206,160],[160,166,112],[122,134,84],[92,102,68]],INK=[22,37,63];
const NAMES=[['入浜',-296,122],['鉄穴島',-288,-150],['割れ岩の浅瀬',-250,0],['灯明島',268,-150],['沈め島',292,112],['舟の墓場',228,-8],['潮堰',24,-100]];
const PLACE={ro:'三夜の炉',tou:'呼ばぬ灯',seki:'潮堰'};
let H=null;const hs=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
/** 画布に海図を刷る。w,e=西と東の水位 */
export function printMap(cv,G,w,e){if(!H){H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=G.world.at(i-HALF+.5,j-HALF+.5);}
  cv.width=cv.height=N;const x=cv.getContext('2d'),im=x.createImageData(N,N),D=im.data,K=new Uint8Array(N*N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*N+i,h=H[a],d=h-(i<HALF?w:e);K[a]=d<-4?0:d<-1.15?1:d<0?2:h<2.5?3:h<7?4:h<15?5:6;}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*N+i,k=K[a];let c=C[k],m=1,ink=0;const r=i<N-2?K[a+2]:k,d=j<N-2?K[a+2*N]:k,l=i>1?K[a-2]:k,u=j>1?K[a-2*N]:k,lo=Math.min(r,d,l,u),hi=Math.max(r,d,l,u);
    if((k>2)!==(lo>2)||(k>2)!==(hi>2))ink=k>2?1:0;else if(k<3&&hi>k&&(i+j)%3)ink=.32;else if(k>3&&lo<k)ink=.3;
    if(k<2){const row=Math.floor((j+3*Math.sin(i*.075+j*.02))/13),y=((j+3*Math.sin(i*.075+j*.02))%13+13)%13;if(y<1.5&&Math.sin(i*.05+hs(row)*40)>.05)m=1.34;}
    else if(k===2){if(i%7<2&&(j+(i/7|0)%2*4)%8<2)m=.76;}
    else if(k>4&&(i+j*2+Math.sin(i*.1)*3|0)%(k===5?11:7)<2)m=.78;
    m*=.95+.07*hs(i*3.1+(j>>1)*17.3);const v=Math.min(1,Math.min(i,j,N-1-i,N-1-j)/46);if(k<2)m*=.8+.2*v; // 縁のぼかし
    for(let q=0;q<3;q++)D[a*4+q]=(c[q]*m)*(1-ink)+INK[q]*ink;D[a*4+3]=255;}
  x.putImageData(im,0,0);}
export function openMap(G){const T=G.tide,s=sheet(G,'map','海図',{backText:'とじる',tick:s=>{if(G.input.hit('map')){G.input.hits.clear();s.close();}}}),m=$('div','chart',s.body),cv=$('canvas','',m);printMap(cv,G,T.west,T.east);
  const at=(c,x,z,h='')=>{const e=$('div','mk '+c,m,h);e.style.left=Math.max(2,Math.min(98,(x+HALF)/N*100))+'%';e.style.top=Math.max(2,Math.min(98,(z+HALF)/N*100))+'%';return e;};
  for(const[n,x,z]of NAMES)at('nm',x,z,n);
  for(const p of G.ui.poles())if(p.on)at('pole',p.x,p.z,'<svg viewBox="0 0 20 28"><path d="M8 27V3"/><path class="f" d="M8 4 18 8 8 12Z"/></svg>');
  if(G.boatObj?.visible&&G.boatPos)at('boat',G.boatPos.x,G.boatPos.z,'<svg viewBox="0 0 28 14"><path d="M1 3Q14 9 27 2L22 12H7Z"/></svg>');
  const g=G.ui.goalAt();if(g)at('goal',g.x,g.z,'<i></i>'+(g.name?`<span>${esc(g.name)}</span>`:''));
  const u=G.ui.seaPos||G.player.pos,P=G.player;at('me',u.x,u.z,`<svg viewBox="-14 -14 28 28" style="transform:rotate(${G.zone?.name==='umi'?180-P.ry*180/Math.PI:0}deg)"><path d="M0-12 9 9 0 4-9 9Z"/></svg>`);
  const f=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(1)+'m',lg=$('div','legend',s.body);
  lg.innerHTML=`${G.zone&&G.zone.name!=='umi'?`<p>いまは「${esc(PLACE[G.zone.name]||'屋内')}」の中</p>`:''}<p class="lv"><b>西 ${f(T.west)}</b><b>東 ${f(T.east)}</b></p><p><i class="c3"></i>陸</p><p><i class="c2"></i>歩ける浅瀬</p><p><i class="c1"></i>舟で通る海</p><p><i class="cg"></i>目的地</p><p><i class="cp"></i>澪標 ${(G.flags.mio||[]).length}</p>`;return s;}
