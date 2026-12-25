// 道しるべの試験: 矢印の向き、距離、詰まったときの手がかり。 node tools/shot.mjs - "$(cat tools/test-guide.js)" 1280 720 "&story&new"
const S=G.story,P=G.player,F=G.flags,I=G.input,bad=[],ok=(c,m)=>{if(!c)bad.push(m);},sl=()=>new Promise(r=>setTimeout(r)),{clue}=await import('/js/ui/guide.js');
G.ui.speed=9999;G.ui.auto=.1;for(let i=0;i<3000&&(G.cutscene||S.busy||!F.goal);i++){G.run(.2);await sl();}G.ui.auto=0;
const run=s=>{for(let i=0;i<s*60;i++)G.tick(1/60);},w=()=>document.querySelector('.objective .way');
S.goal('ためし','流れ着く浜');const a=S.at('村の広場');P.place(a.x,a.y,a.z,0);P.inv=1e9;let n=0;
for(let q=0;q<8;q++){G.cam.yaw=q*.785;G.cam.snapT=1;run(.5);G.frame(1/60);G.camera.updateMatrixWorld();const v=G.goalPos.clone().applyMatrix4(G.camera.matrixWorldInverse),deg=+/rotate\((-?\d+)/.exec(w().firstChild.style.transform)[1]*Math.PI/180,want=Math.atan2(v.x,-v.z),d=Math.abs(Math.atan2(Math.sin(deg-want),Math.cos(deg-want)));ok(d<.35,`矢印 ${q}: ${deg.toFixed(2)} 望み ${want.toFixed(2)}`);n++;}
const far=w().lastChild.textContent;ok(/^\d+m$/.test(far),'距離 '+far);P.place(G.goalPos.x+3,G.goalPos.y,G.goalPos.z,0);run(.4);ok(w().textContent.includes('すぐ近く'),'近い');
S.goal('笛を高く吹いて、西の潮を満たす','樋門');run(1);ok(!G.ui._h,'はじめは出ない');G.ui.hint(null);P.place(a.x,a.y,a.z,0);let t=0;for(;t<200&&!/西の潮/.test(G.ui._h||'');t++)run(1);ok(t>120&&t<170,'詰まったら出る '+t+'秒');
// ダンジョン: 進み具合ごとに違う手がかりが出る
S.event=()=>{};const go=async(z,f,o)=>{F[z]=f;delete G.zones[z];await settle(G.go(z,o));run(.3);return clue(G);};
const list={ro:[{night:0},{night:0,g0:1},{night:0,g0:1,k_bell:1},{night:0,g0:1,k_bell:1,l1:1},{night:0,g0:1,k_bell:1,l1:1,l2:1},{night:0,g0:1,k_bell:1,l1:1,l2:1,l3:1},{night:0,g0:1,k_bell:1,l1:1,l2:1,l3:1,ember:1},{night:1,g0:1},{night:1,g0:1,wheel:1},{night:1,g0:1,wheel:1,sand:1},{night:1,g0:1,wheel:1,sand:1,scale:1},{night:2,g0:1},{night:2,g0:1,s1:1,s2:1},{night:2,g0:1,s1:1,s2:1,tool:1},{night:2,g0:1,s1:1,s2:1,tool:1,pin:1},{night:2,g0:1,s1:1,s2:1,tool:1,pin:1,v_gre:1},{night:2,g0:1,s1:1,s2:1,tool:1,pin:1,v_gre:1,a:1,b:1},{night:2,g0:1,s1:1,s2:1,tool:1,pin:1,v_gre:1,a:1,b:1,wind:1},{night:3,g0:1}],
 tou:[{maki:0,tsuna:0},{maki:0,tsuna:0,shin:1},{maki:0,tsuna:1,shin:1},{maki:1,tsuna:1,shin:1},{maki:1,tsuna:1,shin:1,toko:1},{maki:2,tsuna:2,shin:1,toko:1},{maki:2,tsuna:2,shin:1,toko:1,uo:1},{maki:3,tsuna:3,shin:1,toko:1,uo:1},{maki:3,tsuna:3,shin:1,toko:1,uo:1,hisyaku:1},{maki:3,tsuna:3,shin:1,toko:1,uo:1,hisyaku:1,tobira:1}]};
for(const z in list){const L=[];for(const f of list[z])L.push(await go(z,{...f}));ok(new Set(L).size===L.length&&L.every(Boolean),z+'の手がかりが重なるか空: '+L.map((c,i)=>i+c.slice(0,8)).join('/'));ok(!w(),z+'では矢印を出さない');ok(!await go(z,z==='ro'?{night:3,g0:1,clear:1}:{maki:3,tsuna:3,shin:1,toko:1,uo:1,hisyaku:1,tobira:1,clear:1}),z+'を終えたら出さない');}
// 「休む」から見られる
await go('ro',{night:1,g0:1});I.use('touch');G.ui.pause();const b=[...document.querySelectorAll('.pause button')].find(e=>e.textContent==='手がかり');ok(b,'休むに手がかり');b?.click();await sl();ok(/鉄穴の樋/.test(document.querySelector('.body p')?.textContent||''),'手がかりの文');
return bad.length?{NG:bad}:{ok:n+'向き',距離:far,詰まり:t+'秒'};
