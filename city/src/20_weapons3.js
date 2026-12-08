// =====================================================================
// MORE CHAOS WEAPONS — car cannon (fires traffic) and the building sprouter (anti-destruction)
// =====================================================================
import './19_sausage.js'; // load order: the previous file first
import { GUNS, forRectsNear, player, spark, toast, whoosh } from './main.js';
import { growing, pickNow, rectAt, ruins, rumble, setShake, shake, world } from './10_destroy.js';
import { cars } from './11_cars.js';
import { EVENTS, addChaos } from './13_chaos.js';
import { buildGunMesh } from './16_weapons2.js';
const SPROUT_LINES = ['にょき', 'ビル「呼んだ？」', '建築確認、省略', '育ちざかり', 'ビルが反抗期（上方向）', '固定資産税が伸びています', '日照権が死にました'];
export function growRect(r, mul) {
  if (!r || r.tower || r.dead || r.growing || !r.acc) return false;
  const f0 = r.f || 1, H0 = (r.h - r.base) / f0, f1 = Math.min(f0 * mul, Math.max(f0, 300 / H0));
  if (f1 < f0 * 1.05) return false;
  if (player.roof === r) { player.pos.y = r.base + (player.pos.y - r.base) * f1 / f0 + 0.05; world.roofLift++; } // whoever is standing on it goes up with it
  r.f = f1; r.h = r.base + H0 * f1; r.growing = true; growing.push({ r, t: 0, f0 }); return true;
}
function sproutAt(q) {
  let n = 0;
  // rubble nearby comes back immediately, and too tall
  for (const u of ruins) { const r = u.r; if (Math.hypot((r.x0 + r.x1) / 2 - q.x, (r.z0 + r.z1) / 2 - q.z) < 34) { u.t = Math.random() * 0.5; u.boost = true; n++; } }
  // a standing building just keeps going up
  if (growRect(rectAt(q.x, Math.max(0.5, q.y - 0.5), q.z, 1.2), 1.6)) n++;
  spark(q, 5, 0x6aff9a, 0.5);
  world.sprout += n;
  if (n) { addChaos(90 * n, pickNow(SPROUT_LINES)); whoosh(); } else toast('生やすものがない（更地は更地）');
}
export function launchCar(mz, dir) {
  let best = null, bd = 0;
  for (let k = 0; k < 40; k++) { // borrow one from traffic, preferably far away so nobody notices
    const c = cars[Math.floor(Math.random() * cars.length)];
    if (c.mode !== 0) continue;
    const d = Math.hypot(c.x - player.pos.x, c.z - player.pos.z); if (d > bd) { bd = d; best = c; }
  }
  if (!best) { toast('車が品切れです（全部飛んでる）'); return; }
  const c = best; c.mode = 2; c.shell = true; c.burnt = false;
  c.x = mz.x + dir.x * 3.2; c.y = Math.max(0.6, mz.y - 0.6 + dir.y * 3.2); c.z = mz.z + dir.z * 3.2;
  c.vx = dir.x * 62; c.vy = dir.y * 62 + 5; c.vz = dir.z * 62; c.yaw = Math.atan2(dir.x, dir.z); c.rx = c.rz = 0; c.wx = 9; c.wz = 0; c.wy = 0;
  world.carShot++; addChaos(20); setShake(Math.max(shake, 0.25));
}
{
  const add = [
    { n: '車射出砲', rate: 0.5, auto: true, speed: 1, spread: 0, pel: 1, snd: [70, 0.5, 0.9], c: 0xffc040, dmg: 0,
      parts: [[.26, .26, .8, 0, .12, .25, 3], [.34, .34, .1, 0, .12, .66, 0xffc040], [.3, .08, .3, 0, .28, .0, 2], [.05, .14, .06, 0, -.05, .0, 1]], muz: .75,
      shoot(mz, dir) { launchCar(mz, dir); } },
    { n: 'ビル生やし銃', rate: 0.45, auto: false, speed: 80, spread: 0, pel: 1, plasma: true, snd: [520, 0.3, 0.0], c: 0x6aff9a, dmg: 0,
      parts: [[.1, .1, .5, 0, .06, .12, 0], [.06, .22, .06, 0, .2, .3, 0x6aff9a], [.14, .14, .14, 0, .34, .3, 0x6aff9a], [.05, .12, .06, 0, -.05, .0, 1]], muz: .5,
      onHit(q) { sproutAt(q); } },
  ];
  for (const g of add) { buildGunMesh(g); GUNS.push(g); }
}
EVENTS.push({ n: '建築ラッシュ（無許可）', s: 'ビルもがれきも、伸びます。理由はない', d: 10, on() { for (const u of ruins) { u.t = Math.random() * 4; u.boost = true; } forRectsNear(player.pos.x, player.pos.z, (r) => { if (Math.random() < 0.3) growRect(r, 1.3 + Math.random() * 0.9); }); rumble(0.5); }, off() {} });
