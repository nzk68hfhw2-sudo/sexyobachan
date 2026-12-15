// =====================================================================
// AIM (level shots + projected crosshair), and the stars that come back
// =====================================================================
import './13_chaos.js'; // load order: the previous file first
import { $, HALF, N, V3, camPitch, camYaw, camera, player, roadCenter, solidAt, stars, state } from './main.js';
import { rr2 } from './10_destroy.js';
import { rideH } from './29_tank.js';
const _ao = new V3(), _ad = new V3();
export function aimTarget(out) {
  const ap = -(camPitch - 0.3) * 1.15;
  _ad.set(-Math.sin(camYaw) * Math.cos(ap), Math.sin(ap), -Math.cos(camYaw) * Math.cos(ap));
  _ao.set(player.pos.x, player.pos.y + 1.25 + rideH(), player.pos.z);
  let hit = 90;
  for (let d = 3; d < 90; d += 2) { out.copy(_ao).addScaledVector(_ad, d); if (out.y < 0.1 || solidAt(out.x, out.y, out.z, 0)) { hit = d; break; } }
  return out.copy(_ao).addScaledVector(_ad, hit);
}
const _ct = new V3();
export function updateCrosshair() {
  aimTarget(_ct).project(camera);
  const el = $('cross');
  if (_ct.z > 1) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  el.style.transform = `translate(-50%,-50%) translate(${((_ct.x + 1) / 2 * window.innerWidth).toFixed(1)}px,${((1 - _ct.y) / 2 * window.innerHeight).toFixed(1)}px)`;
}

// stars come back so there is always something to chase
setInterval(() => {
  if (state !== 'play') return;
  const s = stars.find((x) => x.got); if (!s) return;
  const r = Math.floor(Math.random() * (N + 1)), q = rr2(-HALF + 20, HALF - 20);
  if (Math.random() < 0.5) s.p.set(q, 1.5, roadCenter(r)); else s.p.set(roadCenter(r), 1.5, q);
  s.got = false;
}, 30000);
