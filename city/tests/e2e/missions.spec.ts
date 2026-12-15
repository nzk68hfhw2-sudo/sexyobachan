import { expect, test } from '@playwright/test';
import { frames, newGame, toSelectScreen, watchErrors } from './helpers';

// Phase 3's pass mark: every mission is played from start to finish by a machine.
// What is real: each mission is started with the E key at its marker, every line of dialogue is skipped with E,
// and the game's own rules decide when each step and the mission are done and what is paid.
// What is skipped: the travelling. Driving 30 routes at 2 frames a second would take hours, so test hooks put the
// player (in the kind of vehicle the step asks for) on each target, and break things / defeat robots / set the wanted level directly.
// (The rules alone are also played through, without the game, in tests/unit/missions.test.ts.)

test('every mission: start at its marker, play each step, get paid — then the progress survives a restart', async ({ page }) => {
  test.setTimeout(45 * 60_000);
  const errors = watchErrors(page);
  await newGame(page);
  const ids = await page.evaluate(() => { const g = window.__gc; return [...g.MISSIONS].sort((a, b) => (a.kind === 'story' ? 0 : 1) - (b.kind === 'story' ? 0 : 1)).map((m) => ({ id: m.id as string, title: m.title[0] as string, reward: m.reward as number, kind: m.kind as string })); });
  expect(ids.length).toBeGreaterThanOrEqual(30);
  expect(ids.filter((m) => m.kind === 'story').length).toBeGreaterThanOrEqual(10);
  for (const kind of ['race', 'delivery', 'collect', 'time']) expect(ids.filter((m) => m.kind === kind).length, kind).toBeGreaterThanOrEqual(5);
  const money0 = await page.evaluate(() => window.GC!.story().money);

  let played = 0;
  for (const m of ids) {
    // to the marker; the prompt offers this mission; E starts it
    await page.evaluate((id) => { const g = window.__gc, d = g.MISSIONS.find((x: { id: string }) => x.id === id); g.world.heat = 0; g.forceVehicle(null); g.player.pos.y = 0.3; g.moveTo(d.giver.x, d.giver.z); }, m.id);
    await expect.poll(() => page.evaluate(() => window.GC!.story().prompt), { message: `prompt for ${m.id}`, timeout: 60_000 }).toContain(m.title);
    await page.keyboard.press('KeyE');
    await expect.poll(() => page.evaluate(() => window.GC!.story().mission), { message: `start ${m.id}` }).toBe(m.id);
    await expect(page.locator('#story')).toContainText(m.title);

    for (let n = 0; n < 400; n++) {
      const type = await page.evaluate((id) => {
        const g = window.__gc, G = window.GC!, st = G.story();
        if (st.mission !== id) return 'over';
        const run = g.getBook().run, s = run.def.steps[run.step];
        if (s.type !== 'wanted') g.world.heat = 0; // nobody gets arrested half-way through
        if (s.type === 'ride') g.forceVehicle(s.vehicle);
        else if (s.type === 'goto' || s.type === 'collect' || s.type === 'checkpoints') { if (s.vehicle) g.forceVehicle(s.vehicle); else if (s.foot) g.forceVehicle(null); const t = st.targets[0]; g.moveTo(t.x, t.z); }
        else if (s.type === 'wanted') g.world.heat = s.level + 0.3;
        else if (s.type === 'height') { g.forceVehicle(null); g.player.pos.y = s.y + 4; g.player.vy = 0; }
        else if (s.type === 'defeat' || s.type === 'boss') { if (!g.enemies.length) g.spawnEnemy('drone', g.player.pos.x + 8, g.player.pos.z); const m0 = g.game.prog.money; for (const e of [...g.enemies]) g.damageEnemy(e, 1e9); const w = window as unknown as { __robotPay?: number }; w.__robotPay = (w.__robotPay || 0) + g.game.prog.money - m0; /* robots and bosses pay when they fall: counted apart from the rewards */ }
        else if (s.type === 'destroy') {
          const p = g.player.pos;
          if (s.what === 'buildings') { let hit = false; for (let r = 0; r < 400 && !hit; r += 40) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r]]) { g.forRectsNear(p.x + a, p.z + b, (q: { dead: boolean }) => { if (!hit && !q.dead) { hit = true; g.damage(q, 1e9); } }); if (hit) break; } }
          else if (s.what === 'signs') { for (const sg of g.signs) if (sg.up) { if (g.hitSign(new g.V3(sg.x, sg.y, sg.z))) return s.type; } }
          else { const c = g.cars.find((o: { mode: number; mine?: boolean }) => o.mode === 0 && !o.mine); g.explodeCar(c, 0, 0, false); }
        }
        return s.type as string;
      }, m.id);
      if (type === 'over') break;
      if (type === 'say') await page.keyboard.press('KeyE'); // real input: one press, one line
      await frames(page, 2);
    }
    const st = await page.evaluate(() => window.GC!.story());
    expect(st.mission, `${m.id} finished`).toBeNull();
    expect(await page.evaluate((id) => window.__gc.getBook().isDone(id), m.id), `${m.id} is recorded as done`).toBe(true);
    played++;
  }
  expect(played).toBe(ids.length);

  const end = await page.evaluate(() => ({ robots: (window as unknown as { __robotPay?: number }).__robotPay || 0, st: window.GC!.story(), stars: Number((document.getElementById('stars')!.textContent || '').replace(/\D/g, '')) }));
  expect(end.st.done).toBe(ids.length); expect(end.st.total).toBe(ids.length); expect(end.st.next).toBeNull();
  expect(end.robots).toBeGreaterThan(0); // chapters 4, 8 and 10 have robots to defeat
  expect(end.st.money - end.stars * 200 - end.robots).toBe(money0 + ids.reduce((a, m) => a + m.reward, 0)); // every reward, once, in full (a star picked up on the way is worth 200)

  // a finished mission autosaves; the progress is there after a restart
  await page.evaluate(() => window.__gc.forceVehicle(null));
  expect(await page.evaluate(() => (window as unknown as { __app: { session: { save(s: string): boolean } } }).__app.session.save('1'))).toBe(true);
  await toSelectScreen(page);
  await page.locator('#continueBtn').click();
  await expect.poll(() => page.evaluate(() => window.__gc.state)).toBe('play');
  const back = await page.evaluate(() => window.GC!.story());
  expect(back.done).toBe(ids.length); expect(back.money).toBe(end.st.money);
  expect(errors).toEqual([]);
});
