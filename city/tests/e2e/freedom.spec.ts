import { expect, test, type Page } from '@playwright/test';
import { frames, newGame, simWait, watchErrors } from './helpers';

// More ways to play (src/66_freedom.js), with real key presses, clicks, taps and gamepad buttons: the car dealer and the
// garage of several cars, the view from the eyes on foot and in a car, the photo mode, sitting on benches and chairs,
// the street stalls, the part-time jobs in shops and the errands residents ask for.

const story = (page: Page) => page.evaluate(() => window.GC!.story());
const places = (page: Page) => page.evaluate(() => window.GC!.places());
const prompt = (page: Page, text: string) => expect.poll(async () => (await story(page)).prompt ?? '', { message: `prompt "${text}"`, timeout: 60_000 }).toContain(text);
const money = (page: Page) => page.evaluate(() => window.__gc.game.prog.money as number);
const padInit = (page: Page) => page.addInitScript(() => {
  const pad = { id: 'Test pad (standard)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
  (window as unknown as { __pad: typeof pad }).__pad = pad; Object.defineProperty(navigator, 'getGamepads', { value: () => [pad, null, null, null] });
});
/** press and let go of gamepad button b */
const padPress = async (page: Page, b: number): Promise<void> => { for (const d of [true, false]) { await page.evaluate(([i, on]) => { const p = (window as unknown as { __pad: { buttons: { pressed: boolean; value: number }[] } }).__pad.buttons[i as number]; p.pressed = on as boolean; p.value = on ? 1 : 0; }, [b, d]); await frames(page, 3); } };
/** a stretch of street with no door, giver or seat near (those answer E before a resident does), with the traffic sent away */
const quietStreet = (page: Page) => page.evaluate(() => {
  const g = window.__gc;
  for (let k = 0; k < 400; k++) {
    const [x, z] = g.snapToRoad(((k * 137) % 1200) - 600, ((k * 211) % 1200) - 600);
    if (g.spots.some((s: { x: number; z: number; r: number; when?: () => boolean }) => Math.hypot(s.x - x, s.z - z) < s.r + 4 && (!s.when || s.when()))) continue;
    for (const c of g.cars) if (c.mode === 0 && Math.hypot(c.x - x, c.z - z) < 60) { c.mode = 3; c.timer = 1e9; c.x = c.z = 5000; }
    g.moveTo(x, z); return;
  }
  throw new Error('no quiet street');
});
/** a PNG's look: its size and how much its pixels differ (a blank picture has none) */
const picture = (page: Page, url: string) => page.evaluate(async (u) => {
  const img = new Image(); img.src = u; await img.decode();
  const c = document.createElement('canvas'); c.width = 64; c.height = 36; const g = c.getContext('2d')!; g.drawImage(img, 0, 0, 64, 36);
  const a = g.getImageData(0, 0, 64, 36).data; let s = 0, s2 = 0; const n = a.length / 4;
  for (let i = 0; i < a.length; i += 4) { const v = (a[i] + a[i + 1] + a[i + 2]) / 3; s += v; s2 += v * v; }
  return { w: img.naturalWidth, h: img.naturalHeight, mean: s / n, spread: Math.sqrt(s2 / n - (s / n) ** 2) };
}, url);

test('car dealer: buy cars, switch the one in use, each keeps its own paint; the choice is saved', async ({ page }) => {
  test.setTimeout(12 * 60_000);
  const errors = watchErrors(page);
  await newGame(page);
  const d = await page.evaluate(() => window.__gc.freedom.dealers.map((q: { at: { x: number; z: number }; park: { x: number; z: number } }) => ({ at: q.at, park: q.park })));
  expect(d.length, 'two showrooms').toBe(2);
  // the custom car is the one in use; give it a red coat first
  await page.evaluate(() => { const g = window.__gc, p = g.game.prog; p.money = 30_000; p.paints = [0, 1]; p.tune.paint = 1; g.paintCar(g.myCar, 0xd0342c); });
  expect(await places(page)).toMatchObject({ car: 'my', cars: ['my'] });
  await page.evaluate((at) => { window.__gc.moveTo(at.x, at.z); }, d[0].at);
  await prompt(page, 'カーディーラー');
  await page.keyboard.press('KeyE');
  await expect(page.locator('#placeUI')).toBeVisible();
  await expect(page.locator('#placeUI [data-id=use_my]')).toContainText('使用中');
  await expect(page.locator('#placeUI [data-id=buy_sports]')).toContainText('¥45,000');
  await page.locator('#placeUI [data-id=buy_sports]').click(); // not enough money: nothing changes
  expect(await money(page)).toBe(30_000);
  await page.locator('#placeUI [data-id=buy_kei]').click();
  expect(await money(page)).toBe(27_000);
  await expect(page.locator('#placeUI [data-id=use_kei]')).toContainText('使用中');
  let s = await page.evaluate(() => { const g = window.__gc; return { ty: g.myCar.ty, x: g.myCar.x, z: g.myCar.z, color: g.myCar.color.getHex(), e: g.myCar.e }; });
  expect(s.ty).toBe('my_kei'); expect(s.color, 'the new car has its own (white) paint').toBe(0xf2f2f2);
  expect(Math.hypot(s.x - d[0].park.x, s.z - d[0].park.z), 'parked at the kerb of the showroom').toBeLessThan(0.1);
  // back to the custom car: its red coat comes back with it
  await page.locator('#placeUI [data-id=use_my]').click();
  s = await page.evaluate(() => { const g = window.__gc; return { ty: g.myCar.ty, x: g.myCar.x, z: g.myCar.z, color: g.myCar.color.getHex(), e: g.myCar.e }; });
  expect(s).toMatchObject({ ty: 'my', color: 0xd0342c });
  await page.locator('#placeUI [data-id=use_kei]').click();
  await page.keyboard.press('Escape'); await expect(page.locator('#placeUI')).toHaveCount(0);
  expect(await places(page)).toMatchObject({ car: 'kei', cars: ['my', 'kei'], tune: { paint: 0 } });
  // it drives, and is drawn as itself
  await page.evaluate((p) => { // (traffic passing close by is sent away, so E finds this car)
    const g = window.__gc; for (const c of g.cars) if (c.mode === 0 && Math.hypot(c.x - p.x, c.z - p.z) < 40) { c.mode = 3; c.timer = 1e9; c.x = c.z = 5000; }
    g.moveTo(p.x, p.z + 2.6);
  }, d[0].park); await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect.poll(() => page.evaluate(() => window.__gc.drive.car === window.__gc.myCar)).toBe(true);
  // (the tests run at the low quality, where only the view from inside draws a car model: that one is its own type)
  await page.keyboard.press('KeyP');
  await expect.poll(() => page.evaluate(() => window.__gc.carModelsInfo().types.my_kei?.count ?? 0)).toBe(1);
  await page.keyboard.press('KeyP');
  // the dealer will not switch the car you are sitting in
  await page.evaluate(() => { window.__gc.freedom.useCar('my', { x: 0, z: 0 }); });
  expect(await page.evaluate(() => window.__gc.myCar.ty)).toBe('my_kei');
  await page.evaluate(() => { window.__gc.drive.v = 0; }); await page.keyboard.press('KeyE');
  await expect.poll(() => page.evaluate(() => !!window.__gc.drive.car)).toBe(false);
  // saved and loaded: the car in use and the cars owned come back
  await page.evaluate(() => { (window as unknown as { __app: { session: { save(s: string): boolean } } }).__app.session.save('1'); });
  await page.evaluate(() => { const g = window.__gc; g.freedom.useCar('my', { x: 0, z: 0 }); });
  expect(await page.evaluate(() => window.__gc.myCar.ty)).toBe('my');
  await page.evaluate(() => { (window as unknown as { __app: { session: { load(s: string): boolean } } }).__app.session.load('1'); });
  await frames(page, 3);
  expect(await places(page)).toMatchObject({ car: 'kei', cars: ['my', 'kei'] });
  expect(await page.evaluate(() => window.__gc.myCar.ty)).toBe('my_kei');
  // the safehouse lists the cars too: switch there, and the car waits outside its door
  const home = await page.evaluate(() => { const s = window.__gc.spots.find((q: { label(): string }) => q.label().includes('隠れ家（ダウンタウン）')); return { x: s.x as number, z: s.z as number }; });
  await page.evaluate((h) => { const g = window.__gc; g.moveTo(h.x, h.z); g.tank.x = h.x + 80; }, home);
  await prompt(page, '入る'); await page.keyboard.press('KeyE');
  await expect.poll(async () => (await places(page)).indoor, { timeout: 30_000 }).toBe('safe');
  await page.evaluate(() => { const g = window.__gc, s = g.spots.find((q: { label(): string; when?: () => boolean }) => (!q.when || q.when()) && q.label().includes('ベッド')); g.moveTo(s.x, s.z); });
  await prompt(page, 'ベッド'); await page.keyboard.press('KeyE');
  await page.locator('#placeUI [data-id=cars]').click();
  await expect(page.locator('#placeUI [data-id=use_kei]')).toContainText('使用中');
  await expect(page.locator('#placeUI [data-id=buy_sports]'), 'no showroom here: nothing for sale').toHaveCount(0);
  await page.locator('#placeUI [data-id=use_my]').click();
  expect(await page.evaluate(() => window.__gc.myCar.ty)).toBe('my');
  await page.keyboard.press('Escape');
  expect(errors).toEqual([]);
});

test('the view from the eyes: on foot and in a car, by key and gamepad; the shot goes where the crosshair is', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  const errors = watchErrors(page);
  await padInit(page);
  await newGame(page);
  await page.evaluate(() => { const g = window.__gc, [x, z] = g.snapToRoad(60, 60); g.moveTo(x, z - 3); g.setCam(0, 0.28); });
  await frames(page, 3);
  await page.keyboard.press('KeyP'); await simWait(page, 0.3);
  const fp = await page.evaluate(() => { const g = window.__gc, c = g.camera.position, p = g.player.pos, r = document.getElementById('cross')!.getBoundingClientRect(); return { on: g.carView.foot, d: Math.hypot(c.x - p.x, c.z - p.z), h: c.y - p.y, figure: g.player.group.visible, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; });
  expect(fp.on).toBe(true); expect(fp.d, 'the camera is at the head').toBeLessThan(0.05); expect(fp.h).toBeGreaterThan(1.4); expect(fp.h).toBeLessThan(1.8);
  expect(fp.figure, 'the figure is put away').toBe(false);
  expect(Math.abs(fp.cx - 640) + Math.abs(fp.cy - 360), 'the crosshair is the middle of the screen').toBeLessThan(2);
  // aiming: the target is on the camera's own ray
  const ray = await page.evaluate(() => { const g = window.__gc, c = g.camera.position.clone(), t = g.aimTarget(new g.V3()), d = new g.V3(0, 0, -1).applyQuaternion(g.camera.quaternion); const v = t.clone().sub(c); return v.normalize().dot(d); });
  expect(ray, 'aim follows the camera').toBeGreaterThan(0.999);
  // moving and turning still work in this view
  const x0 = await page.evaluate(() => window.__gc.player.pos.z);
  await page.keyboard.down('KeyW'); await simWait(page, 0.6); await page.keyboard.up('KeyW');
  expect(Math.abs((await page.evaluate(() => window.__gc.player.pos.z)) - x0)).toBeGreaterThan(1);
  // the gamepad's view button (X) switches it back, and on again
  await padPress(page, 2);
  expect(await page.evaluate(() => [window.__gc.carView.foot, window.__gc.player.group.visible])).toEqual([false, true]);
  await padPress(page, 2);
  expect(await page.evaluate(() => window.__gc.carView.foot)).toBe(true);
  // getting into a car ends the view on foot; the car has its own (and the crosshair is again its middle)
  await page.evaluate(() => { window.__gc.forceVehicle('car'); }); await frames(page, 3);
  expect(await page.evaluate(() => [window.__gc.carView.foot, window.__gc.player.group.visible])).toEqual([false, true]);
  await page.keyboard.press('KeyP'); await frames(page, 4);
  const car = await page.evaluate(() => { const g = window.__gc, r = document.getElementById('cross')!.getBoundingClientRect(), c = g.camera.position.clone(), t = g.aimTarget(new g.V3()), d = new g.V3(0, 0, -1).applyQuaternion(g.camera.quaternion); return { inside: g.carView.inside, dot: t.clone().sub(c).normalize().dot(d), cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; });
  expect(car.inside).toBe(true); expect(car.dot).toBeGreaterThan(0.999); expect(Math.abs(car.cx - 640) + Math.abs(car.cy - 360)).toBeLessThan(2);
  // the menu has the switch as well, with its state
  await page.keyboard.press('KeyP'); await frames(page, 2);
  await page.evaluate(() => { window.__gc.drive.v = 0; }); await page.keyboard.press('KeyE'); await frames(page, 3);
  await page.keyboard.press('Escape');
  await expect(page.locator('#pView')).toHaveText('主観視点：OFF');
  await page.locator('#pView').click();
  await expect(page.locator('#pView')).toHaveText('主観視点：ON');
  await page.locator('#pResume').click(); await frames(page, 3);
  expect(await page.evaluate(() => window.__gc.carView.foot)).toBe(true);
  // the controls screen lists the photo key
  await page.keyboard.press('Escape'); await page.locator('#pSettings').click(); await page.locator('#sControls').click();
  await expect(page.locator('#pause [data-action="photo"] b')).toHaveText('フォトモード');
  await expect(page.locator('#pause [data-action="photo"] span')).toContainText('O');
  expect(errors).toEqual([]);
});

test('photo mode: the city stops, the HUD goes, the camera flies, the picture is saved as a PNG — keyboard, menu and gamepad', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  const errors = watchErrors(page);
  await padInit(page);
  await newGame(page);
  await page.evaluate(() => { const g = window.__gc, [x, z] = g.snapToRoad(0, 60); g.moveTo(x, z); g.setCam(0.6, 0.3); });
  await simWait(page, 0.3);
  await page.keyboard.press('KeyO'); await frames(page, 3);
  expect(await page.evaluate(() => [window.__gc.freedom.photo.on, window.GC!.paused])).toEqual([true, true]);
  await expect(page.locator('#hud')).toBeHidden(); await expect(page.locator('#phSave')).toBeVisible(); await expect(page.locator('#phExit')).toBeVisible();
  const sim0 = await page.evaluate(() => window.GC!.simSec), cam0 = await page.evaluate(() => window.__gc.camera.position.clone());
  await page.keyboard.down('KeyW'); await page.waitForTimeout(800); await page.keyboard.up('KeyW');
  await page.keyboard.down('Space'); await page.waitForTimeout(500); await page.keyboard.up('Space');
  await page.mouse.move(700, 300); await page.mouse.down(); await page.mouse.move(600, 330, { steps: 4 }); await page.mouse.up();
  await frames(page, 3);
  const cam1 = await page.evaluate(() => window.__gc.camera.position.clone());
  expect(Math.hypot(cam1.x - cam0.x, cam1.z - cam0.z), 'the camera flew').toBeGreaterThan(0.5); expect(cam1.y).toBeGreaterThan(cam0.y);
  expect(await page.evaluate(() => window.GC!.simSec), 'time stands still').toBe(sim0);
  expect(await page.evaluate(() => window.__gc.weapon.firing), 'the click did not fire').toBe(false);
  // save: a real PNG of the whole canvas, with a picture in it
  const dl = page.waitForEvent('download');
  await page.keyboard.press('KeyF');
  const file = await dl;
  expect(file.suggestedFilename()).toMatch(/^GRANDCITY_\d{8}_\d{6}\.png$/);
  const last = await page.evaluate(() => window.__gc.freedom.photo.last as { url: string; size: number; w: number; h: number });
  expect(last.size).toBeGreaterThan(20_000);
  const pic = await picture(page, last.url);
  expect([pic.w, pic.h]).toEqual([last.w, last.h]); expect(pic.spread, 'not a blank picture').toBeGreaterThan(12);
  // Esc goes back; the game runs again and the HUD is back
  await page.keyboard.press('Escape'); await frames(page, 3);
  expect(await page.evaluate(() => [window.__gc.freedom.photo.on, window.GC!.paused, document.body.classList.contains('photo')])).toEqual([false, false, false]);
  await expect(page.locator('#hud')).toBeVisible(); await expect(page.locator('#pause')).toBeHidden();
  // from the menu
  await page.keyboard.press('Escape'); await page.locator('#pPhoto').click(); await frames(page, 2);
  expect(await page.evaluate(() => window.__gc.freedom.photo.on)).toBe(true);
  await expect(page.locator('#pause')).toBeHidden();
  // the gamepad: the right stick turns, the left stick moves, RT saves, B goes back
  const q0 = await page.evaluate(() => window.__gc.camera.quaternion.clone());
  await page.evaluate(() => { const p = (window as unknown as { __pad: { axes: number[] } }).__pad; p.axes[2] = 0.9; p.axes[1] = -0.9; });
  await page.waitForTimeout(600);
  await page.evaluate(() => { const p = (window as unknown as { __pad: { axes: number[] } }).__pad; p.axes[2] = 0; p.axes[1] = 0; });
  await frames(page, 2);
  expect(await page.evaluate((q) => Math.abs(window.__gc.camera.quaternion.dot(q)), q0), 'the stick turned the camera').toBeLessThan(0.999);
  const n0 = await page.evaluate(() => window.__gc.freedom.photo.saved);
  const dl2 = page.waitForEvent('download'); await padPress(page, 7); await dl2;
  expect(await page.evaluate(() => window.__gc.freedom.photo.saved)).toBe(n0 + 1);
  await padPress(page, 1);
  expect(await page.evaluate(() => [window.__gc.freedom.photo.on, window.GC!.paused])).toEqual([false, false]);
  expect(await page.evaluate(() => window.__gc.weapon.firing), 'RT in the photo mode did not fire the gun').toBe(false);
  expect(errors).toEqual([]);
});

test('sit on a bench and on a cafe chair; a stall sells food; a part-time job pays; a resident asks for an errand', async ({ page }) => {
  test.setTimeout(15 * 60_000);
  const errors = watchErrors(page);
  await newGame(page);
  // ---- a bench in the street
  const b = await page.evaluate(() => { const g = window.__gc, p = g.player.pos; let best: number[] | null = null, bd = 1e9; for (const s of g.freedom.benchList() as (number[] & { o?: unknown })[]) { const d = Math.hypot(s[0] - p.x, s[1] - p.z); if (d < bd && !s.o) { bd = d; best = s; } } return [...best!.slice(0, 3)]; });
  await page.evaluate((q) => { const g = window.__gc; g.hp.v = 50; g.moveTo(q[0] - Math.sin(q[2]) * 0.9, q[1] - Math.cos(q[2]) * 0.9); }, b);
  await prompt(page, 'すわる');
  await page.keyboard.press('KeyE'); await frames(page, 3);
  const seat = await page.evaluate(() => { const g = window.__gc, s = g.freedom.sit.on; return s && { x: s.x, z: s.z, bench: !!s.b, gy: g.player.group.position.y, py: g.player.pos.y }; });
  expect(seat).not.toBeNull(); expect(seat!.bench).toBe(true); expect(seat!.gy, 'the figure sits lower').toBeLessThan(seat!.py);
  expect(Math.hypot(seat!.x - b[0], seat!.z - b[1])).toBeLessThan(0.2);
  await simWait(page, 2);
  expect(await page.evaluate(() => window.__gc.hp.v), 'resting heals').toBeGreaterThan(53);
  expect(await page.evaluate(() => window.__gc.npcs.some((n) => n.bench && (n.bench as number[])[0] === window.__gc.freedom.sit.on.x)), 'nobody else sits there').toBe(false);
  await prompt(page, '立ち上がる');
  await page.keyboard.down('KeyW'); await frames(page, 4); await page.keyboard.up('KeyW');
  expect(await page.evaluate(() => window.__gc.freedom.sit.on), 'a push on the stick gets up').toBeNull();
  // ---- a stall
  const st = await page.evaluate(() => { const g = window.__gc, p = g.player.pos; let best = g.freedom.stalls[0], bd = 1e9; for (const s of g.freedom.stalls) { const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < bd) { bd = d; best = s; } } return { x: best.x, z: best.z, fx: best.fx, fz: best.fz, k: best.k }; });
  expect(await page.evaluate(() => window.__gc.freedom.stalls.length)).toBeGreaterThan(10);
  await page.evaluate((s) => { const g = window.__gc; g.game.prog.money = 5000; g.hp.v = 30; g.moveTo(s.fx, s.fz); }, st);
  await prompt(page, '屋台');
  await page.keyboard.press('KeyE'); await expect(page.locator('#placeUI')).toBeVisible();
  const price = await page.evaluate(() => Number((document.querySelector('#placeUI [data-id=eat0] span:last-child')!.textContent || '').replace(/[^0-9]/g, '')));
  await page.locator('#placeUI [data-id=eat0]').click(); await expect(page.locator('#placeUI')).toHaveCount(0);
  expect(await money(page)).toBe(5000 - price); expect(await page.evaluate(() => window.__gc.hp.v)).toBeGreaterThan(40);
  // the cart is solid
  await page.evaluate((s) => { window.__gc.moveTo(s.x, s.z); }, st); await frames(page, 3);
  expect(await page.evaluate((s) => Math.hypot(window.__gc.player.pos.x - s.x, window.__gc.player.pos.z - s.z), st)).toBeGreaterThan(0.9);
  // ---- a cafe: a chair to sit on, and a part-time job at the counter
  const door = await page.evaluate(() => { const d = window.__gc.shops.doors.find((q: { kind: string }) => q.kind === 'cafe'); return { x: d.x as number, z: d.z as number }; });
  await page.evaluate((d) => { const g = window.__gc; g.moveTo(d.x, d.z); g.tank.x = d.x + 80; }, door);
  await prompt(page, '入る'); await page.keyboard.press('KeyE');
  await expect.poll(async () => (await places(page)).indoor, { timeout: 30_000 }).toBe('cafe');
  const chairs = await page.evaluate(() => window.__gc.freedom.seats().length as number);
  expect(chairs, 'the cafe has free chairs').toBeGreaterThan(0);
  await page.evaluate(() => { const g = window.__gc, [x, z] = g.freedom.seats()[0]; g.moveTo(x, z + 0.9); });
  await prompt(page, 'すわる'); await page.keyboard.press('KeyE'); await frames(page, 3);
  expect(await page.evaluate(() => !!window.__gc.freedom.sit.on && !window.__gc.freedom.sit.on.b)).toBe(true);
  await page.keyboard.press('KeyE'); await frames(page, 2);
  expect(await page.evaluate(() => window.__gc.freedom.sit.on)).toBeNull();
  await page.evaluate(() => { const g = window.__gc, s = g.spots.find((q: { label(): string; when?: () => boolean }) => (!q.when || q.when()) && q.label().includes('店員')); g.moveTo(s.x, s.z); });
  await prompt(page, '店員'); await page.keyboard.press('KeyE');
  await expect(page.locator('#placeUI [data-id=job]')).toBeVisible();
  const m0 = await money(page);
  await page.locator('#placeUI [data-id=job]').click();
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('#placeUI h2')).toContainText(`${i + 1} / 5`);
    const want = await page.evaluate(() => window.__gc.freedom.job.on.want as number);
    await page.locator(`#placeUI [data-id=ans${i === 2 ? (want + 1) % 4 : want}]`).click(); // one wrong answer
  }
  await expect(page.locator('#placeUI')).toHaveCount(0);
  expect(await money(page), '4 of 5 right: 4 × 150').toBe(m0 + 600);
  expect(await page.evaluate(() => window.__gc.freedom.job.last)).toEqual({ ok: 4, pay: 600 });
  await page.keyboard.press('KeyE');
  await expect(page.locator('#placeUI [data-id=job]')).toBeDisabled(); // a rest before the next shift
  await page.keyboard.press('Escape');
  await page.evaluate(() => window.__gc.goOut()); await frames(page, 3);
  // ---- a resident: talk, take the errand (a parcel to a shop), deliver it
  await quietStreet(page); await frames(page, 3);
  await page.evaluate(() => { const g = window.__gc, p = g.player.pos, n = g.npcs.find((q) => q.ty === 0 && q.st === 0)!; n.x = p.x + 1.2; n.z = p.z; n.y = p.y; n.fear = 0; n.act = 1; n.at = 30; n.ax = n.x; n.az = n.z; });
  await prompt(page, '話しかける');
  await page.evaluate(() => { const r = Math.random; (window as unknown as { __r: () => number }).__r = r; Math.random = () => 0.1; });
  await page.keyboard.press('KeyE');
  await page.evaluate(() => { Math.random = (window as unknown as { __r: () => number }).__r; });
  await expect(page.locator('#placeUI')).toBeVisible();
  await expect(page.locator('#placeUI .sub')).toContainText('届けて');
  await page.locator('#placeUI [data-id=yes]').click();
  const e = await page.evaluate(() => { const o = window.__gc.freedom.errand.on; return { pay: o.pay as number, x: o.steps[0].x as number, z: o.steps[0].z as number }; });
  expect(e.pay).toBeGreaterThan(300);
  await expect(page.locator('#hudErrand')).toContainText('おつかい');
  const m1 = await money(page);
  await page.evaluate((s) => { window.__gc.moveTo(s.x, s.z); }, e);
  await prompt(page, '荷物をわたす'); await page.keyboard.press('KeyE'); await frames(page, 3);
  expect(await money(page)).toBe(m1 + e.pay);
  expect(await page.evaluate(() => [window.__gc.freedom.errand.on, window.__gc.freedom.errand.done])).toEqual([null, 1]);
  // the lost keys: they lie on open ground; back with them, E gives them back even with the one who asked standing right there
  const k = await page.evaluate(() => {
    const g = window.__gc, f = g.freedom, p = g.player.pos, n = g.npcs.find((q) => q.ty === 0 && q.st === 0)!;
    n.x = p.x + 0.8; n.z = p.z; n.y = p.y; n.fear = 0; n.act = 1; n.at = 1e4; n.ax = n.x; n.az = n.z;
    const r = Math.random; Math.random = () => 0.4; const e = f.makeErrand(n); Math.random = r; f.startErrand(e);
    return e.steps.map((s: { x: number; z: number }) => ({ x: s.x, z: s.z }));
  });
  expect(k.length).toBe(2);
  await page.evaluate((s) => { window.__gc.moveTo(s.x, s.z); }, k[0]); await frames(page, 3);
  expect(await page.evaluate((s) => Math.hypot(window.__gc.player.pos.x - s.x, window.__gc.player.pos.z - s.z), k[0]), 'nothing solid where the keys lie').toBeLessThan(0.5);
  await prompt(page, 'かぎをひろう'); await page.keyboard.press('KeyE');
  await page.evaluate((s) => { window.__gc.moveTo(s.x - 0.3, s.z); }, k[1]);
  await prompt(page, 'かぎをわたす'); await page.keyboard.press('KeyE'); await frames(page, 3);
  expect(await page.evaluate(() => [window.__gc.freedom.errand.on, window.__gc.freedom.errand.done])).toEqual([null, 2]);
  expect(errors).toEqual([]);
});

test('phone: the menu opens the photo mode and the view from the eyes; the photo mode is driven by touch', async ({ browser }) => {
  test.setTimeout(10 * 60_000);
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(), errors = watchErrors(page);
  await newGame(page);
  await page.evaluate(() => { const g = window.__gc, [x, z] = g.snapToRoad(0, 60); g.moveTo(x, z); g.setCam(0.6, 0.3); });
  await frames(page, 3);
  await page.locator('#btnPause').tap(); await page.locator('#pView').tap();
  await expect(page.locator('#pView')).toHaveText('主観視点：ON');
  await page.locator('#pResume').tap(); await frames(page, 3);
  expect(await page.evaluate(() => [window.__gc.carView.foot, window.__gc.player.group.visible])).toEqual([true, false]);
  await page.locator('#btnPause').tap(); await page.locator('#pView').tap(); await page.locator('#pPhoto').tap(); await frames(page, 3);
  expect(await page.evaluate(() => [window.__gc.carView.foot, window.__gc.freedom.photo.on])).toEqual([false, true]);
  const cdp = await ctx.newCDPSession(page), q0 = await page.evaluate(() => window.__gc.camera.quaternion.clone()), p0 = await page.evaluate(() => window.__gc.camera.position.clone());
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 420, y: 160 }] });
  for (let k = 1; k <= 5; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 420 - k * 20, y: 160 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await frames(page, 2);
  expect(await page.evaluate((q) => Math.abs(window.__gc.camera.quaternion.dot(q)), q0), 'a drag turns').toBeLessThan(0.999);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 380, y: 160, id: 1 }, { x: 460, y: 160, id: 2 }] });
  for (let k = 1; k <= 5; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 380 - k * 20, y: 160, id: 1 }, { x: 460 + k * 20, y: 160, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await frames(page, 2);
  expect(await page.evaluate((p) => window.__gc.camera.position.distanceTo(p), p0), 'a pinch moves').toBeGreaterThan(1);
  const dl = page.waitForEvent('download'); await page.locator('#phSave').tap(); await dl;
  expect(await page.evaluate(() => window.__gc.freedom.photo.saved)).toBe(1);
  await page.locator('#phExit').tap(); await frames(page, 2);
  expect(await page.evaluate(() => [window.__gc.freedom.photo.on, window.GC!.paused])).toEqual([false, false]);
  await expect(page.locator('#tbtns')).toBeVisible();
  // talking to a resident with the use button
  await quietStreet(page); await frames(page, 3);
  await page.evaluate(() => { const g = window.__gc, p = g.player.pos, n = g.npcs.find((q) => q.ty === 0 && q.st === 0)!; n.x = p.x + 1.2; n.z = p.z; n.y = p.y; n.fear = 0; n.act = 1; n.at = 30; n.ax = n.x; n.az = n.z; });
  await prompt(page, '話しかける');
  await page.locator('#tCar').tap();
  await expect(page.locator('#placeUI')).toBeVisible();
  await page.locator('#placeUI [data-id=bye]').tap();
  await expect(page.locator('#placeUI')).toHaveCount(0);
  expect(errors).toEqual([]);
  await ctx.close();
});

test('phone held upright: the tap on the use button opens the menu, and the same tap chooses nothing in it', async ({ browser }) => {
  test.setTimeout(8 * 60_000);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(), errors = watchErrors(page);
  await newGame(page);
  const d = await page.evaluate(() => window.__gc.freedom.dealers[0].at as { x: number; z: number });
  await page.evaluate((at) => { const g = window.__gc; g.game.prog.money = 100_000; g.moveTo(at.x, at.z); }, d);
  await prompt(page, 'カーディーラー');
  // the menu's buttons lie under the use button on this screen
  await page.locator('#tCar').tap(); await frames(page, 3);
  await expect(page.locator('#placeUI')).toBeVisible();
  expect(await money(page), 'nothing bought by the opening tap').toBe(100_000);
  expect(await places(page)).toMatchObject({ car: 'my', cars: ['my'] });
  // a tap of its own does choose
  await page.locator('#placeUI [data-id=buy_kei]').tap();
  expect(await money(page)).toBe(97_000);
  await page.locator('#placeUI [data-id=close]').tap();
  await expect(page.locator('#placeUI')).toHaveCount(0);
  expect(errors).toEqual([]);
  await ctx.close();
});
