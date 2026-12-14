import { expect, test } from '@playwright/test';
import { watchErrors } from './helpers';

// The start screen while the game arrives over a slow connection: the "this takes a while" note is there from the
// first moment, the gauge follows the download of the program and of the character models, and it ends at "ready".
test('loading: a note and a gauge that follows the download', async ({ page, context }) => {
  test.setTimeout(8 * 60_000);
  const errors = watchErrors(page);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 300 * 1024, uploadThroughput: 100 * 1024 });
  // every text the gauge shows, in order
  await page.addInitScript(() => {
    const w = window as unknown as { __seen: string[] }; w.__seen = [];
    setInterval(() => { const t = document.getElementById('loadTxt'); if (t && w.__seen[w.__seen.length - 1] !== t.textContent) w.__seen.push(t.textContent || ''); }, 25);
  });
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('#loadNote')).toBeVisible();
  await expect(page.locator('#loadNote')).toContainText('読み込みに時間がかかります');
  await expect(page.locator('#loadGauge')).toBeVisible();
  await expect(page.locator('#gate')).toHaveClass(/wait/); // not tappable yet

  await expect(page.locator('#gate:not(.loading)')).toBeVisible({ timeout: 300_000 });
  await expect(page.locator('#loadTxt')).toHaveText('準備OK！');
  await expect(page.locator('#loadNote')).toBeHidden();
  expect(await page.evaluate(() => document.getElementById('loadBar')!.style.width)).toBe('100%');

  const seen = await page.evaluate(() => (window as unknown as { __seen: string[] }).__seen);
  const pct = (s: string): number => Number((s.match(/(\d+)%/) || [])[1] ?? NaN);
  const program = seen.filter((s) => s.startsWith('プログラムを読み込み中')).map(pct);
  const models = seen.filter((s) => s.startsWith('キャラクターを読み込み中')).map(pct);
  expect(program.length, `the program's download was shown in steps: ${seen.join(' | ')}`).toBeGreaterThanOrEqual(4);
  expect(Math.max(...program)).toBeLessThan(40);
  expect(seen.some((s) => s.startsWith('街を建設中'))).toBe(true);
  expect(models.length, 'the models were shown in steps').toBeGreaterThanOrEqual(4);
  const all = seen.map(pct).filter((n) => !Number.isNaN(n));
  for (let i = 1; i < all.length; i++) expect(all[i], `the gauge never goes back (${all.join(',')})`).toBeGreaterThanOrEqual(all[i - 1]);
  expect(errors).toEqual([]);
});
