import { _electron as electron, expect, test, type ElectronApplication, type Page } from '@playwright/test';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The desktop shell: starts, serves the game over app://, and the window controls work
// (fullscreen, resolution, VSync setting, quit). Each run uses its own empty user-data folder.

const root = fileURLToPath(new URL('../..', import.meta.url));
async function launch(userData: string): Promise<{ app: ElectronApplication; page: Page }> {
  const app = await electron.launch({ args: [root, '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--user-data-dir=${userData}`], cwd: root });
  const page = await app.firstWindow();
  return { app, page };
}
async function startGame(page: Page): Promise<void> {
  await expect(page.locator('#gate')).toBeVisible({ timeout: 60_000 });
  await page.locator('#gate').click();
  await expect(page.locator('#loginBtn')).toBeEnabled({ timeout: 120_000 });
  await page.locator('#loginBtn').click();
  await page.locator('#startBtn').click();
  await expect(page.locator('#hud')).toBeVisible();
}

test('desktop shell: boots, display settings, save survives a restart, quit', async () => {
  const userData = mkdtempSync(join(tmpdir(), 'gc-desktop-'));
  let { app, page } = await launch(userData);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  expect(page.url()).toBe('app://game/index.html');
  expect(await page.evaluate(() => typeof window.gcDesktop)).toBe('object');
  expect(await page.evaluate(() => 'require' in window || 'process' in window), 'no Node access in the page').toBe(false);
  await startGame(page);

  // display settings from the pause menu
  await page.keyboard.press('Escape');
  await expect(page.locator('#pQuit')).toBeVisible();
  await page.locator('#pDisplay').click();
  await expect(page.locator('#dRes')).toHaveText('解像度：1280×720');
  await page.locator('#dRes').click();
  await expect(page.locator('#dRes')).toHaveText('解像度：1280×800');
  await expect.poll(async () => (await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getContentSize()))[1]).toBe(800);
  await page.locator('#dVsync').click();
  await expect(page.locator('#dVsync')).toHaveText('垂直同期（VSync）：OFF');
  await expect(page.locator('#pause .pnote')).toHaveText('垂直同期の変更は、次に起動した時から有効です');
  await page.locator('#dFull').click();
  await expect(page.locator('#dFull')).toHaveText('フルスクリーン：ON');
  await expect(page.locator('#dRes')).toBeDisabled();
  await page.locator('#dFull').click();
  await expect(page.locator('#dFull')).toHaveText('フルスクリーン：OFF');
  expect(JSON.parse(readFileSync(join(userData, 'settings.json'), 'utf8'))).toMatchObject({ fullscreen: false, width: 1280, height: 800, vsync: false });

  // save, then quit from the menu
  await page.locator('#pBack').click();
  await page.locator('#pSave').click();
  await page.locator('#pause .pslot[data-slot="1"]').click();
  await expect(page.locator('#pause .pnote')).toHaveText('スロット1にセーブしました');
  const closed = app.waitForEvent('close');
  await page.locator('#pQuit').click();
  await closed;
  expect(errors).toEqual([]);

  // restart: settings and the save are still there
  ({ app, page } = await launch(userData));
  const info = await page.evaluate(() => window.gcDesktop!.get());
  expect(info.settings).toMatchObject({ width: 1280, height: 800, vsync: false });
  expect(info.vsyncActive, 'VSync off takes effect after the restart').toBe(false);
  await page.locator('#gate').click();
  await expect(page.locator('#loginBtn')).toBeEnabled({ timeout: 120_000 });
  await page.locator('#loginBtn').click();
  await expect(page.locator('#continueBtn')).toBeVisible();
  await app.close();
});
