// 場所(海域・ダンジョン)の土台と当たり判定
import * as THREE from 'three';
const CELL=8,key=(i,j)=>i*4096+j;
export class Zone{
  constructor(G,name){this.G=G;this.name=name;this.group=new THREE.Group();this.grid=new Map();this.boxes=[];this.entities=[];this.interact=[];this.resonators=[];this.updaters=[];this.triggers=[];this.stamp=0;this.floorY=-60;this.spawn={x:0,y:0,z:0,ry:0};this.camMax=null;}
  terrain(){return-Infinity;}                  // 海域が上書き
  water(x,z){return-Infinity;}                 // 水面の高さ
  add(o,x,y,z,ry){if(x!==undefined)o.position.set(x,y,z);if(ry)o.rotation.y=ry;this.group.add(o);return o;}
  /** 箱の当たり。x,z中心 y=底。solid=falseで無効化でき、y/hは動かしてよい。x,z,ryを動かしたら rehash(b) */
  box(x,y,z,w,h,d,ry=0,o={}){const b={x,y,z,w,h,d,ry,solid:true,cam:true,...o};this.boxes.push(b);this.rehash(b);return b;}
  cyl(x,y,z,r,h,o={}){return this.box(x,y,z,r*2,h,r*2,0,{round:r,...o});}
  rehash(b){if(b.cells)for(const k of b.cells){const a=this.grid.get(k);a.splice(a.indexOf(b),1);}b.c=Math.cos(b.ry);b.s=Math.sin(b.ry);
    const ex=(Math.abs(b.c)*b.w+Math.abs(b.s)*b.d)/2+.6,ez=(Math.abs(b.s)*b.w+Math.abs(b.c)*b.d)/2+.6;b.cells=[];
    for(let i=Math.floor((b.x-ex)/CELL);i<=Math.floor((b.x+ex)/CELL);i++)for(let j=Math.floor((b.z-ez)/CELL);j<=Math.floor((b.z+ez)/CELL);j++){const k=key(i+2048,j+2048);if(!this.grid.has(k))this.grid.set(k,[]);this.grid.get(k).push(b);b.cells.push(k);}}
  removeBox(b){b.solid=false;for(const k of b.cells){const a=this.grid.get(k),i=a.indexOf(b);if(i>=0)a.splice(i,1);}b.cells=[];this.boxes.splice(this.boxes.indexOf(b),1);}
  near(x,z){return this.grid.get(key(Math.floor(x/CELL)+2048,Math.floor(z/CELL)+2048))||[];}
  static local(b,x,z){const dx=x-b.x,dz=z-b.z;return[dx*b.c-dz*b.s,dx*b.s+dz*b.c];}
  /** 足元の床。y+step までを床とみなす → {y,box} */
  floor(x,z,y,step=.45,r=.16){let h=this.terrain(x,z),bx=null;for(const b of this.near(x,z)){if(!b.solid)continue;const t=b.y+b.h;if(t<=h||t>y+step)continue;const[lx,lz]=Zone.local(b,x,z);
      if(b.round?Math.hypot(lx,lz)<b.round+r*.5:Math.abs(lx)<b.w/2+r&&Math.abs(lz)<b.d/2+r){h=t;bx=b;}}return{y:h,box:bx};}
  ceil(x,z,y){let c=Infinity;for(const b of this.near(x,z)){if(!b.solid||b.y<y)continue;const[lx,lz]=Zone.local(b,x,z);if(Math.abs(lx)<b.w/2&&Math.abs(lz)<b.d/2)c=Math.min(c,b.y);}return c;}
  /** 横の押し戻し。p を書きかえ、当たった箱を返す */
  push(p,r,height,step=.45){let hit=null;for(let it=0;it<2;it++)for(const b of this.near(p.x,p.z)){if(!b.solid||b.y+b.h<=p.y+step||b.y>=p.y+height)continue;const[lx,lz]=Zone.local(b,p.x,p.z);let nx=0,nz=0,dep=0;
      if(b.round){const d=Math.hypot(lx,lz)||1e-4;dep=b.round+r-d;nx=lx/d;nz=lz/d;}
      else{const hx=b.w/2,hz=b.d/2,cx=Math.max(-hx,Math.min(hx,lx)),cz=Math.max(-hz,Math.min(hz,lz)),dx=lx-cx,dz=lz-cz,d=Math.hypot(dx,dz);
        if(d>1e-5){dep=r-d;nx=dx/d;nz=dz/d;}else{const px=hx-Math.abs(lx),pz=hz-Math.abs(lz);if(px<pz){nx=Math.sign(lx)||1;dep=px+r;}else{nz=Math.sign(lz)||1;dep=pz+r;}}}
      if(dep<=0)continue;p.x+=(nx*b.c+nz*b.s)*dep;p.z+=(-nx*b.s+nz*b.c)*dep;hit=b;}return hit;}
  /** 線分が何かに当たる割合(0..1)。カメラと視線に使う */
  ray(a,b,pad=.2){const n=Math.max(2,Math.ceil(a.distanceTo(b)/.25));for(let i=1;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;if(this.terrain(x,z)>y-pad)return(i-1)/n;
      for(const q of this.near(x,z)){if(!q.solid||!q.cam||y<q.y-pad||y>q.y+q.h+pad)continue;const[lx,lz]=Zone.local(q,x,z);if(Math.abs(lx)<q.w/2+pad&&Math.abs(lz)<q.d/2+pad)return(i-1)/n;}}return 1;}
  spawnEntity(e){this.entities.push(e);if(e.obj)this.group.add(e.obj);return e;}
  removeEntity(e){const i=this.entities.indexOf(e);if(i>=0)this.entities.splice(i,1);if(e.obj)this.group.remove(e.obj);}
  onUpdate(f){this.updaters.push(f);return f;}
  /** 円に入ったら1度だけ(once:false なら入るたび) */
  trigger(x,z,r,fn,o={}){const t={x,z,r,fn,once:true,...o};this.triggers.push(t);return t;}
  update(dt,t){for(const f of[...this.updaters])f(dt,t);for(const e of[...this.entities])e.update?.(dt,t);
    const p=this.G.player.pos;for(const q of[...this.triggers]){const i=Math.hypot(p.x-q.x,p.z-q.z)<q.r&&(q.y===undefined||Math.abs(p.y-q.y)<(q.h||3));if(i&&!q.in&&(!q.when||q.when())){q.in=true;if(q.once)this.triggers.splice(this.triggers.indexOf(q),1);q.fn();}else if(!i)q.in=false;}}
  enter(){} exit(){}
}
