// usage: node tools/shot.mjs out.png ["js to eval before shot"] [waitMs] [w] [h]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import path from 'path';
const [out, js, wait = '1500', w = '390', h = '844'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errs = [];
p.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall|GL Driver/.test(m.text())) errs.push(m.type() + ': ' + m.text()); });
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
await p.goto('file://' + path.resolve('dist/index.html'));
await p.waitForTimeout(1200);
if (js) { try { const r = await p.evaluate(js); if (r !== undefined) console.log('eval ->', JSON.stringify(r)); } catch (e) { console.log('eval error', e.message); } }
await p.waitForTimeout(+wait);
await p.screenshot({ path: out });
console.log(errs.length ? errs.slice(0, 12).join('\n') : 'no console errors');
await b.close();
