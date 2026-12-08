// =====================================================================
// DEADLINE — a countdown that follows you. Shoot it to postpone it; at zero it gets delivered
// =====================================================================
import './34_combo.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, camYaw, camera, chime, forRectsNear, player, scene, state, toast } from './main.js';
import { blast, damage, debrisBurst, hurtList, pickNow, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { drive } from './11_cars.js';
import { say } from './12_npc.js';
import { EVENTS, NEWS, addChaos, banner } from './13_chaos.js';
import { ufo } from './18_ufo.js';
import { ACH } from './21_ach.js';
import { tank } from './29_tank.js';
import { setFwN } from './30_life.js';
import { denpaSay } from './32_voice.js';
Object.assign(world, { dlKill: 0, dlDue: 0, dlGen: 0 });
const DL_LINES = ['進捗どうですか', '今日中って言いましたよね', '仕様が変わりました', '「できました」以外は聞きたくない', '見積もりは気持ちで出しました', '納期は生き物です', 'あと少しです（こちらが）', '巻きでお願いします', '確認ですが、やってますよね'];
const DL_POST = ['延期になりました（一時的に）', '関係各所と調整中です', 'リスケしました。怒ってます', '納期「いたい」', '納期が半歩さがりました'];
export const dl = { on: false, x: 0, y: 12, z: 0, hp: 0, max: 1, tm: 0, next: 150, dying: 0, flash: 0, talk: 2, lastS: -1, step: 0.8, sc: 2, dirty: false, redraw: 0, hudT: 0, m: null, face: null, cv: null, tex: null, bar: null };
{
  dl.cv = document.createElement('canvas'); dl.cv.width = 384; dl.cv.height = 224;
  dl.tex = new THREE.CanvasTexture(dl.cv); dl.tex.colorSpace = THREE.SRGBColorSpace;
  dl.face = new THREE.MeshBasicMaterial({ map: dl.tex });
  const side = new THREE.MeshStandardMaterial({ color: 0x2a0a10, roughness: 0.6 });
  dl.m = new THREE.Mesh(new THREE.BoxGeometry(13, 7.6, 1.2), [side, side, side, side, dl.face, dl.face]);
  dl.m.visible = false; scene.add(dl.m);
  dl.bar = document.createElement('div'); dl.bar.id = 'dlBar'; ($('dayBar') || $('bossBar')).after(dl.bar);
}
function drawDl() {
  const g = dl.cv.getContext('2d'), s = Math.max(0, Math.ceil(dl.tm)), hot = s <= 10;
  g.fillStyle = hot && s % 2 ? '#ffffff' : '#c8102e'; g.fillRect(0, 0, 384, 224);
  g.fillStyle = '#16060a'; g.fillRect(10, 10, 364, 204);
  g.fillStyle = hot ? '#ff3a4a' : '#ffd84a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 50px sans-serif'; g.fillText('納　期', 192, 48);
  g.font = '900 100px ui-monospace,Menlo,Consolas,monospace'; g.fillText(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 192, 128);
  g.fillStyle = '#5a1a22'; g.fillRect(40, 186, 304, 14); g.fillStyle = '#ff5a7a'; g.fillRect(40, 186, 304 * Math.max(0, dl.hp / dl.max), 14);
  dl.tex.needsUpdate = true;
}
export function spawnDl() {
  const a = camYaw + Math.PI + rr2(-0.7, 0.7); // from where you are looking, so you see it coming
  dl.x = player.pos.x + Math.sin(a) * 90; dl.z = player.pos.z + Math.cos(a) * 90; dl.y = player.pos.y + 8;
  dl.on = true; dl.dying = 0; dl.tm = 45; dl.max = dl.hp = 500 * Math.pow(1.35, world.dlGen); dl.step = 0.8; dl.lastS = -1; dl.talk = 2;
  dl.m.visible = true; dl.m.scale.setScalar(1); dl.m.rotation.set(0, 0, 0); dl.bar.style.display = 'block';
  banner('納期が来ます', '撃つと延期できます。0になると納品されます'); rumble(0.5);
}
export function hurtDl(dmg) {
  if (!dl.on || dl.dying) return;
  dl.hp -= dmg; dl.flash = 0.1; dl.dirty = true;
  if (dl.hp <= 0) {
    dl.dying = 0.001; world.dlKill++; world.dlGen++;
    const reward = Math.round(4000 * Math.pow(1.3, world.dlGen - 1));
    addChaos(reward); chime(); rumble(0.8); setShake(Math.max(shake, 1)); setFwN(9);
    banner('納期、消滅', `自由です（次の納期が来るまで）　+${reward.toLocaleString()}`);
    debrisBurst(dl.x, dl.y, dl.z, 30, 8, 10);
  } else if (dl.hp < dl.max * dl.step) { // every fifth of its health: postponed, and it backs off
    dl.step -= 0.2; dl.tm += 7;
    const dx = dl.x - player.pos.x, dz = dl.z - player.pos.z, d = Math.hypot(dx, dz) || 1; dl.x += dx / d * 28; dl.z += dz / d * 28;
    const line = pickNow(DL_POST); toast(`${line}　+7秒`); say(dl, line, 2.4);
  }
}
export function hitDl(q, dmg) {
  if (!dl.on || dl.dying || Math.abs(q.y - dl.y) > 4.4 || Math.hypot(q.x - dl.x, q.z - dl.z) > 6.8) return false;
  hurtDl(Math.max(1, dmg) * 1.5); return true;
}
function deliverDl() {
  const px = player.pos.x, pz = player.pos.z;
  world.dlDue++; dl.on = false; dl.m.visible = false; dl.bar.style.display = 'none'; dl.next = 120 + Math.random() * 90;
  banner('納品されました', 'おつかれさまでした（街が）'); rumble(1); setShake(Math.max(shake, 1.4));
  world.quiet = true;
  forRectsNear(px, pz, (r) => { if (r.tower || r.dead) return; const cx = Math.max(r.x0, Math.min(px, r.x1)), cz = Math.max(r.z0, Math.min(pz, r.z1)); if (Math.hypot(px - cx, pz - cz) < 70) hurtList.push(r, 99999); });
  while (hurtList.length) { const dm = hurtList.pop(), r = hurtList.pop(); damage(r, dm); }
  blast(px, 1, pz, 42, 0); // no damage value: this only throws residents, cars and chairs
  world.quiet = false;
  if (!drive.car && !ufo.ride && !tank.ride) { player.vy = 60; player.onGround = false; toast('あなたも納品されました（上空に）'); }
}
export function updateDl(dt, t) {
  if (state !== 'play') return;
  if (!dl.on) { dl.next -= dt; if (dl.next <= 0) spawnDl(); return; }
  const m = dl.m;
  if (dl.dying) {
    dl.dying += dt * 1.4; m.scale.setScalar(Math.max(0.001, 1 - dl.dying)); m.rotation.z += dt * 9;
    if (dl.dying >= 1) { dl.on = false; m.visible = false; dl.bar.style.display = 'none'; dl.next = 150 + Math.random() * 120; }
    return;
  }
  dl.tm -= dt;
  if (dl.tm <= 0) { deliverDl(); return; }
  // it closes in, faster as the time runs out
  const dx = player.pos.x - dl.x, dz = player.pos.z - dl.z, d = Math.hypot(dx, dz) || 1, sp = 7 + (45 - Math.min(45, dl.tm)) * 0.35;
  if (d > 19) { dl.x += dx / d * sp * dt; dl.z += dz / d * sp * dt; }
  dl.y += (player.pos.y + 5.4 + Math.sin(t * 1.7) * 0.6 - dl.y) * Math.min(1, dt * 1.5); // low enough to stay inside the default camera's view
  const s = Math.ceil(dl.tm), hot = s <= 10, j = hot ? 0.3 : 0;
  m.position.set(dl.x + rr2(-j, j), dl.y + rr2(-j, j), dl.z + rr2(-j, j)); m.lookAt(camera.position);
  dl.flash -= dt; const k = dl.flash > 0 ? 2.5 : 1; dl.face.color.setRGB(k, k, k);
  dl.redraw -= dt;
  if (s !== dl.lastS || (dl.dirty && dl.redraw <= 0)) { dl.lastS = s; dl.dirty = false; dl.redraw = 0.15; drawDl(); }
  dl.talk -= dt;
  if (dl.talk <= 0) { dl.talk = 4 + Math.random() * 3; const line = hot ? `あと${s}秒です` : pickNow(DL_LINES); say(dl, line, 2.6); if (Math.random() < 0.5) denpaSay(line); }
  dl.hudT -= dt;
  if (dl.hudT <= 0) { dl.hudT = 0.2; const b = Math.max(0, Math.ceil(dl.hp / dl.max * 10)); dl.bar.textContent = `納期 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} ${'█'.repeat(b)}${'░'.repeat(10 - b)}`; dl.bar.classList.toggle('hot', hot); }
}
EVENTS.push({ n: '納期が前倒しになりました', s: '理由：なんとなく', d: 10, on() { if (!dl.on) spawnDl(); else if (!dl.dying) { dl.tm = Math.max(5, dl.tm - 12); toast('納期が早まりました（−12秒）'); } }, off() {} });
NEWS.push('【労働】納期、街を巡回中。「進捗どうですか」と聞いて回る', '【速報】納期を撃つと延びることが判明。全国の職場に衝撃', '【訂正】昨日の納期は今日でした');
ACH.push(['dl1', '延期の達人', '納期を消滅させる', () => world.dlKill >= 1]);
ACH.push(['dl2', '納品（物理）', '納期を守れず、納品される', () => world.dlDue >= 1]);
ACH.push(['dl3', 'フリーランスの鑑', '納期を3回消滅させる', () => world.dlKill >= 3]);
