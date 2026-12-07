// Renders the app icons from the same canvas cat the app uses.
//   node tools/make-icons.mjs        (needs Playwright + Chromium; icons are already committed)
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
const server = http.createServer(async (req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(root)) { res.writeHead(403).end(); return; }
  let data;
  try { data = await fs.readFile(p); } catch { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }).end(data);
});
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;

let pw;
try { pw = await import('playwright'); } catch { pw = await import('/opt/node-tools/node_modules/playwright/index.mjs'); }
const browser = await pw.chromium.launch();
const page = await browser.newPage();
await page.goto(`${base}/icons/`).catch(() => {}); // any same-origin page; module imports need http

const out = await page.evaluate(async (base) => {
  const { renderCatTo } = await import(`${base}/js/catdraw.js`);
  const icon = (size, { pad = 0, round = false } = {}) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#ffc9dc'); g.addColorStop(1, '#ffe9f0');
    ctx.fillStyle = g;
    if (round) { ctx.beginPath(); ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); ctx.fill(); } else ctx.fillRect(0, 0, size, size);
    const cat = document.createElement('canvas');
    cat.width = cat.height = size;
    renderCatTo(cat, { colorId: 'chatora', level: 12, expr: 'happy', zoom: 1.32 * (1 - pad), yOff: 0.3 - pad * 0.35, fluff: 0.95, equip: { ribbon: 'rb_pink' } });
    ctx.drawImage(cat, 0, 0);
    return c.toDataURL('image/png');
  };
  const badge = (size) => {
    // monochrome paw (Android status bar uses only the alpha channel)
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    const s = size / 96;
    ctx.beginPath(); ctx.ellipse(48 * s, 62 * s, 22 * s, 18 * s, 0, 0, Math.PI * 2); ctx.fill();
    for (const [x, y, r] of [[22, 40, 9], [38, 24, 9.5], [58, 24, 9.5], [74, 40, 9]]) { ctx.beginPath(); ctx.ellipse(x * s, y * s, r * s, r * 1.2 * s, 0, 0, Math.PI * 2); ctx.fill(); }
    return c.toDataURL('image/png');
  };
  return {
    'icon-192.png': icon(192),
    'icon-512.png': icon(512),
    'icon-maskable-512.png': icon(512, { pad: 0.18 }),
    'apple-touch-icon.png': icon(180),
    'favicon-32.png': icon(32),
    'badge-96.png': badge(96),
  };
}, base);

await fs.mkdir(path.join(root, 'icons'), { recursive: true });
for (const [name, url] of Object.entries(out)) {
  await fs.writeFile(path.join(root, 'icons', name), Buffer.from(url.split(',')[1], 'base64'));
  console.log('wrote public/icons/' + name);
}
await browser.close();
server.close();
