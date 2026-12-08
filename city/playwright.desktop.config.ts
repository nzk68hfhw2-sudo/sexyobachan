import { defineConfig } from '@playwright/test';

// Desktop (Electron) tests. Needs `npm run build:desktop` first, and a display: on Linux run under xvfb-run.
export default defineConfig({
  testDir: 'tests/desktop',
  timeout: 600_000, // software rendering in CI runs the game at 1-2 fps
  expect: { timeout: 30_000 },
  workers: 1,
  retries: 0,
  reporter: 'list',
});
