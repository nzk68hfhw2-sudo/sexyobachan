import { expect, test } from '@playwright/test';
import { newGame, watchErrors } from './helpers';

// Music: on at every start; a button on the start screen and one in the HUD switch it; and nothing but those buttons
// stops it — when something else pauses it (a phone does, when a voice line starts speaking) it starts again.
// What this cannot show: how a real phone's silent switch and speech behave (HUMAN_TODO.md).
const bgm = (page: import('@playwright/test').Page) => page.evaluate(() => window.__gc.bgmInfo() as { on: boolean; paused: boolean; track: string });

test('BGM: on by default, the two buttons, and it comes back when something else stops it', async ({ page }) => {
  test.setTimeout(8 * 60_000);
  const errors = watchErrors(page);
  await page.goto('/');
  await expect(page.locator('#gate:not(.wait)')).toBeVisible({ timeout: 120_000 });
  // the start screen says so, and shows the logo image
  await expect(page.locator('#bgmNote')).toContainText('アプリを落としたり消音モードにするとBGMが流れます');
  expect(await page.evaluate(() => { const i = document.getElementById('logoBig') as HTMLImageElement; return i.complete && i.naturalWidth; }), 'the logo image loaded').toBe(1200);
  expect((await bgm(page)).on).toBe(true);
  await expect.poll(async () => (await bgm(page)).paused, { message: 'music plays on the start screen' }).toBe(false);

  // the start screen's button: off, on — without starting the game
  await page.locator('#gateBgm').click();
  expect(await bgm(page)).toMatchObject({ on: false, paused: true });
  await expect(page.locator('#gateBgm')).toContainText('BGM OFF');
  await expect(page.locator('#gate')).toBeVisible();
  await page.locator('#gateBgm').click();
  await expect(page.locator('#gateBgm')).toContainText('BGM ON');
  await expect.poll(async () => (await bgm(page)).paused).toBe(false);

  await newGame(page);
  expect((await bgm(page)).on, 'a new start always has the music on').toBe(true);
  expect(await page.evaluate(() => { const i = document.getElementById('logoSmall') as HTMLImageElement; return i.complete && i.naturalWidth; }), 'the login logo loaded').toBe(1140);
  await expect.poll(async () => bgm(page)).toMatchObject({ paused: false, track: 'game' });
  // once decoded, the in-game track plays through Web Audio, which a voice line does not pause; pausing the element then changes nothing
  await expect.poll(async () => page.evaluate(() => (window.__gc.bgmInfo() as { web: boolean }).web), { message: 'the in-game track moved to Web Audio', timeout: 120_000 }).toBe(true);
  expect((await bgm(page)).paused).toBe(false);
  expect(await page.evaluate(() => window.__gc.bgmEl().paused), 'only one of the two ways plays at a time').toBe(true);

  // something other than the player pauses it → it starts again by itself
  await page.evaluate(() => window.__gc.bgmEl().pause());
  await expect.poll(async () => (await bgm(page)).paused, { message: 'music resumed after an outside pause' }).toBe(false);
  // a voice line (the achievement voice uses the same speech call) does not leave it stopped
  await page.evaluate(() => { try { speechSynthesis.speak(new SpeechSynthesisUtterance('実績')); } catch { /* no speech here */ } window.__gc.bgmEl().pause(); });
  await expect.poll(async () => (await bgm(page)).paused).toBe(false);

  // the player's own switch is respected: off stays off, on plays again
  await page.locator('#btnBgm').click();
  await expect(page.locator('#btnBgm')).toHaveText('BGM OFF');
  await page.waitForTimeout(3500); // longer than every retry
  expect(await bgm(page)).toMatchObject({ on: false, paused: true });
  await expect(page.locator('#gateBgm')).toContainText('BGM OFF'); // the two buttons agree
  await page.locator('#btnBgm').click();
  await expect.poll(async () => (await bgm(page)).paused).toBe(false);
  expect(errors).toEqual([]);
});
