/* モフッター 本体 */
(function () {
'use strict';

/* 外部サイトで公開するときだけ自前プロキシのURLを入れる。APIキーは絶対にここへ書かない。 */
const PROXY_URL = '';
const STORE_KEY = 'mofutter.v1';
const OUT = '#3b2f2b';

/* ============ 住人 ============ */
const GROUPS = window.MOFU_GROUPS, SPEECH = window.MOFU_SPEECH;
const C = {}, IDS = [];
function parseLook(s) {
  const o = {};
  String(s || '').split(/\s+/).forEach(t => { if (!t) return; const i = t.indexOf('='); if (i < 0) o[t] = true; else o[t.slice(0, i)] = t.slice(i + 1); });
  return o;
}
window.MOFU_ROWS.forEach(r => {
  C[r[0]] = { id: r[0], n: r[1], g: r[2], sp: r[3], L: parseLook(r[4]), bio: r[5], post: r[6], img: r[7] || '' };
  IDS.push(r[0]);
});
const CORE = ['kimo', 'jeff', 'koala', 'hopepin', 'matcha', 'ochibi', 'uza', 'shiro', 'wanwan', 'celeb'];
const GROUP_BG = { kihon: 'mountain', core: 'yakitori', jeff: 'room', oji: 'station', cls: 'school', work: 'office', love: 'mall', net: 'room', food: 'cafe', chill: 'chill', etc: 'mountain', early: 'office', other: 'sky', mochi: 'lab', human: 'room', michin: 'seoul', abroad: 'shanghai' };
const GROUP_TINT = { kihon: '#dfeee0', core: '#ffd9e2', jeff: '#e4e9f2', oji: '#e9e2d3', cls: '#f3e7bf', work: '#d8e6f3', love: '#f9d8ea', net: '#e2dcf3', food: '#fbe3c4', chill: '#d5ecc9', etc: '#e6f0f3', early: '#e5e5e5', other: '#d6eef0', mochi: '#f6e0c8', human: '#f1e1d6', michin: '#d9e3f7', abroad: '#f8d6d0' };
const BGS = { yakitori: '赤羽の焼き鳥屋', konbini: '深夜のコンビニ', station: 'モフ山駅前', room: '部屋', mountain: 'モフ山', cafe: 'カフェ・定食屋', mall: 'にゃんにゃんモール', lab: '研究所', alley: '裏モフ通り', hotel: 'キモモフホテル', office: 'オフィス', school: '学校', pinkmura: 'ピンクほっぺ村', chill: 'チル横丁', seoul: 'ミチン山(ソウル)', shanghai: '毛福山', stage: 'ライブ会場', sky: '空' };
const MOODS = { normal: 'ふつう', happy: 'にこにこ', sad: 'しょんぼり', angry: 'ぷんぷん', shock: 'びっくり', nyoon: 'にょーん' };
const PROPS = ['🍢', '🥖', '🍎', '📱', '🥤', '🎂', '🍜', '🥙', '💧', '💻', '🎤', '📚', '💴', '💗', '📷', '🪻', '🍡', '☕'];
const TAGS = ['#ニャンフェタミンやめよう', '#キモモフホテル星1.2', '#競猫', '#茶モフブーム再来', '#価格がバグってる店', '#モフメイドスカート', '#北海道物産展毎日', '#NECKOMODE', '#8月32日', '#脈ナシLINE'];
const LEVELS = [[0, '湧きたての白モフ'], [3, 'そこら辺の白モフ'], [10, '駅前の顔なじみ'], [25, 'モフッター中堅'], [50, 'インフルエンサーモフ'], [100, 'モフ山の顔'], [IDS.length, 'モフ山の伝説']];

/* ============ 小道具 ============ */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const hx = v => '#' + String(v).replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function clip(s, n) { const a = Array.from(String(s == null ? '' : s).trim()); return a.length > n ? a.slice(0, n - 1).join('') + '…' : a.join(''); }
function ago(ts) {
  const d = Math.max(0, Date.now() - ts) / 1000;
  if (d < 60) return 'いま'; if (d < 3600) return Math.floor(d / 60) + '分'; if (d < 86400) return Math.floor(d / 3600) + '時間';
  return Math.floor(d / 86400) + '日';
}
function firstEmoji(s) {
  s = String(s || '').trim(); if (!s) return '';
  try { const seg = new Intl.Segmenter('ja', { granularity: 'grapheme' }); for (const x of seg.segment(s)) return x.segment.slice(0, 8); } catch (e) { }
  return Array.from(s).slice(0, 1).join('');
}

/* ============ 絵: 住人 ============ */
function eye(x, y, style, col) {
  const k = `stroke="${OUT}" stroke-width="2.2" stroke-linecap="round" fill="none"`;
  switch (style) {
    case 'big': return `<circle cx="${x}" cy="${y}" r="6" fill="${col}"/><circle cx="${x}" cy="${y}" r="3.2" fill="#1d1a1a"/><circle cx="${x - 2}" cy="${y - 2.2}" r="1.7" fill="#fff"/>`;
    case 'wide': return `<circle cx="${x}" cy="${y}" r="5" fill="${col}"/><circle cx="${x - 1.4}" cy="${y - 1.6}" r="1.3" fill="#fff"/>`;
    case 'sleepy': return `<path d="M${x - 5} ${y - 1} q5 4 10 0" ${k}/>`;
    case 'closed': return `<path d="M${x - 5} ${y + 2} q5 -6 10 0" ${k}/>`;
    case 'uru': return `<circle cx="${x}" cy="${y}" r="6.2" fill="${col}"/><circle cx="${x - 2}" cy="${y - 2.4}" r="2.1" fill="#fff"/><circle cx="${x + 2.2}" cy="${y + 2}" r="1.2" fill="#fff"/>`;
    case 'spiral': return `<circle cx="${x}" cy="${y}" r="5.4" fill="#fff" stroke="${OUT}" stroke-width="1.4"/><path d="M${x} ${y} m-3 0 a3 3 0 1 1 3 3 a1.6 1.6 0 1 1 1.4 -2.4" ${k} stroke-width="1.3"/>`;
    case 'x': return `<path d="M${x - 4} ${y - 4} l8 8 M${x + 4} ${y - 4} l-8 8" ${k}/>`;
    default: return `<circle cx="${x}" cy="${y}" r="3.5" fill="${col}"/><circle cx="${x - 1}" cy="${y - 1.2}" r="1" fill="#fff"/>`;
  }
}
function creature(L, mood) {
  const sp = L.sp || 'mofu', c = hx(L.c || 'fffdf8');
  const S1 = `stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  const ein = hx(L.ear || 'f6b3c1'), hc = hx(L.hc || 'd6303c');
  const BODY = `<path d="M10 94 C3 58 21 27 50 27 C79 27 97 58 90 94 Q50 100 10 94Z" fill="${c}" ${S1}/>`;
  let s = '', over = '', ey = 57, ex1 = 37, ex2 = 63, my = 0, face = true, catnose = false, mouth = true;

  if (sp === 'mofu' || sp === 'cat' || sp === 'kit') {
    if (!L.noear) s += `<path d="M21 46 L19 12 L46 31Z" fill="${c}" ${S1}/><path d="M79 46 L81 12 L54 31Z" fill="${c}" ${S1}/><path d="M26 37 L25 21 L38 30Z" fill="${ein}"/><path d="M74 37 L75 21 L62 30Z" fill="${ein}"/>`;
    else s += `<path d="M24 38 Q22 28 34 31Z" fill="${c}" ${S1}/><path d="M76 38 Q78 28 66 31Z" fill="${c}" ${S1}/>`;
    s += BODY; catnose = true;
    if (sp !== 'mofu') over += `<path d="M24 62 h-12 M24 67 l-12 3 M76 62 h12 M76 67 l12 3" stroke="${OUT}" stroke-width="1.3" stroke-linecap="round"/>`;
  } else if (sp === 'dog') {
    s += BODY + `<path d="M22 38 Q2 44 9 74 Q22 78 28 50Z" fill="#8a5527" ${S1}/><path d="M78 38 Q98 44 91 74 Q78 78 72 50Z" fill="#8a5527" ${S1}/><ellipse cx="50" cy="69" rx="17" ry="12" fill="#f1d3ae"/><ellipse cx="50" cy="62.5" rx="5.5" ry="3.8" fill="#221a18"/>`;
    my = 4;
  } else if (sp === 'bichon') {
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += `<circle cx="${(50 + Math.cos(a) * 30).toFixed(1)}" cy="${(52 + Math.sin(a) * 28).toFixed(1)}" r="13" fill="${c}" ${S1}/>`; }
    s += `<path d="M18 96 Q20 76 50 76 Q80 76 82 96Z" fill="${c}" ${S1}/><circle cx="50" cy="52" r="33" fill="${c}"/><ellipse cx="50" cy="62" rx="4.6" ry="3.4" fill="#221a18"/>`;
    ey = 53; my = 3;
  } else if (sp === 'koala') {
    s += `<circle cx="17" cy="38" r="16" fill="${c}" ${S1}/><circle cx="83" cy="38" r="16" fill="${c}" ${S1}/><circle cx="17" cy="38" r="8" fill="#e9dfe2"/><circle cx="83" cy="38" r="8" fill="#e9dfe2"/>` + BODY + `<ellipse cx="50" cy="63" rx="7" ry="9.5" fill="#2a2423"/>`;
    ey = 54; my = 10;
  } else if (sp === 'penguin') {
    s += BODY + `<path d="M25 93 C19 62 30 41 50 41 C70 41 81 62 75 93 Q50 97 25 93Z" fill="#fff"/><path d="M43 62 L57 62 L50 71Z" fill="#f2a03a" ${S1} stroke-width="1.6"/>`;
    mouth = false;
  } else if (sp === 'human') {
    const hair = hx(L.hair || '2a1c16'), hs = L.hs || 'short';
    s += `<path d="M12 100 Q14 78 50 76 Q86 78 88 100Z" fill="${hx(L.cloth || '6f8fb0')}" ${S1}/>`;
    if (hs === 'long') s += `<path d="M22 44 Q14 72 22 88 L36 88 Q28 62 32 44Z" fill="${hair}" ${S1}/><path d="M78 44 Q86 72 78 88 L64 88 Q72 62 68 44Z" fill="${hair}" ${S1}/>`;
    if (hs === 'bun') s += `<circle cx="50" cy="15" r="9" fill="${hair}" ${S1}/>`;
    s += `<circle cx="50" cy="48" r="27" fill="${c}" ${S1}/>`;
    if (hs === 'perm') { for (let i = 0; i < 7; i++) s += `<circle cx="${22 + i * 9.3}" cy="${30 - Math.sin(i / 6 * Math.PI) * 10}" r="9" fill="${hair}" ${S1}/>`; }
    else if (hs === 'bald') s += `<path d="M24 42 q2 -6 6 -9 M76 42 q-2 -6 -6 -9" stroke="${hair}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    else s += `<path d="M23 48 Q20 19 50 19 Q80 19 77 48 Q66 31 50 33 Q34 31 23 48Z" fill="${hair}" ${S1}/>`;
    ey = 50; ex1 = 40; ex2 = 60; my = -4; face = true;
  } else if (sp === 'chip') {
    s += `<circle cx="26" cy="31" r="10" fill="${c}" ${S1}/><circle cx="74" cy="31" r="10" fill="${c}" ${S1}/>` + BODY + `<path d="M46 28 h8 v15 q-4 3 -8 0Z" fill="#5d3b1c"/><ellipse cx="24" cy="70" rx="13" ry="11" fill="#f0d9b5" ${S1}/><ellipse cx="76" cy="70" rx="13" ry="11" fill="#f0d9b5" ${S1}/>`;
    catnose = true;
  } else if (sp === 'bear') {
    s += `<circle cx="22" cy="32" r="12" fill="${c}" ${S1}/><circle cx="78" cy="32" r="12" fill="${c}" ${S1}/>` + BODY + `<ellipse cx="50" cy="68" rx="15" ry="11" fill="#f3ddb4"/><ellipse cx="50" cy="62.5" rx="5" ry="3.6" fill="#2a2423"/>`;
    my = 4;
  } else if (sp === 'eleph') {
    s += `<ellipse cx="11" cy="56" rx="14" ry="21" fill="${c}" ${S1}/><ellipse cx="89" cy="56" rx="14" ry="21" fill="${c}" ${S1}/>` + BODY + `<path d="M44 61 Q42 86 54 88 Q62 88 60 80 Q53 81 56 61Z" fill="${c}" ${S1}/>`;
    mouth = false; ey = 54;
  } else if (sp === 'frog') {
    s += `<circle cx="31" cy="38" r="13" fill="${c}" ${S1}/><circle cx="69" cy="38" r="13" fill="${c}" ${S1}/><ellipse cx="50" cy="68" rx="41" ry="28" fill="${c}" ${S1}/><circle cx="31" cy="37" r="7.5" fill="#fff"/><circle cx="69" cy="37" r="7.5" fill="#fff"/><circle cx="31" cy="37" r="3.4" fill="#1d1a1a"/><circle cx="69" cy="37" r="3.4" fill="#1d1a1a"/><path d="M24 70 Q50 86 76 70" fill="none" ${S1}/>`;
    face = false;
  } else if (sp === 'pudding') {
    s += `<path d="M22 93 L31 40 Q50 31 69 40 L78 93 Q50 99 22 93Z" fill="#f6d77a" ${S1}/><path d="M30 47 L31 40 Q50 31 69 40 L70 47 Q61 56 50 49 Q39 57 30 47Z" fill="#8a4b1f" ${S1}/>`;
    ey = 66; my = 9;
  } else if (sp === 'garlic') {
    s += `<path d="M50 12 Q54 30 73 44 Q93 62 78 85 Q66 97 50 94 Q34 97 22 85 Q7 62 27 44 Q46 30 50 12Z" fill="#fbf6ea" ${S1}/><path d="M38 44 Q30 66 38 90 M62 44 Q70 66 62 90" stroke="#d9cfb8" stroke-width="1.6" fill="none"/>`;
    ey = 62; my = 6;
  } else if (sp === 'snail') {
    s += `<path d="M22 72 L15 46 M32 72 L32 44" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/><circle cx="15" cy="44" r="5" fill="#fff" ${S1}/><circle cx="32" cy="42" r="5" fill="#fff" ${S1}/><circle cx="15" cy="44" r="1.8" fill="#1d1a1a"/><circle cx="32" cy="42" r="1.8" fill="#1d1a1a"/><circle cx="62" cy="52" r="29" fill="#c9a06a" ${S1}/><path d="M62 52 m-18 0 a18 18 0 1 1 18 18 a11 11 0 1 1 9 -17 a5 5 0 1 1 -8 -3" fill="none" stroke="#7a5a30" stroke-width="2.4"/><path d="M8 94 Q6 70 28 72 L94 82 Q98 95 82 95Z" fill="#f3e3b5" ${S1}/><path d="M16 84 q4 3 8 0" fill="none" stroke="${OUT}" stroke-width="1.8" stroke-linecap="round"/>`;
    face = false;
  } else if (sp === 'jelly') {
    s += `<path d="M12 94 C8 56 26 34 50 34 C74 34 92 56 88 94 Q50 100 12 94Z" fill="${c}" fill-opacity=".88" ${S1}/><path d="M26 58 Q30 44 42 42" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>`;
    ey = 62; my = 5;
  }

  if (L.patch && sp !== 'bichon') s += `<path d="M22 45 Q28 28 46 29 Q41 42 30 48Z" fill="${hx(L.patch)}"/><path d="M78 45 Q72 28 54 29 Q59 42 70 48Z" fill="${hx(L.patch)}"/>`;
  if (L.tabby) { const t = hx(L.tabby); s += `<path d="M43 30 v8 M50 28 v11 M57 30 v8 M12 68 h9 M11 77 h9 M88 68 h-9 M89 77 h-9" stroke="${t}" stroke-width="3" stroke-linecap="round"/>`; }
  if (L.belly && sp !== 'penguin') s += `<ellipse cx="50" cy="82" rx="25" ry="13" fill="${hx(L.belly)}"/>`;
  if (L.dress) s += `<path d="M11.5 82 Q50 72 88.5 82 L90 94 Q50 100 10 94Z" fill="${hx(L.dress)}" ${S1}/>`;
  if (L.spots) { const t = hx(L.spots); s += `<circle cx="22" cy="74" r="4" fill="${t}"/><circle cx="78" cy="62" r="3.4" fill="${t}"/><circle cx="60" cy="88" r="3" fill="${t}"/><circle cx="34" cy="88" r="2.6" fill="${t}"/>`; }
  if (L.pepperoni) s += `<circle cx="24" cy="78" r="5" fill="#c8402f"/><circle cx="74" cy="74" r="5" fill="#c8402f"/><circle cx="52" cy="88" r="4.4" fill="#c8402f"/><circle cx="66" cy="38" r="3.6" fill="#c8402f"/>`;
  if (L.bald) s += `<ellipse cx="50" cy="35" rx="17" ry="7.5" fill="#f8dcd0"/><path d="M44 31 q-1 -6 1 -9 M50 30 q0 -7 0 -10 M56 31 q1 -6 -1 -9" stroke="${OUT}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  if (L.hairline) s += `<path d="M34 40 Q50 24 66 40 Q50 34 34 40Z" fill="#f8dcd0"/>`;

  if (face) {
    const col = hx(L.eye || '2b2523');
    let st = L.eyes || 'dot', m = mood || 'normal';
    if (m === 'happy') st = 'closed'; else if (m === 'sad') st = 'uru'; else if (m === 'shock') st = 'wide';
    if (st === 'odd') s += eye(ex1, ey, 'big', col) + eye(ex2, ey, 'big', hx(L.eye2 || 'c9902f'));
    else s += eye(ex1, ey, st, col) + eye(ex2, ey, st, col);
    if (m === 'angry') s += `<path d="M${ex1 - 7} ${ey - 11} L${ex1 + 6} ${ey - 6} M${ex2 + 7} ${ey - 11} L${ex2 - 6} ${ey - 6}" stroke="${OUT}" stroke-width="2.8" stroke-linecap="round"/>`;
    if (L.tear || m === 'sad') s += `<path d="M${ex2 + 4} ${ey + 6} q-3 6 0 8 q3 -2 0 -8Z" fill="#7fc4ea"/>`;
    if (catnose) s += `<path d="M48.2 61.5 h3.6 l-1.8 2.3Z" fill="#e58aa0"/>`;
    const Y = 65 + my;
    if (mouth) {
      if (L.open || m === 'nyoon' || m === 'shock') s += `<ellipse cx="50" cy="${Y + 4}" rx="5" ry="6" fill="#5a2a2a"/><ellipse cx="50" cy="${Y + 7}" rx="3" ry="2.4" fill="#f28ca6"/>`;
      else if (L.lips) s += `<path d="M42.5 ${Y + 2} Q46.5 ${Y - 2.5} 50 ${Y + 1} Q53.5 ${Y - 2.5} 57.5 ${Y + 2} Q50 ${Y + 10} 42.5 ${Y + 2}Z" fill="#f28ca6" stroke="#c9577a" stroke-width="1.1"/>`;
      else if (L.frown || m === 'sad' || m === 'angry') s += `<path d="M44 ${Y + 4} q6 -5 12 0" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>`;
      else if (L.smirk) s += `<path d="M44 ${Y + 1} q8 5 13 -2" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>`;
      else if (sp === 'human') s += `<path d="M44 ${Y} q6 5 12 0" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>`;
      else s += `<path d="M43 ${Y} q3.5 5 7 0 q3.5 5 7 0" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>`;
      if (L.tongue) s += `<path d="M47.5 ${Y + 3} h5 v3 q-2.5 3 -5 0Z" fill="#f28ca6"/>`;
      if (L.fang) s += `<path d="M44.5 ${Y + 2} l1.8 4 l1.8 -4Z M51.9 ${Y + 2} l1.8 4 l1.8 -4Z" fill="#fff" stroke="${OUT}" stroke-width=".8"/>`;
    }
    if (L.stache) s += `<path d="M50 ${Y - 1} Q42 ${Y - 6} 34 ${Y} Q30 ${Y + 2} 28 ${Y - 3} M50 ${Y - 1} Q58 ${Y - 6} 66 ${Y} Q70 ${Y + 2} 72 ${Y - 3}" fill="none" stroke="#221c1b" stroke-width="2.7" stroke-linecap="round"/>`;
    if (L.cheek || L.cheek2) s += `<ellipse cx="${ex1 - 11}" cy="${ey + 10}" rx="${L.cheek2 ? 8 : 6.5}" ry="${L.cheek2 ? 5.5 : 4.2}" fill="${L.cheek2 ? '#ff4f86' : '#ff9db8'}" opacity="${L.cheek2 ? .85 : .7}"/><ellipse cx="${ex2 + 11}" cy="${ey + 10}" rx="${L.cheek2 ? 8 : 6.5}" ry="${L.cheek2 ? 5.5 : 4.2}" fill="${L.cheek2 ? '#ff4f86' : '#ff9db8'}" opacity="${L.cheek2 ? .85 : .7}"/>`;
    if (L.brow) s += `<rect x="${ex1 - 8}" y="${ey - 13}" width="15" height="5.6" rx="2.6" fill="#1c1a1a" transform="rotate(-7 ${ex1} ${ey - 10})"/><rect x="${ex2 - 7}" y="${ey - 13}" width="15" height="5.6" rx="2.6" fill="#1c1a1a" transform="rotate(7 ${ex2} ${ey - 10})"/>`;
    if (L.glasses) s += `<circle cx="${ex1}" cy="${ey}" r="8.4" fill="#fff" fill-opacity=".28" stroke="#221c1b" stroke-width="1.9"/><circle cx="${ex2}" cy="${ey}" r="8.4" fill="#fff" fill-opacity=".28" stroke="#221c1b" stroke-width="1.9"/><path d="M${ex1 + 8.4} ${ey} h${ex2 - ex1 - 16.8}" stroke="#221c1b" stroke-width="1.9"/>`;
    if (L.shades) s += `<rect x="${ex1 - 9}" y="${ey - 6}" width="18" height="11" rx="4" fill="#191616"/><rect x="${ex2 - 9}" y="${ey - 6}" width="18" height="11" rx="4" fill="#191616"/><path d="M${ex1 + 9} ${ey - 2} h${ex2 - ex1 - 18}" stroke="#191616" stroke-width="2.4"/>`;
    if (L.mask) s += `<rect x="36" y="${Y - 5}" width="28" height="15" rx="5" fill="#fff" ${S1} stroke-width="1.5"/>`;
  }

  if (L.collar) s += `<path d="M20 85 Q50 96 80 85" stroke="${hx(L.collar)}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="50" cy="92" r="3.4" fill="#f2c94c" stroke="${OUT}" stroke-width="1"/>`;
  if (L.scarf) s += `<path d="M17 80 Q50 93 83 80 L84 88 Q50 100 16 88Z" fill="${hx(L.scarf)}" ${S1} stroke-width="1.6"/>`;
  if (L.chain) s += `<path d="M26 82 Q50 99 74 82" stroke="#e0b23a" stroke-width="3.4" fill="none" stroke-dasharray="3 2.2"/>`;
  if (L.pearl) s += `<path d="M26 83 Q50 98 74 83" stroke="#fff" stroke-width="4" fill="none" stroke-dasharray=".1 5" stroke-linecap="round"/><path d="M26 83 Q50 98 74 83" stroke="${OUT}" stroke-width=".6" fill="none" opacity=".4"/>`;
  if (L.tie) s += `<path d="M47 80 h6 l2 4 l-5 13 l-5 -13Z" fill="${hx(L.tie)}" ${S1} stroke-width="1.4"/>`;
  if (L.horn) s += `<path d="M37 30 L33 13 L45 27Z" fill="#b3202a" ${S1} stroke-width="1.6"/><path d="M63 30 L67 13 L55 27Z" fill="#b3202a" ${S1} stroke-width="1.6"/>`;
  if (L.wing) s += `<path d="M11 62 L-1 50 L3 63 L-2 71 L10 73Z" fill="#3a2a4a" ${S1} stroke-width="1.6"/><path d="M89 62 L101 50 L97 63 L102 71 L90 73Z" fill="#3a2a4a" ${S1} stroke-width="1.6"/>`;
  if (L.beret) s += `<path d="M23 32 Q25 9 54 11 Q82 13 79 31 Q52 22 23 32Z" fill="#d6303c" ${S1}/><path d="M53 11 q2 -6 6 -5" stroke="${OUT}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  if (L.hat === 'cap') s += `<path d="M25 33 Q26 11 50 11 Q74 11 75 33Z" fill="${hc}" ${S1}/><path d="M68 31 Q90 29 95 37 L72 36Z" fill="${hc}" ${S1}/>`;
  if (L.hat === 'fedora') s += `<ellipse cx="50" cy="29" rx="36" ry="6.5" fill="${hc}" ${S1}/><path d="M29 28 Q28 7 50 7 Q72 7 71 28Z" fill="${hc}" ${S1}/><path d="M29.5 23 Q50 27 70.5 23" stroke="#111" stroke-width="3.4" fill="none" opacity=".55"/>`;
  if (L.hat === 'witch') s += `<path d="M31 29 L55 -3 L71 29Z" fill="${hc}" ${S1}/><ellipse cx="50" cy="29" rx="31" ry="6" fill="${hc}" ${S1}/>`;
  if (L.hat === 'chef') s += `<path d="M31 30 V17 Q24 12 31 6 Q38 0 46 5 Q54 -1 61 5 Q70 2 73 10 Q76 15 69 18 V30Z" fill="#fff" ${S1}/>`;
  if (L.hat === 'crown') s += `<path d="M31 30 L28 9 L40 20 L50 5 L60 20 L72 9 L69 30Z" fill="${hc}" ${S1}/><circle cx="50" cy="22" r="2.6" fill="#d6303c"/>`;
  if (L.hat === 'beanie') s += `<path d="M24 36 Q24 10 50 10 Q76 10 76 36 Q50 28 24 36Z" fill="${hc}" ${S1}/><circle cx="50" cy="8" r="5" fill="${hc}" ${S1}/>`;
  if (L.hat === 'straw') s += `<ellipse cx="50" cy="29" rx="42" ry="7.5" fill="${hc}" ${S1}/><path d="M28 28 Q29 9 50 9 Q71 9 72 28Z" fill="${hc}" ${S1}/><path d="M28.5 24 Q50 29 71.5 24" stroke="#c0503a" stroke-width="3.2" fill="none"/>`;
  if (L.hat === 'helmet') s += `<path d="M22 38 Q20 8 50 8 Q80 8 78 38 Q50 30 22 38Z" fill="${hc}" ${S1}/><path d="M24 33 Q50 25 76 33" stroke="#f2c94c" stroke-width="2.6" fill="none"/>`;
  if (L.ribbon) { const r = hx(L.ribbon === true ? 'f58fb0' : L.ribbon); s += `<path d="M72 25 L59 16 L59 34Z" fill="${r}" ${S1} stroke-width="1.8"/><path d="M72 25 L85 16 L85 34Z" fill="${r}" ${S1} stroke-width="1.8"/><circle cx="72" cy="25" r="3.8" fill="${r}" ${S1} stroke-width="1.8"/>`; }
  if (L.flower) { const f = hx(L.flower); s += `<g transform="translate(27 27)"><circle cx="0" cy="-5" r="4" fill="${f}"/><circle cx="5" cy="-1" r="4" fill="${f}"/><circle cx="3" cy="5" r="4" fill="${f}"/><circle cx="-3" cy="5" r="4" fill="${f}"/><circle cx="-5" cy="-1" r="4" fill="${f}"/><circle r="2.6" fill="#fff3b0"/></g>`; }
  if (L.leaf) s += `<path d="M50 27 Q46 12 58 6 Q62 18 50 27Z" fill="#6fae5a" ${S1} stroke-width="1.6"/>`;
  if (L.halo) s += `<ellipse cx="50" cy="6" rx="17" ry="4.4" fill="none" stroke="#f2c94c" stroke-width="3.2"/>`;
  if (L.antenna) s += `<path d="M50 27 V11" stroke="${OUT}" stroke-width="2.2"/><circle cx="50" cy="9" r="3.6" fill="#e23b3b" stroke="${OUT}" stroke-width="1.2"/>`;
  if (L.hphone) s += `<path d="M17 56 Q14 16 50 16 Q86 16 83 56" fill="none" stroke="#2b2b33" stroke-width="4.4"/><rect x="9" y="48" width="12" height="20" rx="5" fill="#2b2b33"/><rect x="79" y="48" width="12" height="20" rx="5" fill="#2b2b33"/>`;
  if (L.bandage) s += `<g transform="rotate(-18 68 40)"><rect x="59" y="37" width="18" height="6.5" rx="3" fill="#f3cfa6" stroke="${OUT}" stroke-width="1"/><rect x="59" y="37" width="18" height="6.5" rx="3" fill="#f3cfa6" stroke="${OUT}" stroke-width="1" transform="rotate(90 68 40.2)"/></g>`;
  if (L.cloud) s += `<g fill="#9aa1aa"><circle cx="22" cy="12" r="8"/><circle cx="33" cy="9" r="10"/><circle cx="45" cy="13" r="8"/></g><path d="M24 22 l-2 5 M33 22 l-2 5 M42 22 l-2 5" stroke="#6fa8dc" stroke-width="1.8" stroke-linecap="round"/>`;
  if (L.sweat) s += `<path d="M83 40 q-5 9 0 12 q5 -3 0 -12Z" fill="#7fc4ea" stroke="${OUT}" stroke-width="1"/>`;
  if (L.sparkle) s += `<path d="M87 24 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2Z M13 18 l1.4 4 l4 1.4 l-4 1.4 l-1.4 4 l-1.4 -4 l-4 -1.4 l4 -1.4Z" fill="#f7c948" stroke="${OUT}" stroke-width=".9"/>`;
  if (L.phone) s += `<rect x="74" y="72" width="13" height="21" rx="3" fill="#e9a7a0" ${S1} stroke-width="1.6" transform="rotate(10 80 82)"/>`;
  s += over;
  if (L.ghost) s = `<g opacity=".6">${s}</g>`;
  if (L.small) s = `<g transform="translate(50 97) scale(.74) translate(-50 -97)">${s}</g>`;
  return s;
}
function meLook() {
  const L = { c: S.me.color || 'fffdf8', eyes: 'big', eye: '4a4038' };
  if (S.me.color === 'fff1f4') L.cheek = true;
  if (S.me.color === 'e9ad62') { L.tabby = 'c47f2f'; L.belly = 'fff3dc'; }
  if (S.me.color === '8d5b3d') { L.belly = 'd9b08c'; L.ear = 'c98f6c'; }
  if (S.me.color === 'd3e6c4') L.ear = 'b5d3a0';
  if (S.me.color === 'bfc0c6') L.ear = '9a9ba3';
  const a = S.me.acc; if (a === 'ribbon') L.ribbon = true; if (a === 'glasses') L.glasses = true; if (a === 'cap') { L.hat = 'cap'; L.hc = '4a8fd0'; } if (a === 'beret') L.beret = true; if (a === 'flower') L.flower = 'f4c430';
  return L;
}
const M3 = window.Mofu3D || { ok: false };
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const pic = new Map(), jobs = new Map(), scKeys = new Map();
let pumping = false, scN = 0;
const svgURI = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
function pump() {
  const t0 = performance.now();
  for (const [key, job] of jobs) {
    jobs.delete(key);
    let url = null; try { url = job(); } catch (e) { }
    if (url) {
      pic.set(key, url);
      document.querySelectorAll('img[data-k="' + key + '"]').forEach(im => { im.src = url; im.removeAttribute('data-w'); });
    }
    if (performance.now() - t0 > 14) break;
  }
  if (pic.size > 420) { for (const k of pic.keys()) { if (k[0] === 's') { pic.delete(k); if (pic.size <= 380) break; } } }
  if (jobs.size) requestAnimationFrame(pump); else pumping = false;
}
function picImg(key, job, cls, alt) {
  const u = pic.get(key);
  if (!u && !jobs.has(key)) { jobs.set(key, job); if (!pumping) { pumping = true; requestAnimationFrame(pump); } }
  return `<img class="${cls}" data-k="${key}" src="${u || BLANK}" alt="${esc(alt || '')}"${u ? '' : ' data-w="1"'}>`;
}
function avatar(id, cls) {
  const L = id === 'me' ? meLook() : (C[id] && C[id].L); if (!L) return '';
  if (!M3.ok) return avatarSVG(id, cls);
  const tint = id === 'me' ? '#ffe3ea' : (GROUP_TINT[C[id].g] || '#eeeeee');
  const key = id === 'me' ? 'me-' + S.me.color + '-' + (S.me.acc || '') : 'a-' + id;
  return picImg(key, () => M3.avatarURL(L, tint) || svgURI(avatarSVG(id, '')), 'av ' + (cls || ''), '');
}
function sceneHTML(im, by) {
  if (!M3.ok) return sceneSVG(im, by);
  const raw = JSON.stringify([im.bg, im.prop, im.mood, im.cap, im.with || '', by === 'me' ? 'me-' + S.me.color + '-' + (S.me.acc || '') : by]);
  let key = scKeys.get(raw); if (!key) { key = 's' + (++scN); scKeys.set(raw, key); }
  const L = by === 'me' ? meLook() : (C[by] ? C[by].L : {}), W = im.with && C[im.with] && im.with !== by ? C[im.with].L : null;
  return picImg(key, () => M3.sceneURL(im, L, W) || svgURI(sceneSVG(im, by)), 'scene', (BGS[im.bg] || '') + 'の3D写真');
}
function tintOf(id) { return id === 'me' ? '#ffe3ea' : (GROUP_TINT[C[id].g] || '#eeeeee'); }
function bigAvatar(id) { return M3.ok ? `<div class="v3dwrap"><div class="v3d" data-v3d="${id}"></div><span class="mute small">ドラッグで回せます</span></div>` : avatar(id, 'xl'); }
const avCache = new Map();
function avatarSVG(id, cls) {
  if (id === 'me') return `<svg class="av ${cls || ''}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#ffe3ea"/>${creature(meLook())}</svg>`;
  const c = C[id]; if (!c) return '';
  let inner = avCache.get(id);
  if (!inner) { inner = `<circle cx="50" cy="50" r="50" fill="${GROUP_TINT[c.g] || '#eee'}"/>${creature(c.L)}`; avCache.set(id, inner); }
  return `<svg class="av ${cls || ''}" viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
}

/* ============ 絵: 背景と写真 ============ */
function bgSVG(k) {
  const T = (x, y, t, fs, fill, extra) => `<text x="${x}" y="${y}" font-size="${fs}" fill="${fill}" font-weight="700" ${extra || ''}>${t}</text>`;
  switch (k) {
    case 'yakitori': return `<rect width="320" height="200" fill="#3a2217"/><rect y="0" width="320" height="26" fill="#22140e"/><g fill="#7a1f1f">${[20, 70, 120, 170, 220, 270].map(x => `<rect x="${x}" y="22" width="40" height="30" rx="2"/>`).join('')}</g><g fill="#f4e6c8" font-size="17" font-weight="700">${'やきとり赤羽'.split('').map((ch, i) => `<text x="${31 + i * 50}" y="44">${ch}</text>`).join('')}</g><ellipse cx="38" cy="92" rx="17" ry="22" fill="#e2452f"/><rect x="28" y="68" width="20" height="5" fill="#2a1a12"/><rect x="28" y="111" width="20" height="5" fill="#2a1a12"/><ellipse cx="284" cy="92" rx="17" ry="22" fill="#e2452f"/><rect x="274" y="68" width="20" height="5" fill="#2a1a12"/><rect x="274" y="111" width="20" height="5" fill="#2a1a12"/><g fill="#fff" opacity=".13"><circle cx="150" cy="80" r="18"/><circle cx="170" cy="62" r="13"/><circle cx="190" cy="84" r="16"/></g><rect y="160" width="320" height="40" fill="#8a5a33"/><rect y="160" width="320" height="6" fill="#b57c48"/>`;
    case 'konbini': return `<rect width="320" height="200" fill="#161d3a"/><circle cx="276" cy="30" r="13" fill="#f6efc2"/><g fill="#fff" opacity=".7"><circle cx="40" cy="22" r="1.4"/><circle cx="110" cy="14" r="1.2"/><circle cx="200" cy="26" r="1.3"/><circle cx="160" cy="40" r="1"/></g><rect x="30" y="56" width="260" height="110" fill="#f2f5f2"/><rect x="30" y="56" width="260" height="9" fill="#3f9b5a"/><rect x="30" y="65" width="260" height="7" fill="#3a7fd0"/>${T(118, 91, 'モフマート', 15, '#3f9b5a')}<rect x="46" y="100" width="150" height="62" fill="#fff6c9"/><g fill="#d8cf9c"><rect x="52" y="112" width="138" height="4"/><rect x="52" y="132" width="138" height="4"/></g><rect x="214" y="100" width="58" height="66" fill="#cfe9f7"/><rect y="166" width="320" height="34" fill="#2a2f45"/>`;
    case 'station': return `<rect width="320" height="200" fill="#bfe1f2"/><g fill="#fff" opacity=".9"><circle cx="60" cy="34" r="14"/><circle cx="78" cy="30" r="18"/><circle cx="98" cy="36" r="13"/></g><rect x="40" y="58" width="240" height="106" fill="#d9d5cc"/><rect x="40" y="58" width="240" height="24" fill="#4a6f8a"/>${T(118, 76, 'モフ山駅', 17, '#fff')}<circle cx="254" cy="70" r="9" fill="#fff" stroke="#333" stroke-width="2"/><path d="M254 70 v-5 M254 70 h4" stroke="#333" stroke-width="1.6"/><g fill="#8fb3c9"><rect x="58" y="96" width="44" height="50"/><rect x="118" y="96" width="44" height="50"/><rect x="178" y="96" width="44" height="50"/></g><rect x="236" y="100" width="30" height="64" fill="#6a5a4a"/><rect y="164" width="320" height="36" fill="#a9a39a"/><path d="M0 182 h320" stroke="#fff" stroke-width="3" stroke-dasharray="18 14"/>`;
    case 'room': return `<rect width="320" height="200" fill="#efe4d0"/><rect x="196" y="24" width="96" height="78" fill="#a9d8f0" stroke="#fff" stroke-width="7"/><path d="M244 24 v78 M196 63 h96" stroke="#fff" stroke-width="5"/><circle cx="270" cy="46" r="9" fill="#fff" opacity=".8"/><rect x="24" y="36" width="54" height="40" fill="#f7c9c0" stroke="#8a6a4a" stroke-width="4"/><rect y="150" width="320" height="50" fill="#c79a6a"/><path d="M0 150 h320 M64 150 v50 M160 150 v50 M256 150 v50" stroke="#a87c50" stroke-width="2"/>`;
    case 'mountain': return `<rect width="320" height="200" fill="#bfe6f4"/><circle cx="52" cy="40" r="20" fill="#ffe08a"/><path d="M86 200 C70 100 110 52 160 52 C210 52 250 100 234 200Z" fill="#fffdf8" stroke="${OUT}" stroke-width="3"/><path d="M110 82 L106 38 L142 62Z M210 82 L214 38 L178 62Z" fill="#fffdf8" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M0 200 Q50 140 110 168 Q170 190 230 160 Q280 138 320 170 V200Z" fill="#8fc27a"/><path d="M0 200 Q80 168 160 186 Q240 200 320 180 V200Z" fill="#6fa85c"/>`;
    case 'cafe': return `<rect width="320" height="200" fill="#dcefe2"/><rect x="18" y="26" width="92" height="56" fill="#2f4a3c"/>${T(30, 48, 'MENU', 11, '#fff')}<path d="M30 58 h60 M30 68 h44" stroke="#bfe0c9" stroke-width="2.4"/><path d="M190 0 v34 M250 0 v24" stroke="#555" stroke-width="2"/><path d="M176 34 h28 l-6 14 h-16Z M236 24 h28 l-6 14 h-16Z" fill="#f2b84a"/><rect x="150" y="70" width="150" height="62" fill="#fff" opacity=".65"/><rect y="150" width="320" height="50" fill="#b9825a"/><rect y="150" width="320" height="7" fill="#d9a276"/>`;
    case 'mall': return `<rect width="320" height="200" fill="#d6d3cf"/><rect width="320" height="22" fill="#b9b5b0"/><rect x="40" y="6" width="70" height="8" fill="#fbf6d8"/><rect x="200" y="6" width="70" height="8" fill="#8a867f"/><g fill="#a9a6a2" stroke="#8d8a86" stroke-width="2"><rect x="16" y="44" width="84" height="104"/><rect x="118" y="44" width="84" height="104"/><rect x="220" y="44" width="84" height="104"/></g><g stroke="#8d8a86" stroke-width="2">${[56, 68, 80, 92, 104, 116, 128, 140].map(y => `<path d="M16 ${y} h84 M220 ${y} h84"/>`).join('')}</g><rect x="128" y="74" width="64" height="30" fill="#fff"/>${T(134, 87, 'テナント', 10, '#c33')}${T(140, 100, '募集中', 10, '#c33')}<rect y="148" width="320" height="52" fill="#c4beb4"/><path d="M0 148 h320" stroke="#a9a39a" stroke-width="3"/>`;
    case 'lab': return `<rect width="320" height="200" fill="#dfeaf2"/><rect x="18" y="30" width="110" height="8" fill="#9fb2c2"/><rect x="18" y="74" width="110" height="8" fill="#9fb2c2"/><path d="M34 30 v-16 h8 v16Z M60 30 l-6 -18 h20 l-6 18Z M96 30 v-20 h12 v20Z" fill="#8fd0c0" stroke="#5a7d8f" stroke-width="2"/><path d="M40 74 v-16 h14 v16Z M84 74 l-8 -18 h24 l-8 18Z" fill="#f5b0c8" stroke="#5a7d8f" stroke-width="2"/><rect x="196" y="34" width="100" height="66" rx="5" fill="#22303c"/><path d="M206 80 l16 -18 l14 10 l18 -24 l14 14 l18 -8" fill="none" stroke="#6fe0a0" stroke-width="3"/><rect x="238" y="100" width="16" height="12" fill="#5a6d7d"/><rect y="150" width="320" height="50" fill="#b8c6d2"/><rect y="150" width="320" height="6" fill="#9fb2c2"/>`;
    case 'alley': return `<rect width="320" height="200" fill="#1c1630"/><rect x="0" y="20" width="96" height="150" fill="#2b2244"/><rect x="224" y="8" width="96" height="162" fill="#2b2244"/><g stroke="#3a3058" stroke-width="2">${[40, 60, 80, 100, 120, 140].map(y => `<path d="M0 ${y} h96 M224 ${y} h96"/>`).join('')}</g><rect x="14" y="38" width="62" height="24" rx="4" fill="none" stroke="#ff5fa2" stroke-width="3"/>${T(22, 55, '裏モフ', 13, '#ff8fc0')}<rect x="240" y="60" width="26" height="70" rx="4" fill="none" stroke="#5fe0e6" stroke-width="3"/><g fill="#8ff0f4" font-size="13" font-weight="700"><text x="246" y="80">飴</text><text x="246" y="100">あ</text><text x="246" y="120">り</text></g><circle cx="160" cy="30" r="9" fill="#f6efc2" opacity=".8"/><rect y="170" width="320" height="30" fill="#120e20"/><ellipse cx="150" cy="186" rx="60" ry="5" fill="#ff5fa2" opacity=".18"/>`;
    case 'hotel': return `<rect width="320" height="200" fill="#e3d6a8"/><path d="M40 18 q30 16 12 40 q-22 18 -4 34" fill="none" stroke="#c9b676" stroke-width="10" opacity=".6"/><g transform="rotate(-7 246 54)"><rect x="210" y="30" width="72" height="48" fill="#fff" stroke="#6a4a2a" stroke-width="5"/>${T(222, 62, '★1.2', 19, '#c9902f')}</g><rect x="0" y="128" width="210" height="50" rx="6" fill="#b8b0a0"/><rect x="0" y="118" width="70" height="26" rx="9" fill="#f4f1ea"/><rect x="0" y="150" width="210" height="28" fill="#8a5a7a"/><rect y="176" width="320" height="24" fill="#7a6a4a"/><circle cx="282" cy="150" r="5" fill="#5a4a2a" opacity=".5"/>`;
    case 'office': return `<rect width="320" height="200" fill="#e6ebee"/><rect x="20" y="22" width="130" height="80" fill="#bfe1f2"/><g stroke="#fff" stroke-width="5">${[36, 50, 64, 78, 92].map(y => `<path d="M20 ${y} h130"/>`).join('')}</g><rect x="196" y="56" width="84" height="56" rx="4" fill="#2a3440"/><rect x="204" y="64" width="68" height="40" fill="#8fc4e8"/><rect x="232" y="112" width="12" height="14" fill="#5a6470"/><path d="M296 150 q-12 -40 0 -58 q12 18 0 58Z M296 150 q-22 -26 -20 -46 q18 12 20 46Z" fill="#5fa86a"/><rect y="150" width="320" height="50" fill="#c9b79c"/><rect y="150" width="320" height="6" fill="#dccbb0"/>`;
    case 'school': return `<rect width="320" height="200" fill="#c9e7f5"/><rect x="60" y="48" width="200" height="116" fill="#b8644a"/><path d="M50 48 L160 12 L270 48Z" fill="#8a4432"/><circle cx="160" cy="34" r="9" fill="#fff"/><g fill="#f6e9c8"><rect x="78" y="64" width="26" height="30"/><rect x="118" y="64" width="26" height="30"/><rect x="176" y="64" width="26" height="30"/><rect x="216" y="64" width="26" height="30"/><rect x="78" y="108" width="26" height="30"/><rect x="216" y="108" width="26" height="30"/></g><rect x="140" y="110" width="40" height="54" fill="#5a3324"/>${T(132, 106, 'モフ山MIT', 11, '#fff')}<circle cx="26" cy="118" r="24" fill="#6fa85c"/><rect x="22" y="136" width="8" height="30" fill="#7a5a3a"/><rect y="164" width="320" height="36" fill="#9cc47f"/>`;
    case 'pinkmura': return `<rect width="320" height="200" fill="#ffe3ec"/><g fill="#fff" opacity=".8"><circle cx="230" cy="30" r="12"/><circle cx="246" cy="26" r="16"/><circle cx="264" cy="32" r="11"/></g><g><rect x="22" y="92" width="74" height="70" fill="#fff6ee"/><path d="M14 94 Q59 44 104 94Z" fill="#f59ab8"/><path d="M14 94 h90" stroke="#fff" stroke-width="6"/><rect x="48" y="122" width="22" height="40" fill="#c97a9a"/></g><g><rect x="226" y="100" width="72" height="62" fill="#fff6ee"/><path d="M218 102 Q262 56 306 102Z" fill="#b9dba0"/><path d="M218 102 h88" stroke="#fff" stroke-width="6"/><rect x="250" y="126" width="20" height="36" fill="#7fae6a"/></g><ellipse cx="160" cy="160" rx="44" ry="10" fill="#b9dba0"/><path d="M160 156 v-34 M160 122 q-16 8 -20 26 M160 122 q16 8 20 26" stroke="#9cc88a" stroke-width="4" fill="none" stroke-linecap="round"/><rect y="164" width="320" height="36" fill="#f8c8d8"/>`;
    case 'chill': return `<rect width="320" height="200" fill="#f6d9a0"/><circle cx="160" cy="118" r="54" fill="#f59a5a" opacity=".75"/><rect y="118" width="320" height="82" fill="#7fae6a"/><g fill="#4f8a4a">${[30, 84, 232, 286].map(x => `<path d="M${x} 150 q-18 -44 0 -70 q18 26 0 70Z M${x} 150 q-34 -22 -36 -50 q28 10 36 50Z M${x} 150 q34 -22 36 -50 q-28 10 -36 50Z"/>`).join('')}</g><g fill="#fff" opacity=".28"><ellipse cx="90" cy="60" rx="60" ry="12"/><ellipse cx="240" cy="84" rx="70" ry="10"/></g>`;
    case 'seoul': return `<rect width="320" height="200" fill="#17203f"/><g fill="#27325c"><rect x="10" y="60" width="34" height="80"/><rect x="50" y="36" width="26" height="104"/><rect x="238" y="50" width="30" height="90"/><rect x="274" y="70" width="36" height="70"/></g><g fill="#f6e39a">${[[18, 70], [30, 86], [56, 50], [62, 74], [246, 62], [256, 90], [284, 82], [296, 100]].map(p => `<rect x="${p[0]}" y="${p[1]}" width="5" height="6"/>`).join('')}</g><path d="M60 138 Q160 84 260 138" fill="none" stroke="#e8862e" stroke-width="5"/><g stroke="#e8862e" stroke-width="2">${[90, 120, 150, 180, 210, 230].map(x => `<path d="M${x} ${138 - Math.sin((x - 60) / 200 * Math.PI) * 27} V140"/>`).join('')}</g><rect y="140" width="320" height="60" fill="#22386a"/><g stroke="#f6e39a" stroke-width="2" opacity=".5"><path d="M40 156 h40 M120 170 h60 M220 158 h50 M70 186 h50"/></g>${T(108, 34, '미친산', 16, '#ff9db8')}`;
    case 'shanghai': return `<rect width="320" height="200" fill="#3a1420"/><g fill="#5a2030"><rect x="20" y="70" width="40" height="80"/><rect x="250" y="56" width="46" height="94"/><path d="M146 150 V60 l14 -40 l14 40 V150Z"/><circle cx="160" cy="74" r="13"/></g><path d="M0 22 Q160 46 320 22" stroke="#2a0c14" stroke-width="2" fill="none"/>${[40, 100, 220, 280].map((x, i) => `<ellipse cx="${x}" cy="${40 + (i % 2) * 4}" rx="13" ry="16" fill="#e2352f"/><rect x="${x - 5}" y="${56 + (i % 2) * 4}" width="10" height="7" fill="#f2c94c"/>`).join('')}${T(124, 108, '毛福山商城', 15, '#f2c94c')}<rect y="150" width="320" height="50" fill="#22090f"/>`;
    case 'stage': return `<rect width="320" height="200" fill="#191326"/><path d="M40 0 L10 170 H120Z" fill="#ff7ab0" opacity=".22"/><path d="M160 0 L100 170 H220Z" fill="#fff3b0" opacity=".2"/><path d="M280 0 L200 170 H310Z" fill="#7ad6ff" opacity=".22"/><rect y="156" width="320" height="14" fill="#3a2a4a"/><g fill="#0d0a14">${[10, 44, 78, 112, 146, 180, 214, 248, 282].map((x, i) => `<path d="M${x} 200 V${184 - (i % 3) * 4} q0 -12 14 -12 q14 0 14 12 V200Z M${x + 3} ${176 - (i % 3) * 4} l-1 -9 l8 5Z M${x + 25} ${176 - (i % 3) * 4} l1 -9 l-8 5Z"/>`).join('')}</g>`;
    default: return `<rect width="320" height="200" fill="#bfe3f6"/><rect y="120" width="320" height="80" fill="#d9effa"/><g fill="#fff"><circle cx="60" cy="50" r="16"/><circle cx="82" cy="44" r="22"/><circle cx="108" cy="52" r="15"/><circle cx="220" cy="90" r="13"/><circle cx="238" cy="84" r="18"/><circle cx="260" cy="92" r="12"/></g>`;
  }
}
function normImg(o) {
  if (!o || typeof o !== 'object') return null;
  const bg = BGS[o.bg] ? o.bg : 'sky', mood = MOODS[o.mood] ? o.mood : 'normal';
  const out = { bg, mood, prop: firstEmoji(o.prop), cap: clip(o.cap || '', 14) };
  if (o.with && C[o.with]) out.with = o.with;
  return out;
}
function imgFromStr(s) { if (!s) return null; const p = s.split('|'); return normImg({ bg: p[0], prop: p[1], mood: p[2], cap: p[3], with: p[4] }); }
function sceneSVG(im, by) {
  const L = by === 'me' ? meLook() : (C[by] ? C[by].L : {});
  const nyo = im.mood === 'nyoon';
  let s = `<svg class="scene" viewBox="0 0 320 200" role="img" aria-label="${esc((BGS[im.bg] || '') + 'の写真')}">` + bgSVG(im.bg);
  if (im.with && C[im.with] && im.with !== by) s += `<g transform="translate(34 74) scale(1.12)">${creature(C[im.with].L, 'normal')}</g>`;
  s += nyo ? `<g transform="translate(118 2) scale(1.05 1.72)">${creature(L, 'nyoon')}</g>` : `<g transform="translate(${im.with ? 132 : 96} 46) scale(1.42)">${creature(L, im.mood)}</g>`;
  if (im.prop) s += `<text x="${im.with ? 286 : 262}" y="150" font-size="48" text-anchor="middle">${esc(im.prop)}</text>`;
  if (im.cap) { const w = Math.min(300, 28 + Array.from(im.cap).length * 15); s += `<g transform="rotate(-3 80 30)"><rect x="10" y="12" width="${w}" height="28" rx="6" fill="#fff" stroke="${OUT}" stroke-width="2.4"/><text x="${10 + w / 2}" y="32" font-size="15" font-weight="700" text-anchor="middle" fill="${OUT}">${esc(im.cap)}</text></g>`; }
  return s + '</svg>';
}

/* ============ 保存 ============ */
let S, storeOK = true;
function freshState() {
  return { v: 1, me: { name: '新入りモフ', bio: '最近モフ山に湧いたばかりモフ。', color: 'fffdf8', acc: '' }, posts: [], aff: {}, iFollow: {}, followers: {}, dms: {}, notifs: [], unread: 0, ai: true, met: {}, welcomed: false, nid: 1, myLikes: 0 };
}
function load() {
  try { const t = localStorage.getItem(STORE_KEY); if (t) { const o = JSON.parse(t); if (o && o.v === 1 && Array.isArray(o.posts)) return Object.assign(freshState(), o); } } catch (e) { storeOK = false; }
  return null;
}
function save() {
  try {
    if (S.posts.length > 260) { const keep = new Set(S.posts.slice(-260).map(p => p.id)); S.posts = S.posts.filter(p => keep.has(p.id)); }
    let n = 0; for (let i = S.posts.length - 1; i >= 0; i--) { if (S.posts[i].photo) { n++; if (n > 5) S.posts[i].photo = null, S.posts[i].hadPhoto = true; } }
    if (S.notifs.length > 80) S.notifs = S.notifs.slice(-80);
    Object.keys(S.dms).forEach(k => { if (S.dms[k].length > 60) S.dms[k] = S.dms[k].slice(-60); });
    localStorage.setItem(STORE_KEY, JSON.stringify(S));
  } catch (e) { storeOK = false; }
}
function seed() {
  const first = ['kimo', 'jeff', 'hopepin', 'koala', 'matcha', 'celeb', 'ochibi', 'uza', 'donten', 'evil', 'nyanthropic', 'mandu', 'taisho', 'sativa', 'purin', 'penguin'];
  const now = Date.now();
  first.forEach((id, i) => {
    const c = C[id];
    S.posts.push({ id: S.nid++, by: id, t: c.post, ts: now - (first.length - i) * 7 * 60000 - rnd(200000), img: imgFromStr(c.img), likes: 3 + rnd(400), liked: false, re: null, src: 'seed' });
  });
  const jeffPost = S.posts.find(p => p.by === 'jeff');
  if (jeffPost) {
    jeffPost.likes = 28431;
    S.posts.push({ id: S.nid++, by: 'kimo', t: 'ジェフリーはそのままでいいんだね。', ts: jeffPost.ts + 60000, img: null, likes: 512, liked: false, re: jeffPost.id, src: 'seed' });
    S.posts.push({ id: S.nid++, by: 'celeb', t: 'まあ！今日も世界一ですわ！', ts: jeffPost.ts + 90000, img: null, likes: 88, liked: false, re: jeffPost.id, src: 'seed' });
  }
}

/* ============ AI ============ */
const ai = { fn: null, ready: false, ok: false, err: '', denied: false, busy: 0, calls: 0, lastSrc: '' };
let samplePromise = null;
function getSample() {
  if (!samplePromise) {
    samplePromise = (window.claude && typeof window.claude.use === 'function')
      ? Promise.resolve().then(() => window.claude.use('sample')).catch(() => null)
      : Promise.resolve(null);
    samplePromise.then(fn => { ai.fn = fn || null; ai.ready = true; paintStatus(); });
  }
  return samplePromise;
}
function aiState() {
  if (!S.ai) return ['off', 'AIはOFF'];
  if (PROXY_URL) return [ai.ok ? 'on' : 'wait', ai.ok ? 'AI接続中(プロキシ)' : 'プロキシ未確認'];
  if (!ai.ready) return ['wait', 'AI確認中'];
  if (!ai.fn || ai.denied) return ['ng', 'AI未接続'];
  if (ai.ok) return ['on', 'AI接続中'];
  return ['wait', ai.err ? 'AI不調' : 'AI準備OK'];
}
function paintStatus() {
  const b = $('#aiPill'); if (!b) return;
  const [k, label] = aiState();
  b.dataset.k = k; b.querySelector('span').textContent = label;
  const box = $('#aiBox'); if (box) box.innerHTML = aiBoxHTML();
}
async function callAI(prompt, opt) {
  opt = opt || {};
  if (!S.ai) throw new Error('AIはOFFになっています');
  ai.calls++;
  if (PROXY_URL) {
    const r = await fetch(PROXY_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt }) });
    if (!r.ok) throw new Error('プロキシがエラーを返しました(' + r.status + ')');
    const j = await r.json(); ai.ok = true; ai.err = ''; return String(j.text || '');
  }
  const fn = await Promise.race([getSample(), new Promise(r => setTimeout(() => r(undefined), 12000))]);
  if (fn === undefined) throw new Error('AIの準備が間に合いませんでした。少し待ってもう一度どうぞ');
  if (!fn) throw new Error('この場所ではAIに接続できません(claude.aiのブラウザ版で開くと動きます)');
  const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 75000);
  try {
    const o = { cache: false, signal: ac.signal };
    if (opt.images && opt.images.length) { try { const lim = await fn.limits(); if (lim && lim.images) o.images = opt.images; } catch (e) { } }
    const r = await fn(prompt, o);
    ai.ok = true; ai.err = ''; ai.denied = false;
    return String((r && r.text) || '');
  } catch (e) {
    const code = e && e.code ? String(e.code) : '';
    if (code === 'not_granted') ai.denied = true;
    ai.ok = false;
    const msg = code === 'not_granted' ? 'AIの利用が許可されていません' : code === 'rate_limited' ? 'Claudeの利用上限に達したようです。時間をおいてください' : (e && e.name === 'AbortError') ? 'AIの返事が75秒待っても来ませんでした' : ('AIエラー: ' + clip((code ? code + ' ' : '') + ((e && e.message) || e), 80));
    ai.err = msg; const er = new Error(msg); er.code = code; throw er;
  } finally { clearTimeout(to); paintStatus(); }
}
function parseJSON(text) {
  let t = String(text || '').replace(/```(?:json)?/gi, '').trim();
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('AIの返事がJSONではありませんでした');
  t = t.slice(a, b + 1);
  try { return JSON.parse(t); } catch (e) { }
  try { return JSON.parse(t.replace(/,\s*([}\]])/g, '$1').replace(/[\u0000-\u001f]+/g, ' ')); } catch (e) { throw new Error('AIの返事のJSONが崩れていました'); }
}
async function askJSON(prompt, opt) {
  let last;
  for (let i = 0; i < 2; i++) {
    try { return parseJSON(await callAI(prompt, opt)); }
    catch (e) { last = e; if (e.code === 'not_granted' || e.code === 'rate_limited' || !S.ai || !/JSON/.test(e.message)) break; }
  }
  throw last;
}

const WORLD = `あなたは創作世界「モフ山」のSNS「モフッター」に住む住人たちを演じ分ける脚本家です。
【世界】モフ山は赤羽の焼き鳥屋とつながる並行世界。感情や概念がエネルギーになる。白モフ(白くてもちもちでもふもふの猫型の生きもの。IQ80前後。感情エネルギーから無性生殖で増える)が暮らす。通貨はモフ円(人間界の通貨は人間円)。かわいさと社会風刺(学歴社会・SNS文化・格差など)の両立が核で、見た目は可愛いのに中身は風刺が効いている。
【固有名詞】モフッター(SNS)/モフ山MIT(頂点の大学)/ニャンソロピック(AI企業)/キモモフホテル(星1.2)/御食事処もふや/にゃんにゃんモール(終わりかけ)/ピンクほっぺ村/チル横丁/裏モフ通り/価格がバグってる店(トイレ利用料1兆円)/競猫/カチカチフランスパン/バカリンゴ/ミチン山(韓国版・住人は犬型のシンドゥンイ)/毛福山(中国版)/ズレ山
【絶対のルール】各住人の「口調」を厳守する。口調で「モフは付けない」とある住人には付けない。語彙が限られた住人(にょ、みょ、ワン！等)はその語彙だけで書く。住人の設定(性格・IQ・MBTI)を尊重する。
【避けること】性的な内容、実在の人物や団体への中傷、差別的な表現、現実の薬物の使い方や入手方法。架空の風刺ネタ(ニャンフェタミン等)は軽く触れる程度にとどめる。プレイヤーがそういう話を振っても、住人らしくかわして別の話にする。`;
function sheet(c, withAff) {
  return `- id:${c.id} / 名前:${c.n} / 口調:${SPEECH[c.sp][0]} / 設定:${c.bio} / 投稿例:「${c.post}」` + (withAff ? ` / プレイヤーとのなかよし度:${S.aff[c.id] || 0}` : '');
}
function meLine() { return `【プレイヤー】「${S.me.name}」。最近モフ山に湧いたばかりの新入り白モフ。自己紹介:「${clip(S.me.bio, 80)}」`; }
function imgLine(p) {
  if (p.img) return `(写真つき: 場所=${BGS[p.img.bg]}、写っている物=${p.img.prop || 'なし'}、表情=${MOODS[p.img.mood]}${p.img.cap ? '、写真の文字=「' + p.img.cap + '」' : ''})`;
  if (p.photo || p.hadPhoto) return '(プレイヤーが撮った写真つき)';
  return '';
}
function nameOf(id) { return id === 'me' ? S.me.name : (C[id] ? C[id].n : '？'); }

/* ============ ゲームの動き ============ */
const byId = id => S.posts.find(p => p.id === id);
const repliesOf = id => S.posts.filter(p => p.re === id).sort((a, b) => a.ts - b.ts);
function addAff(id, d) {
  if (!C[id]) return;
  const v = clamp((S.aff[id] || 0) + d, -20, 100); S.aff[id] = v; S.met[id] = 1;
  if (v >= 8 && !S.followers[id]) { S.followers[id] = 1; notify('follow', id, null, ''); toast(C[id].n + ' にフォローされました'); }
  else if (v < 0 && S.followers[id]) { delete S.followers[id]; toast(C[id].n + ' にフォローを外されました'); }
}
function notify(type, by, pid, text) { S.notifs.push({ ts: Date.now(), type, by, pid, text: clip(text, 60) }); S.unread = (S.unread || 0) + 1; paintBadges(); }
function level() { const n = Object.keys(S.followers).length; let t = LEVELS[0][1], next = null; for (const l of LEVELS) { if (n >= l[0]) t = l[1]; else { next = l; break; } } return { n, t, next }; }
function mentioned(text) {
  const out = [];
  IDS.map(i => C[i]).sort((a, b) => b.n.length - a.n.length).forEach(c => { if (out.length < 4 && text.includes(c.n.replace(/\(.*\)$/, '')) && !out.includes(c.id)) out.push(c.id); });
  return out;
}
function candidates(forced, n) {
  const set = forced.filter(i => C[i]).slice(0, n);
  const pool = shuffle(IDS).sort((a, b) => ((S.iFollow[b] ? 2 : 0) + (S.followers[b] ? 1 : 0) + Math.random() * 2.4) - ((S.iFollow[a] ? 2 : 0) + (S.followers[a] ? 1 : 0) + Math.random() * 2.4));
  shuffle(CORE).slice(0, 2).forEach(i => { if (set.length < n && !set.includes(i)) set.push(i); });
  for (const i of pool) { if (set.length >= n) break; if (!set.includes(i)) set.push(i); }
  return set;
}
function cannedLine(c) { return pick(SPEECH[c.sp][1]).replace('{me}', S.me.name); }

function addPost(p) {
  const o = Object.assign({ id: S.nid++, ts: Date.now(), img: null, photo: null, likes: 0, liked: false, re: null, src: '' }, p);
  S.posts.push(o); if (C[o.by]) S.met[o.by] = 1; return o;
}

/* プレイヤーの投稿・返信への、住人たちの反応 */
async function reactTo(target, opt) {
  opt = opt || {};
  const root = target.re ? (byId(target.re) || target) : target;
  const thread = repliesOf(root.id).filter(p => p.id !== target.id).slice(-8);
  const forced = [];
  if (root.by !== 'me') forced.push(root.by);
  mentioned(target.t).forEach(i => forced.push(i));
  thread.slice(-3).forEach(p => { if (p.by !== 'me') forced.push(p.by); });
  const cand = candidates([...new Set(forced)], root.by === 'me' && !target.re ? 9 : 6);
  const must = root.by !== 'me' ? root.by : (mentioned(target.t)[0] || '');
  pending.add(root.id); render();
  let out = null, likes = 0, reason = '';
  try {
    const want = target.re ? '1〜3人' : '3〜5人';
    const prompt = `${WORLD}

${meLine()}

【もとの投稿】投稿者:${nameOf(root.by)} / 本文:「${clip(root.t, 280)}」${imgLine(root)}
${thread.length ? '【これまでの返信】\n' + thread.map(p => `${nameOf(p.by)}:「${clip(p.t, 100)}」`).join('\n') + '\n' : ''}${target.re ? `【プレイヤーがいま書いた返信】「${clip(target.t, 280)}」${imgLine(target)}\n` : ''}
【返信できる住人】
${cand.map(i => sheet(C[i], true)).join('\n')}

【やること】上の住人の中から、${target.re ? 'プレイヤーの返信' : 'この投稿'}に反応しそうな${want}を選び、それぞれの返信を書く。${must ? `id:${must} は必ず返信する。` : ''}
・必ず${target.re ? '返信' : '投稿'}の具体的な単語や写真の中身に触れる。ありきたりな相づちだけの返信は禁止。
・住人ごとに反応の方向を変える(共感、マウント、的外れ、心配、宣伝など)。住人同士で絡んでもよい。
・1件60字以内。なかよし度が高い住人ほど親しげに、低い住人は初対面らしく。
・feel はその住人がプレイヤーに抱いた好感で -2〜2 の整数。失礼な内容なら下げる。
・likes はこの${target.re ? '返信' : '投稿'}についた「いいね」の数(0〜9999の整数。面白いほど多く)。
【出力】次の形のJSONだけを出力する。前置き・説明・コードブロックは禁止。
{"replies":[{"id":"住人のid","text":"返信の本文","feel":1}],"likes":12}`;
    const images = []; if (target.photo && target._blob) images.push(target._blob);
    const j = await askJSON(prompt, { images });
    const seen = new Set();
    out = (Array.isArray(j.replies) ? j.replies : []).map(r => {
      let id = r && String(r.id || '').trim();
      if (!C[id]) { const hit = cand.find(i => C[i].n === id); id = hit || ''; }
      if (!id || !cand.includes(id) || seen.has(id)) return null; seen.add(id);
      const text = clip(r.text, 140); if (!text) return null;
      return { id, text, feel: clamp(Math.round(Number(r.feel) || 0), -2, 2) };
    }).filter(Boolean).slice(0, 5);
    if (!out.length) throw new Error('AIの返事に使える返信がありませんでした');
    likes = clamp(Math.round(Number(j.likes) || 0), 0, 9999);
    ai.lastSrc = 'ai';
  } catch (e) {
    reason = e.message || String(e);
    const ids = (must ? [must] : []).concat(shuffle(cand.filter(i => i !== must))).slice(0, target.re ? 2 : 3);
    out = ids.map(id => ({ id, text: cannedLine(C[id]), feel: 1, canned: true }));
    likes = 1 + rnd(30); ai.lastSrc = 'canned';
  }
  pending.delete(root.id);
  target.likes += likes; S.myLikes = (S.myLikes || 0) + likes;
  const base = Date.now();
  out.forEach((r, i) => {
    addPost({ by: r.id, t: r.text, re: root.id, ts: base + i * 1000, likes: rnd(40), src: r.canned ? 'canned' : 'ai' });
    addAff(r.id, 2 + r.feel * 2);
    notify('reply', r.id, root.id, r.text);
  });
  if (likes) notify('like', out[0].id, root.id, likes + '件のいいね');
  save(); render(); paintStatus();
  if (reason) toast('内蔵セリフで返信しました。' + reason, 6000);
}

/* タイムラインに住人の新しい投稿を足す */
let tlBusy = false;
async function moreTimeline(onlyId) {
  if (tlBusy) return; tlBusy = true; render();
  const unseen = shuffle(IDS.filter(i => !S.posts.some(p => p.by === i && !p.re)));
  const fol = shuffle(Object.keys(S.iFollow).filter(i => C[i]));
  let ids = onlyId ? [onlyId] : [...new Set([...fol.slice(0, 2), ...unseen.slice(0, 3), ...shuffle(IDS).slice(0, 5)])].slice(0, 5);
  let made = [], reason = '';
  try {
    const recent = S.posts.filter(p => !p.re).slice(-4).map(p => `${nameOf(p.by)}:「${clip(p.t, 60)}」`).join('\n');
    const prompt = `${WORLD}

【投稿する住人】
${ids.map(i => sheet(C[i])).join('\n')}

【タイムラインの最近の投稿】
${recent}

【やること】上の住人が1人1件ずつ、モフッターに新しい投稿をする。
・投稿例の丸写しは禁止。その住人の今日の出来事、ぼやき、宣伝、他の住人への言及など。モフ山の固有名詞を自然に使う。
・1件80字以内。ハッシュタグは付けても付けなくてもよい。
・${onlyId ? 'この投稿には写真を付ける。' : '半分以上の投稿に写真を付ける。'}写真は部品で指定する:
  bg は次から1つ: ${Object.keys(BGS).map(k => k + '(' + BGS[k] + ')').join(', ')}
  prop は写っている物を表す絵文字1個 / mood は normal, happy, sad, angry, shock, nyoon のどれか
  cap は写真に入れる12字以内の一言(省略可) / with は一緒に写る住人のid(省略可。使えるid: jeff, kimo, koala, hopepin, matcha, ochibi, wanwan, shiro)
【出力】次の形のJSONだけを出力する。前置き・説明・コードブロックは禁止。写真なしは "img":null
{"posts":[{"id":"住人のid","text":"投稿の本文","img":{"bg":"yakitori","prop":"🍢","mood":"happy","cap":"一言","with":"jeff"}}]}`;
    const j = await askJSON(prompt);
    const seen = new Set();
    (Array.isArray(j.posts) ? j.posts : []).forEach(r => {
      const id = r && String(r.id || '').trim();
      if (!ids.includes(id) || seen.has(id)) return; seen.add(id);
      const text = clip(r.text, 180); if (!text) return;
      made.push({ by: id, t: text, img: normImg(r.img), src: 'ai' });
    });
    if (!made.length) throw new Error('AIの返事に使える投稿がありませんでした');
    ai.lastSrc = 'ai';
  } catch (e) {
    reason = e.message || String(e);
    made = ids.map(id => {
      const c = C[id], used = S.posts.some(p => p.by === id && p.t === c.post);
      return { by: id, t: used ? cannedLine(c) : c.post, img: used ? (Math.random() < .5 ? normImg({ bg: GROUP_BG[c.g], prop: pick(PROPS), mood: pick(['normal', 'happy']) }) : null) : imgFromStr(c.img), src: 'canned' };
    });
    ai.lastSrc = 'canned';
  }
  const base = Date.now();
  made.forEach((m, i) => addPost(Object.assign(m, { ts: base - (made.length - i) * 1500, likes: rnd(600) })));
  tlBusy = false; save(); render(); paintStatus();
  if (reason) toast('内蔵の投稿を表示しました。' + reason, 6000);
}

/* DM */
const dmBusy = new Set();
async function sendDM(id, text) {
  const c = C[id]; if (!c) return;
  (S.dms[id] = S.dms[id] || []).push({ me: 1, t: text, ts: Date.now() });
  S.met[id] = 1; dmBusy.add(id); save(); render(); scrollChat();
  let reply, feel = 1, reason = '', canned = false;
  try {
    const hist = S.dms[id].slice(-12).map(m => (m.me ? S.me.name : c.n) + ':「' + clip(m.t, 160) + '」').join('\n');
    const prompt = `${WORLD}

${meLine()}

【あなたが演じる住人】
${sheet(c, true)}

【これまでのDM(古い順)】
${hist}

【やること】プレイヤーの最後のメッセージに、この住人として返信する。口調を厳守。プレイヤーの言葉の具体的な部分に触れ、住人の暮らしや設定を少しにじませる。100字以内。なかよし度が高いほど打ち解ける。
feel はプレイヤーへの好感で -2〜2 の整数。
【出力】次の形のJSONだけを出力する。前置き・説明・コードブロックは禁止。
{"text":"返信の本文","feel":1}`;
    const j = await askJSON(prompt);
    reply = clip(j.text, 220); if (!reply) throw new Error('AIの返事が空でした');
    feel = clamp(Math.round(Number(j.feel) || 0), -2, 2);
  } catch (e) { reason = e.message || String(e); reply = cannedLine(c); canned = true; }
  dmBusy.delete(id);
  S.dms[id].push({ me: 0, t: reply, ts: Date.now(), canned });
  addAff(id, 1 + feel);
  if (!(view.name === 'chat' && view.arg === id)) notify('dm', id, null, reply);
  save(); render(); scrollChat(); paintStatus();
  if (reason) toast('内蔵セリフで返信しました。' + reason, 6000);
}

/* ============ 画面 ============ */
let view = { name: 'home', arg: null }; const stack = [];
const pending = new Set();
const draft = { post: '', reply: '', dm: '', img: null, photo: null, blob: null, q: '', grp: '', cam: false, camBg: 'yakitori', camProp: '🍢', camMood: 'happy', camCap: '' };
const TABS = [['home', 'ホーム'], ['residents', '住人'], ['dm', 'DM'], ['notif', '通知'], ['me', 'じぶん']];
const ICON = {
  home: '<path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4Z"/>', residents: '<circle cx="9" cy="9" r="3.4"/><circle cx="17" cy="10" r="2.6"/><path d="M3 20 Q3 14 9 14 Q15 14 15 20 M15.5 15 Q21 14.5 21 20"/>',
  dm: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7 L12 13 L20 7"/>', notif: '<path d="M6 17 V11 Q6 5 12 5 Q18 5 18 11 V17 H6Z M4 17 H20 M10 20 H14"/>', me: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20 Q5 14 12 14 Q19 14 19.5 20"/>'
};
function nav(name, arg, push) {
  if (push) stack.push(view); else stack.length = 0;
  view = { name, arg };
  if (name === 'notif') S.unread = 0;
  if (!push && TABS.some(t => t[0] === name)) { try { if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name); } catch (e) { } }
  render(); window.scrollTo(0, 0); paintBadges();
  if (name === 'chat') scrollChat();
}
function back() { view = stack.pop() || { name: 'home', arg: null }; render(); paintBadges(); }
function paintBadges() {
  document.querySelectorAll('[data-tab]').forEach(b => {
    const on = b.dataset.tab === (stack.length ? stack[0].name : view.name);
    b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    const dot = b.querySelector('.dot'); if (dot) dot.hidden = !(b.dataset.tab === 'notif' && S.unread > 0);
  });
}
function rich(t) { return esc(t).replace(/(^|\s)(#[^\s#]{1,30})/g, '$1<span class="tag">$2</span>').replace(/\n/g, '<br>'); }
function nameRow(id, ts) {
  const me = id === 'me', c = C[id];
  return `<div class="who"><b>${esc(me ? S.me.name : c.n)}</b>${!me && S.followers[id] ? '<span class="chip mini">フォローされています</span>' : ''}<span class="mute">${me ? 'あなた' : esc(GROUPS[c.g])} · ${ago(ts)}</span></div>`;
}
function postHTML(p, o) {
  o = o || {};
  const n = repliesOf(p.id).length, me = p.by === 'me';
  const media = p.photo ? `<img class="photo" src="${esc(p.photo)}" alt="あなたが投稿した写真">` : p.img ? sceneHTML(p.img, p.by) : p.hadPhoto ? '<p class="mute small">(古い写真は容量の都合で消えました)</p>' : '';
  return `<article class="post${o.reply ? ' rep' : ''}${o.main ? ' main' : ''}">
    <button class="avbtn" data-a="${me ? 'tab' : 'profile'}" data-id="${me ? 'me' : p.by}" aria-label="${esc(nameOf(p.by))}のプロフィール">${avatar(p.by)}</button>
    <div class="body">
      ${nameRow(p.by, p.ts)}
      <div class="txt" ${o.main ? '' : `data-a="thread" data-id="${p.re || p.id}"`}>${rich(p.t)}</div>
      ${media ? `<div class="media" ${o.main ? '' : `data-a="thread" data-id="${p.re || p.id}"`}>${media}</div>` : ''}
      ${p.src === 'canned' ? '<span class="chip mini warn">内蔵セリフ</span>' : ''}
      <div class="acts">
        ${o.reply ? '' : `<button data-a="thread" data-id="${p.id}" aria-label="返信 ${n}件"><svg viewBox="0 0 24 24"><path d="M4 6 H20 V16 H11 L6 20 V16 H4Z"/></svg><span>${n || ''}</span></button>`}
        <button data-a="like" data-id="${p.id}" class="${p.liked ? 'liked' : ''}" aria-pressed="${p.liked ? 'true' : 'false'}" aria-label="いいね"><svg viewBox="0 0 24 24"><path d="M12 20 C4 14 3 9 6 6.5 C8.5 4.5 11 6 12 8 C13 6 15.5 4.5 18 6.5 C21 9 20 14 12 20Z"/></svg><span>${p.likes ? p.likes.toLocaleString() : ''}</span></button>
      </div>
    </div></article>`;
}
function composerHTML() {
  const prev = draft.photo ? `<div class="prev"><img class="photo" src="${esc(draft.photo)}" alt="添付する写真"><button class="x" data-a="clearimg" aria-label="写真を外す">×</button></div>`
    : draft.img ? `<div class="prev">${sceneHTML(draft.img, 'me')}<button class="x" data-a="clearimg" aria-label="写真を外す">×</button></div>` : '';
  const cam = draft.cam ? `<div class="cam">
      <div class="prev">${sceneHTML(normImg({ bg: draft.camBg, prop: draft.camProp, mood: draft.camMood, cap: draft.camCap }), 'me')}</div>
      <div class="camgrid">
        <label for="camBg">場所<select id="camBg">${Object.keys(BGS).map(k => `<option value="${k}"${k === draft.camBg ? ' selected' : ''}>${BGS[k]}</option>`).join('')}</select></label>
        <label for="camMood">表情<select id="camMood">${Object.keys(MOODS).map(k => `<option value="${k}"${k === draft.camMood ? ' selected' : ''}>${MOODS[k]}</option>`).join('')}</select></label>
        <label for="camCap" class="wide">写真に入れる一言<input id="camCap" maxlength="12" value="${esc(draft.camCap)}" placeholder="12字まで"></label>
      </div>
      <div class="props" role="group" aria-label="持ち物">${PROPS.map(e => `<button data-a="camprop" data-v="${e}" class="${e === draft.camProp ? 'on' : ''}" aria-pressed="${e === draft.camProp}">${e}</button>`).join('')}</div>
      <div class="row end"><button class="btn ghost" data-a="camclose">やめる</button><button class="btn" data-a="camuse">この写真を付ける</button></div>
    </div>` : '';
  return `<section class="composer">
    ${avatar('me')}
    <div class="body">
      <label class="sr" for="postText">投稿の本文</label>
      <textarea id="postText" rows="2" maxlength="280" placeholder="いまどうしてるモフ？ 住人の名前を書くと、その住人が反応しやすくなります">${esc(draft.post)}</textarea>
      ${prev}${cam}
      <div class="row">
        <button class="btn ghost" data-a="cam">モフ山カメラ</button>
        <label class="btn ghost" for="photoFile">写真を選ぶ</label><input id="photoFile" type="file" accept="image/*" class="sr">
        <span class="grow"></span>
        <button class="btn" data-a="post">投稿する</button>
      </div>
    </div></section>`;
}
function viewHome() {
  const feed = S.posts.filter(p => !p.re).sort((a, b) => b.ts - a.ts).slice(0, 70);
  const lv = level();
  const welcome = S.welcomed ? '' : `<section class="welcome">
      <h2>モフ山に湧きました</h2>
      <p>ここは白モフたちのSNSです。投稿すると住人たちが返信し、なかよくなるとフォローされます。全${IDS.length}人の住人にフォローされると「モフ山の伝説」です。</p>
      <div class="row"><label class="sr" for="firstName">あなたの名前</label><input id="firstName" maxlength="16" value="${esc(S.me.name)}"><button class="btn" data-a="welcome">この名前ではじめる</button></div>
    </section>`;
  return `${welcome}${composerHTML()}
    <div class="tags" role="group" aria-label="トレンドのタグ">${TAGS.map(t => `<button data-a="tag" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="status"><span><b>${lv.t}</b> · フォロワー ${lv.n}/${IDS.length}${lv.next ? ` · あと${lv.next[0] - lv.n}人で「${lv.next[1]}」` : ''}</span></div>
    <button class="more" data-a="more" ${tlBusy ? 'disabled' : ''}>${tlBusy ? '住人たちが投稿を書いています…' : '住人たちの新しい投稿を読み込む'}</button>
    <div class="feed">${feed.map(p => postHTML(p) + (pending.has(p.id) ? typingHTML() : '')).join('')}</div>`;
}
function typingHTML() { return `<div class="typing" role="status">住人たちが返信を書いています<i></i><i></i><i></i></div>`; }
function subbar(title) { return `<div class="subbar"><button class="btn ghost" data-a="back">← もどる</button><h2>${esc(title)}</h2></div>`; }
function viewThread(id) {
  const p = byId(id); if (!p) return subbar('投稿') + '<p class="empty">この投稿は見つかりませんでした。</p>';
  const rs = repliesOf(id);
  return `${subbar('投稿')}${postHTML(p, { main: true })}
    <section class="composer small">${avatar('me')}<div class="body">
      <label class="sr" for="replyText">返信の本文</label>
      <textarea id="replyText" rows="2" maxlength="280" placeholder="${esc(nameOf(p.by))} に返信">${esc(draft.reply)}</textarea>
      <div class="row end"><button class="btn" data-a="reply" data-id="${p.id}">返信する</button></div></div></section>
    <div class="feed">${rs.map(r => postHTML(r, { reply: true })).join('')}${pending.has(id) ? typingHTML() : ''}${!rs.length && !pending.has(id) ? '<p class="empty">まだ返信はありません。最初の返信を書いてみましょう。</p>' : ''}</div>`;
}
function affBar(id) { const v = clamp(S.aff[id] || 0, 0, 100); return `<div class="aff" title="なかよし度 ${S.aff[id] || 0}"><i style="width:${v}%"></i></div>`; }
function viewResidents() {
  const q = draft.q.trim();
  const list = IDS.map(i => C[i]).filter(c => (!draft.grp || c.g === draft.grp) && (!q || c.n.includes(q) || c.bio.includes(q)));
  const met = Object.keys(S.met).filter(i => C[i]).length;
  return `<div class="pagehead"><h2>住人図鑑</h2><p class="mute">全${IDS.length}人 · 交流した住人 ${met}人 · フォロワー ${Object.keys(S.followers).length}人</p></div>
    <label class="sr" for="resQ">住人をさがす</label><input id="resQ" class="search" type="search" placeholder="名前や設定でさがす" value="${esc(draft.q)}">
    <div class="tags" role="group" aria-label="グループでしぼる"><button data-a="grp" data-v="" class="${draft.grp ? '' : 'on'}">すべて</button>${Object.keys(GROUPS).map(g => `<button data-a="grp" data-v="${g}" class="${draft.grp === g ? 'on' : ''}">${GROUPS[g]}</button>`).join('')}</div>
    <div class="grid" id="resGrid">${resGridHTML(list)}</div>`;
}
function resGridHTML(list) {
  return list.map(c => `<button class="card" data-a="profile" data-id="${c.id}">${avatar(c.id, 'lg')}<b>${esc(c.n)}</b><span class="mute">${esc(GROUPS[c.g])}</span>${affBar(c.id)}${S.followers[c.id] ? '<span class="chip mini">フォロワー</span>' : ''}</button>`).join('') || '<p class="empty">あてはまる住人がいません。</p>';
}
function viewProfile(id) {
  const c = C[id]; if (!c) return subbar('住人') + '<p class="empty">住人が見つかりませんでした。</p>';
  const posts = S.posts.filter(p => p.by === id).sort((a, b) => b.ts - a.ts).slice(0, 20);
  return `${subbar(c.n)}
    <section class="prof">
      ${bigAvatar(id)}
      <div class="body">
        <h3>${esc(c.n)}</h3>
        <p class="mute">${esc(GROUPS[c.g])}${S.followers[id] ? ' · あなたをフォローしています' : ''}</p>
        <p>${esc(c.bio)}</p>
        <p class="small"><b>口調</b> ${esc(SPEECH[c.sp][0])}</p>
        <p class="small"><b>なかよし度</b> ${S.aff[id] || 0}${(S.aff[id] || 0) < 8 ? "(8でフォローされます)" : ''}</p>${affBar(id)}
        <div class="row"><button class="btn${S.iFollow[id] ? ' ghost' : ''}" data-a="follow" data-id="${id}">${S.iFollow[id] ? 'フォロー中' : 'フォローする'}</button><button class="btn ghost" data-a="chat" data-id="${id}">DMを送る</button><button class="btn ghost" data-a="askpost" data-id="${id}" ${tlBusy ? 'disabled' : ''}>${tlBusy ? '書いています…' : '投稿をねだる'}</button></div>
      </div>
    </section>
    <div class="feed">${posts.map(p => postHTML(p, { reply: !!p.re })).join('') || '<p class="empty">まだ投稿がありません。「投稿をねだる」を押すと書いてくれます。</p>'}</div>`;
}
function viewDM() {
  const ids = Object.keys(S.dms).filter(i => C[i] && S.dms[i].length).sort((a, b) => S.dms[b][S.dms[b].length - 1].ts - S.dms[a][S.dms[a].length - 1].ts);
  const sug = shuffle(CORE).slice(0, 4);
  return `<div class="pagehead"><h2>DM</h2><p class="mute">住人と1対1で話せます。住人図鑑のプロフィールからも送れます。</p></div>
    <div class="list">${ids.map(i => { const m = S.dms[i][S.dms[i].length - 1]; return `<button class="line" data-a="chat" data-id="${i}">${avatar(i)}<span class="body"><b>${esc(C[i].n)}</b><span class="mute one">${m.me ? 'あなた: ' : ''}${esc(m.t)}</span></span><span class="mute">${ago(m.ts)}</span></button>`; }).join('') || '<p class="empty">まだDMはありません。</p>'}</div>
    <h3 class="sec">話しかけてみる</h3>
    <div class="list">${sug.map(i => `<button class="line" data-a="chat" data-id="${i}">${avatar(i)}<span class="body"><b>${esc(C[i].n)}</b><span class="mute one">${esc(C[i].bio)}</span></span></button>`).join('')}</div>`;
}
function viewChat(id) {
  const c = C[id]; if (!c) return subbar('DM');
  const ms = S.dms[id] || [];
  return `${subbar(c.n)}
    <div class="chat" id="chatBox">
      ${ms.length ? '' : `<p class="empty">${esc(c.n)} に最初のメッセージを送ってみましょう。</p>`}
      ${ms.map(m => `<div class="msg ${m.me ? 'mine' : ''}">${m.me ? '' : avatar(id)}<div class="bub">${rich(m.t)}${m.canned ? '<span class="chip mini warn">内蔵セリフ</span>' : ''}</div></div>`).join('')}
      ${dmBusy.has(id) ? `<div class="msg">${avatar(id)}<div class="bub typing">入力中<i></i><i></i><i></i></div></div>` : ''}
    </div>
    <form class="chatform" data-f="dm" data-id="${id}"><label class="sr" for="dmText">メッセージ</label><input id="dmText" maxlength="200" autocomplete="off" placeholder="メッセージを書く" value="${esc(draft.dm)}"><button class="btn" type="submit" ${dmBusy.has(id) ? 'disabled' : ''}>送る</button></form>`;
}
function viewNotif() {
  const ns = S.notifs.slice().reverse();
  const label = { reply: 'が返信しました', like: 'たちがいいねしました', follow: 'にフォローされました', dm: 'からDMが届きました' };
  return `<div class="pagehead"><h2>通知</h2></div><div class="list">${ns.map(n => C[n.by] ? `<button class="line" data-a="${n.type === 'dm' ? 'chat' : n.pid ? 'thread' : 'profile'}" data-id="${n.type === 'dm' || !n.pid ? n.by : n.pid}">${avatar(n.by)}<span class="body"><span><b>${esc(C[n.by].n)}</b> ${label[n.type] || ''}</span>${n.text ? `<span class="mute one">${esc(n.text)}</span>` : ''}</span><span class="mute">${ago(n.ts)}</span></button>` : '').join('') || '<p class="empty">まだ通知はありません。投稿すると住人たちが反応します。</p>'}</div>`;
}
function aiBoxHTML() {
  const [k, label] = aiState();
  const why = { off: 'OFFのあいだは通信を1回もしません。住人は内蔵セリフで返事をします。', ng: 'この場所ではAIを呼べません。Safari や PC のブラウザで claude.ai を開き、このページをそこで表示すると動きます。それまでは内蔵セリフで遊べます。', wait: ai.ready ? 'まだ1回も成功していません。通信テストを押すと確かめられます。' : 'AIが使えるか確認しています。', on: '直前の呼び出しは成功しました。' }[k];
  return `<p><span class="pill" data-k="${k}"><i></i><span>${label}</span></span></p>
    <p class="small">${why}</p>
    ${ai.err ? `<p class="small err">直近のエラー: ${esc(ai.err)}</p>` : ''}
    <div class="row"><button class="btn" data-a="aitest" ${S.ai ? '' : 'disabled'}>通信テスト</button><button class="btn ghost" data-a="aitoggle">${S.ai ? 'AIをOFFにする' : 'AIをONにする'}</button></div>
    <p class="small" id="aiTestOut" role="status">${esc(testOut)}</p>
    <p class="small mute">AIは遊んでいる人のClaudeの利用枠を使います。呼び出すのは、投稿・返信・DM・新着の読み込み・通信テストのボタンを押したときに1回ずつだけです(この画面を開いてから ${ai.calls} 回)。</p>`;
}
let testOut = '';
function viewMe() {
  const lv = level();
  const colors = [['fffdf8', '白'], ['fff1f4', 'ほっぺピンク'], ['d3e6c4', '抹茶ラテ'], ['e9ad62', '茶トラ'], ['8d5b3d', 'チョコ'], ['bfc0c6', '灰']];
  const accs = [['', 'なし'], ['ribbon', 'リボン'], ['glasses', 'めがね'], ['cap', 'キャップ'], ['beret', 'ベレー帽'], ['flower', '花']];
  const mine = S.posts.filter(p => p.by === 'me').length;
  return `<div class="pagehead"><h2>じぶん</h2></div>
    <section class="prof">${bigAvatar('me')}<div class="body">
      <h3>${esc(S.me.name)}</h3><p class="mute">${lv.t}</p>
      <div class="stats"><span><b>${lv.n}</b>フォロワー</span><span><b>${Object.keys(S.iFollow).length}</b>フォロー中</span><span><b>${mine}</b>投稿</span><span><b>${(S.myLikes || 0).toLocaleString()}</b>もらったいいね</span></div>
    </div></section>
    <section class="panel"><h3>プロフィール</h3>
      <label for="meName">名前<input id="meName" maxlength="16" value="${esc(S.me.name)}"></label>
      <label for="meBio">自己紹介<input id="meBio" maxlength="80" value="${esc(S.me.bio)}"></label>
      <div class="lbl">毛の色</div><div class="props" role="group" aria-label="毛の色">${colors.map(c => `<button data-a="color" data-v="${c[0]}" class="${S.me.color === c[0] ? 'on' : ''}" aria-pressed="${S.me.color === c[0]}"><i class="sw" style="background:#${c[0]}"></i>${c[1]}</button>`).join('')}</div>
      <div class="lbl">身につけるもの</div><div class="props" role="group" aria-label="身につけるもの">${accs.map(c => `<button data-a="acc" data-v="${c[0]}" class="${(S.me.acc || '') === c[0] ? 'on' : ''}" aria-pressed="${(S.me.acc || '') === c[0]}">${c[1]}</button>`).join('')}</div>
    </section>
    <section class="panel"><h3>AIの接続</h3><div id="aiBox">${aiBoxHTML()}</div></section>
    <section class="panel"><h3>データ</h3>
      <p class="small">${storeOK ? '投稿やなかよし度は、このブラウザの中だけに保存されます。別の端末には引き継がれません。' : 'この環境では保存ができないため、ページを閉じると最初からになります。'}</p>
      <div class="row">${resetAsk ? '<span class="small">本当に全部消しますか？</span><button class="btn danger" data-a="resetyes">消して最初から</button><button class="btn ghost" data-a="resetno">やめる</button>' : '<button class="btn ghost" data-a="reset">最初からやりなおす</button>'}</div>
    </section>`;
}
let resetAsk = false;
function render() {
  const m = $('#main'); if (!m) return;
  const ae = document.activeElement, fid = ae && m.contains(ae) && ae.id ? ae.id : '', ss = fid && 'selectionStart' in ae ? [ae.selectionStart, ae.selectionEnd] : null;
  const v = view;
  m.innerHTML = v.name === 'home' ? viewHome() : v.name === 'thread' ? viewThread(v.arg) : v.name === 'residents' ? viewResidents() : v.name === 'profile' ? viewProfile(v.arg) : v.name === 'dm' ? viewDM() : v.name === 'chat' ? viewChat(v.arg) : v.name === 'notif' ? viewNotif() : viewMe();
  const vb = m.querySelector('[data-v3d]');
  if (vb && M3.ok) { const vid = vb.dataset.v3d; M3.viewer(vb, vid === 'me' ? meLook() : C[vid].L, tintOf(vid)); }
  if (fid) { const el = document.getElementById(fid); if (el) { el.focus({ preventScroll: true }); if (ss) { try { el.setSelectionRange(ss[0], ss[1]); } catch (e) { } } } }
}
function scrollChat() { requestAnimationFrame(() => { window.scrollTo(0, document.documentElement.scrollHeight); }); }
let toastT;
function toast(msg, ms) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms || 3200); }

/* ============ 操作 ============ */
function doPost() {
  const t = draft.post.trim();
  if (!t && !draft.img && !draft.photo) { toast('本文を書くか、写真を付けてください'); return; }
  const p = addPost({ by: 'me', t: t || '(写真)', img: draft.img, photo: draft.photo });
  if (draft.blob) Object.defineProperty(p, '_blob', { value: draft.blob, enumerable: false });
  draft.post = ''; draft.img = null; draft.photo = null; draft.blob = null; draft.cam = false;
  S.welcomed = true; save(); render();
  reactTo(p);
}
function doReply(id) {
  const t = draft.reply.trim(); if (!t) { toast('返信の本文を書いてください'); return; }
  const root = byId(id); if (!root) return;
  const p = addPost({ by: 'me', t, re: root.id });
  if (root.by !== 'me') addAff(root.by, 1);
  draft.reply = ''; save(); render();
  reactTo(p);
}
async function aiTest() {
  testOut = '通信しています…'; paintStatus();
  const c = C[pick(CORE)];
  try {
    const text = await callAI(`${WORLD}\n\n【住人】\n${sheet(c)}\n\n【やること】この住人として、いまの気分を30字以内でひとこと。毎回ちがう内容にする(合言葉: ${rnd(99999)})。本文だけを出力する。`);
    testOut = `成功: ${c.n}「${clip(text.replace(/```/g, ''), 70)}」 (押すたびに違う返事なら本物のAIです)`;
  } catch (e) { testOut = '失敗: ' + (e.message || e); }
  paintStatus();
}
function loadPhoto(file) {
  if (!file) return;
  const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => {
    const k = Math.min(1, 560 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
    cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
    draft.photo = cv.toDataURL('image/jpeg', .72); draft.img = null; draft.cam = false;
    cv.toBlob(b => { draft.blob = b; }, 'image/jpeg', .72);
    render();
  };
  im.onerror = () => { URL.revokeObjectURL(url); toast('この写真は読み込めませんでした。JPEGかPNGでお試しください'); };
  im.src = url;
}
document.addEventListener('click', e => {
  const tabBtn = e.target.closest('[data-tab]'); if (tabBtn) { nav(tabBtn.dataset.tab); return; }
  if (e.target.closest('#aiPill')) { nav('me'); return; }
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, id = el.dataset.id, v = el.dataset.v;
  const num = Number(id);
  switch (a) {
    case 'tab': nav(id); break;
    case 'back': back(); break;
    case 'thread': if (!(view.name === 'thread' && view.arg === num)) { draft.reply = ''; nav('thread', num, true); } break;
    case 'profile': if (C[id]) nav('profile', id, true); break;
    case 'chat': draft.dm = ''; nav('chat', id, true); break;
    case 'post': doPost(); break;
    case 'reply': doReply(num); break;
    case 'more': moreTimeline(); break;
    case 'askpost': moreTimeline(id); break;
    case 'like': {
      const p = byId(num); if (!p) break;
      p.liked = !p.liked; p.likes = Math.max(0, p.likes + (p.liked ? 1 : -1));
      if (p.liked && p.by !== 'me' && !p.affLiked) { p.affLiked = 1; addAff(p.by, 1); }
      save(); render(); break;
    }
    case 'follow': if (S.iFollow[id]) delete S.iFollow[id]; else { S.iFollow[id] = 1; if (!S.aff[id + ':f']) { S.aff[id + ':f'] = 1; addAff(id, 3); } } save(); render(); break;
    case 'tag': draft.post = (draft.post ? draft.post + ' ' : '') + v; render(); { const t = $('#postText'); if (t) t.focus(); } break;
    case 'grp': draft.grp = v; render(); break;
    case 'cam': draft.cam = !draft.cam; render(); break;
    case 'camclose': draft.cam = false; render(); break;
    case 'camprop': draft.camProp = v; render(); break;
    case 'camuse': draft.img = normImg({ bg: draft.camBg, prop: draft.camProp, mood: draft.camMood, cap: draft.camCap }); draft.photo = null; draft.blob = null; draft.cam = false; render(); break;
    case 'clearimg': draft.img = null; draft.photo = null; draft.blob = null; render(); break;
    case 'welcome': { const n = ($('#firstName') || {}).value; if (n && n.trim()) S.me.name = clip(n, 16); S.welcomed = true; save(); render(); toast('ようこそ、' + S.me.name + '。まずは何か投稿してみましょう'); break; }
    case 'color': S.me.color = v; save(); render(); break;
    case 'acc': S.me.acc = v; save(); render(); break;
    case 'aitoggle': S.ai = !S.ai; testOut = ''; save(); render(); paintStatus(); break;
    case 'aitest': aiTest(); break;
    case 'reset': resetAsk = true; render(); break;
    case 'resetno': resetAsk = false; render(); break;
    case 'resetyes': resetAsk = false; try { localStorage.removeItem(STORE_KEY); } catch (er) { } S = freshState(); seed(); save(); nav('home'); paintStatus(); toast('最初からになりました'); break;
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'postText') draft.post = t.value;
  else if (t.id === 'replyText') draft.reply = t.value;
  else if (t.id === 'dmText') draft.dm = t.value;
  else if (t.id === 'camCap') { draft.camCap = t.value; const pv = document.querySelector('.cam .prev'); if (pv) pv.innerHTML = sceneHTML(normImg({ bg: draft.camBg, prop: draft.camProp, mood: draft.camMood, cap: draft.camCap }), 'me'); }
  else if (t.id === 'meName') { S.me.name = clip(t.value, 16) || '新入りモフ'; save(); }
  else if (t.id === 'meBio') { S.me.bio = clip(t.value, 80); save(); }
  else if (t.id === 'resQ') {
    draft.q = t.value; const q = draft.q.trim(), g = $('#resGrid');
    if (g) g.innerHTML = resGridHTML(IDS.map(i => C[i]).filter(c => (!draft.grp || c.g === draft.grp) && (!q || c.n.includes(q) || c.bio.includes(q))));
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'camBg') { draft.camBg = t.value; render(); }
  else if (t.id === 'camMood') { draft.camMood = t.value; render(); }
  else if (t.id === 'photoFile') { loadPhoto(t.files && t.files[0]); t.value = ''; }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target; if (f.dataset.f !== 'dm') return;
  const t = draft.dm.trim(); if (!t || dmBusy.has(f.dataset.id)) return;
  draft.dm = ''; sendDM(f.dataset.id, t);
});
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
    if (e.target.id === 'postText') doPost();
    else if (e.target.id === 'replyText' && view.name === 'thread') doReply(view.arg);
  }
});
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (TABS.some(t => t[0] === h) && h !== view.name) nav(h); });

/* ============ 起動 ============ */
S = load();
if (!S) { S = freshState(); seed(); save(); }
$('#tabs').innerHTML = TABS.map(t => `<button data-tab="${t[0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t[0]]}</svg><span>${t[1]}</span><i class="dot" hidden></i></button>`).join('');
const h0 = location.hash.slice(1);
view = { name: TABS.some(t => t[0] === h0) ? h0 : 'home', arg: null };
render(); paintBadges(); paintStatus(); getSample();
})();
