// =====================================================================
// BOSS — the Mayor (a building that insists it is not a building)
// =====================================================================
import './16_weapons2.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, MATS, chime, player, scene, snapToRoad, spark, state } from './main.js';
import { _dp, blast, damage, debrisBurst, pickNow, rectAt, rr2, rumble, setShake, shake } from './10_destroy.js';
import { drive } from './11_cars.js';
import { say } from './12_npc.js';
import { addChaos, banner, carRain } from './13_chaos.js';
import { holes } from './16_weapons2.js';
const MAYOR_LINES = ['わたしはビルではない。市長だ。ビルだが', '市民のみなさん、落ち着いて崩壊してください', '増税します（物理）', '公約：全部こわす。全部なおす。全部こわす', '遺憾の意（ストンプ）', 'この街はわたしだ。つまりわたしは渋滞だ', '記者会見をひらきます（足で）', '撃つな。固定資産だぞ', '窓からあなたを見ています。全部の窓から'];
export const boss = { on: false, x: 0, y: 0, z: 0, yaw: 0, hp: 0, max: 0, gen: 0, t: 55, stompT: 3, crushT: 0, talkT: 2, flash: 0, dying: 0, ph: 0, sc: 27, ty: 0, st: 0, grp: null };
function buildBoss() {
  const g = new THREE.Group();
  const bm = MATS.office.clone(); bm.vertexColors = false; bm.color.setHex(0xffe9d8);
  const bodyG = new THREE.BoxGeometry(14, 40, 14); { const uv = bodyG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 2.2); }
  const body = new THREE.Mesh(bodyG, bm); body.position.y = 34; body.castShadow = true; g.add(body);
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2630, roughness: 0.8 });
  const legG = new THREE.BoxGeometry(4.2, 15, 4.2).translate(0, -7.5, 0), armG = new THREE.BoxGeometry(3, 18, 3).translate(0, -9, 0);
  const mk = (geo, x, y) => { const m = new THREE.Mesh(geo, dark); m.position.set(x, y, 0); m.castShadow = true; g.add(m); return m; };
  boss.legL = mk(legG, -3.6, 15); boss.legR = mk(legG, 3.6, 15); boss.armL = mk(armG, -8.6, 46); boss.armR = mk(armG, 8.6, 46);
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff }), black = new THREE.MeshBasicMaterial({ color: 0x000000 }), red = new THREE.MeshBasicMaterial({ color: 0xff2a4a });
  for (const sx of [-3.2, 3.2]) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.6, 0.4), white); e.position.set(sx, 46, 7.1); g.add(e);
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 0.3), black); p.position.set(sx, 46, 7.4); g.add(p); (boss.pupils = boss.pupils || []).push(p);
  }
  boss.mouth = new THREE.Mesh(new THREE.BoxGeometry(7, 1.2, 0.4), red); boss.mouth.position.set(0, 39.5, 7.1); g.add(boss.mouth);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 7, 12), dark); hat.position.y = 58; g.add(hat);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 0.8, 16), dark); brim.position.y = 54.6; g.add(brim);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(2.2, 9, 0.4), red); tie.position.set(0, 30, 7.1); g.add(tie);
  boss.body = body; boss.bm = bm; boss.grp = g; g.visible = false; scene.add(g);
}
export function spawnBoss() {
  if (!boss.grp) buildBoss();
  const a = Math.random() * 6.283;
  const [x, z] = snapToRoad(player.pos.x + Math.cos(a) * 150, player.pos.z + Math.sin(a) * 150);
  boss.x = x; boss.z = z; boss.y = 0; boss.gen++; boss.max = boss.hp = 500 * Math.pow(1.45, boss.gen - 1); boss.on = true; boss.dying = 0;
  boss.grp.visible = true; boss.grp.rotation.set(0, 0, 0); boss.grp.position.set(x, 0, z);
  banner(`第${boss.gen}代市長、出勤`, 'ビルに擬態しています（バレています）'); rumble(0.8); setShake(Math.max(shake, 0.5));
  $('bossBar').style.display = 'block';
}
export function hitBoss(q, dmg) {
  if (!boss.on || boss.dying || Math.abs(q.x - boss.x) > 8 || Math.abs(q.z - boss.z) > 8 || q.y > 62) return false;
  hurtBoss(Math.max(1, dmg)); return true;
}
export function hurtBoss(d) {
  if (!boss.on || boss.dying) return;
  boss.hp -= d; boss.flash = 0.12;
  if (boss.hp <= 0) {
    boss.dying = 0.001; const reward = Math.round(6000 * Math.pow(1.3, boss.gen - 1));
    addChaos(reward); banner(`第${boss.gen}代市長、辞任（爆発）`, `+${reward.toLocaleString()}　祝賀の車が降ります`);
    debrisBurst(boss.x, 4, boss.z, 40, 9, 50); rumble(1); setShake(1.6); carRain(12); chime();
  }
}
let bossHudT = 0;
export function updateBoss(dt, t) {
  if (state !== 'play') return;
  if (!boss.on) { boss.t -= dt; if (boss.t <= 0) spawnBoss(); return; }
  const g = boss.grp, px = player.pos.x, pz = player.pos.z;
  if (boss.dying) {
    boss.dying += dt / 3;
    g.rotation.x = boss.dying * 1.3; g.position.y = -boss.dying * 30; g.position.x = boss.x + Math.sin(t * 60) * 0.5;
    if (Math.random() < dt * 12) { _dp.set(boss.x + rr2(-8, 8), rr2(2, 40), boss.z + rr2(-8, 8)); spark(_dp, 6, 0xffb060, 0.5); }
    if (boss.dying >= 1) { boss.on = false; g.visible = false; boss.t = 70 + Math.random() * 40; $('bossBar').style.display = 'none'; }
    return;
  }
  const dx = px - boss.x, dz = pz - boss.z, d = Math.hypot(dx, dz);
  boss.yaw = Math.atan2(dx, dz);
  const sp = Math.min(11, 5 + boss.gen * 0.8) * (d > 120 ? 2.5 : 1);
  if (d > 16) { boss.x += dx / d * sp * dt; boss.z += dz / d * sp * dt; boss.ph += dt * sp * 0.35; }
  // tramples his own city
  boss.crushT -= dt;
  if (boss.crushT <= 0) { boss.crushT = 0.45; const r = rectAt(boss.x, 3, boss.z, 7); if (r && !r.tower) damage(r, 90); blast(boss.x, 1, boss.z, 9, 0, true); }
  boss.stompT -= dt;
  if (d < 34 && boss.stompT <= 0) {
    boss.stompT = 4.2; blast(boss.x, 1, boss.z, 28, 0); setShake(Math.max(shake, 0.9)); spark(_dp.set(boss.x, 1, boss.z), 20, 0xfff0c0, 0.5);
    if (!drive.car) { player.vy = 14; player.onGround = false; player.vel.x += dx / (d || 1) * 12; player.vel.z += dz / (d || 1) * 12; }
    say(boss, pickNow(MAYOR_LINES), 3);
  }
  boss.talkT -= dt; if (boss.talkT <= 0 && d < 140) { boss.talkT = 5 + Math.random() * 4; say(boss, pickNow(MAYOR_LINES), 3.2); }
  // rammed by the player's car
  if (drive.car && d < 10 && Math.abs(drive.v) > 8) { hurtBoss(Math.abs(drive.v) * 1.6); drive.v *= -0.5; setShake(Math.max(shake, 0.6)); rumble(0.4); }
  for (const h of holes) if (h.t > 0 && Math.hypot(h.p.x - boss.x, h.p.z - boss.z) < 36) hurtBoss(40 * dt);
  const sw = Math.sin(boss.ph);
  boss.legL.rotation.x = sw * 0.6; boss.legR.rotation.x = -sw * 0.6; boss.armL.rotation.x = -sw * 0.5; boss.armR.rotation.x = sw * 0.5;
  boss.armL.rotation.z = -0.15 - (boss.stompT > 3.6 ? 1.2 : 0); boss.armR.rotation.z = 0.15 + (boss.stompT > 3.6 ? 1.2 : 0);
  boss.mouth.scale.y = 1 + Math.abs(Math.sin(t * 9)) * (boss.talkT > 3 ? 2.5 : 0.2);
  g.position.set(boss.x, Math.abs(Math.cos(boss.ph)) * 1.2, boss.z); g.rotation.y = boss.yaw;
  if (boss.flash > 0) { boss.flash -= dt; boss.bm.emissiveIntensity = 4; } else boss.bm.emissiveIntensity = 1.15;
  bossHudT -= dt;
  if (bossHudT <= 0) {
    bossHudT = 0.2; const k = Math.max(0, Math.round(boss.hp / boss.max * 14));
    $('bossBar').textContent = `第${boss.gen}代市長 ${'█'.repeat(k)}${'░'.repeat(14 - k)} 距離${Math.round(d)}m`;
  }
}
