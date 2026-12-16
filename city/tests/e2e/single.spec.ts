import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { watchErrors } from './helpers';

// The one-file edition (tools/export/single.mjs): made from dist/, opened straight from disk with the network cut off.
test('GRAND_CITY.html: one file, opened from disk, no network — boots, plays, saves', async ({ page, context }) => {
  const file = join(mkdtempSync(join(tmpdir(), 'gc-single-')), 'GRAND_CITY.html');
  execFileSync('node', ['tools/export/single.mjs', file], { stdio: 'pipe' });
  const html = readFileSync(file, 'utf8');
  expect(html).not.toMatch(/<script[^>]+src=/);
  expect(html.length).toBeGreaterThan(3_000_000);

  const errors = watchErrors(page), asked: string[] = [];
  await context.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); asked.push(u); return r.abort(); });
  await page.goto(pathToFileURL(file).href);
  await expect(page.locator('#gate:not(.wait)')).toBeVisible({ timeout: 60_000 });
  await page.locator('#gate').click();
  await expect(page.locator('#loginBtn')).toBeEnabled({ timeout: 120_000 }); // both character models came out of the file
  await page.locator('#loginBtn').click();
  await page.locator('#startBtn').click();
  await expect.poll(() => page.evaluate(() => window.__gc.state)).toBe('play');
  await expect.poll(() => page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')).sort().join()), { message: 'the three fonts came out of the file' }).toBe('GC Body,GC Display,GC Num');
  const t0 = await page.evaluate(() => window.GC!.simSec);
  await page.keyboard.down('KeyS');
  await expect.poll(() => page.evaluate(() => window.GC!.simSec), { timeout: 120_000 }).toBeGreaterThan(t0 + 1);
  await page.keyboard.up('KeyS');
  expect(await page.evaluate(() => Math.hypot(window.__gc.player.pos.x, window.__gc.player.pos.z - 26)), 'the player walked').toBeGreaterThan(2);
  expect(await page.evaluate(() => window.GC!.story().total)).toBeGreaterThanOrEqual(30);
  expect(await page.evaluate(() => (window as unknown as { __app: { session: { save(s: string): boolean } } }).__app.session.save('1')), 'saving works from a file too').toBe(true);
  expect(asked, 'nothing was requested from outside the file').toEqual([]);
  expect(errors).toEqual([]);
});
