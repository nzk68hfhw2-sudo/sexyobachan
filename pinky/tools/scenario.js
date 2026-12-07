// node scenario.js '<json steps>' [w h]
const run = require('./shot.js');
(async () => {
  const steps = JSON.parse(process.argv[2]);
  const w = +process.argv[3] || 390, h = +process.argv[4] || 844;
  const { b, page, logs } = await run({ viewport: { width: w, height: h }, touch: !!process.env.TOUCH, url: 'http://localhost:8080/index.html?test' + (process.env.Q || '') });
  const t0 = Date.now();
  try {
    await page.waitForFunction(() => window.__ppReady, null, { timeout: 180000 });
    for (const s of steps) {
      if (s.wait) await page.waitForTimeout(s.wait);
      if (s.until) await page.waitForFunction(c => window.__ppEval(c), s.until, { timeout: s.timeout || 60000 }).catch(e => console.log('until timeout', s.until));
      if (s.click) await page.mouse.click(s.click[0], s.click[1]);
      if (s.tap) await page.touchscreen.tap(s.tap[0], s.tap[1]);
      if (s.drag) { const d = s.drag; await page.mouse.move(d[0], d[1]); await page.mouse.down(); for (let i = 1; i <= (d[4] || 10); i++) { await page.mouse.move(d[0] + (d[2] - d[0]) * i / (d[4] || 10), d[1] + (d[3] - d[1]) * i / (d[4] || 10)); await page.waitForTimeout(16); } await page.mouse.up(); }
      if (s.sel) await page.click(s.sel).catch(e => console.log('noclick', s.sel));
      if (s.eval) { const r = await page.evaluate(c => { try { return JSON.stringify(window.__ppEval(c)); } catch (e) { return 'ERR ' + e.message + ' ' + e.stack; } }, s.eval); if (s.log !== false) console.log('eval>', String(r).slice(0, s.max || 1500)); }
      if (s.key) await page.keyboard.press(s.key);
      if (s.shot) await page.screenshot({ path: process.env.S + '/' + s.shot + '.png' });
    }
  } catch (e) { console.log('ERR', e.message); }
  console.log('--- logs (' + ((Date.now() - t0) / 1000).toFixed(1) + 's)');
  console.log(logs.filter(l => !l.includes('GPU stall') && !l.includes('willReadFrequently')).slice(0, 40).join('\n'));
  await b.close();
})();
