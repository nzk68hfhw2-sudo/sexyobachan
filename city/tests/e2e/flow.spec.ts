import { expect, test, type Page } from '@playwright/test';
import './gc';

// The Phase-1 acceptance flow: boot → title → start → move for 30 s → collect a star → save → restart → load.


function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  return errors;
}
async function toSelectScreen(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('#gate:not(.wait)')).toBeVisible({ timeout: 60_000 }); // the gate takes taps once the game code has run
  await page.locator('#gate').click();
  await expect(page.locator('#loginBtn')).toBeEnabled({ timeout: 120_000 }); // models and city finished loading
  await page.locator('#loginBtn').click();
  await expect(page.locator('#startBtn')).toBeVisible();
}
const pos = (page: Page) => page.evaluate(() => { const p = window.__gc.player.pos; return { x: p.x, y: p.y, z: p.z }; });

test('boot → title → play → move 30 s → star → save → restart → load', async ({ page }) => {
  const errors = watchErrors(page);

  // --- boot, title, start
  await toSelectScreen(page);
  await expect(page.locator('#continueBtn')).toHaveCount(0); // fresh profile: nothing to continue
  await page.locator('#startBtn').click();
  await expect.poll(() => page.evaluate(() => window.__gc.state)).toBe('play');
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#stars')).toHaveText('★ 0');

  // --- move for 30 seconds with real keyboard input: back out of the plaza to the road, then run along it
  // The distance is judged against the simulated time: a frame never advances the game by more than 50 ms,
  // so a slow machine (software rendering at 1-2 fps in CI) simulates only a few seconds in 30 real ones.
  // The movement therefore lasts 30 real seconds AND at least 4 simulated ones (up to 4 minutes on a very slow machine).
  const sim = () => page.evaluate(() => window.GC!.simSec);
  const start = await pos(page), sim0 = await sim();
  let last = start, path = 0;
  const t0 = Date.now();
  await page.keyboard.down('ShiftLeft'); await page.keyboard.down('KeyS');
  let onRoad = false;
  while (Date.now() - t0 < 30_000 || ((await sim()) - sim0 < 4 && Date.now() - t0 < 240_000)) {
    await page.waitForTimeout(500);
    const p = await pos(page); path += Math.hypot(p.x - last.x, p.z - last.z); last = p;
    if (!onRoad && p.z >= 43) { onRoad = true; await page.keyboard.up('KeyS'); await page.keyboard.down('KeyD'); } // reached the street south of the plaza
  }
  await page.keyboard.up('KeyS'); await page.keyboard.up('KeyD'); await page.keyboard.up('ShiftLeft');
  expect(onRoad, 'the player should have reached the street').toBe(true);
  const simSec = (await sim()) - sim0;
  expect(simSec, 'the game must keep running while moving').toBeGreaterThanOrEqual(4);
  expect(path, 'distance travelled in 30 s').toBeGreaterThan(10);
  expect(path / simSec, 'average speed while holding dash (dash speed is 14 m/s)').toBeGreaterThan(7);

  // --- collect a star: stand a few metres from one (test hook), then walk into it (real input)
  await page.evaluate(() => {
    const g = window.__gc, s = g.stars.find((o) => !o.got)!;
    for (const n of g.npcs) n.x += 3000; // keep the street empty so nothing shoves the player
    for (const c of g.cars) if (c.mode === 0) { c.mode = 3; c.timer = 1e9; c.x = c.z = 5000; } // traffic too: the approach starts in a driving lane, and a passing car throws the player far away
    window.GC!.holdEvents(900); g.world.heat = 0; // and no police: 30 s of dashing through residents raises the wanted level, and an officer who reaches the player takes them away (seen: ★★★★★ at this point, star missed)
    const [rx, rz] = g.snapToRoad(s.p.x, s.p.z), dx = s.p.x - rx, dz = s.p.z - rz, d = Math.hypot(dx, dz) || 1;
    // approach along the line from the road centre to the star, 4 m short of it
    const ax = d > 0.5 ? dx / d : 1, az = d > 0.5 ? dz / d : 0;
    g.player.pos.set(s.p.x - ax * 4, 0.3, s.p.z - az * 4); g.player.vel.set(0, 0, 0); g.player.vy = 0; // vy too: a manhole on the street may have just launched the player upwards
    g.setCam(Math.atan2(-ax, -az), 0.3); // camera looks along the approach direction; W walks that way
  });
  await page.keyboard.down('KeyW');
  // 4 m at walking speed is under a second of game time; a slow machine gets 6 simulated seconds (at most 4 minutes of real time)
  const simStar = await sim();
  await expect.poll(async () => ((await page.locator('#stars').textContent()) === '★ 1' ? 'got' : (await sim()) - simStar > 6 ? 'late' : 'walking'), { timeout: 240_000, intervals: [500] }).not.toBe('walking');
  await expect(page.locator('#stars')).toHaveText('★ 1');
  await page.keyboard.up('KeyW');
  await page.waitForTimeout(1500);

  // --- save from the pause menu
  const before = await page.evaluate(() => { const g = window.__gc; return { x: g.player.pos.x, z: g.player.pos.z, chaos: Math.floor(g.world.chaos) }; });
  await page.keyboard.press('Escape');
  await expect(page.locator('#pause')).toBeVisible();
  const frozen = await pos(page); await page.waitForTimeout(1500);
  expect(await pos(page), 'the game is frozen while the menu is open').toEqual(frozen);
  await page.locator('#pSave').click();
  await page.locator('#pause .pslot[data-slot="1"]').click();
  await expect(page.locator('#pause .pnote')).toHaveText('スロット1にセーブしました');
  await page.locator('#pResume').click();
  await expect(page.locator('#pause')).toBeHidden();

  // --- restart (reload the page: a fresh run of the game with the same storage)
  await page.reload();
  await toSelectScreen(page);
  await expect(page.locator('#continueBtn')).toBeVisible();
  await expect(page.locator('#continueBtn')).toContainText('★1');

  // --- load
  await page.locator('#continueBtn').click();
  await expect.poll(() => page.evaluate(() => window.__gc.state)).toBe('play');
  await expect(page.locator('#stars')).toHaveText('★ 1');
  const after = await page.evaluate(() => { const g = window.__gc; return { x: g.player.pos.x, z: g.player.pos.z, chaos: Math.floor(g.world.chaos) }; });
  expect(Math.hypot(after.x - before.x, after.z - before.z), 'restored close to where the game was saved').toBeLessThan(6);
  expect(after.chaos).toBeGreaterThanOrEqual(before.chaos); // the autosave on leaving may be a moment newer, never older

  // --- and the explicit slot loads from the pause menu too
  await page.keyboard.press('Escape');
  await page.locator('#pLoad').click();
  await expect(page.locator('#pause .pslot[data-slot="1"]')).toBeEnabled();
  await expect(page.locator('#pause .pslot[data-slot="2"]')).toBeDisabled();
  await page.locator('#pause .pslot[data-slot="1"]').click();
  await expect(page.locator('#pause')).toBeHidden();
  const slot1 = await pos(page);
  expect(Math.hypot(slot1.x - before.x, slot1.z - before.z)).toBeLessThan(3);

  expect(errors, 'no script errors during the whole flow').toEqual([]);
});
