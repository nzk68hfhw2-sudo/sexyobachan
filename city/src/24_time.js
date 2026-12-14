// =====================================================================
// TIME OF DAY — evening → night → morning → noon, announced without warning (and sometimes out of order)
// =====================================================================
import './23_wave.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, MATS, SUN_DIR, V3, renderer, scene, state, sun, toast } from './main.js';
import { pickNow, world } from './10_destroy.js';
import { ACH } from './21_ach.js';
world.nights = 0;
const TOD = [
  { n: '夕方', top: 0x1b2150, mid: 0x7a5a9a, bot: 0xf0a07e, hemi: 1.7, sun: 2.6, sc: 0xffb98a, exp: 1.25, emi: 1.15, sd: [-0.7, 0.12, -0.7], ld: [-0.7, 0.42, -0.58],
    say: ['【時報】夕方です。帰れません', '空が照れています（夕焼け）', '夕焼けは昨日の使い回しです'] },
  { n: '夜', top: 0x01020a, mid: 0x0b1030, bot: 0x242c60, hemi: 0.85, sun: 0.55, sc: 0x8fa8ff, exp: 1.2, emi: 1.7, sd: [0, -1, 0], ld: [0.35, 0.75, 0.3],
    say: ['【時報】夜になりました（予告なし）。深夜手当でカオス度1.5倍', '太陽が早退しました。夜間はカオス度1.5倍', '空の電気を消しました（節電）。深夜手当つきます'] },
  { n: '朝', top: 0x3f78d8, mid: 0xffb9a8, bot: 0xffe6b0, hemi: 1.9, sun: 2.4, sc: 0xffd9b0, exp: 1.2, emi: 0.7, sd: [0.7, 0.12, 0.7], ld: [0.7, 0.4, 0.58],
    say: ['【時報】朝です。昨日の続きです', '太陽が出勤しました（遅刻）', '朝が来ました。頼んでないのに'] },
  { n: '昼', top: 0x1f74ff, mid: 0x7fc0ff, bot: 0xd6ecff, hemi: 2.3, sun: 3.2, sc: 0xffffff, exp: 1.1, emi: 0.35, sd: [-0.4, 0.85, -0.3], ld: [-0.4, 0.85, -0.3],
    say: ['【時報】昼です。影が短い。命も短い', '太陽が本気を出しています', '昼になりました。夜だった人は起きてください'] },
];
export const tod = { cur: 0, t: 75, emi: 1.15, hemi: scene.children.find((o) => o.isHemisphereLight) };
// the weather (51_sky.js) leans on the time of day through these: light ×, how overcast the sky is (0..1), fog density, HUD label
export const wx = { sunK: 1, hemiK: 1, grey: 0, fog: 0.00085, label: '' };
const _tc = new THREE.Color(), _tv = new V3();
// an overcast sky keeps the brightness of the hour but loses most of its colour
function skyCol(hex) { _tc.setHex(hex); if (wx.grey > 0) { const l = (_tc.r * 0.3 + _tc.g * 0.5 + _tc.b * 0.2) * 0.82; _tc.r += (l * 0.94 - _tc.r) * wx.grey; _tc.g += (l - _tc.g) * wx.grey; _tc.b += (l * 1.08 - _tc.b) * wx.grey; } return _tc; }
function applyTod(a) {
  const c = TOD[tod.cur], u = scene.userData.sky.material.uniforms;
  if (!world.skyHold) { u.top.value.lerp(skyCol(c.top), a); u.mid.value.lerp(skyCol(c.mid), a); u.bot.value.lerp(skyCol(c.bot), a); scene.fog.color.copy(u.bot.value); }
  u.sun.value.lerp(_tv.set(c.sd[0], c.sd[1] - wx.grey * 1.2, c.sd[2]).normalize(), a); if (u.sun.value.lengthSq() > 1e-6) u.sun.value.normalize(); // clouds hide the sun's disc
  SUN_DIR.lerp(_tv.set(c.ld[0], c.ld[1], c.ld[2]).normalize(), a).normalize(); // shadows point away from where the sun (or the moon) is
  tod.hemi.intensity += (c.hemi * wx.hemiK - tod.hemi.intensity) * a; sun.intensity += (c.sun * wx.sunK - sun.intensity) * a; sun.color.lerp(_tc.setHex(c.sc), a);
  scene.fog.density += (wx.fog - scene.fog.density) * a;
  renderer.toneMappingExposure += (c.exp - renderer.toneMappingExposure) * a;
  tod.emi += (c.emi - tod.emi) * a; for (const k in MATS) MATS[k].emissiveIntensity = tod.emi;
}
export function todHud() { $('hudTod').textContent = TOD[tod.cur].n + (wx.label ? '・' + wx.label : '') + (tod.cur === 1 ? '（×1.5）' : ''); }
export function setTod(k, snap) {
  tod.cur = k; tod.t = 70 + Math.random() * 45; if (k === 1) world.nights++;
  todHud();
  if (snap) applyTod(1);
}
export function updateTod(dt) {
  if (state === 'play') {
    tod.t -= dt;
    if (tod.t <= 0) {
      let k = (tod.cur + 1) % TOD.length, msg = null;
      if (Math.random() < 0.14) { k = (tod.cur + 2 + Math.floor(Math.random() * 2)) % TOD.length; msg = `時間の順番を間違えました → ${TOD[k].n}${k === 1 ? '（カオス度1.5倍）' : ''}`; }
      setTod(k); toast(msg || pickNow(TOD[k].say));
    }
  }
  applyTod(1 - Math.exp(-dt * 0.6));
}
ACH.push(['dn', '徹夜（3回）', '夜を3回むかえる', () => world.nights >= 3]);
