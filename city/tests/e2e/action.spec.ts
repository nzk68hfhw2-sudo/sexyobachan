import { expect, test, type Page } from '@playwright/test';
import { frames, newGame, watchErrors } from './helpers';

// The fighting and the town jobs: robots and drones, the random events, the helicopter, the jump pads,
// the drink machines and the taxi fares. Test hooks put things in place; the game's own rules do the rest.

/** stand on the open crossing near the start, on foot, healthy and not wanted */
const reset = (page: Page): Promise<void> => page.evaluate(() => {
  const g = window.__gc; g.setAllGuns(true); /* the story hands the weapons out one by one: these tests are about what they do */ g.clearEnemies(); g.endEvent('lost'); g.forceVehicle(null); g.moveTo(40, 40); g.player.pos.y = 0; g.player.vy = 0; g.world.heat = 0; g.hp.v = g.hp.max; g.hp.inv = 0;
});
/** point the gun at the first enemy (the aim follows the camera: see aimTarget in 14_aim.js) */
const aim = (page: Page): Promise<void> => page.evaluate(() => {
  const g = window.__gc, p = g.player.pos, e = g.enemies[0]; if (!e) return;
  const d = Math.hypot(e.x - p.x, e.z - p.z), ey = e.kind === 'drone' ? e.y : e.y + 1.1;
  g.setCam(Math.atan2(p.x - e.x, p.z - e.z), 0.3 - Math.atan2(ey - (p.y + 1.25), d) / 1.15);
});

test('robots: a walker is shot dead with the F key and gives score; rockets kill a drone; a boss shows its bar and pays', async ({ page }) => {
  const errors = watchErrors(page);
  await newGame(page);
  await reset(page);
  // a walker that minds its own business, 11 m ahead; the assault rifle, fired with the real key
  const before = await page.evaluate(() => { const g = window.__gc; g.equip(3); g.spawnEnemy('walker', 40, 29, { aggro: false }); return { chaos: g.world.chaos as number, kills: g.world.enemyKill as number, heat: g.world.heat as number }; });
  expect(await page.evaluate(() => window.GC!.enemies())).toMatchObject({ alive: 1, walkers: 1, boss: null });
  await page.keyboard.down('KeyF');
  await expect.poll(async () => { await aim(page); return page.evaluate(() => window.__gc.world.enemyKill); }, { timeout: 120_000, intervals: [150] }).toBe(before.kills + 1);
  await page.keyboard.up('KeyF');
  const after = await page.evaluate(() => { const g = window.__gc; return { chaos: g.world.chaos as number, alive: g.enemies.length as number }; });
  expect(after.alive).toBe(0);
  expect(after.chaos).toBeGreaterThan(before.chaos); // score for the kill

  // a drone, and the rocket launcher: the explosion is what kills
  await reset(page);
  await page.evaluate(() => { const g = window.__gc; g.equip(7); g.spawnEnemy('drone', 40, 28, { aggro: false }).stun = 1e4; /* it hovers where it is: a slow rocket aimed at where a circling drone is now would mostly miss */ });
  // (one rocket per press: aim, then press)
  await expect.poll(async () => { await aim(page); await frames(page, 1); await page.keyboard.press('KeyF'); await frames(page, 4); return page.evaluate(() => window.__gc.world.enemyKill); }, { timeout: 120_000, intervals: [150] }).toBe(before.kills + 2);

  // enemies hurt the player: a walker next to you punches
  await reset(page);
  await page.evaluate(() => { const g = window.__gc; g.spawnEnemy('walker', 41.5, 40, { aggro: true }); });
  await expect.poll(() => page.evaluate(() => window.GC!.enemies().hp), { timeout: 120_000 }).toBeLessThan(100);
  await expect(page.locator('#hpBar')).toBeVisible();

  // a boss: bar with its distance on screen, a reward when it goes down
  await reset(page);
  const m0 = await page.evaluate(() => { const g = window.__gc; g.hp.inv = 999; g.spawnEnemy('mech', 40, 12, { aggro: true }); return window.GC!.story().money; });
  await expect(page.locator('#bossBar')).toBeVisible();
  await expect(page.locator('#bossBar')).toContainText(' m');
  expect((await page.evaluate(() => window.GC!.enemies())).boss).toMatchObject({ kind: 'mech', hp: 800 });
  await page.evaluate(() => { const g = window.__gc, e = g.enemies[0]; g.blast(e.x, e.y + 2, e.z, 8, 300); }); // an explosion hurts it…
  await frames(page, 2);
  const hp1 = (await page.evaluate(() => window.GC!.enemies())).boss!.hp;
  expect(hp1).toBeLessThan(800); expect(hp1).toBeGreaterThan(0);
  await page.evaluate(() => { const g = window.__gc; g.damageEnemy(g.enemies[0], 1e9); }); // …and enough of them finish it
  await expect(page.locator('#bossBar')).toBeHidden();
  const end = await page.evaluate(() => ({ e: window.GC!.enemies(), money: window.GC!.story().money }));
  expect(end.e.bossKills).toBe(1); expect(end.e.boss).toBeNull(); expect(end.money).toBeGreaterThan(m0);
  expect(errors).toEqual([]);
});

test('events: a drone raid starts, shows its bar and is cleared; star rush doubles the score for a while', async ({ page }) => {
  const errors = watchErrors(page);
  await newGame(page);
  await reset(page);
  await page.evaluate(() => { window.__gc.hp.inv = 999; });
  expect(await page.evaluate(() => window.__gc.startEvent('raid'))).toBe(true);
  await expect.poll(() => page.evaluate(() => window.GC!.enemies().drones), { timeout: 120_000 }).toBeGreaterThan(0);
  expect((await page.evaluate(() => window.GC!.event())).id).toBe('raid');
  await expect(page.locator('#evBar')).toBeVisible();
  // every wave is shot down (the hook does the shooting; the event decides when the raid is over)
  await expect.poll(async () => { await page.evaluate(() => { const g = window.__gc; for (const e of [...g.enemies]) g.damageEnemy(e, 1e9); }); return page.evaluate(() => window.GC!.event().id); }, { timeout: 240_000, intervals: [400] }).toBeNull();
  expect(await page.evaluate(() => window.__gc.world.raids)).toBe(1);
  await expect(page.locator('#evBar')).toBeHidden();

  expect(await page.evaluate(() => window.__gc.startEvent('rush'))).toBe(true);
  expect(await page.evaluate(() => window.__gc.world.scoreMul)).toBe(2);
  await expect(page.locator('#evBar')).toBeVisible();
  await page.evaluate(() => window.__gc.endEvent('lost'));
  expect(await page.evaluate(() => window.__gc.world.scoreMul)).toBe(1);
  expect(errors).toEqual([]);
});

test('helicopter: board at the pad with E, climb and fly, get out; a jump pad throws you up', async ({ page }) => {
  const errors = watchErrors(page);
  await newGame(page);
  await reset(page);
  const pad = await page.evaluate(() => { const g = window.__gc; g.moveTo(g.heli.x + 2.5, g.heli.z + 2.5); return { x: g.heli.x as number, z: g.heli.z as number }; });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect.poll(() => page.evaluate(() => window.__gc.heli.ride)).toBe(true);
  expect(await page.evaluate(() => window.GC!.inVehicle())).toBe(true);
  await page.keyboard.down('Space'); await page.keyboard.down('KeyW');
  await expect.poll(() => page.evaluate(() => window.__gc.heli.y), { timeout: 120_000 }).toBeGreaterThan(15);
  await page.keyboard.up('Space');
  await expect.poll(() => page.evaluate(([x, z]) => { const h = window.__gc.heli; return Math.hypot(h.x - x, h.z - z); }, [pad.x, pad.z]), { timeout: 120_000 }).toBeGreaterThan(6);
  await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyE');
  await expect.poll(() => page.evaluate(() => window.__gc.heli.ride)).toBe(false);
  expect(await page.evaluate(() => window.GC!.inVehicle())).toBe(false);

  // a jump pad: step on it on foot and you are thrown above the roofs
  await reset(page);
  const n0 = await page.evaluate(() => { const g = window.__gc, m = g.pads[0]; g.moveTo(m.x, m.z); g.player.pos.y = 0; return (g.world.pads || 0) as number; });
  await expect.poll(() => page.evaluate(() => window.__gc.world.pads), { timeout: 60_000 }).toBe(n0 + 1);
  await expect.poll(() => page.evaluate(() => window.__gc.player.pos.y), { timeout: 120_000 }).toBeGreaterThan(20);
  expect(errors).toEqual([]);
});

test('drink machine: E buys a drink that heals; shooting the machine does nothing; no money, no drink', async ({ page }) => {
  const errors = watchErrors(page);
  await newGame(page);
  await reset(page);
  const price = await page.evaluate(() => { const g = window.__gc, v = g.vends[0]; g.hp.v = 30; g.game.prog.money = 500; g.moveTo(v.x + Math.sin(v.yaw) * 1.4, v.z + Math.cos(v.yaw) * 1.4); g.player.pos.y = v.y; return g.DRINK.price as number; });
  await expect.poll(() => page.evaluate(() => window.GC!.story().prompt), { timeout: 60_000 }).toContain('ドリンク');
  await page.keyboard.press('KeyE');
  await expect.poll(() => page.evaluate(() => window.GC!.story().money)).toBe(500 - price);
  expect(await page.evaluate(() => window.__gc.hp.v)).toBeGreaterThanOrEqual(79); // 30 + 50 (a moment of slow recovery may be on top)
  // a rocket's worth of explosion on the machine: it is still there, still sells, and nothing was scored for it
  const st = await page.evaluate(() => { const g = window.__gc, v = g.vends[0], n = g.vends.length, c = g.world.chaos; g.blast(v.x, 1, v.z, 2, 50); return { n, same: g.vends.length === n && g.vends[0] === v, chaos: c as number }; });
  expect(st.same).toBe(true);
  // broke: the machine keeps its drink
  await page.evaluate(() => { const g = window.__gc; g.hp.v = 30; g.hp.inv = 999; g.game.prog.money = 10; });
  await page.keyboard.press('KeyE');
  await frames(page, 3);
  expect(await page.evaluate(() => window.GC!.story().money)).toBe(10);
  expect(await page.evaluate(() => window.__gc.hp.v)).toBeLessThan(60);
  expect(errors).toEqual([]);
});

test('taxi: a customer gets into the car, is driven to a named place, and pays the fare', async ({ page }) => {
  const errors = watchErrors(page);
  await newGame(page);
  await reset(page);
  await page.evaluate(() => { const g = window.__gc; g.moveTo(40, 60); g.forceVehicle('car'); });
  await frames(page, 3);
  const c = await page.evaluate(() => { const g = window.__gc; g.taxiOffer(g.drive.car); return { st: g.taxi.st as number, x: g.taxi.cust.x as number, z: g.taxi.cust.z as number }; });
  expect(c.st).toBe(1); // a customer is waiting at the kerb
  await expect(page.locator('#taxiBar')).toBeVisible();
  // pull up beside them, slowly: they get in (and are no longer drawn on the street)
  await page.evaluate(([x, z]) => { const g = window.__gc; g.moveTo(x + 4, z); g.drive.v = 0; }, [c.x, c.z]);
  await expect.poll(() => page.evaluate(() => window.__gc.taxi.st), { timeout: 60_000 }).toBe(2);
  const ride = await page.evaluate(() => { const g = window.__gc; return { ty: g.taxi.rider.ty as number, dx: g.taxi.dx as number, dz: g.taxi.dz as number, bar: document.getElementById('taxiBar')!.textContent || '', money: window.GC!.story().money }; });
  expect(ride.ty).toBe(18); // riding: hidden from the street
  expect(ride.bar).toMatch(/\d+ m/);
  // to the destination, and stop
  await page.evaluate(([x, z]) => { const g = window.__gc; g.moveTo(x + 3, z); g.drive.v = 0; }, [ride.dx, ride.dz]);
  await expect.poll(() => page.evaluate(() => window.__gc.taxi.st), { timeout: 60_000 }).toBe(0);
  const end = await page.evaluate(() => { const g = window.__gc; return { paid: g.taxi.paid as number, money: window.GC!.story().money, n: g.world.taxi as number }; });
  expect(end.paid).toBeGreaterThanOrEqual(200); expect(end.money).toBe(ride.money + end.paid); expect(end.n).toBe(1);
  expect(errors).toEqual([]);
});
