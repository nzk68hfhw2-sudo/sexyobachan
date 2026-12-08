// =====================================================================
// GIANT MODE — a star (or an event) makes the player enormous for a while. Walking becomes a disaster.
// =====================================================================
import './25_week.js'; // load order: the previous file first
import { forRectsNear, player, state, toast, whoosh } from './main.js';
import { damage, hurtList, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { cars, drive, explodeCar } from './11_cars.js';
import { flingNpc, npcs } from './12_npc.js';
import { EVENTS, banner } from './13_chaos.js';
import { chairs, flingChair } from './15_chairs.js';
import { ufo } from './18_ufo.js';
import { flingSausage, sausages } from './19_sausage.js';
import { ACH } from './21_ach.js';
world.stomp = 0;
export let giantS = 1, giantT = 0, stepT = 0;
export function setGiantT(v) { return (giantT = v); } // giantT is assigned from other files
const GIANT_MAX = 7;
export function starPower() { if (giantT <= 0) banner('★の力で巨大化', '歩くだけで災害です（約9秒）'); giantT = Math.max(giantT, 9); whoosh(); }
export function updateGiant(dt) {
  if (giantT > 0) { giantT -= dt; if (giantT <= 0) toast('元のサイズに戻りました（気持ちは大きいまま）'); }
  const tgt = giantT > 0 ? GIANT_MAX : 1;
  giantS += (tgt - giantS) * Math.min(1, dt * (tgt > giantS ? 2.2 : 3.5)); if (Math.abs(giantS - tgt) < 0.01) giantS = tgt;
  player.group.scale.setScalar(giantS);
  if (giantS < 2 || ufo.ride || drive.car || state !== 'play') return;
  const v = Math.hypot(player.vel.x, player.vel.z), px = player.pos.x, pz = player.pos.z, r = 0.55 * giantS;
  if (player.pos.y > giantS * 2) return; // mid-jump: nothing underfoot
  const dx = Math.sin(player.facing), dz = Math.cos(player.facing);
  for (const n of npcs) if (n.st === 0 && Math.abs(n.x - px) < r && Math.abs(n.z - pz) < r) flingNpc(n, dx * (6 + v) + rr2(-4, 4), 9 + Math.random() * 9, dz * (6 + v) + rr2(-4, 4));
  for (const c of cars) if ((c.mode === 0 || c.mode === 3) && Math.abs(c.x - px) < r + 1.4 && Math.abs(c.z - pz) < r + 1.4) explodeCar(c, dx * 12, dz * 12);
  for (const c of chairs) if (c.st !== 1 && Math.hypot(c.x - px, c.z - pz) < r + 0.5) flingChair(c, dx * 9, 11, dz * 9);
  for (const s of sausages) if (s.st !== 1 && s.st !== 3 && Math.hypot(s.x - px, s.z - pz) < r + 0.6) flingSausage(s, dx * 10, 11, dz * 10);
  forRectsNear(px, pz, (q) => { if (q.tower || q.dead || player.pos.y > q.h) return; const cx = Math.max(q.x0, Math.min(px, q.x1)), cz = Math.max(q.z0, Math.min(pz, q.z1)); if (Math.hypot(px - cx, pz - cz) < r + 0.8) hurtList.push(q, (60 + v * 10) * dt); });
  while (hurtList.length) { const dm = hurtList.pop(), q = hurtList.pop(); if (q.dead) continue; damage(q, dm); if (q.dead) world.stomp++; }
  if (v > 2 && player.onGround) { stepT -= dt * (0.6 + v * 0.05); if (stepT <= 0) { stepT = 0.34; setShake(Math.max(shake, 0.28)); rumble(0.18); } }
}
EVENTS.push({ n: 'あなたが成長期に入りました', s: '歩くだけで災害です。ビルは踏めます', d: 18, on() { giantT = Math.max(giantT, 18); whoosh(); }, off() {} });
ACH.push(['gi', '歩く災害（物理）', '巨大化してビルを5棟ふみつぶす', () => world.stomp >= 5]);
