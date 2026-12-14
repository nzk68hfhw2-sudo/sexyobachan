import { describe, expect, it } from 'vitest';
import { ACTIONS, Bindings, deadzone, keyName, padName } from '../../src/input/bindings';

describe('bindings', () => {
  it('by default every key means itself', () => {
    const b = new Bindings();
    for (const a of ACTIONS) { expect(b.canonical(a.key)).toBe(a.key); expect(b.keyFor(a.id)).toBe(a.key); }
    expect(b.canonical('Digit3')).toBe('Digit3'); expect(b.canonical('ArrowUp')).toBe('ArrowUp');
  });
  it('defaults are unique: no two actions share a key or a gamepad button', () => {
    const keys = ACTIONS.map((a) => a.key), pads = ACTIONS.map((a) => a.pad).filter((p) => p >= 0);
    expect(new Set(keys).size).toBe(keys.length); expect(new Set(pads).size).toBe(pads.length);
    expect(new Set(ACTIONS.map((a) => a.id)).size).toBe(ACTIONS.length);
  });
  it('a rebound key produces the canonical code of its action; the old key goes dead', () => {
    const b = new Bindings(); b.rebindKey('jump', 'KeyJ');
    expect(b.canonical('KeyJ')).toBe('Space');
    expect(b.canonical('Space')).toBeNull();
    expect(b.keys).toEqual({ jump: 'KeyJ' });
  });
  it('binding a key that another action uses swaps the two', () => {
    const b = new Bindings(); b.rebindKey('jump', 'KeyE'); // E was "use"
    expect(b.keyFor('jump')).toBe('KeyE'); expect(b.keyFor('use')).toBe('Space');
    expect(b.canonical('KeyE')).toBe('Space'); expect(b.canonical('Space')).toBe('KeyE');
    for (const a of ACTIONS) expect(ACTIONS.filter((o) => b.keyFor(o.id) === b.keyFor(a.id)).length).toBe(1); // still one action per key
  });
  it('binding back to the default removes the override', () => {
    const b = new Bindings(); b.rebindKey('jump', 'KeyJ'); b.rebindKey('jump', 'Space');
    expect(b.keys).toEqual({}); expect(b.canonical('Space')).toBe('Space'); expect(b.canonical('KeyJ')).toBe('KeyJ');
  });
  it('gamepad buttons map to canonical codes, and swap the same way', () => {
    const b = new Bindings();
    expect(b.padCanonical(0)).toBe('Space'); expect(b.padCanonical(7)).toBe('KeyF'); expect(b.padCanonical(11)).toBeNull();
    b.rebindPad('fire', 0);
    expect(b.padCanonical(0)).toBe('KeyF'); expect(b.padCanonical(7)).toBe('Space');
  });
  it('restores from stored overrides, ignoring unknown actions; reset clears everything', () => {
    const b = new Bindings({ jump: 'KeyJ', nonsense: 'KeyZ', fire: 'KeyF' }, { fire: 2, nonsense: 3 });
    expect(b.keys).toEqual({ jump: 'KeyJ' }); expect(b.pad).toEqual({ fire: 2 });
    b.reset(); expect(b.keys).toEqual({}); expect(b.pad).toEqual({}); expect(b.canonical('Space')).toBe('Space');
  });
  it('names keys and buttons for the controls screen', () => {
    expect(keyName('KeyW', false)).toBe('W'); expect(keyName('Space', false)).toBe('スペース'); expect(keyName('Space', true)).toBe('Space'); expect(keyName('Digit1', true)).toBe('1');
    expect(padName(0)).toBe('A'); expect(padName(-1)).toBe('—'); expect(padName(20)).toBe('#20');
  });
  it('the dead zone removes stick drift and keeps the full range', () => {
    expect(deadzone(0.1)).toBe(0); expect(deadzone(-0.17)).toBe(0); expect(deadzone(1)).toBe(1); expect(deadzone(-1)).toBe(-1);
    expect(deadzone(0.59)).toBeCloseTo(0.5, 2);
  });
});
