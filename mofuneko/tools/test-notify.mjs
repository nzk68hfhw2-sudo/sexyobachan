// node --test tools/test-notify.mjs — notification timing rules
import test from 'node:test';
import assert from 'node:assert/strict';
import { decide } from '../src/notify.js';

// 2026-12-07 12:00 JST
const NOON = Date.UTC(2026, 11, 7, 3, 0);
const H = 3600000;
const row = (save, extra = {}) => ({
  id: 'a'.repeat(32), tz: 'Asia/Tokyo', last_seen: NOON - 2 * H, notif_day: null, notif_count: 0, notif_last: 0, notif_state: null, prefs: null,
  save: JSON.stringify({ cat: { name: 'もち', personality: 'amae' }, stats: { hunger: 80, mood: 80, energy: 80, fluff: 80 }, lastTick: NOON - 2 * H, lastFeedAt: NOON - 3 * H, lastSeen: NOON - 2 * H, ...save }),
  ...extra,
});

test('nothing to say when the cat is fine', () => assert.equal(decide(row({}), NOON), null));
test('walk return comes first', () => {
  const d = decide(row({ walk: { id: 'mid', endAt: NOON - 60000 }, stats: { hunger: 10, mood: 50, energy: 50, fluff: 50 } }), NOON);
  assert.equal(d.type, 'walk');
});
test('hungry once per meal', () => {
  const r = row({ stats: { hunger: 20, mood: 80, energy: 80, fluff: 80 } });
  const d = decide(r, NOON);
  assert.equal(d.type, 'hungry');
  assert.equal(decide({ ...r, notif_state: JSON.stringify(d.state) }, NOON), null);
});
test('hunger computed from elapsed time since last save', () => {
  const r = row({ stats: { hunger: 50, mood: 80, energy: 80, fluff: 80 }, lastTick: NOON - 8 * H }, { last_seen: NOON - 8 * H });
  assert.equal(decide(r, NOON)?.type, 'hungry');
});
test('quiet hours 23:00-7:00 local time', () => {
  const r = row({ stats: { hunger: 10, mood: 80, energy: 80, fluff: 80 } });
  assert.equal(decide(r, Date.UTC(2026, 11, 7, 14, 30)), null); // 23:30 JST
  assert.equal(decide(r, Date.UTC(2026, 11, 6, 21, 59)), null); // 6:59 JST
  assert.equal(decide({ ...r, tz: 'America/New_York' }, Date.UTC(2026, 11, 7, 14, 30))?.type, 'hungry'); // 9:30 in NY
});
test('daily cap and min gap', () => {
  const r = row({ stats: { hunger: 10, mood: 80, energy: 80, fluff: 80 } });
  assert.equal(decide({ ...r, notif_day: '2026-12-07', notif_count: 4 }, NOON, 4), null);
  assert.equal(decide({ ...r, notif_day: '2026-12-06', notif_count: 4 }, NOON, 4)?.type, 'hungry');
  assert.equal(decide({ ...r, notif_last: NOON - 10 * 60000 }, NOON), null);
});
test('respects per-type prefs and recent app use', () => {
  const r = row({ stats: { hunger: 10, mood: 80, energy: 80, fluff: 80 } });
  assert.equal(decide({ ...r, prefs: JSON.stringify({ hungry: false }) }, NOON), null);
  assert.equal(decide({ ...r, last_seen: NOON - 60000 }, NOON), null);
});
test('lonely after a day away, morning greeting at 8', () => {
  const away = row({ lastTick: NOON - 30 * H, lastSeen: NOON - 30 * H, lastFeedAt: NOON - 30 * H, stats: { hunger: 100, mood: 80, energy: 80, fluff: 80 } }, { last_seen: NOON - 30 * H, prefs: JSON.stringify({ hungry: false }) });
  assert.equal(decide(away, NOON)?.type, 'lonely');
  const m = row({}, { last_seen: Date.UTC(2026, 11, 6, 13, 0) }); // seen yesterday 22:00 JST
  const at8 = Date.UTC(2026, 11, 6, 23, 10); // 8:10 JST
  const d = decide({ ...m, save: JSON.stringify({ ...JSON.parse(m.save), lastSeen: Date.UTC(2026, 11, 6, 13, 0), lastTick: Date.UTC(2026, 11, 6, 13, 0), lastFeedAt: Date.UTC(2026, 11, 6, 12, 0), stats: { hunger: 100, mood: 80, energy: 80, fluff: 80 } }) }, at8);
  assert.equal(d?.type, 'morning');
});
