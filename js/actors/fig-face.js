// 顔(担当D)。頭の表面 H() と同じ形の透明な面に、画像を描いて貼る。Figure の makeFace() express() draw() として呼ばれる。this は Figure
// 約束:
//  makeFace() は this.N(画像の一辺。主要人物512・村人256) this.cv this.tex this.face を作り、face を this.b.head の子にする(位置 y=this.headC)
//  express(名) は MOODS の名。this.redraw=true にしてから呼ぶと同じ表情でも描き直す
//  draw(名,まばたき bool,口の開き 0〜1.2) は update() からも呼ばれる(まばたき・会話のとき)。毎フレームは呼ばれない。座標は必ず512四方で書く(256は自動で縮む)
//  画像→頭: x=(px/512-.5)*.284, y=(.5-py/512)*.284-.012(headS=1、頭の中心が原点)。px 256 が真ん中、px の大きい側が人物の左
//  目の高さは eyeY(o) だけで決める。会話カメラ(Figure.eyeHeight)も同じ関数を読むので、draw の中で別に決めない
//  面の範囲は az ±77°、頭の上から28%〜94%。はみ出す絵は切れる。面の格子は頭の格子(28×18)と同じ割りにする(変えるとちらつく)
//  MOODS の名 calm smile angry sad shock closed pain は物語が使う。消さない(足すのは可)
import * as THREE from 'three';
import {gradientMap} from '../core/toon.js';
import {PI,mixHex} from './fig-core.js';
/** 目の高さ(512四方の縦位置) */
export const eyeY=o=>o.eyeY??(o.age==='child'?286:276);
/** 表情。brow:[内,外]の上下(+で下) open:上まぶた low:下まぶた tilt:内側の下がり */
export const MOODS={calm:{open:1,brow:[0,3]},smile:{open:.9,low:.72,brow:[-7,0],arch:7,mouth:'smile'},angry:{open:.86,low:.85,tilt:17,brow:[21,-9],bk:1.35,iris:.92,mouth:'firm'},sad:{open:.76,tilt:-9,gaze:7,brow:[-15,13],mouth:'down'},shock:{open:1.32,low:1.2,iris:.66,brow:[-20,-14],arch:8,mouth:'o'},closed:{open:1,shut:'line',brow:[2,6]},pain:{open:1,shut:'tight',brow:[19,-5],bk:1.3,mouth:'grit'}};
export function makeFace(){const o=this.o,N=this.N=o.faceRes||(o.villager?256:512);this.cv=document.createElement('canvas');this.cv.width=this.cv.height=N;this.tex=new THREE.CanvasTexture(this.cv);this.tex.colorSpace=THREE.SRGBColorSpace;this.tex.anisotropy=4;
    const NU=28,NV=18,i0=8,i1=20,j0=5,j1=17,P=[],U=[],Q=[],k=o.headS,w=i1-i0+1;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const p=this.H((i/NU-.5)*PI*2,j/NV*PI);P.push(p[0]*k,p[1]*k,p[2]*k);U.push(.5+p[0]/.284,.5+(p[1]+.012)/.284);}
    for(let j=0;j<j1-j0;j++)for(let i=0;i<i1-i0;i++){const a=j*w+i,b=a+w;Q.push(a,b,a+1,a+1,b,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(Q);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<P.length/3;i++)g.attributes.position.setXYZ(i,P[i*3]+n.getX(i)*.0011,P[i*3+1]+n.getY(i)*.0011,P[i*3+2]+n.getZ(i)*.0011);
    this.face=new THREE.Mesh(g,new THREE.MeshToonMaterial({map:this.tex,transparent:true,gradientMap,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));this.face.position.y=this.headC;this.face.renderOrder=1;this.b.head.add(this.face);}
/** calm smile angry sad shock closed pain */
export function express(m){if(!MOODS[m])m='calm';if(this.mood===m&&!this.redraw)return;this.mood=m;this.redraw=false;this.draw(m,false,0);}
export function draw(m,blink,mouth){const c=this.cv.getContext('2d'),o=this.o,M=MOODS[m]||MOODS.calm,k=this.N/512;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.N,this.N);c.setTransform(k,0,0,k,0,0);c.lineCap='round';c.lineJoin='round';
    const ink='#1d1a2a',hair='#'+new THREE.Color(o.hair).getHexString(),old=o.age==='old',child=o.age==='child',fem=!!o.female,skD='#'+new THREE.Color(mixHex(o.skin,0x7a2a1c,.42)).getHexString(),lip='#8a3a34';
    const ex=o.eyeX??(child?95:91),ey=eyeY(o),ew=(o.eyeW??(child?42:fem?41:35)),eh=(o.eyeH??(child?45:old?25:fem?41:31))*(1-(o.lid||0)*.35),br=o.brow*(old?.9:1);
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
