// =====================================================================
// TIME OF DAY — evening → night → morning → noon, each announced as it starts
// =====================================================================
import './21_ach.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, MATS, SUN_DIR, V3, renderer, scene, state, sun, toast } from './main.js';
import { world } from './10_destroy.js';
import { ACH } from './21_ach.js';
import { onLang, pick, tr } from './i18n/i18n.ts';
world.nights = 0;
const TOD = [
  { n: ['夕方', 'Evening'], top: 0x1b2150, mid: 0x7a5a9a, bot: 0xf0a07e, hemi: 1.7, sun: 2.6, sc: 0xffb98a, exp: 1.25, emi: 1.15, sd: [-0.7, 0.12, -0.7], ld: [-0.7, 0.42, -0.58],
    say: ['夕方になりました', 'Evening has come'] },
  { n: ['夜', 'Night'], top: 0x01020a, mid: 0x0b1030, bot: 0x242c60, hemi: 0.85, sun: 0.55, sc: 0x8fa8ff, exp: 1.2, emi: 1.7, sd: [0, -1, 0], ld: [0.35, 0.75, 0.3],
    say: ['夜になりました。夜のあいだはスコア1.5倍！', 'Night has fallen. Score ×1.5 until morning!'] },
  { n: ['朝', 'Morning'], top: 0x3f78d8, mid: 0xffb9a8, bot: 0xffe6b0, hemi: 1.9, sun: 2.4, sc: 0xffd9b0, exp: 1.2, emi: 0.7, sd: [0.7, 0.12, 0.7], ld: [0.7, 0.4, 0.58],
    say: ['朝になりました', 'Morning has come'] },
  { n: ['昼', 'Day'], top: 0x1f74ff, mid: 0x7fc0ff, bot: 0xd6ecff, hemi: 2.3, sun: 3.2, sc: 0xffffff, exp: 1.1, emi: 0.35, sd: [-0.4, 0.85, -0.3], ld: [-0.4, 0.85, -0.3],
    say: ['昼になりました', 'It is daytime'] },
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
export function todHud() { $('hudTod').textContent = pick(TOD[tod.cur].n) + (wx.label ? '・' + wx.label : '') + (tod.cur === 1 ? tr('（スコア×1.5）', ' (score ×1.5)') : ''); }
export function setTod(k, snap) {
  tod.cur = k; tod.t = 70 + Math.random() * 45; if (k === 1) world.nights++;
  todHud();
  if (snap) applyTod(1);
}
export function updateTod(dt) {
  if (state === 'play') {
    tod.t -= dt;
    if (tod.t <= 0) {
      const k = (tod.cur + 1) % TOD.length;
      setTod(k); toast(pick(TOD[k].say));
    }
  }
  applyTod(1 - Math.exp(-dt * 0.6));
}
ACH.push(['dn', ['夜ふかし', 'Night owl'], ['夜を3回むかえる', 'See three nights fall'], () => world.nights >= 3]);
onLang(todHud);
