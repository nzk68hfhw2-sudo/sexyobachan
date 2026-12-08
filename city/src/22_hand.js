// =====================================================================
// THE HAND — someone "from above" comes to fix the city by poking it
// =====================================================================
import './21_ach.js'; // load order: the previous file first
import * as THREE from 'three';
import { HALF, camPitch, camYaw, camera, chime, look, player, scene, setCamPitch, spark, toast } from './main.js';
import { _dp, blast, damage, debrisBurst, pickNow, rectAt, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { drive } from './11_cars.js';
import { say } from './12_npc.js';
import { EVENTS, addChaos, banner } from './13_chaos.js';
import { ufo } from './18_ufo.js';
import { ACH } from './21_ach.js';
const HAND_LINES = ['手「ここ、バグってますね」', '手「直します（こわします）」', '手「仕様です」', '手「デバッグ中です。動かないで」', '手「このビル、消し忘れ」', '手「上の者です」', '手「再現性がないので押します」', '手「保存せずに終了しますか？」'];
Object.assign(world, { poked: 0, handRep: 0 });
// x/y/z is the speech-bubble anchor; the fingertip is grp.position
export const hand = { ph: 0, t: 0, x: 0, y: 0, z: 0, tx: 0, tz: 0, hp: 0, max: 0, n: 0, pokes: 0, k: 0, flash: 0, sc: 0, ty: 0, st: 0, grp: new THREE.Group(), mat: null, ring: null, own: null, hov: 24, cp: null, assist: true };
{
  hand.mat = new THREE.MeshStandardMaterial({ color: 0xf1c9a5, roughness: 0.65 });
  const mk = (sx, sy, sz, x, y, z, rz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), hand.mat); m.position.set(x, y, z); if (rz) m.rotation.z = rz; m.castShadow = true; hand.grp.add(m); return m; };
  mk(3, 14, 3, 0, 7, 0);               // index finger (the pointy end of management)
  mk(12.5, 11, 4.2, 4.6, 19.5, 0);     // palm
  for (let k = 0; k < 3; k++) mk(2.9, 5.2, 4.6, 3.3 + k * 3.2, 12.2, 1.2); // curled fingers
  mk(3, 7.5, 3.2, -3.4, 17.5, 0.6, 0.55); // thumb
  mk(9, 150, 3.8, 4.6, 100, 0);        // forearm, all the way up to wherever it comes from
  const nail = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3, 0.3), new THREE.MeshStandardMaterial({ color: 0xffe9e0, roughness: 0.3 })); nail.position.set(0, 2.2, -1.55); hand.grp.add(nail);
  hand.grp.visible = false; hand.grp.position.y = 400; scene.add(hand.grp);
  // a targeting beam from the fingertip to the ground (a flat ring is invisible from street level)
  hand.ring = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xff3050, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  hand.ring.visible = false; scene.add(hand.ring);
}
const HOVER = 24;
function handTarget() {
  hand.k++; hand.own = null; hand.hov = HOVER;
  if (hand.k % 3 !== 0) { // mostly it fixes whatever is in front of the camera, so the player can watch
    const a = camYaw + Math.PI + rr2(-0.55, 0.55), d = rr2(24, 62);
    hand.tx = Math.max(-HALF + 6, Math.min(HALF - 6, player.pos.x + Math.sin(a) * d)); hand.tz = Math.max(-HALF + 6, Math.min(HALF - 6, player.pos.z + Math.cos(a) * d));
    const r = rectAt(hand.tx, 4, hand.tz, 0); hand.own = true;
    if (r) hand.hov = Math.max(HOVER, r.h + 6);
  } else { hand.tx = player.pos.x; hand.tz = player.pos.z; } // ...and sometimes it fixes you
  hand.ph = 1; hand.t = 0;
}
export function startHand(pokes) {
  if (hand.ph !== 0) { hand.pokes += pokes; return; }
  hand.n++; hand.max = hand.hp = 170 * Math.pow(1.3, hand.n - 1); hand.pokes = pokes; hand.k = 0;
  hand.grp.visible = true; hand.grp.position.set(player.pos.x, 300, player.pos.z); hand.assist = true;
  handTarget();
}
export function hitHand(q, dmg) {
  if (hand.ph === 0 || hand.ph === 5) return false;
  const p = hand.grp.position;
  if (q.y < p.y || q.y > p.y + 170 || Math.hypot(q.x - p.x, q.z - p.z) > (q.y < p.y + 14 ? 3 : 9)) return false;
  hand.hp -= Math.max(1, dmg); hand.flash = 0.1;
  if (hand.hp <= 0) {
    hand.ph = 5; hand.t = 0; hand.pokes = 0; world.handRep++;
    const reward = Math.round(2500 * Math.pow(1.25, hand.n - 1));
    addChaos(reward); banner('手を追い払った', `手「労災おります」　+${reward.toLocaleString()}`); chime();
  }
  return true;
}
export function updateHand(dt, t) {
  // level the camera so the thing in the sky is in frame (hands off once the player steers)
  const watch = hand.ph >= 1 && hand.ph <= 4;
  if (look.id !== null) hand.assist = false;
  if (watch && hand.assist) { if (hand.cp === null) hand.cp = camPitch; setCamPitch(camPitch + ((-0.08 - camPitch) * Math.min(1, dt * 1.4))); }
  else if (!watch && hand.cp !== null) { if (hand.assist) setCamPitch(camPitch + ((hand.cp - camPitch) * Math.min(1, dt * 1.4))); if (!hand.assist || Math.abs(camPitch - hand.cp) < 0.01) hand.cp = null; }
  if (hand.ph === 0) return;
  const p = hand.grp.position;
  hand.t += dt;
  if (hand.flash > 0) { hand.flash -= dt; hand.mat.emissive.setHex(0xff2020); } else hand.mat.emissive.setHex(0x000000);
  hand.grp.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z) + Math.PI;
  if (hand.ph === 1) { // lining up
    if (!hand.own && hand.t < 0.9) { hand.tx = player.pos.x; hand.tz = player.pos.z; }
    const k = Math.min(1, dt * 4); p.x += (hand.tx - p.x) * k; p.z += (hand.tz - p.z) * k; p.y += (hand.hov + Math.sin(t * 5) * 1.5 - p.y) * k;
    const lock = Math.min(1, hand.t / 1.5);
    hand.ring.visible = true; hand.ring.position.set(hand.tx, 0, hand.tz); hand.ring.scale.set(3.4 - lock * 2.2, Math.max(1, p.y), 3.4 - lock * 2.2); hand.ring.material.opacity = 0.3 + lock * 0.25 + Math.sin(t * 25) * 0.12;
    if (hand.t > 1.5) { hand.ph = 2; hand.t = 0; p.x = hand.tx; p.z = hand.tz; }
  } else if (hand.ph === 2) { // poke
    p.y = Math.max(0, hand.hov * (1 - hand.t / 0.16));
    if (hand.t >= 0.16) {
      hand.ph = 3; hand.t = 0; hand.ring.visible = false;
      const r = rectAt(hand.tx, 4, hand.tz, 2.5); if (r && !r.tower) damage(r, 99999);
      blast(hand.tx, 1, hand.tz, 14, 220); debrisBurst(hand.tx, 1, hand.tz, 18, 8, 12);
      _dp.set(hand.tx, 1.5, hand.tz); spark(_dp, 12, 0xfff0c0, 0.4);
      setShake(Math.max(shake, 1.1)); rumble(0.8); addChaos(120);
      if (!drive.car && !ufo.ride && Math.hypot(player.pos.x - hand.tx, player.pos.z - hand.tz) < 6) { player.vy = 27; player.onGround = false; world.poked++; toast('つつかれた（修正された）'); }
      say(hand, pickNow(HAND_LINES), 2.6);
    }
  } else if (hand.ph === 3) { // admires its work
    p.y = Math.abs(Math.sin(hand.t * 14)) * 0.6 * Math.max(0, 1 - hand.t * 2);
    if (hand.t > 0.7) { hand.ph = 4; hand.t = 0; }
  } else if (hand.ph === 4) { // back up
    p.y += (HOVER - p.y) * Math.min(1, dt * 5);
    if (hand.t > 0.7) { if (--hand.pokes > 0) handTarget(); else { hand.ph = 5; hand.t = 0; toast('手「修正完了。あとは仕様です」'); } }
  } else { // leaving
    hand.ring.visible = false; p.y += dt * (40 + hand.t * 160);
    if (p.y > 420) { hand.ph = 0; hand.grp.visible = false; }
  }
  hand.x = p.x; hand.y = p.y + 9; hand.z = p.z;
}
EVENTS.push({ n: '運営の手が入ります', s: '直します（こわします）。撃つと帰ります', d: 17, on() { startHand(6); }, off() { if (hand.ph !== 0 && hand.ph !== 5) hand.pokes = Math.min(hand.pokes, 1); } });
ACH.push(['sr', '腸詰めの騎士', 'ソーセージに乗ってビルを1棟こわす', () => world.sgSmash >= 1], ['hd1', '上の者に会った', '「手」につつかれる', () => world.poked >= 1], ['hd2', '労災申請', '「手」を撃って追い払う', () => world.handRep >= 1]);
