import { expect, test } from '@playwright/test';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { watchErrors } from './helpers';

// gravity.js (tools/export/gravity.mjs): the whole game as one script, loaded by a short page on ANOTHER site that
// refuses every fetch() (Content-Security-Policy: connect-src 'none'), the way the Gravity host does. Nothing of the
// game's own page exists there: the script has to bring the markup, the styles, the loading gauge and the models.
// What this cannot show: the real host's other rules (whether it lets the logo pictures and the <audio> music in).
test('gravity.js: runs from a single <script src> on a page that allows no fetch', async ({ page, baseURL }) => {
  test.setTimeout(10 * 60_000);
  const errors = watchErrors(page);
  // the "other site": a real little server on another address of this machine
  const host = createServer((_, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "connect-src 'none'" });
    res.end(`<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><script src="${baseURL}/gravity.js"></script></body></html>`);
  });
  await new Promise<void>((ok) => host.listen(0, '127.0.0.1', ok));
  await page.goto(`http://127.0.0.1:${(host.address() as AddressInfo).port}/`);
  await expect(page.locator('#gate:not(.loading)')).toBeVisible({ timeout: 300_000 });
  await expect(page.locator('#loadTxt')).toHaveText('準備OK！');
  await expect.poll(() => page.evaluate(() => { const i = document.getElementById('logoBig') as HTMLImageElement; return i.complete && i.naturalWidth; }), { message: 'the logo comes from the game\'s own site' }).toBe(1200);
  await page.locator('#gate').click();
  await expect(page.locator('#loginBtn')).toBeEnabled({ timeout: 120_000 });
  await page.locator('#loginBtn').click();
  await page.locator('#startBtn').click();
  await expect.poll(() => page.evaluate(() => window.__gc.state)).toBe('play');
  // the residents' models and the far-away chair model arrived (both are read with fetch)
  await expect.poll(() => page.evaluate(() => window.__gc.people.ready), { timeout: 60_000 }).toBeTruthy();
  // the music file was carried too, so the in-game track reaches Web Audio here as well
  await expect.poll(() => page.evaluate(() => (window.__gc.bgmInfo() as { web: boolean }).web), { timeout: 120_000 }).toBe(true);
  // the only refusals allowed are none: nothing may have tried the network with fetch
  expect(errors).toEqual([]);
  host.close();
});
