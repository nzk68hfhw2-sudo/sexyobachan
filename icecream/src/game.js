// Game flow: title, customers, orders, judging, money, picture book, shop, settings
import * as THREE from 'three';
import { G, rig, toScreen, snapshot, panOfWorld, applyQuality, holdQualityMonitor, input } from './core.js';
import { shop, layoutTubs, CT } from './shop.js';
import { S, hooks, saveSoon, saveNow, has, hasMachine, owned, buy, unlockAll, resetSave, netaOwned, addMoney, ALL } from './state.js';
import { ui, el, esc, button, iconHtml, SVG } from './ui.js';
import { sfx } from './audio.js';
import { ST, goStation, leaveStations, stackHome, clearPlate, autoBuild, refreshSoftLabels } from './stations.js';
import { BASES, TOPPINGS, MIXINS, RIBBONS, VESSELS, MACHINES, byId, mixinById, canonRecipe, resultKey, countCombos, jpBig, commaBig } from './data.js';
import { CUSTOMERS, orderText, orderBody, flavorName, pieceName, resultName, formName, resultComment, SPECIALS, findSpecial, pickReaction, randomCustomerName, TUTORIAL, TIPS, ZUKAN_RANKS, STAR_WORDS } from './texts.js';
import { createCustomer } from './customer.js';
import { getIcon, colorOf, drawOrder, queueIcons } from './pics.js';
import { labelTex } from './tex.js';
import { tween, after, ease, pick, rand, randInt, chance, shuffle, clamp, lerp } from './util.js';
import { sparkle, clearDebris } from './fx.js';

const COMBO = countCombos();
let cust = null; // { arch, c3d, name }
const CSCALE = 1.12; // customers are chibi: scaled up so the face clears the counter
let tipTimer = 0, lastArch = '', flowTok = 0; // flowTok: bumped whenever the flow restarts, so stale timers do nothing
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();

// ---------------------------------------------------------------------------
export function initGame() {
  hooks.onChange = refreshBell;
  hooks.onStation = () => refreshBell();
  hooks.guide = guide; hooks.nudge = nudgeTab;
  hooks.pickSoftFlavor = pickSoftFlavor;
  ui.hudCb = (k) => { if (k === 'shop') openShop(); else if (k === 'zukan') openZukan(); else if (k === 'settings') openSettings(); else if (k === 'home') ui.confirm('タイトルに もどる？\n（つくりかけは きえます）', 'もどる', toTitle); };
  layoutTubs(owned('base').map((b) => b.id));
  refreshSoftLabels();
  sfx.setVolume(S.save.vol); sfx.setMute(!!S.save.mute);
  if (S.save.quality >= 0) { G.quality = S.save.quality; G.lockQuality = true; applyQuality(); }
  const warm = []; for (const t of owned('topping')) warm.push(['topping', t.id]); for (const v of owned('vessel')) warm.push(['vessel', v.id]); for (const b of owned('base')) warm.push(['base', b.id]);
  queueIcons(warm);
  toTitle(true);
}
function tabs() {
  const t = [{ id: 'vessel', label: 'うつわ', icon: 'vessel' }, { id: 'scoop', label: 'すくう', icon: 'scoop' }];
  if (hasMachine('plate')) t.push({ id: 'mix', label: 'まぜる', icon: 'mix' });
  t.push({ id: 'soft', label: 'ソフト', icon: 'soft' }, { id: 'butt', label: 'おく', icon: 'odd', odd: true }, { id: 'top', label: 'トッピング', icon: 'top' });
  ui.setTabs(t, S.station, (id) => { if (S.busy) return; if (ST.carry && id !== 'work') { /* drop what you carry */ } goStation(id); }, { label: S.mode === 'free' ? 'できた！' : 'わたす', fn: serve });
  refreshBell();
}
function refreshBell() {
  const st = ST.stack, ok = st && st.hasContent && !S.busy;
  const enough = ok && S.order && S.order.pieces.length > 0 && st.pieces.length >= S.order.pieces.length; // the order's scoops are all there: nudge toward the bell
  ui.setBell(ok, ok && (S.station === 'top' || !st.canAdd() || enough));
}
// What does the ice cream on the stand still need?  -> { to, auto, hint }
//   to: the tab to point at ('bell' = the serve button, null = nothing in particular); auto: it is really missing from
//   the order, so the game may walk there by itself; hint: one line for the player; flavor: the base to scoop next.
// ctx: 'plate' when a ball was just put on the cold plate.
function guide(ctx) {
  const st = ST.stack, o = S.order, P = ST.plate, n = st.pieces.length, done = S.mode === 'free' ? 'できた！' : 'わたす';
  if (!st.vessel) return { to: 'vessel', auto: false, hint: 'たなの うつわを タップ！' };
  const plate = hasMachine('plate'), onPlate = plate && P && P.n > 0;
  if (S.mode !== 'order' || !o || o.any) { // free play / "おまかせ": nothing is missing — stay and let the player choose
    if (ctx === 'plate') return { to: 'mix', auto: false, hint: P.n >= 2 ? '「まぜる」で まぜよう！' : 'もう ひとつ のせる？ 「まぜる」で まぜても いいよ' };
    if (!n) return { to: null, auto: false, hint: 'すきな アイスを のせよう' };
    return { to: st.canAdd() ? null : 'bell', auto: false, hint: st.canAdd() ? `いいね！ もっと のせる？ よければ「${done}」` : `トッピングは どう？ よければ「${done}」` };
  }
  if (n < o.pieces.length && st.canAdd()) {
    const p = o.pieces[n];
    if (p.type === 'soft') return { to: 'soft', auto: true, hint: 'つぎは ソフトを まこう' };
    if (p.type === 'poop') return { to: 'butt', auto: true, hint: 'つぎは 「おく」の きかいで…' };
    if (plate && (p.b || (p.mixins && p.mixins.length) || p.ribbon)) { // a hand-mixed scoop: tub -> plate -> mix -> stand
      const c = canonRecipe(p), need = { [c.a]: c.b && p.ratio != null && c.ratio === 0 ? 2 : 1 }, cnt = {}; // "more of one" = two balls of it
      if (c.b) need[c.b] = p.ratio != null && c.ratio === 2 ? 2 : 1;
      for (const id of P.bases) cnt[id] = (cnt[id] || 0) + 1;
      const lack = Object.keys(need).find((id) => (cnt[id] || 0) < need[id]);
      if (lack && !P.locked) return { to: 'scoop', auto: true, flavor: lack, plate: true, hint: `${byId[lack].name}を ${cnt[lack] ? 'もう ひとつ' : 'すくって'} プレートに のせよう` };
      return { to: 'mix', auto: true, hint: P.locked ? 'プレートの アイスを すくって のせよう' : '「まぜる」で しあげて すくおう' };
    }
    if (onPlate && ctx === 'plate') return { to: 'mix', auto: true, hint: 'プレートの アイスを すくって のせよう' };
    return { to: 'scoop', auto: true, flavor: p.a, hint: `つぎは ${byId[p.a].name}を すくおう` };
  }
  const have = st.toppings(), lackT = o.toppings.filter((id) => !have[id]);
  if (lackT.length) return { to: 'top', auto: true, hint: `あとは トッピング！ ${byId[lackT[0]].name}を のせよう` };
  return { to: 'bell', auto: false, hint: 'ちゅうもん どおり！ 「わたす」で わたそう' };
}
// make one tab wiggle with a pink frame ("this way next"); null clears it. 'bell' is handled by refreshBell.
function nudgeTab(id) {
  for (const k in ui.tabEls || {}) { const e = ui.tabEls[k], on = k === id; e.style.animation = on ? 'ti-ring 1s ease-in-out infinite' : ''; if (on) e.style.setProperty('border-color', '#ff8fb3', 'important'); else e.style.removeProperty('border-color'); }
  if (id === 'bell') { const st = ST.stack; ui.setBell(st.hasContent && !S.busy, true); }
}
function setMoney() { ui.setMoney(S.save.money); const t = shop.regDisplay; if (t) { const ctx = t.image.getContext('2d'), w = t.image.width, h = t.image.height; ctx.fillStyle = '#2d3b36'; ctx.fillRect(6, 6, w - 12, h - 12); ctx.fillStyle = '#9dffb8'; ctx.font = '800 46px monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText('¥' + S.save.money, w - 18, h / 2 + 2); t.needsUpdate = true; } }

// ---------------------------------------------------------------------------
// title
// ---------------------------------------------------------------------------
function toTitle(first) {
  flowTok++; S.mode = 'title'; S.phase = 'title'; S.busy = false; S.order = null;
  ui.closeModal(); ui.hideBubble(); ui.showHud(false); leaveStations(); removeCustomer();
  ST.stack.clear(); clearPlate(); stackHome(); clearDebris(); ST.stack.root.visible = true; ST.stack.root.scale.setScalar(1); S.held = false;
  rig.orbit = 0.32; rig.go('title', first ? 0 : 1.2);
  ui.showTitle({
    comboShort: jpBig(COMBO.text, 3), comboFull: commaBig(COMBO.text), tip: pick(TIPS),
    onStart: () => startMode('order'), onFree: () => startMode('free'), onZukan: openZukan, onSettings: openSettings,
  });
  tipTimer = 5;
}
function startMode(mode) {
  sfx.unlock();
  S.mode = mode; ui.hideTitle(); rig.orbit = 0; ui.showHud(true); setMoney(); holdQualityMonitor(2);
  const go = () => { if (mode === 'order') nextCustomer(); else startFree(); };
  if (!S.save.tut) openTutorial(() => { S.save.tut = 1; saveSoon(); go(); }); else go();
}
function startFree() {
  flowTok++; S.phase = 'make'; S.busy = false; S.order = null; removeCustomer();
  ST.stack.clear(); clearPlate(); stackHome(); ST.stack.root.visible = true; ST.stack.root.scale.setScalar(1); S.held = false; ui.showBottom(true); tabs();
  ui.setTicket('すきな アイスを\nすきなだけ どうぞ', null, 'じゆうに つくる');
  goStation('vessel');
}

// ---------------------------------------------------------------------------
// customers & orders
// ---------------------------------------------------------------------------
function removeCustomer() { if (cust) { cust.c3d.dispose(); cust = null; } if (stool) stool.visible = false; }
// short customers hop onto a step stool so their face clears the counter
let stool = null;
function showStool(h) {
  if (!stool) {
    stool = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1, 0.5), new THREE.MeshStandardMaterial({ color: 0xbfeadb, roughness: 0.6 })); body.position.y = 0.5; body.castShadow = body.receiveShadow = true; stool.add(body);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.03, 0.56), new THREE.MeshStandardMaterial({ color: 0xfffaf3, roughness: 0.5 })); top.position.y = 1; top.userData.keep = 1; top.receiveShadow = true; stool.add(top);
    G.scene.add(stool);
  }
  stool.visible = h > 0; if (!h) return;
  stool.position.set(shop.CUSTOMER.x, 0, shop.CUSTOMER.z); stool.children[0].scale.y = h; stool.children[0].position.y = h / 2; stool.children[1].position.y = h - 0.01;
}
function chooseArch() {
  const n = S.save.served, neta = netaOwned();
  let pool = CUSTOMERS.filter((c) => c.id !== lastArch && (!c.needs || ((c.needs.neta || 0) <= neta && (!c.needs.poop || n >= 3))));
  if (n < 2) pool = pool.filter((c) => !c.regular && (c.order === 'simple' || c.order === 'normal'));
  else if (n < 5) pool = pool.filter((c) => c.order !== 'mucha');
  if (!pool.length) pool = CUSTOMERS.slice(0, 4);
  let tot = 0; for (const c of pool) tot += c.weight || 1; let r = Math.random() * tot;
  for (const c of pool) { r -= c.weight || 1; if (r <= 0) return c; }
  return pool[0];
}
function makeOrder(arch) {
  const n = S.save.served, plate = hasMachine('plate'), maxP = hasMachine('triple') ? 3 : 2, twist = hasMachine('twist');
  const B = owned('base'), Bn = B.filter((b) => !b.neta), Bx = B.filter((b) => b.neta);
  const V = owned('vessel'), Vn = V.filter((v) => !v.neta), Vx = V.filter((v) => v.neta);
  const Tp = owned('topping'), Tn = Tp.filter((t) => !t.neta), Tx = Tp.filter((t) => t.neta);
  const M = owned('mixin'), R = owned('ribbon');
  let style = arch.order;
  if (n < 2 && style !== 'simple') style = 'simple';
  if (style === 'mu' && !has('base', 'mu')) style = 'simple';
  if (style === 'allneta' && !Bx.length) style = 'neta';
  if (style === 'neta' && !Bx.length && !Tx.length && !Vx.length) style = 'normal';
  if (style === 'omakase') return { vessel: null, pieces: [], toppings: [], any: true };
  const scoop = (pool, fancy) => {
    const p = { type: 'scoop', a: pick(pool).id };
    if (fancy && plate) {
      if (pool.length > 1 && chance(0.7)) { let b; do { b = pick(pool).id; } while (b === p.a); p.b = b; p.ratio = pick([0, 1, 1, 2]); p.mix = chance(0.5) ? 1 : 0; }
      if (M.length && chance(0.55)) p.mixins = [pick(M.filter((m) => !m.neta || style === 'neta' || style === 'allneta').concat(M.slice(0, 1))).id];
      if (R.length && chance(0.4)) p.ribbon = pick(R.filter((r) => !r.neta || style === 'allneta').concat(R.slice(0, 1))).id;
    }
    return p;
  };
  const soft = (pool) => { const a = pick(pool).id; if (twist && pool.length > 1 && chance(0.45)) { let b; do { b = pick(pool).id; } while (b === a); return { type: 'soft', a, b }; } return { type: 'soft', a }; };
  const tops = (pool, k) => shuffle(pool).slice(0, Math.min(k, pool.length)).map((t) => t.id);
  const o = { vessel: pick(Vn.length ? Vn : V).id, pieces: [], toppings: [] };
  switch (style) {
    case 'simple': o.pieces.push(n >= 2 && chance(0.25) ? soft(Bn) : scoop(Bn)); o.toppings = tops(Tn, n < 1 ? 0 : randInt(0, 1)); break;
    case 'normal': { const k = randInt(1, Math.min(2, maxP)); for (let i = 0; i < k; i++) o.pieces.push(i === k - 1 && chance(0.25) ? soft(Bn) : scoop(Bn, chance(0.3))); o.toppings = tops(Tn, randInt(1, 2)); break; }
    case 'fancy': { const k = randInt(2, maxP); for (let i = 0; i < k; i++) o.pieces.push(i === k - 1 && chance(0.3) ? soft(Bn) : scoop(Bn, true)); o.toppings = tops(Tn, randInt(2, 3)); break; }
    case 'neta': {
      const k = randInt(1, Math.min(2, maxP)); for (let i = 0; i < k; i++) o.pieces.push(scoop(Bx.length && (i === 0 || chance(0.4)) ? Bx : Bn, chance(0.3)));
      o.toppings = tops(Tx.length ? Tx : Tn, 1).concat(tops(Tn, randInt(0, 1))); if (Vx.length && chance(0.4)) o.vessel = pick(Vx).id; break;
    }
    case 'allneta': { const k = randInt(1, maxP); for (let i = 0; i < k; i++) o.pieces.push(scoop(Bx, true)); o.toppings = tops(Tx.length ? Tx : Tn, randInt(1, 3)); if (Vx.length) o.vessel = pick(Vx).id; break; }
    case 'mucha': { for (let i = 0; i < maxP; i++) o.pieces.push(i === maxP - 1 && chance(0.4) ? soft(B) : scoop(B, true)); o.toppings = tops(Tp, Math.min(Tp.length, randInt(4, 6))); break; }
    case 'poop': { const k = randInt(1, Math.min(2, maxP)); for (let i = 0; i < k; i++) o.pieces.push({ type: 'poop' }); if (chance(0.4) && maxP > k) o.pieces.unshift(scoop(Bn)); o.toppings = tops(Tp, randInt(0, 2)); break; }
    case 'mu': { const k = randInt(1, maxP); for (let i = 0; i < k; i++) o.pieces.push({ type: 'scoop', a: 'mu' }); o.toppings = chance(0.5) ? tops(Tp, 1) : []; break; }
    default: o.pieces.push(scoop(Bn));
  }
  o.toppings = Array.from(new Set(o.toppings));
  return o;
}
function nextCustomer() {
  const tok = ++flowTok;
  ui.closeModal(); ui.hideBubble(); leaveStations(); removeCustomer(); clearDebris();
  ST.stack.clear(); clearPlate(); stackHome(); ST.stack.root.scale.setScalar(1); ST.stack.root.visible = true; S.held = false;
  S.phase = 'enter'; S.busy = true; ui.showBottom(false); ui.setTicket(null);
  const arch = chooseArch(); lastArch = arch.id;
  const c3d = createCustomer(Object.assign({}, arch.look), (Math.random() * 1e9) | 0);
  cust = { arch, c3d, name: arch.regular ? arch.name : arch.name + 'の ' + randomCustomerName(Math.random) };
  c3d.group.scale.setScalar(CSCALE); G.scene.add(c3d.group);
  const from = shop.DOOR, to = shop.CUSTOMER;
  c3d.group.position.copy(from); c3d.group.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
  rig.go('counter', 1.0);
  sfx.play('doorbell', { pan: 0.5 }); shop.doorBellT = 1.4;
  tween(0.5, (e) => { shop.doorLeaf.rotation.y = -e * 1.2; }, { done: () => after(0.9, () => tween(0.6, (e) => { shop.doorLeaf.rotation.y = -1.2 * (1 - e); })) });
  c3d.setWalking(true);
  let lift = clamp(1.48 - c3d.height * CSCALE, 0, 0.62); if (lift < 0.1) lift = 0; cust.lift = lift; showStool(lift);
  let stepN = 0, hopped = false;
  tween(2.3, (e) => { if (tok !== flowTok) return; c3d.group.position.lerpVectors(from, to, e); const k = clamp((e - 0.86) / 0.14, 0, 1);
    if (e * 9 > stepN && e < 0.86) { stepN++; sfx.play('step', { pan: panOfWorld(c3d.group.position), vol: 0.35 + 0.5 * e, pitch: arch.look && arch.look.scale < 0.9 ? 1.3 : 1 }); }
    if (k > 0 && lift && !hopped) { hopped = true; sfx.play('hop', { pan: panOfWorld(c3d.group.position) }); } c3d.group.position.y = lift * k + Math.sin(k * Math.PI) * 0.12 * (lift ? 1 : 0); }, { ease: ease.inOut, delay: 0.35, done: () => {
    if (tok !== flowTok) return;
    c3d.setWalking(false);
    tween(0.3, (e) => { c3d.group.rotation.y = lerp(c3d.group.rotation.y, Math.PI, e); });
    c3d.play('hello'); say('hello', pick(arch.lines.greet));
    S.order = makeOrder(arch);
    after(1.7, () => {
      if (tok !== flowTok || !cust || cust.arch !== arch) return;
      c3d.play('think'); const text = orderText(S.order, arch);
      say('talk', text, { n: clamp(Math.round(text.length / 4), 5, 14), draw: (cv) => drawOrder(cv, S.order), button: 'つくる！', onButton: beginMake });
    });
  } });
}
function say(kind, text, o = {}) {
  if (!cust) return; const c3d = cust.c3d;
  c3d.headAnchor.getWorldPosition(v1); const sc = toScreen(v1);
  const r = sfx.voice(cust.arch.voice, kind, { n: o.n, pan: panOfWorld(v1) }) || {};
  c3d.setTalking(true); after(Math.max(0.4, r.duration || 0.8), () => { if (cust && cust.c3d === c3d) c3d.setTalking(false); });
  ui.showBubble({ name: cust.name, text, draw: o.draw, button: o.button, onButton: o.onButton, tail: sc.x / G.w });
}
function beginMake() {
  S.phase = 'make'; S.busy = false; ui.hideBubble(); ui.showBottom(true); tabs();
  ui.setTicket(orderBody(S.order), (cv) => drawOrder(cv, S.order));
  if (cust) cust.c3d.play('idle');
  goStation('vessel');
}

// ---------------------------------------------------------------------------
// judging
// ---------------------------------------------------------------------------
function pieceScore(o, r) {
  if (!r) return 0;
  if (o.type !== r.type) return o.type === 'poop' || r.type === 'poop' ? 0 : 0.2;
  if (o.type === 'poop') return 1;
  if (o.type === 'soft') {
    if (!o.a) return 1; const os = [o.a, o.b].filter(Boolean), rs = [r.a, r.b].filter(Boolean), inter = os.filter((x) => rs.includes(x)).length;
    return inter === os.length && os.length === rs.length ? 1 : inter ? 0.55 : 0.25;
  }
  if (!o.a) return 1;
  const oc = canonRecipe(o), rc = canonRecipe(r), ob = [oc.a, oc.b].filter(Boolean), rb = [rc.a, rc.b].filter(Boolean), inter = ob.filter((x) => rb.includes(x)).length;
  let s = 0.6 * (inter / Math.max(ob.length, rb.length));
  if (ob.length === 2 && rb.length === 2 && inter === 2) s += (o.ratio == null || oc.ratio === rc.ratio ? 0.08 : 0.02) + (o.mix == null || oc.mix === rc.mix ? 0.07 : 0.03);
  else if (ob.length === 1 && rb.length === 1 && inter === 1) s += 0.15;
  const needM = oc.mixins; s += needM.length ? 0.15 * (needM.filter((x) => rc.mixins.includes(x)).length / needM.length) : rc.mixins.length ? 0.08 : 0.15;
  s += oc.ribbon ? (rc.ribbon === oc.ribbon ? 0.1 : 0) : rc.ribbon ? 0.05 : 0.1;
  return s;
}
function priceOf(result) {
  let p = byId[result.vessel] ? byId[result.vessel].price : 0;
  for (const pc of result.pieces) {
    if (pc.type === 'scoop') { const a = byId[pc.a].price, b = pc.b ? byId[pc.b].price : a; p += Math.round((a + b) / 2) + (pc.mixins || []).length * 20 + (pc.ribbon ? 20 : 0); }
    else if (pc.type === 'soft') p += 150 + (pc.b ? 30 : 0);
    else p += pc.gold ? 500 : 10;
  }
  for (const id in result.toppings) p += byId[id].price * Math.min(3, result.toppings[id]);
  return p;
}
function judge(order, result, stats, arch) {
  const st = ST.stack, hasPoop = result.pieces.some((p) => p.type === 'poop'), gold = result.pieces.some((p) => p.gold);
  const poopOrdered = !!order && order.pieces.some((p) => p.type === 'poop');
  let netaCount = 0;
  for (const p of result.pieces) { if (p.type !== 'poop') { if (p.a && byId[p.a].neta) netaCount++; if (p.b && byId[p.b].neta) netaCount++; } for (const m of p.mixins || []) if (mixinById[m].neta) netaCount++; if (p.ribbon && byId[p.ribbon].neta) netaCount++; }
  for (const id in result.toppings) if (byId[id].neta) netaCount++;
  if (byId[result.vessel] && byId[result.vessel].neta) netaCount++;
  const cen = stats.offsets.length ? 1 - clamp(stats.offsets.reduce((a, b) => a + b, 0) / stats.offsets.length, 0, 1) : 1;
  const swq = stats.swirlQ.length ? stats.swirlQ.reduce((a, b) => a + b, 0) / stats.swirlQ.length : 1;
  const melted = st.maxMelt();
  let quality = clamp(0.45 * cen + 0.3 * swq + 0.25 * (1 - melted) - 0.25 * Math.min(2, stats.toppled) - 0.08 * Math.min(3, stats.dropped), 0, 1);
  let score, missing = 0, wrongVessel = false, netaOrdered = false;
  if (!order || order.any) {
    const rich = clamp(0.35 + result.pieces.length * 0.17 + Object.keys(result.toppings).length * 0.07, 0, 1);
    score = 100 * (0.5 * quality + 0.5 * rich) - (netaCount > 0 && order ? netaCount * 6 : 0);
  } else {
    const n = Math.max(order.pieces.length, result.pieces.length); let ps = 0;
    for (let i = 0; i < order.pieces.length; i++) ps += pieceScore(order.pieces[i], result.pieces[i]);
    ps = n ? ps / n : 0; missing += Math.max(0, order.pieces.length - result.pieces.length);
    wrongVessel = !!order.vessel && order.vessel !== result.vessel;
    const need = order.toppings, got = need.filter((id) => result.toppings[id]).length; missing += need.length - got;
    let ts = need.length ? got / need.length : 1;
    for (const id in result.toppings) if (!need.includes(id) && byId[id].neta) ts -= 0.2;
    netaOrdered = order.pieces.some((p) => (p.a && byId[p.a].neta) || (p.b && byId[p.b].neta)) || need.some((id) => byId[id].neta) || (order.vessel && byId[order.vessel].neta);
    score = 46 * ps + 12 * (wrongVessel ? 0 : 1) + 17 * clamp(ts, 0, 1) + 25 * quality;
  }
  let stars = score >= 86 ? 5 : score >= 70 ? 4 : score >= 50 ? 3 : score >= 30 ? 2 : 1;
  if (order && hasPoop && !poopOrdered) stars = arch && arch.poop === 'rave' ? 5 : arch && (arch.poop === 'calm' || arch.poop === 'philosophy') ? 2 : 1;
  if (!result.pieces.length) stars = 1;
  const special = findSpecial(result);
  return { stars, score, ctx: { stars, hasPoop, poopOrdered, gold, netaCount, netaOrdered, melted, wrongVessel, missing, toppled: stats.toppled > 0, special, free: !order && S.mode === 'free' } };
}

// ---------------------------------------------------------------------------
// serve
// ---------------------------------------------------------------------------
function serve() {
  const st = ST.stack; if (!st.hasContent || S.busy) { sfx.play('error'); return; }
  if (ST.carry) return;
  S.busy = true; S.phase = 'serve'; refreshBell();
  sfx.play('servebell', { pan: -0.2 }); shop.bellT = 0.5;
  leaveStations(); ui.showBottom(false); ui.setTicket(null); ui.setHint('');
  st.melting = false;
  const result = st.result(), arch = cust ? cust.arch : null;
  const j = judge(S.mode === 'order' ? S.order : null, result, st.stats, arch);
  // picture for the book (from the staff side, where the toppings were placed)
  let img = null;
  try { st.sway.rotation.set(0, 0, 0); img = snapshot(st.root, { size: 128, bg: 0xfff1f6, jpeg: 0.72, yaw: Math.PI + 0.45, pitch: 0.22, margin: 1.12 }); } catch (e) { img = null; }
  const key = resultKey(result), isNew = !S.save.zukan[key], name = resultName(result), comment = resultComment(result);
  const sp = j.ctx.special, spNew = sp && !S.save.specials[sp.id];
  // money
  let pay = 0, base = 0, tip = 0, bonus = 0;
  if (S.mode === 'order') {
    base = priceOf(result); const mult = [0, 0.2, 0.5, 0.8, 1, 1.2][j.stars];
    if (j.ctx.hasPoop && !j.ctx.poopOrdered) base = j.stars >= 5 ? 800 : j.stars >= 2 ? 50 : 0;
    pay = Math.round((base * mult) / 10) * 10; if (j.stars >= 4) tip = Math.round((pay * (arch.tip - 1) * 0.6 + (j.stars === 5 ? 30 : 0)) / 10) * 10;
    if (sp) bonus = spNew ? sp.bonus || 100 : Math.round((sp.bonus || 100) / 100) * 10;
  }
  // record
  const z = S.save.zukan[key] || (S.save.zukan[key] = { n: 0, s: 0, t: Date.now(), name, c: comment, f: formName(result) });
  z.n++; z.s = Math.max(z.s, j.stars); if (img) z.img = img; if (sp) z.sp = sp.id;
  if (isNew) { S.save.order.push(key); if (S.save.order.length > 400) { const old = S.save.order.shift(); delete S.save.zukan[old]; } }
  let pics = 0; for (let i = S.save.order.length - 1; i >= 0; i--) { const e = S.save.zukan[S.save.order[i]]; if (e && e.img && ++pics > 70) delete e.img; }
  if (sp) S.save.specials[sp.id] = (S.save.specials[sp.id] || 0) + 1;
  for (const p of result.pieces) { if (p.a) S.save.seen[p.a] = 1; if (p.b) S.save.seen[p.b] = 1; if (p.type === 'poop') S.save.seen[p.gold ? '_gold' : '_poop'] = 1; for (const m of p.mixins || []) S.save.seen['mi_' + m] = 1; if (p.ribbon) S.save.seen[p.ribbon] = 1; }
  for (const id in result.toppings) S.save.seen[id] = 1; S.save.seen[result.vessel] = 1;
  if (S.mode === 'order') S.save.served++;
  saveSoon();
  const reaction = pickReaction(arch, j.ctx, Math.random);
  const tok = flowTok;
  const card = () => { if (tok === flowTok) showResult({ j, result, name, comment, isNew, sp, spNew, pay, base, tip, bonus, img, reaction }); };
  if (S.mode !== 'order' || !cust) {
    // free mode: show it off on a slow spin
    rig.go('top', 0.8, { t: new THREE.Vector3(shop.WORK.x, CT + Math.max(0.16, (st.topY() + 0.08) * 0.56), shop.WORK.z), h: Math.max(0.24, (st.topY() + 0.08) * 0.7), w: 0.2 });
    tween(1.6, (e) => { st.sway.rotation.y = e * Math.PI * 2; }, { ease: ease.inOut });
    st.root.getWorldPosition(v1); v1.y += st.topY() * 0.6; sparkle(v1, 14, 0xfff2a8, 0.14); sfx.play(isNew ? 'newzukan' : 'happy');
    after(1.5, card); return;
  }
  // hand it over the counter
  const c3d = cust.c3d; rig.go('counter', 0.9); shop.stand.visible = false;
  c3d.hold(true); c3d.lookAt(st.root.getWorldPosition(v1));
  const from = st.root.position.clone();
  tween(0.75, (e, k) => { if (tok !== flowTok) return; c3d.handAnchor.getWorldPosition(v2); st.root.position.lerpVectors(from, v2, e); st.root.position.y += Math.sin(k * Math.PI) * 0.25; st.root.scale.setScalar(lerp(1, 0.82, e)); }, { ease: ease.inOut, delay: 0.25, done: () => {
    if (tok !== flowTok) return;
    S.held = true; c3d.lookAt(null);
    const unwanted = j.ctx.hasPoop && !j.ctx.poopOrdered;
    const react = () => {
      if (tok !== flowTok) return;
      const r = reaction; say(r.voice, r.text);
      if (r.anim === 'faint') sfx.play('thud', { delay: 0.9 }); if (r.anim === 'angry' || r.anim === 'leave') sfx.play('stomp', { delay: 0.3 });
      if (j.stars >= 4) { sfx.play('happy', { delay: 0.2 }); c3d.headAnchor.getWorldPosition(v1); sparkle(v1, 10, 0xfff2a8, 0.2); }
      else if (j.stars <= 2) sfx.play('fail', { delay: 0.2 });
      if (r.anim === 'leave') { c3d.play('angry', () => { if (tok === flowTok) walkOut(true); }); after(2.4, card); }
      else { c3d.play(r.anim); after(r.anim === 'faint' ? 2.6 : 2.2, card); }
    };
    if (unwanted) { c3d.play('shock', react); sfx.voice(arch.voice, 'gasp', {}); }
    else c3d.play('eat', react);
  } });
}
function walkOut(slam) {
  if (!cust) return; const c3d = cust.c3d, carrying = S.held; // an angry customer storms out still holding it
  const from = c3d.group.position.clone(), to = shop.DOOR; if (!carrying) c3d.hold(false); c3d.setWalking(true);
  c3d.group.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
  const tok = flowTok;
  const y0 = from.y; from.y = 0; let wstep = 0;
  tween(slam ? 1.3 : 2.0, (e) => { if (tok !== flowTok) return; c3d.group.position.lerpVectors(from, to, e); const k = clamp(e / 0.12, 0, 1); c3d.group.position.y = y0 * (1 - k) + Math.sin(k * Math.PI) * 0.1 * (y0 ? 1 : 0); if (e * (slam ? 5 : 8) > wstep) { wstep++; sfx.play(slam ? 'stomp' : 'step', { pan: panOfWorld(c3d.group.position), vol: slam ? 0.7 : 0.75 - 0.5 * e }); } }, { ease: ease.inQuad, done: () => {
    if (tok !== flowTok) return;
    if (slam) { sfx.play('doorSlam', { pan: 0.5 }); rig.shake = 0.02; }
    c3d.group.visible = false; if (carrying && S.held && cust && cust.c3d === c3d) { S.held = false; ST.stack.root.visible = false; }
  } });
}
function showResult(o) {
  const { j, result } = o, body = el('div');
  const stars = el('div', 'ti-stars'); for (let i = 0; i < 5; i++) stars.appendChild(el('div', 'ti-star', SVG.star)); body.appendChild(stars);
  body.appendChild(el('div', 'ti-big', esc(STAR_WORDS[j.stars] || '')));
  const top = el('div'); top.style.cssText = 'display:flex;gap:10px;align-items:center';
  if (o.img) { const im = el('img'); im.src = o.img; im.style.cssText = 'width:96px;height:96px;border-radius:16px;flex:none;box-shadow:0 3px 0 #f3dfe6'; top.appendChild(im); }
  const nm = el('div', '', `<div style="font-size:16px;color:#d9507f;line-height:1.3">${esc(o.name)}</div>${o.isNew ? '<span class="ti-badge new">ずかんに とうろく！</span>' : ''}${o.sp ? `<span class="ti-badge sp">${o.spNew ? 'しょうごう GET：' : ''}${esc(o.sp.title)}</span>` : ''}`);
  nm.style.flex = '1'; top.appendChild(nm); body.appendChild(top);
  body.appendChild(el('div', 'ti-note', esc(o.sp ? o.sp.comment : o.comment)));
  if (S.mode === 'order') {
    const m = el('div', 'ti-note');
    m.innerHTML = `<div class="ti-money"><span>おだい</span><span>¥${o.pay}</span></div>` + (o.tip ? `<div class="ti-money"><span>チップ</span><span>¥${o.tip}</span></div>` : '') + (o.bonus ? `<div class="ti-money"><span>とくべつボーナス</span><span>¥${o.bonus}</span></div>` : '') + `<div class="ti-money sum"><span>ごうけい</span><span>+¥${o.pay + o.tip + o.bonus}</span></div>`;
    body.appendChild(m);
  } else if (o.reaction && o.reaction.text) body.appendChild(el('div', 'ti-note', `<b>あじみがかり：</b>${esc(o.reaction.text)}`));
  const foot = S.mode === 'order'
    ? [button('しいれ', 'small cream', () => { ui.closeModal(); openShop(() => finishCustomer()); }), button('つぎの おきゃくさん', 'mint', () => { ui.closeModal(); finishCustomer(); }, 'start')]
    : [button('タイトル', 'small cream', () => toTitle()), button('もういっこ つくる', 'mint', () => { ui.closeModal(); startFree(); }, 'start')];
  ui.hideBubble();
  ui.modal(S.mode === 'order' ? 'けっか' : 'できあがり！', body, { close: false, foot });
  const els = stars.children;
  for (let i = 0; i < j.stars; i++) after(0.25 + i * 0.22, () => { els[i].classList.add('on'); sfx.play('star', { i }); });
  after(0.3 + j.stars * 0.22, () => {
    if (o.isNew) sfx.play('newzukan'); if (o.spNew) sfx.play('rare', { delay: 0.3 });
    const total = o.pay + o.tip + o.bonus;
    if (total > 0) { sfx.play('register', { pan: 0.4, delay: 0.15 }); for (let i = 0; i < Math.min(5, Math.ceil(total / 150)); i++) sfx.play('coin', { delay: 0.5 + i * 0.09, pan: 0.4 }); addMoney(total); S.save.best = Math.max(S.save.best || 0, total); after(0.5, () => { setMoney(); ui.float('+¥' + total, G.w * 0.22, 60); }); }
  });
}
function finishCustomer() {
  ST.stack.clear(); ST.stack.root.visible = true; ST.stack.root.scale.setScalar(1); S.held = false; stackHome();
  if (cust && cust.c3d.group.visible && cust.c3d.state !== 'faint') {
    const c = cust, tok = flowTok; say('happy', pick(c.arch.lines.bye)); c.c3d.play('bow'); after(0.9, () => { if (tok !== flowTok) return; ui.hideBubble(); walkOut(false); }); after(2.6, () => { if (tok === flowTok) nextCustomer(); });
  } else nextCustomer();
}

// ---------------------------------------------------------------------------
// panels
// ---------------------------------------------------------------------------
const CATS = [['base', 'フレーバー'], ['topping', 'トッピング'], ['vessel', 'うつわ'], ['mixin', 'ぐざい'], ['ribbon', 'リボン'], ['machine', 'きかい']];
function openShop(onClose) {
  let cat = 'base';
  const body = el('div');
  const render = () => {
    body.innerHTML = '';
    body.appendChild(el('div', 'ti-note', `しょじきん <b>¥${S.save.money}</b>　<span style="font-size:11px;color:#b08a94">むらさきの わくは「あやしい しいれ」</span>`));
    const list = ALL[cat].slice().sort((a, b) => (has(cat, a.id) ? 1 : 0) - (has(cat, b.id) ? 1 : 0) || a.cost - b.cost);
    for (const o of list) {
      const own = has(cat, o.id), row = el('div', 'ti-row' + (own ? ' own' : '') + (o.neta ? ' neta' : ''));
      const sub = cat === 'machine' ? o.desc : cat === 'topping' ? { sprinkle: 'ふりかける', place: 'のせる', stick: 'さす', pour: 'かける' }[o.kind] : cat === 'mixin' ? 'まぜこむ具材（プレートで つかう）' : cat === 'ribbon' ? 'ねりこむソース（プレートで つかう）' : cat === 'vessel' ? (o.kind === 'cone' ? 'コーンタイプ' : 'カップタイプ') : o.neta ? '…ほんとに しいれる？' : 'アイスの あじ';
      row.innerHTML = `${iconHtml(cat === 'machine' ? null : getIcon(cat, o.id), colorOf(cat, o.id))}<div class="nm">${esc(o.name)}<small>${esc(sub)}</small></div>`;
      if (own) row.appendChild(el('div', '', '<span style="font-size:12px;color:#7fbf9f">もってる</span>'));
      else {
        const b = button('¥' + o.cost, 'small' + (o.neta ? ' lav' : ''), () => {
          if (!buy(cat, o.id)) { sfx.play('error'); ui.toast('おかねが たりない…'); return; }
          sfx.play('buy'); sfx.play('unlock', { delay: 0.15 }); setMoney(); onBought(cat, o); render();
        }, null);
        if (S.save.money < o.cost) b.style.filter = 'grayscale(.8)';
        row.appendChild(b);
      }
      body.appendChild(row);
    }
  };
  const chips = ui.chips(CATS.map((c) => ({ id: c[0], label: c[1] })), cat, (id) => { cat = id; render(); });
  ui.modal('しいれ', body, { chips, onClose, color: '#7fd9bd' }); sfx.play('open'); render();
}
function onBought(cat, o) {
  if (cat === 'base') layoutTubs(owned('base').map((b) => b.id));
  if (cat === 'machine') { ST.stack.maxPieces = hasMachine('triple') ? 3 : 2; shop.plate.visible = hasMachine('plate'); refreshSoftLabels(); if (S.phase === 'make') tabs(); }
  ui.toast('「' + o.name + '」が つかえるように なった！');
  queueIcons([[cat, o.id]]);
}
function openZukan() {
  let tab = 'works';
  const body = el('div');
  const keys = S.save.order.filter((k) => S.save.zukan[k]), found = keys.length;
  let rank = ZUKAN_RANKS[0]; for (const r of ZUKAN_RANKS) if (found >= r.n) rank = r;
  const render = () => {
    body.innerHTML = '';
    if (tab === 'works') {
      body.appendChild(el('div', 'ti-note', `みつけた かず <b>${found}</b> / 全 ${esc(jpBig(COMBO.text, 2))} 通り<br><span style="font-size:11.5px;color:#b08a94">しょうごう：${esc(rank.title)}${S.storageOk ? '' : '　※この かんきょうでは ほぞん されません'}</span>`));
      if (!found) { body.appendChild(el('div', 'ti-big', 'まだ なにも ないよ。<br>つくると ここに のこる！')); return; }
      const grid = el('div', 'ti-grid');
      keys.slice().reverse().forEach((k) => {
        const z = S.save.zukan[k], c = el('button', 'ti-card', (z.img ? `<img src="${z.img}" alt="">` : '<div class="ph">?</div>') + `<span>${esc(z.name)}</span>` + (z.sp ? '<em>称号</em>' : ''));
        c.addEventListener('click', () => { sfx.play('tap'); detail(z); }); grid.appendChild(c);
      });
      body.appendChild(grid);
    } else if (tab === 'sp') {
      const got = SPECIALS.filter((s) => S.save.specials[s.id]).length;
      body.appendChild(el('div', 'ti-note', `しょうごう <b>${got}</b> / ${SPECIALS.length}<br><span style="font-size:11.5px;color:#b08a94">へんな くみあわせで みつかる</span>`));
      for (const s of SPECIALS) { const ok = S.save.specials[s.id]; body.appendChild(el('div', 'ti-row' + (ok ? ' neta' : ' own'), `<i class="ti-dot" style="background:${ok ? '#9b8ad6' : '#e6e0ee'}"></i><div class="nm">${ok ? esc(s.title) : '？？？'}<small>${ok ? esc(s.comment) : 'まだ みつけていない'}</small></div>`)); }
    } else {
      const sec = (title, cat, arr, pre = '') => {
        const got = arr.filter((o) => S.save.seen[pre + o.id]).length; body.appendChild(el('div', 'ti-note', `${title} <b>${got}</b> / ${arr.length}`));
        const g = el('div', 'ti-grid'); g.style.gridTemplateColumns = 'repeat(5,1fr)';
        for (const o of arr) { const ok = S.save.seen[pre + o.id]; const c = el('div', 'ti-card', ok ? `${iconHtml(getIcon(cat, o.id), colorOf(cat, o.id)).replace('ti-dot"', 'ti-dot" ').replace('<img', '<img style="aspect-ratio:1/1"')}<span>${esc(o.name)}</span>` : '<div class="ph">?</div><span>？？？</span>'); c.style.minHeight = '0'; g.appendChild(c); }
        body.appendChild(g);
      };
      sec('フレーバー', 'base', BASES); sec('トッピング', 'topping', TOPPINGS); sec('うつわ', 'vessel', VESSELS); sec('ぐざい', 'mixin', MIXINS, 'mi_'); sec('リボン', 'ribbon', RIBBONS);
      body.appendChild(el('div', 'ti-note', `おくの マシン： ${S.save.seen._poop ? 'つかった' : '？？？'} ／ 金： ${S.save.seen._gold ? 'でた！！' : '？？？'}`));
    }
  };
  const detail = (z) => {
    const b = el('div'); b.style.textAlign = 'center';
    b.innerHTML = (z.img ? `<img src="${z.img}" style="width:190px;height:190px;border-radius:22px;box-shadow:0 4px 0 #f3dfe6" alt="">` : '') + `<div style="font-size:11px;color:#b08a94;margin-top:6px">${esc(z.f || '')}</div><div class="ti-big">${esc(z.name)}</div><div class="ti-stars">${[0, 1, 2, 3, 4].map((i) => `<div class="ti-star${i < z.s ? ' on' : ''}" style="width:26px;height:26px">${SVG.star}</div>`).join('')}</div><div class="ti-note" style="text-align:left">${esc(z.c || '')}</div><div style="font-size:12px;color:#b08a94">つくった かいすう：${z.n}</div>`;
    ui.modal('ずかん', b, { foot: [button('もどる', 'cream', () => openZukan(), 'close')], color: '#ffb23f' });
  };
  const chips = ui.chips([{ id: 'works', label: 'さくひん' }, { id: 'sp', label: 'しょうごう' }, { id: 'mat', label: 'そざい' }], tab, (id) => { tab = id; render(); });
  ui.modal('アイスずかん', body, { chips, color: '#ffb23f' }); sfx.play('open'); render();
}
function openSettings() {
  const body = el('div');
  const vol = el('div', 'ti-set', '<span>おとの おおきさ</span>'); const sl = el('input', 'ti-slider'); sl.type = 'range'; sl.min = 0; sl.max = 100; sl.value = Math.round(S.save.vol * 100);
  sl.addEventListener('input', () => { S.save.vol = sl.value / 100; sfx.setVolume(S.save.vol); saveSoon(); }); sl.addEventListener('change', () => sfx.play('scoopDone')); vol.appendChild(sl); body.appendChild(vol);
  const mute = el('div', 'ti-set', '<span>ミュート</span>'); const mb = button(S.save.mute ? 'おと OFF' : 'おと ON', 'small ' + (S.save.mute ? 'cream' : 'mint'), () => { S.save.mute = S.save.mute ? 0 : 1; sfx.setMute(!!S.save.mute); mb.textContent = S.save.mute ? 'おと OFF' : 'おと ON'; mb.className = 'ti-btn small ' + (S.save.mute ? 'cream' : 'mint'); saveSoon(); }, 'toggle'); mute.appendChild(mb); body.appendChild(mute);
  const q = el('div', 'ti-set', '<span>がしつ</span>'); const names = ['じどう', 'きれい', 'ふつう', 'かるい'];
  const qb = button(names[S.save.quality < 0 ? 0 : S.save.quality === 0 ? 1 : S.save.quality <= 2 ? 2 : 3], 'small cream', () => {
    const cur = S.save.quality < 0 ? 0 : S.save.quality === 0 ? 1 : S.save.quality <= 2 ? 2 : 3, nx = (cur + 1) % 4;
    S.save.quality = [-1, 0, 1, 3][nx]; qb.textContent = names[nx]; G.lockQuality = S.save.quality >= 0; if (S.save.quality >= 0) G.quality = S.save.quality; else G.quality = G.mobile ? 1 : 0; applyQuality(); saveSoon();
  }, 'toggle'); q.appendChild(qb); body.appendChild(q);
  body.appendChild(el('div', 'ti-note', 'BGMは ありません。こうかおんを たのしんでね。<br><span style="font-size:11.5px;color:#b08a94">' + (S.storageOk ? 'ずかんと おかねは この たんまつに ほぞん されます。' : 'この かんきょうでは ほぞん できないので、とじると きえます。') + '</span>'));
  const row = el('div'); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:10px';
  row.appendChild(button('あそびかた', 'small mint', () => openTutorial(() => openSettings())));
  row.appendChild(button('ぜんぶ かいほう（おためし）', 'small lav', () => ui.confirm('フレーバーや きかいを\nぜんぶ つかえるように する？', 'する', () => { unlockAll(); layoutTubs(owned('base').map((b) => b.id)); ST.stack.maxPieces = 3; refreshSoftLabels(); if (S.phase === 'make') tabs(); sfx.play('unlock'); ui.toast('ぜんぶ かいほう した！'); })));
  row.appendChild(button('データを けす', 'small cream', () => ui.confirm('ずかんも おかねも\nぜんぶ きえます。いい？', 'けす', () => { resetSave(); saveNow(); layoutTubs(owned('base').map((b) => b.id)); refreshSoftLabels(); setMoney(); toTitle(); })));
  body.appendChild(row);
  ui.modal('せってい', body, { color: '#b9a4e6' }); sfx.play('open');
}
function openTutorial(done) {
  let i = 0; const body = el('div', 'ti-tut');
  const render = () => {
    const t = TUTORIAL[i];
    body.innerHTML = `<div class="n">${i + 1}</div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p><div class="ti-dots">${TUTORIAL.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>`;
    const f = el('div', 'ti-foot'); f.style.padding = '4px 0 0';
    if (i > 0) f.appendChild(button('もどる', 'small cream', () => { i--; render(); }));
    f.appendChild(button(i < TUTORIAL.length - 1 ? 'つぎへ' : 'はじめる！', i < TUTORIAL.length - 1 ? 'small' : 'mint', () => { if (i < TUTORIAL.length - 1) { i++; render(); } else { ui.modalClose = null; ui.closeModal(); done(); } }, i < TUTORIAL.length - 1 ? 'tap' : 'start'));
    body.appendChild(f);
  };
  ui.modal('あそびかた', body, { close: false }); render();
  if (hasMachine('plate')) { const b = button('「まぜる」の やりかた', 'lav', () => { ui.modalClose = null; ui.closeModal(); hooks.mixTut(() => openTutorial(done)); }); b.style.cssText = 'display:flex;margin:12px auto 0;min-height:48px;font-size:15px'; body.parentNode.appendChild(b); } // replay the cold-plate demonstration
}
function pickSoftFlavor(which, done) {
  const body = el('div', 'ti-grid'); body.style.gridTemplateColumns = 'repeat(4,1fr)';
  for (const b of owned('base')) {
    const c = el('button', 'ti-card', `${iconHtml(getIcon('base', b.id), b.c).replace('<img', '<img style="aspect-ratio:1/1"')}<span>${esc(b.name)}</span>`); c.style.minHeight = '0';
    c.addEventListener('click', () => { sfx.play('lever'); if (which === 'A') S.save.softA = b.id; else S.save.softB = b.id; saveSoon(); ui.closeModal(); done(); }); body.appendChild(c);
  }
  ui.modal((which === 'A' ? 'ひだり' : 'みぎ') + 'の タンクに いれる あじ', body, { color: '#7fd9bd' }); sfx.play('open');
}

// ---------------------------------------------------------------------------
export function updateGame(dt) {
  if (cust) {
    cust.c3d.update(dt); if (cust.c3d.state !== 'idle') G.animating = true; // greeting / reaction running: draw every frame
    if (S.held) { cust.c3d.handAnchor.getWorldPosition(v1); ST.stack.root.position.copy(v1); if (cust.c3d.state === 'faint') ST.stack.root.position.y = Math.max(0.05, v1.y); }
  }
  if (S.mode === 'title') { tipTimer -= dt; if (tipTimer <= 0) { tipTimer = 5.5; ui.setTip(pick(TIPS)); } }
}
// debug / automated-test handle
export const debug = { S, ST, serve, nextCustomer, autoBuild, toTitle, startMode, openShop, openZukan, COMBO, unlockAll, get cust() { return cust; }, judge, makeOrder, goStation, shop, toScreen, G, rig, THREE, ui, sfx, byId, CUSTOMERS, orderText, orderBody, pickReaction, resultName, resultComment, createCustomer, priceOf, findSpecial, input };
void flavorName; void pieceName; void MACHINES; void rand; void labelTex;
