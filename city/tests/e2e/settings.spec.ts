// Settings: language, graphics quality, key rebinding — changed in the menu, applied at once, kept after a restart.
import { expect, test, type Page } from '@playwright/test';
import './gc';

async function start(page: Page): Promise<void> {
  await page.goto('/');
  await page.locator('#gate:not(.wait)').click({ timeout: 120_000 });
  await expect(page.locator('#loginBtn')).toBeEnabled({ timeout: 120_000 });
  await page.locator('#loginBtn').click();
  await page.locator('#startBtn').click();
  await page.waitForFunction(() => window.GC?.state === 'play');
}

test('settings: language, quality and a rebound key apply at once and survive a restart', async ({ page }) => {
  test.setTimeout(420_000);
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await start(page);
  await page.keyboard.press('Escape');
  await page.locator('#pSettings').click();

  // quality: step until 中, the renderer follows
  for (let k = 0; k < 5 && !(await page.locator('#sQuality').textContent())!.endsWith('：中'); k++) await page.locator('#sQuality').click();
  await expect(page.locator('#sQuality')).toHaveText('画質：中');
  expect(await page.evaluate(() => window.GC!.gfx())).toMatchObject({ level: 'medium', auto: false, shadow: 2048 });

  // language: every label of the menu changes
  await page.locator('#sLang').click();
  await expect(page.locator('#sQuality')).toHaveText('Graphics: Medium');
  await expect(page.locator('#pBack')).toHaveText('Back');

  // controls: jump moves from Space to J
  await page.locator('#sControls').click();
  await page.locator('#pause [data-action="jump"]').click();
  await page.keyboard.press('KeyJ');
  await expect(page.locator('#pause [data-action="jump"] span')).toContainText('J');
  await page.locator('#pBack').click(); await page.locator('#pBack').click();
  await expect(page.locator('#pResume')).toHaveText('Resume');
  await page.locator('#pResume').click();

  const y = () => page.evaluate(() => window.__gc.player.pos.y);
  const jumped = async (code: string): Promise<boolean> => {
    await page.waitForFunction(() => window.__gc.player.onGround);
    const y0 = await y(); await page.keyboard.down(code);
    let top = y0; for (let k = 0; k < 20; k++) { await page.waitForTimeout(200); top = Math.max(top, await y()); }
    await page.keyboard.up(code); return top > y0 + 0.5;
  };
  expect(await jumped('Space'), 'Space no longer jumps').toBe(false);
  expect(await jumped('KeyJ'), 'J jumps').toBe(true);

  // restart: all three are still there
  await page.reload();
  await start(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#pResume')).toHaveText('Resume');
  await page.locator('#pSettings').click();
  await expect(page.locator('#sQuality')).toHaveText('Graphics: Medium');
  await page.locator('#sControls').click();
  await expect(page.locator('#pause [data-action="jump"] span')).toContainText('J');
  // reset puts Space back
  await page.locator('#cReset').click();
  await expect(page.locator('#pause [data-action="jump"] span')).toContainText('Space');
  expect(errors, 'no uncaught errors').toEqual([]);
});
