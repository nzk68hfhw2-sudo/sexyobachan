import { _electron as electron, expect, test, type ElectronApplication, type Page } from '@playwright/test';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The desktop shell: starts, serves the game over app://, and the window controls work
// (fullscreen, resolution, VSync setting, quit). Each run uses its own empty user-data folder.

// no trailing separator: on Windows a path ending in a backslash swallows the closing quote of its argument
const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]+$/, '');
// What the app said and the state of its window, printed when the test fails (CI has no screen to look at).
const logs: string[] = [];
let current: ElectronApplication | null = null;
test.afterEach(async ({}, info) => {
  if (info.status !== info.expectedStatus && current) {
    const state = await current.evaluate(({ BrowserWindow, app }) => {
      const w = BrowserWindow.getAllWindows()[0]; if (!w) return 'no window';
      return { url: w.webContents.getURL(), loading: w.webContents.isLoading(), crashed: w.webContents.isCrashed(), visible: w.isVisible(), focused: w.isFocused(), fullscreen: w.isFullScreen(), fullscreenable: w.isFullScreenable(), bounds: w.getBounds(), gpu: app.getGPUFeatureStatus() };
    }).catch((e) => `main process not answering: ${e}`);
    console.log('--- window state at failure\n' + JSON.stringify(state, null, 1) + '\n--- last output of the app\n' + logs.slice(-60).join('\n'));
  }
  await current?.close().catch(() => {});
});
async function launch(userData: string): Promise<{ app: ElectronApplication; page: Page }> {
  const app = await electron.launch({ args: [root, '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--user-data-dir=${userData}`], cwd: root });
  current = app;
  app.process().stderr?.on('data', (d) => logs.push('[main] ' + String(d).trim()));
  const page = await app.firstWindow();
  page.on('console', (m) => logs.push(`[console.${m.type()}] ${m.text()}`));
  page.on('crash', () => logs.push('[page] crashed'));
  page.on('pageerror', (e) => logs.push('[pageerror] ' + e.message));
  return { app, page };
}
async function startGame(page: Page): Promise<void> {
  await expect(page.locator('#gate:not(.wait)')).toBeVisible({ timeout: 60_000 }); // the gate takes taps once the game code has run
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
  // the window follows, as far as the screen allows (CI machines for Windows and macOS have a 1024x768 screen)
  const area = await app.evaluate(({ screen }) => screen.getPrimaryDisplay().workAreaSize);
  const height = async () => (await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getContentSize()))[1];
  if (area.width >= 1300 && area.height >= 860) await expect.poll(height).toBe(800);
  else await expect.poll(height).toBeLessThanOrEqual(area.height);
  await page.locator('#dVsync').click();
  await expect(page.locator('#dVsync')).toHaveText('垂直同期（VSync）：OFF');
  await expect(page.locator('#pause .pnote')).toHaveText('垂直同期の変更は、次に起動した時から有効です');
  await page.locator('#dFull').click();
  await expect(page.locator('#dFull')).toHaveText('フルスクリーン：ON');
  await expect(page.locator('#dRes')).toBeDisabled();
  const isFull = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isFullScreen());
  await expect.poll(isFull, 'the window really went fullscreen').toBe(true); // macOS animates the change: wait for it like a player would
  await page.locator('#dFull').click();
  await expect(page.locator('#dFull')).toHaveText('フルスクリーン：OFF');
  await expect.poll(isFull).toBe(false);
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
  await expect(page.locator('#gate:not(.wait)')).toBeVisible({ timeout: 60_000 }); // the gate takes taps once the game code has run
  await page.locator('#gate').click();
  await expect(page.locator('#loginBtn')).toBeEnabled({ timeout: 120_000 });
  await page.locator('#loginBtn').click();
  await expect(page.locator('#continueBtn')).toBeVisible();
  await app.close();
});
