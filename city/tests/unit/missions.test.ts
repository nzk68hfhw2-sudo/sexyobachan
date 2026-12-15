import { describe, expect, it } from 'vitest';
import { LINE_SEC, MissionBook, MissionRun, REPLAY_SHARE, type MissionDef, type WorldView } from '../../src/missions/engine';
import { COLLECTS, DELIVERIES, MISSIONS, RACES, STORY, TIMES } from '../../src/missions/data';
import { defaultProgress } from '../../src/game/progress';
import { HALF, onLand, type P2 as P } from '../../src/world/grid';
import { PIERS, pierEnd } from '../../src/game/catalog';

const view = (over: Partial<WorldView> = {}): WorldView => ({ x: 0, y: 0, z: 0, vehicle: null, counters: { buildings: 0, cars: 0, signs: 0, enemies: 0, bosses: 0 }, wantedLevel: 0, wantedPhase: 'none', kmh: 0, skip: false, ...over });
const L = (s: string): [string, string] => [s, s];

/** Plays a mission the way a perfect player would: looks at the objective and does exactly that. Returns the events. */
function autoplay(book: MissionBook, id: string, maxSteps = 2000): string[] {
  const w = view(), log: string[] = [];
  expect(book.start(id), `start ${id}`).toBe(true);
  for (let n = 0; n < maxSteps && book.run; n++) {
    const run = book.run, s = run.def.steps[run.step];
    if (s.type === 'say') w.skip = true; else w.skip = false;
    if (s.type === 'ride') w.vehicle = s.vehicle;
    if (s.type === 'goto') { w.vehicle = s.vehicle ?? (s.foot ? null : w.vehicle); w.x = s.at.x; w.z = s.at.z; }
    if (s.type === 'collect' || s.type === 'checkpoints') { w.vehicle = s.vehicle ?? (s.foot ? null : w.vehicle); const t = run.objective()!.targets[0]; w.x = t.x; w.z = t.z; }
    if (s.type === 'destroy') w.counters[s.what] += 1;
    if (s.type === 'defeat') w.counters.enemies += 1;
    if (s.type === 'boss') w.counters.bosses += 1;
    if (s.type === 'wanted') { w.wantedLevel = s.level; w.wantedPhase = 'chase'; }
    if (s.type === 'escape') { w.wantedLevel = 0; w.wantedPhase = 'none'; }
    if (s.type === 'height') w.y = s.y + 1;
    if (s.type === 'speed') w.kmh = s.kmh + 1;
    for (const e of book.update(0.05, w)) log.push(e.type);
  }
  return log;
}

describe('mission data', () => {
  it('has at least 10 story missions and 5 of each side activity', () => {
    expect(STORY.length).toBeGreaterThanOrEqual(10);
    for (const list of [RACES, DELIVERIES, COLLECTS, TIMES]) expect(list.length).toBeGreaterThanOrEqual(5);
    expect(new Set(MISSIONS.map((m) => m.id)).size).toBe(MISSIONS.length);
  });
  it('the story is one chain: each chapter needs the one before', () => {
    expect(STORY[0].requires).toBeUndefined();
    for (let k = 1; k < STORY.length; k++) expect(STORY[k].requires).toBe(STORY[k - 1].id);
  });
  it('every text has both languages, every mission pays, timed kinds have a time limit', () => {
    for (const m of MISSIONS) {
      for (const t of [m.title, m.brief]) { expect(t[0].length, m.id).toBeGreaterThan(0); expect(t[1].length, m.id).toBeGreaterThan(0); }
      expect(m.reward, m.id).toBeGreaterThan(0); expect(m.steps.length, m.id).toBeGreaterThan(0);
      if (m.kind === 'race' || m.kind === 'time' || m.kind === 'delivery') expect(m.timeLimit, m.id).toBeGreaterThan(0);
      for (const s of m.steps) {
        if (s.type === 'say') for (const l of s.lines) { expect(l[0].length).toBeGreaterThan(0); expect(l[1].length).toBeGreaterThan(0); }
        else { expect(s.text[0].length, m.id).toBeGreaterThan(0); expect(s.text[1].length, m.id).toBeGreaterThan(0); }
      }
    }
  });
  it('no two missions that can be on offer together start from the same spot', () => {
    for (let a = 0; a < MISSIONS.length; a++) for (let b = a + 1; b < MISSIONS.length; b++) {
      const p = MISSIONS[a], q = MISSIONS[b];
      if (p.kind === 'story' && q.kind === 'story') continue; // only one story mission is on offer at a time
      expect(Math.hypot(p.giver.x - q.giver.x, p.giver.z - q.giver.z), `${p.id} and ${q.id}`).toBeGreaterThan(14);
    }
  });
  it('places are reachable: boat steps are at sea, everything else is on land', () => {
    const atPier = (p: { x: number; z: number }) => PIERS.some((q) => { const e = pierEnd(q); return Math.hypot(e.x - p.x, e.z - p.z) < 30 || Math.hypot(q.at.x - p.x, q.at.z - p.z) < 30; });
    for (const m of MISSIONS) {
      expect(onLand(m.giver.x, m.giver.z, 1) || atPier(m.giver), `${m.id} giver`).toBe(true);
      for (const s of m.steps) {
        const pts = s.type === 'goto' ? [s.at] : s.type === 'collect' || s.type === 'checkpoints' ? s.points : [];
        for (const p of pts) {
          if (s.type !== 'say' && 'vehicle' in s && s.vehicle === 'boat') { expect(!onLand(p.x, p.z, 20) || atPier(p), `${m.id} boat point ${p.x},${p.z}`).toBe(true); expect(Math.max(Math.abs(p.x), Math.abs(p.z))).toBeLessThan(HALF + 400); }
          else expect(onLand(p.x, p.z, -3), `${m.id} point ${p.x},${p.z}`).toBe(true);
        }
      }
    }
  });
});

describe('mission engine', () => {
  it('every mission can be played from the first to the last, in order, by doing what the objective says', () => {
    const book = new MissionBook(MISSIONS, defaultProgress()); const start = book.progress.money; let paid = 0;
    for (const m of [...STORY, ...RACES, ...DELIVERIES, ...COLLECTS, ...TIMES]) {
      const log = autoplay(book, m.id);
      expect(log[log.length - 1], m.id).toBe('done'); expect(log).not.toContain('failed'); expect(book.isDone(m.id)).toBe(true);
      paid += m.reward;
    }
    expect(book.progress.money).toBe(start + paid);
    expect(book.count()).toEqual([MISSIONS.length, MISSIONS.length]); expect(book.nextStory()).toBeNull();
  });
  it('a story chapter cannot be started before the one it follows', () => {
    const book = new MissionBook(MISSIONS, defaultProgress());
    expect(book.start('s02')).toBe(false); expect(book.nextStory()!.id).toBe('s01');
    autoplay(book, 's01'); expect(book.nextStory()!.id).toBe('s02'); expect(book.start('s02')).toBe(true);
    expect(book.start('r01'), 'one mission at a time').toBe(false);
  });
  it('fails when the time runs out, and the clock does not run during the opening dialogue', () => {
    const def: MissionDef = { id: 'x', kind: 'time', title: L('t'), brief: L('b'), giver: { x: 0, z: 0 }, reward: 100, timeLimit: 5, steps: [{ type: 'say', lines: [L('a'), L('b')] }, { type: 'goto', at: { x: 100, z: 0 }, text: L('go') }] };
    const run = new MissionRun(def), w = view();
    for (let t = 0; t < LINE_SEC * 2 - 0.2; t += 0.1) run.update(0.1, w);
    expect(run.status).toBe('active'); expect(run.time).toBe(0);
    let ev: string[] = []; for (let t = 0; t < 6; t += 0.1) ev.push(...run.update(0.1, w).map((e) => e.type));
    expect(run.status).toBe('failed'); expect(ev).toContain('failed');
  });
  it('checkpoints must be taken in order; collecting may be in any order', () => {
    const pts = [{ x: 10, z: 0 }, { x: 20, z: 0 }, { x: 30, z: 0 }];
    const cp = new MissionRun({ id: 'c', kind: 'race', title: L('t'), brief: L('b'), giver: pts[0], reward: 1, steps: [{ type: 'checkpoints', points: pts, r: 3, text: L('x') }] });
    cp.update(0.1, view({ x: 30 })); cp.update(0.1, view({ x: 20 })); expect(cp.objective()!.progress).toEqual([0, 3]); // wrong order: nothing counts
    for (const x of [10, 20, 30]) cp.update(0.1, view({ x })); expect(cp.status).toBe('done');
    const col = new MissionRun({ id: 'k', kind: 'collect', title: L('t'), brief: L('b'), giver: pts[0], reward: 1, steps: [{ type: 'collect', points: pts, r: 3, text: L('x') }] });
    for (const x of [30, 10, 20]) col.update(0.1, view({ x })); expect(col.status).toBe('done');
  });
  it('a step that asks for a vehicle (or for walking) does not count otherwise', () => {
    const mk = (extra: object) => new MissionRun({ id: 'v', kind: 'delivery', title: L('t'), brief: L('b'), giver: { x: 0, z: 0 }, reward: 1, steps: [{ type: 'goto', at: { x: 0, z: 0 }, text: L('x'), ...extra }] });
    const a = mk({ vehicle: 'bike' }); a.update(0.1, view({ vehicle: 'car' })); expect(a.status).toBe('active'); a.update(0.1, view({ vehicle: 'bike' })); expect(a.status).toBe('done');
    const b = mk({ foot: true }); b.update(0.1, view({ vehicle: 'car' })); expect(b.status).toBe('active'); b.update(0.1, view()); expect(b.status).toBe('done');
  });
  it('destroy steps count from when the step starts, not from the start of the game', () => {
    const run = new MissionRun({ id: 'd', kind: 'story', title: L('t'), brief: L('b'), giver: { x: 0, z: 0 }, reward: 1, steps: [{ type: 'destroy', what: 'signs', count: 2, text: L('x') }] });
    const w = view(); w.counters.signs = 50; run.update(0.1, w); expect(run.status).toBe('active'); expect(run.count(w)).toEqual([0, 2]);
    w.counters.signs = 51; run.update(0.1, w); expect(run.count(w)).toEqual([1, 2]); w.counters.signs = 52; run.update(0.1, w); expect(run.status).toBe('done');
  });
  it('defeat steps ask for their enemies once, then count the ones defeated since the step started', () => {
    const at = { x: 30, z: -40 };
    const run = new MissionRun({ id: 'e', kind: 'story', title: L('t'), brief: L('b'), giver: { x: 0, z: 0 }, reward: 1, steps: [{ type: 'defeat', count: 3, text: L('x'), spawn: { at, drones: 2, walkers: 1 } }] });
    const w = view(); w.counters.enemies = 7;
    expect(run.update(0.1, w)).toEqual([{ type: 'spawn', group: { at, drones: 2, walkers: 1 } }]);
    expect(run.objective()!.targets).toEqual([at]); expect(run.count(w)).toEqual([0, 3]);
    w.counters.enemies = 9; expect(run.update(0.1, w)).toEqual([]); expect(run.count(w)).toEqual([2, 3]); expect(run.status).toBe('active');
    w.counters.enemies = 12; run.update(0.1, w); expect(run.status).toBe('done');
  });
  it('a defeat step without a group spawns nothing and has no target', () => {
    const run = new MissionRun({ id: 'e2', kind: 'story', title: L('t'), brief: L('b'), giver: { x: 0, z: 0 }, reward: 1, steps: [{ type: 'defeat', count: 1, text: L('x') }] });
    const w = view(); expect(run.update(0.1, w)).toEqual([]); expect(run.objective()!.targets).toEqual([]);
    w.counters.enemies = 1; run.update(0.1, w); expect(run.status).toBe('done');
  });
  it('boss steps call the boss to its place and end when a boss is defeated', () => {
    const at = { x: -200, z: 120 };
    const book = new MissionBook([{ id: 'b', kind: 'story', title: L('t'), brief: L('b'), giver: { x: 0, z: 0 }, reward: 500, steps: [{ type: 'boss', boss: 'spider', at, text: L('x') }] }], defaultProgress());
    const w = view(), m0 = book.progress.money; w.counters.bosses = 2; w.counters.enemies = 40; book.start('b');
    expect(book.update(0.1, w)).toEqual([{ type: 'spawn', group: { at, boss: 'spider' } }]);
    expect(book.run!.objective()!.targets).toEqual([at]); expect(book.run!.count(w)).toBeNull();
    w.counters.enemies = 60; book.update(0.1, w); expect(book.run).not.toBeNull(); // ordinary robots do not count
    w.counters.bosses = 3; expect(book.update(0.1, w).map((e) => e.type)).toEqual(['done']); expect(book.progress.money).toBe(m0 + 500);
  });
  it('pays in full the first time, a share on replays, and keeps the best time', () => {
    const book = new MissionBook(MISSIONS, defaultProgress()), m = TIMES[0], m0 = book.progress.money;
    autoplay(book, m.id); expect(book.progress.money).toBe(m0 + m.reward);
    const t1 = book.progress.missions[m.id].best!; expect(t1).toBeGreaterThan(0);
    autoplay(book, m.id); expect(book.progress.money).toBe(m0 + m.reward + Math.round(m.reward * REPLAY_SHARE)); expect(book.progress.missions[m.id].done).toBe(2);
    expect(book.progress.missions[m.id].best).toBeLessThanOrEqual(t1);
  });
  it('aborting stops the mission without reward', () => {
    const book = new MissionBook(MISSIONS, defaultProgress()), m0 = book.progress.money; book.start('c01');
    expect(book.abort().map((e) => e.type)).toEqual(['failed']); expect(book.run).toBeNull(); expect(book.progress.money).toBe(m0); expect(book.isDone('c01')).toBe(false);
  });
});

describe('time limits', () => {
  // Nobody has played these with a stopwatch yet, so at least the arithmetic must hold: the distance along the streets
  // (straight lines at sea, plus a quarter), at a speed well under the vehicle's top speed, fits inside the limit with room to spare.
  // Top speeds in the game: car 36 m/s (56 boosted), bike 32 (50), boat 22 (34), on foot 14 (dash).
  const MODEST = { car: 22, bike: 20, boat: 14, foot: 9, tank: 12, heli: 30 }, BRISK = { car: 28, bike: 25, boat: 17, foot: 11, tank: 14, heli: 34 };
  type V = keyof typeof MODEST;
  function seconds(m: MissionDef, speed: Record<V, number>, route: (a: P, b: P) => P[], len: (p: P[]) => number): number {
    let at: P = m.giver, need = 0, veh: V = 'foot';
    for (const s of m.steps) {
      if (s.type === 'ride') { veh = s.vehicle; need += 8; continue; } // finding and boarding it
      if (s.type !== 'goto' && s.type !== 'collect' && s.type !== 'checkpoints') { if (s.type !== 'say') need += 30; continue; }
      const pts = s.type === 'goto' ? [s.at] : [...s.points];
      if (s.type === 'collect') pts.sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z)); // nearest first is good enough for an upper bound
      let dist = 0; for (const p of pts) { const sea = !onLand(p.x, p.z, 0) || !onLand(at.x, at.z, 0); dist += sea ? Math.hypot(p.x - at.x, p.z - at.z) * 1.25 : len([at, ...route(at, p), p]); at = p; }
      let v: V = s.vehicle ?? (s.foot ? 'foot' : veh);
      if (!s.vehicle && !s.foot && v === 'foot' && dist > 250) { v = 'car'; need += 10; veh = 'car'; } // a long way with no rule about how: anyone would take a car
      need += dist / speed[v];
    }
    return need;
  }
  it('story and delivery: done in three quarters of the limit at a modest speed. Races and time attacks: in 85% at a brisk one', async () => {
    const { route, routeLength } = await import('../../src/nav/route');
    let timed = 0;
    for (const m of MISSIONS) {
      if (m.timeLimit === undefined) continue; timed++;
      const tight = m.kind === 'race' || m.kind === 'time', need = seconds(m, tight ? BRISK : MODEST, route, routeLength);
      expect(need, `${m.id}: needs about ${Math.round(need)} s of ${m.timeLimit} s`).toBeLessThan(m.timeLimit * (tight ? 0.85 : 0.75));
      expect(need, `${m.id}: ${m.timeLimit} s is no limit at all (needs about ${Math.round(need)} s)`).toBeGreaterThan(m.timeLimit * 0.25);
    }
    expect(timed).toBeGreaterThanOrEqual(15);
  });
});
