# GRAND CITY — 作業のはじめに

1. `DIRECTIVE.md`（持ち主の指示書・全文）を読む。これが最上位の指示。
2. `STATE.md` → `BACKLOG.md` の順に読み、STATE.md の「次にやること」を再開する。
3. 判断したら `DECISIONS.md` に1行。人間にしかできないことは `HUMAN_TODO.md` に書いて先へ進む。
4. 持ち主への報告は日本語で短く。未確認のことは未確認と書く。

## 場所
- ゲーム本体：`city/`（Vite + TypeScript。既存コードは `city/src/main.js` と `city/src/NN_*.js`）
- 直下の `src/` `dist/` `tools/` `deliver/` は別の古い作品。触らない。
- 作業ブランチ：`claude/eager-brown-vm2yqn`（ここだけにプッシュ。main へは入れない。プルリクエストは頼まれた時だけ）

## コマンド（`city/` で）
- `npm ci` … 依存の導入
- `npm run dev` … 開発サーバー（http://localhost:5173）
- `npm run build` … `dist/` に `index.html` + `game.js` + `assets/`
- `npm run typecheck` … TypeScript の型検査
- `npm run test:unit` … 単体テスト（vitest）
- `npm run test:e2e` … Playwright の自動テスト（ビルド済みの `dist/` を使う。約2分）
- `npm run check` … 上の4つをまとめて
- `npm run bench` … ベンチマーク（ビルド後に実行。前回の記録より10%以上悪いと失敗。`-- --record` で `PERF.md` に記録）
- `npm run build:desktop` … デスクトップ版（Electron）のビルド。`xvfb-run -a npm run test:desktop` で起動テスト、`npm run package` で配布物（`release/`）

## 既存コードの決まり（変換が終わるまで）
- 41ファイル（main.js + 番号つき40本）は1つのモジュールスコープを共有する（`vite.config.ts` の `legacyGame`）。トップレベルの名前は全ファイルで共通なので重複させない。
- 後ろのファイルの `let/const` は、前のファイルからは関数の中（実行時）でしか使えない。
- TypeScript 側から既存コードへは `src/98_bridge.js`（`window.GC`）だけを通す。型は `src/game/bridge.ts`。
- ヘッドレス確認は `window.__gc`（`city/src/99_start.js`）経由で状態を操作する。ソフトウェア描画ではゲーム内時間が実時間の約 1/4 になる。
- 文言は日本語の電波系・キャラ崩壊テイスト。すべてオリジナルで書く（既存作品の名前・キャラ・台詞を使わない）。
