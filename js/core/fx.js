// 粒・輪・切り口・数字のない手応え
import * as THREE from 'three';
const N=360;
export class FX{
  constructor(G){this.G=G;this.group=new THREE.Group();const g=new THREE.IcosahedronGeometry(1,0);this.im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial(),N);this.im.frustumCulled=false;this.im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);this.p=[];this.i=0;for(let i=0;i<N;i++)this.p.push({life:0});this.group.add(this.im);this.rings=[];this.o=new THREE.Object3D();this.c=new THREE.Color();
    this.rg=new THREE.RingGeometry(.86,1,40);this.sg=new THREE.PlaneGeometry(1,1);}
  spawn(x,y,z,vx,vy,vz,size,life,color,grav=9,grow=0){const q=this.p[this.i];this.i=(this.i+1)%N;Object.assign(q,{x,y,z,vx,vy,vz,size,life,max:life,grav,grow});this.im.instanceColor.setXYZ(this.p.indexOf(q),...this.c.set(color).toArray());this.im.instanceColor.needsUpdate=true;}
  burst(x,y,z,color,n=8,sp=4){for(let i=0;i<n;i++){const a=Math.random()*6.28,u=Math.random();this.spawn(x,y,z,Math.cos(a)*sp*u,1+Math.random()*sp,Math.sin(a)*sp*u,.05+Math.random()*.06,.4+Math.random()*.4,color);}}
  dust(x,y,z,n=2){for(let i=0;i<n;i++)this.spawn(x+(Math.random()-.5)*.4,y+.08,z+(Math.random()-.5)*.4,(Math.random()-.5),.5+Math.random()*.4,(Math.random()-.5),.09,.45,0xe4d6b4,-.3,.12);}
  splash(x,y,z,n=10){for(let i=0;i<n;i++){const a=Math.random()*6.28;this.spawn(x+Math.cos(a)*.3,y,z+Math.sin(a)*.3,Math.cos(a)*1.6,1.8+Math.random()*2,Math.sin(a)*1.6,.045+Math.random()*.04,.5,0xf2f6f2);}this.ring(x,y+.05,z,0xf7f4ea,1,.8,true);}
  note(x,y,z,p){this.spawn(x+(Math.random()-.5)*.3,y,z+(Math.random()-.5)*.3,(Math.random()-.5)*.8,.9+p,(Math.random()-.5)*.8,.05,1.3,new THREE.Color(0x6f93b8).lerp(new THREE.Color(0xf2a33c),p).getHex(),-.2);}
  /** 広がる輪 */
  ring(x,y,z,color,size=1.4,life=.45,flat=false){const m=new THREE.Mesh(this.rg,new THREE.MeshBasicMaterial({color,transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.position.set(x,y,z);if(flat)m.rotation.x=-Math.PI/2;m.userData={t:0,life,size,flat};this.group.add(m);this.rings.push(m);}
  slash(x,y,z,s=1){const m=new THREE.Mesh(this.sg,new THREE.MeshBasicMaterial({color:0xfffdf2,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.position.set(x,y,z);m.userData={t:0,life:.14,size:s,slash:Math.random()*3};this.group.add(m);this.rings.push(m);this.burst(x,y,z,0xf7f4ea,6,5*s);}
  update(dt){const o=this.o;this.p.forEach((q,i)=>{if(q.life>0){q.life-=dt;q.vy-=q.grav*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;o.position.set(q.x,q.y,q.z);const k=q.life/q.max;o.scale.setScalar(Math.max(.0001,(q.size+q.grow*(1-k))*Math.min(1,k*2)));}else o.scale.setScalar(0);o.updateMatrix();this.im.setMatrixAt(i,o.matrix);});this.im.instanceMatrix.needsUpdate=true;
    for(const m of[...this.rings]){const u=m.userData;u.t+=dt;const k=u.t/u.life;if(k>=1){this.group.remove(m);m.material.dispose();this.rings.splice(this.rings.indexOf(m),1);continue;}if(u.slash!==undefined){m.quaternion.copy(this.G.camera.quaternion);m.rotateZ(u.slash);m.scale.set(2.4*u.size*(.5+k),.16*u.size*(1-k),1);}else{if(!u.flat)m.quaternion.copy(this.G.camera.quaternion);m.scale.setScalar(u.size*(.25+k));}m.material.opacity=1-k;}}
}
