// 海域。各地の建物・人物は regions/ が足す
import * as THREE from 'three';
import {Zone} from '../core/zone.js';import {Sea} from './sea.js';import {Terrain,fbm,ISLES} from './terrain.js';import {Batch,PAL,toonMat,gradientMap} from '../core/toon.js';import {REGIONS} from './regions/index.js';
const rnd=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
export class Overworld extends Zone{
  constructor(G){super(G,'umi');this.land=G.world=new Terrain();this.sea=new Sea(G,this.land.tex);this.group.add(this.land.group,this.sea.group);this.music='umi';this.reserved=[];
    this.regions=[];for(const R of REGIONS)this.regions.push(R(this,G)||{});this.weir();this.scatter();
    // 倒れた舟をここへ
    this.spawn={x:-172,y:3,z:112,ry:Math.PI*.75};}
  terrain(x,z){return this.land.at(x,z);} water(x,z){return x<0?this.G.tide.west:this.G.tide.east;}
  /** 地面の高さに置く。o:{sink} */
  put(obj,x,z,ry=0,sink=.05){return this.add(obj,x,this.land.at(x,z)-sink,z,ry);}
  /** 木や草を生やさない円 */
  reserve(x,z,r){this.reserved.push([x,z,r]);}
  free(x,z,m=0){return this.reserved.every(q=>Math.hypot(x-q[0],z-q[1])>q[2]+m);}
  weir(){ // 潮堰の石垣(中央以外は岩礁の上に低く)
    const b=new Batch(),r=rnd(77);for(let z=-312;z<=312;z+=9){if(Math.abs(z)<35)continue;const h=this.land.at(0,z);b.rock(4+r()*3,PAL.iwa,{x:(r()-.5)*4,y:h-1,z:z+(r()-.5)*4,seed:z,sy:.8+r()*.6,ry:r()*6});if(r()<.4)b.rock(1.6+r()*2,0x6f6a63,{x:(r()-.5)*12,y:h-3,z,seed:z*2});}
    // 岩礁の両わきに打った杭と横木(台に近いほど新しい)
    for(const s of[-1,1])for(let z=37;z<150;z+=2.6)for(const k of[-1,1]){if(r()<z/190)continue;const x=k*(5.6+r()*.5),h=this.land.at(x,s*z);b.cyl(.17,.22,5.2,r()<.5?PAL.kiDark:PAL.ki,{x,y:Math.max(h,1.5)+.4,z:s*z,rz:(r()-.5)*.14-k*.05,rx:(r()-.5)*.1,seg:6});if(r()<.75)b.box(.13,.24,2.9,PAL.ki,{x:x+k*.16,y:Math.max(h,1.5)+1.6+r()*.8,z:s*(z+1.3),rx:(r()-.5)*.12});}
    this.group.add(b.mesh({outline:'thick',cast:false}));for(let z=-312;z<=312;z+=8)if(Math.abs(z)>34)this.box(0,-20,z,7,28,8.5,0,{noClimb:true});}
  scatter(){const r=rnd(4242),G=this.G;
    // 松
    const pine=new Batch().cyl(.1,.2,2.6,PAL.kiDark,{y:1.3,rz:.08,seg:7}).cyl(.07,.1,1.6,PAL.kiDark,{x:.22,y:3,rz:-.35,seg:6});for(const[x,y,z,s]of[[0,3.1,0,1.25],[.75,3.8,.1,1.05],[-.65,2.5,.25,.85],[.35,4.35,-.1,.7]])pine.sph(s,PAL.matsu,{x,y,z,sy:.38,seg:9,hs:6,shade:.42});
    const rock=new Batch().rock(1,PAL.iwa,{shade:.35}),spots={p:[],r:[]};
    for(let i=0;i<5200;i++){const s=ISLES[i%4],a=r()*6.28,d=Math.sqrt(r())*s.r*1.15,x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d,h=this.land.at(x,z),n=this.land.normal(x,z).y;if(!this.free(x,z,1.5))continue;if(h>2.7&&n>.8&&spots.p.length<340&&fbm(x*.05+9,z*.05)>.47)spots.p.push([x,h,z,.8+r()*.7,r()*6]);else if(h>-3&&r()<.16&&spots.r.length<320)spots.r.push([x,h-.2,z,.3+r()*r()*1.8,r()*6]);}
    const inst=(b,list,fn)=>{const g=b.geometry(),B=48,cells={};for(const s of list)(cells[Math.floor(s[0]/B)+','+Math.floor(s[2]/B)]??=[]).push(s);const o=new THREE.Object3D(),ol=G.olInst;for(const k in cells){const L=cells[k],m=new THREE.InstancedMesh(g,G.matInst,L.length),q=new THREE.InstancedMesh(g,ol,L.length);L.forEach((s,i)=>{o.position.set(s[0],s[1],s[2]);o.rotation.y=s[4];o.scale.setScalar(s[3]);o.updateMatrix();m.setMatrixAt(i,o.matrix);q.setMatrixAt(i,o.matrix);fn?.(s);});m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();q.computeBoundingSphere();this.group.add(m,q);(this.far??=[]).push({m,q});}};
    inst(pine,spots.p,s=>this.cyl(s[0],s[1]-.5,s[2],.24*s[3],4,{noClimb:true,cam:false}));inst(rock,spots.r,s=>{if(s[3]>.6)this.cyl(s[0],s[1]-1,s[2],s[3]*.85,1+s[3]*.7,{cam:s[3]>1.4});});
    // 草むら(風でゆれる)
    const gp=[],gc=[],gi=[],gn=[];for(let i=0;i<5;i++){const a=i*1.26,c=Math.cos(a),s=Math.sin(a),h=.34+.12*(i%3),o=gp.length/3;gp.push(c*.12-s*.04,0,s*.12+c*.04,c*.12+s*.04,0,s*.12-c*.04,c*.3,h,s*.3);gc.push(.16,.26,.10,.16,.26,.10,.46,.55,.22);gn.push(0,1,0,0,1,0,0,1,0);gi.push(o,o+1,o+2);}
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));gg.setAttribute('normal',new THREE.Float32BufferAttribute(gn,3));gg.setAttribute('color',new THREE.Float32BufferAttribute(gc,3));gg.setIndex(gi);
    const gm=toonMat({side:THREE.DoubleSide});this.wind={value:0};gm.onBeforeCompile=s=>{s.uniforms.uT=this.wind;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;transformed.x+=position.y*(.35*sin(uT*1.7+ip.x*.35+ip.z*.2)+.12*sin(uT*4.+ip.z));\n#endif');};
    const cells={},want=G.low||G.weak?7000:20000;for(let i=0,c=0;i<want*6&&c<want;i++){const s=ISLES[i%4],a=r()*6.28,d=Math.sqrt(r())*s.r*1.05,x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d,h=this.land.at(x,z);if(h<2.4||this.land.normal(x,z).y<.8||!this.free(x,z)||fbm(x*.09,z*.09)<.42)continue;c++;(cells[Math.floor(x/32)+','+Math.floor(z/32)]??=[]).push([x,h-.03,z,.8+r()*.9,r()*6]);}
    this.grass=[];const o=new THREE.Object3D();for(const k in cells){const L=cells[k],m=new THREE.InstancedMesh(gg,gm,L.length);L.forEach((s,i)=>{o.position.set(s[0],s[1],s[2]);o.rotation.y=s[4];o.scale.setScalar(s[3]);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.receiveShadow=true;m.computeBoundingSphere();this.grass.push(m);this.group.add(m);}}
  /** 遠い物を間引く: 輪郭線70m、影45m、人と敵は110mまで */
  thin(dt){if((this.thinT=(this.thinT||0)-dt)>0)return;this.thinT=.25;const G=this.G,p=G.camera.position,k=G.low||G.weak?.65:1;
    for(const f of this.far){const s=f.m.boundingSphere,d=s.center.distanceTo(p)-s.radius;f.q.visible=d<70*k;f.m.castShadow=d<30;f.m.visible=d<330*k;}
    for(const e of this.entities)if(e.obj&&e.fig){const d=e.pos.distanceTo(p);e.obj.visible=d<110*k;if(e.fig.outline){e.fig.outline.visible=d<45*k;e.fig.mesh.castShadow=d<26*k;}}}
  update(dt,t){super.update(dt,t);this.sea.update(dt,t);this.wind.value=t;const T=this.G.tide;this.land.uni.uW.value=T.west;this.land.uni.uE.value=T.east;const p=this.G.player.pos;this.thin(dt);for(const g of this.grass)g.visible=g.boundingSphere.center.distanceTo(p)<g.boundingSphere.radius+62;for(const r of this.regions)r.update?.(dt,t);}
}
