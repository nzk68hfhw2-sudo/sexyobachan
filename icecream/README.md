# たのしいアイス屋さん

フル3Dのアイス作りゲーム。`dist/game.js` 1ファイルだけで起動します（three.js同梱・外部ファイルなし・通信なし・AI/APIなし・BGMなし）。

## 納品物（`dist/` の4ファイル）

| ファイル | 役割 |
| --- | --- |
| `index.html` | game.js を読むだけのページ（Netlify で直接ひらいて動作確認する用） |
| `game.js` | ゲーム本体。DOM・CSS・3Dモデル・効果音まですべてこの中で作る |
| `_headers` | Netlify 用。`Access-Control-Allow-Origin: *` と `Cross-Origin-Resource-Policy: cross-origin` |
| `loader.txt` | Gravity の AI にそのまま出力させるローダー（URL は1か所だけ書きかえる） |

## 公開の手順

1. Netlify にログイン → **Add new site → Deploy manually** → `dist` フォルダ（4ファイル入り）をドラッグ＆ドロップ。**新しいサイトとして**作る（既存サイトにドロップしない）。
2. できた URL（例 `https://xxxx.netlify.app/`）をスマホでひらき、ゲームが動くか確認。
   ログインを求められる場合は Site configuration → Access & security で公開（Public）にする。
3. `loader.txt` をひらき、`https://ここにNetlifyのURL.netlify.app/` を 2. の URL に書きかえる（最後の `/` は残す）。
4. `loader.txt` の中身をぜんぶコピーして、Gravity のゲーム作成 AI に貼りつける。

## 開発

```
npm install
node tools/build.mjs          # 公開用 dist/game.js を作る（window.__ice なし。--report でサイズ内訳）
node tools/build.mjs --dev    # テスト用 devbuild/game.js を作る（非圧縮・window.__ice つき。下の play*/stress/perf などはこちらを開く）
node tools/gravity_test.mjs   # 別オリジン＋通信全遮断(CSP)で、公開ビルドを タイトル→アイスを渡すまで自動プレイ（中で play_public.mjs を使う）
node tools/perf.mjs out/      # 画面ごとの draw call / 三角形数と、実際に描いたフレーム数（アイドル時・パネル表示中・操作中）
node tools/drawlist.mjs a.json  # 画面ごとの draw call の一覧（どのメッシュが何回か）。--diff a.json b.json で 2つのビルドを くらべる
node tools/glloss.mjs out/    # WebGL コンテキスト消失 → 復帰（自動 / 「タップで さいかい」/ レンダラー作り直し）
node tools/quality.mjs        # 画質の自動調整（下げる・戻す）と、せっていの「がしつ」
node tools/play1.mjs out/     # タッチ操作の通しプレイ（スクリーンショット出力）
node tools/play2.mjs out/     # トッピング / ソフト / おくのマシン / まぜるプレート
node tools/play3.mjs out/     # パネル類・お客さんのリアクション
node tools/play_flow.mjs out/ # 注文モード：のせた直後の表示・次への案内・ぐるぐるガイドの確認
node tools/stress.mjs         # 全お客さん × 注文 × リアクション × アニメの総当たり
node tools/play_toys.mjs out/ # おとずかん・おくのマシンの小ネタ・かざりつけ
node tools/play_meta.mjs out/ # コンボ・おきゃくさんずかん・いつもの・きょうのおだい・レシート・できごと（末尾に 414x896 2 soak で 20人連続接客＋GPUリソース数の確認）
node tools/oldsave.mjs out/   # 前の公開版で作ったセーブ（tools/fixtures）が そのまま読めるか（デバッグ版・公開版の両方）
node tools/play_mouse.mjs     # マウス操作の通しプレイ
node tools/nettest_check.mjs out/ # nettest/（Gravity から Supabase に通信できるかの確認ページ）を、通る／CSPで禁止／CORSなし の状況で確かめる
node tools/audit_ui.mjs       # 全画面・全パネルのボタンを列挙し、44px未満／間隔8px未満／主要ボタンが下3分の1にない ものがあれば失敗（--size 375x667 --insets 48,34 --shots dir）
```

- `src/data.js` … フレーバー・具材・リボン・うつわ・トッピングの表と、組み合わせ総数の計算 `countCombos()`
- `src/texts.js` … お客さん・セリフ・自動命名・ずかんコメント（すべて内蔵テキスト＋乱数）
- `src/audio.js` … Web Audio API による効果音の合成（BGM なし）
- `src/stations.js` … すくう・まぜる・まく・のせる 等の指の操作
- `src/ice.js` … スクープ / ソフト / とぐろ の形、積み重ねの揺れ・崩れ・とける

## Supabase 接続テスト（ログイン機能の前準備）

`nettest/nettest.js` と `nettest/loader_nettest.txt` は、Gravity の中から Supabase に通信できるかを調べるだけの小さなページです（ログインも保存もしません）。
`nettest.js` を Netlify のサイトに `game.js` と並べて置き、`loader_nettest.txt` の URL を書きかえて Gravity に貼ると、方法ごとの ○× と「けっかコード」が出ます。

