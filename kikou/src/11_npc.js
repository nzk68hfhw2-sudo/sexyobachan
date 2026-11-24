// ---- townspeople + police ----------------------------------------------------------------
var NPCS = [], POLICE = [];
var RX = ['stare', 'film', 'laugh', 'flee', 'scold', 'join', 'call', 'clap', 'worry', 'ignore'];
//                 stare film laugh flee scold join call clap worry ignore
var NTYPE = {
  salary: { n: 'サラリーマン', w: [4, 1, 1, 1.5, 0.5, 0.15, 1.0, 0.3, 1, 3], spd: 1.6, pitch: 0.8 },
  ol: { n: '会社員', w: [3, 2.5, 2, 2, 0.2, 0.25, 1.0, 0.5, 1.5, 2], spd: 1.5, pitch: 1.35 },
  oba: { n: 'おばちゃん', w: [3, 0.5, 2.5, 0.5, 2.5, 0.6, 1.2, 1, 2.5, 0.5], spd: 1.2, pitch: 1.15 },
  student: { n: '学生', w: [1.5, 5, 3.5, 1, 0, 1.6, 0.3, 1.5, 0.5, 0.5], spd: 1.5, pitch: 1.1 },
  kid: { n: 'こども', w: [1, 0, 4, 1.5, 0, 5, 0, 2, 0.5, 0], spd: 1.9, pitch: 1.7 },
  elder: { n: 'おじいさん', w: [3, 0, 1, 0.3, 4, 0.3, 1, 1, 2, 1], spd: 0.8, pitch: 0.7 },
  tourist: { n: '観光客', w: [1, 6, 2, 0.5, 0, 1, 0, 3, 0.3, 0], spd: 1.2, pitch: 1.0 },
  youth: { n: '若者', w: [1, 4, 4, 0.5, 0, 2.5, 0.1, 2, 0.3, 1], spd: 1.5, pitch: 1.0 }
};
var VIBE = {
  scary: [1, 0.8, 0.3, 3, 1.5, 0.2, 2.5, 0.1, 0.3, 1],
  funny: [1, 1.5, 2.5, 0.3, 0.7, 1.5, 0.3, 1, 0.2, 0.6],
  pity: [2, 0.8, 0.5, 0.3, 1, 0.3, 1, 0.1, 3, 2],
  cool: [1.5, 2, 0.7, 0.1, 0.3, 1, 0.1, 3, 0.1, 0.5]
};
var JOINABLE = { dance: 1, hop: 1, spin: 1, dogeza: 1, worship: 1, tpose: 1, laugh: 1, crawl: 1, moon: 1, fly: 1, worm: 1, bridge: 1 };
var WATCHING = { stare: 1, film: 1, laugh: 1, scold: 1, join: 1, clap: 1, worry: 1, call: 1 };
var LINES = {
  stare: ['…えっ？', 'なにあれ…', '（二度見）', 'えぇ…', 'どういうこと…？', '見ちゃダメ…でも見ちゃう'],
  film: ['撮っとこ', 'これはバズる', '動画まわしてます', 'SNSにあげよ', '#奇行町'],
  laugh: ['あはははは！', 'なにそれ〜！', 'ウケる', 'お腹いたい', 'ぶはっ'],
  flee: ['ひぃぃ！', 'こわいこわいこわい', 'キャーッ！', '関わっちゃダメだ！', 'にげろー！'],
  scold: ['こらっ！', 'やめなさい！', '恥を知りなさい！', 'いい大人が！', '親の顔が見たい'],
  join: ['わたしもやる！', 'まぜてー！', 'なんか楽しくなってきた', 'こうですか！？', '体が勝手に…！'],
  call: ['もしもし警察ですか', '変な人がいます…', '通報しますね'],
  called: ['通報しました'],
  clap: ['おお〜！', 'ブラボー！', 'すごい！', 'キレがある', '8888'],
  worry: ['大丈夫ですか！？', '救急車よびます？', 'お、おい君…', 'しっかりして！'],
  ignore: ['（見てない見てない）', '（目を合わせるな）', '（急ごう）', '…'],
  joinend: ['たのしかった！', 'いい汗かいた', '我に返った…', 'また明日もやろう'],
  bump: ['うわっ', 'ちょっと！', 'おっと'],
  startle: ['ぎゃあああ！', 'うわああ！？', 'ひゃっ！！', 'ゴミ箱がしゃべった！']
};
var TLINES = {
  kid: { stare: ['ママ、あのひとなにしてるの？', 'へんなのー'], join: ['ぼくもやるー！', 'ママ見てー！'], laugh: ['あははは！へんなのー！'] },
  elder: { scold: ['けしからん！', '最近の若いもんは…', 'わしの若い頃は…いや、おらんかった'], clap: ['ほっほっ、元気じゃのう'] },
  oba: { stare: ['あらやだ', 'ちょっと奥さん見て'], laugh: ['あらやだ〜！おっかし〜'], worry: ['あんた大丈夫！？アメちゃん食べる？'] },
  tourist: { film: ['Oh! ジャパニーズ キコウ！', 'Amazing!!', 'So cool!'], clap: ['Wow! ニンジャ！？', 'Bravo!'] },
  youth: { film: ['やば、ストーリーあげよ', 'マジでやってる'], laugh: ['草', 'やばすぎ'] },
  salary: { ignore: ['（会議に遅れる…）', '（疲れてるのかな、俺）'] }
};
function lineFor(n, key) { var t = TLINES[n.type]; if (t && t[key] && Math.random() < 0.6) return pick(t[key]); return pick(LINES[key]); }

function npcLook(type) {
  var o = { skin: pick(SKINS), face: 0, hairStyle: 0 }, f;
  if (type === 'salary') { var jc = pick([0x2b3a55, 0x3a3f4a, 0x55585f, 0x26303a]); o.jacket = jc; o.pants = jc; o.shirt = 0xffffff; o.tie = pick([0xd8322a, 0x2a6fd6, 0x2f9b4a, 0xe8c75a]); o.sleeve = 'long'; o.face = pick([0, 1, 2, 7]); o.hair = 0x1e1a18; }
  else if (type === 'ol') { o.shirt = pick([0xf6e9f0, 0xe6f0fa, 0xfff6dc]); o.skirt = true; o.pants = pick([0x2b3a55, 0x55414f, 0x333333]); o.hairStyle = pick([1, 8, 2]); o.hair = pick([0x2a1c14, 0x4a2e1c, 0x1e1a18]); o.face = 3; o.sleeve = 'long'; o.shoes = 0x55414f; }
  else if (type === 'oba') { o.shirt = pick([0x9a4fb0, 0xd86a8a, 0xc98a2a, 0x3f9b8a]); o.pants = pick([0x5a4a3a, 0x3a3a4a]); o.apron = pick([0xfff2c8, 0xf6d5e0, null]); if (o.apron == null) delete o.apron; o.hairStyle = 4; o.hair = pick([0x6a4a2a, 0x5a3a5a, 0x3a2a1c]); o.face = 6; o.fat = 1.2; o.sleeve = 'short'; }
  else if (type === 'student') { f = chance(0.5); if (f) { o.shirt = 0xf4f4f4; o.skirt = true; o.pants = 0x24365a; o.skirtCol = 0x24365a; o.tie = 0xc8322a; o.hairStyle = pick([6, 8, 1]); o.face = 3; } else { o.jacket = 0x1c1e26; o.shirt = 0xffffff; o.pants = 0x1c1e26; o.hairStyle = 0; o.face = pick([0, 1]); } o.sleeve = 'long'; o.bag = pick([0x2a2a2a, 0x24365a, 0x6a2a2a]); o.hair = 0x1e1a18; o.scale = 0.93; }
  else if (type === 'kid') { o.shirt = pick([0xf2c230, 0x4ab0e8, 0xff7a9a, 0x7ad06a]); o.pants = pick([0x2a4a8a, 0x8a4a2a]); o.shorts = true; o.sleeve = 'short'; o.hairStyle = 5; o.capCol = pick([0xf2c230, 0xe5533c, 0x3a7bd5]); o.bag = pick([0xd8322a, 0x1e1e1e]); o.face = 3; o.scale = 0.66; o.shoes = 0xffffff; }
  else if (type === 'elder') { o.shirt = pick([0xb8ad98, 0x8a9a8a, 0xa8a0b8]); o.pants = 0x5a5548; o.hairStyle = 3; o.hair = 0xe2e2e2; o.face = 4; o.cane = true; o.scale = 0.9; o.sleeve = 'long'; }
  else if (type === 'tourist') { o.shirt = pick([0xff6f61, 0x40c0b0, 0xffd23f]); o.pants = 0xd8c8a0; o.shorts = true; o.sleeve = 'short'; o.hairStyle = 5; o.capCol = 0xffffff; o.face = 5; o.bag = 0x3a5a3a; o.hair = pick([0xd8b060, 0x8a5a2a]); o.scale = 1.05; o.skin = pick(['#fbe0c8', '#d9a577']); }
  else { o.shirt = pick([0x8a5cf0, 0xf05c8a, 0x2ac0a0, 0x222222, 0xf0a030]); o.pants = pick([0x2a2a2a, 0x3a4a7a]); o.hairStyle = pick([0, 4, 8]); o.hair = pick([0xd8b060, 0xe86a9a, 0x1e1a18, 0x8ad0e8]); o.face = pick([0, 2]); o.sleeve = 'long'; }
  return o;
}
function makeNPC(type, node) {
  var rig = makeRig(npcLook(type)); RENDER.scene.add(rig.root);
  var T = NTYPE[type] || NTYPE.salary;
  var n = {
    type: type, T: T, rig: rig, x: node.x, z: node.z, y: 0, yaw: Math.random() * 6, node: node, prev: null, ox: rnd(-1.1, 1.1), oz: rnd(-1.1, 1.1),
    st: 'walk', t: 0, ph: Math.random() * 6, spd: T.spd * rnd(0.9, 1.15), notice: 0, bored: {}, cool: 0, sayT: 0, stuck: 0, lx: node.x, lz: node.z,
    h: 1.9 * (rig.scale || 1), idleT: 0, at: Math.random() * 10, seen: false, joinAnim: null, pitch: T.pitch * rnd(0.92, 1.1), counted: false
  };
  rig.root.position.set(n.x, 0, n.z);
  return n;
}
function spawnNPCs() {
  var list = ['salary', 'salary', 'salary', 'salary', 'salary', 'ol', 'ol', 'ol', 'oba', 'oba', 'oba', 'oba', 'student', 'student', 'student', 'student', 'kid', 'kid', 'kid', 'elder', 'elder', 'elder', 'tourist', 'tourist', 'youth', 'youth', 'ol', 'student', 'kid', 'oba', 'youth', 'tourist', 'salary', 'student'];
  for (var i = 0; i < list.length; i++) NPCS.push(makeNPC(list[i], NODE_LIST[(i * 7 + 3) % NODE_LIST.length]));
  for (var j = 0; j < 2; j++) {
    var rig = makeRig({ skin: SKINS[j], shirt: 0x2f4f8f, pants: 0x1d2f55, hairStyle: 7, face: 7, sleeve: 'long', tie: 0x1d2f55, shoes: 0x111111 }); RENDER.scene.add(rig.root); rig.root.visible = false;
    POLICE.push({ type: 'police', rig: rig, x: SPOT.koban.x + j * 1.2, z: SPOT.koban.z, y: 0, yaw: 0, st: 'off', t: 0, ph: 0, spd: 0, h: 1.95, sayT: 0, path: null, pathT: 0, sees: false, lostT: 0, idx: j, at: 0, pitch: 0.75 });
  }
}
function resetNPCs() {
  for (var i = 0; i < NPCS.length; i++) {
    var n = NPCS[i], nd = NODE_LIST[(i * 7 + 3 + GAME.day * 5) % NODE_LIST.length];
    n.x = nd.x + n.ox; n.z = nd.z + n.oz; n.node = pick(nd.e); n.prev = nd; n.st = 'walk'; n.t = 0; n.notice = 0; n.bored = {}; n.cool = 0; n.rig.phone.visible = false; n.rig.snap = true; n.counted = false;
  }
  for (var j = 0; j < POLICE.length; j++) { POLICE[j].st = 'off'; POLICE[j].rig.root.visible = false; }
}
function say(n, text, dur) { if (n.sayT > 0) return; n.sayT = (dur || 2.2) + 0.6; bubble(n, text, dur || 2.2); }

// ---- pathing helpers ---------------------------------------------------------------------------
function nearestNode(x, z) {
  var best = null, bd = 1e9, b2 = null, d2 = 1e9;
  for (var i = 0; i < NODE_LIST.length; i++) { var nd = NODE_LIST[i], d = dist2(x, z, nd.x, nd.z); if (d < bd) { b2 = best; d2 = bd; best = nd; bd = d; } else if (d < d2) { b2 = nd; d2 = d; } }
  if (best && b2 && !clearLine(x, z, best.x, best.z) && clearLine(x, z, b2.x, b2.z)) return b2;
  return best;
}
function bfsPath(a, b) {
  if (a === b) return [a];
  var q = [a], from = {}, i = 0; from[a.id] = a;
  while (i < q.length) { var c = q[i++]; if (c === b) break; for (var j = 0; j < c.e.length; j++) { var e = c.e[j]; if (!from[e.id]) { from[e.id] = c; q.push(e); } } }
  if (!from[b.id]) return [a];
  var path = [b], cur = b; while (cur !== a) { cur = from[cur.id]; path.unshift(cur); }
  return path;
}
var _np = { x: 0, z: 0 };
function npcMove(n, tx, tz, speed, dt, collide) {
  var dx = tx - n.x, dz = tz - n.z, d = Math.sqrt(dx * dx + dz * dz);
  if (d < 0.05) return d;
  var want = Math.atan2(dx, dz); n.yaw = dampAng(n.yaw, want, 8, dt);
  var step = Math.min(d, speed * dt);
  n.x += dx / d * step; n.z += dz / d * step; n.ph += step * (speed > 3 ? 1.6 : 2.6) / (n.rig.scale || 1);
  if (collide) { _np.x = n.x; _np.z = n.z; resolveXZ(_np, 0.3, 0, 1.6); n.x = _np.x; n.z = _np.z; }
  return d;
}

// ---- reactions -----------------------------------------------------------------------------------
function chooseReaction(n, def) {
  var w = n.T.w, v = VIBE[def.vibe] || VIBE.funny, r = curRank(), tot = 0, ws = [], i;
  for (i = 0; i < RX.length; i++) {
    var x = w[i] * v[i], k = RX[i];
    if (k === 'film') x *= 1 + 0.15 * r; if (k === 'join') x *= (1 + 0.3 * r) * (JOINABLE[def.anim] ? 1 : 0); if (k === 'clap') x *= 1 + 0.2 * r;
    if (k === 'flee' || k === 'call') x *= Math.max(0.3, 1 - 0.09 * r);
    if (k === 'worry' && def.vibe !== 'pity') x = 0;
    if (k === 'call' && GAME.stars >= 2) x *= 0.3;
    if (k === 'join' && (def.id === 'crawl' || def.id === 'bridge' || def.id === 'worm') && n.type !== 'kid' && n.type !== 'youth') x = 0;
    ws.push(x); tot += x;
  }
  var rr = Math.random() * tot;
  for (i = 0; i < RX.length; i++) { rr -= ws[i]; if (rr <= 0) return RX[i]; }
  return 'stare';
}
function startReaction(n, kind, def) {
  n.st = kind; n.t = 0; n.rdef = def; n.notice = 0; n.rig.phone.visible = false; n.counted = false;
  var vol = volAt(n.x, n.z, 26);
  if (kind === 'stare') { n.dur = rnd(2.5, 4.5); say(n, lineFor(n, 'stare')); if (vol > 0.3) SFX.gasp(vol * 0.6, n.pitch); }
  else if (kind === 'film') { n.dur = rnd(5, 9); n.rig.phone.visible = true; say(n, lineFor(n, 'film')); SFX.shutter(vol); GAME.stats.filmed++; }
  else if (kind === 'laugh') { n.dur = rnd(3, 5); say(n, lineFor(n, 'laugh')); SFX.laugh(vol * 0.8, n.pitch); }
  else if (kind === 'flee') { n.dur = rnd(4.5, 6.5); say(n, lineFor(n, 'flee'), 1.6); SFX.scream(vol * 0.8, n.pitch); addSus(6); GAME.stats.fled++; n.node = fleeNode(n); n.prev = null; }
  else if (kind === 'scold') { n.dur = rnd(4, 6); say(n, lineFor(n, 'scold')); SFX.grumble(vol); addSus(3); }
  else if (kind === 'join') { n.dur = 22; n.joinAnim = def.anim; say(n, lineFor(n, 'join')); SFX.talk(vol, n.pitch); GAME.stats.joined++; }
  else if (kind === 'call') { n.dur = 3.6; n.rig.phone.visible = true; say(n, lineFor(n, 'call'), 3); SFX.talk(vol, n.pitch); }
  else if (kind === 'clap') { n.dur = rnd(3, 5); say(n, lineFor(n, 'clap')); SFX.clap(vol); }
  else if (kind === 'worry') { n.dur = rnd(4.5, 6.5); say(n, lineFor(n, 'worry')); SFX.gasp(vol * 0.6, n.pitch); if (def.id === 'nap') zukan('nap'); }
  else if (kind === 'ignore') { n.dur = 3; if (chance(0.5)) say(n, lineFor(n, 'ignore')); }
  GAME.stats.reacted++;
}
function endReaction(n) {
  if (n.rdef) n.bored[n.rdef.id] = GAME.time + (n.st === 'join' ? 6 : 16);
  if (n.st === 'call') { say(n, pick(LINES.called), 1.8); addSus(26); toast('🚨 通報された！', 'warn'); GAME.lastSeenX = PL.x; GAME.lastSeenZ = PL.z; }
  if (n.st === 'join') say(n, pick(LINES.joinend));
  var again = n.st === 'stare' && PL.kik && chance(0.45) && dist2(n.x, n.z, PL.x, PL.z) < 196;
  n.rig.phone.visible = false; n.cool = 1.5; n.notice = 0;
  if (again) { var k = chooseReaction(n, PL.kik); if (k !== 'stare' && k !== 'ignore') return startReaction(n, k, PL.kik); }
  n.st = 'walk'; n.t = 0;
  if (!n.node) n.node = nearestNode(n.x, n.z);
}
function fleeNode(n) { // neighbour (or nearest node) that leads away from the player
  var base = nearestNode(n.x, n.z), best = base, bd = dist2(base.x, base.z, PL.x, PL.z);
  for (var i = 0; i < base.e.length; i++) { var e = base.e[i], d = dist2(e.x, e.z, PL.x, PL.z); if (d > bd) { bd = d; best = e; } }
  return best;
}
// called every frame while the player is doing something odd. returns the audience.
var _wit = { n: 0, police: false, film: 0, join: 0 };
function npcWitness(def, dt) {
  var n = 0, film = 0, join = 0, i, burst = def.kind === 'inst', R = def.loud || 15, R2 = R * R;
  _wit.police = false;
  if (PL.hidden) { _wit.n = 0; _wit.film = 0; _wit.join = 0; return _wit; }
  for (i = 0; i < NPCS.length; i++) {
    var p = NPCS[i], d2 = dist2(p.x, p.z, PL.x, PL.z);
    if (WATCHING[p.st] && d2 < 400) { n++; if (p.st === 'film') film++; if (p.st === 'join') join++; continue; }
    if (p.st === 'flee' && p.t < 1.5) { n++; continue; }
    if (p.st !== 'walk' && p.st !== 'idle') continue;
    if (d2 > R2 || p.cool > 0 || Math.abs(PL.y - p.y) > 9) continue;
    if (p.bored[def.id] && p.bored[def.id] > GAME.time) continue;
    var d = Math.sqrt(d2), rate = d < 6 ? 1.7 : lerp(1.7, 0.45, (d - 6) / (R - 6));
    var facing = Math.cos(angDiff(p.yaw, Math.atan2(PL.x - p.x, PL.z - p.z)));
    if (facing < 0 && d > 5 && !def.loud) rate *= 0.3;
    if (burst) { if (dt > 0 && (d < R * 0.6 || chance(0.7))) p.notice = 1; }
    else p.notice += rate * dt * (0.8 + 0.15 * Math.min(GAME.combo, 6));
    if (p.notice >= 1) { startReaction(p, chooseReaction(p, def), def); if (WATCHING[p.st]) n++; }
  }
  for (i = 0; i < POLICE.length; i++) { var c = POLICE[i]; if (c.st !== 'off' && c.sees && dist2(c.x, c.z, PL.x, PL.z) < 144) { _wit.police = true; n++; } }
  _wit.n = n; _wit.film = film; _wit.join = join;
  if (film >= 8) zukan('viral'); if (join >= 5) zukan('mob'); if (join >= 1 && def.id === 'worship') zukan('convert');
  if (film > GAME.stats.maxFilm) GAME.stats.maxFilm = film; if (join > GAME.stats.maxJoin) GAME.stats.maxJoin = join;
  return _wit;
}
// jack-in-the-box: jump out of a trash can
function npcStartle(x, z, r) {
  var c = 0;
  for (var i = 0; i < NPCS.length; i++) { var n = NPCS[i]; if (dist2(n.x, n.z, x, z) < r * r && n.st !== 'flee') { startReaction(n, 'flee', XACTS.hide); n.sayT = 0; say(n, pick(LINES.startle), 1.6); c++; } }
  if (c) { addKP(70 * c * comboMult(), 'びっくり箱！ ×' + c); zukan('jack'); GAME.comboT = 7; camShake(0.2); }
  scarePigeons(x, z, 8);
}
function npcDodge(x, z, r) {
  for (var i = 0; i < NPCS.length; i++) { var n = NPCS[i]; if ((n.st === 'walk' || n.st === 'idle' || n.st === 'stare') && dist2(n.x, n.z, x, z) < r * r) { startReaction(n, 'flee', XACTS.cart); n.dur = 2.2; } }
}

// ---- per-frame update --------------------------------------------------------------------------------
function updateNPCs(dt) {
  var i, j, pa = PL.kik;
  for (i = 0; i < NPCS.length; i++) {
    var n = NPCS[i], R = n.rig, d2p = dist2(n.x, n.z, PL.x, PL.z), near = d2p < 2500;
    n.t += dt; n.at += dt; if (n.cool > 0) n.cool -= dt; if (n.sayT > 0) n.sayT -= dt;
    var anim = 'idle', face = 'neutral', toP = Math.atan2(PL.x - n.x, PL.z - n.z), s = 0;
    if (n.st === 'walk') {
      var nd = n.node, d = npcMove(n, nd.x + n.ox, nd.z + n.oz, n.spd, dt, near);
      anim = n.type === 'elder' ? 'oldwalk' : 'walk'; s = n.ph;
      if (d < 0.6) { // arrived → next node
        var opts = nd.e, nx = opts[Math.floor(Math.random() * opts.length)];
        if (opts.length > 1 && nx === n.prev) nx = opts[(opts.indexOf(nx) + 1) % opts.length];
        n.prev = nd; n.node = nx;
        if (!nd.cross && chance(0.22)) { n.st = 'idle'; n.t = 0; n.dur = rnd(2, 6); }
      }
      // stuck?
      n.stuck += dt; if (n.stuck > 2.5) { if (dist2(n.x, n.z, n.lx, n.lz) < 0.3) { n.node = n.prev || nearestNode(n.x, n.z); n.ox = rnd(-0.8, 0.8); n.oz = rnd(-0.8, 0.8); } n.lx = n.x; n.lz = n.z; n.stuck = 0; }
      // get out of the way of a fast player / cart
      if (d2p < 5 && (PL.cart ? Math.abs(PL.cartSpd) > 4 : false)) { startReaction(n, 'flee', XACTS.cart); n.dur = 2.5; }
      else if (d2p < 0.5 && PL.speed > 4 && n.sayT <= 0) { say(n, pick(LINES.bump), 1.2); }
    }
    else if (n.st === 'idle') { anim = 'idle'; if (n.t > n.dur) { n.st = 'walk'; } if (n.type === 'student' || n.type === 'youth') { anim = 'film'; R.phone.visible = true; face = 'neutral'; } }
    else if (n.st === 'stare') { anim = 'stare'; face = 'shock'; n.yaw = dampAng(n.yaw, toP, 7, dt); if (n.t > n.dur) endReaction(n); }
    else if (n.st === 'film') { anim = 'film'; face = 'smile'; n.yaw = dampAng(n.yaw, toP, 7, dt); if (near && chance(dt * 0.35)) SFX.shutter(volAt(n.x, n.z, 20) * 0.7); if (n.t > n.dur || d2p > 500) endReaction(n); }
    else if (n.st === 'laugh') { anim = 'nlaugh'; face = 'laugh'; n.yaw = dampAng(n.yaw, toP, 7, dt); if (n.t > n.dur) endReaction(n); }
    else if (n.st === 'clap') { anim = 'clap'; face = 'laugh'; n.yaw = dampAng(n.yaw, toP, 7, dt); if (n.t > n.dur) endReaction(n); }
    else if (n.st === 'call') { anim = 'call'; face = 'worry'; n.yaw = dampAng(n.yaw, toP + 0.8, 5, dt); if (n.t > n.dur) endReaction(n); }
    else if (n.st === 'ignore') { anim = 'walk'; s = n.ph; face = 'worry'; npcMove(n, n.node.x + n.ox, n.node.z + n.oz, n.spd * 1.7, dt, near); if (n.t > n.dur) { n.bored[n.rdef.id] = GAME.time + 10; n.st = 'walk'; } }
    else if (n.st === 'flee') {
      anim = 'flee'; s = n.ph; face = 'scared';
      var fd = npcMove(n, n.node.x + n.ox, n.node.z + n.oz, 5.2, dt, near);
      if (fd < 0.8) { var b = n.node, bd = dist2(b.x, b.z, PL.x, PL.z), bn = b; for (j = 0; j < b.e.length; j++) { var e = b.e[j], ed = dist2(e.x, e.z, PL.x, PL.z); if (ed > bd) { bd = ed; bn = e; } } if (bn === b) { n.t = n.dur + 1; } else { n.prev = b; n.node = bn; } }
      if (n.t > n.dur) { n.bored[n.rdef.id] = GAME.time + 14; n.cool = 4; n.st = 'walk'; }
    }
    else if (n.st === 'scold' || n.st === 'worry') {
      face = n.st === 'scold' ? 'angry' : 'worry'; var dd = Math.sqrt(d2p);
      if (dd > 2.2 && dd < 16 && Math.abs(PL.y - n.y) < 1.5) { npcMove(n, PL.x, PL.z, n.spd * 1.6, dt, true); anim = n.type === 'elder' ? 'oldwalk' : 'walk'; s = n.ph; }
      else { anim = n.st; n.yaw = dampAng(n.yaw, toP, 7, dt); if (n.st === 'scold' && near && chance(dt * 0.4)) SFX.grumble(volAt(n.x, n.z, 20) * 0.7); }
      if (n.t > n.dur) { endReaction(n); n.node = nearestNode(n.x, n.z); }
    }
    else if (n.st === 'join') {
      face = 'laugh'; anim = n.joinAnim; n.yaw = dampAng(n.yaw, PL.yaw, 5, dt);
      var cur = pa ? pa.anim : null;
      if (cur !== n.joinAnim || n.t > n.dur || d2p > 260) endReaction(n);
      else if (near && chance(dt * 0.8)) fxNotes(n.x, n.h + 0.2, n.z);
    }
    // push apart from the player a little
    if (d2p < 0.36 && !PL.hidden && Math.abs(PL.y - n.y) < 1.2) { var pd = Math.sqrt(d2p) || 0.01; n.x += (n.x - PL.x) / pd * (0.6 - pd) * 0.5; n.z += (n.z - PL.z) / pd * (0.6 - pd) * 0.5; }
    R.root.visible = d2p < 16900;
    if (R.root.visible) {
      R.root.position.set(n.x, n.y, n.z); R.root.rotation.y = n.yaw;
      if (d2p < 4900) { animPose(R, anim, anim === n.joinAnim && n.st === 'join' ? PL.t : n.at, s); rigFace(R, face); rigApply(R, dt, 12); }
    }
  }
  // separation between neighbours (cheap: only those close to the player matter visually)
  for (i = 0; i < NPCS.length; i++) { var a = NPCS[i]; if (a.st !== 'walk') continue; for (j = i + 1; j < NPCS.length; j++) { var c = NPCS[j], dx = c.x - a.x, dz = c.z - a.z, q = dx * dx + dz * dz; if (q < 0.49 && q > 1e-4) { var l = Math.sqrt(q), k = (0.7 - l) * 0.5 / l; a.x -= dx * k; a.z -= dz * k; if (c.st === 'walk') { c.x += dx * k; c.z += dz * k; } } } }
  updatePolice(dt);
}

// ---- police ----------------------------------------------------------------------------------------------
var COP_LINES = { see: ['ちょっと君！', 'そこの人、止まりなさい', '何をしているんだね'], chase: ['待ちなさーい！', '止まれー！', 'こらーっ！'], lost: ['見失った…', 'どこへ行った…？', '逃げ足だけは速いな…'], roof: ['降りてきなさい！', '危ないから降りなさい！'], idle: ['…異常なし', '平和だなあ'], back: ['本官は交番に戻る'] };
function onStarsUp(s) {
  if (s === 1) { toast('★ 警官が様子を見に来る', 'warn'); SFX.whistle(0.5); }
  else if (s === 2) { toast('★★ 追跡開始！ 逃げろ！', 'warn'); SFX.whistle(1); setSong('chase'); }
  else if (s === 3) { toast('★★★ 応援が来た！', 'warn'); SFX.whistle(1); SFX.siren(); }
  hudStars();
}
function onStarsCleared(before) {
  setSong('town'); hudStars();
  if (GAME.chased) { GAME.chased = false; SAVE.escapes++; addKP(300 * GAME.peakStars * comboMult(), '逃げ切った！'); zukan('escape'); SFX.success(); }
  else toast('警戒がとけた');
  GAME.peakStars = 0;
  for (var i = 0; i < POLICE.length; i++) if (POLICE[i].st !== 'off') { POLICE[i].st = 'return'; POLICE[i].sayT = 0; say(POLICE[i], pick(COP_LINES.lost)); }
}
function copActive(c) { return c.st !== 'off'; }
function updatePolice(dt) {
  var stars = GAME.stars, anySees = false, i;
  for (i = 0; i < POLICE.length; i++) {
    var c = POLICE[i], R = c.rig; c.t += dt; c.at += dt; if (c.sayT > 0) c.sayT -= dt;
    var need = stars >= (i === 0 ? 1 : 3);
    if (c.st === 'off') {
      if (need && GAME.mode === 'play') { c.st = 'go'; c.x = SPOT.koban.x + i * 1.4 - 0.7; c.z = SPOT.koban.z; c.y = 0; c.path = null; c.pathT = 0; c.lostT = 0; R.root.visible = true; R.snap = true; c.sayT = 0; }
      else continue;
    }
    var d2 = dist2(c.x, c.z, PL.x, PL.z), d = Math.sqrt(d2), anim = 'idle', s = 0, face = 'angry';
    c.sees = !PL.hidden && d < 24 && Math.abs(PL.y - c.y) < 12 && (d < 4 || clearLine(c.x, c.z, PL.x, PL.z));
    if (c.sees) { anySees = true; c.lostT = 0; GAME.lastSeenX = PL.x; GAME.lastSeenZ = PL.z; } else c.lostT += dt;
    if (c.st === 'return') {
      var hd = copGoto(c, SPOT.koban.x, SPOT.koban.z, 2.4, dt); anim = 'walk'; s = c.ph; face = 'neutral';
      if (need) c.st = 'go';
      else if (hd < 1.2) { c.st = 'off'; R.root.visible = false; continue; }
    } else {
      var chase = stars >= 2, spd = chase ? (stars >= 3 ? 6.0 : 5.6) : 2.7;
      var tx = c.sees || chase && c.lostT < 3 ? PL.x : (GAME.lastSeenX == null ? PL.x : GAME.lastSeenX), tz = c.sees || chase && c.lostT < 3 ? PL.z : (GAME.lastSeenZ == null ? PL.z : GAME.lastSeenZ);
      var up = PL.y - c.y > 1.3 && d < 3.5;
      if (chase) {
        GAME.chased = true;
        if (up) { anim = 'scold'; c.yaw = dampAng(c.yaw, Math.atan2(PL.x - c.x, PL.z - c.z), 8, dt); if (c.sayT <= 0) say(c, pick(COP_LINES.roof)); }
        else { copGoto(c, tx, tz, spd, dt); anim = 'run'; s = c.ph; if (c.sayT <= 0 && c.sees && chance(dt * 0.5)) { say(c, pick(COP_LINES.chase), 1.5); SFX.whistle(volAt(c.x, c.z, 40) * 0.7); } }
        if (c.sees && d < 1.25 && Math.abs(PL.y - c.y) < 1.4 && !PL.script && GAME.mode === 'play') { startTalk(c); return; }
      } else { // ★1: come and watch
        if (d > 5 || !c.sees) { var gd = copGoto(c, tx, tz, spd, dt); anim = 'walk'; s = c.ph; if (gd < 1.5 && !c.sees) { anim = 'idle'; c.yaw += dt * 1.2; } }
        else { anim = 'stare'; c.yaw = dampAng(c.yaw, Math.atan2(PL.x - c.x, PL.z - c.z), 6, dt); }
        if (c.sees && d < 14 && PL.kik && PL.kik.kps) { addSus(dt * 9); if (c.sayT <= 0) { say(c, pick(COP_LINES.see)); SFX.whistle(volAt(c.x, c.z, 30) * 0.5); } }
      }
    }
    R.root.position.set(c.x, c.y, c.z); R.root.rotation.y = c.yaw;
    animPose(R, anim, c.at, s); rigFace(R, face); rigApply(R, dt, 14);
  }
  // suspicion over time
  if (GAME.mode !== 'play') return;
  var odd = PL.kik && PL.kik.kps && KIK.watch > 0;
  if (stars >= 2) { if (anySees) addSus(dt * 1.5); else addSus(-dt * (PL.hidden ? 9 : 5)); }
  else if (!odd && !anySees) addSus(-dt * (PL.hidden ? 5 : 1.6));
  else if (!odd && anySees && stars === 1) addSus(-dt * 0.8);
}
// walk toward a point: straight if nothing is in the way, otherwise along the waypoint graph
function copGoto(c, tx, tz, spd, dt) {
  var d = Math.sqrt(dist2(c.x, c.z, tx, tz));
  c.pathT -= dt;
  if (c.pathT <= 0) {
    c.pathT = 0.4;
    if (d < 30 && clearLine(c.x, c.z, tx, tz)) c.path = null;
    else { var a = nearestNode(c.x, c.z), b = nearestNode(tx, tz); c.path = bfsPath(a, b); if (c.path.length > 1 && dist2(c.x, c.z, c.path[1].x, c.path[1].z) < dist2(c.path[0].x, c.path[0].z, c.path[1].x, c.path[1].z)) c.path.shift(); }
  }
  if (c.path && c.path.length) { var nd = c.path[0]; if (dist2(c.x, c.z, nd.x, nd.z) < 1.2 && c.path.length > 1) { c.path.shift(); nd = c.path[0]; } if (c.path.length === 1 && dist2(c.x, c.z, nd.x, nd.z) < 1.2) npcMove(c, tx, tz, spd, dt, true); else npcMove(c, nd.x, nd.z, spd, dt, true); }
  else npcMove(c, tx, tz, spd, dt, true);
  return d;
}
