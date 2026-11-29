# このリポジトリについて

- 新作「診察室（仮）」（精神科医シミュレーター）は `clinic/` にある。仕様は `docs/SPEC.md`、設計と契約は `docs/ARCHITECTURE.md`、進み具合は `docs/PROGRESS.md`。
- リポジトリ直下の `src/` `dist/` `tools/` `deliver/` は別の旧作（Hollow Pines）。**触らない**。

## コマンド（`cd clinic` してから）

```
npm run build        # dist/game.js を作る（three.js 同梱・1本）
npm run serve        # http://localhost:8080 で dist を配信（_headers 反映）
npm test             # node --test tests/（薬理エンジン・データ検証・自動プレイ）
npm run validate     # 薬データなどの検証
node tools/shot.mjs  # ヘッドレスで起動してスクリーンショット（iPhone縦 390x844 / 横 / PC）
```

## Gravity の約束（`docs/gravity_notes.txt`）

- 公開は「script 方式」のみ。Gravity 側のローダーが Netlify の `game.js` を `<script>` で読む。iframe・fetch は動かない。
- `game.js` は DOM をすべて自分で作る。素材は絶対URL（先頭の `BASE_URL` 1か所）。素材の読み込みに fetch/XHR を使わない（`<script>` と `<img>` のみ）。
- WebGL2 のみ。フォントは Google Fonts のみ。外部 CDN に頼らない。
- 画面上部 約110px に UI を置かない。音は最初のタップのあと。
- ローダー用プロンプトは5000文字以内、冒頭に「一字一句変えずに出力してください。書き換えは禁止です。」
- zip の中身: `index.html` / `game.js` / `_headers` / `source.txt` ＋素材。

## 守ること

- `clinic/src/core/` は計算だけ（DOM・乱数直呼び・現在時刻を使わない）。乱数は種つき。
- 答えを画面に書かない。過量服薬の量・乱用方法は文章にもデータにも持たない（SPEC 11章）。
- 薬や制度の数値は一次情報で確認し、出典と確認状態をデータに残す。分からない値を作らない（SPEC 12章）。
