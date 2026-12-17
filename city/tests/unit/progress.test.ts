import { describe, expect, it } from 'vitest';
import { CARS, OUTFITS, PAINTS, SAFEHOUSES, TUNE_MAX, TUNE_PRICE, tuneEffect } from '../../src/game/catalog';
import { ITEM_MAX, START_MONEY, Shop, bankMove, defaultProgress, earn, fine, sanitizeProgress, spend } from '../../src/game/progress';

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

// The bank account and the pockets came with the shops you can walk into. Saves written before that have neither field.
describe('bank and carried items', () => {
  it('a new game has an empty account and empty pockets', () => { const p = defaultProgress(); expect(p.bank).toBe(0); expect(p.items).toEqual({ snack: 0, kit: 0 }); });
  it('progress saved before the shops existed loads with an empty account and empty pockets, and keeps everything else', () => {
    const old = { money: 4321, missions: { s01: { done: 1 } }, outfit: 'suit', outfits: ['default', 'suit'], tune: { engine: 2, grip: 0, armor: 1, paint: 0 }, paints: [0], safehouses: ['home', 'port'], travel: ['st_plaza'], tod: 1, weather: 'rain', dest: null, ending: true };
    const p = sanitizeProgress(JSON.parse(JSON.stringify(old)));
    expect(p.bank).toBe(0); expect(p.items).toEqual({ snack: 0, kit: 0 });
    expect(p).toMatchObject(old);
  });
  it('keeps a valid account and valid pockets, and repairs wrong ones', () => {
    expect(sanitizeProgress({ bank: 25000.7, items: { snack: 3, kit: 1 } })).toMatchObject({ bank: 25000, items: { snack: 3, kit: 1 } });
    expect(sanitizeProgress({ bank: -5, items: { snack: 99, kit: -1 } })).toMatchObject({ bank: 0, items: { snack: ITEM_MAX.snack, kit: 0 } });
    expect(sanitizeProgress({ bank: 'lots', items: [1, 2] })).toMatchObject({ bank: 0, items: { snack: 0, kit: 0 } });
    expect(sanitizeProgress({ items: { snack: 'two' } }).items).toEqual({ snack: 0, kit: 0 });
  });
  it('money goes in and comes out, never more than there is', () => {
    const p = defaultProgress(); p.money = 5000;
    expect(bankMove(p, 1000)).toBe(1000); expect(p).toMatchObject({ money: 4000, bank: 1000 });
    expect(bankMove(p, 9999)).toBe(4000); expect(p).toMatchObject({ money: 0, bank: 5000 });
    expect(bankMove(p, -1500)).toBe(-1500); expect(p).toMatchObject({ money: 1500, bank: 3500 });
    expect(bankMove(p, -1e9)).toBe(-3500); expect(p).toMatchObject({ money: 5000, bank: 0 });
    expect(bankMove(p, 0)).toBe(0);
  });
  it('fines and hospital fees take from the pocket only', () => {
    const p = defaultProgress(); p.money = 300; p.bank = 8000;
    expect(fine(p, 1000)).toBe(300); expect(p).toMatchObject({ money: 0, bank: 8000 });
    expect(spend(p, 100)).toBe(false); expect(p.bank).toBe(8000);
  });
});

// The car dealer: several cars, one in use; each keeps its own tuning and paint. Saves written before it have none of the three fields.
describe('cars from the dealer', () => {
  it('a new game owns the custom car only, in use, with nothing put away', () => {
    const p = defaultProgress(); expect(p.car).toBe('my'); expect(p.cars).toEqual(['my']); expect(p.carTunes).toEqual({});
  });
  it('old progress without the fields reads as the custom car, its tuning kept', () => {
    const p = sanitizeProgress({ money: 5000, tune: { engine: 2, grip: 1, armor: 0, paint: 1 }, paints: [0, 1] });
    expect(p).toMatchObject({ car: 'my', cars: ['my'], carTunes: {}, tune: { engine: 2, grip: 1, armor: 0, paint: 1 } });
  });
  it('keeps what is valid and drops the rest', () => {
    const p = sanitizeProgress({ car: 'sports', cars: ['sports', 'rocket', 7, 'kei'], paints: [0, 2], carTunes: { my: { engine: 9, grip: 1, armor: -3, paint: 2 }, kei: { paint: 5 }, sports: { engine: 1 }, rocket: { engine: 1 } } });
    expect(p.cars).toEqual(['my', 'sports', 'kei']); expect(p.car).toBe('sports');
    expect(p.carTunes).toEqual({ my: { engine: TUNE_MAX, grip: 1, armor: 0, paint: 2 }, kei: { engine: 0, grip: 0, armor: 0, paint: 0 } }); // (the car in use keeps its own in `tune`; paint 5 is not owned)
    expect(sanitizeProgress({ car: 'truck', cars: ['my'] }).car).toBe('my'); // a car not owned cannot be in use
    expect(sanitizeProgress({ cars: 'all', carTunes: [1] })).toMatchObject({ car: 'my', cars: ['my'], carTunes: {} });
  });
  it('buys a car once, for its price', () => {
    const p = defaultProgress(), c = CARS.find((x) => x.id === 'sedan')!; p.money = c.price + 10;
    expect(Shop.car(p, 'sedan')).toBe('ok'); expect(p.money).toBe(10); expect(p.cars).toEqual(['my', 'sedan']); expect(p.car).toBe('my');
    expect(Shop.car(p, 'sedan')).toBe('owned'); expect(Shop.car(p, 'sports')).toBe('poor'); expect(Shop.car(p, 'boat')).toBe('unknown'); expect(p.money).toBe(10);
  });
  it('switching cars puts away the tuning and paint of one and brings out those of the other', () => {
    const p = defaultProgress(); p.money = 1e6; p.paints = [0, 1, 2];
    Shop.tune(p, 'engine'); Shop.paint(p, 1); expect(p.tune).toEqual({ engine: 1, grip: 0, armor: 0, paint: 1 });
    Shop.car(p, 'suv'); expect(Shop.useCar(p, 'suv')).toBe('ok');
    expect(p.car).toBe('suv'); expect(p.tune).toEqual({ engine: 0, grip: 0, armor: 0, paint: 0 }); expect(p.carTunes).toEqual({ my: { engine: 1, grip: 0, armor: 0, paint: 1 } });
    Shop.tune(p, 'grip'); Shop.paint(p, 2);
    expect(Shop.useCar(p, 'my')).toBe('ok'); expect(p.tune).toEqual({ engine: 1, grip: 0, armor: 0, paint: 1 }); expect(p.carTunes).toEqual({ suv: { engine: 0, grip: 1, armor: 0, paint: 2 } });
    expect(Shop.useCar(p, 'truck')).toBe('unknown'); expect(p.car).toBe('my');
    expect(sanitizeProgress(JSON.parse(JSON.stringify(p)))).toEqual(p); // and it survives the save file
  });
  it('the kind of car changes how it drives; the tuning still adds on top', () => {
    const t0 = { engine: 0, grip: 0, armor: 0 };
    expect(tuneEffect(t0)).toEqual(tuneEffect(t0, 'my'));
    expect(tuneEffect(t0, 'sports').speed).toBeGreaterThan(tuneEffect(t0, 'truck').speed);
    expect(tuneEffect(t0, 'truck').ram).toBeLessThan(tuneEffect(t0, 'kei').ram);
    expect(tuneEffect({ engine: 2, grip: 0, armor: 0 }, 'sedan').speed).toBeCloseTo(1.2 * 0.96);
    expect(tuneEffect(t0, 'nonsense')).toEqual(tuneEffect(t0, 'my'));
  });
});
