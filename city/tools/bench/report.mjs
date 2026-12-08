// PERF.md is generated from bench/history.jsonl (never edited by hand).
const kb = (n) => (n / 1024).toFixed(1);
const ENV_NOTE = {
  'local-swiftshader': '開発用マシン・GPU なし（ソフトウェア描画）。**プレイヤーの PC の数字ではありません**。「前回より良いか悪いか」を見るためのものです。',
  'ci-swiftshader': 'GitHub Actions のマシン・GPU なし（ソフトウェア描画）。マシンが毎回ちがうので参考値。',
  gpu: 'グラフィックボードのある実機。',
};
export function renderPerf(history) {
  const out = ['# PERF — 性能の記録', '',
    'このファイルは `city/tools/bench/bench.mjs` が `city/bench/history.jsonl` から作ります（手で書きかえない）。',
    '測り方：1280×720、乱数の種を固定、街のランダムイベントは止める。決まった3場面（広場で視点を回す／道路をダッシュ／街の角から全体を見わたす）を各10秒。3回測り、いちばん良かった回の値を載せる（GPU の無い共用マシンでは同じビルドでも回ごとに±10%ほどぶれ、ぶれは必ず遅い側に出るため）。「ぶれ」は回ごとの fps の最大と最小の差。',
    '「下位1%」は遅いほうから1%のコマの平均を fps に直したもの。「更新」「描画」は1コマあたりの JavaScript の時間（ms）。',
    '前回の記録（同じ環境）より、ビルドサイズ・起動時間が10%以上増える、または fps が10%以上下がると、ベンチマークは失敗になります（悪化と出たら最大2回測り直してから判定）。', '',
    '**実機 GPU での計測：未計測**（開発環境に GPU が無いため。`HUMAN_TODO.md` を参照）。', ''];
  const envs = [...new Set(history.map((h) => h.env))];
  for (const env of envs) {
    const rows = history.filter((h) => h.env === env);
    out.push(`## 環境：${env}`, '', ENV_NOTE[env] ?? '', '', `CPU：${rows[rows.length - 1].cpu}`, '',
      '| 日時 (UTC) | 版 | コミット | game.js (gzip) | 起動 合計 ms（表示/素材/開始） | 平均 fps | ぶれ | 場面ごと fps（下位1%） | 更新/描画 ms | 描画回数 / 三角形 |', '|---|---|---|---|---|---|---|---|---|---|');
    for (const h of rows) {
      const sc = Object.entries(h.scenes);
      out.push(`| ${h.date.slice(0, 16).replace('T', ' ')} | ${h.version} | ${h.commit} | ${kb(h.size.gameJs)} KB (${kb(h.size.gameJsGzip)}) | ${h.startup.total}（${h.startup.boot}/${h.startup.assets}/${h.startup.play}） | ${h.fps.toFixed(2)} | ${h.fpsSpread}% | ${sc.map(([n, s]) => `${n} ${s.fps.toFixed(2)} (${s.low1.toFixed(2)})`).join('<br>')} | ${sc.map(([, s]) => `${s.updMs.toFixed(1)} / ${s.renMs.toFixed(1)}`).join('<br>')} | ${sc.map(([, s]) => `${Math.round(s.calls)} / ${Math.round(s.triangles).toLocaleString('en-US')}`).join('<br>')} |`);
    }
    out.push('');
  }
  return out.join('\n');
}
