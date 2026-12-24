// 手に持つ小道具(担当A)。体のメッシュに入れるので描画回数は増えない。cast.js の prop:'hammer'|'staff'|'bar'|'imo'
// どれも骨 'prop'(root の子)1本に付く。原点=下の端、+y=柄の上。置き場所は姿勢(POSES)が返す prop:{at,y,up,yaw,sp} で決まり、返さない姿勢では縮んで消える
import {Batch,PAL} from '../core/toon.js';
/** 灯って見える部分。頂点の色を1より明るくするので、影の中でも光る */
const lit=(b,k)=>{for(let i=0;i<b.col.length;i++)b.col[i]*=k;return b;};
export function props(S,o){const p=o.prop;if(!p)return;
  if(p==='hammer'){const T=0x4a4f5e,F=0x9298a6,W=0x7a4a30; // 鍛冶の大槌。頭を下にして立つ
    S.prim('prop',new Batch().cyl(.026,.03,.78,W,{y:.64,seg:8}).box(.44,.24,.24,T,{y:.14,shade:.25}).box(.05,.275,.275,F,{x:.235,y:.14,shade:.1}).box(.05,.275,.275,F,{x:-.235,y:.14,shade:.1}).box(.09,.262,.262,0xb4472c,{y:.14}).cyl(.036,.036,.05,F,{y:.3,seg:8}).cyl(.036,.034,.05,0xff8a3a,{y:1.025,seg:8}));
    S.prim('prop',new Batch().cyl(.033,.033,.16,0x2f2529,{y:.86,seg:8}),{noOl:true});}
  else if(p==='staff'){const W=0x54402f,G=0xc79a45; // 灯杖。先から硝子の灯壺を吊る
    S.prim('prop',new Batch().cyl(.017,.023,1.86,W,{y:.93,seg:8}).cyl(.028,.02,.06,G,{y:.03,seg:8}).cyl(.026,.026,.05,G,{y:1.5,seg:8})
      .cyl(.05,.028,.05,G,{y:1.86,seg:8}).cone(.085,.1,G,{y:2.16,seg:8}).sph(.02,G,{y:2.22,seg:6,hs:4}));
    S.prim('prop',lit(new Batch().sph(.096,0xffc94a,{y:1.99,sy:1.12,seg:10,hs:7,shade:0}),1.7));
    S.prim('prop',lit(new Batch().sph(.045,0xfff4cf,{y:1.97,z:.062,sy:1.3,sz:.9,seg:8,hs:6,shade:0}),1.8),{noOl:true});
    const c=new Batch();for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2;c.box(.011,.24,.011,G,{x:Math.sin(a)*.1,y:1.99,z:Math.cos(a)*.1});}S.prim('prop',c,{noOl:true});}
  else if(p==='bar'){const T=0x565f74,G=0xd8b45a; // 堰の閂。角鉄の太い棒
    S.prim('prop',new Batch().box(.07,.94,.07,T,{y:.49,shade:.3}).box(.092,.1,.092,G,{y:.05}).box(.09,.035,.09,G,{y:.965}).box(.08,.06,.08,0xb5382a,{y:.74}).box(.08,.025,.08,0xb5382a,{y:.67}));}
  else if(p==='imo'){ // 干し芋
    S.prim('prop',new Batch().box(.07,.15,.022,0xffb84d,{y:.05,rx:.1,shade:.12}).box(.055,.13,.022,0xffd27a,{x:.035,y:.06,z:.014,rz:-.25,shade:.1}));}
}
/** 物を持たない身ぶりのとき、そばに立てておく場所 */
export const BESIDE={hammer:o=>({at:[-.46,0,.02],yaw:.5}),staff:o=>({at:[-.33,0,.02],up:[.05,1,0]}),bar:o=>({at:[-.42,0,.08],up:[.04,1,0]})};
