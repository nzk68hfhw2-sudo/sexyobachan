import { expect, test, type Page } from '@playwright/test';
import { frames, newGame, simWait, watchErrors } from './helpers';

// The game played with a controller only. There is no hardware here, so the browser's gamepad list is replaced by a
// stand-in the test drives (standard layout: axes 0/1 left stick, 2/3 right stick; buttons as in src/input/bindings.ts).
// Everything after that list is the game's real code: polling, dead zone, bindings, menu navigation.
// A real controller in a real hand is still unverified (HUMAN_TODO.md).

declare global { interface Window { __pad: { axes: number[]; buttons: { pressed: boolean; value: number }[] } } }
const install = (page: Page) => page.addInitScript(() => {
  const pad = { id: 'Test pad (standard)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
  window.__pad = pad;
  Object.defineProperty(navigator, 'getGamepads', { value: () => [pad, null, null, null] });
});
const axes = (page: Page, a: number[]) => page.evaluate((v) => { window.__pad.axes = v; }, a);
const hold = (page: Page, i: number, on: boolean) => page.evaluate(([k, d]) => { const b = window.__pad.buttons[k as number]; b.pressed = d as boolean; b.value = d ? 1 : 0; }, [i, on] as const);
async function tap(page: Page, i: number): Promise<void> { await hold(page, i, true); await frames(page, 3); await hold(page, i, false); await frames(page, 3); }

test('controller only: move, look, jump, get into a car, open the map and the phone, work the menus', async ({ page }) => {
  test.setTimeout(15 * 60_000);
  const errors = watchErrors(page);
  await install(page);
  await newGame(page);
  const P = () => page.evaluate(() => { const g = window.__gc, p = g.player.pos; return { x: p.x, y: p.y, z: p.z, yaw: g.camYaw as number, onGround: g.player.onGround as boolean }; });

  // left stick: walk. A small tilt inside the dead zone does nothing.
  await page.evaluate(() => { const g = window.__gc; g.moveTo(-44, 200); g.setCam(0, 0.3); for (const c of g.cars) if (c.mode === 0) { c.mode = 3; c.timer = 1e9; c.x = c.z = 5000; } });
  await frames(page, 3);
  const a = await P();
  await axes(page, [0.08, -0.08, 0, 0]); await simWait(page, 0.5);
  const still = await P();
  expect(Math.hypot(still.x - a.x, still.z - a.z), 'inside the dead zone').toBeLessThan(0.3);
  await axes(page, [0, -1, 0, 0]); await simWait(page, 1.5);
  const b = await P();
  expect(Math.hypot(b.x - a.x, b.z - a.z), 'stick forward walks').toBeGreaterThan(4);
  expect(b.z, 'forward is away from the camera (it looks north)').toBeLessThan(a.z - 3);
  // right stick: the camera turns
  await axes(page, [0, 0, 1, 0]); await simWait(page, 0.6); await axes(page, [0, 0, 0, 0]);
  expect(Math.abs((await P()).yaw - b.yaw), 'right stick turns the view').toBeGreaterThan(0.5);
  // A: jump
  await simWait(page, 0.3);
  await hold(page, 0, true);
  await expect.poll(async () => (await P()).onGround, { timeout: 60_000 }).toBe(false);
  await hold(page, 0, false);
  await expect.poll(async () => (await P()).onGround, { timeout: 120_000 }).toBe(true);

  // Y: get into the nearest car; left stick drives it; Y again gets out
  await page.evaluate(() => { const g = window.__gc; g.moveTo(g.myCar.x, g.myCar.z + 2.6); });
  await frames(page, 3);
  await tap(page, 3);
  await expect.poll(() => page.evaluate(() => window.GC!.vehicle())).toBe('car');
  const c0 = await page.evaluate(() => ({ x: window.__gc.myCar.x, z: window.__gc.myCar.z }));
  await axes(page, [0, -1, 0, 0]); await simWait(page, 1.5); await axes(page, [0, 0, 0, 0]);
  const c1 = await page.evaluate(() => ({ x: window.__gc.myCar.x, z: window.__gc.myCar.z }));
  expect(Math.hypot(c1.x - c0.x, c1.z - c0.z), 'the car drove').toBeGreaterThan(3);
  await tap(page, 3);
  await expect.poll(() => page.evaluate(() => window.GC!.vehicle())).toBeNull();

  // Back (8): the map, and again to close it. D-pad up (12): the phone; B closes it.
  await tap(page, 8); await expect(page.locator('#bigmap')).toBeVisible();
  await tap(page, 8); await expect(page.locator('#bigmap')).toBeHidden();
  await tap(page, 12); await expect(page.locator('#phone')).toBeVisible();
  await tap(page, 13); await tap(page, 13); // D-pad down moves the highlight
  expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.closest('#phone') !== null && document.activeElement?.tagName), 'a button of the phone has the focus').toBe('BUTTON');
  await tap(page, 1); await expect(page.locator('#phone')).toHaveCount(0);

  // Start (9): pause. D-pad and A work the menu; Start again resumes.
  await tap(page, 9); await expect(page.locator('#pause')).toBeVisible();
  expect(await page.evaluate(() => window.GC!.paused)).toBe(true);
  await tap(page, 13);
  expect(await page.evaluate(() => document.activeElement?.closest('#pause') !== null && document.activeElement?.tagName)).toBe('BUTTON');
  await tap(page, 9); await expect(page.locator('#pause')).toBeHidden();
  expect(await page.evaluate(() => window.GC!.paused)).toBe(false);
  expect(errors).toEqual([]);
});
