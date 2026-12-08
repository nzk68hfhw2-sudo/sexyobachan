// =====================================================================
// THE QUEUE — residents line up for nothing. Stand in it long enough and you receive... something.
// =====================================================================
import './38_law.js'; // load order: the previous file first
import { chime, player, toast } from './main.js';
import { pickNow, world } from './10_destroy.js';
import { drive } from './11_cars.js';
import { npcs, say } from './12_npc.js';
import { NEWS, addChaos, banner } from './13_chaos.js';
import { ufo } from './18_ufo.js';
import { ACH } from './21_ach.js';
import { tank } from './29_tank.js';
import { fwN, setFwN } from './30_life.js';
world.queued = 0;
export const queue = { t: 0, cd: 0, told: false };
const QUEUE_GIFTS = ['整理券（何の）', '「最後尾」の札', '並んだという事実', 'ぬるい水', '次の列の案内', '番号札 4,096番', '達成感（偽物）', '前の人の体温', 'なにも（でも満足）'];
export function updateQueue(dt) {
  if (queue.cd > 0) { queue.cd -= dt; return; }
  let near = null;
  if (!drive.car && !ufo.ride && !tank.ride && player.onGround && Math.hypot(player.vel.x, player.vel.z) < 1.2) {
    for (const n of npcs) { if (n.ty !== 15 || n.st !== 0) continue; if (Math.abs(n.x - player.pos.x) < 2.4 && Math.abs(n.z - player.pos.z) < 2.4 && Math.abs(n.y - player.pos.y) < 2) { near = n; break; } }
  }
  if (!near) { queue.t = Math.max(0, queue.t - dt * 2); if (queue.t === 0) queue.told = false; return; }
  queue.t += dt;
  if (!queue.told) { queue.told = true; toast('並んでいます…（何の列かは、だれも知らない）'); say(near, pickNow(['最後尾はここです', 'ちゃんと並んで', '何の列か、聞かないで', '3時間待ちです（気分）']), 2.5); }
  if (queue.t >= 5) {
    queue.t = 0; queue.cd = 14; queue.told = false; world.queued++;
    const g = pickNow(QUEUE_GIFTS);
    world.quiet = false; addChaos(450, `並びきった。もらったもの：${g}`); banner('順番がきました', `${g} を受け取った。列は、まだ続いている`);
    setFwN(Math.max(fwN, 3)); chime();
  }
}
ACH.push(['qu1', '最後尾', '住人の行列に、最後まで並びきる', () => world.queued >= 1], ['qu2', '並ぶのが仕事', '行列に5回並びきる', () => world.queued >= 5]);
NEWS.push('【社会】街に行列が発生。先頭の人も「何の列かは知らない」', '【生活】逆立ちで通勤する住人が増加。「靴が減らない」と好評', '【苦情】「声がでかい人」の半径5メートルが、今日も無人', '【交通】横歩きの住人、信号を横から渡り、正面から怒られる');
