import { expect, test, type Page } from '@playwright/test';
import { frames, newGame, simWait, watchErrors } from './helpers';

// The detailed car models (src/60_carmodels.js): near the camera a car is drawn as a real body with glass and four wheels,
// one instanced mesh per car type; far away, and everywhere on 低, it stays the box it always was. The car itself (where it is,
// its colour, whether it is a wreck) is still the one object in 11_cars.js, so paint, explosions and driving must carry over.
interface Near { i: number; ty: string; st: number; color: string; box: boolean }
interface Info { level: string; radius: number; types: Record<string, { count: number; tris: number; len: number; roof: number }>; wheels: number; wheelTris: number; inside: boolean; marks: number; smoke: boolean; clearcoat: boolean; near: Near[]; box: boolean | null }
const info = (page: Page, i?: number) => page.evaluate((k) => window.__gc.carModelsInfo(k) as Info, i);
const quality = (page: Page, q: string) => page.addInitScript((v) => { if (!localStorage.getItem('gc_settings')) localStorage.setItem('gc_settings', JSON.stringify({ quality: v })); }, q);
const TYPES = ['sedan', 'kei', 'suv', 'van', 'sports', 'truck', 'bus', 'taxi'];
/** an empty street: the traffic is sent away, one car of each type is parked in a row beside the player; returns their indices */
const lineUp = (page: Page) => page.evaluate((names) => {
  const g = window.__gc, [x, z] = g.snapToRoad(-380, 300), out: number[] = [];
  for (const c of g.cars) if (c.mode === 0) { c.mode = 3; c.timer = 1e9; c.x = c.z = 5000; }
  names.forEach((n, k) => { const c = g.cars.find((o: { ty: string; x: number }) => o.ty === n && o.x === 5000); c.x = x - 16 + k * 4.6; c.z = z; c.y = 0; c.yaw = 0; out.push(c.i); });
  g.setTod(3, true); g.moveTo(x, z + 7); g.setCam(0, 0.3);
  return out;
}, TYPES);

test('中: near cars are detailed models with wheels, one mesh per type; far cars stay boxes; paint and wrecks carry over', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  const errors = watchErrors(page);
  await quality(page, 'medium');
  await newGame(page);
  expect((await info(page)).level).toBe('medium');
  // every traffic car has a type, and the types are a real mix
  const mix = await page.evaluate(() => { const n: Record<string, number> = {}; for (const c of window.__gc.cars) n[c.ty] = (n[c.ty] || 0) + 1; return n; });
  for (const t of TYPES) expect(mix[t], `some ${t} in traffic`).toBeGreaterThan(3);
  expect(mix.my, 'exactly one car is the player\'s own').toBe(1);
  expect(mix.police, 'police cars are not part of the traffic (they come when you are wanted)').toBeUndefined();
  expect(mix.sedan, 'the plain saloon is the most common').toBeGreaterThan(mix.bus);

  const ids = await lineUp(page);
  await expect.poll(async () => (await info(page)).near.length, { timeout: 120_000 }).toBe(TYPES.length);
  const a = await info(page);
  expect(a.near.map((n) => n.ty).sort()).toEqual([...TYPES].sort());
  expect(a.near.every((n) => !n.box), 'the box of a detailed car is put away').toBe(true);
  expect(a.wheels, 'four wheels each').toBe(TYPES.length * 4);
  for (const t of TYPES) {
    expect(a.types[t].count, t).toBe(1);
    const tris = a.types[t].tris + 4 * a.wheelTris;
    expect(tris, `${t}: triangles of one car`).toBeGreaterThan(1500); expect(tris, `${t}: triangles of one car`).toBeLessThan(3000);
  }
  // different at a glance: lengths and roof heights are not the same car scaled
  expect(a.types.bus.len).toBeGreaterThan(a.types.sedan.len * 1.8); expect(a.types.kei.len).toBeLessThan(a.types.sedan.len * 0.8);
  expect(a.types.sports.roof).toBeLessThan(a.types.sedan.roof - 0.15); expect(a.types.suv.roof).toBeGreaterThan(a.types.sedan.roof + 0.2); expect(a.types.van.roof).toBeGreaterThan(a.types.suv.roof);
  // few draw calls: the frame draws at most one body and one glass per type, and one mesh of wheels
  const meshes = await page.evaluate(() => { let n = 0; window.__gc.scene.traverse((o: { isInstancedMesh?: boolean; visible: boolean; geometry: { attributes: Record<string, unknown> } }) => { if (o.isInstancedMesh && o.visible && o.geometry.attributes.st) n++; }); return n; });
  expect(meshes, 'one body mesh per type on screen').toBe(TYPES.length);

  // distance: a car taken out of range is a box again, and comes back
  const sedan = ids[0];
  await page.evaluate((i) => { window.__gc.cars[i].z += 90; }, sedan);
  await expect.poll(async () => (await info(page, sedan)).box).toBe(true);
  expect((await info(page)).near.some((n) => n.i === sedan)).toBe(false);
  await page.evaluate((i) => { window.__gc.cars[i].z -= 90; }, sedan);
  await expect.poll(async () => (await info(page)).near.some((n) => n.i === sedan)).toBe(true);
  expect((await info(page, sedan)).box).toBe(false);

  // paint (the garage, the car chase): the model takes the car's colour
  await page.evaluate((i) => { const g = window.__gc; g.paintCar(g.cars[i], 0x00ff00); }, sedan);
  await expect.poll(async () => (await info(page)).near.find((n) => n.i === sedan)!.color).toBe('00ff00');
  // an explosion: the car flies, and the model is the burnt wreck
  const boom0 = await page.evaluate(() => window.__gc.world.carBoom as number);
  await page.evaluate((i) => { const g = window.__gc; g.explodeCar(g.cars[i], 0, 0); }, ids[1]);
  await expect.poll(async () => (await info(page)).near.find((n) => n.i === ids[1])?.st).toBe(-1);
  expect(await page.evaluate((i) => { const c = window.__gc.cars[i]; return [c.mode >= 2, c.burnt]; }, ids[1])).toEqual([true, true]);
  expect(await page.evaluate(() => window.__gc.world.carBoom as number)).toBe(boom0 + 1);
  expect(errors).toEqual([]);
});

test('中: driving the player\'s own car — wheels, the view from inside (key), skid marks and smoke', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  const errors = watchErrors(page);
  await quality(page, 'medium');
  await newGame(page);
  await page.evaluate(() => {
    const g = window.__gc, [x, z] = g.snapToRoad(-380, 300), c = g.myCar;
    for (const o of g.cars) if (o.mode === 0) { o.mode = 3; o.timer = 1e9; o.x = o.z = 5000; }
    c.x = x; c.z = z; c.yaw = Math.PI / 2; g.tank.x = x + 300; g.moveTo(x, z + 2.6);
  });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect.poll(() => page.evaluate(() => window.__gc.drive.car === window.__gc.myCar)).toBe(true);
  await expect.poll(async () => (await info(page)).near.some((n) => n.ty === 'my'), { timeout: 60_000 }).toBe(true);
  const a = await info(page);
  expect(a.types.my.tris + 4 * a.wheelTris, 'the player\'s car may be finer, up to 6000 triangles').toBeLessThanOrEqual(6000);
  expect(a.types.my.tris).toBeGreaterThan(a.types.my.tris > 0 ? 1500 : 0);
  // it drives
  const x0 = await page.evaluate(() => window.__gc.myCar.x as number);
  await page.keyboard.down('KeyW'); await simWait(page, 2);
  expect(await page.evaluate(() => window.__gc.drive.v as number), 'W accelerates').toBeGreaterThan(8);
  expect(await page.evaluate(() => window.__gc.myCar.x as number), 'it moved along the road').toBeGreaterThan(x0 + 5);
  // handbrake turn at speed: marks on the road, smoke from the tyres
  await page.evaluate(() => { window.__gc.drive.v = 26; });
  await page.keyboard.down('KeyD'); await page.keyboard.down('KeyV');
  await expect.poll(async () => { const i = await info(page); return i.marks > 0 && i.smoke; }, { timeout: 60_000 }).toBe(true);
  await page.keyboard.up('KeyD'); await page.keyboard.up('KeyV'); await page.keyboard.up('KeyW');
  // the view from inside: Z in, Z out
  expect(a.inside).toBe(false);
  await page.keyboard.press('KeyP'); await frames(page, 3);
  const seat = await page.evaluate(() => { const g = window.__gc, c = g.myCar, p = g.camera.position; return { inside: g.carView.inside as boolean, d: Math.hypot(p.x - c.x, p.z - c.z), h: p.y - c.y, figure: g.player.group.visible as boolean }; });
  expect(seat.inside).toBe(true); expect(seat.d, 'the camera sits in the car').toBeLessThan(1.5); expect(seat.h).toBeGreaterThan(0.8); expect(seat.h).toBeLessThan(1.5);
  expect(seat.figure, 'the figure on the roof is put away').toBe(false);
  await page.keyboard.press('KeyP'); await frames(page, 3);
  expect(await page.evaluate(() => { const g = window.__gc, c = g.myCar, p = g.camera.position; return [g.carView.inside, g.player.group.visible, Math.hypot(p.x - c.x, p.z - c.z) > 3]; })).toEqual([false, true, true]);
  // getting out ends the inside view
  await page.keyboard.press('KeyP'); await frames(page, 2); await page.evaluate(() => { window.__gc.drive.v = 0; }); await page.keyboard.press('KeyE'); await frames(page, 3);
  expect(await page.evaluate(() => { const g = window.__gc; return [!!g.drive.car, g.carView.inside, g.player.group.visible]; })).toEqual([false, false, true]);
  expect(errors).toEqual([]);
});

test('低 on a phone: boxes only, as before — the view button and the gamepad button still work, and the controls screen lists the action', async ({ browser }) => {
  test.setTimeout(10 * 60_000);
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.addInitScript(() => {
    const pad = { id: 'Test pad (standard)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
    (window as unknown as { __pad: typeof pad }).__pad = pad; Object.defineProperty(navigator, 'getGamepads', { value: () => [pad, null, null, null] });
  });
  await quality(page, 'low');
  await newGame(page);
  const ids = await lineUp(page);
  await simWait(page, 2);
  const a = await info(page);
  expect(a.level).toBe('low'); expect(a.near).toEqual([]); expect(a.wheels).toBe(0);
  expect(Object.values(a.types).every((t) => t.count === 0), 'no detailed model is drawn on 低').toBe(true);
  for (const i of ids) expect((await info(page, i)).box, 'the car is its box').toBe(true);
  // the button appears in a car, and switches the view; on 低 the one car you sit in is then drawn properly
  await expect(page.locator('#tView')).toBeHidden();
  await page.evaluate((i) => { const g = window.__gc, c = g.cars[i]; g.tank.x = c.x + 300; g.moveTo(c.x + 2.4, c.z); }, ids[0]);
  await frames(page, 3);
  await page.locator('#tCar').tap();
  await expect.poll(() => page.evaluate(() => !!window.__gc.drive.car)).toBe(true);
  await expect(page.locator('#tView')).toBeVisible();
  await expect(page.locator('#tView')).toHaveText('視点');
  await page.locator('#tView').tap(); await frames(page, 3);
  const b = await info(page);
  expect(b.inside).toBe(true); expect(b.near.length).toBe(1); expect(b.wheels).toBe(4);
  await page.locator('#tView').tap(); await frames(page, 3);
  const c = await info(page);
  expect(c.inside).toBe(false); expect(c.near).toEqual([]); expect(c.wheels).toBe(0);
  // gamepad: X (button 2) is the same switch
  const press = async (): Promise<void> => { for (const d of [true, false]) { await page.evaluate((on) => { const p = (window as unknown as { __pad: { buttons: { pressed: boolean; value: number }[] } }).__pad.buttons[2]; p.pressed = on; p.value = on ? 1 : 0; }, d); await frames(page, 3); } };
  await press(); expect((await info(page)).inside, 'X goes inside').toBe(true);
  await press(); expect((await info(page)).inside, 'X comes back out').toBe(false);
  // the controls screen names it, with its key and its button
  await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' })));
  await page.locator('#pSettings').click(); await page.locator('#sControls').click();
  await expect(page.locator('#pause [data-action="view"] b')).toHaveText('視点切りかえ（主観視点）');
  await expect(page.locator('#pause [data-action="view"] span')).toContainText('P'); await expect(page.locator('#pause [data-action="view"] span')).toContainText('X');
  expect(errors).toEqual([]);
  await ctx.close();
});
