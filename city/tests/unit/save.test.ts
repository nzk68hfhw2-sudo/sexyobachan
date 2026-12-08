import { describe, expect, it } from 'vitest';
import { SAVE_VERSION, SaveStore, memoryStorage, migrate, parseSave, type Save } from '../../src/save/save';

const good = (over: Partial<Save> = {}): Save => ({
  v: 1, app: '0.38.0', savedAt: 1_800_000_000_000, playSec: 123, name: 'サバイバー', char: 'A',
  player: { x: 12.5, y: 0.25, z: -40, facing: 1.2 }, cam: { yaw: 0.3, pitch: 0.28 }, stars: 3, chaos: 4200, heat: 2.5, ...over,
});

describe('parseSave / migrate', () => {
  it('accepts a valid v1 save and normalises it', () => {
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
