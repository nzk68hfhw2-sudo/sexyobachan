// "Reasons to play": ★5 combo, customer book + the regulars' 「いつもの」, daily goals, the closing-time receipt and
// rare events. game.js calls in at a few points of the customer flow:
//   arrive(arch) -> enter() -> order(o) -> begin() -> settle(facts) -> leave() -> next(go)      (reset() on the way out)
// Everything is stored in a handful of small fields of S.save (see fresh() in state.js); text tables: metatext.js.
import * as THREE from 'three';
import { G, snapshotBatch, snapshotWarm } from './core.js';
import { S, hooks, ext, saveSoon, has, hasMachine, addMoney, netaOwned } from './state.js';
import { ui, el, esc, button, keep } from './ui.js';
import { sfx } from './audio.js';
import { CUSTOMERS, orderBody } from './texts.js';
import { createCustomer } from './customer.js';
import { drawOrder } from './pics.js';
import { RNG, hashStr, tween, lerp, pick } from './util.js';
import { USUAL, USUAL_OK, USUAL_NG, GOALS, EV, LIKE, POOP_R, RKIND, RNAME, HINT, RC_FOOT } from './metatext.js';

// tests (debug build only): date = fixed "today" (YYYY-MM-DD); force = event id for the next customers ('none' = no events);
// usual = 1 forces 「いつもの」 whenever it is possible, -1 = never
export const metaDbg = { date: '', force: '', usual: 0 };
const EVK = Object.keys(EV), DAY = 5; // customers per "day" (then the receipt)
const r10 = (v) => Math.round(v / 10) * 10, pad = (n) => (n < 10 ? '0' : '') + n;
let cur = null; // the customer at the counter: { arch, n (earlier visits), ev, usual (their real order), peek, t / t0 (rush seconds), run }

// ---- dates and daily goals ---------------------------------------------------------------------------------------
const fmt = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => (__ICE_DEBUG__ && (metaDbg.date || window.__iceDate)) || fmt(new Date()); // the device's local calendar day (tests: metaDbg.date, or window.__iceDate set before boot)
const dayBefore = (s) => { const p = s.split('-'); return fmt(new Date(+p[0], p[1] - 1, p[2] - 1)); };
const GQ = {}; for (const g of GOALS) GQ[g[0]] = g;
const gtext = (q) => q[4].replace('{n}', q[2]);
const regulars = () => Object.keys(S.save.cu).filter((k) => S.save.cu[k].n >= 2 && S.save.cu[k].u).length;
// Three goals for the day d, the same for everybody who owns the same things: one of each group, drawn with a
// generator seeded by the date, from the goals that can be reached with what the player has right now.
function pickGoals(d) {
  const r = RNG(hashStr('odai' + d)), s = S.save;
  const no = { tri: !hasMachine('triple'), mix: !hasMachine('plate'), neta: !netaOwned(), usual: regulars() < 3, sp: !Object.keys(s.specials).length };
  return [0, 1, 2].map((g) => { const pool = GOALS.filter((q) => q[1] === g && !no[q[0]]); return [pool[Math.floor(r() * pool.length)][0], 0, 0]; });
}
// today's goals { d: date, g: [[id, progress, state 0 open / 1 done / 2 paid] x3], b: bonus paid, a: all done, x: flavours used }
// A different date string than the stored one (next day, or the clock was changed either way) starts a new set.
function daily() {
  const s = S.save, d = today();
  if (!s.dg || s.dg.d !== d || s.dg.g.some((x) => !GQ[x[0]])) { // (or a goal this version does not know)
    let left = 0; if (s.dg) for (const x of s.dg.g) if (x[2] === 1 && GQ[x[0]]) left += GQ[x[0]][3]; // earned but never collected: paid out now
    if (left) { addMoney(left); ui.toast('まえの おだいの ごほうび +¥' + left); }
    s.dg = { d, g: pickGoals(d), b: 0, a: 0, x: [] }; saveSoon();
  }
  return s.dg;
}
// days in a row with all three done (0 when the chain is broken; a clock set back can only break it)
const streak = () => { const s = S.save, d = today(); return s.dgL === d || s.dgL === dayBefore(d) ? s.dgS : 0; };
const goalOpen = (id) => daily().g.some((x) => x[0] === id && !x[2]);
// f: what just happened (see settle); returns the texts of the goals that were completed by it
function goalFacts(f) {
  const dg = daily(), s = S.save, done = [];
  for (const b of f.bases) if (dg.x.indexOf(b) < 0 && dg.x.length < 9) dg.x.push(b);
  for (const x of dg.g) {
    if (x[2]) continue; const q = GQ[x[0]], N = q[2];
    const v = { serve: 1, yen: f.total, s5: f.stars === 5, new: f.isNew, tip: f.tips, tri: f.n >= 3, swirl: f.swirl >= 0.8, soft: f.soft, mix: f.mixed, neta: f.neta, butt: f.poop, mad: f.stars === 1, usual: f.usual, sp: f.sp }[x[0]];
    if (x[0] === 'fl') x[1] = dg.x.length; else if (x[0] === 'top') x[1] = Math.max(x[1], f.tops); else if (x[0] === 'c3') x[1] = f.stars === 5 ? x[1] + 1 : 0; else x[1] += Math.max(0, +v || 0);
    if (x[1] >= N) { x[2] = 1; done.push(gtext(q)); }
  }
  if (!dg.a && dg.g.every((x) => x[2])) { dg.a = 1; s.dgS = s.dgL === dayBefore(dg.d) ? s.dgS + 1 : 1; s.dgL = dg.d; }
  return done;
}
function pay(v, e) {
  addMoney(v); if (hooks.setMoney) hooks.setMoney(); sfx.play('claim');
  const r = e.getBoundingClientRect(), o = ui.root.getBoundingClientRect(); ui.float('+¥' + v, r.left - o.left + r.width / 2, r.top - o.top);
}
function openGoals() {
  const body = el('div');
  const render = () => {
    const dg = daily(), n = streak(), bonus = 300 + 50 * Math.min(4, Math.max(0, n - 1));
    body.innerHTML = '';
    body.appendChild(el('div', 'ti-note', `まいにち かわる 3つの おだい。<b>${dg.d.slice(5).replace('-', '/')}</b> の ぶん${n > 1 ? `<br>ぜんぶ たっせい <b>${n}</b>にち れんぞく！` : ''}`));
    const row = (text, reward, prog, N, st, take) => {
      const e = el('div', 'ti-goal' + (st ? ' ok' : ''), `<div class="t">${esc(text)}<small>ごほうび ¥${reward}${st || N < 2 ? '' : `　${Math.min(prog, N)} / ${N}`}</small><div class="ti-bar"><i style="width:${st ? 100 : Math.min(100, (100 * prog) / N)}%"></i></div></div>`);
      if (st === 1) { const b = button('うけとる', 'small mint', () => { take(); pay(reward, b); render(); }, null); e.appendChild(b); } else if (st) e.appendChild(el('u', '', 'もらった'));
      body.appendChild(e);
    };
    for (const x of dg.g) { const q = GQ[x[0]]; row(gtext(q), q[3], x[1], q[2], x[2], () => { x[2] = 2; }); }
    const k = dg.g.filter((x) => x[2]).length;
    row('3つ ぜんぶ たっせい ボーナス', bonus, k, 3, dg.b ? 2 : dg.a ? 1 : 0, () => { dg.b = 1; });
    saveSoon(); refresh();
  };
  ui.modal('きょうの おだい', body, { color: '#ffb23f' }); sfx.play('open'); render();
}
// chip, title bar and the small tags follow the save
function refresh() {
  const s = S.save, d = s.day;
  ui.goalDots(daily().g.map((x) => x[2]));
  ui.setTag('day', `${s.dayN}にちめ ${d ? Math.min(DAY, d.c) : 0}/${DAY}`);
  ui.setTag('cb', s.cb >= 2 ? '★5 ×' + s.cb : '', 'cb');
}

// ---- customer book -------------------------------------------------------------------------------------------------
// per archetype { n: visits, s: best stars, r: [bits] reaction lines seen, u: usual order, q: 1 = u was rated ★4+, e: event bits }
const book = (id) => S.save.cu[id] || (S.save.cu[id] = { n: 0, s: 0, r: [0, 0, 0] });
const linesOf = (a) => [].concat(...RKIND.map((k) => a.lines[k] || [])); // reaction lines in the order they are numbered
const seenBit = (b, i) => (b.r[(i / 30) | 0] >> i % 30) & 1;
const LIST = CUSTOMERS.filter((a) => a.weight);
// what was served, as an order somebody could ask for again (a gold one cannot be ordered: it is luck)
function toOrder(res) {
  return {
    vessel: res.vessel, toppings: Object.keys(res.toppings).filter((k) => res.toppings[k] > 0).slice(0, 6),
    pieces: res.pieces.map((p) => {
      if (p.type !== 'scoop') return p.type === 'soft' ? (p.b ? { type: 'soft', a: p.a, b: p.b } : { type: 'soft', a: p.a }) : { type: 'poop' };
      const o = { type: 'scoop', a: p.a }; if (p.b) { o.b = p.b; o.ratio = p.ratio; o.mix = p.mix; } if (p.mixins && p.mixins.length) o.mixins = p.mixins.slice(); if (p.ribbon) o.ribbon = p.ribbon; return o;
    }),
  };
}
// can this order be made with what the player owns right now?
function canMake(o) {
  const plate = hasMachine('plate');
  return !!o && has('vessel', o.vessel) && o.pieces.length > 0 && o.pieces.length <= (hasMachine('triple') ? 3 : 2) && o.toppings.every((t) => has('topping', t)) && o.pieces.every((p) => p.type === 'poop' || (has('base', p.a) && (!p.b || has('base', p.b))
    && (p.type === 'soft' ? !p.b || hasMachine('twist') : (plate || !(p.b || p.mixins || p.ribbon)) && (p.mixins || []).every((m) => has('mixin', m)) && (!p.ribbon || has('ribbon', p.ribbon)))));
}
// portraits: the real 3D customer, photographed small (four at a time, one GPU read-back each) while the book is
// open, kept for the session only - nothing of it is saved
const PIC = {}, BOX = new THREE.Box3();
let picBusy = false;
function portraits(root) {
  if (picBusy || G.lost) return;
  const todo = LIST.filter((a) => !PIC[a.id]).slice(0, 4); if (!todo.length) return;
  picBusy = true;
  const cs = todo.map((a) => createCustomer(Object.assign({}, a.look), hashStr(a.id)));
  const shoot = () => {
    picBusy = false; let cv = null;
    try {
      const b = snapshotBatch(96);
      for (const c of cs) { const w = 0.4 * c.look.scale * Math.max(1, c.look.fat * 0.85), t = c.height + 0.03; BOX.min.set(-w, t - 2 * w, -w); BOX.max.set(w, t, w); b.add(c.group, { yaw: 0.3, pitch: 0.06, margin: 1, box: BOX }); }
      cv = b.end();
    } catch (e) { cv = null; }
    cs.forEach((c, i) => { if (cv) PIC[todo[i].id] = cv[i].toDataURL(); c.dispose(); });
    if (!cv || !root.isConnected) return;
    root.querySelectorAll('img[data-c]').forEach((im) => { const u = PIC[im.dataset.c]; if (u && !im.getAttribute('src')) im.src = u; });
    setTimeout(() => portraits(root), 50);
  };
  snapshotWarm(cs.map((c) => c.group), 96).then(shoot, shoot);
}
const face = (a) => `<img data-c="${a.id}"${PIC[a.id] ? ` src="${PIC[a.id]}"` : ''} alt="">`;
const stars = (n) => `<i>${'★'.repeat(n)}</i>`;
let sel = null, selBody = null;
function renderBook(body, rerender) {
  const s = S.save;
  if (body !== selBody) { selBody = body; sel = null; } // a newly opened panel starts on the overview
  if (sel) {
    const a = sel, b = s.cu[a.id];
    body.appendChild(button('もどる', 'small cream', () => { sel = null; rerender(); }, 'close'));
    body.appendChild(el('div', 'ti-note ti-cd', `${face(a)}<div><div class="ti-big">${esc(a.name)}</div>あった かいすう：${b.n}${b.n >= 3 ? ' <span class="ti-badge">じょうれん</span>' : ''}<br>さいこう：${b.s ? stars(b.s) : '—'}<br>すきな もの：${LIKE[a.order]}<br>チップ：${a.tip >= 1.4 ? 'きまえが いい' : a.tip < 1 ? 'しぶい' : 'ふつう'}</div>`));
    if (b.u) {
      const u = el('div', 'ti-note ti-cu-u'), cv = el('canvas'); cv.width = 112; cv.height = 140; drawOrder(cv, b.u);
      u.appendChild(cv); u.appendChild(el('div', '', `<b>${b.q ? 'いつもの' : 'まえの ちゅうもん'}</b>\n${esc(orderBody(b.u))}`)); body.appendChild(u);
    }
    let i = 0, n = 0, h = '';
    RKIND.forEach((k, ki) => { h += `<h5>${RNAME[ki]}</h5>`; for (const t of a.lines[k] || []) { const ok = seenBit(b, i++); n += ok; h += ok ? `<p>${esc(t)}</p>` : '<p class="q">？？？</p>'; } });
    const ev = EVK.filter((k, j) => (b.e >> j) & 1).map((k) => EV[k].n).join('・');
    body.appendChild(el('div', 'ti-note ti-rl', `みた はんのう <b>${n}</b> / ${i}${ev ? `<br>できごと：${ev}` : ''}<br>おくの アレを だすと：${b.p ? POOP_R[a.poop] : '？？？'}` + h));
    portraits(body); return;
  }
  let met = 0, seen = 0, all = 0;
  const grid = el('div', 'ti-grid');
  for (const a of LIST) {
    const b = s.cu[a.id], ok = b && b.n > 0, L = linesOf(a); all += L.length;
    if (ok) { met++; L.forEach((t, i) => { seen += seenBit(b, i); }); }
    const c = el(ok ? 'button' : 'div', 'ti-card ti-cu' + (ok ? '' : ' un'), `${face(a)}<span>${ok ? esc(a.name) : '？？？'}</span><small>${ok ? `${b.n}かい${b.s ? ' ' + stars(b.s) : ''}` : HINT[a.needs ? (a.needs.poop ? 3 : 2) : a.weight < 4 ? 1 : 0]}</small>`);
    if (ok) c.addEventListener('click', () => { sfx.play('tap'); sel = a; rerender(); });
    grid.appendChild(c);
  }
  const evs = EVK.map((k, j) => ((s.evS >> j) & 1 ? EV[k].n : '？？？'));
  body.appendChild(el('div', 'ti-note', `あった おきゃくさん <b>${met}</b> / ${LIST.length}　みた はんのう <b>${seen}</b> / ${all}<br><span style="font-size:11.5px;color:#96707c">できごと：${evs.join('・')}</span>`));
  body.appendChild(grid); portraits(body);
}
ext.zukanTabs.push({ id: 'cust', label: 'おきゃくさん', render: renderBook });

// ---- power cut: the lights go down for one customer (and ui.shade darkens the corners of the view) -----------------
// Each light is scaled from the value found when the event starts and put back to exactly that value afterwards. A light
// whose value was changed by somebody else in the meantime (shop decoration) is left alone from then on.
let dark = null, darkTw = null;
function lights(on, quick) {
  if (!!dark === !!on) return;
  if (darkTw) darkTw.cancel();
  ui.shade(on, quick);
  if (on) dark = [[G.hemi, 'intensity', 0.2], [G.sun, 'intensity', 0.05], [G.scene, 'environmentIntensity', 0.16]].map((l) => ({ o: l[0], k: l[1], v: l[0][l[1]], w: l[0][l[1]], f: l[2], c: 1 }));
  const L = dark; if (!on) dark = null;
  for (const x of L) x.c0 = x.c;
  const step = (e) => {
    for (const x of L) {
      if (x.o[x.k] !== x.w) continue; // not the value written here last: no longer ours
      x.c = on ? (e < 1 && Math.sin(e * e * 50) > 0.2 ? lerp(1, x.f, e * 0.5) : x.f) : lerp(x.c0, 1, e); // going down: a few flickers
      x.o[x.k] = x.w = e >= 1 && !on ? x.v : x.v * x.c;
    }
    G.invalidate();
  };
  if (quick) step(1); else darkTw = tween(on ? 0.9 : 0.6, step, { ease: (t) => t });
}

// ---- receipt ---------------------------------------------------------------------------------------------------------
function receipt(go) {
  const s = S.save, d = s.day, body = el('div', 'ti-rc'), k = daily().g.filter((x) => x[2]).length;
  const row = (a, b) => `<div class="r"><span>${a}</span><span>${b}</span></div>`;
  const work = (label, e) => { const z = s.zukan[e[0]]; return `<div class="w">${z && z.img ? `<img src="${z.img}" alt="">` : ''}<div><b>${label}</b> ${stars(e[1])}<br>${keep(e[3], 12)}</div></div>`; };
  body.innerHTML = `<h4>たのしい アイス屋さん</h4><p>へいてん レシート　${s.dayN}にちめ</p><hr>` + row('おきゃくさん', d.c + 'にん') + row('うりあげ', '¥' + d.s) + row('（うち チップ）', '¥' + d.t) + row('さいこう れんぞく★5', '×' + d.cb) + '<hr>'
    + (d.b ? work('きょうの いちばん', d.b) : '') + (d.w && d.b && d.w[0] !== d.b[0] ? work('きょうの ざんねん', d.w) : '') + (d.q ? `<hr><p>${keep('「' + d.q[1].replace(/\n/g, ' ') + '」')}<br>— ${esc(d.q[0])}</p>` : '') + '<hr>'
    + (d.ev.length ? `<p>できごと：${EVK.filter((e) => d.ev.includes(e)).map((e) => EV[e].n).join('・')}</p>` : '') + row('きょうの おだい', k + ' / 3') + `<hr><p>${pick(RC_FOOT)}</p>`;
  s.dayN++; s.day = null; saveSoon(); refresh();
  ui.modal('へいてんの まとめ', body, { foot: [button('つぎの ひを ひらく', 'mint main', () => ui.closeModal(), 'start')], onClose: go, color: '#b9a4e6' });
  sfx.play('printer');
}
const dayOf = () => S.save.day || (S.save.day = { c: 0, s: 0, t: 0, cb: 0, ev: [] });

// ---- flow ---------------------------------------------------------------------------------------------------------
export const meta = {
  // order mode starts: the side column appears;  title: the goal bar
  start() { ui.goalCb = openGoals; ui.showSide(true); refresh(); },
  titleBar() { const b = ui.goalBar(openGoals); refresh(); return b; },
  // the flow restarts (title, new run): nothing of the last customer may linger
  reset() { cur = null; lights(false, true); ui.setTag('ev'); ui.banner(); },
  // A customer comes in. Counts the visit and decides whether something unusual happens: about 1 in 6, never among
  // the first three customers of a save, never twice in a row (the very first event of a save does not keep the
  // player waiting: 1 in 2 from the 6th customer on). Returns the event id or ''.
  arrive(arch) {
    const s = S.save, b = book(arch.id); let ev = '';
    lights(false, true);
    if (__ICE_DEBUG__ && metaDbg.force) ev = EV[metaDbg.force] ? metaDbg.force : '';
    else if (s.served >= 3 && s.tut && !s.evL && Math.random() < (s.evS & 31 || s.served < 5 ? 1 / 6 : 0.5)) ev = pick(EVK.filter((k) => k !== 'rich' || netaOwned() > 0));
    cur = { arch, n: b.n, ev }; b.n++; s.evL = ev ? 1 : 0;
    if (ev) { const bit = 1 << EVK.indexOf(ev); s.evS |= bit; b.e |= bit; }
    ui.setTag('ev'); saveSoon(); return ev;
  },
  evName: (ev) => (ev && ev !== 'dark' ? EV[ev].n + 'の ' : ''),
  // they reached the counter: the event announces itself
  enter() {
    const c = cur; if (!c || !c.ev) return null;
    const e = EV[c.ev]; ui.banner(e.n, e.r); ui.setTag('ev', e.n, 'ev'); sfx.play('ev_' + c.ev);
    if (c.ev === 'dark') lights(true);
    return pick(e.l); // what they say instead of their usual greeting
  },
  // passer-by: orders nothing, leaves a coin. Returns its value.
  passBy() { const v = pick([10, 50, 50, 100, 100, 100, 500]); dayOf().ev.push('pass'); addMoney(v); return v; },
  // The order the customer came up with -> what they actually ask for. A regular (3rd visit on) may just say 「いつもの」
  // (1 in 3, more often while it is a goal of the day; いつもの人 nearly always does). The very first time in a save
  // does not wait for luck: the first customer who comes back a 2nd time says it. The real order then stays here and
  // the game sees an "anything" order until the player asks to be reminded.
  order(o) {
    const c = cur, s = S.save; if (!c) return o;
    const b = s.cu[c.arch.id], u = b.u, it = c.arch.id === 'itsumono', first = !(s.evS & 32);
    if (!c.ev && s.served >= 5 && canMake(u) && (__ICE_DEBUG__ && metaDbg.usual ? metaDbg.usual > 0 : c.n >= (it || first ? 1 : 2) && Math.random() < (first ? 1 : it ? 0.8 : goalOpen('usual') ? 0.6 : 1 / 3))) { c.usual = u; s.evS |= 32; return { vessel: null, pieces: [], toppings: [], any: true, usual: 1 }; }
    // rush: seconds allowed = 25 + 15 per scoop (30 when it has to be mixed on the plate, 20 for a swirl) + 8 per topping
    if (c.ev === 'rush') c.t = c.t0 = o.any ? 45 : 25 + o.toppings.length * 8 + o.pieces.reduce((n, p) => n + (p.b || p.mixins || p.ribbon ? 30 : p.type === 'soft' ? 20 : 15), 0);
    return o;
  },
  usualLine: () => pick(USUAL),
  note: () => (cur && cur.ev ? EV[cur.ev].n + '：' + EV[cur.ev].r : ''),
  real: (o) => (o && o.usual && cur && cur.usual ? cur.usual : o),
  peek() { cur.peek = 1; return cur.usual; },
  // making starts: a rush order starts counting
  begin() { const c = cur; if (c && c.ev === 'rush') { c.run = 1; c.t = c.t0; } },
  update(dt) {
    const c = cur; if (!c || !c.run || S.phase !== 'make' || ui.modalOpen) return;
    const a = Math.ceil(c.t); c.t = Math.max(0, c.t - dt); const b = Math.ceil(c.t);
    if (a !== b || c.run === 1) { c.run = 2; ui.setTag('ev', b ? 'いそぎ ' + ((b / 60) | 0) + ':' + pad(b % 60) : 'じかんぎれ…', b > 10 ? 'ev' : 'ev hot'); if (b <= 5) sfx.play('tick', { last: !b }); }
  },
  // The ice cream was handed over and judged. f: { j, result, stats, pay, tip, bonus, key, isNew, sp, name, reaction, who }
  // Works out combo / memory / event money, writes the customer book, the day's tally and the goals.
  // -> { lines: [[label, yen]], sum, badges: [html], combo, broke, pitch, mem, done: [goal texts] }
  settle(f) {
    const s = S.save, c = cur || { arch: {} }, st = f.j.stars, x = f.j.ctx, res = f.result, L = [], B = [], out = { lines: L, badges: B, sum: 0, done: [] };
    let tips = f.tip;
    const add = (label, v, tip) => { if (v) { L.push([label, v]); out.sum += v; if (tip) tips += v; } };
    c.run = 0;
    // ★5 combo: +10 % of the price per step after the first, at most +50 %
    if (st === 5) s.cb++; else { if (s.cb >= 2) out.broke = s.cb; s.cb = 0; }
    s.cbB = Math.max(s.cbB, s.cb); out.combo = s.cb; out.pitch = Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, Math.max(0, s.cb - 1))] / 12);
    if (s.cb >= 2) { add('コンボチップ ×' + s.cb, r10(f.pay * Math.min(0.5, 0.1 * (s.cb - 1))), 1); B.push(`<span class="ti-badge cb">れんぞく ★5 ×${s.cb}！</span>`); }
    // the regular's usual
    const usual = !!c.usual;
    if (usual) {
      if (st >= 4 && !c.peek) { add('きおくボーナス', Math.max(100, r10(f.pay * 0.5)), 1); B.push('<span class="ti-badge mem">きおくボーナス！</span>'); out.mem = 1; }
      if (!x.hasPoop || x.poopOrdered) { if (st >= 4 && !c.peek) f.reaction.text = pick(USUAL_OK); else if (st <= 2) f.reaction.text = pick(USUAL_NG); }
    }
    // events
    if (c.ev === 'critic') { if (st >= 4) add('ひょうろんか ×2', f.pay); else if (st <= 2) add('ばっきん', -Math.min(100, s.money + f.pay + f.tip + f.bonus + out.sum)); }
    if (c.ev === 'rush' && c.t > 0 && st >= 3) add('スピードチップ', Math.max(10, r10((150 * c.t) / c.t0)), 1);
    if (c.ev === 'dark' && st >= 3) add('ていでん てあて', 100);
    if (c.ev === 'rich' && (x.netaCount > 0 || x.hasPoop)) add('おかねもち ×3', Math.min(1500, f.pay * 2));
    if (c.ev) B.push(`<span class="ti-badge sp">${EV[c.ev].n}</span>`);
    const total = f.pay + f.tip + f.bonus + out.sum;
    // customer book
    if (c.n === 0) B.push('<span class="ti-badge">おきゃくさんずかんに とうろく</span>');
    if (c.arch.id) {
      const b = book(c.arch.id), i = linesOf(c.arch).indexOf(f.reaction.text);
      b.s = Math.max(b.s, st); if (i >= 0 && i < 90) b.r[(i / 30) | 0] |= 1 << i % 30;
      if (x.hasPoop && !x.poopOrdered) b.p = 1;
      if (st >= 4 && res.pieces.length) { b.u = toOrder(res); b.q = 1; } else if (!b.q && !usual && f.order && !f.order.any && f.order.pieces.length) b.u = f.order;
    }
    // the day
    const d = dayOf(), e = [f.key, st, Math.round(f.j.score), f.name], far = Math.abs(st - 3);
    d.c++; d.s += total; d.t += tips; d.cb = Math.max(d.cb, s.cb);
    if (!d.b || st > d.b[1] || (st === d.b[1] && e[2] >= d.b[2])) d.b = e;
    if (!d.w || st < d.w[1] || (st === d.w[1] && e[2] < d.w[2])) d.w = e;
    if (!d.q || far >= d.q[2]) d.q = [f.who, f.reaction.text, far];
    if (c.ev) d.ev.push(c.ev);
    // goals
    const bases = []; let soft = 0, mixed = 0;
    for (const p of res.pieces) { if (p.type === 'soft') soft = 1; if (p.type !== 'poop') { bases.push(p.a); if (p.b) bases.push(p.b); } if (p.type === 'scoop' && (p.b || (p.mixins || []).length || p.ribbon)) mixed = 1; }
    out.done = goalFacts({ stars: st, total: Math.max(0, total), tips, isNew: f.isNew, n: res.pieces.length, tops: Object.keys(res.toppings).length, swirl: soft ? Math.max(0, ...f.stats.swirlQ) : 0, soft, mixed, neta: x.netaCount > 0, poop: x.hasPoop, usual: usual && st >= 4, sp: !!f.sp, bases });
    for (const t of out.done) B.push(`<span class="ti-badge gl">おだい たっせい：${esc(t)}</span>`);
    saveSoon(); refresh();
    return out;
  },
  // the customer leaves: the lights come back
  leave() { if (dark) { lights(false); sfx.play('ev_dark', { up: 1 }); } ui.setTag('ev'); },
  // go() = on to the next customer - after the receipt when the day is over (also when a finished day was left open)
  next(go) { const d = S.save.day; if (d && d.c >= DAY) receipt(go); else go(); },
};
