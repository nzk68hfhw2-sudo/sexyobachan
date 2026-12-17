import { expect, test, type Page } from '@playwright/test';
import { newGame, watchErrors } from './helpers';

// The phone layout: the weapon button and its wheel, and nothing sitting on top of anything else at the three sizes
// the game is laid out for (two landscape phones and one portrait).
test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });

type Box = { id: string; x: number; y: number; w: number; h: number };
const boxes = (page: Page, sel: string): Promise<Box[]> => page.evaluate((s) => [...document.querySelectorAll<HTMLElement>(s)].filter((e) => e.getClientRects().length > 0).map((e) => { const r = e.getBoundingClientRect(); return { id: e.id || e.dataset.k || e.className, x: r.left, y: r.top, w: r.width, h: r.height }; }), sel);
const hit = (a: Box, b: Box): boolean => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
function noOverlap(list: Box[], what: string): void {
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) expect(hit(list[i], list[j]), `${what}: ${list[i].id} and ${list[j].id} overlap`).toBe(false);
}
const SIZES = [[844, 390], [667, 375], [390, 844]] as const;

test('phone: the weapon wheel opens from one button, and the controls keep clear of each other', async ({ page }) => {
  const errors = watchErrors(page);
  await newGame(page);
  await expect(page.locator('#wBtn')).toBeVisible();
  await expect(page.locator('#wBtn')).toContainText('ピストル');
  await expect(page.locator('#weapons')).toBeHidden(); // the row of weapon chips is for computers
  await expect(page.locator('#story')).toContainText('次の目標');

  for (const [w, h] of SIZES) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(300);
    const fixed = await boxes(page, '#wBtn, #joy, #tbtns button, #mini, #btnRow, #lcol .tl, #story');
    expect(fixed.map((b) => b.id)).toEqual(expect.arrayContaining(['wBtn', 'joy', 'tFire', 'tJump', 'tCar', 'tDash', 'mini', 'story']));
    noOverlap(fixed, `${w}x${h}`);
    for (const b of fixed) expect(b.x >= 0 && b.y >= 0 && b.x + b.w <= w + 0.5 && b.y + b.h <= h + 0.5, `${w}x${h}: ${b.id} is on screen`).toBe(true);
    const wb = fixed.find((b) => b.id === 'wBtn')!; expect(Math.min(wb.w, wb.h), 'the weapon button is big enough for a thumb').toBeGreaterThanOrEqual(44);

    // a tap opens the wheel: every weapon is on it, each a full-size target, none on top of another, all on screen
    await page.touchscreen.tap(wb.x + wb.w / 2, wb.y + wb.h / 2);
    await expect(page.locator('#wheel')).toBeVisible();
    const items = await boxes(page, '#wheel button');
    expect(items.length).toBe(await page.evaluate(() => window.__gc.GUNS.length));
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const p = items[i], q = items[j]; expect(Math.hypot(p.x + p.w / 2 - q.x - q.w / 2, p.y + p.h / 2 - q.y - q.h / 2), `${w}x${h}: wheel items ${p.id} and ${q.id} (round buttons) keep apart`).toBeGreaterThanOrEqual(p.w); }
    for (const b of items) { expect(Math.min(b.w, b.h)).toBeGreaterThanOrEqual(44); expect(b.x >= 0 && b.y >= 0 && b.x + b.w <= w && b.y + b.h <= h, `${w}x${h}: wheel item ${b.id} is on screen`).toBe(true); }
    // a new game owns the pistol and the gravity gun; the other ten are dimmed
    expect(await page.locator('#wheel button.locked').count()).toBe(10);
    // tapping a weapon takes it and closes the wheel
    const pick = w === 667 ? 0 : 10, it = items[pick];
    await page.touchscreen.tap(it.x + it.w / 2, it.y + it.h / 2);
    await expect(page.locator('#wheel')).toBeHidden();
    expect(await page.evaluate(() => window.__gc.weapon.i)).toBe(pick);
  }

  // hold the button and slide towards a weapon, let go: that weapon is in hand (the pistol is at the top of the ring: slide straight up)
  const wb = (await boxes(page, '#wBtn'))[0], a = -Math.PI / 2;
  const cdp = await page.context().newCDPSession(page), x0 = wb.x + wb.w / 2, y0 = wb.y + wb.h / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
  await expect(page.locator('#wheel')).toBeVisible();
  for (const k of [0.3, 0.6, 1]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + Math.cos(a) * 60 * k, y: y0 + Math.sin(a) * 60 * k }] });
  await expect(page.locator('#wheel button.hot')).toHaveAttribute('data-k', '0');
  await expect(page.locator('#wheel .mid')).toContainText('ピストル');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.locator('#wheel')).toBeHidden();
  expect(await page.evaluate(() => window.__gc.weapon.i)).toBe(0);
  await expect(page.locator('#wBtn')).toContainText('ピストル');
  // sliding onto a weapon that is not owned yet changes nothing
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + 60, y: y0 }] });
  await expect(page.locator('#wheel button.hot')).toHaveClass(/locked/);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect(await page.evaluate(() => window.__gc.weapon.i)).toBe(0);
  expect(errors).toEqual([]);
});

// Driving with the phone's stick: push it where you want to go and the car turns that way and drives; straight back reverses.
test('phone: the stick drives a car by direction — forward, a turn, and reverse', async ({ page, context }) => {
  test.setTimeout(6 * 60_000);
  const errors = watchErrors(page);
  await newGame(page);
  await page.evaluate(() => { const g = window.__gc; g.moveTo(40, 40); g.forceVehicle('car'); });
  const cdp = await context.newCDPSession(page);
  const c = await page.evaluate(() => { const q = document.getElementById('joy')!.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', dx = 0, dy = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: c.x + dx, y: c.y + dy, id: 1 }] });
  const car = () => page.evaluate(() => { const g = window.__gc, o = g.cars.find((q: { mode: number }) => q.mode === 1); return { x: o.x as number, z: o.z as number, yaw: o.yaw as number, cam: g.camYaw as number }; });
  const sim = (s: number) => page.evaluate(async (sec) => { const t0 = window.GC!.simSec; while (window.GC!.simSec < t0 + sec) await new Promise((r) => setTimeout(r, 100)); }, s);
  const turn = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

  // stick up: the car comes round to where the view points (yaw = view + half a turn) and goes
  const p0 = await car();
  await touch('touchStart'); await touch('touchMove', 0, -50); await sim(3);
  const p1 = await car();
  expect(Math.hypot(p1.x - p0.x, p1.z - p0.z), 'it drove off').toBeGreaterThan(10);
  expect(turn(p1.yaw, p1.cam + Math.PI), 'it points where the view points').toBeLessThan(0.5);
  // stick left: it turns
  await touch('touchMove', -50, 0); await sim(1.2);
  const p2 = await car();
  expect(turn(p2.yaw, p1.yaw), 'it turned').toBeGreaterThan(0.4);
  // let go, roll to a stop, then straight back: it backs up, still facing the same way
  await touch('touchEnd'); await sim(6);
  const p3 = await car();
  await touch('touchStart'); await touch('touchMove', 0, 50); await sim(3);
  const p4 = await car();
  await touch('touchEnd');
  const fx = Math.sin(p3.yaw), fz = Math.cos(p3.yaw);
  expect((p4.x - p3.x) * fx + (p4.z - p3.z) * fz, 'it went backwards').toBeLessThan(-3);
  expect(turn(p4.yaw, p3.yaw), 'reversing did not spin it round').toBeLessThan(0.6);
  expect(errors).toEqual([]);
});

// The photo mode (66_freedom.js) puts its own buttons on a clean screen: they keep clear of each other and of its help line,
// stay on screen and are big enough for a thumb, at the three sizes.
test('phone: the photo mode buttons keep clear of each other and stay on screen', async ({ page }) => {
  const errors = watchErrors(page);
  await newGame(page);
  await page.locator('#btnPause').tap();
  for (const id of ['pPhoto', 'pView']) await expect(page.locator(`#${id}`)).toBeVisible();
  await page.locator('#pPhoto').tap();
  await expect(page.locator('#phSave')).toBeVisible();
  for (const [w, h] of SIZES) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(300);
    const list = await boxes(page, '#phSave, #phExit, #phHelp');
    expect(list.map((b) => b.id).sort()).toEqual(['phExit', 'phHelp', 'phSave']);
    noOverlap(list, `${w}x${h}`);
    for (const b of list) expect(b.x >= 0 && b.y >= 0 && b.x + b.w <= w + 0.5 && b.y + b.h <= h + 0.5, `${w}x${h}: ${b.id} is on screen`).toBe(true);
    for (const b of list.filter((q) => q.id !== 'phHelp')) expect(Math.min(b.w, b.h), `${w}x${h}: ${b.id} is big enough for a thumb`).toBeGreaterThanOrEqual(44);
    for (const id of ['wBtn', 'joy', 'tbtns', 'mini', 'hud']) await expect(page.locator(`#${id}`), `${w}x${h}: the HUD is hidden (${id})`).toBeHidden();
  }
  await page.locator('#phExit').tap();
  await expect(page.locator('#wBtn')).toBeVisible();
  expect(errors).toEqual([]);
});
