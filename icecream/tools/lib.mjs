// Test helpers: headless Chromium emulating an iPhone-sized touch screen.
// The scenarios drive the DEBUG build (devbuild/, made by `node tools/build.mjs --dev`): only that one carries the
// window.__ice handle. ICE_URL=<url> opens something else instead (the public dist/ build has no handle).
import fs from 'fs';
import { createRequire } from 'module';
import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');

export async function open(opts = {}) {
  const w = opts.w || 390, h = opts.h || 844;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: opts.dpr || 1, hasTouch: opts.touch !== false, isMobile: opts.touch !== false, userAgent: opts.ua || process.env.ICE_UA || undefined });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall|GL Driver/.test(m.text())) errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 5).join('\n')));
  if (opts.before) await opts.before({ page }); // e.g. plant a save before the game boots
  if (process.env.ICE_NOSTORAGE) await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('storage denied'); } }); });
  const reqs = [];
  page.on('request', (r) => reqs.push(r.method() + ' ' + r.url().slice(0, 90) + ' [' + r.resourceType() + ']'));
  page.on('requestfailed', (r) => errs.push('requestfailed: ' + r.url().slice(0, 90)));
  const url = opts.url || process.env.ICE_URL || 'file://' + path.resolve('devbuild/index.html');
  if (url.startsWith('file://') && !fs.existsSync(url.slice(7))) throw new Error('missing ' + url.slice(7) + ' - run: node tools/build.mjs --dev');
  const t0 = Date.now();
  await page.goto(url);
  await page.waitForFunction('window.__iceReady === true', null, { timeout: 60000 });
  const bootMs = Date.now() - t0; // navigation start -> window.__iceReady
  // scenarios are deterministic: no rare events, no 「いつもの」 by chance (opts.chance keeps the real odds; play_meta forces them one by one)
  if (!opts.chance) await page.evaluate(() => { const m = window.__ice && window.__ice.meta; if (m) { m.force = 'none'; m.usual = -1; } });
  const cdp = await ctx.newCDPSession(page);
  const T = {
    browser, page, errs, cdp, bootMs,
    ev: (js) => page.evaluate(js),
    sleep: (ms) => page.waitForTimeout(ms),
    waitFor: (js, timeout = 40000) => page.waitForFunction(js, null, { timeout, polling: 100 }),
    shot: (file) => page.screenshot({ path: file }),
    down: false,
    async touch(type, x, y) { if (type === 'touchEnd' && !T.down) return; if (type === 'touchMove' && !T.down) type = 'touchStart'; T.down = type !== 'touchEnd'; await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] }); },
    async tap(x, y) { await T.touch('touchStart', x, y); await T.sleep(60); await T.touch('touchEnd', x, y); await T.sleep(60); },
    // pts: [[x,y],...]; moves through them with interpolation
    async drag(pts, o = {}) {
      const step = o.step || 14, ms = o.ms || 16;
      await T.touch('touchStart', pts[0][0], pts[0][1]); await T.sleep(ms * 2);
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step));
        for (let k = 1; k <= n; k++) {
          await T.touch('touchMove', ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n); await T.sleep(ms);
          if (o.until && (await page.evaluate(o.until))) { i = pts.length; break; }
        }
      }
      if (o.holdMs) await T.sleep(o.holdMs);
      if (!o.keep) await T.touch('touchEnd', 0, 0);
      await T.sleep(40);
    },
    async tapText(text, sel = 'button') {
      const loc = page.locator(`#ti-root ${sel}`, { hasText: text }).first();
      const b = await loc.boundingBox(); if (!b) throw new Error('not found: ' + text);
      await T.tap(b.x + b.width / 2, b.y + b.height / 2);
    },
    // world position -> screen
    scr: (expr) => page.evaluate(`(()=>{const I=window.__ice;const v=(${expr});const p=v.isVector3?v:v.getWorldPosition(new I.THREE.Vector3());const s=I.toScreen(p.clone());return [s.x,s.y];})()`),
    // frame-synchronous circular gesture (CDP touch dispatch is too slow under software GL to spin a finger quickly)
    // every: send a pointermove only every N-th frame (sparse input); the finger still moves radPerFrame each frame
    spin: (cx, cy, r, radPerFrame, untilJs, maxFrames = 900, every = 1) => page.evaluate(([cx, cy, r, w, untilJs, maxFrames, every]) => new Promise((res) => {
      const cv = document.querySelector('#ti-canvas canvas'); let a = 0, n = 0;
      const ev = (type) => cv.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', clientX: cx + Math.cos(a) * r, clientY: cy + Math.sin(a) * r, bubbles: true, cancelable: true, isPrimary: true }));
      ev('pointerdown');
      const tick = () => { a += w; n++; if (n % every === 0) ev('pointermove'); if (n >= maxFrames || (0, eval)(untilJs)) { ev('pointerup'); res(n); } else requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), [cx, cy, r, radPerFrame, untilJs, maxFrames, every]),
    // print a check line; failures start with "!!" like the other warnings of these scenarios
    chk(name, ok, detail = '') { console.log((ok ? 'ok   ' : '!! FAIL ') + name + (detail !== '' ? '  [' + detail + ']' : '')); return ok; },
    circle(cx, cy, r, turns, n = 40, a0 = 0) { const pts = []; for (let i = 0; i <= n * turns; i++) { const a = a0 + (i / n) * Math.PI * 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return pts; },
    done() { if (process.env.ICE_URL) console.log('requests made by the page (' + reqs.filter((r) => !/^GET (data|blob):/.test(r)).length + '):\n  ' + reqs.filter((r) => !/^GET (data|blob):/.test(r)).join('\n  ')); console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 15).join('\n') : 'no console errors'); return browser.close(); },
  };
  return T;
}
