// =====================================================================
// NEON SIGNS — glowing signboards for businesses that do not exist. Two kinds: tall ones sticking
// out over the pavement, and wide shop signs flat on the wall at eye level (the camera looks down,
// so those are the ones you actually read). Shoot one and it garbles into a different word.
// They go down with their building.
// =====================================================================
import './43_shop.js'; // load order: the previous file first
import * as THREE from 'three';
import { BLOCK, N, blockMin, blocks, player, scene, solidAt, spark, toast } from './main.js';
import { debrisBurst, pickNow, world } from './10_destroy.js';
import { _cp, _o } from './11_cars.js';
import { EVENTS, NEWS, addChaos } from './13_chaos.js';
import { ACH } from './21_ach.js';
world.signHit = 0;
const SIGN_TALL = ['虚無', '電波', '残業', '焼肉', 'ソーセージ', '部長', '納期', '概念', '税', '無', 'イス', '月曜', '定時', 'うどん', '受信中', '圏外', '有給', '来世', '営業中', '閉店', '歯科', '居酒屋虚無', '質', 'カラオケ', 'サウナ', '占い', '休業', '会社'];
const SIGN_WIDE = ['居酒屋 虚無', '焼肉 概念', '電波ドリンク', '歯科（こわい）', 'ホテル来世', '本日休業（毎日）', '定時で帰る店', 'うどん（のびてる）', 'カラオケ無音', '喫茶 圏外', '不動産（更地）', 'スナック納期', '残業バー', '税務署（概念）', '占い あたらない', 'サウナ 整わない', '部長の店', 'ソーセージ専門', 'イス屋', '受信料', '有給センター', '銭湯 ぬるい', 'パン（かたい）', 'クリーニング虚無', '薬局（気休め）', '塾 わからない', '月曜ぎらい', '質屋 しち'];
const SIGN_NEON = ['#ff4ad0', '#4affea', '#ffe14a', '#7dff8a', '#ff8a3a', '#9ab8ff'];
export const signs = [], signGrid = new Map(), signSets = [];
let signT = 0, signScramble = 0;
function makeSignSet(words, W, H, max, wide) {
  const NW = words.length, CW = wide ? 320 : 64, CH = wide ? 72 : 304, cv = document.createElement('canvas');
  cv.width = wide ? CW : CW * NW; cv.height = wide ? CH * NW : CH; const c = cv.getContext('2d');
  c.textAlign = 'center'; c.textBaseline = 'middle';
  words.forEach((w, k) => {
    const x0 = wide ? 0 : k * CW, y0 = wide ? k * CH : 0, col = SIGN_NEON[k % SIGN_NEON.length];
    c.fillStyle = '#0d0714'; c.fillRect(x0, y0, CW, CH);
    c.strokeStyle = col; c.lineWidth = 4; c.shadowColor = col; c.shadowBlur = 10; c.strokeRect(x0 + 5, y0 + 5, CW - 10, CH - 10);
    c.fillStyle = '#ffffff';
    if (wide) {
      let fs = 44; c.font = `900 ${fs}px sans-serif`; while (fs > 16 && c.measureText(w).width > CW - 30) { fs -= 2; c.font = `900 ${fs}px sans-serif`; }
      c.fillText(w, x0 + CW / 2, y0 + CH / 2 + 2);
    } else {
      const n = w.length, fs = Math.min(46, Math.floor((CH - 34) / n) - 4); c.font = `900 ${fs}px sans-serif`;
      for (let i = 0; i < n; i++) c.fillText(w[i] === 'ー' ? '｜' : w[i], x0 + CW / 2, 17 + (CH - 34) * (i + 0.5) / n + 2);
    }
    c.shadowBlur = 0;
  });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  // two quads back to back, so a tall sign reads the right way round from both ends of the street
  const w = W / 2, h = H / 2, z = 0.16, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-w, -h, z, w, -h, z, w, h, z, -w, h, z, w, -h, -z, -w, -h, -z, -w, h, -z, w, h, -z], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const col = new THREE.InstancedBufferAttribute(new Float32Array(max), 1); g.setAttribute('aCol', col);
  const mat = new THREE.MeshBasicMaterial({ map: tex });
  const pick = wide ? `vMapUv.y = ( vMapUv.y + ${(NW - 1).toFixed(1)} - aCol ) / ${NW.toFixed(1)};` : `vMapUv.x = ( vMapUv.x + aCol ) / ${NW.toFixed(1)};`;
  mat.onBeforeCompile = (sh) => { // each instance shows one cell of the atlas
    sh.vertexShader = sh.vertexShader.replace('#include <common>', 'attribute float aCol;\n#include <common>').replace('#include <uv_vertex>', `#include <uv_vertex>\n#ifdef USE_MAP\n\t${pick}\n#endif`);
  };
  mat.customProgramCacheKey = () => (wide ? 'signWide' : 'signTall');
  const face = new THREE.InstancedMesh(g, mat, max); face.frustumCulled = false; scene.add(face);
  const body = new THREE.InstancedMesh(new THREE.BoxGeometry(W + 0.06, H + 0.08, 0.27), new THREE.MeshBasicMaterial({ color: 0x07050b }), max); body.frustumCulled = false; scene.add(body);
  const set = { words, W, H, max, n: 0, face, body, col, mat }; signSets.push(set); return set;
}
export const signTall = makeSignSet(SIGN_TALL, 1.3, 6.2, 1700, false), signWide = makeSignSet(SIGN_WIDE, 5.4, 1.25, 1900, true);
const skey = (x, z) => (Math.floor(x / 8) + 512) * 1024 + Math.floor(z / 8) + 512;
function signDraw(s, show) {
  const k = show ? s.sc : 0.0001, t = s.set;
  _o.position.set(s.x, s.y, s.z); _o.rotation.set(0, s.yaw, 0); _o.scale.set(k, k, k); _o.updateMatrix(); _o.scale.set(1, 1, 1);
  t.face.setMatrixAt(s.i, _o.matrix); t.body.setMatrixAt(s.i, _o.matrix); t.face.instanceMatrix.needsUpdate = t.body.instanceMatrix.needsUpdate = true;
}
function signWord(s, k) { s.w = k; s.set.col.array[s.i] = k; s.set.col.needsUpdate = true; }
function signAdd(set, r, x, y, z, yaw, sc) {
  if (set.n >= set.max || solidAt(x, y, z, 0.25)) return; // full, or another building is in the way
  const s = { i: set.n++, set, r, x, y, z, yaw, sc, w: 0, up: true };
  signs.push(s); signWord(s, Math.floor(Math.random() * set.words.length)); signDraw(s, true);
  const key = skey(x, z); let L = signGrid.get(key); if (!L) signGrid.set(key, L = []); L.push(s);
}
{
  const all = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const r of blocks[i][j].rects) {
    if (r.tower || r.h - r.base < 7 || r.x1 - r.x0 < 7 || r.z1 - r.z0 < 7) continue;
    // only on the wall nearest a street, so the signs hang over pavements rather than back alleys
    const bx = blockMin(i), bz = blockMin(j), ds = [bx + BLOCK - r.x1, r.x0 - bx, bz + BLOCK - r.z1, r.z0 - bz];
    let e = 0; for (let k = 1; k < 4; k++) if (ds[k] < ds[e]) e = k;
    if (ds[e] < 11) { r.signE = e; all.push(r); }
  }
  for (let k = all.length - 1; k > 0; k--) { const m = Math.floor(Math.random() * (k + 1)); const t = all[k]; all[k] = all[m]; all[m] = t; }
  for (const r of all) {
    const e = r.signE, len = e < 2 ? r.z1 - r.z0 : r.x1 - r.x0;
    // a wide shop sign flat on the wall, just above head height
    if (Math.random() < 0.8) {
      const sc = Math.min(0.85 + Math.random() * 0.5, (len - 1) / signWide.W), u = signWide.W * sc / 2 + 0.5 + Math.random() * (len - signWide.W * sc - 1), y = r.base + 3 + Math.random() * 1.3;
      if (e === 0) signAdd(signWide, r, r.x1 + 0.3, y, r.z0 + u, Math.PI / 2, sc); else if (e === 1) signAdd(signWide, r, r.x0 - 0.3, y, r.z0 + u, -Math.PI / 2, sc);
      else if (e === 2) signAdd(signWide, r, r.x0 + u, y, r.z1 + 0.3, 0, sc); else signAdd(signWide, r, r.x0 + u, y, r.z0 - 0.3, Math.PI, sc);
    }
    // tall ones sticking out, several on a wide building, like a street that has given up on zoning
    if (r.h - r.base < 16) continue;
    const n = Math.max(1, Math.floor(len / 9));
    for (let m = 0; m < n; m++) {
      if (Math.random() < 0.25) continue;
      const sc = Math.min(1.3 + Math.random() * 0.7, (r.h - r.base - 7) / signTall.H), off = (signTall.W / 2 + 0.12) * sc;
      const y = r.base + 5.2 + signTall.H * sc / 2 + Math.random() * 1.5, u = 2 + (m + 0.15 + Math.random() * 0.7) / n * (len - 4);
      if (e === 0) signAdd(signTall, r, r.x1 + off, y, r.z0 + u, 0, sc); else if (e === 1) signAdd(signTall, r, r.x0 - off, y, r.z0 + u, 0, sc);
      else if (e === 2) signAdd(signTall, r, r.x0 + u, y, r.z1 + off, Math.PI / 2, sc); else signAdd(signTall, r, r.x0 + u, y, r.z0 - off, Math.PI / 2, sc);
    }
  }
  for (const t of signSets) t.face.count = t.body.count = Math.max(1, t.n);
}
const SIGN_LINES = ['文字化けしました', '看板「言いたいことが変わった」', 'ネオンが別の人格に', '店名変更（無届け）', '看板が受信した'];
export function hitSign(q) {
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const L = signGrid.get(skey(q.x + a * 8, q.z + b * 8)); if (!L) continue;
    for (const s of L) {
      if (!s.up) continue;
      const dx = q.x - s.x, dz = q.z - s.z, cs = Math.cos(s.yaw), sn = Math.sin(s.yaw);
      if (Math.abs(dx * cs - dz * sn) < s.set.W * s.sc / 2 + 0.4 && Math.abs(dx * sn + dz * cs) < 1.5 && Math.abs(q.y - s.y) < s.set.H * s.sc / 2 + 0.4) {
        let k = Math.floor(Math.random() * (s.set.words.length - 1)); if (k >= s.w) k++; signWord(s, k);
        world.signHit++; spark(q, 2.2, 0xff4ad0, 0.25); addChaos(15); if (Math.random() < 0.3) toast(`${pickNow(SIGN_LINES)}：「${s.set.words[k]}」`);
        return true;
      }
    }
  }
  return false;
}
export function updateSigns(dt, t) {
  const glow = 0.88 + 0.12 * Math.sin(t * 7) * Math.sin(t * 1.3); for (const st of signSets) st.mat.color.setScalar(glow); // the whole city's neon breathes a little
  if (signScramble > 0) { signScramble -= dt; for (let k = 0; k < 30; k++) { const s = signs[Math.floor(Math.random() * signs.length)]; if (s) signWord(s, Math.floor(Math.random() * s.set.words.length)); } }
  signT -= dt; if (signT > 0) return; signT = 0.4;
  for (const s of signs) { // a sign shares its building's fate
    const up = !s.r.dead;
    if (up === s.up) continue;
    s.up = up; signDraw(s, up);
    if (!up && Math.hypot(s.x - player.pos.x, s.z - player.pos.z) < 130) { _cp.set(s.x, s.y, s.z); spark(_cp, 4, 0xff4ad0, 0.4); debrisBurst(s.x, s.y, s.z, 3, 1, 2); }
  }
}
EVENTS.push({ n: '看板が、いっせいに文字化け', s: '街じゅうのネオンが、言いたいことを見失いました', d: 12, on() { signScramble = 12; }, off() { signScramble = 0; } });
ACH.push(['ne1', '文字化け職人', 'ネオン看板を20回撃って、別の言葉にする', () => world.signHit >= 20]);
NEWS.push('【景観】ネオン看板「虚無」が人気。店の実体はない', '【苦情】看板の文字が撃たれるたびに変わり、常連が迷子に', '【経済】「居酒屋 虚無」、本日も満席（無人）');
