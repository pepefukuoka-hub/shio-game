# 作り方の決まり（担当者はまずここと DESIGN.md を読む）

**すべてオリジナル。** 既存ゲーム・アニメ・小説の名前、人物、台詞、物語、曲、効果音、図柄、部屋の配置、画面の見た目を写さない・言い換えない。DESIGN.md「避けるもの」を守る。

## 動かし方
- ビルドなしの ES modules。`python3 -m http.server` で開く。外部の素材・通信は使わない。
- 試験：`node tools/shot.mjs 出力.png "JS" [幅 高さ] [&追加クエリ]`。JS の中で `G.run(秒)` と進める。await が要る物は `await settle(G.go('ro'))`。`G.input.press('attack')`/`release`、`G.input.keys.add('KeyW')` で操作。出力を `-` にすると画像なし。
- **自分の担当ファイルだけを書きかえる。** 芯（core/ actors/player.js main.js）に足りない物があれば、勝手に変えず報告に書く。明らかな不具合の1行修正は可（報告する）。git の commit はしない。
- 画像を必ず自分で見て、見た目と遊びを確かめてから終える。

## 全体の物 `G`
`G.player` `G.zone` `G.tide` `G.cam` `G.env` `G.fx` `G.audio` `G.ui` `G.input` `G.flags`（保存される進行の印）`G.actors['名前']`（会話の口と表情が動く人物 {fig,pos}）
- 待つ：`await G.wait(秒)`、`await G.until(dt=>真になるまで)`
- 演出：`await G.scene_(async()=>{ G.cam.shot([x,y,z],[見る点],秒,画角); await G.ui.say('ハマネ',['一枚目','二枚目'],{mood:'smile'}); })`。中では操作が止まり、終わるとカメラも戻る。`G.cam.talk(話し手側pos, 相手pos)` は肩ごし
- `G.ui.choice(問い,[選択肢])`→番号、`G.ui.title(題,副題)`、`G.ui.toast(文)`、`G.ui.objective(文)`、`G.ui.bossBar(名,0..1|null)`
- `G.go('場所名',{x,y,z,ry})`、`G.fade(秒,中で行うこと)`、`G.checkpoint={x,y,z,ry}`（倒れたときの再開点）、`zone.onRetry()`
- `G.env.set('asa|hiru|yuu|yoru|arashi|ro|tou',秒)`、`G.audio.music(曲名)`、`G.audio.sfx(名)`、`G.fx.burst/ring/dust/splash/slash`、`G.cam.kick(強さ)`、`G.hitstop(秒)`
- `G.toolUse['fuigo']=P=>{}`：道具。`P.tools` に名を足し `P.tool` で装備
- 潮：`G.tide.t`（-1..1）、`G.tide.west/east`（水位）、`G.tide.floodTime`（沈め島を沈めた秒数）、`G.tide.hold=true` で固定

## 場所 `Zone`（core/zone.js）
座標は m。+y が上。人の身長 1.55、歩ける段差 0.45、よじ登れる高さ 約1.6（`noClimb:true` で禁止）、跳べる距離 約3m。
- `zone.box(x,底y,z,幅,高さ,奥行,回転,{noClimb,cam,moving})`、`zone.cyl(x,底y,z,半径,高さ)`：当たり。返り値の `y,h,solid` は動かしてよい（x,z,ry を変えたら `zone.rehash(b)`）。動く足場は `vx,vz` を入れると人が運ばれる
- `zone.add(obj,x,y,z,ry)`：見た目。当たりとは別に置く
- `zone.interact.push({pos:Vector3,r,label,enabled(),act()})`、`zone.trigger(x,z,r,fn,{once,when,y})`、`zone.onUpdate((dt,t)=>{})`
- `zone.resonators.push({pos,r,tone:0..1,onResonate,enabled(),repeat})`：うなり合わせの相手。近くで笛を吹くと、潮の代わりに音合わせになる
- `zone.water(x,z)` を上書きすると水面（泳ぎ・溺れも動く）。見た目は sea.js の `waterPlane(w,d,{depth})`、`uniforms.uT.value` に時刻を毎フレーム
- `zone.noTide=true` で笛が潮を動かさない。`zone.camScale` でカメラの距離、`zone.sky`・`zone.music`・`zone.spawn`
- ダンジョンは `class X extends Zone{constructor(G){super(G,'名');…}}`。床も壁も `box`。床の下は `floorY`

## 敵・人物（zone.entities に spawnEntity(e)）
`e={pos,radius,height,lockable,solid,dead,obj,update(dt,t),onHit({dmg,kind,from,dir})}`
- kind：`strike`(1) `heavy`(2〜3) `hook`(引っかけ) `wind`(鞴袋) `light`(灯壺)。`onHit` は `'guard'`＝弾く、`false`＝無効、ほか＝命中
- 主人公を攻撃：`G.player.hurt(1, e.pos, {heavy,noParry})` → `'hit' 'block' 'parry' 'dodged'`。`parry` なら大きくよろける
- 予備動作は雑魚 0.6〜0.8秒、大技 1.0〜1.2秒。攻撃後の隙 0.8秒。同時に攻めるのは1体
- `actors/enemies.js`：`spawnEnemy(zone,'nuigara|kani|kajiko|funashizu',x,y,z,opts)`（opts.onDie）
- `actors/npc.js`：`spawnNpc(zone,'名前',x,y,z,ry,{fig:Figureの設定, pose, talk:async()=>{}, height})` → G.actors に登録

## 見た目（core/toon.js）
- `new Batch().box(w,h,d,色,{x,y,z,rx,ry,rz,shade}).cyl(上半径,下半径,高さ,色,{seg}).cone().sph().rock().capsule().lathe([[r,y]..],色).geo(形,色,{}).mesh({outline:true|false|'thick',cast})`
- **置物は1つの Batch にまとめて描画回数を減らす**（1画面 200回以内、三角形 60万以内。スマホも対象）。動く物だけ分ける
- `buildRig(骨,on=>{on('骨').box(...)})` で骨つき。`Figure`（actors/figure.js）で人物
- 色は `PAL`（藍・生成り・錆朱・塩の白が軸）。点光源は1画面2つまで、影なし。明かりは `glowMat` の形で見せる

## 地図（西は x<0、東は x>0。+z が南）
入浜の村 (-172,2.6,112)、塩田 (-150,.35,150)、入浜の北の口 (-196,78)、割れ岩の浅瀬 (x≈-190, z -95..95、高さ約 -3)、鉄穴島の船着き (-172,2.4,-92)、たたら場 (-182,17,-138)、潮堰の台 (0,4.6,0)、灯明島の船着き (160,2.2,-98)、塔の丘 (172,20,-146)、舟の墓場 (150,-2)、沈め島の村 (178,1.35,112)、小高い丘 (206,3.2,152)。
高さは `G.world.at(x,z)`。平らな所・道は world/terrain.js の FLATS・PATHS。木や草を避ける円は `zone.reserve(x,z,r)`（置く前に呼ぶ）。

## 受け渡しの約束
**進行** `story/index.js` が持つ。ほかの担当は `G.story?.event('印', データ)` を呼ぶだけ。進行の印は `G.flags`。
- 章 `G.flags.ch`：1 入浜 → 2 鉄穴島と三夜の炉 → 3 灯明島と呼ばぬ灯 → 4 沈め島 → 5 潮堰 → 6 合奏と終章
- 地域が出す event：`yui_gate`(入浜の樋門に鉤をかけた) `enter_ro`(たたら場の口) `enter_tou`(塔の口) `seki_gate`(潮堰の閘門に鉤をかけた) `miotsukushi`(澪標を1本立てた、{id})
- 炉が出す：`ro_tool`(鞴袋を得た) `ro_clear`。塔が出す：`tou_tool`(灯壺を得た) `tou_clear`。堰の決戦が出す：`seki_clear`
- 口や門は、進行が許すまで閉まっている：`G.flags` の `ro_open` `tou_open` `seki_open` を見る（`seki_open` は閘門を舟で通れる状態）

**立ち位置** 地域の担当が `G.anchors['名']={x,y,z,ry}` を登録し、人物は進行の担当が置く。
- 西：`村の広場` `ハマネの家` `樋門`（塩田の水門、ユルブエが見つかる底） `塩田` `流れ着く浜` `入浜の舟着き` `北の口` `鉄穴の船着き` `クガの鍛冶場` `炉の口`
- 東：`灯明の船着き` `トモリの小屋` `塔の口` `墓場` `沈め島の村` `ソヨの家` `記録の蔵` `沈め島の丘` `閘門西` `閘門東` `堰の上`

**場所の名**：`umi` 海域、`ro` 三夜の炉、`tou` 呼ばぬ灯、`seki` 潮堰の決戦場（ガンジ）
**保存**：`story/save.js`。地域の状態は `G.flags` に入れれば保存される
