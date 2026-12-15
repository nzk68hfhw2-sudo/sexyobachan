import { describe, expect, it } from 'vitest';
import { OUTFITS, PAINTS, SAFEHOUSES, TUNE_MAX, TUNE_PRICE, tuneEffect } from '../../src/game/catalog';
import { START_MONEY, Shop, defaultProgress, earn, fine, sanitizeProgress, spend } from '../../src/game/progress';

describe('progress', () => {
  it('a new game starts with a little money, the default outfit and the first safehouse', () => {
    const p = defaultProgress(); expect(p.money).toBe(START_MONEY); expect(p.outfits).toEqual(['default']); expect(p.safehouses).toEqual(['home']);
    expect(sanitizeProgress(undefined)).toEqual(p); expect(sanitizeProgress('x')).toEqual(p);
  });
  it('keeps valid data and drops what it does not know', () => {
    const p = sanitizeProgress({ money: 1234.9, missions: { s01: { done: 2, best: 31.5 }, bad: { done: 0 }, worse: 7 }, outfit: 'gold', outfits: ['gold', 'nonsense'], tune: { engine: 9, grip: -2, armor: 1, paint: 3 }, paints: [3, 99], safehouses: ['hills', 'moon'], travel: ['st_port'], tod: 2, weather: 'fog', dest: { x: 10, z: -20 } });
    expect(p.money).toBe(1234); expect(p.missions).toEqual({ s01: { done: 2, best: 31.5 } });
    expect(p.outfit).toBe('gold'); expect(p.outfits.sort()).toEqual(['default', 'gold']);
    expect(p.tune).toEqual({ engine: TUNE_MAX, grip: 0, armor: 1, paint: 3 }); expect(p.paints.sort()).toEqual([0, 3]);
    expect(p.safehouses.sort()).toEqual(['hills', 'home']); expect(p.travel.sort()).toEqual(['st_plaza', 'st_port']);
    expect(p.tod).toBe(2); expect(p.weather).toBe('fog'); expect(p.dest).toEqual({ x: 10, z: -20 });
  });
  it('an outfit that is worn but not owned falls back to the default', () => { expect(sanitizeProgress({ outfit: 'gold' }).outfit).toBe('default'); });
});

describe('shop', () => {
  it('sells an outfit once, then only changes into it', () => {
    const p = defaultProgress(); p.money = 2000; const o = OUTFITS.find((x) => x.id === 'aloha')!;
    expect(Shop.outfit(p, 'aloha')).toBe('ok'); expect(p.money).toBe(2000 - o.price); expect(p.outfit).toBe('aloha');
    expect(Shop.outfit(p, 'default')).toBe('ok'); expect(Shop.outfit(p, 'aloha')).toBe('ok'); expect(p.money).toBe(2000 - o.price); // no second charge
    expect(Shop.outfit(p, 'halo')).toBe('poor'); expect(p.outfit).toBe('aloha'); expect(Shop.outfit(p, 'nope')).toBe('unknown');
  });
  it('tuning goes up one level at a time, costs more each level, and stops at the top', () => {
    const p = defaultProgress(); p.money = TUNE_PRICE.reduce((a, b) => a + b, 0);
    for (let k = 0; k < TUNE_MAX; k++) expect(Shop.tune(p, 'engine')).toBe('ok');
    expect(p.money).toBe(0); expect(p.tune.engine).toBe(TUNE_MAX); expect(Shop.tune(p, 'engine')).toBe('max'); expect(Shop.tune(p, 'grip')).toBe('poor');
    expect(TUNE_PRICE[1]).toBeGreaterThan(TUNE_PRICE[0]); expect(TUNE_PRICE[2]).toBeGreaterThan(TUNE_PRICE[1]);
  });
  it('tuning makes the car better in the direction it says', () => {
    const a = tuneEffect({ engine: 0, grip: 0, armor: 0 }), b = tuneEffect({ engine: 3, grip: 3, armor: 3 });
    expect(a).toEqual({ speed: 1, accel: 1, grip: 1, ram: 1 }); expect(b.speed).toBeGreaterThan(1); expect(b.accel).toBeGreaterThan(1); expect(b.grip).toBeGreaterThan(1); expect(b.ram).toBeLessThan(1); expect(b.ram).toBeGreaterThan(0);
  });
  it('paint and safehouses: paid once; not enough money changes nothing', () => {
    const p = defaultProgress(); p.money = PAINTS[1].price;
    expect(Shop.paint(p, 1)).toBe('ok'); expect(p.tune.paint).toBe(1); expect(p.money).toBe(0); expect(Shop.paint(p, 0)).toBe('ok'); expect(Shop.paint(p, 1)).toBe('ok'); expect(p.money).toBe(0);
    expect(Shop.safehouse(p, 'port')).toBe('poor'); expect(p.safehouses).toEqual(['home']);
    p.money = SAFEHOUSES[1].price; expect(Shop.safehouse(p, 'port')).toBe('ok'); expect(Shop.safehouse(p, 'port')).toBe('owned'); expect(p.money).toBe(0);
  });
  it('spending needs the whole price: nothing is taken when the player is short', () => { const p = defaultProgress(); p.money = 150; expect(spend(p, 120)).toBe(true); expect(p.money).toBe(30); expect(spend(p, 120)).toBe(false); expect(p.money).toBe(30); expect(spend(p, -5)).toBe(true); expect(p.money).toBe(30); });
  it('fines never take more than the player has', () => { const p = defaultProgress(); p.money = 300; expect(fine(p, 1000)).toBe(300); expect(p.money).toBe(0); earn(p, 50.7); expect(p.money).toBe(50); });
});
