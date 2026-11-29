# 進み具合

（新しいものを上に書く）

## 2026-11-29 16:25 UTC 中断中（ユーザーの指示待ち）

- 14:05 UTC ごろ、並行で走らせていた調査・試作・設計のワークフロー（約40エージェント）が5時間の利用上限に
  当たり、すべて途中で停止。並行数を絞って再開した直後（14:12 UTC ごろ）にユーザーが作業を中断。
  以後は指示待ちで、新しい作業は始めていない。
- 完了しているもの:
  - `docs/SPEC.md`、`docs/ARCHITECTURE.md`、`CLAUDE.md`、調査用の道具（`clinic/tools/research/`:
    `pi.py` 添付文書の読み取り、`kidb.py` PDSP Ki 検索、`prefetch.py` 添付文書の一括取得、`drug_list.json` 薬の一覧）
  - 添付文書の一括取得: 191件取得、14件は該当製品が見つからず（保存先はリポジトリ外の一時フォルダ。
    環境が作り直されたら `prefetch.py` を再実行する）
- 途中のもの（未完成・未検証。そのまま信用しない）:
  - `clinic/src/boot/`、`clinic/tools/pack-assets.mjs` … 起動の土台。ビルド・サーバー・スクショ用の道具は未作成
  - `clinic/pipeline/mpfb/`、`clinic/spikes/human_mpfb/assets/m25.glb` … 人物 案1（MPFB）。Blender 4.5（bpy）＋
    MPFB 2.0.18 が画面なしで動き、1体目の GLB まで出力。three.js での表示とスクリーンショットは未実施
  - `clinic/data/drugs/ap_typical_b.json`、`ad_ssri.json`、`adhd.json` … 薬データの下書き（別エージェントの再確認は未実施）
- 未着手: 人物 案2（コード生成）の試作、エンジンと患者モデルの設計書（`docs/design/`）、制度・文献薬理の調査、第1段階以降
- 次にやること（再開の指示が出たら）: 同時実行を絞って、第0段階の続き → エンジン設計 → 第1段階（細く1本通す）。
  薬データは取得済みの添付文書抜粋を使って、1バッチずつ作成→別エージェントで再確認。

## 2026-11-29 開始

- 依頼文を `docs/SPEC.md` に保存。添付の「Gravity公開の注意点」を `docs/gravity_notes.txt` に控え。
- 新作の置き場所は `clinic/`（旧作 Hollow Pines は触らない）。設計と契約は `docs/ARCHITECTURE.md`。
- ネットワーク: はじめ PMDA・厚労省などが遮断されていたため、環境の許可リストに追加（承認済み）。
  追加したホスト: www.pmda.go.jp / www.info.pmda.go.jp / www.mhlw.go.jp / pdsp.unc.edu /
  static・files.makehumancommunity.org / pubmed・pmc.ncbi.nlm.nih.gov / www.jspn.or.jp /
  www.secretariat.ne.jp / www.jsnp-org.jp / laws.e-gov.go.jp / www.kegg.jp
- 調査用の道具: `clinic/tools/research/pi.py`（添付文書を節ごとに読む。§13 過量投与は出さない）、
  `clinic/tools/research/kidb.py`（PDSP Ki データベース全件の手元検索）。

### 当初の計画（上の中断により、いずれも未完了）
- 第0段階: 起動の土台（esbuild で three r187 同梱の game.js、別オリジンからの script 起動、エラー表示）／
  人物 案1（MPFB＋Blender）／人物 案2（コード生成）の試作と、別エージェントによる検証。
- 薬データ調査（添付文書）: 抗精神病薬・抗うつ薬・気分安定薬・抗不安薬・睡眠薬・ADHD・抗認知症・
  抗パ薬・依存症・漢方・他科薬と食品。各バッチを別エージェントが PMDA の最新版で再確認。
- 制度（精神保健福祉法・令和8年度診療報酬・処方日数制限・CPMS など）、相談窓口、ガイドライン、
  日本人の遺伝子型頻度、等価換算、文献薬理（Ki・PET・代謝経路の割合）。
- 薬理エンジンと患者モデルの設計（設計→批評3観点→改訂→整合確認）: `docs/design/`。

### 決めたこと
- three.js は r187 を esbuild で同梱（cdnjs に頼らない）。WebGL2。
- 素材は fetch を使わず `<script>` チャンク（base64）と `<img>` で読む。
- 薬のデータは「添付文書の事実／文献の事実／ゲーム用の係数」を1レコードの中で分けて持つ。
