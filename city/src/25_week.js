// =====================================================================
// THE WEEK — seven bosses, one per weekday. Monday comes first. Monday always comes.
// =====================================================================
import './24_time.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, chime, forRectsNear, player, scene, snapToRoad, spark, state, toast } from './main.js';
import { _dp, blast, debrisBurst, pickNow, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { npcs, say } from './12_npc.js';
import { addChaos, banner } from './13_chaos.js';
import { dropMeteor, holes, liftAll } from './16_weapons2.js';
import { ufo } from './18_ufo.js';
import { growRect } from './20_weapons3.js';
import { ACH } from './21_ach.js';
Object.assign(world, { dayKills: 0, weeks: 0, slow: 1, fri: false });
const DAYS = [
  { k: '月', col: '#27408b', ink: '#cfd8ff', sp: 6, hp: 1.2, say: ['月曜日です。逃げても来ます', 'おはようございます（絶望）', '週の始まりです。終わりの始まりです', '出社してください。概念でもいいので'], aura: '月曜日が近い：やる気（速度）が出ません' },
  { k: '火', col: '#b3261e', ink: '#ffe0b0', sp: 9, hp: 0.8, say: ['火曜日は燃えるゴミの日です（街ごと）', 'まだ火曜日です', '燃やします。予定を'], aura: '火曜日が近い：燃えるゴミ（街）の日です' },
  { k: '水', col: '#0e7fae', ink: '#d6f6ff', sp: 8, hp: 0.8, say: ['水曜日。週の真ん中で浮いてください', 'あなたの予定、浮いてますよ', 'ノー残業デーです（残業）'], aura: '水曜日が近い：みんな浮きます' },
  { k: '木', col: '#2c7a3a', ink: '#e2ffd8', sp: 8, hp: 0.9, say: ['木曜日は伸びます。会議とビルが', '木です（木ではない）', 'あと一日だと思ったでしょう'], aura: '木曜日が近い：ビルが伸びます' },
  { k: '金', col: '#c9a227', ink: '#fff8d0', sp: 12, hp: 1.0, say: ['華金です！！！カオス度2倍！！！', '金曜日は実質休日（出勤）', '今夜は帰しません（概念）'], aura: '華金：近くにいる間カオス度2倍' },
  { k: '土', col: '#7a5a3a', ink: '#ffe9c8', sp: 0, hp: 1.6, say: ['Zzz……', '起こさないでください。土曜なので', '……昼まで寝る……'], aura: '土曜日は寝ています（今のうち）' },
  { k: '日', col: '#e06a1b', ink: '#fff4d8', sp: 7, hp: 1.3, say: ['日曜日です。明日が来ます', 'もう夕方ですよ', '月曜日が、すぐそこに'], aura: '日曜日が近い：終わり（隕石）が降ります' },
];
export const day = { on: false, k: 0, x: 0, y: 0, z: 0, hp: 0, max: 0, t: 100, flash: 0, dying: 0, fx: 0, talkT: 3, auraT: 0, sc: 0, ty: 0, st: 0, m: null, cv: null, tex: null, bar: null };
{
  day.cv = document.createElement('canvas'); day.cv.width = day.cv.height = 256;
  day.tex = new THREE.CanvasTexture(day.cv); day.tex.colorSpace = THREE.SRGBColorSpace;
  day.m = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 16), new THREE.MeshStandardMaterial({ map: day.tex, emissiveMap: day.tex, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.6 }));
  day.m.castShadow = true; day.m.visible = false; scene.add(day.m);
  day.bar = document.createElement('div'); day.bar.id = 'dayBar'; $('bossBar').after(day.bar);
}
function drawDay() {
  const d = DAYS[day.k], g = day.cv.getContext('2d');
  g.fillStyle = d.col; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 256, 46);
  g.fillStyle = d.ink; g.font = '700 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`第${world.weeks + 1}週`, 128, 24);
  g.font = '900 170px "Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'; g.fillText(d.k, 128, 152);
  g.strokeStyle = d.ink; g.lineWidth = 8; g.strokeRect(6, 6, 244, 244);
  day.tex.needsUpdate = true;
}
export function spawnDay() {
  const a = Math.random() * 6.283, d = DAYS[day.k];
  const [x, z] = snapToRoad(player.pos.x + Math.cos(a) * 130, player.pos.z + Math.sin(a) * 130);
  day.x = x; day.z = z; day.y = 11.5; day.on = true; day.dying = 0; day.flash = 0;
  day.max = day.hp = 240 * Math.pow(1.5, world.weeks) * d.hp;
  drawDay(); day.m.visible = true; day.m.scale.setScalar(1); day.m.position.set(x, 11.5, z);
  banner(`${d.k}曜日が来ます`, d.say[0]); rumble(0.6); day.bar.style.display = 'block';
}
export function hurtDay(dmg) {
  if (!day.on || day.dying) return;
  day.hp -= dmg; day.flash = 0.1;
  if (day.hp > 0) return;
  const d = DAYS[day.k], last = day.k === 6;
  day.dying = 0.001; world.dayKills++;
  const reward = Math.round((last ? 12000 : 2500) * Math.pow(1.3, world.weeks));
  if (last) world.weeks++;
  addChaos(reward); chime(); rumble(0.9); setShake(Math.max(shake, 1.2));
  banner(last ? '一週間を倒した' : `${d.k}曜日を倒した`, last ? `来週が来ます（強くなって）　+${reward.toLocaleString()}` : `次は${DAYS[day.k + 1].k}曜日です　+${reward.toLocaleString()}`);
  debrisBurst(day.x, day.y, day.z, 30, 8, 10);
}
export function hitDay(q, dmg) {
  if (!day.on || day.dying || Math.abs(q.x - day.x) > 8.4 || Math.abs(q.z - day.z) > 8.4 || Math.abs(q.y - day.y) > 8.4) return false;
  hurtDay(Math.max(1, dmg)); return true;
}
let dayHudT = 0;
export function updateDay(dt, t) {
  world.slow = 1; world.fri = false;
  if (state !== 'play') return;
  if (!day.on) { day.t -= dt; if (day.t <= 0) spawnDay(); return; }
  const m = day.m, d = DAYS[day.k];
  if (day.dying) {
    day.dying += dt / 1.6; m.scale.setScalar(Math.max(0.01, 1 - day.dying)); m.rotation.y += dt * 14; m.position.y += dt * 12;
    if (Math.random() < dt * 14) { _dp.set(day.x + rr2(-8, 8), day.y + rr2(-8, 8), day.z + rr2(-8, 8)); spark(_dp, 5, 0xffe9a0, 0.4); }
    if (day.dying >= 1) { day.on = false; m.visible = false; day.k = (day.k + 1) % 7; day.t = 22 + Math.random() * 14; day.bar.style.display = 'none'; }
    return;
  }
  const dx = player.pos.x - day.x, dz = player.pos.z - day.z, dist = Math.hypot(dx, dz), near = dist < 48;
  if (dist > 14 && d.sp) { const sp = d.sp * (dist > 150 ? 3 : 1); day.x += dx / dist * sp * dt; day.z += dz / dist * sp * dt; }
  day.y = 11.5 + Math.sin(t * 1.3) * 2;
  m.position.set(day.x, day.y, day.z); m.rotation.y += dt * (day.k === 5 ? 0.1 : 0.5); m.rotation.z = day.k === 5 ? 0.35 : Math.sin(t * 0.9) * 0.08;
  m.material.emissiveIntensity = day.flash > 0 ? 3 : 0.75; if (day.flash > 0) day.flash -= dt;
  // each weekday ruins things in its own way
  day.fx -= dt;
  if (near) {
    if (day.k === 0) { world.slow = 0.45; if (day.fx <= 0) { day.fx = 1.5; for (const n of npcs) if (n.st === 0 && n.ty !== 12 && Math.hypot(n.x - day.x, n.z - day.z) < 40 && Math.random() < 0.3) { n.st = 2; n.t = 3 + Math.random() * 3; } } }
    else if (day.k === 1 && day.fx <= 0) { day.fx = 1.1; const bx = day.x + rr2(-26, 26), bz = day.z + rr2(-26, 26); _dp.set(bx, 2, bz); spark(_dp, 9, 0xff7a2a, 0.5); world.quiet = true; blast(bx, 1, bz, 10, 55); world.quiet = false; }
    else if (day.k === 2 && day.fx <= 0) { day.fx = 2.6; _dp.set(day.x, 1, day.z); liftAll(_dp, 30); }
    else if (day.k === 3 && day.fx <= 0) { day.fx = 1.4; let n = 0; forRectsNear(day.x, day.z, (r) => { if (n < 2 && Math.random() < 0.15 && growRect(r, 1.5)) n++; }); }
    else if (day.k === 4) world.fri = true;
    else if (day.k === 6 && day.fx <= 0) { day.fx = 2.2; dropMeteor(); }
    day.auraT -= dt; if (day.auraT <= 0) { day.auraT = 9; toast(d.aura); }
  } else day.auraT = Math.min(day.auraT, 1);
  day.talkT -= dt; if (day.talkT <= 0 && dist < 120) { day.talkT = 4.5 + Math.random() * 3; say(day, pickNow(d.say), 3); }
  for (const h of holes) if (h.t > 0 && Math.hypot(h.p.x - day.x, h.p.z - day.z) < 34) hurtDay(35 * dt);
  if (ufo.ride && ufo.beam && Math.hypot(ufo.x - day.x, ufo.z - day.z) < 12) hurtDay(50 * dt);
  dayHudT -= dt;
  if (dayHudT <= 0) { dayHudT = 0.2; const k = Math.max(0, Math.round(day.hp / day.max * 14)); day.bar.textContent = `${d.k}曜日（第${world.weeks + 1}週） ${'█'.repeat(k)}${'░'.repeat(14 - k)} 距離${Math.round(dist)}m`; }
}
ACH.push(['wk1', '月曜日を倒した', '曜日ボスを1体たおす', () => world.dayKills >= 1], ['wk7', '一週間を倒した', '月〜日の7体を倒しきる', () => world.weeks >= 1]);
