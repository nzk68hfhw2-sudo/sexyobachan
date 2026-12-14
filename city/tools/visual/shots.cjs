// usage: node shots.js <baseUrl> <outPrefix>   — the same fixed views from any build, for before/after comparison
const { chromium } = require('playwright');
(async () => {
  const [base, out] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 1000, height: 600 } });
  const errs = [];
  const p = await ctx.newPage();
  await p.addInitScript((q) => { localStorage.setItem('gc_settings', JSON.stringify({ quality: q })); let s = 12345; Math.random = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, process.env.QUALITY || 'medium');
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 200)); });
  await p.goto(base + '/index.html?' + Date.now());
  await p.waitForTimeout(1500); await p.screenshot({ path: out + '_0gate.png' });
  await p.click('#gate');
  await p.waitForFunction(() => !document.getElementById('loginBtn').disabled, null, { timeout: 60000 });
  await p.waitForTimeout(800); await p.screenshot({ path: out + '_1login.png' });
  await p.click('#loginBtn'); await p.waitForTimeout(800); await p.screenshot({ path: out + '_2title.png' });
  await p.click('#startBtn'); await p.waitForTimeout(2500);
  const G = (f, a) => p.evaluate(f, a);
  await G(() => { document.getElementById('help').style.display = 'none'; document.getElementById('ticker') && (document.getElementById('ticker').style.visibility = 'hidden'); const g = window.__gc; g.daruma.next = 9999; if (g.bowl) g.bowl.next = 9999; for (const n of g.npcs) { n.x = 900; n.z = 900; } for (const c of g.cars) if (c.mode === 0) { c.s = 900; } });
  const view = async (name, f) => { await G(f); await p.waitForTimeout(1800); await G(() => { for (const n of window.__gc.npcs) { n.x = 900; n.z = 900; } document.getElementById('eventBanner').classList.remove('on'); document.getElementById('toast').classList.remove('on'); }); await p.waitForTimeout(400); await p.screenshot({ path: out + '_' + name + '.png' }); };
  await view('3start', () => { const g = window.__gc; g.player.pos.set(0, 0.25, 26); g.player.vel.set(0, 0, 0); g.setCam(0, 0.28); });
  await view('4road', () => { const g = window.__gc, [x, z] = g.snapToRoad(100, 300); g.player.pos.set(x, 0, z); g.player.vel.set(0, 0, 0); g.setCam(-Math.PI / 2, 0.2); });
  await view('5sky', () => { const g = window.__gc; g.player.pos.set(-300, 0, -212); g.player.vel.set(0, 0, 0); g.setCam(0.8, -0.25); });
  console.log(out, 'state', await G(() => window.__gc.state), 'errors:', errs.length ? errs.join(' | ') : 'none');
  await b.close();
})();
