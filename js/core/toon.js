// 木版画ふうの陰影・輪郭線・色つき形状のまとめ役
import * as THREE from 'three';
export const PAL={ai:0x27406b,aiDark:0x16253f,aiLight:0x6f93b8,kinari:0xefe4cb,sabi:0xb5532f,shio:0xf7f4ea,
  sumi:0x23222b,matsu:0x4c6b46,matsuDark:0x2f4a3a,suna:0xdcc79a,iwa:0x8a8378,ki:0x8d6a45,kiDark:0x5a412d,wara:0xc9a862,hi:0xf2a33c,hada:0xe9b98f,kawara:0x4d5563};
const ramp=new THREE.DataTexture(new Uint8Array([112,112,112,255,186,186,186,255,255,255,255,255]),3,1,THREE.RGBAFormat);
ramp.minFilter=ramp.magFilter=THREE.NearestFilter;ramp.needsUpdate=true;
export const gradientMap=ramp;
/** 人物用。景色より影を明るくして、色が沈まないようにする */
export const figRamp=new THREE.DataTexture(new Uint8Array([150,150,158,255,212,212,216,255,255,255,255,255]),3,1,THREE.RGBAFormat);figRamp.minFilter=figRamp.magFilter=THREE.NearestFilter;figRamp.needsUpdate=true;
export function toonMat(o={}){return new THREE.MeshToonMaterial({gradientMap:ramp,vertexColors:true,...o});}
export const MAT=toonMat();                       // 置物・人物の共用
export const MAT2=toonMat({side:THREE.DoubleSide}); // 布・葉
export function glowMat(color,o={}){return new THREE.MeshBasicMaterial({color,...o});}
export function outlineMat(w=.02,color=0x1b2740){
  const m=new THREE.MeshBasicMaterial({color,side:THREE.BackSide});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normalize(normal)*${w.toFixed(4)};`);};
  m.customProgramCacheKey=()=>'ol'+w;return m;}
export const OUT=outlineMat(.022),OUT_THICK=outlineMat(.045);
const _c=new THREE.Color(),_c2=new THREE.Color(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
/** 色つき形状を1つのメッシュにまとめる。Batch().box(...).cyl(...).mesh() */
export class Batch{
  constructor(){this.pos=[];this.nor=[];this.col=[];this.bone=[];}
  /** o:{x,y,z,rx,ry,rz,sx,sy,sz,shade(下を暗く0..1),bone} */
  geo(g,color=0xffffff,o={}){
    const gg=g.index?g.toNonIndexed():g;
    _e.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');_q.setFromEuler(_e);
    _m.compose(_p.set(o.x||0,o.y||0,o.z||0),_q,_s.set(o.sx??o.s??1,o.sy??o.s??1,o.sz??o.s??1));
    if(o.parent)_m.premultiply(o.parent);
    const P=gg.attributes.position,N=gg.attributes.normal,nm=new THREE.Matrix3().getNormalMatrix(_m),v=new THREE.Vector3();
    gg.computeBoundingBox();const y0=gg.boundingBox.min.y,yh=Math.max(1e-5,gg.boundingBox.max.y-y0);
    _c.set(color);const sh=o.shade??.18;
    for(let i=0;i<P.count;i++){
      const f=1-sh*(1-(P.getY(i)-y0)/yh);
      v.fromBufferAttribute(P,i).applyMatrix4(_m);this.pos.push(v.x,v.y,v.z);
      v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.nor.push(v.x,v.y,v.z);
      this.col.push(_c.r*f,_c.g*f,_c.b*f);this.bone.push(o.bone||0);
    }
    return this;}
  box(w,h,d,c,o){return this.geo(new THREE.BoxGeometry(w,h,d),c,o);}
  cyl(rt,rb,h,c,o={}){return this.geo(new THREE.CylinderGeometry(rt,rb,h,o.seg||10,o.hs||1,!!o.open),c,o);}
  cone(r,h,c,o={}){return this.geo(new THREE.ConeGeometry(r,h,o.seg||8),c,o);}
  sph(r,c,o={}){return this.geo(new THREE.SphereGeometry(r,o.seg||12,o.hs||8),c,o);}
  rock(r,c,o={}){const g=new THREE.IcosahedronGeometry(r,o.detail??1),P=g.attributes.position,s=o.seed||1;
    for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=1+.22*Math.sin(x*3.1/r+s*1.7)*Math.cos(z*2.7/r+s)+.12*Math.sin(y*5/r+s*3);P.setXYZ(i,x*k,y*k,z*k);}
    g.computeVertexNormals();return this.geo(g,c,o);}
  capsule(r,l,c,o={}){return this.geo(new THREE.CapsuleGeometry(r,l,o.cs||4,o.seg||10),c,o);}
  lathe(pts,c,o={}){return this.geo(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),o.seg||12),c,o);}
  geometry(skinned){const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.col,3));
    if(skinned){const n=this.bone.length,si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=this.bone[i];sw[i*4]=1;}
      g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));}
    return g;}
  /** o:{outline:true|false|'thick',mat,cast,receive} → Group */
  mesh(o={}){const g=this.geometry(),grp=new THREE.Group(),m=new THREE.Mesh(g,o.mat||MAT);m.castShadow=o.cast!==false;m.receiveShadow=o.receive!==false;grp.add(m);grp.main=m;
    if(o.outline!==false){grp.add(new THREE.Mesh(g,o.outline==='thick'?OUT_THICK:OUT));}return grp;}
}
/** 骨つき。bones:[{name,parent,x,y,z}](位置は親から)。形は骨の原点基準で parts(add) に書く */
export function buildRig(bones,parts,o={}){
  const B={},list=[],idx={},world={};
  bones.forEach((b,i)=>{const n=new THREE.Bone();n.name=b.name;n.position.set(b.x||0,b.y||0,b.z||0);B[b.name]=n;list.push(n);idx[b.name]=i;if(b.parent)B[b.parent].add(n);
    world[b.name]=(b.parent?world[b.parent].clone():new THREE.Vector3()).add(n.position);});
  const batch=new Batch();
  const on=name=>{const w=world[name],par=new THREE.Matrix4().makeTranslation(w.x,w.y,w.z),opt=q=>({...q,bone:idx[name],parent:par});const api={};
    for(const k of['geo','box','cyl','cone','sph','rock','capsule','lathe']){const last=Batch.prototype[k].length;api[k]=(...a)=>{const hasO=typeof a[a.length-1]==='object'&&!a[a.length-1].isBufferGeometry&&!Array.isArray(a[a.length-1]);const q=hasO?a.pop():{};batch[k](...a,opt(q));return api;};}
    return api;};
  parts(on);
  const g=batch.geometry(true),grp=new THREE.Group(),mat=o.mat||MAT.clone();mat.gradientMap=ramp;
  const mesh=new THREE.SkinnedMesh(g,mat),ol=new THREE.SkinnedMesh(g,o.thick?OUT_THICK:OUT);
  bones.forEach(b=>{if(!b.parent)grp.add(B[b.name]);});grp.updateMatrixWorld(true);
  const sk=new THREE.Skeleton(list);mesh.bind(sk);ol.bind(sk);mesh.castShadow=true;mesh.frustumCulled=ol.frustumCulled=false;grp.add(mesh,ol);
  return{group:grp,bones:B,mesh,mat};
}
