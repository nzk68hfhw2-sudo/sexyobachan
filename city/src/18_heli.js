// =====================================================================
// HELICOPTER — parked on its pad in the plaza. E boards it; Space climbs, X descends, the stick flies it.
// It lands on the street or on a roof, and goes back to its pad when it has been left far behind.
// =====================================================================
import './17_enemies.js'; // load order: the previous file first
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { $, CURB, HALF, actx, camYaw, groundY, keys, mapHooks, miniMarks, player, pushOut, roofUnder, scene, setJumpReq, sfxOut, state, whoosh } from './main.js';
import { _cp, drive, setToggleCar, toggleCar } from './11_cars.js';
import { banner } from './13_chaos.js';
import { perk } from './43_shop.js';
import { tr } from './i18n/i18n.ts';
const PAD = { x: 21, z: 23 };
export const heli = { x: PAD.x, y: CURB, z: PAD.z, vx: 0, vy: 0, vz: 0, sp: 0, yaw: 0.6, rot: 0, ride: false, grp: new THREE.Group(), main: null, tail: null, mark: { x: PAD.x, z: PAD.z, c: '#9ff8ff', on: true } };
{
  const col = new THREE.Color();
  const box = (w, h, d, x, y, z, c, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(x, y, z); const n = g.attributes.position.count, a = new Float32Array(n * 3); col.setHex(c); for (let k = 0; k < n; k++) { a[k * 3] = col.r; a[k * 3 + 1] = col.g; a[k * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const BLUE = 0x2f6fd6, WHITE = 0xf2f4f8, GLASS = 0x16263a, DARK = 0x1d2026;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.35 });
  const body = new THREE.Mesh(mergeGeometries([
    box(1.8, 1.5, 3.0, 0, 1.45, 0, BLUE), box(1.82, 0.28, 3.02, 0, 1.15, 0, WHITE), // cabin, with a white stripe
    box(1.6, 1.0, 1.3, 0, 1.7, 1.75, GLASS, 0.35), box(1.5, 0.7, 0.9, 0, 1.05, 1.9, BLUE), // windscreen and nose
    box(0.4, 0.4, 3.8, 0, 1.9, -3.3, BLUE), box(0.14, 1.5, 0.8, 0, 2.5, -4.9, WHITE), box(1.4, 0.1, 0.5, 0, 1.95, -4.7, WHITE), // tail boom, fin, tailplane
    box(0.5, 0.5, 0.7, 0, 2.4, 0, DARK), // rotor mast
    box(0.12, 0.12, 3.2, -0.95, 0.06, 0.2, DARK), box(0.12, 0.12, 3.2, 0.95, 0.06, 0.2, DARK), // skids and their struts
    box(0.1, 0.7, 0.1, -0.9, 0.4, 1.0, DARK), box(0.1, 0.7, 0.1, 0.9, 0.4, 1.0, DARK), box(0.1, 0.7, 0.1, -0.9, 0.4, -0.7, DARK), box(0.1, 0.7, 0.1, 0.9, 0.4, -0.7, DARK),
  ]), mat);
  body.castShadow = true; heli.grp.add(body);
  heli.main = new THREE.Mesh(mergeGeometries([box(8.4, 0.06, 0.36, 0, 0, 0, DARK), box(0.36, 0.06, 8.4, 0, 0, 0, DARK)]), mat);
  heli.main.position.set(0, 2.75, 0); heli.main.castShadow = true; heli.grp.add(heli.main);
  heli.tail = new THREE.Mesh(mergeGeometries([box(0.05, 1.7, 0.18, 0, 0, 0, DARK), box(0.05, 0.18, 1.7, 0, 0, 0, DARK)]), mat);
  heli.tail.position.set(0.2, 2.5, -4.95); heli.grp.add(heli.tail);
  heli.grp.rotation.order = 'YXZ'; heli.grp.position.set(heli.x, heli.y, heli.z); heli.grp.rotation.y = heli.yaw; scene.add(heli.grp);
  // the pad it lives on: a circle with an H, painted on the plaza
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#39404c'; c.beginPath(); c.arc(64, 64, 62, 0, 6.3); c.fill(); c.strokeStyle = '#ffd84a'; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 55, 0, 6.3); c.stroke();
  c.fillStyle = '#fff'; c.font = '900 76px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H', 64, 69);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const pad = new THREE.Mesh(new THREE.CircleGeometry(5.5, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3 }));
  pad.position.set(PAD.x, CURB + 0.05, PAD.z); pad.receiveShadow = true; scene.add(pad);
  miniMarks.push(heli.mark);
  mapHooks.big.push((g, m) => { g.fillStyle = '#9ff8ff'; g.strokeStyle = '#000'; g.lineWidth = 3; g.font = 'bold 24px "GC Num",sans-serif'; g.textAlign = 'center'; g.strokeText('H', m(heli.x), m(heli.z) + 8); g.fillText('H', m(heli.x), m(heli.z) + 8); });
}
// ---------- rotor sound: filtered noise chopped by the blades, over a low engine tone ----------
let snd = null;
/** v: 0 (silent) … 1 (full); called every frame, and with 0 while the game is paused */
export function heliSound(v) {
  if (!actx) return;
  if (!snd) {
    if (v <= 0) return;
    const buf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate), a = buf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    const n = actx.createBufferSource(); n.buffer = buf; n.loop = true;
    const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = 0.8;
    const chop = actx.createGain(); chop.gain.value = 0.5;
    const lfo = actx.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 13; const depth = actx.createGain(); depth.gain.value = 0.5; lfo.connect(depth); depth.connect(chop.gain);
    const eng = actx.createOscillator(); eng.type = 'sawtooth'; eng.frequency.value = 62; const eg = actx.createGain(); eg.gain.value = 0.18;
    const out = actx.createGain(); out.gain.value = 0;
    n.connect(f); f.connect(chop); chop.connect(out); eng.connect(eg); eg.connect(out); out.connect(sfxOut());
    n.start(); lfo.start(); eng.start(); snd = { out, lfo, eng };
  }
  snd.out.gain.setTargetAtTime(v * 0.16, actx.currentTime, 0.08);
  snd.lfo.frequency.value = 4 + v * 10; snd.eng.frequency.value = 40 + v * 24;
}
/** what the helicopter can rest on at its position: the street, or the roof below it */
const floorY = () => Math.max(groundY(heli.x, heli.z), roofUnder(heli.x, heli.z, heli.y + 0.5));
// E key / the ride button: the helicopter first if it is within reach, then cars
const _toggleCar = toggleCar;
setToggleCar(function () {
  if (heli.ride) {
    heli.ride = false; player.group.visible = true;
    _cp.set(heli.x + Math.cos(heli.yaw) * 2.2, heli.y, heli.z - Math.sin(heli.yaw) * 2.2); pushOut(_cp, 0.5);
    player.pos.set(_cp.x, heli.y + 0.2, _cp.z); player.vel.set(heli.vx, 0, heli.vz); player.vy = 0; player.onGround = false;
    $('tCar').classList.remove('on'); return;
  }
  if (!drive.car && Math.hypot(heli.x - player.pos.x, heli.z - player.pos.z) < 5.5 && Math.abs(heli.y - player.pos.y) < 4) {
    heli.ride = true; player.group.visible = false; whoosh(); $('tCar').classList.add('on');
    banner(tr('ヘリコプター', 'HELICOPTER'), tr('Space：上昇　X：下降　Shift：スピードアップ', 'Space: climb   X: descend   Shift: faster'));
    return;
  }
  return _toggleCar();
});
export function flyHeli(dt, ix, iz, dash) {
  const maxV = (dash ? 70 : 34) * perk.spd;
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
  const tx = (fx * iz + rx * ix) * maxV, tz = (fz * iz + rz * ix) * maxV;
  const up = (keys.Space ? 1 : 0) - (keys.KeyX || keys.ControlLeft ? 1 : 0), fl = floorY(), landed = heli.y <= fl + 0.02;
  const k = landed ? 0 : Math.min(1, dt * 2.5); // skids on the ground: it does not slide
  heli.vx += (tx - heli.vx) * k; heli.vz += (tz - heli.vz) * k; if (landed) heli.vx = heli.vz = 0;
  heli.vy += (up * 22 - heli.vy) * Math.min(1, dt * 3);
  setJumpReq(false);
  heli.x += heli.vx * dt; heli.y += heli.vy * dt; heli.z += heli.vz * dt;
  _cp.set(heli.x, heli.y, heli.z); pushOut(_cp, 3.6); if (_cp.x !== heli.x || _cp.z !== heli.z) { heli.vx *= 0.3; heli.vz *= 0.3; heli.x = _cp.x; heli.z = _cp.z; }
  heli.x = Math.max(-HALF - 200, Math.min(HALF + 200, heli.x)); heli.z = Math.max(-HALF - 200, Math.min(HALF + 200, heli.z));
  const f2 = floorY(); if (heli.y <= f2) { heli.y = f2; heli.vy = Math.max(0, heli.vy); }
  heli.y = Math.min(330, heli.y);
  heli.sp = Math.hypot(heli.vx, heli.vz);
  if (heli.sp > 2) heli.yaw += Math.atan2(Math.sin(Math.atan2(heli.vx, heli.vz) - heli.yaw), Math.cos(Math.atan2(heli.vx, heli.vz) - heli.yaw)) * Math.min(1, dt * 3);
  player.pos.set(heli.x, heli.y, heli.z); player.vel.set(0, 0, 0); player.vy = 0; player.onGround = true; player.facing = heli.yaw;
}
export function updateHeli(dt) {
  const g = heli.grp;
  if (!heli.ride) { // nobody at the controls: it settles onto whatever is below, and the rotor runs down
    const fl = floorY();
    heli.y = Math.max(fl, heli.y - 7 * dt); heli.vx *= 0.9; heli.vz *= 0.9; heli.vy = 0; heli.sp = 0;
    if (heli.y > fl) { heli.x += heli.vx * dt; heli.z += heli.vz * dt; }
    if (state === 'play' && (heli.x !== PAD.x || heli.z !== PAD.z) && Math.hypot(heli.x - player.pos.x, heli.z - player.pos.z) > 420) { heli.x = PAD.x; heli.z = PAD.z; heli.y = CURB; heli.yaw = 0.6; } // left far behind: back on its pad
    if (state !== 'play') heli.rot = 0;
  }
  const want = heli.ride ? 1 : heli.y > floorY() + 0.05 ? 0.7 : 0;
  heli.rot += (want - heli.rot) * Math.min(1, dt * (want > heli.rot ? 2.5 : 0.7));
  heli.main.rotation.y += dt * heli.rot * 30; heli.tail.rotation.x += dt * heli.rot * 44;
  g.position.set(heli.x, heli.y, heli.z);
  // the nose dips with speed, the body leans into a turn
  const c = Math.cos(heli.yaw), s = Math.sin(heli.yaw), fwd = heli.vx * s + heli.vz * c, side = heli.vx * c - heli.vz * s;
  g.rotation.set(Math.max(-0.3, Math.min(0.3, fwd * 0.006)), heli.yaw, Math.max(-0.3, Math.min(0.3, -side * 0.01)));
  heli.mark.x = heli.x; heli.mark.z = heli.z; heli.mark.on = !heli.ride && state === 'play';
  heliSound(heli.rot < 0.03 ? 0 : heli.rot * Math.max(0.15, 1 - Math.hypot(heli.x - player.pos.x, heli.z - player.pos.z) / 90));
}
