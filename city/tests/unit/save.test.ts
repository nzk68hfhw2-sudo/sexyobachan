import { describe, expect, it } from 'vitest';
import { SAVE_VERSION, SaveStore, memoryStorage, migrate, parseSave, type Save } from '../../src/save/save';
import { START_MONEY, defaultProgress } from '../../src/game/progress';

/** A save exactly as version 0.38 (format v1) wrote it. Kept as literal text: old players have this on disk. */
const V1_TEXT = '{"v":1,"app":"0.38.0","savedAt":1800000000000,"playSec":123,"name":"サバイバー","char":"B","player":{"x":12.5,"y":0.25,"z":-40,"facing":1.2},"cam":{"yaw":0.3,"pitch":0.28},"stars":3,"chaos":4200,"heat":2.5}';

const good = (over: Partial<Save> = {}): Save => ({
  v: 2, prog: defaultProgress(), app: '0.39.0', savedAt: 1_800_000_000_000, playSec: 123, name: 'サバイバー', char: 'A',
  player: { x: 12.5, y: 0.25, z: -40, facing: 1.2 }, cam: { yaw: 0.3, pitch: 0.28 }, stars: 3, chaos: 4200, heat: 2.5, ...over,
});

describe('parseSave / migrate', () => {
  it('accepts a valid save and normalises it', () => {
    const s = parseSave(JSON.stringify(good()));
    expect(s).not.toBeNull();
    expect(s!.stars).toBe(3);
    expect(s!.player).toEqual({ x: 12.5, y: 0.25, z: -40, facing: 1.2 });
  });
  it('keeps a star count of zero', () => { expect(migrate(good({ stars: 0 }))!.stars).toBe(0); });
  it('rejects garbage without throwing', () => {
    for (const t of [null, '', 'not json', '[]', '{}', '{"v":1}', '42', '{"v":"1"}']) expect(parseSave(t)).toBeNull();
  });
  it('rejects non-finite and out-of-world numbers', () => {
    expect(migrate({ ...good(), player: { x: Number.NaN, y: 0, z: 0, facing: 0 } })).toBeNull();
    expect(migrate({ ...good(), player: { x: 99999, y: 0, z: 0, facing: 0 } })).toBeNull();
    expect(migrate({ ...good(), chaos: -1 })).toBeNull();
    expect(migrate({ ...good(), stars: 1.5 })).toBeNull();
    expect(migrate({ ...good(), stars: -1 })).toBeNull();
    expect(migrate({ ...good(), stars: [1] })).toBeNull();
  });
  it('refuses a save written by a newer version', () => { expect(migrate({ ...good(), v: SAVE_VERSION + 1 })).toBeNull(); });
  it('falls back to safe values for cosmetic fields', () => {
    const s = migrate({ ...good(), name: 5, char: 'Z', app: null })!;
    expect(s.name).toBe(''); expect(s.char).toBe('A'); expect(s.app).toBe('');
  });
});

describe('migration from format v1 (game 0.38 and older)', () => {
  it('the current format is v2', () => { expect(SAVE_VERSION).toBe(2); });
  it('keeps everything the old save had, and starts the story from the beginning', () => {
    const s = parseSave(V1_TEXT)!;
    expect(s).not.toBeNull(); expect(s.v).toBe(2);
    expect(s).toMatchObject({ app: '0.38.0', savedAt: 1800000000000, playSec: 123, name: 'サバイバー', char: 'B', player: { x: 12.5, y: 0.25, z: -40, facing: 1.2 }, cam: { yaw: 0.3, pitch: 0.28 }, stars: 3, chaos: 4200, heat: 2.5 });
    expect(s.prog).toEqual(defaultProgress()); expect(s.prog.money).toBe(START_MONEY); expect(s.prog.missions).toEqual({});
  });
  it('an old save in a slot loads, and saving over it keeps the old copy as the backup', () => {
    const kv = memoryStorage({ gc_save_1: V1_TEXT, gc_save_auto: V1_TEXT }); const st = new SaveStore(kv);
    expect(st.list().filter((i) => i.save).map((i) => i.slot)).toEqual(['auto', '1']); expect(st.info('1').unreadable).toBe(false);
    const cur = st.read('1')!; cur.prog.money = 9999; cur.prog.missions.s01 = { done: 1 };
    expect(st.write('1', cur)).toBe(true);
    expect(st.read('1')!.prog.money).toBe(9999); expect(st.read('1')!.prog.missions).toEqual({ s01: { done: 1 } });
    expect(kv.get('gc_save_1_bak')).toBe(V1_TEXT); // untouched: a damaged new copy falls back to it
    kv.set('gc_save_1', '{"cut off'); expect(st.read('1')!.stars).toBe(3);
  });
  it('a damaged v1 save is still rejected, not half-read', () => {
    expect(parseSave(V1_TEXT.replace('"stars":3', '"stars":-3'))).toBeNull();
    expect(parseSave(V1_TEXT.replace('"x":12.5', '"x":null'))).toBeNull();
  });
  it('v2 stores progress; damaged progress falls back field by field instead of losing the save', () => {
    const p = defaultProgress(); p.money = 4321; p.missions = { s01: { done: 1 }, r01: { done: 3, best: 41.2 } }; p.outfits = ['default', 'aloha']; p.outfit = 'aloha';
    const back = parseSave(JSON.stringify(good({ prog: p })))!; expect(back.prog).toEqual(p);
    const odd = migrate({ ...good(), prog: { money: 'lots', missions: null, outfit: 'aloha' } })!;
    expect(odd).not.toBeNull(); expect(odd.prog).toEqual(defaultProgress()); expect(odd.stars).toBe(3);
    expect(migrate({ ...good(), prog: undefined })!.prog).toEqual(defaultProgress());
  });
});

describe('SaveStore', () => {
  it('round-trips a slot', () => {
    const st = new SaveStore(memoryStorage());
    expect(st.read('1')).toBeNull();
    expect(st.write('1', good())).toBe(true);
    expect(st.read('1')!.chaos).toBe(4200);
    expect(st.list().filter((i) => i.save).map((i) => i.slot)).toEqual(['1']);
  });
  it('finds the most recent save across slots', () => {
    const st = new SaveStore(memoryStorage());
    st.write('2', good({ savedAt: 100 })); st.write('auto', good({ savedAt: 300 })); st.write('3', good({ savedAt: 200 }));
    expect(st.latest()!.slot).toBe('auto');
  });
  it('keeps the previous copy and recovers from a damaged main copy', () => {
    const kv = memoryStorage(); const st = new SaveStore(kv);
    st.write('1', good({ chaos: 1 })); st.write('1', good({ chaos: 2 }));
    expect(st.read('1')!.chaos).toBe(2);
    kv.set('gc_save_1', '{"broken":'); // e.g. the write was cut off
    expect(st.read('1')!.chaos).toBe(1);
    expect(st.info('1').unreadable).toBe(false);
  });
  it('does not silently overwrite data it cannot read', () => {
    const kv = memoryStorage({ gc_save_2: JSON.stringify({ ...good(), v: SAVE_VERSION + 1 }) }); const st = new SaveStore(kv);
    expect(st.info('2')).toMatchObject({ save: null, unreadable: true });
    expect(st.write('2', good())).toBe(false);
    expect(kv.get('gc_save_2')).toContain(`"v":${SAVE_VERSION + 1}`);
    expect(st.write('2', good(), true)).toBe(true);
  });
  it('reports failure when storage refuses the write', () => {
    const kv = memoryStorage(); kv.set = () => false;
    expect(new SaveStore(kv).write('1', good())).toBe(false);
  });
  it('refuses to store an invalid save', () => { expect(new SaveStore(memoryStorage()).write('1', { ...good(), heat: Number.POSITIVE_INFINITY })).toBe(false); });
  it('remove clears both copies', () => {
    const kv = memoryStorage(); const st = new SaveStore(kv);
    st.write('3', good()); st.write('3', good()); st.remove('3');
    expect(kv.data.size).toBe(0);
  });
});
