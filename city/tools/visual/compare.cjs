// mean absolute per-channel difference (0..255) and share of pixels differing by more than 24, per image pair
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [a, b2, ...names] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage();
  for (const n of names) {
    const A = 'data:image/png;base64,' + fs.readFileSync(`${a}_${n}.png`).toString('base64'), B = 'data:image/png;base64,' + fs.readFileSync(`${b2}_${n}.png`).toString('base64');
    const r = await p.evaluate(async ([A, B]) => {
      const load = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); ok(g.getImageData(0, 0, i.width, i.height)); }; i.src = u; });
      const x = await load(A), y = await load(B); let sum = 0, big = 0; const n = x.width * x.height;
      for (let i = 0; i < n; i++) { const d = (Math.abs(x.data[i * 4] - y.data[i * 4]) + Math.abs(x.data[i * 4 + 1] - y.data[i * 4 + 1]) + Math.abs(x.data[i * 4 + 2] - y.data[i * 4 + 2])) / 3; sum += d; if (d > 24) big++; }
      return { mean: +(sum / n).toFixed(2), over24: +(big / n * 100).toFixed(2) + '%' };
    }, [A, B]);
    console.log(n, JSON.stringify(r));
  }
  await b.close();
})();
