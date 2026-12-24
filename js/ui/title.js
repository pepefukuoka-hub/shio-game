// タイトル。生きた海域の前で、潮がゆっくり満ち引きする
import {$,openScreen,buttons,confirm} from './menu.js';import {openSettings} from './pause.js';
/** つづきがあるか。G.hasSave があれば使い、なければ保存の鍵をさがす */
export function hasSave(G){try{if(G.hasSave)return!!G.hasSave();for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^karishio/.test(k)&&k!=='karishio-set')return true;}}catch{}return false;}
/** await titleScreen(G) → 'new' | 'continue' */
export async function titleScreen(G,o={}){const T=G.tide,ui=G.ui;ui.show(false);const cut=G.cutscene;G.cutscene=true;ui.fade(1,0);
  if(G.zone?.name!=='umi')await G.go('umi');const t0=T.t,h0=T.hold,sky=G.env.name;T.hold=true;T.vel=0;G.env.set('asa',0);G.audio.music('title');
  const can=o.canContinue??hasSave(G),s=openScreen(G,'title',{live:true,back:null});const nm=$('div','name',s.el,'<h1>借り潮</h1><p>満たせば、向こうで引く</p>');
  let done=null,k=0;const h1=nm.querySelector('h1');
  const u=innerWidth<innerHeight,X=-205,Z=72;G.cam.shot([X,9,Z],u?[-196,-1,0]:[-187,-2.6,0],0,46);
  s.o.tick=(_,dt)=>{k+=dt;const w=Math.sin(k*.21-.9);T.t=-.2+w*.62;const c=G.cam.shotData;if(c){c.p.set(X+Math.sin(k*.05)*4,9+Math.sin(k*.07)*.6,Z+Math.sin(k*.04)*2);c.p0.copy(c.p);}h1.style.setProperty('--lv',(50+w*24).toFixed(1)+'%');};s.o.tick(0,0);
  const list=[['つづきから',()=>done='continue',!can],['はじめから',async()=>{if(!can||await confirm(G,'はじめからにすると、いまの記録は上書きされます。','はじめる','やめる'))done='new';}],['設定',()=>openSettings(G)]];buttons(G,s,s.el,can?list:[list[1],list[0],list[2]]);
  ui.root.classList.remove('boot');ui.fade(0,1.4);await G.until(()=>done);ui.fade(1,.6);await G.wait(.65);s.close();T.t=t0;T.hold=h0;G.env.set(sky,0);G.cam.shot(null);G.cutscene=cut;ui.fade(0,.9);return done;}
