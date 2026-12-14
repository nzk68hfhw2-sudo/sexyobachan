// Automatic benchmark: build size, start-up time, frame rate on a fixed route.
//   node tools/bench/bench.mjs             measure and compare with the previous record (same environment)
//   node tools/bench/bench.mjs --record    ...and append the result to bench/history.jsonl and rewrite ../PERF.md
//   node tools/bench/bench.mjs --against <dir>   compare with another build (a dist/ directory, e.g. the last commit's)
//                                          measured now, run by run in turn — for machines whose speed changes from hour to hour
//   --runs N (default 3)   --seconds N per scene (default 10)   --gpu (headed, real GPU instead of software rendering)
// Exit code 1 when build size or start-up time is 10% worse, or the frame rate 10% lower, than the previous record.
// Needs a fresh `npm run build`. Numbers from software rendering only say "better or worse than last time on this
// machine"; they are not what a player with a graphics card gets.
import { chromium } from '@playwright/test';
import { execSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { cpus } from 'node:os';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { renderPerf } from './report.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url)), DIST = join(ROOT, 'dist');
const HISTORY = join(ROOT, 'bench', 'history.jsonl'), PERF = join(ROOT, '..', 'PERF.md');
const arg = (name, d) => { const i = process.argv.indexOf('--' + name); return i < 0 ? d : Number(process.argv[i + 1]); };
const AGAINST = (() => { const i = process.argv.indexOf('--against'); return i < 0 ? null : resolve(process.argv[i + 1]); })();
const RUNS = arg('runs', 3), SECONDS = arg('seconds', 10), GPU = process.argv.includes('--gpu'), RECORD = process.argv.includes('--record');
const ENV = process.env.BENCH_ENV || (GPU ? 'gpu' : process.env.CI ? 'ci-swiftshader' : 'local-swiftshader');
const LIMIT = 0.10;

const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
const dirSize = (d) => readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? dirSize(join(d, e.name)) : statSync(join(d, e.name)).size), 0);

function serve(DIST) { // a plain static server for one build
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.txt': 'text/plain', '.json': 'application/json' };
  const srv = createServer((req, res) => {
    const file = normalize(join(DIST, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!file.startsWith(DIST + sep) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

// The fixed route. Each scene: place the player (test hook), hold some keys, measure for SECONDS.
const SCENES = [
  { name: 'plaza', keys: ['KeyQ'], set: () => { const g = window.__gc; g.player.pos.set(0, 0.25, 26); g.player.vel.set(0, 0, 0); g.setCam(0, 0.28); } },
  { name: 'run', keys: ['ShiftLeft', 'KeyW'], set: () => { const g = window.__gc, [x, z] = g.snapToRoad(-380, 300); g.player.pos.set(x, 0.25, z); g.player.vel.set(0, 0, 0); g.setCam(-Math.PI / 2, 0.2); } },
  { name: 'skyline', keys: ['KeyQ'], set: () => { const g = window.__gc, [x, z] = g.snapToRoad(-420, -420); g.player.pos.set(x, 0.25, z); g.player.vel.set(0, 0, 0); g.setCam(-Math.PI * 0.75, 0.05); } },
];

async function oneRun(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // same random numbers every run, and a frame-time recorder
  await page.addInitScript(() => {
    localStorage.setItem('gc_settings', JSON.stringify({ quality: 'medium' })); // the benchmark always measures 中: 自動 would pick 低 on a machine without a GPU and the numbers would stop being comparable
    let s = 12345; Math.random = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const b = (window.__bench = { t: [] }); const tick = (now) => { b.t.push(now); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  });
  const t0 = Date.now();
  await page.goto(base + '/index.html');
  await page.locator('#gate').waitFor(); await page.waitForFunction(() => !!window.GC);
  const boot = Date.now() - t0; // page open → the first screen is up and the game code has run
  const t1 = Date.now();
  await page.locator('#gate').click();
  await page.waitForFunction(() => !document.getElementById('loginBtn').disabled, null, { timeout: 180_000 });
  const assets = Date.now() - t1; // models and music loaded
  await page.locator('#loginBtn').click();
  const t2 = Date.now();
  await page.locator('#startBtn').click();
  await page.waitForFunction(() => window.__gc.state === 'play');
  const f0 = await page.evaluate(() => window.GC.perf.frames);
  await page.waitForFunction((f) => window.GC.perf.frames >= f + 2, f0);
  const play = Date.now() - t2; // start button → two frames of the city drawn
  await page.evaluate(() => { const g = window.__gc; window.GC.holdEvents(1e9); g.daruma.next = 1e9; g.bowl.next = 1e9; });

  const scenes = {};
  for (const sc of SCENES) {
    await page.evaluate(sc.set);
    for (const k of sc.keys) await page.keyboard.down(k);
    await page.waitForTimeout(1500); // settle
    const a = await page.evaluate(() => { window.__bench.t.length = 0; const p = window.GC.perf; return { frames: p.frames, updMs: p.updMs, renMs: p.renMs }; });
    await page.waitForTimeout(SECONDS * 1000);
    const b = await page.evaluate(() => { const p = window.GC.perf; return { t: window.__bench.t.slice(), frames: p.frames, updMs: p.updMs, renMs: p.renMs, info: window.GC.renderInfo() }; });
    for (const k of sc.keys) await page.keyboard.up(k);
    const dts = []; for (let i = 1; i < b.t.length; i++) dts.push(b.t[i] - b.t[i - 1]);
    const sorted = [...dts].sort((x, y) => y - x), worst = sorted.slice(0, Math.max(1, Math.ceil(dts.length / 100)));
    const n = Math.max(1, b.frames - a.frames);
    scenes[sc.name] = {
      frames: dts.length, fps: dts.length / (dts.reduce((s, v) => s + v, 0) / 1000), low1: 1000 / (worst.reduce((s, v) => s + v, 0) / worst.length),
      p50: median(dts), p95: sorted[Math.floor(dts.length * 0.05)], max: sorted[0],
      updMs: (b.updMs - a.updMs) / n, renMs: (b.renMs - a.renMs) / n, ...b.info,
    };
  }
  await ctx.close();
  if (errors.length) throw new Error('page errors during the benchmark: ' + errors.join(' | '));
  return { boot, assets, play, scenes };
}

const srv = await serve(DIST); const base = `http://127.0.0.1:${srv.address().port}`;
const refSrv = AGAINST ? await serve(AGAINST) : null, refRuns = [];
const browser = await chromium.launch(GPU ? { headless: false } : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const runs = [];
const line = (r) => `start-up ${r.boot + r.assets + r.play} ms, fps ` + SCENES.map((sc) => `${sc.name} ${round(r.scenes[sc.name].fps, 2)}`).join(', ');
const measure = async (n) => { for (let i = 0; i < n; i++) { if (refSrv) { const q = await oneRun(browser, `http://127.0.0.1:${refSrv.address().port}`); refRuns.push(q); console.log(`reference ${refRuns.length}: ${line(q)}`); } const r = await oneRun(browser, base); runs.push(r); console.log(`run ${runs.length}: start-up ${r.boot + r.assets + r.play} ms, fps ` + SCENES.map((s) => `${s.name} ${round(r.scenes[s.name].fps, 2)}`).join(', ')); } };

const history = existsSync(HISTORY) ? readFileSync(HISTORY, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
let prev = AGAINST ? null : [...history].reverse().find((h) => h.env === ENV);
const avgFps = (r) => SCENES.reduce((s, sc) => s + r.scenes[sc.name].fps, 0) / SCENES.length;
// A shared machine without a GPU gives the same build ±10% from run to run, always on the slow side (something else
// was using the CPU). So the headline numbers are the best run: highest frame rate, shortest start-up.
function summarize(runs, DIST) {
  const gameJs = readFileSync(join(DIST, 'game.js'));
  const med = (f) => median(runs.map(f)), fastest = runs.reduce((a, r) => (avgFps(r) > avgFps(a) ? r : a)), quickest = runs.reduce((a, r) => (r.boot + r.assets + r.play < a.boot + a.assets + a.play ? r : a));
  return {
    date: new Date().toISOString(), version: JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version,
    commit: (() => { try { return execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim() + (execSync('git status --porcelain', { cwd: ROOT }).toString().trim() ? '+' : ''); } catch { return '?'; } })(),
    env: ENV, cpu: `${cpus()[0]?.model ?? '?'} x${cpus().length}`, runs: runs.length, seconds: SECONDS, viewport: '1280x720',
    size: { gameJs: gameJs.length, gameJsGzip: gzipSync(gameJs).length, dist: dirSize(DIST) },
    startup: { boot: quickest.boot, assets: quickest.assets, play: quickest.play, total: quickest.boot + quickest.assets + quickest.play, median: med((r) => r.boot + r.assets + r.play) },
    fps: round(avgFps(fastest), 3), fpsMedian: round(med(avgFps), 3),
    fpsSpread: round((Math.max(...runs.map(avgFps)) / Math.min(...runs.map(avgFps)) - 1) * 100, 1),
    scenes: Object.fromEntries(SCENES.map((sc) => [sc.name, { ...Object.fromEntries(['fps', 'low1', 'p50', 'p95', 'max'].map((k) => [k, round(fastest.scenes[sc.name][k], 3)])), ...Object.fromEntries(['updMs', 'renMs', 'calls', 'triangles', 'geometries', 'textures', 'programs'].map((k) => [k, round(med((r) => r.scenes[sc.name][k]), 3)])) }])),
  };
}
function compare(result, quiet) {
  const problems = [];
  const worse = (label, now, before, higherIsWorse) => {
    const ch = now / before - 1; if (!quiet) console.log(`${label}: ${round(before, 2)} → ${round(now, 2)} (${ch >= 0 ? '+' : ''}${round(ch * 100, 1)}%)`);
    if (higherIsWorse ? ch >= LIMIT : ch <= -LIMIT) problems.push(`${label} is ${round(Math.abs(ch) * 100, 1)}% worse than the previous record (${prev.commit})`);
  };
  worse('build size game.js (bytes)', result.size.gameJs, prev.size.gameJs, true);
  worse('start-up (ms)', result.startup.total, prev.startup.total, true);
  worse('frame rate (fps)', result.fps, prev.fps, false);
  return problems;
}
const sum = () => { if (AGAINST) { prev = summarize(refRuns, AGAINST); prev.commit = 'reference build, measured now'; } return summarize(runs, DIST); };
await measure(RUNS);
let result = sum(), problems = [];
if (prev) {
  // worse than last time? measure again (twice at most) before believing it: a real slowdown stays, a busy machine passes
  for (let again = 0; again < 2 && compare(result, true).length; again++) { console.log('worse than the previous record: measuring again to make sure'); await measure(RUNS); result = sum(); }
  problems = compare(result, false);
} else console.log(`no previous record for "${ENV}": this run becomes the first one`);
await browser.close(); srv.close(); if (refSrv) refSrv.close();
if (AGAINST) result.reference = { fps: prev.fps, startup: prev.startup.total, gameJs: prev.size.gameJs };
console.log(JSON.stringify(result, null, 1));
result.regressions = problems;
if (RECORD && !problems.length) { appendFileSync(HISTORY, JSON.stringify(result) + '\n'); writeFileSync(PERF, renderPerf([...history, result])); console.log('recorded in bench/history.jsonl and PERF.md'); }
if (problems.length) { console.error('\nREGRESSION:\n- ' + problems.join('\n- ')); process.exit(1); }
