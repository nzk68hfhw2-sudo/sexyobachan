# GRAND CITY — 作業のはじめに

1. `DIRECTIVE.md`（持ち主の指示書・全文）と `REFORM.md`（2026-12-15 の改修依頼・全文。新しいのでこちらが優先）を読む。
2. `STATE.md` → `BACKLOG.md` の順に読み、STATE.md の「次にやること」を再開する。
3. 判断したら `DECISIONS.md` に1行。人間にしかできないことは `HUMAN_TODO.md` に書いて先へ進む。
4. 持ち主への報告は日本語で短く。未確認のことは未確認と書く。

## 場所
- ゲーム本体：`city/`（Vite + TypeScript。ゲームのコードは `city/src/main.js` と `city/src/NN_*.js`、新しい部分は `city/src/**/*.ts`）
- 直下の `src/` `dist/` `tools/` `deliver/` は別の古い作品。触らない。
- 作業ブランチ：`claude/eager-brown-vm2yqn`（ここだけにプッシュ。main へは入れない。プルリクエストは頼まれた時だけ）

## コマンド（`city/` で）
- `npm ci` … 依存の導入
- `npm run dev` … 開発サーバー（http://localhost:5173）
- `npm run build` … `dist/` に `index.html` + `game.js` + `assets/`
- `npm run typecheck` … TypeScript の型検査
- `npm run test:unit` … 単体テスト（vitest）
- `npm run test:e2e` … Playwright の自動テスト（ビルド済みの `dist/` を使う。全ミッション通しプレイを含み、GPU なしの機械では20分前後）
- `npm run export:html` … 1ファイル版（`release/GRAND_CITY.html`）を作る
- `npm run export:netlify` … Netlify に置く zip（`release/GRAND_CITY_netlify.zip`）を作る。中に `gravity.js`（Gravity 公開用の1本スクリプト。`tools/export/gravity.mjs` が作る）も入る
- `npm run check` … 上の4つをまとめて
- `npm run bench` … ベンチマーク（ビルド後に実行。前回の記録より10%以上悪いと失敗。`-- --record` で `PERF.md` に記録）
- `npm run build:desktop` … デスクトップ版（Electron）のビルド。`xvfb-run -a npm run test:desktop` で起動テスト、`npm run package` で配布物（`release/`）

## ゲーム本体のコードの決まり
- `src/main.js` と番号つきのファイル（`NN_*.js`、計35本以上。段階ごとに 60・62・64 番台が増える）は、それぞれ本物の ES モジュール。他のファイルの名前を使う時は `import`、使わせる時は `export` を書く。
- **読みこみ順は main → 10 → … → 99 で固定**（街の配置が1本の乱数列に依存している）。各ファイルの**最初の import は「1つ前のファイル」**（`import './NN_前.js';`）で、入口の `boot.ts` は最後のファイルを最初に import する。ファイルを足す・名前を変える時はこの鎖を直す（`tests/unit/modules.test.ts` が検査する）。
- ファイル同士は循環 import している。後ろのファイルの `let/const` を、読みこみ中（関数の外）で使わない。
- 他のファイルの `let` には代入できない（import した名前は読み取り専用）。宣言したファイルにある `setX(v)` を使う（例：`setShake(0.6)`、`setCamYaw(camYaw + d)`）。
- TypeScript 側から既存コードへは `src/98_bridge.js`（`window.GC`）だけを通す。型は `src/game/bridge.ts`。
- ヘッドレス確認は `window.__gc`（`city/src/99_start.js`）経由で状態を操作する。ソフトウェア描画ではゲーム内時間が実時間の約 1/4 になる。
- 文言は「短く、素直で、明るい」王道のアクションゲームの言葉（`REFORM.md`）。電波系・不条理・自虐・メタなネタは入れない。日本語と英語（`tr()` の対、`src/i18n/text.ts`）を必ず同時に直す。すべてオリジナルで書く（既存作品の名前・キャラ・台詞を使わない）。
- ロゴ2枚（`logo.webp` `logo-banner.webp`）と音楽2曲（`title.mp3` `bgm.mp3`）は1バイトも変えない。画像・音声・3Dモデルのファイルを新しく足さない（例外：持ち主が 2026-12-16 に頼んだ会話用の顔画像 `face-*.webp` 4枚。`tools/assets/make-faces.mjs` で作る。同じ日に頼まれたフォント `font-*.woff2` 3本。`tools/assets/make-fonts.mjs` で作る）。
- フォントは3本（`--fd` 見出し＝Dela Gothic One、`--fb` 本文＝M PLUS 1p Bold、`--fn` 数字＝Chakra Petch。`index.html` の CSS 変数）。ゲームが出す文字だけに切ってあるので、**文言に新しい漢字や記号を足したら `node tools/assets/make-fonts.mjs <3本の元ファイル>` で作り直す**（`tests/unit/fonts.test.ts` が落ちて知らせる。`pyftsubset` が要る）。読みこみは `index.html` の先頭のスクリプト。CSS の `@font-face` にはしない（Gravity 版が止まる）。

## Gravity 公開（`gravity.js`）
- 持ち主は Gravity で公開している。Gravity 側の短いページが `<script src="https://（Netlify のサイト）/gravity.js">` を読むだけなので、**ファイル名 `gravity.js` は変えない**。`public/_headers` の `Access-Control-Allow-Origin: *` と `Cross-Origin-Resource-Policy: cross-origin` も残す。
- Gravity では fetch と iframe が通らない。`gravity.js` は `index.html` の見た目・マークアップ・インラインスクリプトと、`assets/` のうち fetch で読むファイルを全部抱えて、fetch を差し替える。
- `index.html` や `assets/` を変えたら `tests/e2e/gravity.spec.ts`（fetch 禁止の別サイトから読みこむテスト）が通ることを確かめる。`index.html` に `<script src>` を足す、CSS から `assets/` を指す、`assets/` のアドレスを文字列の連結で作る、のどれかをすると `gravity.mjs` がエラーで止まる（対応を書き足す）。
- fetch で読むバイナリのファイルを足したら `gravity.mjs` の `FETCHED_BINARY` に名前を足す（テキストは自動）。
