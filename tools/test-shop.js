// 行商: node tools/shot.mjs 出力.png "$(cat tools/test-shop.js)" 1280 720 "&story&new"
const S=G.story,P=G.player,F=G.flags,sl=n=>new Promise(r=>setTimeout(r,n)),I=G.input;
G.ui.speed=9999;G.ui.auto=.1;
for(let i=0;i<4000&&(G.cutscene||S.busy||!F.goal);i++){G.run(.2);await sl(2);}
G.ui.auto=0;F.zeni=40;P.hp=1;
const go=n=>{const a=G.actors[n];P.place(a.pos.x+Math.sin(a.ry)*1.3,a.pos.y,a.pos.z+Math.cos(a.ry)*1.3,a.ry+Math.PI);G.run(.3);return G.near&&(typeof G.near.label==='function'?G.near.label():G.near.label);};
const buttons=()=>[...document.querySelectorAll('.ch button')];
const step=async()=>{I.press('act');G.run(.05);I.release('act');G.run(.15);await sl(4);};
const buy=async k=>{let d=0,used=0;S.shop('行商0').then(()=>d=1);for(let i=0;i<300&&!d;i++){const b=buttons();if(b.length&&!used){used=1;b[k].click();G.run(.1);await sl(4);}else await step();}return{終:d,貝銭:F.zeni,体力:P.hp,上限:P.maxHp,守り塩:F.mamori||0};};
const near=[go('行商1'),go('行商0')],前=P.maxHp,r=[await buy(0),await buy(1),await buy(1)];
go('行商0');S.shop('行商0');for(let i=0;i<60&&!buttons().length;i++)await step();
for(let i=0;i<60;i++){G.tick(1/60);G.frame(1/60);}
return {near,前,r};
