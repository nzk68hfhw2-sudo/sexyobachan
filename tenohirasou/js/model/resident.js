// Resident data: defaults, random generation, validation, and the share-code format.
import { PART_TABLES } from '../data/faceparts.js';
import { SKIN, HAIR, EYE, LIP, GLASSES, isHex } from '../data/colors.js';
import { FOODS, FOOD_BY_ID } from '../data/foods.js';
import { NAMES, NICK_SUFFIX, PHRASES } from '../data/names.js';
import { makeRng, clamp, round2, hashStr } from '../core/rng.js';
import { encodeCode, decodeCode } from '../core/codec.js';
import { normalizeOutfit, arrivalOutfit, SAVED_OUTFITS, ITEM } from './wardrobe.js';
import { normalizeRoom } from './home.js';
import { sanitizeLife } from './life.js';

export const SHARE_PREFIX = 'TNC1';
export const MAX_NAME = 10, MAX_PHRASE = 16;
export const FACE_KEYS = ['shape', 'front', 'back', 'brow', 'eye', 'nose', 'mouth', 'ear', 'mark', 'makeup', 'beard', 'glasses'];
export const T_KEYS = ['eyeT', 'browT', 'noseT', 'mouthT'];

export function defaultResident() {
  return {
    id: '',
    name: '', nick: '', bday: [1, 1], phrase: '', like: 'onigiri', dislike: 'piman',
    face: {
      shape: 0, front: 1, back: 2, brow: 0, eye: 0, nose: 0, mouth: 0, ear: 0, mark: 0, makeup: 0, beard: 0, glasses: 0,
      eyeT: [0, 0, 0, 0, 0], browT: [0, 0, 0, 0, 0], noseT: [0, 0, 0, 0, 0], mouthT: [0, 0, 0, 0, 0],
    },
    col: { skin: SKIN[2], hair: HAIR[1], eye: EYE[1], brow: null, lip: null, glasses: GLASSES[0] },
    body: { h: 0.5, w: 0.5 },
    voice: { pitch: 0.5, speed: 0.5, tone: 0.4, lilt: 0.5 },
    pers: [0, 0, 0, 0, 0],
    outfit: null,            // what they wear now (null = not dressed yet; filled in on arrival)
    saved: [null, null, null, null], // saved outfits
    tried: [],               // item ids they have already reacted to
    heart: 0,                // how close they are to the manager
    room: null,              // their room (filled in on arrival)
    life: null,              // needs, requests, where they are (see model/life.js)
    created: 0,
  };
}

export function cloneResident(r) { return JSON.parse(JSON.stringify(r)); }

export function randomResident(seed = Math.random() * 1e9) {
  const g = makeRng(seed >>> 0);
  const r = defaultResident();
  const f = r.face;
  const n = (k) => PART_TABLES[k].length;
  f.shape = g.int(0, n('shape') - 1);
  f.front = g.chance(0.06) ? 0 : g.int(1, n('front') - 1);
  f.back = g.chance(0.05) ? 0 : g.int(1, n('back') - 1);
  f.brow = g.int(0, n('brow') - 2);
  f.eye = g.int(0, n('eye') - 1);
  f.nose = g.int(0, n('nose') - 2);
  f.mouth = g.int(0, n('mouth') - 1);
  f.ear = g.int(0, n('ear') - 2);
  f.mark = g.chance(0.28) ? g.int(1, n('mark') - 1) : 0;
  f.makeup = g.chance(0.34) ? g.int(1, n('makeup') - 1) : 0;
  f.beard = g.chance(0.12) ? g.int(1, n('beard') - 1) : 0;
  f.glasses = g.chance(0.24) ? g.int(1, n('glasses') - 1) : 0;
  const t = (s) => round2(clamp(g.bell() * s, -1, 1));
  f.eyeT = [t(0.5), t(0.5), t(0.5), t(0.35), t(0.3)];
  f.browT = [t(0.5), t(0.4), t(0.4), t(0.4), t(0.3)];
  f.noseT = [t(0.5), 0, t(0.5), t(0.3), t(0.3)];
  f.mouthT = [t(0.5), 0, t(0.5), t(0.15), t(0.3)];
  r.col.skin = g.chance(0.9) ? SKIN[g.int(0, 17)] : g.pick(SKIN);
  r.col.hair = g.chance(0.68) ? HAIR[g.int(0, 11)] : g.pick(HAIR);
  r.col.eye = g.chance(0.7) ? EYE[g.int(0, 4)] : g.pick(EYE);
  r.col.brow = null;
  r.col.lip = g.chance(0.3) ? g.pick(LIP) : null;
  r.col.glasses = g.pick(GLASSES);
  r.body = { h: round2(clamp(0.5 + g.bell() * 0.6, 0, 1)), w: round2(clamp(0.45 + g.bell() * 0.6, 0, 1)) };
  r.voice = { pitch: round2(g.next()), speed: round2(clamp(0.5 + g.bell() * 0.5, 0, 1)), tone: round2(g.next()), lilt: round2(g.next()) };
  r.pers = [0, 0, 0, 0, 0].map(() => round2(clamp(g.bell() * 1.5, -1, 1)));
  r.outfit = arrivalOutfit(seed);
  r.name = g.pick(NAMES);
  r.nick = (r.name.length > 3 ? r.name.slice(0, 2) : r.name) + g.pick(NICK_SUFFIX);
  r.bday = [g.int(1, 12), 1];
  r.bday[1] = g.int(1, daysIn(r.bday[0]));
  r.phrase = g.pick(PHRASES);
  r.like = g.pick(FOODS).id;
  do { r.dislike = g.pick(FOODS).id; } while (r.dislike === r.like);
  return r;
}

export function daysIn(month) { return [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] || 31; }

const str = (v, max) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
const num = (v, a, b, d = 0) => (typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d);

// Returns a clean resident no matter what came in (shared codes are untrusted input).
export function sanitizeResident(inp) {
  const d = defaultResident();
  const r = inp && typeof inp === 'object' ? inp : {};
  const out = defaultResident();
  out.id = str(r.id, 24);
  out.name = str(r.name, MAX_NAME);
  out.nick = str(r.nick, MAX_NAME);
  out.phrase = str(r.phrase, MAX_PHRASE);
  const m = Math.round(num(r.bday && r.bday[0], 1, 12, 1));
  out.bday = [m, Math.round(num(r.bday && r.bday[1], 1, daysIn(m), 1))];
  out.like = FOOD_BY_ID[r.like] ? r.like : d.like;
  out.dislike = FOOD_BY_ID[r.dislike] ? r.dislike : d.dislike;
  const f = r.face && typeof r.face === 'object' ? r.face : {};
  for (const k of FACE_KEYS) out.face[k] = Math.round(num(f[k], 0, PART_TABLES[k].length - 1, d.face[k]));
  for (const k of T_KEYS) out.face[k] = [0, 1, 2, 3, 4].map((i) => round2(num(Array.isArray(f[k]) ? f[k][i] : 0, -1, 1, 0)));
  const c = r.col && typeof r.col === 'object' ? r.col : {};
  out.col.skin = isHex(c.skin) ? c.skin : d.col.skin;
  out.col.hair = isHex(c.hair) ? c.hair : d.col.hair;
  out.col.eye = isHex(c.eye) ? c.eye : d.col.eye;
  out.col.brow = isHex(c.brow) ? c.brow : null;
  out.col.lip = isHex(c.lip) ? c.lip : null;
  out.col.glasses = isHex(c.glasses) ? c.glasses : d.col.glasses;
  out.body = { h: round2(num(r.body && r.body.h, 0, 1, 0.5)), w: round2(num(r.body && r.body.w, 0, 1, 0.5)) };
  const v = r.voice || {};
  out.voice = { pitch: round2(num(v.pitch, 0, 1, 0.5)), speed: round2(num(v.speed, 0, 1, 0.5)), tone: round2(num(v.tone, 0, 1, 0.4)), lilt: round2(num(v.lilt, 0, 1, 0.5)) };
  out.pers = [0, 1, 2, 3, 4].map((i) => round2(num(Array.isArray(r.pers) ? r.pers[i] : 0, -1, 1, 0)));
  out.outfit = r.outfit && typeof r.outfit === 'object' ? normalizeOutfit(r.outfit) : null;
  out.saved = Array.from({ length: SAVED_OUTFITS }, (_, i) => (Array.isArray(r.saved) && r.saved[i] && typeof r.saved[i] === 'object' ? normalizeOutfit(r.saved[i]) : null));
  out.tried = Array.isArray(r.tried) ? [...new Set(r.tried.filter((id) => typeof id === 'string' && ITEM[id]))] : [];
  out.heart = Math.round(num(r.heart, 0, 9999, 0));
  out.room = r.room && typeof r.room === 'object' ? normalizeRoom(r.room, hashStr(out.id + out.name)) : null;
  out.life = r.life && typeof r.life === 'object' ? sanitizeLife(r.life) : null;
  out.created = num(r.created, 0, 1e14, 0);
  return out;
}

// ---- share code: compact positional array --------------------------------
export function residentToCode(r) {
  const f = r.face, c = r.col;
  const arr = [
    1, r.name, r.nick, r.bday[0], r.bday[1], r.phrase, r.like, r.dislike,
    FACE_KEYS.map((k) => f[k]),
    T_KEYS.map((k) => f[k].map((v) => Math.round(v * 100))),
    [c.skin, c.hair, c.eye, c.brow || 0, c.lip || 0, c.glasses],
    [r.body.h, r.body.w].map((v) => Math.round(v * 100)),
    [r.voice.pitch, r.voice.speed, r.voice.tone, r.voice.lilt].map((v) => Math.round(v * 100)),
    r.pers.map((v) => Math.round(v * 100)),
  ];
  return encodeCode(SHARE_PREFIX, arr);
}

export function residentFromCode(text) {
  const a = decodeCode(SHARE_PREFIX, text); // throws CodeError
  if (!Array.isArray(a) || a[0] !== 1) { const e = new Error('version'); e.kind = 'broken'; throw e; }
  const face = {};
  FACE_KEYS.forEach((k, i) => { face[k] = a[8] && a[8][i]; });
  T_KEYS.forEach((k, i) => { face[k] = (a[9] && Array.isArray(a[9][i]) ? a[9][i] : []).map((v) => v / 100); });
  const col = a[10] || [];
  const pct = (arr, i) => (arr && typeof arr[i] === 'number' ? arr[i] / 100 : undefined);
  return sanitizeResident({
    name: a[1], nick: a[2], bday: [a[3], a[4]], phrase: a[5], like: a[6], dislike: a[7], face,
    col: { skin: col[0], hair: col[1], eye: col[2], brow: col[3] || null, lip: col[4] || null, glasses: col[5] },
    body: { h: pct(a[11], 0), w: pct(a[11], 1) },
    voice: { pitch: pct(a[12], 0), speed: pct(a[12], 1), tone: pct(a[12], 2), lilt: pct(a[12], 3) },
    pers: (a[13] || []).map((v) => v / 100),
  });
}
