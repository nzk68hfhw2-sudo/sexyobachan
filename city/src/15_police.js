// =====================================================================
// POLICE ON FOOT — how many officers are on the street for the current wanted level
// (the wanted rules themselves are in 53_wanted.js, the patrol cars in 46_patrol.js)
// =====================================================================
import './14_missions.js'; // load order: the previous file first
import { stepWanted, wanted } from './53_wanted.js';
import { player } from './main.js';
import { world } from './10_destroy.js';
import { NPC_N, npcs, setForceCop, spawnNpc } from './12_npc.js';
import { EVENTS } from './13_chaos.js';
export const COP_LINES = ['止まりなさい（概念的に）', '職務質問です。あなたは何角形ですか', '逮捕します（気持ちの上で）', 'ピーポー（口で言ってる）', '免許証と座標を見せなさい', '公務執行妨害（公務は未定）', '署まで来い。署はない'];
EVENTS.push({ n: '警察（概念）が本気を出しました', s: 'パトロールが増えます', d: 18, on() { world.heat = 6; }, off() {} });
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
