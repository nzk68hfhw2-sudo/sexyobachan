# AUDIT.md — GRAND CITY（`city/`）コード監査

> **注（2026-12-08 作業5回目）**：この監査は「42ファイルが1つのスコープを共有していた時点」のもの。その後、全ファイルを ES モジュールに変換した（STATE.md 作業5回目）。スコープ共有・別ファイルからの代入に関する記述（§4 など）は変換前の状態を指す。

監査日: 2026-12-08（UTC 09:30 頃〜10:05）。コードを読んで確認できた事実だけを書く。確認できなかったことは「未確認」と書く。

## 0. 前提（最初に読むこと）

### 0.1 対象と基準時点

| 項目 | 内容 |
|---|---|
| 監査対象（全行を読んだ） | `city/src/main.js` と `city/src/NN_*.js` 40 本（10〜48 の 39 本 + `99_start.js`）= **41 ファイル**、`city/public/index.html`（220 行）、基準時点の `city/build.js` / `city/package.json` / `city/release.sh` |
| 基準時点 | 上記 41 ファイルの mtime が 12/7 のままの状態（`main.js` 1128 行、合計 4,646 行）。以下「基準」と書く |
| 対象外（一覧のみ、§6） | リポジトリ直下の `src/` `dist/` `tools/` `deliver/`（別の旧作品） |
| 対象外（観測のみ、§0.3） | 監査中に別の作業で追加・変更されたファイル（Vite / TypeScript の足場、セーブ、ポーズ、テスト）。**本書の「有/無」は基準のコードについての判定**で、足場は別欄に観測として書く |

### 0.2 表記

- パスの省略: `main.js:NN`、`11_cars.js:NN` は `city/src/` の下。`index.html:NN` は `city/public/index.html`。それ以外はリポジトリ直下からのパスで書く。
- **`main.js` の行番号は現行ファイル（1129 行）のもの**。監査中の 09:53 に `main.js:1014`（ポーズ判定の 1 行）が挿入されたため、基準の 1014 行目以降は +1 した番号で書いてある。1013 行目までは基準と同じ。`NN_*.js` 40 本は監査終了時点（10:02）まで無変更。
- 「grep 無し」の対象は、断りがなければ `city/src/main.js` + `city/src/NN_*.js`（`98_bridge.js` を除く 40 本）+ `city/public/index.html`、大文字小文字を区別しない。
- 数え方: 配列リテラルの要素と、後続ファイルの `X.push(...)` の要素を行ごとに数え、該当行を読んで確かめた。内訳は §2 の各表に書く。
- 「他ファイルから使う名前」（§4.7）は、コメントと文字列を除いたコードから、トップレベル名と一致する識別子を機械的に拾ったもの（`.名前` とオブジェクトのキーは除外、既知の同名ローカル変数は除外）。

### 0.3 監査中に観測した並行変更（監査対象外。内容の正しさ・動作は未確認）

| 時刻 (UTC) | 観測 |
|---|---|
| 09:45 頃 | `city/vite.config.ts`、`city/tsconfig.json`、`city/src/boot.ts`、`city/src/types/legacy.d.ts`、`city/index.html`、`city/package-lock.json` が出現。`city/package.json` が書き換わり（version 0.38.0、`"type": "module"`、scripts: dev / build = `vite build` / preview / typecheck / test:e2e / test:unit / check）、`city/node_modules` がシンボリックリンクから実ディレクトリに変わった |
| 09:48〜09:52 | `city/build.js` 削除。`city/ROADMAP.md` → `city/HISTORY.md`。`city/release.sh` が `npm run build` を呼ぶ形に変更。`city/tools/visual/{README.md,compare.cjs,shots.cjs}`、`city/src/save/save.ts`、`city/tests/unit/save.test.ts`、直下に `CLAUDE.md` `DIRECTIVE.md` `DECISIONS.md` `CHANGELOG.md` `HUMAN_TODO.md` `ROADMAP.md` `STATE.md` `BACKLOG.md` が出現 |
| 09:53〜09:59 | `city/src/main.js:1014` に 1 行挿入（`bridge.paused` なら描画だけして return）。`city/src/98_bridge.js`（`window.GC` を公開、`capture()` / `apply()`）、`city/src/game/bridge.ts`、`city/src/save/session.ts`、`city/src/ui/pause.ts`、`city/src/ui/continue.ts`、`city/tests/e2e/flow.spec.ts`、`city/playwright.config.ts` が出現。`city/dist/` が 09:54 に再生成されている |
| 10:02 時点 | `.github/` 無し、`city/electron/` 無し（`city/tsconfig.json` の include には `electron/**/*.ts` がある）。`98_bridge.js` などは 09:59 にも書き換わっており、作業中 |

- `98_bridge.js` はファイル名が `/^\d\d_.*\.js$/` に合うので、`vite.config.ts:15` の一覧に入り、`48_bowl.js` と `99_start.js` の間に連結される。
- `vite.config.ts` のコメントは「48 plain-JS files」と書いているが、基準のファイル数は 41（48 は最大の番号）。

---

## 1. 概要

### 1.1 実際に使っている技術

| 項目 | 事実 | 根拠 |
|---|---|---|
| 3D ライブラリ | three.js **0.187.0**（固定指定）。基準時点で `city/node_modules/three` の version も 0.187.0 だった | `city/package.json:17` |
| three の import | `THREE` 全体、`GLTFLoader`、`mergeGeometries` の 3 つだけ。import 文は `main.js` にしかない | `main.js:2-4`（`^import\|^export` を grep: この 3 行のみ） |
| 言語 | 素の JavaScript。基準時点で `city/` に `*.ts`、`tsconfig`、型定義は無かった | 基準時点の `find` |
| モジュール構造 | 41 ファイルを連結して **1 つのスコープ**で実行する。`NN_*.js` に import / export は無い | 基準の `city/build.js`（削除済み。削除前に読んだ内容: `main.js` + `/^\d\d_.*\.js$/` を名前順に連結して `.build/entry.js` を作る） |
| バンドラ（基準） | esbuild の `buildSync`（`bundle`、`minify`、`format:'iife'`、`target:['es2019']`、出力 `dist/game.js`）。その前に `dist` を消して `public` を丸ごとコピー。行番号は記録していない（ファイルが現存しない） | 基準の `city/build.js` |
| バンドラ（現在・観測） | Vite。仮想モジュール `virtual:legacy-game` が同じ順で連結し、IIFE の `game.js` を出す | `city/vite.config.ts:14-21,49,55` |
| 依存（基準） | dependencies: `three` のみ。devDependencies: `esbuild ^0.25.0` のみ。lockfile 無し。入っていた esbuild の版は未確認 | 基準の `city/package.json` |
| アセット読み込み | GLB を base64 テキストで置き、`fetch` → `atob` → `GLTFLoader().parse`。2 個（`assets/player.glb.txt`、`assets/seat.glb.txt`） | `main.js:672-678,683-694` |
| テクスチャ | 画像ファイルの読み込み無し（`TextureLoader\|ImageLoader\|new Image` grep 無し）。ビル外壁は 512² の Canvas に手続き描画（色 + 発光） | `main.js:161-195` |
| BGM | `HTMLAudioElement` 2 本（`assets/title.mp3` 音量 0.9、`assets/bgm.mp3` 音量 0.6、ループ） | `main.js:19-25` |
| 効果音 | Web Audio のオシレータとノイズバッファを直接 `actx.destination` へ。音声ファイル無し | `main.js:57-76,943-952`、`10_destroy.js:34-42`、`12_npc.js:43-48`、`46_patrol.js:25-31` |
| 音声合成 | `SpeechSynthesisUtterance`（日本語の声を選ぶ） | `32_voice.js:6-21` |
| 実ファイル | `city/public/assets/`: `bgm.mp3` 2,412,597 B、`title.mp3` 443,591 B、`player.glb.txt` 1,207,324 B、`seat.glb.txt` 1,399,504 B。`city/public/_headers` | `ls` |
| 配布スクリプト（基準） | `node build.js` のあと `dist/index.html`、`game.js`、`assets/*` を `ART_DIR`（既定値はセッション用スクラッチパッドの絶対パス）へコピー | `city/release.sh:6-9`（6 行目の既定値は現行でも同じ） |

### 1.2 起動からプレイまで

「タイトル画面」という独立した状態は無い。状態は `'gate' → 'login' → 'select' → 'play'` の 4 つで、逆方向の代入は無い（`state = '` の代入は `main.js:669,706,723,738` だけ）。

| 段階 | 何が起きるか | 根拠 |
|---|---|---|
| スクリプト評価 | 全ファイルのトップレベルが順に走る。レンダラ生成、街の生成、車・住人・看板・自販機などの配置、`localStorage` の読み込みがここで終わる | `main.js:81-428`、各 `NN_*.js` のトップレベル |
| ループ開始 | `requestAnimationFrame(step)` | `99_start.js:3` |
| gate | `#gate` に題名 `GRAND CITY` とロードバー。進捗は 0.05 → 0.6 → 1 の決め打ち | `index.html:153-159`、`main.js:670-671,680,696` |
| アセット読込 | プレイヤー GLB（最初のメッシュだけ使う。失敗時はカプセル）と座面 GLB。完了で `#loginBtn` を有効化 | `main.js:683-698,611-616` |
| gate → login | `#gate` をクリック。`gc_name` を入力欄へ | `main.js:701-708` |
| login → select | フォーム送信で名前を保存。パスワード欄 `#ppass` はどこからも読まれない | `main.js:713-725`、`index.html:167-168` |
| select | キャラ 2 種（A サバイバー / B イスのひと）を選ぶ | `main.js:726-730`、`index.html:174-181` |
| select → play | `#startBtn`。BGM を game に切替、HUD 表示、武器バー生成、`equip(0)` | `main.js:731-743` |
| play 中 | gate/login/select 中は主人公のまわりをカメラが周回する。play になると追従カメラ | `main.js:1091-1102,1071-1090` |

### 1.3 メインループ

| 項目 | 事実 | 根拠 |
|---|---|---|
| 形式 | `requestAnimationFrame` の可変ステップ。固定ステップの物理は無い | `main.js:1013-1124` |
| dt | `Math.min(0.05, clock.getDelta())`。20 fps を下回るとゲーム内時間が遅くなる | `main.js:1015` |
| play 中の処理 | 入力 → 乗り物なら `flyUfo` / `driveTank` / `driveCar`、徒歩なら加速・ジャンプ・重力・屋根・押し出し・車との衝突 | `main.js:1019-1062` |
| 毎フレーム（状態に関係なく） | `animatePlayer`、カメラ、空と太陽の追従、`updateCars`、`updateWeapons`、`updateChaos`、`updateStars` | `main.js:1068-1111` |
| 他の全システム | `updateChaos` が 1 行で各ファイルの `update*` を約 40 個呼ぶ。play 中だけの分は別行 | `13_chaos.js:81,86` |
| HUD | 速度と地区名は 0.15 秒ごと。ミニマップは play 中毎フレーム描画 | `main.js:1113-1120` |
| 描画 | `renderer.render(scene, camera)` を直接呼ぶ。ポストプロセス無し | `main.js:1122` |
| 例外 | `step` に try/catch は無く、次の `requestAnimationFrame` は関数の最後。途中で例外が出るとループが止まる | `main.js:1123` |

### 1.4 グローバル状態

| 名前 | 中身 | 定義 |
|---|---|---|
| `world` | ゲーム全体の可変値。宣言時 9 フィールド、後から `Object.assign` や直接代入で増え、使われている `world.X` は 77 種。書き込みは 31 ファイルから | `10_destroy.js:4`、`21_ach.js:4`、`47_roof.js:5` |
| `state` / `loaded` / `gateDone` | 画面状態 | `main.js:669` |
| `player` | 位置・速度・向き・着座など | `main.js:534` |
| `keys`、`camYaw` `camPitch` `camDist` `camDistCur`、`jumpReq` `dashTouch` | 入力とカメラ | `main.js:748,749,762` |
| `weapon`、`GUNS` | 装備中の銃と銃の表 | `main.js:913,889` |
| 乗り物 | `drive`（車）、`ufo`、`tank`、`sgRide`（ソーセージ騎乗） | `11_cars.js:102`、`18_ufo.js:4`、`29_tank.js:9`、`19_sausage.js:6` |
| ボス類 | `boss`、`day`、`dl`、`bucho`、`moon`、`hand` | `17_boss.js:5`、`25_week.js:14`、`35_deadline.js:7`、`37_big.js:7`、`19_sausage.js:149`、`22_hand.js:7` |
| 進行・倍率 | `tod`、`life`、`law` / `base`、`perk` / `shop`、`combo`、`kiai`、`mission`、`roofSave` | `24_time.js:15`、`30_life.js:5`、`38_law.js:4-5`、`43_shop.js:4,16`、`34_combo.js:6`、`36_fly.js:5`、`14_missions.js:35`、`47_roof.js:11` |
| 実体の配列 | `blocks`、`stars`、`cars`、`npcs`、`chairs`、`sausages`、`vends`、`signs`、`patrols`、`balls` | `main.js:136,433`、`11_cars.js:5`、`12_npc.js:6`、`15_chairs.js:6`、`19_sausage.js:5`、`41_vend.js:7`、`44_neon.js:11`、`46_patrol.js:8`、`48_bowl.js:93` |
| 登録表 | `EVENTS`、`ACH`、`NEWS`、`miniMarks` | `13_chaos.js:60,21`、`21_ach.js:7`、`main.js:830` |

トップレベルの名前は 41 ファイルで合計 630 個（`let` / `const` / `function` / `class` を機械抽出）。`var` は 0 個。同名の二重定義は無い。

---

## 2. 実装済みの機能

### 2.1 街の生成

| 機能 | 事実 | 根拠 |
|---|---|---|
| 乱数 | 種 20261207 の決定的な `rand()`。街は毎回同じ | `main.js:124-127` |
| 格子 | 21×21 ブロック、ブロック 70 m、道路 18 m、全体 1866 m 四方 | `main.js:132` |
| 地区の種類 | 6 種: plaza（セントラルプラザ）、down（ダウンタウン）、mid（ミッドタウン）、res（住宅街）、harbor（ハーバー地区）、park（公園）。中心からの距離で決まり、公園は 5%（down）/ 10%（他）で混ざる | `main.js:137-146` |
| 建物 | 区画割りと高さは地区ごと。高さ 45 m 超の 80% は上部がセットバック、130 m 超はアンテナ、屋上設備あり | `main.js:255-286,313-326` |
| 外壁 | 4 種（glass / office / brick / ware）の Canvas テクスチャ + 発光マップ | `main.js:161-204` |
| ジオメトリ | 6×6 チャンク × 外壁 4 種にまとめて 1 メッシュずつ | `main.js:207-244,358-365` |
| ランドマーク | 中央の塔（円柱 5 段、計 340 m、点滅する標識灯、噴水）。当たり判定は高さ 400、HP 1800 | `main.js:332-355,1111` |
| 地面と海 | 地面、アスファルト、9000 m の海の平面 | `main.js:366-374` |
| 路面標示 | 車線の破線、横断歩道 | `main.js:375-401` |
| 木 | 公園に 26 本、res / mid の歩道に並木。InstancedMesh | `main.js:297,305-309,404-418` |
| 街灯 | 1 ブロック 8 本 × 441 ブロック。頭は `MeshBasicMaterial` で、実ライトは無い | `main.js:294,419-428` |
| 看板 | 縦（最大 1700）と横（最大 1900）、文言は各 28 種。配置は `Math.random`（毎回変わる） | `44_neon.js:8-9,48,62-92` |
| 自動販売機 | 260 台。配置は `Math.random` | `41_vend.js:6,54-60` |
| マンホール | 1 つおきの交差点 + 開始地点に 1 つ | `47_roof.js:16-43` |

### 2.2 描画

| 機能 | 事実 | 根拠 |
|---|---|---|
| レンダラ | `WebGLRenderer`、アンチエイリアスはタッチ端末以外、ピクセル比の上限 2（タッチ 1.5） | `main.js:81-82` |
| 影 | `PCFShadowMap`、平行光 1 本、影マップ 2048（タッチ 1024）、正射影 ±70 m がプレイヤーに追従 | `main.js:84-85,113-119,1104-1105` |
| トーンマップ | ACES Filmic、露出 1.25（時間帯で変わる） | `main.js:86-87`、`24_time.js:22` |
| 霧 | `FogExp2`、密度 0.00085 固定。色は時間帯で変わる | `main.js:92`、`24_time.js:17-24` |
| 空 | 半径 3000 のドームに 3 色グラデーション + 太陽のにじみを描くシェーダ。カメラに追従 | `main.js:96-111,1103` |
| 光 | 半球光 1.7、平行光 2.6 | `main.js:112-113` |
| 時間帯 | 4 相（夕方 → 夜 → 朝 → 昼）、1 相 70〜115 秒、14% の確率で順番を間違える。空・霧・光量・露出・窓の発光を変える。影の向きは変わらない | `24_time.js:5-14,17-40`、`main.js:114,1104` |
| 材質 | 建物は `MeshStandardMaterial` + 発光マップ + 頂点色。法線・粗さ・AO・金属度マップ、環境マップは無い | `main.js:197-204` |
| カメラ | 視野 60、near 0.1、far 4000。建物に当たると手前に寄る（24 点サンプル） | `main.js:93,1078-1081` |
| 画面揺れ | `shake` を各所で加算し `applyShake` で適用 | `10_destroy.js:5-11` |
| リサイズ | アスペクト比とサイズを更新。ピクセル比は更新しない | `main.js:1125-1129` |

### 2.3 プレイヤー

| 機能 | 事実 | 根拠 |
|---|---|---|
| モデル | GLB の最初のメッシュに、コード内で 14 本の骨と重みを付けて `SkinnedMesh` にする。骨の座標は決め打ち | `main.js:538-609,548-559` |
| アニメーション | sin 波で骨を回す手続き式の走り。クリップや `AnimationMixer` は無い | `main.js:631-664` |
| 着座キャラ | 座面 GLB に座った姿（キャラ B） | `main.js:618-630,688-694` |
| 移動 | 最高速 7（ダッシュ 14）m/s に各種倍率。加速は地上 12、空中 4 | `main.js:1030,1035-1037` |
| ジャンプ | 初速 9（ダッシュ 11）。重力は `world.grav` | `main.js:1038,1040` |
| 気合い浮遊 | Space 長押しで滞空。燃料 4.5 秒 × パーク。条例によっては無限 | `36_fly.js:5-19` |
| 屋上 | 屋根は上から乗れる。ビルの側面からは押し出される | `main.js:504-516,479-493,1044-1046` |
| 巨大化 | 星を取ると 9 秒間、最大 7 倍。踏むだけで周囲を壊す | `26_giant.js:5-24` |
| 体力・死亡 | 無い（`player\.(hp\|health\|dead)\|gameOver` grep 無し） | — |

### 2.4 乗り物

| 乗り物 | 事実 | 根拠 |
|---|---|---|
| 車 | 近くの車に E で乗降。加速 22（ダッシュ ×1.6）、最高 36 / 56、後退 −16、Space で跳ねる。建物や他の車に体当たりできる | `11_cars.js:103-121,122-170` |
| UFO | 最高 34 / 70、高度 2.2〜330、Space 上昇、X / 左 Ctrl 下降、射撃ボタンでビーム | `18_ufo.js:19-49,51-71` |
| 戦車 | 最高 15 / 25、ジャンプ、体当たり、戦車砲（威力 260、爆風 15）。プレイヤーから 170 m 超離れると近くへ移る | `29_tank.js:8,38-52,54-97,111-115` |
| 巨大ソーセージ | 騎乗できる。徒歩の 1.8 倍速 | `19_sausage.js:124-137`、`main.js:1030` |
| 乗降の優先順 | 戦車 → ソーセージ → UFO → 車（`toggleCar` を 3 回ラップしている） | `29_tank.js:42-52`、`19_sausage.js:124-137`、`18_ufo.js:19-32`、`11_cars.js:108-121` |
| バイク、船 | 無い | §3 |

### 2.5 交通 AI

| 機能 | 事実 | 根拠 |
|---|---|---|
| 台数 | 264 台（22×2×2×3）。車体とライトの InstancedMesh 2 つ | `11_cars.js:10-34,20-21` |
| 動き | 車線を一定速度（9〜15）で直進し、端で反対側へ回る。交差点での停止・右左折・車間の調整は無い | `11_cars.js:48-83,61` |
| プレイヤーへの反応 | 70% の車はプレイヤーの手前で減速、30% は止まらない | `11_cars.js:23,58` |
| 状態 | 0 交通 / 1 運転中 / 2 飛行中 / 3 残骸。爆発後は復活する | `11_cars.js:35-47` |
| 信号機 | 無い | §3 |

### 2.6 歩行者（住人）

数え方: `ty` に入る値を、スポーン表 `NPC_W`（`12_npc.js:13`、27 要素、うち別々の値は 16 種 = 0〜11 と 13〜16）と、別の場所で代入される値（12、17、18）から数えた。**型は 19 種（0〜18）**。速度表 `n.sp` も 19 要素（`12_npc.js:28`）。

| 型 | ふるまい | 根拠 |
|---|---|---|
| 0 | 歩く（既定） | `12_npc.js:13` |
| 1 | 腕を上げて叫ぶ | `12_npc.js:154` |
| 2 | 回転する | `12_npc.js:120` |
| 3 | T ポーズで滑る | `12_npc.js:121` |
| 4 | 巨大（2.6〜5.2 倍） | `12_npc.js:27` |
| 5 | 極小（0.3〜0.5 倍） | `12_npc.js:27` |
| 6 | 浮く | `12_npc.js:130` |
| 7 | プレイヤーについてくる。拡声器でファンになると突撃に使える | `12_npc.js:122-127`、`40_mega.js:13-19` |
| 8 | 踊る | `12_npc.js:128` |
| 9 | 土下座 | `12_npc.js:129` |
| 10 | ムーンウォーク | `12_npc.js:156` |
| 11 | 振動する | `12_npc.js:131` |
| 12 | 警官。手配度か `forceCop` でだけ出る。追いかけて「逮捕」する | `12_npc.js:24,132-140` |
| 13 | 逆立ち | `12_npc.js:143` |
| 14 | カニ歩き | `12_npc.js:144,157` |
| 15 | 行列に並ぶ | `12_npc.js:26,145-149` |
| 16 | 叫んで周囲を驚かす | `12_npc.js:150-153,185-191` |
| 17 | タクシーの客（タクシー側で代入） | `12_npc.js:142`、`42_taxi.js:33` |
| 18 | ボウリングのピン（ボウリング側で代入） | `12_npc.js:141`、`48_bowl.js:43` |

| 機能 | 事実 | 根拠 |
|---|---|---|
| 人数 | 240（タッチ端末 110） | `12_npc.js:5` |
| 描画 | 胴・頭・手足 ×4 の InstancedMesh 3 つ。手足は手続き式に振る | `12_npc.js:8-10,86-89` |
| 状態 | 0 立っている / 1 吹き飛び中 / 2 倒れている | `12_npc.js:3,50-56` |
| 再配置 | プレイヤーから 155 m 超離れたら近くに出し直す | `12_npc.js:98` |
| せりふ | 吹き出し 6 個（DOM）。通常 48、被弾 14、起き上がり 6、倒壊 8 種 | `12_npc.js:193-221`、`13_chaos.js:4-20` |
| 経路探索・回避 | 無い（`pathfind\|navmesh\|waypoint` grep 無し） | — |

### 2.7 武器

数え方: `GUNS` 配列の初期要素 10（`main.js:890-899`）+ 後続ファイルの `GUNS.push` の要素 10 = **20**。別枠で `TANK_GUN` が 1 つ（`GUNS` には入らない）。弾薬・リロードは無い（`ammo` は `main.js:887` のコメントだけ）。

| # | 名前 | 特徴 | 根拠 |
|---|---|---|---|
| 1 | ピストル | 威力 2 | `main.js:890,911` |
| 2 | リボルバー | 威力 5 | `main.js:891` |
| 3 | サブマシンガン | 威力 1.2 | `main.js:892` |
| 4 | アサルトライフル | 威力 2.2 | `main.js:893` |
| 5 | ショットガン | 9 発同時、威力 1.6 | `main.js:894` |
| 6 | スナイパー | 威力 16 | `main.js:895` |
| 7 | ミニガン | 威力 1.4 | `main.js:896` |
| 8 | ロケットランチャー | 威力 70、爆風 11 | `main.js:897,912` |
| 9 | レーザーガン | 威力 2.6、住人を貫通 | `main.js:898`、`12_npc.js:80` |
| 10 | プラズマキャノン | 威力 28、爆風 6 | `main.js:899,912` |
| 11 | 重力銃 | 当たった周囲を浮かせる | `16_weapons2.js:77,94` |
| 12 | 住人射出砲 | 住人を弾として撃つ | `16_weapons2.js:80` |
| 13 | ブラックホール砲 | 吸い込む穴を置く（同時 3 個まで） | `16_weapons2.js:90,21-51` |
| 14 | 車射出砲 | 近くの車を撃ち出す | `20_weapons3.js:37,22-34` |
| 15 | ビル生やし銃 | ビルを伸ばす / がれきから生やす（上限 300 m） | `20_weapons3.js:40,5-21,44` |
| 16 | ソーセージ銃 | ソーセージを撃ち出す | `27_sgun.js:33,36` |
| 17 | イス召喚笛 | イスを呼んで爆弾にする | `34_combo.js:63,66,39-61` |
| 18 | うどんワイヤー | 狙った場所へ引っぱる | `36_fly.js:58,61,29-56` |
| 19 | 拡声器 | 住人をファンにして突撃させる | `40_mega.js:67,70` |
| 20 | ボウリング銃 | 球を転がす（同時 5 個） | `48_bowl.js:144,147,93-142` |
| 別枠 | 戦車砲 | 威力 260、爆風 15。戦車に乗っているときだけ | `29_tank.js:8,54-62` |

| 機能 | 事実 | 根拠 |
|---|---|---|
| 切替 | 数字キーは 1〜10 番目だけ。11 番目以降は R / T、武器バー、タッチの ◀▶ | `main.js:754,927-934`、`28_touch.js:13-19` |
| 射撃 | 左クリック、F / G、タッチの FIRE | `main.js:754,769,794-796` |
| 照準 | カメラから前方へ一定間隔で点を進めて `solidAt` で調べる。`Raycaster` は使っていない | `14_missions.js:5-12` |
| 弾 | プール 90 発 + 火花 40 個。プールが空だと発射されない | `main.js:936-940,961` |
| 当たり | `hitEntities` が車・イス・住人・ボス類・看板・自販機などを順に判定 | `12_npc.js:58-84`、`main.js:972-1004` |

### 2.8 破壊

| 機能 | 事実 | 根拠 |
|---|---|---|
| 建物の HP | 体積の立方根から決まる。被弾で色が暗くなる | `main.js:284`、`10_destroy.js:23-33` |
| 倒壊 | HP 0 で頂点を書き換えて沈む。高さ 45 m 超は周囲に連鎖ダメージ | `10_destroy.js:44-73,61` |
| 再建 | がれきは 45〜95 秒後に、元と違う高さで生え直す | `10_destroy.js:76-106` |
| 塔 | 倒れると横倒しになり、戻らない | `10_destroy.js:52-55,107-116` |
| 瓦礫 | InstancedMesh 280 個（タッチ 140） | `10_destroy.js:123-154` |
| 爆風 | `blast()` が建物・車・住人・イス・ソーセージ・ボス類・自販機・パトカーに作用 | `10_destroy.js:157-185` |
| 地図への反映 | 倒壊した建物を大地図の Canvas に塗る | `10_destroy.js:22`、`main.js:811-828` |

### 2.9 手配度と警察

| 機能 | 事実 | 根拠 |
|---|---|---|
| 手配度 | `world.heat`。カオス度の加点 ÷ 450 で増え、上限 6。毎秒 0.045 減る。表示は 0〜5 | `13_chaos.js:38`、`15_chairs.js:70-73,81` |
| 警官 | 表示レベル × 3 人まで出る。徒歩で触れると「逮捕」: プレイヤーが跳ね上げられ、手配度 −1.5、`world.arrests` +1。それ以外の罰は無い | `15_chairs.js:79`、`12_npc.js:132-140` |
| パトカー | 6 台。手配度 3 で 1 台、4 で 2 台、5 で 4 台、6 で 6 台。建物をすり抜けて追う。徒歩なら「職務質問」で飛ばされる | `46_patrol.js:7,57-88,81-84` |

### 2.10 お題（ミッション）

| 機能 | 事実 | 根拠 |
|---|---|---|
| 種類 | 7 種。「ビルを n 棟」「住人を n 人」「車を n 台」「時速 n km」など、制限時間つきでランダムに出る | `14_missions.js:24-32` |
| 進行 | 達成で 600 × 連続数のカオス度。失敗で連続がリセット | `14_missions.js:36-58,52` |
| 物語・順番のある任務 | 無い | §3 |

### 2.11 ミニゲームと活動

| 名前 | 内容 | 根拠 |
|---|---|---|
| タクシー | 手を挙げた客を乗せて目的地まで運ぶ。運賃はカオス度 | `42_taxi.js:24-89` |
| だるまさんがころんだ | 55 秒。振り向いている間に動くと捕まる。開始 200 秒後から | `45_daruma.js:9-115` |
| ボウリング | 道路にレーン。住人がピン。開始 75 秒後から | `48_bowl.js:9-90` |
| 行列 | 住人の列に 5 秒並ぶと +450 | `39_queue.js:5-22` |
| 自動販売機 | 叩くとランダムに何か出る。1 台 4 回まで | `41_vend.js:6,62-91` |
| マンホール | 徒歩・車・戦車で乗ると打ち上げられる。徒歩は近くの一番高い屋上を越える高さ | `47_roof.js:44-62` |
| 津波サーフ | 津波にジャンプで乗る | `23_wave.js:27-71` |

### 2.12 収集物

| 名前 | 数 | 事実 | 根拠 |
|---|---|---|---|
| 星 | 40 | 位置は種つき乱数。取ると +200 と巨大化。取った星は 30 秒ごとのタイマーで復活する。保存されない | `main.js:433-463`、`14_missions.js:61-67` |
| 屋上のやる気 | 最大 90 | 位置は専用の乱数（種 90210）。+600。全部取ると周回 +1、+20000。`gc_roof` に保存。実行時の実数は未確認（ループ条件上 90 以下） | `47_roof.js:6,65-94` |
| 金（漢字の雨） | 同時に最大 10 | 雨の中の「金」を拾うと +300、`life.kin` に累計 | `31_rain.js:6,58-60` |

### 2.13 経済・ショップ・強化

| 機能 | 事実 | 根拠 |
|---|---|---|
| 通貨 | 独立したお金は無い。「電波ポイント」= 生涯カオス度 − 使った額 | `43_shop.js:19` |
| カオス度 | ほぼ全ての行動で `addChaos`。倍率は生涯レベル、条例、夜 ×1.5、金曜 ×2、コンボ | `13_chaos.js:32-41` |
| パーク | 8 種（spd 足腰、dmg 握力、bla 火薬、kia 気合い、fan、tax、cmb、luk）× 5 段階。価格 2000 / 5000 / 12000 / 30000 / 70000 | `43_shop.js:5-15,20-35` |
| 生涯レベル | `floor(sqrt(生涯カオス度 / 1500))`、12 段の称号、倍率 1 + min(50, n) × 0.03 | `30_life.js:4,7-9` |
| ランク | セッション内のカオス度で 12 段 | `13_chaos.js:29` |
| コンボ | 9 段。時間内に加点を続けると倍率が上がる | `34_combo.js:5-28` |

### 2.14 実績

数え方: `ACH` 配列の初期要素 30（`21_ach.js:8-36` に 29、`:38` に 1）+ 後続ファイルの `ACH.push` の要素 62 = **92 件**。id は **91 種**（`'bg1'` が 2 回: `37_big.js:100` と `48_bowl.js:151`）。

| ファイル:行 | 件数 | ファイル:行 | 件数 | ファイル:行 | 件数 |
|---|---|---|---|---|---|
| `21_ach.js:8-38` | 30 | `31_rain.js:73-74` | 2 | `41_vend.js:125` | 3 |
| `22_hand.js:92` | 3 | `33_tilt.js:34` | 1 | `42_taxi.js:90` | 3 |
| `23_wave.js:73` | 2 | `34_combo.js:29-31,68` | 4 | `43_shop.js:71` | 3 |
| `24_time.js:41` | 1 | `35_deadline.js:91-93` | 3 | `44_neon.js:121` | 1 |
| `25_week.js:89` | 2 | `36_fly.js:24,63` | 2 | `45_daruma.js:117` | 3 |
| `26_giant.js:26` | 1 | `37_big.js:100-101` | 2 | `46_patrol.js:89` | 3 |
| `27_sgun.js:38` | 1 | `38_law.js:37` | 1 | `47_roof.js:151-152` | 7 |
| `29_tank.js:129-131` | 3 | `39_queue.js:23` | 2 | `48_bowl.js:150-151` | 4 |
| `30_life.js:38-39` | 2 | `40_mega.js:74` | 3 | | |

| 機能 | 事実 | 根拠 |
|---|---|---|
| 判定 | 各実績が条件の関数を持ち、定期的に調べる。解除で +500 とバナー | `21_ach.js:62-74` |
| 保存 | 解除した id の配列を `gc_ach` に | `21_ach.js:39-40,69` |
| 一覧 | `#achPanel`（B キーか「実績」ボタン） | `21_ach.js:48-61,75-77` |

### 2.15 イベント

数え方: `EVENTS` 配列の初期要素 10（`13_chaos.js:61-70`）+ 後続ファイルの `EVENTS.push` の要素 20 = **30**。最初は 22 秒後、以後は終了から 20〜38 秒後にランダムで 1 つ始まる（`13_chaos.js:72-78,87-88`）。

| # | 名前 | 根拠 | # | 名前 | 根拠 |
|---|---|---|---|---|---|
| 1 | 重力さんが有給を取りました | `13_chaos.js:61` | 16 | 建築ラッシュ（無許可） | `20_weapons3.js:46` |
| 2 | 本日の天気：くるま | `13_chaos.js:62` | 17 | 運営の手が入ります | `22_hand.js:91` |
| 3 | 住人が成長期に入りました | `13_chaos.js:63` | 18 | 津波（概念）が来ます | `23_wave.js:72` |
| 4 | 全住人があなたに用があります | `13_chaos.js:64` | 19 | あなたが成長期に入りました | `26_giant.js:25` |
| 5 | 強制ダンスタイム | `13_chaos.js:65` | 20 | 納車のお知らせ（頼んでない） | `29_tank.js:123` |
| 6 | 街が呼吸をはじめました | `13_chaos.js:66` | 21 | 漢字が降ってきます | `31_rain.js:71` |
| 7 | 空の色を間違えました | `13_chaos.js:67` | 22 | 地面が斜めです | `33_tilt.js:32` |
| 8 | あなたの足が本気を出しました | `13_chaos.js:68` | 23 | 納期が前倒しになりました | `35_deadline.js:89` |
| 9 | 住人が一斉に離陸します | `13_chaos.js:69` | 24 | 部長が着席します | `37_big.js:98` |
| 10 | ビルが自主的に退職します | `13_chaos.js:70` | 25 | あなたの人気が、理由なく急上昇 | `40_mega.js:72` |
| 11 | イスのひとが育ちました | `15_chairs.js:66` | 26 | 自販機が、集まってきました | `41_vend.js:123` |
| 12 | 警察（概念）が本気を出しました | `15_chairs.js:67` | 27 | 看板が、いっせいに文字化け | `44_neon.js:120` |
| 13 | 空から請求書（隕石）が届きます | `16_weapons2.js:72` | 28 | だるまさんが、ころびません | `45_daruma.js:116` |
| 14 | ソーセージの大移動 | `19_sausage.js:138` | 29 | マンホールが、いっせいに噴射 | `47_roof.js:150` |
| 15 | 月が近いです | `19_sausage.js:220` | 30 | ボウリング場が、道路に開店 | `48_bowl.js:149` |

（# は配列に入る順 = ファイルの連結順）

イベントとは別に、時間で自動的に出るもの:

| 名前 | 事実 | 根拠 |
|---|---|---|
| 市長（歩くビル） | 開始 55 秒後から。HP 500 × 1.45^(世代−1)、報酬 6000 × 1.3^(世代−1) | `17_boss.js:26-47,49-88` |
| 曜日ボス | 7 種の立方体。HP 240 × 1.5^週 × 係数 | `25_week.js:5-13,31-50` |
| 納期 | 45 秒のカウントダウンつきボス | `35_deadline.js:7-88` |
| 部長（巨大イスのひと） | 開始 240 秒後から | `37_big.js:7-97` |
| 漢字の雨 | 開始 55 秒後、以後 150〜300 秒ごと | `31_rain.js:24-70,27` |
| 今日の条例 | 起動のたびに 10 種から 1 つ（前回と違うもの） | `38_law.js:6-30` |
| ニュース | 70 本（`13_chaos.js:22-27` に 23、後続の `NEWS.push` に 47）。45 秒ごとに 7 本を流す | `13_chaos.js:21-28,45-48,89` |

### 2.16 UI

| 要素 | 事実 | 根拠 |
|---|---|---|
| HUD 左上 | 名前、地区、速度、時間帯、星、コンボ、気合い、カオス度、ランク、統計、最高記録、手配度、イベント名 | `index.html:191` |
| ミニマップ | 300×300 の Canvas。カメラの向きに回転。星、戦車、各種マーク | `index.html:192`、`main.js:829-853` |
| 大地図 | M キーか `#btnMap`（「マップ / ワープ (M)」）。クリックした場所へワープ。開いている間もゲームは進む | `main.js:855-884`、`index.html:194,204-208` |
| バー類 | ボス、曜日、納期、部長、タクシー、だるま。`#bossBar` 以外は JS が作る | `index.html:188`、`25_week.js:20`、`35_deadline.js:15`、`37_big.js:8`、`42_taxi.js:16`、`45_daruma.js:27` |
| 武器バー | 銃ごとのボタン | `main.js:927-934` |
| バナー、ニュース、トースト、お題 | DOM | `index.html:185-187,199`、`13_chaos.js:42-48`、`main.js:464-465` |
| パネル | 実績（`#achPanel`）、ショップ（`#shopPanel`、JS が作る、U キー） | `index.html:210-215`、`43_shop.js:60-70` |
| タッチ UI | ジョイスティック、FIRE / DASH / JUMP / 乗る、武器切替、UFO 降下。`body.touch` でレイアウトを変える | `index.html:200-201,116-145`、`main.js:784-800`、`28_touch.js:5-33` |
| エラー表示 | `window` の `error` で `<div id="err">` を追加 | `main.js:10-14` |
| ポーズ、設定画面 | 無い（基準） | §3 |

### 2.17 入力

| 入力 | 割り当て | 根拠 |
|---|---|---|
| 移動 | WASD / 矢印 | `main.js:1022-1025` |
| カメラ | マウスの左以外のボタン、またはタッチでドラッグ（仰角 −0.25〜1.2）。ホイールで距離 3〜25、Q / C で回転。ポインタロックは無い | `main.js:767-782,1026` |
| ダッシュ / ジャンプ | Shift / Space | `main.js:1029,757` |
| 乗降 | E | `main.js:753` |
| 射撃 / 武器 | 左クリック、F、G / 数字、R、T | `main.js:754,769` |
| 地図 / 実績 / ショップ | M / B / U | `main.js:756`、`21_ach.js:77`、`43_shop.js:68` |
| UFO 降下 | X / 左 Ctrl | `18_ufo.js:38` |
| タッチ | ジョイスティックと画面ボタン。`isTouch` は `(pointer:coarse)` か `'ontouchstart' in window` | `main.js:7,784-800` |
| ゲームパッド | **コード無し**（`gamepad\|getGamepads` grep 無し） | — |
| キー変更 | 無い（キーコードは直書き） | `main.js:750-759` |
| フォーカス喪失 | `keys` を空にするだけ。`weapon.firing` は戻さない | `main.js:761` |

### 2.18 音

| 機能 | 事実 | 根拠 |
|---|---|---|
| BGM 切替 | title → game。タブが隠れたら止める | `main.js:36-39,52-54,732` |
| 自動再生対策 | 最初の操作で再生をやり直す。`navigator.audioSession` があれば設定。`#sound` の案内を 700 ms ごとに確認 | `main.js:40-51,805-806` |
| BGM ON/OFF | `#btnBgm`。保存されない。効果音は止まらない | `main.js:801-804` |
| 音量調整 | 無い（マスター音量のノードが無い） | `main.js:67,75,947` |
| 声 | 住人のせりふを合成音声で読む。ON/OFF は `gc_voice` に保存 | `32_voice.js:4-34` |

### 2.19 保存（localStorage）

数え方: `localStorage.getItem` / `setItem` の呼び出し（基準の 41 ファイルで 18 箇所）のキー名を集めた。**9 種**。スキーマの版番号は無い（`version` と `schema` を grep: 無し）。

| キー | 形式 | 読む | 書く | 書く契機 |
|---|---|---|---|---|
| `gc_name` | 文字列（名前） | `main.js:707` | `main.js:718` | ログイン送信時 |
| `gc_best` | 整数の文字列 | `13_chaos.js:31` | `13_chaos.js:96` | 0.2 秒ごとの HUD 更新で、カオス度が最高記録を超えているたび |
| `gc_ach` | JSON: id の配列 | `21_ach.js:40` | `21_ach.js:69` | 実績の解除ごと |
| `gc_life` | JSON: `{chaos, destroyed, flung, sec, runs, kin}` | `30_life.js:6` | `30_life.js:12` | `pagehide`、タブが隠れた時、レベルアップ、play 中 6 秒ごと、ショップを開いた時（`30_life.js:13-14,34,36`、`43_shop.js:52`） |
| `gc_voice` | `'1'` / `'0'` | `32_voice.js:5` | `32_voice.js:29` | 声ボタン |
| `gc_law` | 前回の条例の番号 | `38_law.js:25` | `38_law.js:28` | 起動時 |
| `gc_laws` | JSON: 見た条例の番号の配列 | `38_law.js:25` | `38_law.js:28` | 起動時 |
| `gc_shop` | JSON: `{spent, lv:{id:n}}` | `43_shop.js:17` | `43_shop.js:32` | 購入時 |
| `gc_roof` | JSON: `{got:'0101…', lap, tot}`。`got` はやる気の添字順の文字列 | `47_roof.js:12` | `47_roof.js:13` | やる気を取るたび（`47_roof.js:93`） |

保存されないもの（基準）: プレイヤーの位置、取った星、セッションのカオス度、壊した建物、手配度、BGM の ON/OFF、キャラの選択、装備中の銃、ボスや曜日の進行。

### 2.20 言語

| 項目 | 事実 | 根拠 |
|---|---|---|
| 表示言語 | 日本語が直書き。`<html lang="ja">` | `index.html:2` |
| 英語の文字列 | `GRAND CITY`、`PLAYER`、`BGM ON` / `BGM OFF`、`FIRE`、`DASH`、`JUMP`、大地図の `YOU` `HARBOR` `DOWNTOWN` | `index.html:153-201`、`main.js:802,865-866` |
| 切替の仕組み | 無い（`i18n\|locale\|navigator\.language` grep 無し） | — |

### 2.21 設定

| 項目 | 事実 | 根拠 |
|---|---|---|
| BGM ON/OFF | あり。保存されない | `main.js:801-804` |
| 声 ON/OFF | あり。保存される | `32_voice.js:23-31` |
| 画質 | 選べない。`isTouch` で自動的に下がる（アンチエイリアス、ピクセル比、影マップ、住人数、瓦礫数など） | `main.js:81-82,116`、`12_npc.js:5`、`10_destroy.js:123` |
| 設定画面 | 無い | §3 |

### 2.22 デバッグ用の口

| 項目 | 事実 | 根拠 |
|---|---|---|
| `window.__gc` | 約 130 個の名前を公開（`world`、`player`、`camera`、`blocks`、`stars`、`GUNS`、`EVENTS`、`ACH`、各 `spawn*` / `start*` / `hit*`、`setLaw`、`base` など）。`setGiant(t)`、`setCam(y,p)`、`get state()`、`get giantS()`、`get sgRide()` のような、モジュール内の `let` を読み書きするための小関数を含む | `99_start.js:4` |
| コメント | `setLaw` に「also used by tests」とあるが、基準時点でテストのファイルは無い | `38_law.js:18` |
| デバッグ表示・チート UI | 無い | — |

---

## 3. 無い機能（チェックリスト）

「基準」の欄が本書の判定。「監査中の追加」は §0.3 の足場を観測しただけで、動作は未確認。

| # | 項目 | 基準 | 根拠 | 監査中の追加（観測） |
|---|---|---|---|---|
| 1 | TypeScript | 無 | 基準時点で `city/` に `*.ts` と `tsconfig` 無し | `city/tsconfig.json`、`city/src/**/*.ts` 7 本。旧コード 41 本は JS のまま |
| 2 | ES モジュール構造 | 無 | import は `main.js:2-4` だけ、`export` は 0。41 本が 1 スコープ | 新しい TS だけがモジュール。旧コードは仮想モジュール 1 個（`city/vite.config.ts:14-21`） |
| 3 | Vite | 無 | 基準は esbuild + `build.js` | `city/vite.config.ts`、`city/package.json:8-9` |
| 4 | Electron / Tauri | 無 | `electron\|tauri\|__TAURI__` grep 無し | 無し（`city/electron/` は 10:02 時点で存在しない） |
| 5 | 自動テスト | 無 | 基準時点でテストのファイル・設定無し | `city/tests/unit/save.test.ts`、`city/tests/e2e/flow.spec.ts`、`city/playwright.config.ts`（結果は未確認） |
| 6 | CI | 無 | `.github/` など CI の設定無し（基準、10:02 とも） | 無し |
| 7 | プレイ状況の保存と読込（位置、取った星）、スロット | 無 | §2.19。位置と `starGot` を保存するコード無し | `city/src/save/save.ts`（スロット auto / 1 / 2 / 3、キー接頭辞 `gc_save_`）、`session.ts`、`98_bridge.js` |
| 8 | 設定画面（解像度、全画面、VSync、画質プリセット） | 無 | `fullscreen\|vsync\|resolution` grep 無し。`setPixelRatio` は `main.js:82` の 1 回だけ | 無し |
| 9 | PBR 材質 | 一部 | `MeshStandardMaterial` は使う（`main.js:197-204`）。`normalMap\|roughnessMap\|aoMap\|metalnessMap\|MeshPhysicalMaterial\|envMap` grep 無し | — |
| 10 | HDR の空 | 無 | 空はグラデーションのシェーダ（`main.js:96-111`）。`RGBELoader\|HDRLoader\|EXRLoader\|PMREM\|scene\.environment` grep 無し | — |
| 11 | 天候（雨、霧） | 一部 | 霧は密度固定の `FogExp2`（`main.js:92`）。雨は無い。「漢字の雨」は拾える物が降る催し（`31_rain.js`）で、天候の表現ではない | — |
| 12 | カスケードシャドウ | 無 | 影は平行光 1 本（`main.js:113-119`）。`CSM\|cascade` grep 無し | — |
| 13 | SSAO | 無 | `EffectComposer\|postprocessing\|RenderPass\|SSAO` grep 無し。描画は `main.js:1122` で直接 | — |
| 14 | ブルーム | 無 | `UnrealBloom\|bloom` grep 無し | — |
| 15 | 被写界深度 | 無 | `Bokeh` grep 無し | — |
| 16 | 濡れた路面の反射 | 無 | `reflect\|mirror\|wet` grep 無し | — |
| 17 | ボリュームフォグ | 無 | `volumetric\|godray` grep 無し | — |
| 18 | 性格の違う地区 | 一部 | 6 種の区分があり、建物の高さ・区画・外壁・木が変わる（`main.js:137-146,305-326`）。工業地区・高級地区は無い。地区ごとの住人・車・店の違いは無い | — |
| 19 | 信号機 | 無 | `信号\|signal\|traffic` はコメントだけ。車は交差点で止まらない（`11_cars.js:48-83`） | — |
| 20 | 街路樹 | 有 | `main.js:297,305-309,404-418` | — |
| 21 | 店の内部 | 無 | 建物は箱の集まり（`main.js:255-286`）。`interior\|door\|indoor` grep 無し | — |
| 22 | LOD | 無 | `THREE\.LOD\|addLevel` grep 無し。チャンク単位の視錐台カリングだけ（`main.js:358-365`）。InstancedMesh の多くは `frustumCulled = false`（17 箇所） | — |
| 23 | ストリーミング | 無 | 街全体を起動時に作る（`main.js:288-365`） | — |
| 24 | 骨格アニメーションのクリップとブレンド | 一部 | `SkinnedMesh` と骨 14 本はある（`main.js:538-609`）。動きは手続き式（`main.js:631-664`）。`AnimationMixer\|AnimationClip\|crossFade` grep 無し | — |
| 25 | 足の IK | 無 | `IK` grep 無し | — |
| 26 | バイク | 無 | `bike` grep 無し。乗り物は §2.4 の 4 種 | — |
| 27 | 船 | 無 | `boat` grep 無し。海は平面 1 枚（`main.js:366-374`） | — |
| 28 | 物語のある任務 | 無 | `story\|chapter\|cutscene` grep 無し。`quest` に当たるのは `requestAnimationFrame` と `46_patrol.js:4` のコメント（questioning）だけ。あるのはランダムなお題 7 種（`14_missions.js:24-32`） | — |
| 29 | 寄り道の活動（レース、配達、タイムアタック） | 一部 | タクシー（配達に近い）、だるま、ボウリング、行列はある（§2.11）。レースとタイムアタックは無い（`race\|checkpoint\|レース\|タイムアタック` grep 無し） | — |
| 30 | お金 | 一部 | 通貨の変数は無い（`money\|cash\|wallet` grep 無し）。生涯カオス度が通貨の代わり（`43_shop.js:19`） | — |
| 31 | 服 | 無 | `cloth\|outfit` grep 無し。キャラ 2 種の選択だけ（`main.js:726-730`） | — |
| 32 | 隠れ家 | 無 | `safehouse\|garage` grep 無し | — |
| 33 | 車の改造 | 無 | `tuning` grep 無し。パーク `spd` が全乗り物の最高速を上げるだけ（`43_shop.js:6-15`） | — |
| 34 | 目的地までの経路案内 | 無 | `route\|waypoint\|pathfind\|navmesh` grep 無し。地図は印の表示とワープだけ（`main.js:831-884`） | — |
| 35 | ゲームパッド | 無 | `gamepad\|getGamepads` grep 無し | — |
| 36 | キー変更 | 無 | キーコード直書き（`main.js:750-759,1022-1029`） | — |
| 37 | 英語の文章 | 一部 | ラベル数個だけ英語（§2.20）。切替の仕組み無し | — |
| 38 | Steamworks | 無 | `steam` はコメント 1 件（`47_roof.js:45`、蒸気の意味） | — |
| 39 | クラッシュログ | 一部 | 画面に出すだけ（`main.js:10-14`）と `console.error`（`main.js:685,687,694`）。`unhandledrejection\|sentry\|sendBeacon` grep 無し。ファイルや外部への記録は無い | — |
| 40 | ポーズメニュー | 無 | `Escape` のキー処理無し。`pause` は BGM の停止だけ（`main.js:37,44,53,803,806`）。地図やパネルを開いても進行は止まらない | `main.js:1014`、`city/src/ui/pause.ts`（Esc と「メニュー」ボタン） |
| 追加 | 路面標示 | 有 | `main.js:375-401` | — |
| 追加 | 看板 | 有 | `44_neon.js` | — |
| 追加 | プレイヤーの体力・死亡・やり直し | 無 | `player\.(hp\|health\|dead)\|gameOver` grep 無し | — |
| 追加 | ポインタロック | 無 | `requestPointerLock\|pointerlock` grep 無し | — |
| 追加 | 弾薬・リロード | 無 | `ammo` はコメントだけ（`main.js:887`） | — |

---

## 4. 移行の障害（連結ファイル → ES モジュール / TypeScript）

### 4.1 (a) 別のファイルから再代入されるトップレベル `let`（14 個）

ES モジュールの import は読み取り専用なので、どれも setter か状態オブジェクトへの移動が要る。`var` は 0 個。

| 変数 | 定義 | 再代入している場所 |
|---|---|---|
| `shake` | `10_destroy.js:5` | **19 ファイル**: `11_cars.js:72,95,142,152`、`12_npc.js:137`、`16_weapons2.js:48`、`17_boss.js:32,45,69,75`、`19_sausage.js:71,108,195,198`、`20_weapons3.js:33`、`22_hand.js:75`、`23_wave.js:53`、`25_week.js:47`、`26_giant.js:23`、`27_sgun.js:18`、`29_tank.js:61,84,91`、`35_deadline.js:40,56`、`37_big.js:42,54,80`、`40_mega.js:53`、`45_daruma.js:59,94`、`46_patrol.js:79`、`47_roof.js:54`、`48_bowl.js:111,124` |
| `fwN` | `30_life.js:11` | `35_deadline.js:40`、`37_big.js:42`、`39_queue.js:20`、`41_vend.js:81`、`42_taxi.js:81`、`43_shop.js:33`、`45_daruma.js:94` |
| `camYaw` | `main.js:749` | `11_cars.js:168`、`45_daruma.js:86`、`48_bowl.js:70`、`99_start.js:4` |
| `camPitch` | `main.js:749` | `19_sausage.js:216,217`、`22_hand.js:55,56`、`37_big.js:70`、`99_start.js:4` |
| `jumpReq` | `main.js:762` | `11_cars.js:134`、`18_ufo.js:40`、`29_tank.js:76` |
| `toggleCar` | `11_cars.js:108` | `18_ufo.js:20`、`19_sausage.js:125`、`29_tank.js:43` |
| `rideH` | `19_sausage.js:6` | `29_tank.js:39,45` |
| `npcColorDirty` | `12_npc.js:40` | `40_mega.js:17`、`48_bowl.js:29` |
| `chairScale` | `15_chairs.js:5` | `38_law.js:21` |
| `sgScale` | `19_sausage.js:6` | `38_law.js:21` |
| `forceCop` | `12_npc.js:40` | `15_chairs.js:79` |
| `flashT` | `main.js:918` | `29_tank.js:60` |
| `noiseBuf` | `main.js:942` | `10_destroy.js:37` |
| `giantT` | `26_giant.js:5` | `99_start.js:4` |

### 4.2 (b) 後のファイルが再定義・ラップする関数

| 対象 | 事実 | 根拠 |
|---|---|---|
| `toggleCar` | `let toggleCar = function` を、3 つの後続ファイルが `const _toggleCarN = toggleCar; toggleCar = function …` で包む。効く順は 戦車 → ソーセージ → UFO → 車 で、ファイルの順番がそのまま優先順 | `11_cars.js:108`、`18_ufo.js:19-32`、`19_sausage.js:124-137`、`29_tank.js:42-52` |
| それ以外 | 再定義・ラップは無い（同名のトップレベル定義 0 件） | 機械抽出 |

### 4.3 (c) ファイルの順番に依存するトップレベルのコード

登録（push の順番が意味を持つ）:

| 表 | 順番の意味 | push している場所 |
|---|---|---|
| `GUNS` | 添字 = 数字キーと武器バーの並び | `16_weapons2.js:94`、`20_weapons3.js:44`、`27_sgun.js:36`、`34_combo.js:66`、`36_fly.js:61`、`40_mega.js:70`、`48_bowl.js:147` |
| `EVENTS` | 抽選の母集団 | §2.15 の 20 行 |
| `ACH` | 実績パネルの並び | §2.14 の 25 ファイル |
| `NEWS` | 抽選の母集団 | `29_tank.js:128`、`31_rain.js:72`、`33_tilt.js:33`、`35_deadline.js:90`、`37_big.js:99`、`38_law.js:29`、`39_queue.js:24`、`40_mega.js:75`、`41_vend.js:126`、`42_taxi.js:91`、`43_shop.js:72`、`44_neon.js:122`、`45_daruma.js:118`、`46_patrol.js:90`、`47_roof.js:153`、`48_bowl.js:152` |
| `miniMarks` | 描く順 | `42_taxi.js:17`、`45_daruma.js:28`、`46_patrol.js:22`、`47_roof.js:81`、`48_bowl.js:26` |

読み込み時に走り、前後のファイルの状態に依存する処理:

| 処理 | 事実 | 根拠 |
|---|---|---|
| DOM のバーの挿入 | 前のファイルが作った要素の「後ろ」に次の要素を差し込む連鎖。順番が変わると並びが変わる | `25_week.js:20` → `28_touch.js:10` → `35_deadline.js:15` → `37_big.js:8` → `42_taxi.js:16-20` → `45_daruma.js:27` |
| ボタンの並び | `#btnVoice` が先、`#btnShop` が後 | `32_voice.js:24`、`43_shop.js:62` |
| 条例の適用 | 読み込み時に `setLaw` を呼び、`world`、`chairScale`、`sgScale` を書き換える | `38_law.js:23-30,21` |
| パークの適用 | 読み込み時に `perkApply()` が `GUNS` の威力を掛ける。この時点より後に push される銃（`48_bowl.js:147`）には、次の `perkApply` まで掛からない | `43_shop.js:69,20-25` |
| 半球光の取得 | `scene.children.find(o => o.isHemisphereLight)` | `24_time.js:15` |
| 種つき乱数の消費順 | `rand()` を `main.js` → `11_cars.js:22-23` の順に使う。順番が変わると街と車の配置が変わる。`gc_roof` の `got` は街の配置に依存する添字なので、保存データの意味も変わる | `main.js:124-127`、`47_roof.js:13,78` |
| `Math.random` での配置 | 自販機と看板 | `41_vend.js:54-60`、`44_neon.js:62-92` |
| ループの開始 | 最後のファイルで `requestAnimationFrame(step)` | `99_start.js:3` |

前のファイルの関数が、後ろのファイルの `const` / `let` を実行時に使う箇所（モジュール化すると循環 import になる）:

| 使う側 | 後ろのファイルから使う名前 |
|---|---|
| `main.js`（`step` とイベント処理） | `world`、`rectAt`、`damage`、`blast`、`applyShake`（10）、`_o`、`drive`、`toggleCar`、`updateCars`、`playerVsCars`、`driveCar`（11）、`hitEntities`（12）、`addChaos`、`updateChaos`（13）、`aimTarget`（14）、`ufo`、`flyUfo`（18）、`sgRide`、`rideH`（19）、`giantS`、`starPower`（26）、`tank`、`driveTank`（29）、`tilt`（33）、`kiaiStep`（36）、`perk`（43） |
| `10_destroy.js`（`blast` など） | 11、12、13、15、17、19、25、35、37、41、43、46 の 12 ファイル |
| `12_npc.js`（`hitEntities`、`say`） | `hitBoss`（17）、`hitSausages`、`hitMoon`（19）、`hitHand`（22）、`hitDay`（25）、`hitDl`（35）、`hitBig`（37）、`hitVend`（41）、`hitSign`（44）、`hitDaruma`（45）、`hitPatrol`（46）、`fanLand`（40）、`voice`、`denpaSay`（32）、`COP_LINES`、`chairs`（15）など 16 ファイル |
| `13_chaos.js`（`addChaos`、`updateChaos`） | 14〜48 の 33 ファイル。`tod`（24）、`life`（30）、`comboHit`（34）、`law`、`base`（38）と、全ファイルの `update*` |
| その他 | `15_chairs.js` → `chairBomb`（34）、`base`（38）。`19_sausage.js` → `sgShell`（27）、`base`（38）。`21_ach.js` → `lifeText`（30）、`shopAfford`（43）。`30_life.js` → `LAWS`、`law`（38）。`47_roof.js` → `bowlCovers`（48）、`roofChainN` は使う行（`:124`）より後ろの `:149` で宣言 |

### 4.4 (d) ファイルごとの DOM id への直接依存

`$ = id => document.getElementById(id)`（`main.js:6`）を全ファイルが使う。存在チェックは無い。

| ファイル | 使う id（行） | 作る要素 |
|---|---|---|
| `main.js` | `app:88`、`stars:463`、`toast:465`、`loadBar` `loadTxt:670`、`loginBtn:697`、`gate:701,704`、`login:705,720`、`pname:707,717`、`loginForm:713`、`hudName:719,742`、`select:721,733`、`startBtn:731`、`hud:734`、`joy:735,784`、`tbtns:735`、`help:735`、`tFire:794-796`、`tJump:797-799`、`tDash:800`、`btnBgm:801-802`、`sound:805-806`、`mini:829`、`bigCanvas:854`、`bigmap:869`、`btnMap:873`、`mapClose:875`、`wCur:924`、`weapons:924,928`、`hudSpeed:1117`、`hudArea:1118`。セレクタ `#select .card:728,730`、`#weapons button:923`、`#joy i:784` | `#err:11`、武器ボタン `:930` |
| `11_cars.js` | `tCar:120` | — |
| `12_npc.js` | `bubbles:194` | `.bub` ×6 |
| `13_chaos.js` | `eventBanner:44,83`、`tickerTxt:47`、`hudEvent:77,87`、`chaos:93`、`rank:94`、`hudStat:95`、`hudBest:97`、`tCar:98,102` | — |
| `14_missions.js` | `cross:16`、`mission:38` | — |
| `15_chairs.js` | `wanted:81` | — |
| `17_boss.js` | `bossBar:33,57,86` | — |
| `18_ufo.js` | `tCar:24,28` | — |
| `19_sausage.js` | `tCar:122,131` | — |
| `21_ach.js` | `btnAch:44,46,75`、`achList:49`、`achHead:55`、`lifeStat:56`、`achPanel:59,70`、`achClose:76` | — |
| `24_time.js` | `hudTod:27` | — |
| `25_week.js` | `bossBar:20` | `#dayBar` |
| `28_touch.js` | `hud:7`、`bossBar` `dayBar:10`、`btnMap:11`、`weapons:19,20`、`tDown` `tJump:31` | `#lcol:9`、`#wsw` `#wPrev` `#wCur` `#wNext:13-14`、`#tDown:22`、`body.touch:6` |
| `29_tank.js` | `tCar:39,48` | — |
| `32_voice.js` | `btnRow:24`、`startBtn:33` | `#btnVoice` |
| `34_combo.js` | `hudCombo:25` | — |
| `35_deadline.js` | `dayBar` `bossBar:15` | `#dlBar` |
| `36_fly.js` | `hudKiai:21` | — |
| `37_big.js` | `dlBar` `bossBar:8` | `#bigBar` |
| `42_taxi.js` | `bigBar` `bossBar:16,19` | `#taxiBar:16`、`#barCol:19` |
| `43_shop.js` | `btnShop:27`、`shopList:37`、`shopHead:38`、`shopPanel:51,57`、`lifeStat` `btnRow:62`、`achPanel:66`、`shopClose:67` | `#btnShop:61`、`#shopPanel` `#shopHead` `#shopNote` `#shopList` `#shopClose:64-65` |
| `45_daruma.js` | `taxiBar:27` | `#daruBar` |

JS が作る要素の見た目は `index.html` の CSS に先に書いてある（`#dayBar:85`、`#dlBar:86`、`#taxiBar:88`、`#daruBar:90`、`#barCol:92`、`#bigBar:94`、`#shopPanel:105`、`#lcol:117`、`#wsw:130`、`#wCur:132`、`#tDown:133`、`#err:147`）。`innerHTML` を使うのは `main.js:930`、`28_touch.js:14`、`43_shop.js:65` の 3 箇所。

### 4.5 (e) 非 strict・ブラウザのグローバルに頼る書き方

| 種類 | 事実 | 根拠 |
|---|---|---|
| import が 1 ファイルだけ | `THREE` は 30 本以上、`mergeGeometries` は `11_cars.js:15,18` と `19_sausage.js:15` でも使うが、import は `main.js:2-4` だけ | — |
| グローバルへの公開 | `window.__gc` | `99_start.js:4` |
| 素の `addEventListener` | `window.` を付けない呼び出し | `21_ach.js:77`、`30_life.js:13`、`43_shop.js:68` |
| 未初期化の束縛を try で受ける | 後ろのファイルの `shopAfford` をまだ無いかもしれない前提で呼ぶ | `21_ach.js:45` |
| 後付けのフィールド | 建物の矩形に `dead` `growing` `f` `wv` `signE`、車に `hp` `shell` `burnt`、住人に `fan` `fx` `fz` `bullet` `fanShot` `sh`、イスに `bomb`、ソーセージに `shot` `g`、`player.roof` `player.lean`、`scene.userData.sky`、`towerGroup.userData.beacon` | `10_destroy.js:45,85,92,103`、`20_weapons3.js:10`、`23_wave.js:46`、`44_neon.js:69`、`12_npc.js:63`、`main.js:110,347` |
| 形だけで受け渡す | `say()` は `x y z sc ty st` を持つ物なら何でも受ける。ボスや戦車などが、そのためだけに `sc` `ty` `st` を持っている | `12_npc.js:195-200`、`17_boss.js:5` |
| 引数の代わりのグローバル | `world.quiet` を呼び出しの前後で切り替える（`12_npc.js:187-189`、`23_wave.js:49,53`、`25_week.js:76`、`33_tilt.js:23-27`、`35_deadline.js:57-61`、`37_big.js:55,80`、`39_queue.js:19`、`40_mega.js:41-51`、`42_taxi.js:58`、`47_roof.js:51`）。`forceCop = true; spawnNpc(); forceCop = false`（`15_chairs.js:79`） | — |
| 入力の流用 | タッチのボタンが `keys.Space` / `keys.KeyX` を偽装（`main.js:797`、`28_touch.js:24`）。`weapon.firing` を UFO のビームと戦車砲にも使う（`18_ufo.js:48`、`29_tank.js:105`） | — |
| 共有の作業用オブジェクト | `_o`（7 ファイル）、`_cp`（14 ファイル）、`_nc`（4 ファイル）、`_dp`（5 ファイル）、`_p`、`hurtList`（7 ファイル）。`_o` は使ったあと scale を戻す約束 | `11_cars.js:7-8`、`12_npc.js:15,85`、`10_destroy.js:118,186`、`main.js:460` |
| シェーダの差し替え | `mat.onBeforeCompile` と `customProgramCacheKey` | `44_neon.js:40-43` |
| 再描画の強制 | `void el.offsetWidth` | `13_chaos.js:47` |
| トップレベル名と同じ名前のローカル変数 | `best`（`13_chaos.js:30`）← `main.js:509`、`11_cars.js:104`、`19_sausage.js:128`、`20_weapons3.js:23`、`27_sgun.js:8`、`41_vend.js:61`、`47_roof.js:131`。`base`（`38_law.js:4`）← `main.js:251,261`。`col`（`main.js:238`）← `29_tank.js:30`、`31_rain.js:11`、`42_taxi.js:19`、`44_neon.js:18,37`。`pick`（`main.js:126`）← `44_neon.js:39`、`47_roof.js:108`。`step`（`main.js:1013`）← `41_vend.js:111`、`47_roof.js:76`。`CH`（`main.js:241`）← `44_neon.js:14`。`big`（`main.js:854`）← `48_bowl.js:108`。`flash`（`main.js:916`）← `46_patrol.js:62`。`jz`（`main.js:784`）← `41_vend.js:67`。`life`（`30_life.js:5`）← `main.js:941` の引数 | — |
| `'use strict'`、`eval`、`document.write` | ソースには無い（grep 無し）。基準の esbuild 出力が strict で動いていたかは未確認。現行の `city/dist/game.js`（09:54 生成の Vite 出力）は先頭に `"use strict"` がある | — |

### 4.6 (f) 重複しているコード

| 重複 | 場所 |
|---|---|
| ノイズバッファの生成 | `main.js:946`、`10_destroy.js:37` |
| 銃メッシュの組み立て | `main.js:902-910`、`16_weapons2.js:4-12` |
| 乱数の小関数（種つき `rr` `pick` と `Math.random` 版 `rr2` `pickNow`） | `main.js:126-127`、`10_destroy.js:119-120` |
| 格子のキー関数（中身が同じ） | `41_vend.js:25`、`44_neon.js:49`、`47_roof.js:18` |
| 点が建物の中かの判定 | `main.js:494-502`（`solidAt`）、`10_destroy.js:12-19`（`rectAt`） |
| `hurtList` を空にしながら処理するループ | `10_destroy.js:181`、`13_chaos.js:70`、`16_weapons2.js:47`、`19_sausage.js:71`、`23_wave.js:49`、`26_giant.js:22`、`35_deadline.js:59` |
| 道路の向きの判定 | `45_daruma.js:34`、`48_bowl.js:33` |
| カメラの仰角の補助 | `19_sausage.js:214-217`、`22_hand.js:53-56` |
| カメラの向きを対象へ回す | `45_daruma.js:84-87`、`48_bowl.js:68-71` |
| オシレータの効果音の定型 | `main.js:57-76`、`12_npc.js:43-48`、`46_patrol.js:25-31` |
| カメラ基準の前・右ベクトル | `main.js:1033`、`18_ufo.js:35`、`29_tank.js:65` |
| HP バーの文字列 | `17_boss.js:85-86`、`25_week.js:87`、`35_deadline.js:87`、`37_big.js:96` |
| 作業用 `Object3D` | `11_cars.js:7`（`_o`）、`10_destroy.js:143`（`_dq`）、`12_npc.js:85`（`_loc`）、`31_rain.js:23`（`_ro`） |
| `new THREE.Vector3()` と別名 `V3` の混在 | `main.js:8`、`40_mega.js:11`、`41_vend.js:8` |
| `try { JSON.parse(localStorage.getItem(...)) } catch` | §2.19 の読み込み箇所すべて |

### 4.7 ファイルごとの一覧

- 「定義数」はトップレベルの `let` / `const` / `function` / `class` の数。
- 「他ファイル由来 / うち後続」は、そのファイルが使う他ファイルの名前の数と、そのうち自分より後ろのファイルが何本あるか。後続が 1 以上なら、モジュール化で循環 import になる。
- 最後の列は `ファイル番号:名前`。`…+n` は省略した数。
- 「トップレベル名」は定義順に先頭から 12 個。`main.js` だけは数が多いので、主な名前を手で選んだ。

| ファイル | 行 | 責務 | トップレベル名（先頭から最大12、`名前:行`） | 定義数 | 他ファイル由来の名前 数 / うち後続ファイル数 | 他ファイルから使う名前（`ファイル:名前…`） |
|---|---|---|---|---|---|---|
| main.js | 1128（現1129） | import・音・レンダラ・空/光・街生成・星・当たり判定・プレイヤー/リグ・ロード/画面遷移・入力・地図・銃10種・メインループ | `scene:90` `camera:93` `rand:125` `blocks:136` `Acc:207` `addBuilding:255` `stars:433` `pushOut:479` `solidAt:494` `player:534` `state:669` `keys:748` `camYaw:749` `GUNS:889` `fire:954` `step:1013` …他130 | 146 | 26 / 12 | 10:world,rectAt,damage…+2; 11:_o,drive,updateCars…+3; 12:hitEntities; 13:updateChaos,addChaos; 14:aimTarget; 18:ufo,flyUfo; 19:sgRide,rideH; 26:giantS,starPower; 29:tank,driveTank; 33:tilt; 36:kiaiStep; 43:perk |
| 10_destroy.js | 186 | world状態、画面揺れ、ビル損傷/倒壊/再建、瓦礫、爆風 blast() | `world:4` `shake:5` `applyShake:6` `rectAt:12` `collapsing:20` `ruins:20` `growing:20` `REGROW_LINES:21` `mapG:22` `tintRect:23` `damage:29` `rumble:34` …他16 | 28 | 39 / 12 | main:player,actx,mapK,HALF,V3…+13; 11:drive,explodeCar,cars; 12:npcs,flingNpc; 13:addChaos,COLLAPSE_LINES; 15:flingChair,chairs; 17:boss,hurtBoss; 19:blastSausages; 25:day,hurtDay; 35:dl,hurtDl; 37:bucho,hurtBig; 41:vendBlast; 43:perk; 46:patrolBlast |
| 11_cars.js | 170 | 車264台(交通/運転/飛ぶ/残骸)、乗降 toggleCar、運転物理 | `cars:5` `carBody:6` `carLights:6` `_o:7` `_cp:8` `BURNT:9` `explodeCar:35` `respawnCar:42` `updateCars:48` `playerVsCars:85` `drive:102` `nearestCar:103` …他2 | 14 | 31 / 3 | main:player,HALF,col,toast,spark…+15; 10:rr2,shake,world…+4; 12:npcs,flingNpc; 13:addChaos; 43:perk |
| 12_npc.js | 221 | 住人(型0-18)生成/更新/描画、当たり判定窓口 hitEntities、吹き出し say | `NPC_N:5` `npcs:6` `npcMat:7` `npcTorso:8` `npcHead:9` `npcLimb:10` `NPC_W:13` `SKIN:14` `_nc:15` `spawnNpc:16` `npcColorDirty:40` `forceCop:40` …他22 | 34 | 46 / 16 | main:player,HALF,actx,solidAt,groundY…+8; 10:world,rr2,pickNow…+3; 11:drive,explodeCar,cars; 13:addChaos,RISE_LINES,NPC_LINES…+1; 15:flingChair,chairs,chairScale…+1; 17:hitBoss; 18:ufo; 19:hitSausages,hitMoon; 22:hitHand; 25:hitDay; 29:tank; 32:voice,denpaSay; 35:hitDl; 37:hitBig; 40:fanLand; 41:hitVend; 44:hitSign; 45:hitDaruma; 46:hitPatrol |
| 13_chaos.js | 102 | カオス度/ランク/最高記録、バナー/ニュース、EVENTS、全 update の集約 updateChaos | `NPC_LINES:4` `HIT_LINES:18` `RISE_LINES:19` `COLLAPSE_LINES:20` `NEWS:21` `RANKS:29` `rankIdx:30` `best:30` `addChaos:32` `bannerT:42` `bannerQ:43` `banner:44` …他12 | 24 | 72 / 33 | main:$,player,state,scene,cityMeshes…+4; 10:world,rr2,hurtList…+4; 11:toggleCar,drive,cars; 12:updateNpcs,updateBubbles,npcs…+2; 14:updateMissions,updateCrosshair; 15:updateHeat,updateChairs; 16:updateMeteors,updateHoles; 17:updateBoss; 18:updateUfo,ufo; 19:updateSausages,updateMoon,sgRide; 21:updateAch; 22:updateHand; 23:updateWave; 24:updateTod,tod; 25:updateDay; 26:updateGiant; 28:updateTouchUi; 29:updateTank,tank; 30:life,updateLife; 31:updateRain; 32:updateVoice,denpaSay; 33:updateTilt; 34:updateCombo,comboHit; 35:updateDl; 36:updateUdon,updateKiaiHud; 37:updateBig; 38:base,updateLaw,law; 39:updateQueue; 40:updateFans; 41:updateVend; 42:updateTaxi; 43:updateShop; 44:updateSigns; 45:updateDaruma; 46:updatePatrol; 47:updateRoof; 48:updateBowl,updateBalls |
| 14_missions.js | 67 | 照準 aimTarget、クロスヘア、時限お題7種、星の復活タイマー | `_ao:4` `_ad:4` `aimTarget:5` `_ct:13` `updateCrosshair:14` `curSpeedKmh:22` `airT:23` `MISSIONS:24` `M_OK:33` `M_NG:34` `mission:35` `updateMissions:36` …他1 | 13 | 26 / 4 | main:$,player,V3,roadCenter,camYaw…+10; 10:world,pickNow,rr2; 11:drive; 12:flungCount; 13:banner,addChaos; 18:ufo; 19:rideH; 26:giantS; 29:tank |
| 15_chairs.js | 82 | イス(座面GLB流用)の群れ、イベント2種、手配度 heat と警官スポーン | `CH_N:4` `chairMesh:5` `chairScale:5` `chairs:6` `CHAIR_LINES:7` `COP_LINES:8` `initChairs:9` `flingChair:17` `chairStep:23` `chairChat:33` `updateChairs:34` `copT:71` …他1 | 13 | 22 / 2 | main:player,solidAt,state,scene,isTouch…+2; 10:world,rr2,pickNow; 11:drive,_o; 12:say,npcs,forceCop…+3; 13:addChaos,EVENTS; 34:chairBomb; 38:base |
| 16_weapons2.js | 95 | 銃メッシュ生成、重力銃/住人射出砲/ブラックホール砲、隕石イベント | `buildGunMesh:4` `liftAll:13` `holes:21` `holeGeo:22` `spawnHole:23` `pull:35` `updateHoles:36` `meteors:53` `meteorRate:54` `meteorT:54` `dropMeteor:56` `updateMeteors:60` | 12 | 27 / 0 | main:player,spark,scene,V3,whoosh…+3; 10:rr2,hurtList,_dp…+5; 11:explodeCar,drive,cars; 12:npcs,flingNpc,NPC_N; 13:addChaos,banner,EVENTS; 15:flingChair,chairs |
| 17_boss.js | 88 | 市長ボス(歩くビル) | `MAYOR_LINES:4` `boss:5` `buildBoss:6` `spawnBoss:26` `hitBoss:35` `hurtBoss:39` `bossHudT:48` `updateBoss:49` | 8 | 23 / 0 | main:$,player,spark,state,snapToRoad…+3; 10:shake,rumble,rr2…+6; 11:drive; 12:say; 13:banner,carRain,addChaos; 16:holes |
| 18_ufo.js | 71 | UFO 搭乗/飛行/ビーム、toggleCar ラップ1 | `ufo:4` `UFO_LINES:17` `_toggleCar:19` `flyUfo:33` `_uh:50` `updateUfo:51` | 6 | 34 / 1 | main:player,camYaw,HALF,keys,whoosh…+8; 10:rr2,world,rectAt…+2; 11:_cp,toggleCar,nearestCar…+3; 12:npcs,flingNpc; 13:banner,addChaos; 15:flingChair,chairs; 16:pull; 17:boss,hurtBoss; 43:perk |
| 19_sausage.js | 220 | 巨大ソーセージ群(騎乗可)、toggleCar ラップ2、月イベント | `SG_N:4` `sausages:5` `sgScale:6` `sgStampede:6` `sgBumpT:6` `sgChat:6` `sgRide:6` `rideH:6` `SG_LINES:8` `SG_HIT:9` `sgGeo:10` `sgMesh:17` …他16 | 28 | 46 / 3 | main:player,HALF,camPitch,$,toast…+12; 10:rr2,pickNow,shake…+7; 11:drive,_o,toggleCar…+2; 12:say,boing,npcs…+1; 13:banner,addChaos,EVENTS…+1; 15:flingChair,chairs; 18:ufo; 27:sgShell; 29:tank; 38:base |
| 20_weapons3.js | 46 | ビル成長 growRect、車射出砲/ビル生やし銃、イベント1種 | `SPROUT_LINES:4` `growRect:5` `sproutAt:12` `launchCar:22` | 4 | 17 / 0 | main:player,toast,whoosh,spark,forRectsNear…+1; 10:world,shake,ruins…+4; 11:cars; 13:addChaos,EVENTS; 16:buildGunMesh |
| 21_ach.js | 77 | 実績 ACH 定義/判定/パネル、world 統計の初期化 | `playT:5` `bossKills:6` `ACH:7` `achGot:39` `achQ:41` `achT:42` `achLabel:43` `drawAch:48` `toggleAch:58` `updateAch:62` | 10 | 18 / 2 | main:$,state,starGot,isTouch,chime; 10:world; 12:flungCount; 13:bannerT,banner,addChaos; 14:mission,curSpeedKmh; 16:holes; 17:boss; 18:ufo; 19:moon; 30:lifeText; 43:shopAfford |
| 22_hand.js | 92 | 巨大な手イベント | `HAND_LINES:4` `hand:7` `HOVER:22` `handTarget:23` `startHand:33` `hitHand:39` `updateHand:51` | 7 | 28 / 0 | main:player,camPitch,HALF,toast,scene…+6; 10:world,shake,rr2…+7; 11:drive; 12:say; 13:addChaos,banner,EVENTS; 18:ufo; 21:ACH |
| 23_wave.js | 73 | 津波イベント(サーフ) | `WAVE_H:5` `WAVE_SP:5` `wave:6` `startWave:16` `updateWave:27` | 5 | 30 / 0 | main:player,toast,camYaw,blocks,N…+7; 10:rr2,world,hurtList…+4; 11:drive,cars; 12:say,npcs; 13:addChaos,banner,EVENTS; 15:chairs; 18:ufo; 19:sausages; 21:ACH |
| 24_time.js | 41 | 時間帯 TOD 4相(空/霧/光/露出/窓の発光) | `TOD:5` `tod:15` `_tc:16` `_tv:16` `applyTod:17` `setTod:25` `updateTod:30` | 7 | 11 / 0 | main:sun,scene,$,renderer,MATS…+3; 10:world,pickNow; 21:ACH |
| 25_week.js | 89 | 曜日ボス(7種の立方体) | `DAYS:5` `day:14` `drawDay:22` `spawnDay:31` `hurtDay:39` `hitDay:51` `dayHudT:55` `updateDay:56` | 8 | 27 / 0 | main:$,player,spark,toast,state…+4; 10:world,_dp,rr2…+5; 12:say,npcs; 13:banner,addChaos; 16:liftAll,holes,dropMeteor; 18:ufo; 20:growRect; 21:ACH |
| 26_giant.js | 26 | 巨大化(星パワー) | `giantS:5` `giantT:5` `stepT:5` `GIANT_MAX:6` `starPower:7` `updateGiant:8` | 6 | 24 / 0 | main:player,whoosh,toast,state,forRectsNear; 10:hurtList,world,shake…+3; 11:explodeCar,drive,cars; 12:npcs,flingNpc; 13:banner,EVENTS; 15:flingChair,chairs; 18:ufo; 19:sausages,flingSausage; 21:ACH |
| 27_sgun.js | 38 | ソーセージ銃 | `SGUN_LINES:5` `SGUN_HIT:6` `launchSausage:7` `sgShell:20` | 4 | 16 / 0 | main:spark,player,toast,GUNS; 10:world,shake,pickNow…+2; 11:_cp; 12:say,boing; 13:addChaos; 16:buildGunMesh; 19:sausages; 21:ACH |
| 28_touch.js | 33 | タッチ端末用のDOM組み替え・武器切替UI・UFO降下ボタン | `touchUfo:4` `updateTouchUi:27` | 2 | 7 / 0 | main:$,keys,weapon,isTouch,equip…+1; 18:ufo |
| 29_tank.js | 131 | 戦車(搭乗/砲/体当たり)、toggleCar ラップ3 | `TANK_LINES:5` `TANK_HIT:6` `TANK_LAND:7` `TANK_GUN:8` `tank:9` `boardTank:38` `_toggleCar3:42` `_tm:53` `_tt:53` `_td:53` `fireTank:54` `driveTank:63` …他1 | 13 | 49 / 1 | main:player,camYaw,pushOut,groundY,flash…+14; 10:world,rr2,shake…+5; 11:_cp,toggleCar,explodeCar…+2; 12:say,npcs,flingNpc…+1; 13:banner,NEWS,EVENTS; 14:aimTarget; 15:flingChair,chairs; 18:ufo; 19:rideH,sgRide,sausages…+1; 21:ACH; 43:perk |
| 30_life.js | 39 | 生涯統計 gc_life、レベル/倍率、花火 | `LV_NAMES:4` `life:5` `lvOf:7` `lvName:8` `setLv:9` `lifeC:11` `lifeD:11` `lifeF:11` `lifeSave:11` `lifeRun:11` `fwT:11` `fwN:11` …他5 | 17 | 14 / 1 | main:$,player,spark,toast,chime…+1; 10:world,rr2; 11:_cp; 12:flungCount; 13:banner; 21:ACH; 38:law,LAWS |
| 31_rain.js | 74 | 漢字の雨(金=拾える) | `RAIN_CH:5` `RAIN_N:6` `KIN_N:6` `RAIN_LINES:7` `KIN_LINES:8` `rain:9` `_ro:23` `startRain:24` `updateRain:25` | 9 | 26 / 0 | main:player,state,camera,toast,spark…+5; 10:world,rr2,pickNow; 11:_cp,drive; 12:say,npcs,NPC_N; 13:addChaos,NEWS,EVENTS; 18:ufo; 21:ACH; 26:giantS; 29:tank; 30:life |
| 32_voice.js | 34 | 音声合成(SpeechSynthesis)とON/OFFボタン | `voice:4` `pickVoice:6` `denpaSay:8` `updateVoice:22` | 4 | 1 / 0 | main:$ |
| 33_tilt.js | 34 | 街が傾くイベント | `TILT_LINES:5` `tilt:6` `startTilt:7` `updateTilt:8` | 4 | 24 / 0 | main:player,HALF,camYaw,state,pushOut; 10:world,rr2,rumble…+1; 11:_cp,drive; 12:npcs,NPC_N,say…+1; 13:NEWS,EVENTS; 15:chairs,flingChair; 18:ufo; 19:sausages,flingSausage; 21:ACH; 29:tank |
| 34_combo.js | 68 | コンボ倍率、イス召喚笛 | `COMBO_TIERS:5` `combo:6` `comboMul:7` `comboHit:8` `updateCombo:15` `WHISTLE_LINES:37` `_wt:38` `callChairs:39` `chairBomb:53` | 9 | 21 / 2 | main:$,toast,spark,whoosh,chime…+2; 10:world,rr2,rectAt…+2; 11:_cp; 12:say; 14:aimTarget; 15:chairs; 16:buildGunMesh; 21:ACH; 32:denpaSay; 38:law; 43:perk |
| 35_deadline.js | 93 | 「納期」ボス | `DL_LINES:5` `DL_POST:6` `dl:7` `drawDl:17` `spawnDl:27` `hurtDl:34` `hitDl:49` `deliverDl:53` `updateDl:64` | 9 | 29 / 0 | main:player,$,toast,state,scene…+4; 10:world,shake,rr2…+6; 11:drive; 12:say; 13:banner,addChaos,NEWS…+1; 18:ufo; 21:ACH; 29:tank; 30:fwN; 32:denpaSay |
| 36_fly.js | 63 | 気合い浮遊(Space長押し)、うどんワイヤー | `kiai:5` `kiaiStep:6` `updateKiaiHud:20` `UDON_LINES:29` `udon:30` `_ut:31` `fireUdon:36` `updateUdon:43` | 8 | 25 / 2 | main:player,toast,$,whoosh,state…+5; 10:world,rr2,pickNow; 11:drive,_cp; 12:npcs,flingNpc; 14:aimTarget; 16:buildGunMesh; 18:ufo; 21:ACH; 26:giantS; 29:tank; 38:law; 43:perk |
| 37_big.js | 101 | 巨大イスのひと(部長)ボス | `BIG_LINES:5` `BIG_S:6` `BIG_G:6` `bucho:7` `bigTarget:9` `bigJump:20` `spawnBig:26` `hurtBig:36` `hitBig:46` `bigLand:52` `updateBig:58` | 11 | 29 / 0 | main:player,$,toast,camYaw,camPitch…+7; 10:world,shake,rumble…+5; 12:say; 13:banner,addChaos,NEWS…+1; 15:chairMesh; 21:ACH; 30:fwN; 32:denpaSay |
| 38_law.js | 37 | 今日の条例(起動ごとに1つ、10種)と基準値 base | `base:4` `law:5` `LAWS:6` `setLaw:18` `updateLaw:31` | 5 | 8 / 0 | main:$; 10:world; 13:banner,NEWS; 15:chairScale; 19:sgScale; 21:ACH; 24:setTod |
| 39_queue.js | 24 | 行列に並ぶミニ遊び | `queue:5` `QUEUE_GIFTS:6` `updateQueue:7` | 3 | 16 / 0 | main:player,$,toast,chime; 10:world,pickNow; 11:drive; 12:say,npcs; 13:banner,addChaos,NEWS; 18:ufo; 21:ACH; 29:tank; 30:fwN |
| 40_mega.js | 75 | 拡声器とファン(追従住人)突撃 | `fanCap:6` `FAN_JOIN:7` `FAN_GO:8` `FAN_IDLE:9` `MEGA_SLOGANS:10` `_mt:11` `fanT:12` `fanTalk:12` `recruit:13` `countFans:20` `megaphone:21` `fanCharge:39` …他2 | 14 | 25 / 1 | main:player,$,toast,spark,whoosh…+1; 10:world,pickNow,shake…+1; 12:npcs,_p,say…+4; 13:addChaos,NEWS,EVENTS; 14:aimTarget; 16:buildGunMesh; 21:ACH; 32:denpaSay; 43:perk |
| 41_vend.js | 126 | 自動販売機260台(叩くと何か出る) | `VEND_N:6` `VEND_USES:6` `vends:7` `vendGrid:7` `vendAnim:7` `_vp:8` `_vd:8` `VEND_TALK:9` `vendMesh:10` `vendT:10` `vendTalk:10` `vkey:25` …他10 | 22 | 33 / 1 | main:player,BLOCK,state,spark,solidAt…+6; 10:world,blast,pickNow…+1; 11:_o; 12:_nc,say,npcs…+1; 13:addChaos,NEWS,EVENTS; 15:flingChair,chairs; 19:sausages,flingSausage; 20:launchCar; 21:ACH; 26:starPower; 30:fwN; 31:startRain; 43:perk |
| 42_taxi.js | 91 | タクシー(客を目的地へ) | `taxi:6` `TAXI_HAIL:8` `TAXI_IN:9` `TAXI_TALK:10` `TAXI_OUT:11` `TAXI_DEST:12` `taxiVeh:23` `taxiPoint:24` `taxiEnd:25` `taxiOffer:26` `taxiBoard:40` `taxiDrop:54` …他1 | 13 | 28 / 1 | main:$,HALF,toast,snapToRoad,player…+7; 10:world,pickNow,rr2; 11:drive; 12:say,npcs,spawnNpc…+1; 13:banner,addChaos,NEWS; 21:ACH; 29:tank; 30:fwN; 41:farIdle; 43:perk |
| 43_shop.js | 72 | 電波ショップ(パーク8種×5段階) gc_shop | `perk:4` `PERK_COST:5` `PERKS:6` `shop:16` `perkLv:18` `shopPts:19` `perkApply:20` `shopAfford:26` `shopLabel:27` `buyPerk:28` `drawShop:36` `toggleShop:50` …他1 | 13 | 13 / 0 | main:$,isTouch,toast,state,chime…+1; 13:NEWS; 21:toggleAch,achLabel,ACH; 30:fwN,saveLife,life |
| 44_neon.js | 122 | 看板(縦/横、インスタンス+アトラス)、破壊、イベント | `SIGN_TALL:8` `SIGN_WIDE:9` `SIGN_NEON:10` `signs:11` `signGrid:11` `signSets:11` `signT:12` `signScramble:12` `makeSignSet:13` `signTall:48` `signWide:48` `skey:49` …他6 | 18 | 19 / 0 | main:$,spark,scene,player,blockMin…+5; 10:world,pickNow,debrisBurst; 11:_o,_cp; 13:addChaos,NEWS,EVENTS; 21:ACH |
| 45_daruma.js | 118 | だるまさんがころんだ | `DARU_R:7` `DARU_S:7` `DARU_LOOK:8` `daruma:9` `daruPlace:30` `daruRound:44` `spawnDaruma:45` `daruEnd:52` `daruMoving:53` `daruCatch:58` `hitDaruma:67` `updateDaruma:73` | 12 | 35 / 0 | main:player,$,spark,camYaw,HALF…+11; 10:world,shake,rumble…+1; 11:drive,_cp; 12:say,npcs,flingNpc; 13:banner,addChaos,NEWS…+1; 18:ufo; 21:ACH; 29:tank; 30:fwN; 32:denpaSay; 33:tilt |
| 46_patrol.js | 90 | パトカー6台(手配度3以上) | `PATROL_N:7` `patrols:8` `PATROL_TALK:9` `PATROL_Q:10` `patRed:11` `patBlue:11` `patSpawnT:12` `patSirenT:12` `patSirenK:12` `sirenBlip:25` `patrolSpawn:32` `patrolGone:40` …他3 | 15 | 24 / 0 | main:player,actx,spark,toast,state…+5; 10:world,pickNow,shake…+2; 11:_cp,drive; 12:say; 13:banner,addChaos,NEWS; 18:ufo; 21:ACH; 29:tank |
| 47_roof.js | 153 | マンホール噴射、屋上のやる気90個 gc_roof、屋上連鎖 | `MH_R:6` `YARUKI_N:6` `MH_LINES:7` `MH_CAR:8` `ROOF_LINES:9` `YARUKI_LINES:10` `roofSave:11` `saveRoof:13` `manholes:16` `mhGrid:16` `mhLids:16` `mhMesh:17` …他24 | 36 | 36 / 1 | main:player,spark,$,toast,N…+11; 10:world,rr2,pickNow…+3; 11:_o,_cp,drive; 12:boing; 13:addChaos,banner,NEWS…+1; 18:ufo; 21:ACH; 26:starPower; 29:tank; 36:kiai; 48:bowlCovers |
| 48_bowl.js | 152 | ボウリング(住人=ピン)、ボウリング銃 | `PIN_TALK:6` `BOWL_MISS:7` `BALL_LINES:8` `bowl:9` `BOWL_D:10` `bowlCovers:28` `pinPaint:29` `spawnBowl:30` `bowlClose:53` `bowlScore:57` `updateBowl:65` `balls:93` …他4 | 16 | 53 / 0 | main:$,player,HALF,toast,camYaw…+14; 10:world,rr2,pickNow…+4; 11:_cp,explodeCar,drive…+1; 12:_nc,npcs,flingNpc…+6; 13:banner,addChaos,NEWS…+1; 15:flingChair,chairs; 16:buildGunMesh; 21:ACH; 26:giantS; 30:firework; 41:hitVend,farIdle; 45:daruma; 46:hitPatrol |
| 99_start.js | 4 | ループ開始、window.__gc 公開 | （なし） | 0 | 116 / 0 | main:state,weapon,step,stars,snapToRoad…+8; 10:world,ruins,rectAt…+3; 11:toggleCar,drive,cars; 12:spawnNpc,npcs; 13:startEvent,EVENTS; 14:aimTarget,mission; 15:chairs; 16:holes; 17:spawnBoss,hurtBoss,boss; 18:ufo; 19:sgRide,startMoon,sausages…+1; 21:toggleAch,achLabel,achGot…+1; 22:startHand,hand; 23:wave,startWave; 24:tod,setTod; 25:spawnDay,hurtDay,day; 26:giantS,starPower,giantT; 29:tank; 30:saveLife,life; 31:startRain,rain; 32:voice,denpaSay; 33:tilt,startTilt; 34:combo,callChairs; 35:spawnDl,hurtDl,dl; 36:udon,kiai,fireUdon; 37:spawnBig,hurtBig,bucho; 38:setLaw,law,base…+1; 39:queue; 40:recruit,megaphone,fanCharge…+1; 41:vends,vendPop,vendBoom…+1; 42:taxiOffer,taxi; 43:toggleShop,shopPts,shop…+3; 44:signs,signWide,signTall…+1; 45:spawnDaruma,hitDaruma,daruma; 46:patrols,patrolSpawn,hitPatrol; 47:yarukis,yarukiGet,roofSave…+4; 48:spawnBowl,rollBall,bowl…+1 |

---

## 5. 既知の粗・不具合の候補（コードで確認できるもの）

実行して再現したものではない。コードを読んで成り立つと確認できたものだけ。

### 5.1 不具合

| # | 内容 | 根拠 |
|---|---|---|
| 1 | 実績 id `'bg1'` が 2 つある。解除済みは id の `Set` なので、片方を解除するともう片方は判定されず、解除数は最大 91 / 92 | `37_big.js:100`、`48_bowl.js:151`、`21_ach.js:39,66-68` |
| 2 | 大地図のワープは `player.pos` を書くだけ。車・戦車・UFO に乗っていると、次のフレームで乗り物の位置に上書きされて効かない | `main.js:876-884`、`11_cars.js:163`、`29_tank.js:96`、`18_ufo.js:46` |
| 3 | ウィンドウがフォーカスを失っても `weapon.firing` が戻らない。マウスを押したままウィンドウを離れると撃ち続ける | `main.js:761,769,780` |
| 4 | `solidAt` と `rectAt` はセットバック（上部が細い）を見ない。見た目と押し出しは細いので、高いビルの上部の脇の空中で弾・照準・カメラが当たる | `main.js:268,483,494-502`、`10_destroy.js:12-19` |
| 5 | ビルを伸ばすと当たり判定の高さはすぐ変わるが、メッシュは 2.6 秒かけて伸びる | `20_weapons3.js:10`、`10_destroy.js:90` |
| 6 | 頂点を書き換えたあと、境界球を再計算しない。伸びたビル（最大 300 m）がカメラの端で消える余地がある | `main.js:234`、`10_destroy.js:68-73,94-98`、`20_weapons3.js:7` |
| 7 | 影の向きは固定の `SUN_DIR`。時間帯が変わっても、空の太陽の位置と影の向きが連動しない | `main.js:114,1104`、`24_time.js:20` |
| 8 | パトカー 6 台は `floor(heat) >= 6` のときだけ。`heat` は上限 6 で毎フレーム減るので、6 ちょうどの瞬間しか成り立たない | `46_patrol.js:58`、`13_chaos.js:38`、`15_chairs.js:73` |
| 9 | 実績 `cb1` の説明は「2.6 秒」だが、実際の猶予は条例とパークで変わる | `34_combo.js:9,29` |
| 10 | 塔は倒れると再建されない（他の建物は再建される） | `10_destroy.js:52-55,76-88` |

### 5.2 壊れやすい作り

| # | 内容 | 根拠 |
|---|---|---|
| 11 | `step` の中で例外が出ると、次のフレームが予約されずゲームが止まる | `main.js:1123` |
| 12 | フレームレートに依存する処理がある。連射間隔はフレーム単位で消費（`weapon.cd = g.rate`）、減衰が毎フレーム `*= 0.9` | `main.js:956`、`18_ufo.js:55`、`15_chairs.js:45` |
| 13 | dt の上限 0.05。20 fps 未満ではゲーム全体が遅くなる | `main.js:1015` |
| 14 | `gc_roof` の `got` は添字の文字列。街の生成順（`rand()` の呼び出し順。外壁テクスチャの描画 `main.js:169-183` も `rand()` を使う）が変わると、保存済みの進行が別のやる気を指す | `47_roof.js:13,78`、`main.js:124-127` |
| 15 | 保存データに版番号が無い | §2.19 |
| 16 | 骨の座標が今のモデル専用の決め打ち。モデルを替えると合わない | `main.js:548-559` |
| 17 | `isTouch` は `'ontouchstart' in window` でも真。タッチ対応の PC でスマホ用の配置と低い画質になる条件（実際のブラウザでの挙動は未確認） | `main.js:7,81-82`、`28_touch.js:5-6` |
| 18 | 効果音が `actx.destination` に直結。全体の音量やミュートを後から付けられる場所が無い | `main.js:67,75,947`、`10_destroy.js:41`、`12_npc.js:47`、`46_patrol.js:30` |
| 19 | 弾のプールが 90 発。使い切ると黙って撃てない | `main.js:939,961` |
| 20 | ロードの進捗が決め打ちで、音声ファイルは進捗に入らない | `main.js:671,680,696` |
| 21 | エラー表示は 1 件ごとに新しい `div` を足す。`unhandledrejection` は拾わない | `main.js:10-14` |
| 22 | `release.sh` の既定の出力先がセッション用スクラッチパッドの絶対パス | `city/release.sh:6` |
| 23 | やる気の数は「最大 90」で、90 個そろう保証がコードには無い（実行時の数は未確認） | `47_roof.js:76-77` |

### 5.3 性能

| # | 内容 | 根拠 |
|---|---|---|
| 24 | ミニマップを毎フレーム描き直す | `main.js:1120,831-853` |
| 25 | `gc_best` を最大で 0.2 秒ごとに `localStorage` へ書く | `13_chaos.js:96` |
| 26 | カメラ処理で毎フレーム `new V3` | `main.js:1083` |
| 27 | やる気のインスタンスバッファを毎フレーム更新扱いにする | `47_roof.js:133-140` |
| 28 | `hitEntities` は弾 1 発の 1 小ステップごとに、車・イス・住人の全件を回る | `12_npc.js:58-84`、`main.js:984-989` |
| 29 | InstancedMesh の多くが `frustumCulled = false`（17 箇所） | `main.js`（3）、`10`、`11`、`12`、`15`、`19`（2）、`31`、`36`、`37`、`41`、`44`（2）、`47`（2） |
| 30 | 街・車・住人・看板・自販機をすべて起動時に作る（分割読み込み無し） | `main.js:288-428` ほか各ファイルのトップレベル |

### 5.4 使われていないもの

| # | 内容 | 根拠 |
|---|---|---|
| 31 | `starReviveT`（宣言だけ） | `14_missions.js:60` |
| 32 | `SKY0`（宣言だけ） | `13_chaos.js:50` |
| 33 | `_cd`（宣言だけ） | `main.js:953` |
| 34 | パスワード欄 `#ppass`（JS から参照無し） | `index.html:167-168` |
| 35 | `#tapTxt`（JS から参照無し） | `index.html:153-159` |

---

## 6. リポジトリ直下の旧作品（監査対象外。中身は一覧だけ）

| パス | 中身 |
|---|---|
| `src/` | `00_boot.js` 〜 `99_main.js` の 22 ファイル、6,448 行。別作品「Hollow Pines Night School」（ブラウザ 3D のホラー） |
| `tools/` | `build.js`（`src/*.js` を 1 つの IIFE に連結して `dist/game.js` を作る）、`layout.js`、`scenario.js`（どちらも `./shot.js` を require するが、`tools/` にそのファイルは無い） |
| `dist/` | `game.js` 461,669 B、`index.html`（題名 Hollow Pines Night School）、`source.txt`、`audio/`（m4a 2 本）、`images/`（`face_XX.jpg` 40 枚） |
| `deliver/` | `loader_prompt.txt` |

---

## 7. 数のまとめ

| 対象 | 数 | 数え方 |
|---|---|---|
| 旧コードのファイル | 41（4,646 行） | `main.js` + `/^\d\d_.*\.js$/`（`98_bridge.js` を除く） |
| 銃 | 20（+ 別枠の戦車砲 1） | `main.js:890-899` の 10 + `GUNS.push` の 10（§2.7） |
| イベント | 30 | `13_chaos.js:61-70` の 10 + `EVENTS.push` の 20（§2.15） |
| 実績 | 92 件、id は 91 種 | `21_ach.js:8-38` の 30 + `ACH.push` の 62（§2.14） |
| ニュース | 70 | `13_chaos.js:22-27` の 23 + `NEWS.push` の 47 |
| 住人の型 | 19（0〜18）。ランダムに出るのは 16 | `12_npc.js:13,28` と別ファイルでの代入（§2.6） |
| localStorage のキー | 9 | `getItem` / `setItem` の 18 箇所（§2.19） |
| お題 | 7 | `14_missions.js:24-32` |
| 条例 | 10 | `38_law.js:6-17` |
| パーク | 8 × 5 段階 | `43_shop.js:5-15` |
| ランク / 生涯の称号 / コンボ段 | 12 / 12 / 9 | `13_chaos.js:29`、`30_life.js:4`、`34_combo.js:5` |
| 星 / やる気 / 車 / 住人 / 自販機 | 40 / 最大 90 / 264 / 240（タッチ 110）/ 260 | `main.js:436`、`47_roof.js:6`、`11_cars.js:20-21`、`12_npc.js:5`、`41_vend.js:6` |
| トップレベルの名前 | 630 | 機械抽出（§4.7） |
| 別ファイルから再代入される `let` | 14 | §4.1 |
