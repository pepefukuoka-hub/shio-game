// 章を進める出来事。人物も筋も書き下ろし
import * as THREE from 'three';
import {spawnEnemy} from '../actors/enemies.js';
const near=(G,a,r)=>!G.cutscene&&G.zone.name==='umi'&&G.player.state!=='boat'&&Math.hypot(G.player.pos.x-a.x,G.player.pos.z-a.z)<r;
const before=(a,d=2.3)=>({x:a.x+Math.sin(a.ry)*d,y:a.y,z:a.z+Math.cos(a.ry)*d,ry:a.ry+Math.PI});
const reward=G=>{const P=G.player;P.maxHp++;P.hp=P.maxHp;G.ui.hp();};
export const EVENTS={
  async begin(S,G,F){
    F.ch=1;F.sky='asa';F.zeni=0;G.player.hasFlute=false;S.stage();const a=S.at('塩田');
    await S.scene(async()=>{
      G.ui.fade(1,0);G.player.place(a.x,a.y,a.z,a.ry);G.player.anim='work';G.cam.shot([a.x+26,a.y+16,a.z+20],[a.x-8,a.y,a.z-8],0,46);
      await G.wait(.6);G.ui.fade(0,2.5);
      await S.say('',['海は、ひとつながりの水でできている。','だれかの浜が満ちるとき、だれかの浜は引いている。','そのことを、わたしはまだ、言葉でしか知らなかった。']);
      await G.ui.title('一　干いた浜','入浜',2.6);
      S.close('トセ',2.4,.8,1.6);G.player.anim=null;G.player.fig.express('sad');
      await S.say('トセ',['……今日も、白くならない。','ばあちゃん、樋門を見るって言ってたな。']);G.player.fig.express('calm');
    });
    S.goal('樋門にいるハマネと話す','樋門');G.ui.hint?.('{move} で歩く。海図は {map}',7);
    const h=G.actors['ハマネ'];await G.until(()=>near(G,h.pos,4.5));
    await S.scene(async()=>{
      S.face('ハマネ','トセ');S.face('トセ','ハマネ');S.close('ハマネ');await G.wait(.8);
      await S.say('ハマネ',['四十日だよ、トセ。','満ち潮ってのは、忘れ物をしても取りに戻るもんだ。','それが、来ない。']);
      S.close('トセ');await S.say('トセ',['樋門が錆びて、閉じたままだからじゃない？']);
      S.close('ハマネ');await S.say('ハマネ',['開けたって、水がなけりゃ同じさ。','……まあ、開けてごらん。その鉤棒は飾りじゃない。']);
    });
    S.goal('鉤棒で樋門を引き上げる','樋門');
  },
  async yui_gate(S,G,F){
    if(F.gate)return;F.gate=true;await G.wait(1.6);const a=S.at('樋門');
    if(!F.flute)await S.scene(async()=>{
      const h=G.anchors['土笛の窪み']||a;G.cam.shot([h.x-2.6,h.y+2.1,h.z+.9],[h.x,h.y+.1,h.z],1.2,42);
      await S.say('トセ',['底に、何か埋まってる。','……焼きものだ。穴が、六つ。']);
      G.audio.sfx('get');G.player.hasFlute=true;F.flute=true;G.player.anim='flute';S.close('トセ',2,.5);
      await S.say('',['土笛「ユルブエ」を見つけた。']);G.player.anim=null;
      S.close('ハマネ');await S.say('ハマネ',['それを、どこで。'],'shock');
      await S.say('ハマネ',['……いや。吹くなら、高く吹きな。低くは、よしておくれ。']);
      await S.say('トセ',['知ってるの？ これ。']);await S.say('ハマネ',['風の音がするねえ。'],'closed');
    });
    S.goal('笛を高く吹いて、西の潮を満たす','樋門');G.ui.hint?.('{flute} を押し続けて、上へ。高い音で西が満ちる',9);
    await G.until(()=>!G.cutscene&&G.tide.west>-.35);
    await S.scene(async()=>{
      const b=S.at('塩田');G.audio.sfx('water_up');G.cam.shot([b.x+20,b.y+11,b.z+16],[b.x-4,b.y,b.z-6],1.8,48);await G.wait(1.8);
      await S.say('村の人',['水だ。……水だ！ 溝に水が走っとる！']);await S.say('ハマネ',['戻っちまったねえ。'],'sad');
      await S.say('トセ',['ばあちゃん、なんで泣いてるの。']);
      const c=S.at('流れ着く浜');F.soyo=true;S.put('ソヨ','流れ着く浜',{pose:'down',mute:true});
      G.cam.shot([c.x+8,c.y+4,c.z+8],[c.x,c.y+.4,c.z],1.6,44);await S.say('村の人',['おおい、浜に子どもが流れ着いたぞ！']);
    });
    S.goal('浜へ走る','流れ着く浜');await G.until(()=>near(G,G.actors['ソヨ'].pos,3.4));
    await S.scene(async()=>{
      const s=G.actors['ソヨ'];S.face('トセ','ソヨ');S.close('ソヨ',2.2,.6);await S.say('トセ',['ねえ。聞こえる？']);
      s.pose='sit';await G.wait(.8);await S.say('ソヨ',['……屋根。わたしの屋根、どこ。'],'shock');
      await S.say('トセ',['屋根？ 舟じゃなくて？']);await S.say('ソヨ',['うちのだもん。きのうまで、うちに乗ってた。'],'sad');
      s.pose=null;S.close('トセ');await S.say('トセ',['わたしはトセ。樋門番。あなたは？']);
      S.close('ソヨ');await S.say('ソヨ',['ソヨ。九つ。低い島の。','……おなかは、すいてないよ。']);
    });
    await G.fade(.8,()=>{F.sky='yuu';F.ch=2;S.stage();const p=before(S.at('ハマネの家'));G.player.place(p.x,p.y,p.z,p.ry);});
    await S.scene(async()=>{
      S.face('ハマネ','トセ');S.close('ハマネ');
      await S.say('ハマネ',['潮は、ガンジが堰に溜めこんでいるのさ。潮番頭のね。','海のまんなかの、あの石垣だよ。']);
      S.close('トセ');await S.say('トセ',['なら、開けてもらう。笛だけじゃ、いつ止まるか分からない。']);
      S.close('ハマネ');await S.say('ハマネ',['堰の輪は太い。その鉤じゃ折れる。','鉄穴島のクガに、打ち直してもらいな。']);
      await S.say('ハマネ',['舟はひびだらけだ。歩くんなら、北の浅瀬だね。','潮を……うんと引かせれば、底が道になる。'],'sad');
    });
    F.sky='hiru';G.env.set('hiru',6);S.goal('北の浅瀬へ。笛を低く吹いて、海の底を歩く','北の口');
    await G.ui.title('二　三夜の炉','鉄穴島',2.6);S.enemies();S.lesson();
  },
  async kuga(S,G,F){
    F.metKuga=true;
    await S.say('クガ',['入浜の子か。潮を引かせて来たな。床が、ずっと低く唸ってた。']);await S.say('トセ',['聞こえたの？ 笛が。']);
    await S.say('クガ',['左の耳は死んでる。だから足で聞く。右より、よく聞こえる。'],'smile');await S.say('トセ',['堰を開ける鉤がほしいんです。']);
    await S.say('クガ',['打ってやりたいが、鉄がない。','三晩で壊すはずの炉を、わたしは壊せなかった。惜しくてな。','そうしたら、中で育っちまった。ケラが。'],'sad');
    await S.say('クガ',['行くなら、うなりを覚えろ。','ふたつの音が近いと、わんわん鳴る。合えば、止まる。','そこの石に聞かせてやれ。']);
    S.stone();S.goal('石に笛を合わせ、うなりを止める','クガの鍛冶場');
  },
  async ishi(S,G,F){
    F.ro_open=true;await G.wait(.5);
    await S.scene(async()=>{S.close('クガ');await S.say('クガ',['いい足だ。いや、いい耳か。','炉の口を開ける。鉄を、連れて帰ってこい。'],'smile');});
    S.goal('三夜の炉へ入る','炉の口');
  },
  async enter_ro(S,G,F){await G.go('ro');if(!F.ro_seen){F.ro_seen=true;await G.ui.title('三夜の炉','',2.2);}},
  async ro_tool(S,G,F){F.fuigo=true;S.give('fuigo');},
  async ro_clear(S,G,F){
    if(F.ro_clear)return;F.ro_clear=true;F.boat=true;F.ch=3;F.sky='yuu';reward(G);
    await G.go('umi',before(S.at('クガの鍛冶場')));S.stage();
    await S.scene(async()=>{
      S.close('クガ');G.audio.sfx('clang');await S.say('クガ',['ほら。芯までケラの鉄だ。','炉は、壊したな。']);
      S.close('トセ');await S.say('トセ',['……ごめんなさい。']);
      S.close('クガ');await S.say('クガ',['謝るな。壊すまでが仕事なんだ。三年、終われなかった。'],'smile');
      G.audio.sfx('get');await S.say('',['「堰の鉤」を受け取った。塩粒がひとつ増えた。']);
      await S.say('クガ',['舟も釘で継いでおいた。船着きにある。','さっきから、屋根の子が乗って待ってる。']);
    });
    S.moorNear('鉄穴の船着き');S.goal('舟で、海のまんなかの潮堰へ','閘門西');await G.ui.title('三　呼ばぬ灯','灯明島',2.6);
  },
  async seki_gate(S,G,F){
    if(F.seki_open)return;
    await S.scene(async()=>{
      const a=G.actors['ガンジ'];if(a)G.cam.shot([a.pos.x-5,a.pos.y+1,a.pos.z+4],[a.pos.x,a.pos.y+1.5,a.pos.z],1.2,40);
      await S.say('ガンジ',['その鉤。クガが、炉を壊したか。']);await S.say('トセ',['潮を返してください。入浜の塩田が死にます。']);
      await S.say('ガンジ',['塩田か。……塩の話を、するんだな。おまえも。'],'angry');await S.say('トセ',['どういう意味ですか。']);
      await S.say('ガンジ',['閘門は通してやる。東を見てこい。','ただし灯がないと、沈め島への水路は読めん。トモリに会え。','それと、笛は吹くな。吹けば、だれが濡れるか考えろ。']);
      await S.say('ソヨ',['ガンジのおじさん。','……トセは、まだ知らないの。'],'sad');
    });
    F.seki_open=true;S.goal('閘門を抜けて、灯明島へ','灯明の船着き');
  },
  async tomori(S,G,F){
    F.metTomori=true;
    await S.say('トモリ',['舟の音がしました。三年ぶりです。','お茶を……ああ、湯のみがひとつしかない。'],'shock');await S.say('トセ',['灯は、ともさないんですか。']);
    await S.say('トモリ',['大きな港に明るい灯ができて、こちらへは、だれも来なくなりました。','ある晩、わたしは思ったんです。呼んでも来ないなら、と。'],'sad');
    await S.say('トモリ',['消した夜に、舟が沈みました。来ていたんです。その晩だけ。','塔にいるのは、あの人たちです。わたしは、上がれない。'],'closed');
    await S.say('トセ',['わたしが上がります。']);await S.say('トモリ',['水は、低い所から満ちます。急がずに。']);
    F.tou_open=true;S.goal('灯明の塔をのぼる','塔の口');
  },
  async enter_tou(S,G,F){await G.go('tou');if(!F.tou_seen){F.tou_seen=true;await G.ui.title('呼ばぬ灯','',2.2);}},
  async tou_tool(S,G,F){F.toko=true;S.give('toko');},
  async tou_clear(S,G,F){
    if(F.tou_clear)return;F.tou_clear=true;F.ch=4;F.sky='yoru';reward(G);const k=S.at('塔の口');await G.go('umi',{...k});S.stage();
    await S.scene(async()=>{
      const b=S.at('沈め島の村');G.cam.shot([k.x+4,k.y+9,k.z+6],[b.x,b.y,b.z],1.5,30);G.audio.sfx('lamp');
      await S.say('トモリ',['ともった……。ああ、ほら。水路が見えます。']);await S.say('トセ',['あれは？ 海のなかに、屋根がならんでる。']);
      await S.say('トモリ',['沈め島です。海のなかでは、ありません。','あれは、村です。'],'closed');
      G.player.fig.express('shock');S.close('トセ',1.9,.5);await G.wait(1.6);await S.say('トセ',['……ソヨの、屋根。']);
    });
    S.goal('沈め島へ','沈め島の村');S.arrive();await G.ui.title('四　沈め島','',2.6);
  },
  async shizume(S,G,F){
    const f=G.tide.floodTime;
    if(!F.sawShizume){
      await S.scene(async()=>{
        S.face('ソヨ','トセ');S.face('トセ','ソヨ');S.close('ソヨ');await S.say('ソヨ',['おかえり、って言うところなんだけど。','床がないの。']);
        S.close('トセ');await S.say('トセ',['いつから、こんな。']);S.close('ソヨ');
        await S.say('ソヨ',f>60?['笛が低く鳴るたび。何回も。何回も。','わたし、数えてたよ。言えなかった。']:f>20?['笛が低く鳴ると、来るの。水。','最初の夜、わたしは屋根にいた。']:['一回で、じゅうぶんだよ。','トセが海の底を歩いた日。'],'sad');
        G.player.fig.express('shock');S.close('トセ',1.8,.5);await S.say('トセ',['西を引かせたら、東が満ちる。','……言葉では、知ってた。']);
        const c=await G.ui.choice('ソヨに、なんと言う？',['ごめんなさい','どうして黙ってたの','何も言えない']);
        S.close('ソヨ');await S.say('ソヨ',[['それ、いちばんに聞きたかったのか、分かんない。'],['だって、トセの村、うれしそうだったから。'],['うん。わたしも、なんて言うか決めてなかった。']][c],'sad');
        await S.say('ソヨ',['蔵に行って。昔のことが彫ってある。','トセだけじゃ、ないから。']);
      });
      F.sawShizume=true;
    }
    S.goal('記録の蔵を調べる','記録の蔵');const k=S.at('記録の蔵');await G.until(()=>near(G,k,3.2));
    await S.scene(async()=>{
      G.cam.shot([k.x+Math.sin(k.ry)*3,k.y+2.2,k.z+Math.cos(k.ry)*3],[k.x,k.y+1.2,k.z],1.2,40);
      await S.say('',['潮の配り、入浜より申し送り。','「夏の大潮、余りは低き島へ流すこと。」','同じ文が、六十年ぶん並んでいる。']);
      await S.say('',['いちばん新しい板の、彫った者の名。','「入浜樋門番　ハマネ」']);
      G.player.fig.express('sad');S.close('トセ',1.8,.4);await S.say('トセ',['うちの塩田が、豊かだったのは。','ばあちゃん。']);
      G.cam.kick(.5);G.audio.sfx('rumble');await G.wait(1);await S.say('ソヨ',['いまの、なに？ 堰のほう！'],'shock');
      await S.say('トセ',['溜めた潮が、石垣を押してる。','ガンジさんは、ひとりでこれを抱えてたんだ。']);
    });
    F.ch=5;F.sky='arashi';G.env.set('arashi',8);S.put('ガンジ','堰の上');G.audio.music('arashi');
    S.goal('潮堰の上で、ガンジに会う','堰の上');await G.ui.title('五　潮堰','',2.6);
  },
  async duel(S,G){
    await S.say('ガンジ',['見たか。']);await S.say('トセ',['見ました。蔵も。']);
    await S.say('ガンジ',['三千人だ。三千人が、六十年、おまえらの余りで濡れてきた。','だから閉めた。おれが閉めたら、だれも沈まん。'],'angry');
    await S.say('トセ',['でも、もう割れます！ 全部いっぺんに来る！']);await S.say('ガンジ',['割れん。おれが立っているうちはな。','鉤をよこせ。堰を、釘づけにする。']);
    await S.say('トセ',['渡せません。','あなたも一緒に、流される。']);await G.go('seki');
  },
  async seki_clear(S,G,F){
    F.ch=6;F.tideHold=true;G.tide.hold=true;F.sky='yuu';const P=G.player;P.hp=P.maxHp;G.ui.hp();
    const a=S.at('堰の上'),z=G.zones.umi;await G.go('umi',{...a});S.clear();S.peace();G.env.set('yuu',0);G.audio.music('gasso');
    const who=[['クガ',.30],['トモリ',.72],['ソヨ',.88],['ハマネ',.16],['ガンジ',.45]];
    who.forEach((w,i)=>{const g=(i-2)*.62+a.ry,x=a.x+Math.sin(g)*5.2,zz=a.z+Math.cos(g)*5.2;S.put(w[0],{x,z:zz,y:z.floor(x,zz,a.y+1.5).y,ry:g+Math.PI},{mute:true});});
    await S.scene(async()=>{
      G.cam.shot([a.x-Math.sin(a.ry)*5,a.y+3.4,a.z-Math.cos(a.ry)*5],[a.x+Math.sin(a.ry)*4,a.y+1,a.z+Math.cos(a.ry)*4],0,50);await G.ui.title('六　満ちる順番','',2.6);
      S.close('ガンジ');await S.say('ガンジ',['笑えよ。閉めたおれが、割った。'],'sad');
      S.close('クガ');await S.say('クガ',['笑う暇があるか。西と東の海が、ぶつかるぞ。']);
      S.close('ハマネ');await S.say('ハマネ',['トセの笛ひとつじゃ、ひとつの浜しか選べない。','わしが、そうだった。'],'sad');
      S.close('ソヨ');await S.say('ソヨ',['じゃあ、みんなで吹けば？']);S.close('トモリ');await S.say('トモリ',['音なら……合図の鐘が、あります。']);
      S.close('トセ');await S.say('トセ',['一人ずつ、鳴らして。わたしが合わせる。','だれの音も、消さないように。']);
    });
    const after={クガ:'足の裏まで、来た。いい。',トモリ:'ああ。……呼ばれるのは、こういう気持ちか。',ソヨ:'わたしの、いちばん高いでしょ！',ハマネ:'六十年、鳴らしてはいけない音だと思っとった。',ガンジ:'……重くないな。五人で持つと。'};
    for(let i=0;i<5;i++){
      const n=who[i][0],A=G.actors[n];S.goal(`${n}の音に合わせる（${i+1}／5）`);G.goalPos=A.pos.clone();let ok=false;
      const r={pos:A.pos.clone(),r:12,tone:who[i][1],onResonate:()=>{ok=true;}};z.resonators.push(r);A.pose='flute';G.fx.ring(A.pos.x,A.pos.y+1.2,A.pos.z,0xf7f4ea,3);
      await G.until(()=>ok);z.resonators.splice(z.resonators.indexOf(r),1);G.audio.music.join?.([1,2,3,0,4][i]);
      const t0=G.tide.t,b0=G.tide.base;let k=0;await G.until(dt=>{k=Math.min(1,k+dt/1.6);G.tide.t=t0*(1-k*.4);G.tide.base=b0*(1-k*.35);return k>=1;});
      await S.scene(async()=>{S.close(n);await S.say(n,after[n],n==='ハマネ'||n==='ガンジ'?'closed':'smile');});
    }
    await S.scene(async()=>{
      G.audio.sfx('resonate');G.env.set('asa',7);G.cam.shot([a.x+34,a.y+26,a.z+40],[a.x,a.y,a.z],5,46);G.tide.t=0;G.tide.base=0;await G.wait(6);
      await S.say('',['潮は、増えも減りもしなかった。','ただ、順番ができた。']);await S.say('',['朝は低い島が干す。昼は入浜が満ちる。','足りない日は、足りないと言う。']);
      await S.say('',['入浜は、塩田の半分を海に返した。','干潟になったそこへ、名前を知らない鳥が来た。']);
      await G.fade(1,()=>{F.ch=7;F.tideHold=false;F.sky='hiru';S.stage();const p=before(S.at('ハマネの家'));G.player.place(p.x,p.y,p.z,p.ry);});
      S.face('ハマネ','トセ');S.close('ハマネ');await S.say('トセ',['続き、聞かせて。']);await S.say('ハマネ',['長いよ。','……いちばん、よくない所から話そうかね。']);
      await G.ui.title('借り潮','おわり',5);const m=(F.mio||[]).length;
      await S.say('',[`立て直した澪標　${m}／12`,`沈め島を沈めた時間　${Math.round(G.tide.floodTime)}秒`,m>=12?'十二本の標がそろい、まよう舟はなくなった。':'海には、まだ倒れたままの標がある。']);
    });
    S.goal('');G.audio.music('umi');G.ui.toast('旅のあとの海を、自由に歩けます',5);
  },
  async miotsukushi(S,G,F){
    const n=(F.mio||[]).length;
    if(n%3===0&&n>(F.mioHp||0)){F.mioHp=n;reward(G);G.audio.sfx('get');G.ui.toast(`澪標 ${n}／12　塩粒がひとつ増えた`,4);}else G.ui.toast(`澪標 ${n}／12`);
  }
};
/** 戦いの手ほどき */
export async function lesson(S,G,F){
  if(F.lesson)return;const a=S.at('北の口');await G.until(()=>near(G,a,13));
  const e=spawnEnemy(G.zones.umi,'nuigara',a.x,a.y,a.z-3,{});F.lesson=true;if(!e)return;
  G.ui.hint?.('{focus} で相手をとらえる。{attack} を長く押して離すと、硬い殻が割れる',8);await G.until(()=>e.dead||G.over);
  if(e.dead){await G.wait(.8);G.ui.hint?.('{roll} でかわす。{guard} を直前に合わせると、相手がよろける',7);}
}
export async function arrive(S,G){const a=S.at('沈め島の村');await G.until(()=>near(G,a,22));S.event('shizume');}
export function stone(S,G){const a=S.at('クガの鍛冶場');G.zones.umi.resonators.push({pos:new THREE.Vector3(a.x+2.6,a.y,a.z+1.2),r:7,tone:.68,onResonate:()=>S.event('ishi')});}
