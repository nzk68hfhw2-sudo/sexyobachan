// =====================================================================
// WANTED — violation → chase → out of sight → search → cleared (or caught and fined).
// The rules are in src/game/wanted.ts; this file feeds them: crimes (anything that raises world.heat),
// and whether an officer can see the player. world.heat stays the number every older file reads and writes.
// =====================================================================
import './52_district.js'; // load order: the previous file first
import { $, CURB, player, solidAt, state, toast } from './main.js';
import { world } from './10_destroy.js';
import { drive } from './11_cars.js';
import { npcs } from './12_npc.js';
import { banner } from './13_chaos.js';
import { ufo } from './18_ufo.js';
import { tank } from './29_tank.js';
import { patrols } from './46_patrol.js';
import { Wanted } from './game/wanted.ts';
import { POLICE } from './game/catalog.ts';
import { fine } from './game/progress.ts';
import { game } from './game/state.ts';
import { tr } from './i18n/i18n.ts';

export const wanted = new Wanted();
export const lastSeen = { x: 0, z: 0 };
const subs = [];
/** fn(event, detail): 'wanted' | 'levelUp' | 'lost' | 'spotted' | 'cleared' | 'busted' */
export function onWanted(fn) { subs.push(fn); }
const TEXT = {
  wanted: () => toast(tr('指名手配されました（心当たりは全部）', 'You are wanted (for all of it)')),
  lost: () => toast(tr('見失われました：警察（概念）が捜索中…', 'They lost you: the police (conceptual) are searching…')),
  spotted: () => toast(tr('見つかりました（目が合った）', 'Spotted (eye contact was made)')),
  cleared: () => banner(tr('手配解除', 'WANTED LEVEL CLEARED'), tr('警察（概念）は別の概念を追いはじめました', 'The police (conceptual) are chasing a different concept now')),
};
function emit(list, detail) { for (const e of list) { if (TEXT[e]) TEXT[e](); for (const f of subs) f(e, detail); } }

let known = 0, seeT = 0, seen = false;
const where = () => (tank.ride ? tank : drive.car ? drive.car : player.pos);
/** a clear line between two points at head height (buildings block it) */
function clear(ax, az, bx, bz, y) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 2.5);
  for (let k = 1; k < n; k++) { const f = k / n; if (solidAt(ax + (bx - ax) * f, y, az + (bz - az) * f, 0)) return false; }
  return true;
}
function officerSees() {
  if (state !== 'play' || world.hidden) return false;
  const p = where(), py = (tank.ride ? tank.y : player.pos.y) + 1.3;
  if (ufo.ride && player.pos.y > 45) return false; // too high to make out
  for (const q of patrols) if (q.on && Math.hypot(q.x - p.x, q.z - p.z) < 85) return true; // patrol cars are concepts: walls do not apply
  for (const n of npcs) {
    if (n.ty !== 12 || n.st !== 0) continue;
    const d = Math.hypot(n.x - p.x, n.z - p.z);
    if (d < 70 && Math.abs(n.y - player.pos.y) < 40 && (d < 6 || clear(n.x, n.z, p.x, p.z, Math.max(1.3, Math.min(py, n.y + 1.5))))) return true;
  }
  return false;
}
/** Runs every frame from updateHeat (15_chairs.js), in place of the old "heat just fades" line. */
export function stepWanted(dt) {
  const h = world.heat || 0;
  if (h > known + 1e-9) emit(wanted.crime(h - known)); else if (h < known - 1e-9) wanted.setHeat(h); // older files add and remove heat directly
  seeT -= dt; if (seeT <= 0) { seeT = 0.2; seen = wanted.phase !== 'none' && officerSees(); }
  if (seen) { const p = where(); lastSeen.x = p.x; lastSeen.z = p.z; }
  emit(wanted.update(dt, seen));
  world.heat = known = wanted.heat;
  const w = wanted.level;
  $('wanted').textContent = !w ? '' : tr('指名手配 ', 'WANTED ') + '★'.repeat(w) + '☆'.repeat(5 - w) + (wanted.phase === 'search' ? tr(`（捜索中 ${Math.ceil(wanted.searchLeft)}）`, ` (searching ${Math.ceil(wanted.searchLeft)})`) : '');
  $('wanted').classList.toggle('search', wanted.phase === 'search');
}
/** Where officers should go: the player while chasing, the last place they saw the player while searching, nowhere otherwise. */
export function copTarget() {
  if (wanted.phase === 'chase') { const p = where(); return { x: p.x, z: p.z, search: false }; }
  if (wanted.phase === 'search') return { x: lastSeen.x, z: lastSeen.z, search: true };
  return null;
}
/** An officer got hold of the player: fine, a short ride to the station, and it is over. */
export function bustPlayer() {
  const level = wanted.level, paid = fine(game.prog, wanted.bust());
  world.heat = known = 0; world.arrests = (world.arrests || 0) + 1;
  player.pos.set(POLICE.at.x, CURB, POLICE.at.z); player.vel.set(0, 0, 0); player.vy = 0; player.onGround = true; player.roof = null; player.climb = null;
  banner(tr('逮捕されました', 'BUSTED'), tr(`罰金 ¥${paid.toLocaleString('ja-JP')} → 釈放されました（0.2秒）`, `Fined ¥${paid.toLocaleString('en-US')} → released (0.2 s)`));
  emit(['busted'], { level, paid });
}
/** A place the police do not look (a safehouse): searching ends at once; a chase in full view does not. */
export function hideOut() { if (wanted.phase === 'search' || (wanted.phase === 'chase' && !seen)) { wanted.setHeat(0); world.heat = known = 0; emit(['cleared']); return true; } return wanted.phase === 'none'; }
export function wantedInfo() { return { level: wanted.level, phase: wanted.phase, heat: wanted.heat, seen, searchLeft: wanted.searchLeft, unseen: wanted.unseen, escapes: wanted.escapes, busts: wanted.busts }; }
