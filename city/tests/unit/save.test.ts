import { describe, expect, it } from 'vitest';
import { SAVE_VERSION, SaveStore, memoryStorage, migrate, parseSave, type Save } from '../../src/save/save';
import { defaultProgress } from '../../src/game/progress';

/** Saves exactly as versions 0.38 (format v1) and 0.39 (format v2) wrote them. Kept as literal text: old players have these on disk. */
const V1_TEXT = '{"v":1,"app":"0.38.0","savedAt":1800000000000,"playSec":123,"name":"サバイバー","char":"B","player":{"x":12.5,"y":0.25,"z":-40,"facing":1.2},"cam":{"yaw":0.3,"pitch":0.28},"stars":3,"chaos":4200,"heat":2.5}';
const V2_TEXT = '{"v":2,"app":"0.39.0","savedAt":1800000000000,"playSec":123,"name":"サバイバー","char":"B","player":{"x":12.5,"y":0.25,"z":-40,"facing":1.2},"cam":{"yaw":0.3,"pitch":0.28},"stars":3,"chaos":4200,"heat":2.5,"prog":{"money":9999,"missions":{"s01":{"done":1}},"outfit":"default","outfits":["default"],"tune":{"engine":0,"grip":0,"armor":0,"paint":0},"paints":[0],"safehouses":["home"],"travel":["st_plaza"],"tod":0,"weather":"clear","dest":null}}';

const good = (over: Partial<Save> = {}): Save => ({
  v: 3, prog: defaultProgress(), app: '0.40.0', savedAt: 1_800_000_000_000, playSec: 123, name: 'サバイバー', char: 'A',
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

describe('saves from older formats (v1: game 0.38, v2: game 0.39)', () => {
  it('the current format is v3', () => { expect(SAVE_VERSION).toBe(3); });
  it('an old save is not read, and reading it does not throw', () => {
    for (const text of [V1_TEXT, V2_TEXT]) {
      expect(() => parseSave(text)).not.toThrow();
      expect(parseSave(text)).toBeNull();
      expect(migrate(JSON.parse(text))).toBeNull();
    }
  });
  it('a slot holding an old save counts as empty: nothing to continue from, so a new game starts', () => {
    const st = new SaveStore(memoryStorage({ gc_save_1: V2_TEXT, gc_save_1_bak: V1_TEXT, gc_save_auto: V1_TEXT }));
    expect(st.latest()).toBeNull();
    expect(st.read('1')).toBeNull(); expect(st.read('auto')).toBeNull();
    for (const i of st.list()) expect(i).toMatchObject({ save: null, unreadable: false });
  });
  it('saving over an old save works without force, and the old text does not become the backup', () => {
    const kv = memoryStorage({ gc_save_auto: V2_TEXT, gc_save_1: V1_TEXT, gc_save_1_bak: V1_TEXT }); const st = new SaveStore(kv);
    expect(st.write('auto', good({ chaos: 7 }))).toBe(true); expect(st.read('auto')!.chaos).toBe(7); expect(kv.get('gc_save_auto_bak')).toBeNull();
    expect(st.write('1', good({ chaos: 8 }))).toBe(true); expect(st.read('1')!.chaos).toBe(8);
    kv.set('gc_save_1', '{"cut off'); expect(st.read('1')).toBeNull(); // the v1 backup is never read back
  });
  it('a save stores progress; damaged progress falls back field by field instead of losing the save', () => {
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

// Shops you can walk into added a bank account and carried items to the progress. The save format stayed v3.
describe('saves written before the bank and the carried items existed', () => {
  // exactly what 0.40 wrote (no "bank", no "items")
  const OLD_V3 = '{"v":3,"app":"0.40.0","savedAt":1800000000000,"playSec":900,"name":"サバイバー","char":"B","player":{"x":12.5,"y":0.25,"z":-40,"facing":1.2},"cam":{"yaw":0.3,"pitch":0.28},"stars":7,"chaos":4200,"heat":0,"prog":{"money":12345,"missions":{"s01":{"done":1}},"outfit":"suit","outfits":["default","suit"],"tune":{"engine":1,"grip":0,"armor":0,"paint":0},"paints":[0],"safehouses":["home"],"travel":["st_plaza"],"tod":2,"weather":"clear","dest":null,"ending":false}}';
  it('still load, in every slot, with an empty account and empty pockets', () => {
    const kv = memoryStorage({ gc_save_auto: OLD_V3, gc_save_1: OLD_V3, gc_save_2: OLD_V3, gc_save_3: OLD_V3 }), store = new SaveStore(kv);
    for (const info of store.list()) {
      expect(info.unreadable, info.slot).toBe(false);
      expect(info.save, info.slot).toMatchObject({ v: 3, stars: 7, char: 'B', prog: { money: 12345, outfit: 'suit', missions: { s01: { done: 1 } }, bank: 0, items: { snack: 0, kit: 0 } } });
    }
  });
  it('the new fields are written and read back', () => {
    const store = new SaveStore(memoryStorage()), s = parseSave(OLD_V3)!;
    s.prog.bank = 50_000; s.prog.items = { snack: 2, kit: 1 };
    expect(store.write('1', s)).toBe(true);
    expect(store.read('1')!.prog).toMatchObject({ money: 12345, bank: 50_000, items: { snack: 2, kit: 1 } });
  });
});

// The car dealer added the cars owned, the car in use and the tuning of the cars put away. The save format stayed v3.
describe('saves written before the car dealer existed', () => {
  // exactly what the build before it wrote (bank and items, no cars)
  const OLD_V3 = '{"v":3,"app":"0.40.0","savedAt":1800000000000,"playSec":900,"name":"サバイバー","char":"A","player":{"x":12.5,"y":0.25,"z":-40,"facing":1.2},"cam":{"yaw":0.3,"pitch":0.28},"stars":7,"chaos":4200,"heat":0,"prog":{"money":12345,"missions":{"s01":{"done":1}},"outfit":"default","outfits":["default"],"tune":{"engine":2,"grip":1,"armor":3,"paint":1},"paints":[0,1],"safehouses":["home"],"travel":["st_plaza"],"tod":2,"weather":"clear","dest":null,"ending":false,"bank":800,"items":{"snack":1,"kit":0}}}';
  it('still load, in every slot: the custom car in use, with its tuning and paint as they were', () => {
    const kv = memoryStorage({ gc_save_auto: OLD_V3, gc_save_1: OLD_V3, gc_save_2: OLD_V3, gc_save_3: OLD_V3 }), store = new SaveStore(kv);
    for (const info of store.list()) {
      expect(info.unreadable, info.slot).toBe(false);
      expect(info.save, info.slot).toMatchObject({ v: 3, prog: { money: 12345, bank: 800, car: 'my', cars: ['my'], carTunes: {}, tune: { engine: 2, grip: 1, armor: 3, paint: 1 } } });
    }
  });
  it('the new fields are written and read back', () => {
    const store = new SaveStore(memoryStorage()), s = parseSave(OLD_V3)!;
    s.prog.cars.push('sports', 'van'); s.prog.carTunes = { my: { ...s.prog.tune } }; s.prog.car = 'sports'; s.prog.tune = { engine: 1, grip: 0, armor: 0, paint: 0 };
    expect(store.write('2', s)).toBe(true);
    expect(store.read('2')!.prog).toMatchObject({ car: 'sports', cars: ['my', 'sports', 'van'], carTunes: { my: { engine: 2, grip: 1, armor: 3, paint: 1 } }, tune: { engine: 1, grip: 0, armor: 0, paint: 0 } });
  });
});
