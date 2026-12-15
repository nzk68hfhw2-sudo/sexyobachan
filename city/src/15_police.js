// =====================================================================
// POLICE ON FOOT — how many officers are on the street for the current wanted level
// (the wanted rules themselves are in 53_wanted.js, the patrol cars in 46_patrol.js)
// =====================================================================
import './14_aim.js'; // load order: the previous file first
import { stepWanted, wanted } from './53_wanted.js';
import { player } from './main.js';
import { world } from './10_destroy.js';
import { NPC_N, npcs, setForceCop, spawnNpc } from './12_npc.js';
export const COP_LINES = [['止まりなさい！', 'Stop right there!'], ['警察だ！', 'Police!'], ['動くな！', 'Freeze!'], ['逃げてもむだだ！', 'There is nowhere to run!']]; // [日本語, English]
// ---------- heat / wanted level ----------
world.heat = 0;
let copT = 0;
export function updateHeat(dt) {
  stepWanted(dt); // chase / search / cleared, and the HUD line (53_wanted.js)
  const w = wanted.phase === 'none' ? 0 : Math.min(5, Math.floor(world.heat));
  copT -= dt;
  if (w && copT <= 0) {
    copT = 1.2;
    let cops = 0; for (const n of npcs) if (n.ty === 12 && n.st === 0) cops++;
    if (cops < w * 3) { const n = npcs[Math.floor(Math.random() * NPC_N)]; if (n.ty !== 12 && n.st === 0 && Math.hypot(n.x - player.pos.x, n.z - player.pos.z) > 30) { setForceCop(true); spawnNpc(n, false); setForceCop(false); } }
  }
}
