import { expect, test, type Page } from '@playwright/test';
import { toSelectScreen, watchErrors } from './helpers';

// The tutorial of a first game, played for real with keyboard and mouse: each step is done by doing the thing.
// (Moving next to a car and to the first chapter's marker is done through the debug hook: the walk itself is not what is tested.)
const step = (page: Page): Promise<string | null> => page.evaluate(() => window.__gc.tutorial.step as string | null);
const waitStep = (page: Page, s: string | null, ms = 120_000): Promise<void> => expect.poll(() => step(page), { timeout: ms, intervals: [250] }).toBe(s);
async function start(page: Page): Promise<void> {
  await toSelectScreen(page);
  await page.locator('#startBtn').click();
  await expect.poll(() => page.evaluate(() => window.__gc.state)).toBe('play');
}

test('first game: the tutorial is played through with the keyboard, and never comes back', async ({ page }) => {
  const errors = watchErrors(page);
  await start(page);
  const tut = page.locator('#tut');
  await expect(tut).toBeVisible();
  await expect(tut).toContainText('チュートリアル 1 / 7');
  await expect(tut).toContainText('WASD');
  await expect(page.locator('#story')).toContainText('次の目標'); // the objective line is there from the first second
  await expect(page.locator('#story')).toContainText('第1話');

  await page.keyboard.down('KeyW'); await waitStep(page, 'look'); await page.keyboard.up('KeyW');
  await expect(tut).toContainText('2 / 7');
  await page.mouse.move(640, 300); await page.mouse.down({ button: 'right' }); await page.mouse.move(900, 330, { steps: 12 }); await page.mouse.up({ button: 'right' });
  await waitStep(page, 'jump');
  await expect.poll(async () => { await page.keyboard.press('Space'); return step(page); }, { timeout: 120_000, intervals: [700] }).toBe('shoot');
  await expect(tut).toContainText('4 / 7');

  // the practice robot stands ahead and does not fight back
  await expect.poll(() => page.evaluate(() => window.__gc.enemies.length), { timeout: 60_000 }).toBe(1);
  const hp0 = await page.evaluate(() => window.__gc.hp.v);
  await expect(page.locator('#tutMark')).toBeVisible(); await expect(page.locator('#tutMark')).toContainText('ロボ'); // a marker on the screen shows where it is
  await expect.poll(async () => {
    await page.evaluate(() => { const g = window.__gc, e = g.enemies[0]; if (e) g.setCam(Math.atan2(g.player.pos.x - e.x, g.player.pos.z - e.z), 0.3); }); // look at it
    await page.keyboard.press('KeyF', { delay: 60 });
    return step(page);
  }, { timeout: 200_000, intervals: [500] }).toBe('car');
  expect(await page.evaluate(() => window.__gc.hp.v), 'the practice robot never hurt the player').toBe(hp0);
  expect(await page.evaluate(() => window.__gc.enemies.length)).toBe(0);

  await expect.poll(async () => {
    if (!(await page.evaluate(() => window.GC!.inVehicle()))) {
      await page.evaluate(() => { const g = window.__gc, c = g.cars.filter((q: { mode: number }) => q.mode !== 2).sort((a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - g.player.pos.x, a.z - g.player.pos.z) - Math.hypot(b.x - g.player.pos.x, b.z - g.player.pos.z))[0]; g.player.pos.set(c.x + 2.5, 0, c.z); g.player.vel.set(0, 0, 0); });
      await page.keyboard.press('KeyE');
    }
    return step(page);
  }, { timeout: 120_000, intervals: [800] }).toBe('map');
  await expect(tut).toContainText('6 / 7');

  await page.keyboard.press('KeyM'); await expect(page.locator('#bigmap')).toBeVisible();
  expect(await step(page), 'the map step waits for the map to be closed').toBe('map');
  await page.keyboard.press('KeyM'); await expect(page.locator('#bigmap')).toBeHidden();
  await waitStep(page, 'go');
  await expect(tut).toContainText('金色の光の柱');

  await page.evaluate(() => { const g = window.__gc, m = g.MISSIONS[0].giver; if (window.GC!.inVehicle()) g.toggleCar(); g.player.pos.set(m.x + 3, 0, m.z + 3); g.player.vel.set(0, 0, 0); });
  await waitStep(page, null);
  await expect(tut).toBeHidden();
  await expect(page.locator('#toast')).toHaveText('チュートリアル完了！');
  expect(await page.evaluate(() => localStorage.getItem('gc_tutorial'))).toBe('1');
  expect(await page.evaluate(() => window.GC!.story().mission), 'the tutorial started no mission by itself').toBeNull();

  // a second game in the same browser: no tutorial
  await start(page);
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.__gc.tutorial.active)).toBe(false);
  await expect(page.locator('#tut')).toBeHidden();
  await expect(page.locator('#story')).toContainText('第1話');
  expect(errors).toEqual([]);
});

test('the tutorial can be skipped (Tab), and that is remembered too', async ({ page }) => {
  const errors = watchErrors(page);
  await start(page);
  await expect(page.locator('#tut')).toBeVisible();
  await expect(page.locator('#tutSkip')).toContainText('スキップ');
  await page.keyboard.press('Tab');
  await expect(page.locator('#tut')).toBeHidden();
  expect(await page.evaluate(() => [window.__gc.tutorial.active, localStorage.getItem('gc_tutorial')])).toEqual([false, '1']);
  // the controls list is not on screen until asked for (H, or the ? button)
  await expect(page.locator('#help')).toBeHidden();
  await page.keyboard.press('KeyH'); await expect(page.locator('#help')).toBeVisible(); await expect(page.locator('#help')).toContainText('WASD');
  await page.keyboard.press('KeyH'); await expect(page.locator('#help')).toBeHidden();
  await page.locator('#btnHelp').click(); await expect(page.locator('#help')).toBeVisible();
  expect(errors).toEqual([]);
});
