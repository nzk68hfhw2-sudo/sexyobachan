// The city's look (src/64_citylook.js): rooms behind the windows, the road surface, things on roofs and walls — on 高
// and up only; 低 and 中 keep the materials and the draw calls they had. Residents sit, stand talking, and still run.
import { expect, test, type Page } from '@playwright/test';
import { frames, newGame, simWait, watchErrors } from './helpers';

async function quality(page: Page, q: string): Promise<void> { await page.addInitScript((v) => { localStorage.setItem('gc_settings', JSON.stringify({ quality: v })); }, q); }
/** which of the patched materials carry this file's shader now: the four wall materials, the road and the pavements */
const patched = (page: Page): Promise<string[]> => page.evaluate(() => {
  const keys = new Set<string>();
  window.__gc.scene.traverse((o: { material?: { onBeforeCompile: unknown; customProgramCacheKey(): string } }) => { const m = o.material; if (m && Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') && m.customProgramCacheKey().startsWith('gc')) keys.add(m.customProgramCacheKey()); });
  return [...keys].sort();
});
const calls = async (page: Page): Promise<number> => { await frames(page, 3); return page.evaluate(() => window.GC!.renderInfo().calls); };
async function setQuality(page: Page, label: string): Promise<void> {
  await page.keyboard.press('Escape');
  await page.locator('#pSettings').click();
  for (let k = 0; k < 6 && !(await page.locator('#sQuality').textContent())!.endsWith('：' + label); k++) await page.locator('#sQuality').click();
  await expect(page.locator('#sQuality')).toHaveText('画質：' + label);
  await page.locator('#pBack').click();
  await page.locator('#pResume').click();
  await frames(page, 3);
}
/** how many pixels are as bright as a lit window, in the band of the picture where the wall (and later its rubble) is */
async function litPixels(page: Page): Promise<number> {
  const shot = (await page.screenshot()).toString('base64');
  return page.evaluate(async (b64) => {
    const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()), c = document.createElement('canvas');
    c.width = img.width; c.height = img.height; const g = c.getContext('2d')!; g.drawImage(img, 0, 0);
    const d = g.getImageData(img.width * 0.02, img.height * 0.46, img.width * 0.96, img.height * 0.2).data; let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] > 170 && d[i + 1] > 130 && d[i + 2] > 70) n++;
    return n;
  }, shot);
}

test('city look: off on 低 and 中 (same materials, no more draw calls), on from 高, and off again when the level goes back down', async ({ page }) => {
  test.setTimeout(420_000);
  const errors = watchErrors(page);
  await quality(page, 'low');
  await newGame(page);
  await page.evaluate(() => { const g = window.__gc; g.player.pos.set(0, 0.25, 26); g.player.vel.set(0, 0, 0); g.setCam(0, 0.28); });
  expect(await page.evaluate(() => window.__gc.lookInfo())).toMatchObject({ on: false, meshes: 0 }); // nothing was even built
  expect(await patched(page)).toEqual([]);
  await simWait(page, 1.5); // the residents' models have arrived, the chunks near the camera are showing
  const low = await calls(page);

  await setQuality(page, '中');
  expect(await page.evaluate(() => window.__gc.lookInfo())).toMatchObject({ on: false, meshes: 0 });
  expect(await patched(page)).toEqual([]);

  await setQuality(page, '高');
  const info = await page.evaluate(() => window.__gc.lookInfo());
  expect(info.on).toBe(true); expect(info.lots).toBeGreaterThan(1000); expect(info.meshes).toBeGreaterThan(100);
  expect(info.shown).toBeGreaterThan(0); expect(info.shown).toBeLessThan(info.meshes / 4); // only the chunks near the camera
  expect(await patched(page)).toEqual(['gcRoad', 'gcWalk', 'gcWin']);
  expect(await calls(page)).toBeGreaterThan(low);

  await setQuality(page, '低');
  expect(await page.evaluate(() => window.__gc.lookInfo())).toMatchObject({ on: false, shown: 0 });
  expect(await patched(page)).toEqual([]);
  expect(await calls(page)).toBeLessThanOrEqual(low + 10); // what 低 drew before the look was ever switched on (a few calls come and go with what walks into view; the look's own would be 30 more)
  expect(errors).toEqual([]); // a shader that does not compile is reported on the console
});

test('city look on 高: a building that comes down takes its lit windows and its roof things with it', async ({ page }) => {
  test.setTimeout(420_000);
  const errors = watchErrors(page);
  await quality(page, 'high');
  await newGame(page);
  await page.evaluate(() => {
    const g = window.__gc; g.setTod(1, true); g.tod.t = 1e9; // night, and it stays night
    let r: { x0: number; x1: number; z1: number; h: number; tower?: boolean } | null = null;
    g.forRectsNear(-200, 120, (q: typeof r) => { if (!r && q && !q.tower && q.h > 25) r = q; });
    (window as unknown as { __r: unknown }).__r = r;
    g.player.pos.set((r!.x0 + r!.x1) / 2, 0.25, r!.z1 + 9); g.player.vel.set(0, 0, 0); g.setCam(0, 0.12); // in front of its south wall
  });
  await simWait(page, 1.5);
  expect(await page.evaluate(() => window.__gc.lookInfo())).toMatchObject({ on: true, hidden: 0 });
  expect(await page.evaluate(() => window.__gc.lookInfo().lit)).toBeGreaterThan(0.35); // at night two rooms in five the rooms have their light on
  const before = await litPixels(page);
  expect(before).toBeGreaterThan(2000);
  await page.evaluate(() => { window.__gc.damage((window as unknown as { __r: unknown }).__r, 1e9); });
  await simWait(page, 4);
  expect(await page.evaluate(() => window.__gc.lookInfo().hidden)).toBe(1); // parapet, air conditioners, pipe, fire escape: gone with it
  expect(await litPixels(page)).toBeLessThan(before / 20); // and the rubble has no lit rooms (the plain material smears them over it)
  expect(errors).toEqual([]);
});

test('residents: builds and clothes differ, some sit on benches and some stand talking, and they still get knocked over', async ({ page }) => {
  test.setTimeout(300_000);
  const errors = watchErrors(page);
  await quality(page, 'low'); // residents are the same on every level
  await newGame(page);
  await page.evaluate(() => { const g = window.__gc, [x, z] = g.snapToRoad(-100, 180); g.player.pos.set(x, 0.25, z); g.player.vel.set(0, 0, 0); }); // midtown: benches on the pavements
  await simWait(page, 1);
  for (let k = 0; k < 8 && !(await page.evaluate(() => window.__gc.lookInfo().sit)); k++) { // send the walkers round again until somebody has sat down
    await page.evaluate(() => { for (const n of window.__gc.npcs as { act: number; ty: number; x: number }[]) if (!n.act && !n.ty) n.x += 400; });
    await frames(page, 3);
  }
  await simWait(page, 1);
  const s = await page.evaluate(() => {
    const ns = window.__gc.npcs as { w: number; act: number; x: number; z: number; mate: { x: number; z: number } | null; bench: number[] | null }[];
    const sit = ns.filter((n) => n.act === 2), pairs = ns.filter((n) => n.act === 1 && n.mate);
    return { widths: new Set(ns.map((n) => n.w.toFixed(2))).size, sit: sit.length, onBench: sit.every((n) => !!n.bench && n.x === n.bench[0] && n.z === n.bench[1]), pairs: pairs.length, apart: pairs.map((n) => Math.hypot(n.x - n.mate!.x, n.z - n.mate!.z)) };
  });
  expect(s.widths).toBeGreaterThan(10);
  expect(s.sit).toBeGreaterThan(0); expect(s.onBench).toBe(true);
  for (const d of s.apart) expect(d).toBeLessThan(1.2);
  // somebody sitting is knocked off the bench like anybody else, and is back on their feet afterwards
  await page.evaluate(() => {
    const g = window.__gc, n = (g.npcs as { act: number; x: number; z: number }[]).find((q) => q.act === 2)!;
    (window as unknown as { __n: unknown }).__n = n; g.blast(n.x, 1, n.z, 4, 0, true);
  });
  await frames(page, 3);
  expect(await page.evaluate(() => (window as unknown as { __n: { st: number } }).__n.st)).toBe(1);
  await expect.poll(() => page.evaluate(() => { const n = (window as unknown as { __n: { st: number; act: number } }).__n; return n.st === 0 && n.act === 0; }), { timeout: 120_000 }).toBe(true);
  expect(errors).toEqual([]);
});
