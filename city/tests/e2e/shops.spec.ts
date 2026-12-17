import { expect, test, type Page } from '@playwright/test';
import { frames, newGame, watchErrors } from './helpers';

// The shops you can walk into (src/62_interiors.js), with real key presses and clicks: the doors in the street, the room
// behind each (made on the way in, thrown away on the way out, the same every time for the same building), what the
// staff sell, and the rules: not while chased, not into a ruin, not during a mission; a save indoors keeps the door.

const story = (page: Page) => page.evaluate(() => window.GC!.story());
const places = (page: Page) => page.evaluate(() => window.GC!.places());
const room = (page: Page) => page.evaluate(() => window.__gc.shops.room as { kind: string; seed: number; sig: number; tris: number; w: number; d: number } | null);
const mem = (page: Page) => page.evaluate(() => { const m = window.__gc.renderer.info.memory; return { geometries: m.geometries as number, textures: m.textures as number }; });
const prompt = (page: Page, text: string) => expect.poll(async () => (await story(page)).prompt ?? '', { message: `prompt "${text}"`, timeout: 60_000 }).toContain(text);
/** stand on the "press E" spot whose label contains this text */
const toSpot = (page: Page, text: string) => page.evaluate((t) => { const g = window.__gc, s = g.spots.find((q: { label(): string; when?: () => boolean }) => (!q.when || q.when()) && q.label().includes(t)); if (!s) throw new Error(`no spot: ${t}`); g.moveTo(s.x, s.z); }, text);
/** where the n-th door of a kind is (the doors are the same in every game) */
const door = (page: Page, kind: string, nth = 0) => page.evaluate(([k, n]) => { const d = window.__gc.shops.doors.filter((q: { kind: string }) => q.kind === k)[n as number]; return { x: d.x as number, z: d.z as number }; }, [kind, nth] as const);
/** walk up to a door and go in with the use key */
async function enter(page: Page, kind: string, nth = 0): Promise<{ x: number; z: number }> {
  const d = await door(page, kind, nth);
  await page.evaluate(({ x, z }) => { const g = window.__gc; g.moveTo(x, z); g.tank.x = x + 80; g.tank.z = z; }, d); // (the tank parks near the player: keep it out of reach of the use key)
  await prompt(page, '入る');
  await page.keyboard.press('KeyE');
  await expect.poll(async () => (await places(page)).indoor, { timeout: 30_000 }).toBe(kind);
  return d;
}
const leave = async (page: Page) => { await page.evaluate(() => window.__gc.goOut()); await frames(page, 3); };
/** talk to the person behind the counter: the menu opens */
async function counter(page: Page, text = '店員'): Promise<void> {
  await toSpot(page, text); await prompt(page, text);
  await page.keyboard.press('KeyE');
  await expect(page.locator('#placeUI')).toBeVisible();
}
const closeMenu = async (page: Page) => { await page.keyboard.press('Escape'); await expect(page.locator('#placeUI')).toHaveCount(0); };

test('doors in the street; each room is its own, the same again, and gone when you leave; meals, items, hotel, bank, arcade', async ({ page }) => {
  test.setTimeout(20 * 60_000);
  const errors = watchErrors(page);
  await newGame(page);
  await page.evaluate(() => { window.__gc.game.prog.money = 50_000; });
  const kinds = await page.evaluate(() => { const c: Record<string, number> = {}; for (const d of window.__gc.shops.doors) c[d.kind] = (c[d.kind] || 0) + 1; return c; });
  for (const k of ['cafe', 'ramen', 'izakaya', 'konbini', 'pharmacy', 'book', 'arcade', 'karaoke', 'cinema', 'bath', 'bank', 'hotel', 'lobby']) expect(kinds[k], `${k} shops in the city`).toBeGreaterThan(5);
  expect(kinds).toMatchObject({ hosp: 1, police: 1, home: 3, cloth: 2 }); expect(kinds.station).toBeGreaterThan(3);

  // --- a cafe: the room is made on the way in
  const d0 = await door(page, 'cafe');
  await page.evaluate(({ x, z }) => { window.__gc.moveTo(x, z); }, d0);
  await prompt(page, '入る'); await frames(page, 4);
  const before = await mem(page); // (standing at the door: the doors of the street are drawn already)
  const d1 = await enter(page, 'cafe');
  await frames(page, 4);
  const cafe = (await room(page))!;
  expect(cafe.kind).toBe('cafe'); expect(cafe.tris).toBeGreaterThan(1500); expect(cafe.w).toBeGreaterThanOrEqual(9); expect(cafe.d).toBeGreaterThanOrEqual(8);
  const inside = await mem(page);
  expect(inside.geometries).toBeGreaterThan(before.geometries); expect(inside.textures).toBeGreaterThan(before.textures);
  expect(await page.evaluate(() => window.__gc.player.pos.x), 'the room is far outside the city').toBeGreaterThan(2000);
  // a meal: health up, money down, and a little speed for a while
  await page.evaluate(() => { window.__gc.hp.v = 40; });
  await counter(page);
  expect(await page.evaluate(() => window.GC!.paused), 'the city waits while a menu is open').toBe(true);
  await page.locator('#placeUI [data-id=food1]').click(); // the cake set: 700, health +45
  const hpNow = await page.evaluate(() => window.__gc.hp.v as number);
  expect(hpNow).toBeGreaterThanOrEqual(85); expect(hpNow, '(a little health comes back by itself)').toBeLessThan(90);
  expect((await story(page)).money).toBe(50_000 - 700);
  expect(await page.evaluate(() => window.__gc.shops.fx.k), 'the cake set makes you faster for a while').toBe(1);
  await expect(page.locator('#placeUI .sub'), 'the heading shows the money that is left').toContainText('49,300');
  await closeMenu(page);
  await expect(page.locator('#hudFx')).toContainText('スピードアップ');
  // a save made indoors remembers the door, not the room
  const cap = await page.evaluate(() => window.GC!.capture().player);
  expect(Math.hypot(cap.x - d1.x, cap.z - d1.z)).toBeLessThan(0.5);
  // out by the door: back in front of it, and the room is gone from memory
  await toSpot(page, '外に出る'); await prompt(page, '外に出る');
  await page.keyboard.press('KeyE');
  await expect.poll(async () => (await places(page)).indoor, { timeout: 30_000 }).toBeNull();
  const out = await page.evaluate(() => ({ x: window.__gc.player.pos.x, z: window.__gc.player.pos.z }));
  expect(Math.hypot(out.x - d1.x, out.z - d1.z), 'back in front of the door').toBeLessThan(3);
  expect(await room(page)).toBeNull();
  await frames(page, 4);
  const made = await page.evaluate(() => ({ made: window.__gc.shops.made as number, freed: window.__gc.shops.freed as number }));
  expect(made.made, 'geometries, materials and textures were made for the room').toBeGreaterThan(8); expect(made.freed, 'and every one of them was disposed').toBe(made.made);
  const after = await mem(page);
  expect(after.textures, 'no texture of the room is left on the graphics card').toBe(before.textures);
  // the same cafe again: the same room, and a second visit leaves nothing behind either
  await enter(page, 'cafe');
  expect(await room(page), 'the same building is the same inside every time').toEqual(cafe);
  await leave(page); await frames(page, 4);
  expect(await mem(page), 'a second visit adds no geometry and no texture').toEqual(after);

  // --- a ramen shop is another room; another cafe is not the first cafe
  await enter(page, 'ramen');
  const ramen = (await room(page))!;
  expect(ramen.kind).toBe('ramen'); expect(ramen.sig).not.toBe(cafe.sig);
  expect(await page.evaluate(() => window.__gc.shops.room.spots.map((s: { label: string }) => s.label).join('|'))).toContain('ラーメン');
  await leave(page);
  await enter(page, 'cafe', 1);
  expect((await room(page))!.sig, 'another cafe is laid out by its own building').not.toBe(cafe.sig);
  await leave(page);

  // --- a convenience store: something to carry, used later with the item key
  await enter(page, 'konbini');
  await counter(page);
  const m0 = (await story(page)).money;
  await page.locator('#placeUI [data-id=snack]').click();
  expect(await page.evaluate(() => window.__gc.game.prog.items)).toEqual({ snack: 1, kit: 0 });
  expect((await story(page)).money).toBe(m0 - 300);
  await closeMenu(page); await leave(page);
  await expect(page.locator('#btnItem')).toBeVisible(); await expect(page.locator('#btnItem')).toContainText('×1');
  await page.evaluate(() => { window.__gc.hp.v = 50; });
  await page.keyboard.press('KeyZ');
  expect(await page.evaluate(() => window.__gc.hp.v)).toBeGreaterThanOrEqual(90);
  expect(await page.evaluate(() => window.__gc.game.prog.items.snack)).toBe(0);
  await expect(page.locator('#btnItem')).toBeHidden();

  // --- a hotel: a night's stay saves the game (no safehouse needed), heals, and the clock moves on
  const dh = await enter(page, 'hotel');
  await page.evaluate(() => { window.__gc.hp.v = 30; localStorage.removeItem('gc_save_auto'); });
  const tod0 = await page.evaluate(() => window.__gc.tod.cur), m1 = (await story(page)).money;
  await counter(page, '受付に');
  await page.locator('#placeUI [data-id=rest]').click();
  await expect(page.locator('#placeUI')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('gc_save_auto') !== null), { timeout: 30_000 }).toBe(true);
  const auto = await page.evaluate(() => JSON.parse(localStorage.getItem('gc_save_auto') || 'null'));
  expect(auto).toMatchObject({ v: 3, prog: { money: m1 - 1500, bank: 0 } });
  expect(Math.hypot(auto.player.x - dh.x, auto.player.z - dh.z), 'the save remembers the door, not the room').toBeLessThan(0.5);
  expect(await page.evaluate(() => window.__gc.hp.v)).toBe(await page.evaluate(() => window.__gc.hp.max));
  expect(await page.evaluate(() => window.__gc.tod.cur)).not.toBe(tod0);
  await leave(page);

  // --- a bank: what is in the account is safe when you are knocked out
  await enter(page, 'bank');
  await page.evaluate(() => { window.__gc.game.prog.money = 15_000; });
  await counter(page, 'ATM');
  await page.locator('#placeUI [data-id=in10]').click();
  expect(await page.evaluate(() => ({ money: window.__gc.game.prog.money, bank: window.__gc.game.prog.bank }))).toEqual({ money: 5000, bank: 10_000 });
  await page.locator('#placeUI [data-id=out1]').click();
  expect(await page.evaluate(() => ({ money: window.__gc.game.prog.money, bank: window.__gc.game.prog.bank }))).toEqual({ money: 6000, bank: 9000 });
  await closeMenu(page); await leave(page);
  const downs = await page.evaluate(() => { const g = window.__gc; g.hp.inv = 0; const n = g.world.downs || 0; g.hurtPlayer(1e6); return n; });
  await expect.poll(() => page.evaluate(() => window.__gc.world.downs)).toBe(downs + 1);
  expect(await page.evaluate(() => ({ money: window.__gc.game.prog.money, bank: window.__gc.game.prog.bank })), 'the hospital fee came out of the pocket; the account is untouched').toEqual({ money: 5800, bank: 9000 });

  // --- the arcade's game: five stops with the use key, then the prize for the hits
  await enter(page, 'arcade');
  await counter(page, 'ゲームで遊ぶ');
  const m2 = (await story(page)).money;
  await page.locator('#placeUI [data-id=play]').click();
  await expect(page.locator('#placeUI canvas')).toBeVisible();
  for (let k = 1; k <= 5; k++) { await page.waitForTimeout(520); await page.keyboard.press(k % 2 ? 'KeyE' : 'Enter'); await expect(page.locator('#placeUI')).toHaveAttribute('data-round', String(k)); }
  const hits = Number(await page.locator('#placeUI').getAttribute('data-hits'));
  const prize = await page.evaluate((h) => window.__gc.shops.PRIZE[h] as number, hits);
  expect((await story(page)).money).toBe(m2 - 200 + prize);
  await expect(page.locator('#placeUI [data-id=stop]')).toBeDisabled();
  await closeMenu(page);
  expect(await page.evaluate(() => window.GC!.paused)).toBe(false);
  await leave(page);
  expect(await page.evaluate(() => window.__gc.shops.made - window.__gc.shops.freed), 'every room made in this test was thrown away').toBe(0);
  expect(errors).toEqual([]);
});

test('no way in while chased, into a ruin or during a mission; the fine at the police station; the lift to the roof', async ({ page }) => {
  test.setTimeout(20 * 60_000);
  const errors = watchErrors(page);
  await newGame(page);
  await page.evaluate(() => { window.__gc.game.prog.money = 20_000; });

  // --- chased by the police: the door stays shut
  const dc = await door(page, 'cafe');
  await page.evaluate(({ x, z }) => { const g = window.__gc; g.moveTo(x, z); g.tank.x = x + 80; g.tank.z = z; }, dc);
  await prompt(page, '入る'); // (at the door first, wanted second: an officer who reaches the player makes an arrest, and that is another test)
  await page.evaluate(() => { window.__gc.world.heat = 2.3; });
  await expect.poll(() => page.evaluate(() => window.GC!.wanted().phase)).toBe('chase');
  await page.keyboard.press('KeyE');
  await expect(page.locator('#toast')).toContainText('警察に追われている間は入れません');
  expect(await page.evaluate(() => window.GC!.wanted().busts), 'still at large').toBe(0);

  // --- they have lost you and are searching: the police station takes the fine and it is over
  await page.evaluate(() => { const g = window.__gc, w = g.wanted; g.world.hidden = true; w.phase = 'search'; w.searchLeft = 900; }); // (hidden: the officers running up do not see the player again)
  await page.waitForTimeout(600); await frames(page, 3);
  expect((await places(page)).indoor, 'the refused door did not open after all').toBeNull();
  await enter(page, 'police');
  expect(await page.evaluate(() => window.GC!.wanted()), 'a shop is not a hiding place').toMatchObject({ level: 2, phase: 'search' });
  await counter(page, '受付に');
  await expect(page.locator('#placeUI [data-id=fine]')).toContainText('1,400');
  await page.locator('#placeUI [data-id=fine]').click();
  await expect(page.locator('#placeUI')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.GC!.wanted())).toMatchObject({ level: 0, phase: 'none' });
  expect((await story(page)).money).toBe(20_000 - 1400);
  await counter(page, '受付に');
  await expect(page.locator('#placeUI [data-id=fine]'), 'nothing to pay when you are not wanted').toBeDisabled();
  await closeMenu(page); await leave(page);
  await page.evaluate(() => { window.__gc.world.hidden = false; });

  // --- the hospital: paid treatment
  await enter(page, 'hosp');
  await page.evaluate(() => { window.__gc.hp.v = 20; });
  await counter(page, '受付に');
  await page.locator('#placeUI [data-id=heal]').click();
  expect(await page.evaluate(() => window.__gc.hp.v >= window.__gc.hp.max)).toBe(true);
  expect((await story(page)).money).toBe(20_000 - 1400 - 600);
  await leave(page);

  // --- during a mission the shops are shut to you
  const id = await page.evaluate(() => window.__gc.MISSIONS[0].id as string);
  await page.evaluate((m) => { window.__gc.startMission(m); }, id);
  await page.evaluate(({ x, z }) => { window.__gc.moveTo(x, z); }, dc);
  await page.waitForTimeout(1500); await frames(page, 4);
  expect((await story(page)).prompt ?? '').not.toContain('入る');
  await page.evaluate(() => { window.__gc.abortMission(); });
  await prompt(page, '入る');

  // --- a tall building's lobby: the lift goes to the roof
  await enter(page, 'lobby');
  await toSpot(page, 'エレベーター'); await prompt(page, 'エレベーター');
  await page.keyboard.press('KeyE');
  await expect.poll(async () => (await places(page)).indoor, { timeout: 30_000 }).toBeNull();
  expect(await page.evaluate(() => window.__gc.player.pos.y), 'on the roof').toBeGreaterThan(40);

  // --- a building that has been destroyed has no door
  const d2 = await door(page, 'cafe', 2);
  await page.evaluate(({ x, z }) => { const g = window.__gc, d = g.shops.doors.find((q: { x: number; z: number }) => q.x === x && q.z === z); g.damage(d.r, 1e9); }, d2);
  await expect.poll(() => page.evaluate(({ x, z }) => { const d = window.__gc.shops.doors.find((q: { x: number; z: number }) => q.x === x && q.z === z); return !!d.r.dead; }, d2), { timeout: 120_000 }).toBe(true);
  await page.evaluate(({ x, z }) => { const g = window.__gc; g.moveTo(x, z); g.tank.x = x + 80; g.tank.z = z; }, d2);
  await page.waitForTimeout(1500); await frames(page, 4);
  expect((await story(page)).prompt ?? '').not.toContain('入る');
  expect(errors).toEqual([]);
});
