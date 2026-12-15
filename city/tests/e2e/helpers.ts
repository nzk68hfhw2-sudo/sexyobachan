import { expect, type Page } from '@playwright/test';
import './gc';

export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  return errors;
}
export async function toSelectScreen(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('#gate:not(.wait)')).toBeVisible({ timeout: 60_000 }); // the gate takes taps once the game code has run
  await page.locator('#gate').click();
  await expect(page.locator('#loginBtn')).toBeEnabled({ timeout: 120_000 }); // models and city finished loading
  await page.locator('#loginBtn').click();
  await expect(page.locator('#startBtn')).toBeVisible();
}
/** A new game, in play, with the city's random events and weather changes held off. */
export async function newGame(page: Page): Promise<void> {
  await toSelectScreen(page);
  await page.evaluate(() => { localStorage.setItem('gc_tutorial', '1'); }); // the first-game tutorial has its own test (tutorial.spec.ts)
  await page.locator('#startBtn').click();
  await expect.poll(() => page.evaluate(() => window.__gc.state)).toBe('play');
  await page.evaluate(() => { window.GC!.holdEvents(1e6); });
}
/** wait until the game has simulated this many seconds (software rendering runs it several times slower than real time) */
export async function simWait(page: Page, sec: number, maxMs = 280_000): Promise<void> {
  const t0 = await page.evaluate(() => window.GC!.simSec);
  await expect.poll(() => page.evaluate(() => window.GC!.simSec), { timeout: maxMs, intervals: [300] }).toBeGreaterThanOrEqual(t0 + sec);
}
/** two rendered frames: enough for the game to notice what a test hook just changed */
export const frames = (page: Page, n = 2): Promise<void> => page.evaluate((k) => new Promise<void>((done) => { const f = (): void => { if (--k <= 0) done(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), n + 1);
