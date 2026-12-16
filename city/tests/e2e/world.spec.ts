import { expect, test, type Page } from '@playwright/test';
import { frames, newGame, simWait, toSelectScreen, watchErrors } from './helpers';

// Phase 3, with real key presses and clicks: vehicles (bike, boat) and swimming, the wanted level from
// violation to "cleared" and to "busted", and the places money is spent — safehouse, clothes shop, garage — plus
// the map (destination, fast travel), the phone, and a save that keeps all of it.

const story = (page: Page) => page.evaluate(() => window.GC!.story());
const places = (page: Page) => page.evaluate(() => window.GC!.places());
const wanted = (page: Page) => page.evaluate(() => window.GC!.wanted());
const vehicle = (page: Page) => page.evaluate(() => window.GC!.vehicle());
/** stand on the "press E" spot whose label contains this text */
const toSpot = (page: Page, text: string, dx = 0, dz = 0) => page.evaluate(([t, ax, az]) => { const g = window.__gc, s = g.spots.find((q: { label(): string; when?: () => boolean }) => (!q.when || q.when()) && q.label().includes(t)); if (!s) throw new Error(`no spot: ${t}`); g.moveTo(s.x + (ax as number), s.z + (az as number)); }, [text, dx, dz] as const);
const prompt = (page: Page, text: string) => expect.poll(async () => (await story(page)).prompt ?? '', { message: `prompt "${text}"`, timeout: 60_000 }).toContain(text);

test('bike, boat and swimming; wanted: chase → lost → search → cleared; and busted', async ({ page }) => {
  test.setTimeout(20 * 60_000);
  const errors = watchErrors(page);
  await newGame(page);

  // --- a motorbike: walk up, E, ride, E
  await page.evaluate(() => { const g = window.__gc, v = g.bikes[0]; g.moveTo(v.x + 1.3, v.z); });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect.poll(() => vehicle(page)).toBe('bike');
  const b0 = await page.evaluate(() => { const v = window.__gc.bikes[0]; return { x: v.x, z: v.z }; });
  await page.keyboard.down('KeyW'); await simWait(page, 1); await page.keyboard.up('KeyW');
  const b1 = await page.evaluate(() => { const v = window.__gc.bikes[0], p = window.__gc.player.pos; return { x: v.x, z: v.z, d: Math.hypot(p.x - v.x, p.z - v.z), speed: window.GC!.rides().speed }; });
  expect(Math.hypot(b1.x - b0.x, b1.z - b0.z), 'the bike moved').toBeGreaterThan(3);
  expect(b1.d, 'the rider is on it').toBeLessThan(0.5); expect(b1.speed).toBeGreaterThan(3);
  await page.keyboard.press('KeyE');
  await expect.poll(() => vehicle(page)).toBeNull();

  // --- a boat, from the pier; leaving it far from land means swimming; a boat can be boarded from the water
  await page.evaluate(() => { const g = window.__gc, v = g.boats[0]; g.moveTo(v.home.x + 5.2, v.home.z); g.player.pos.y = 0.5; });
  await frames(page, 4);
  const pier = await page.evaluate(() => ({ y: window.__gc.player.pos.y, swim: window.GC!.rides().swim }));
  expect(pier.swim).toBe(false); expect(pier.y, 'standing on the deck of the pier').toBeGreaterThan(0.2);
  await page.keyboard.press('KeyE');
  await expect.poll(() => vehicle(page)).toBe('boat');
  const s0 = await page.evaluate(() => { const v = window.__gc.boats[0]; return { x: v.x, z: v.z }; });
  await page.keyboard.down('KeyW'); await simWait(page, 2.5); await page.keyboard.up('KeyW');
  const s1 = await page.evaluate(() => { const v = window.__gc.boats[0]; return { x: v.x, z: v.z, land: Math.abs(v.x) <= 933 && Math.abs(v.z) <= 933 }; });
  expect(Math.hypot(s1.x - s0.x, s1.z - s0.z), 'the boat moved').toBeGreaterThan(15); expect(s1.land, 'and stayed on the water').toBe(false);
  await page.keyboard.press('KeyE');
  await expect.poll(() => vehicle(page)).toBeNull();
  await expect.poll(() => page.evaluate(() => window.GC!.rides().swim), { timeout: 120_000 }).toBe(true);
  expect(await page.evaluate(() => window.__gc.animInfo().state)).toBe('swim');
  expect(await page.evaluate(() => window.__gc.player.pos.y), 'head above water, body below').toBeLessThan(-2);
  await page.keyboard.press('KeyE'); // the boat is right there
  await expect.poll(() => vehicle(page)).toBe('boat');
  await page.evaluate(() => window.__gc.forceVehicle(null));

  // --- wanted: a violation in front of an officer starts a chase
  await page.evaluate(() => { const g = window.__gc; g.moveTo(-44, 300); g.player.pos.y = 0.3; });
  await frames(page, 3);
  await page.evaluate(() => { const g = window.__gc; g.world.heat = 2.3; const n = g.npcs[0]; n.ty = 12; n.st = 0; n.x = -44; n.z = 318; n.y = 0; n.sp = 0; }); // an officer 18 m down the same street, standing still
  await expect.poll(() => wanted(page)).toMatchObject({ level: 2, phase: 'chase' });
  await expect.poll(async () => (await wanted(page)).seen, { timeout: 60_000 }).toBe(true);
  await expect(page.locator('#wanted')).toContainText('★★☆☆☆');
  // out of every officer's sight (far out at sea): they lose the player, search, and give up
  await page.evaluate(() => { const g = window.__gc; g.moveTo(0, 933 + 300); });
  await expect.poll(async () => (await wanted(page)).phase, { timeout: 280_000, intervals: [500] }).toBe('search');
  expect((await wanted(page)).level, 'still wanted while they search').toBe(2);
  await expect(page.locator('#wanted')).toContainText('捜索中');
  await expect.poll(async () => (await wanted(page)).phase, { timeout: 280_000, intervals: [500] }).toBe('none');
  expect(await wanted(page)).toMatchObject({ level: 0, escapes: 1, busts: 0 });
  await expect(page.locator('#wanted')).toHaveText('');

  // --- busted: an officer reaches the player → fine, the station, no longer wanted
  await page.evaluate(() => { const g = window.__gc; g.moveTo(-44, 300); g.player.pos.y = 0.3; g.game.prog.money = 5000; });
  await frames(page, 3);
  await page.evaluate(() => { const g = window.__gc; g.world.heat = 1.4; for (const n of g.npcs) if (n.ty === 12) n.ty = 0; const n = g.npcs[1]; n.ty = 12; n.st = 0; n.x = -44; n.z = 303; n.y = 0; n.sp = 8; });
  await expect.poll(async () => (await wanted(page)).busts, { timeout: 120_000 }).toBe(1);
  const after = await page.evaluate(() => ({ w: window.GC!.wanted(), money: window.GC!.story().money, p: { x: window.__gc.player.pos.x, z: window.__gc.player.pos.z } }));
  expect(after.w).toMatchObject({ level: 0, phase: 'none' });
  expect(after.money, 'fine for one star: 1,000').toBe(4000);
  expect(Math.hypot(after.p.x - (-44), after.p.z - 300), 'taken to the station').toBeGreaterThan(50);
  expect(errors).toEqual([]);
});

test('safehouse, clothes, garage, map and phone — and a save keeps them', async ({ page }) => {
  test.setTimeout(20 * 60_000);
  const errors = watchErrors(page);
  await newGame(page);
  await page.evaluate(() => { window.__gc.game.prog.money = 100_000; });

  // --- the safehouse: in by the door, sleep in the bed (time passes, the game is saved), out again
  await toSpot(page, '隠れ家（ダウンタウン）'); await prompt(page, '入る');
  const door = await page.evaluate(() => ({ x: window.__gc.player.pos.x, z: window.__gc.player.pos.z }));
  await page.keyboard.press('KeyE');
  await expect.poll(async () => (await places(page)).indoor).toBe('safe');
  await toSpot(page, 'ベッド', 0.5); await prompt(page, 'ベッド');
  const tod0 = await page.evaluate(() => window.__gc.tod.cur);
  await page.keyboard.press('KeyE');
  await expect(page.locator('#placeUI')).toBeVisible();
  expect(await page.evaluate(() => window.GC!.paused), 'the city waits while a menu is open').toBe(true);
  await page.locator('#placeUI [data-id=sleep]').click();
  await expect(page.locator('#placeUI')).toHaveCount(0);
  expect(await page.evaluate(() => window.__gc.tod.cur)).not.toBe(tod0);
  const auto = await page.evaluate(() => JSON.parse(localStorage.getItem('gc_save_auto') || 'null'));
  expect(auto, 'sleeping saves').toMatchObject({ v: 3, prog: { money: 100_000 } });
  expect(Math.hypot(auto.player.x - door.x, auto.player.z - door.z), 'the save remembers the door, not the room').toBeLessThan(3);
  await toSpot(page, '外に出る'); await prompt(page, '外に出る');
  await page.keyboard.press('KeyE');
  await expect.poll(async () => (await places(page)).indoor).toBeNull();
  const out = await page.evaluate(() => ({ x: window.__gc.player.pos.x, z: window.__gc.player.pos.z }));
  expect(Math.hypot(out.x - door.x, out.z - door.z)).toBeLessThan(3);

  // --- the clothes shop: buy an outfit, it is worn at once and paid for once
  await toSpot(page, 'ブティック ダウンタウン店'); await prompt(page, '入る');
  await page.keyboard.press('KeyE');
  await expect.poll(async () => (await places(page)).indoor).toBe('shop');
  await toSpot(page, '店員', 0, 0.5); await prompt(page, '店員');
  await page.keyboard.press('KeyE');
  await page.locator('#placeUI [data-id=aloha]').click();
  await expect.poll(async () => (await places(page)).outfit).toBe('aloha');
  expect((await places(page)).hat).toBe('cap'); expect((await story(page)).money).toBe(100_000 - 1500);
  await page.locator('#placeUI [data-id=default]').click(); await page.locator('#placeUI [data-id=aloha]').click();
  expect((await story(page)).money, 'changing back into it is free').toBe(100_000 - 1500);
  await page.keyboard.press('Escape');
  await expect(page.locator('#placeUI')).toHaveCount(0);
  expect(await page.evaluate(() => window.GC!.paused), 'Esc closed the shop menu, not opened the pause menu').toBe(false);
  await page.evaluate(() => window.__gc.goOut());

  // --- the garage: only the player's own car; tuning and paint cost money and stick
  // the tank parks itself somewhere near the player, and E boards it when it is within reach: keep it out of reach of the car
  await page.evaluate(() => { const g = window.__gc; g.moveTo(g.myCar.x, g.myCar.z + 2.6); g.tank.x = g.myCar.x + 60; g.tank.z = g.myCar.z; });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect.poll(async () => (await places(page)).myCar.driving).toBe(true);
  await toSpot(page, 'カスタムガレージ ミッドタウン店', -3); await prompt(page, 'カスタムガレージ');
  await page.keyboard.press('KeyE');
  await page.locator('#placeUI [data-id=engine]').click();
  await page.locator('#placeUI [data-id=paint5]').click();
  expect((await places(page)).tune).toMatchObject({ engine: 1, paint: 5 });
  expect((await story(page)).money).toBe(100_000 - 1500 - 1500 - 1200);
  await page.keyboard.press('Escape');
  await page.keyboard.press('KeyE'); // out of the car
  await expect.poll(() => vehicle(page)).toBeNull();

  // --- the map: a click sets the destination and a route; a click on a visited station is fast travel
  await page.evaluate(() => window.__gc.moveTo(0, 44));
  await page.keyboard.press('KeyM');
  await expect(page.locator('#bigmap')).toBeVisible();
  // (the map opens zoomed in on the player: three presses of − show the whole city, which is what the positions below assume)
  const wholeCity = async () => { for (let i = 0; i < 3; i++) await page.locator('#mapZoomOut').click(); expect(await page.evaluate(() => window.__gc.mapView.k)).toBe(1); };
  expect(await page.evaluate(() => window.__gc.mapView.k), 'opens zoomed in').toBeGreaterThan(2);
  await wholeCity();
  const box = (await page.locator('#bigCanvas').boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.75, box.y + box.height * 0.3);
  const d = await places(page);
  expect(d.dest, 'a destination').not.toBeNull(); expect(d.dest!.x).toBeGreaterThan(300); expect(d.dest!.z).toBeLessThan(-200);
  expect(d.path, 'and a route to it along the streets').toBeGreaterThanOrEqual(3);
  expect((await wanted(page)).phase, 'buying things and earning achievements does not make you wanted').toBe('none');
  // Warp: straight to the destination, onto the nearest street; the map closes and the destination is used up
  await page.locator('#mapWarp').click();
  await expect(page.locator('#bigmap')).toBeHidden();
  const w = await page.evaluate(() => ({ x: window.__gc.player.pos.x, z: window.__gc.player.pos.z }));
  expect(Math.hypot(w.x - d.dest!.x, w.z - d.dest!.z), 'warped next to the destination').toBeLessThan(60);
  expect((await places(page)).dest, 'the destination is cleared').toBeNull();
  await page.keyboard.press('KeyM'); await expect(page.locator('#bigmap')).toBeVisible(); await wholeCity();
  await page.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.7); // a destination again, somewhere else (the player now stands on the first one): the save at the end must keep one
  expect((await places(page)).dest, 'a destination again').not.toBeNull();
  // the people of the story have faces (pictures in assets/); a line nobody in the cast says has none
  const faces = await page.evaluate(() => { const f = window.__gc.speakerOf; return [f('コトハ：やあ'), f('Chief Taki: Hello'), f('だれか：やあ')] as { name: string; face: string; text: string }[]; });
  expect(faces[0].face).toBe('assets/face-kotoha.webp'); expect(faces[0].text).toBe('やあ'); expect(faces[1].name).toBe('Chief Taki'); expect(faces[2].face).toBe(''); expect(faces[2].text).toBe('だれか：やあ');
  const st = await page.evaluate(() => { const g = window.__gc; g.game.prog.travel.push('st_port'); return { x: -933 + 9 + 3 * 88, z: -933 + 9 + 18 * 88 }; }); // the harbor station, as if visited before
  const u = (v: number) => (40 + ((v + 933) / 1866) * 944) / 1024;
  await page.mouse.click(box.x + box.width * u(st.x), box.y + box.height * u(st.z));
  await expect(page.locator('#bigmap')).toBeHidden();
  const at = await page.evaluate(() => ({ x: window.__gc.player.pos.x, z: window.__gc.player.pos.z }));
  expect(Math.hypot(at.x - st.x, at.z - st.z), 'arrived at the station').toBeLessThan(8);

  // --- the phone lists every mission
  await page.keyboard.press('KeyN');
  await expect(page.locator('#phone')).toBeVisible();
  expect(await page.locator('#phone button[data-id]').count()).toBeGreaterThanOrEqual(31); // 30 missions + close
  await page.keyboard.press('Escape');
  await expect(page.locator('#phone')).toHaveCount(0);

  // --- all of it is in the save
  expect(await page.evaluate(() => (window as unknown as { __app: { session: { save(s: string): boolean } } }).__app.session.save('2'))).toBe(true);
  await toSelectScreen(page);
  await page.locator('#continueBtn').click();
  await expect.poll(() => page.evaluate(() => window.__gc.state)).toBe('play');
  const back = await places(page);
  expect(back).toMatchObject({ outfit: 'aloha', hat: 'cap', tune: { engine: 1, grip: 0, armor: 0, paint: 5 }, indoor: null });
  expect(back.travel).toContain('st_port'); expect(back.dest).not.toBeNull();
  expect((await story(page)).money).toBe(100_000 - 1500 - 1500 - 1200);
  expect(errors).toEqual([]);
});
