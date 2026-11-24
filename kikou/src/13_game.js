// ---- game flow: title → day → (police talk) → evening result ------------------------------
var GAME = {
  mode: 'boot', free: false, day: 1, time: 0, dayLen: 300, kp: 0, combo: 0, comboT: 0, maxCombo: 0, sus: 0, stars: 0, peakStars: 0, chased: false,
  stats: null, newZukan: [], rankUps: [], seenActs: {}, bells: 0, arrests: 0, excuses: 0, lastSeenX: null, lastSeenZ: null, tips: {}, chimed: false, prevMode: null, titleT: 0
};
function newStats() { return { byAct: {}, byZone: {}, maxWatch: 0, filmed: 0, fled: 0, joined: 0, reacted: 0, maxFilm: 0, maxJoin: 0 }; }

function toTitle(bank) {
  if (bank && (GAME.mode === 'pause' || GAME.mode === 'play') && GAME.kp > 0) { SAVE.totalKP += Math.floor(GAME.kp); if (GAME.maxCombo > SAVE.bestCombo) SAVE.bestCombo = GAME.maxCombo; writeSave(); }
  GAME.mode = 'title'; GAME.kp = 0; GAME.sus = 0; GAME.stars = 0; GAME.combo = 0; GAME.titleT = 0; GAME.stats = newStats();
  INPUT.enabled = false; releaseStick(); try { if (document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
  HUD.root.classList.add('off'); fadeTo(false);
  resetNPCs(); resetProps(); resetCars(); resetPigeons(); resetPlayer(0, 15, 0); PL.item = null; PL.leekMesh.visible = false;
  for (var i = 0; i < BUBS.length; i++) BUBS[i].t = 0;
  TIMERS.length = 0; setSong('title'); refreshTitle(); showScreen('title');
}
function startGame(free) { GAME.free = !!free; if (!SAVE.tutDone) showHow(); else { showScreen(null); beginDay(); } }
function beginDay() {
  var G = GAME; G.day = SAVE.days + 1; G.time = 0; G.kp = 0; G.combo = 0; G.comboT = 0; G.maxCombo = 0; G.sus = 0; G.stars = 0; G.peakStars = 0; G.chased = false;
  G.stats = newStats(); G.newZukan = []; G.rankUps = []; G.seenActs = {}; G.bells = 0; G.arrests = 0; G.excuses = 0; G.lastSeenX = G.lastSeenZ = null; G.chimed = false; G.tipT = 0;
  FRESH = {}; KIK.cur = null; KIK.lastId = null; KIK.popAcc = 0; TIMERS.length = 0;
  resetNPCs(); resetProps(); resetCars(); resetPigeons();
  resetPlayer(0, 39.5, PI); PL.item = null; PL.leekMesh.visible = false; PL.bridgeDist = 0; PL.cartDist = 0; PL.surfT = 0;
  G.mode = 'play'; INPUT.enabled = true; clearPressed();
  HUD.root.classList.remove('off'); buildActBar(); hudStars(); KP_SHOWN = -1; HINT_T = 0; fadeTo(false);
  setSong('town'); showScreen(null);
  showBanner(G.free ? 'フリーモード' : G.day + '日目', '奇行開始！', G.free ? '時間無制限。好きなだけどうぞ。' : '夕方のチャイムまでに、できるだけ目立とう');
  SFX.success();
}
function pauseGame(silent) {
  if (GAME.mode !== 'play') return;
  GAME.mode = 'pause'; INPUT.enabled = false; releaseStick(); try { if (document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
  if (!silent) { SFX.back(); HUD.pEnd.style.display = GAME.free ? 'none' : 'flex'; showScreen('pause'); }
}
function resumeGame(silent) { if (GAME.mode !== 'pause') return; GAME.mode = 'play'; INPUT.enabled = true; clearPressed(); showScreen(null); }

// ---- police questioning -------------------------------------------------------------------------
var EXCUSES = [
  ['「体操です」', 0.45, '「……体操か。ならばよし」', '「あんな体操があるか！」'],
  ['「映画の撮影です」', 0.4, '「カメラは…まあいい、がんばりたまえ」', '「カメラがどこにもないじゃないか」'],
  ['「前衛芸術です」', 0.55, '「芸術…本官にはわからんが、深いな」', '「芸術なら何をしてもいいわけではない！」'],
  ['「罰ゲームです」', 0.6, '「友人は選びなさい。行ってよし」', '「では友人も呼びなさい。署で」'],
  ['「町おこしです」', 0.5, '「なるほど、ご苦労さまです」', '「町が沈むわ！」'],
  ['「健康法です」', 0.5, '「本官も腰が悪くてな…効くのかね？」', '「見ている側の健康に悪い！」'],
  ['「これが普通ですが？」', 0.25, '「……そうか、本官が古いのか…」', '「普通ではない。断じて」'],
  ['「妖精が見えるんです」', 0.12, '「……実は本官にも見える」', '「署でゆっくり聞こう」'],
  ['「（無言で踊る）」', 0.2, '「……（つられて踊る）……はっ、行ってよし！」', '「公務執行妨害ダンスだな」'],
  ['「本官のモノマネです」', 0.15, '「似ている…！ 本官はそんな動きを…？」', '「侮辱罪を知っているかね」'],
  ['「道に迷いました」', 0.35, '「匍匐で迷う者があるか…まあ、気をつけて」', '「人生に迷っているようだな」'],
  ['「研究です」', 0.4, '「学問の自由は尊重しよう」', '「何のだね。何の」']
];
function startTalk(cop) {
  if (GAME.mode !== 'play') return;
  if (PL.act) stopAct(); if (PL.ctx) endCtx(true); if (PL.cart) leaveCart(false);
  GAME.mode = 'talk'; INPUT.enabled = false; releaseStick(); try { if (document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
  PL.yaw = Math.atan2(cop.x - PL.x, cop.z - PL.z); cop.yaw = PL.yaw + PI;
  animPose(cop.rig, 'grab', 0, 0); rigApply(cop.rig, 1); cop.rig.root.rotation.y = cop.yaw; animPose(PL.rig, 'cower', 0, 0); rigFace(PL.rig, 'worry'); rigApply(PL.rig, 1); PL.rig.root.rotation.set(0, PL.yaw, 0);
  SFX.whistle(1); SAVE.talks++;
  HUD.talkTop.innerHTML = '<i>👮</i><div><b>職務質問</b><br>「ちょっと君。今のは一体、何をしていたのかね？」</div>';
  HUD.talkBody.innerHTML = '';
  var pool = EXCUSES.slice(), opts = []; while (opts.length < 3) opts.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  opts.forEach(function (o) { bigBtn(HUD.talkBody, o[0], '', function () { resolveTalk(o, cop); }); });
  showScreen('talk');
}
function resolveTalk(o, cop) {
  var bonus = PL.hat === 'none' ? 0 : -0.05, ok = Math.random() < o[1] + bonus + Math.min(0.15, curRank() * 0.02), stars = Math.max(GAME.stars, 2);
  HUD.talkBody.innerHTML = '';
  if (ok) {
    SFX.success(); HUD.talkTop.innerHTML = '<i>👮</i><div><b>言い訳成功！</b><br>' + o[2] + '</div>';
    bigBtn(HUD.talkBody, '失礼します（ダッシュ）', 'g', function () {
      GAME.mode = 'play'; GAME.chased = false; GAME.excuses++; addSus(-200); addKP(200 * stars, '言い訳成功！'); zukan('excuse'); INPUT.enabled = true; clearPressed(); showScreen(null);
      for (var i = 0; i < POLICE.length; i++) if (POLICE[i].st !== 'off') { POLICE[i].st = 'return'; POLICE[i].sayT = 0; }
      say(cop, '気をつけて帰りなさい');
    });
  } else {
    SFX.fail(); HUD.talkTop.innerHTML = '<i>👮</i><div><b>言い訳失敗…</b><br>' + o[3] + '</div>';
    bigBtn(HUD.talkBody, '連行される', 'r', function () {
      showScreen(null); fadeTo(true); SAVE.arrests++; GAME.arrests++; writeSave();
      setTimeout(function () {
        var lost = Math.floor(GAME.kp * 0.15); GAME.kp -= lost; GAME.chased = false; GAME.mode = 'play'; addSus(-200);
        if (!GAME.free) GAME.time = Math.min(GAME.dayLen - 25, GAME.time + 20);
        for (var i = 0; i < POLICE.length; i++) { POLICE[i].st = 'off'; POLICE[i].rig.root.visible = false; }
        resetPlayer(SPOT.koban.x, SPOT.koban.z + 1.4, PI); stunPlayer(0.8, 'bow');
        INPUT.enabled = true; clearPressed(); fadeTo(false);
        toast('👮 交番でみっちり説教された（−' + fmt(lost) + 'KP）', 'warn');
        if (SAVE.arrests >= 3) zukan('regular');
      }, 700);
    });
  }
}

// ---- end of the day ------------------------------------------------------------------------------------
function topKey(o) { var b = null, v = 0; for (var k in o) if (o[k] > v) { v = o[k]; b = k; } return b; }
function makeHeadline() {
  var s = GAME.stats, a = topKey(s.byAct), z = topKey(s.byZone), kp = GAME.kp;
  if (kp < 150 || !a) return { hl: '本日の奇行町、異常なし', sb: '町は平和そのものだった。なお、駅前では会社員の男性（普通）が散歩する姿が見られた。' };
  var A = ACT_BY_ID[a].name, Z = ZONES[z] || '町内';
  var hl = pick(['【速報】' + Z + 'に「' + A + '」男あらわる', Z + 'で謎の「' + A + '」　目撃者' + Math.max(s.maxWatch, 1) + '人', 'またか　「' + A + '」の会社員、' + Z + 'を騒がす', '「' + A + '」止まらず　' + Z + '一時騒然']);
  var sb = [];
  if (s.maxJoin >= 3) sb.push('つられて' + s.maxJoin + '人が参加し、現場は一時お祭り騒ぎに。');
  if (s.filmed >= 6) sb.push('動画はSNSで拡散され、「#奇行町」がトレンド入りした。');
  if (s.fled >= 6) sb.push('逃げ出した住民は「夢に出そう」と語った。');
  if (GAME.arrests > 0) sb.push('男は交番で「前衛芸術です」などと供述しているという。');
  else if (GAME.excuses > 0) sb.push('駆けつけた警官は、なぜか納得して帰ったという。');
  if (GAME.maxCombo >= 6) sb.push('専門家は「切れ目のない連続奇行。相当な手練れ」と分析する。');
  if (!sb.length) sb.push(pick(['警察は「害はないが、理解もできない」とコメントしている。', '近所の住民は「最近の会社員は大変なのね」と話した。', '町役場は「観光資源になるか検討したい」としている。']));
  return { hl: hl, sb: sb.slice(0, 2).join('') };
}
function endDay() {
  if (GAME.mode !== 'play' && GAME.mode !== 'pause') return;
  if (PL.act) stopAct(); if (PL.cart) leaveCart(false);
  GAME.mode = 'result'; INPUT.enabled = false; releaseStick(); try { if (document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
  var kp = Math.floor(GAME.kp), before = SAVE.totalKP, r0 = rankOf(before);
  SAVE.totalKP += kp; if (!GAME.free) SAVE.days++; if (kp > SAVE.bestDay) SAVE.bestDay = kp; if (GAME.maxCombo > SAVE.bestCombo) SAVE.bestCombo = GAME.maxCombo;
  var best = kp >= SAVE.bestDay && kp > 0; writeSave();
  var r1 = rankOf(SAVE.totalKP), nx = RANKS[r1 + 1], s = GAME.stats, H = makeHeadline();
  var pct = nx ? clamp((SAVE.totalKP - RANKS[r1].kp) / (nx.kp - RANKS[r1].kp) * 100, 0, 100) : 100;
  var zl = ''; for (var i = 0; i < GAME.newZukan.length; i++) zl += '<div class="kk-z done"><div class="ic">✔</div><div><div class="nm">' + ZUKAN_BY_ID[GAME.newZukan[i]].name + '</div><div class="ht">' + ZUKAN_BY_ID[GAME.newZukan[i]].hint + '</div></div></div>';
  HUD.resBody.innerHTML =
    '<div class="kk-news"><div class="hd"><b class="kk-f">奇行町新聞</b><span>' + (GAME.free ? 'フリーモード号外' : '第' + GAME.day + '号　夕刊') + '</span></div><div class="hl kk-f">' + H.hl + '</div><div class="sb">' + H.sb + '</div></div>' +
    '<div class="kk-tot kk-f">' + fmt(kp) + '<small> KP' + (best ? '　🏆 自己ベスト！' : '') + '</small></div>' +
    '<div class="kk-st"><div>最大コンボ<b>' + GAME.maxCombo + '</b></div><div>最大の観客<b>' + s.maxWatch + '人</b></div><div>撮影された<b>' + s.filmed + '回</b></div><div>逃げられた<b>' + s.fled + '回</b></div><div>つられた人<b>' + s.joined + '人</b></div><div>連行<b>' + GAME.arrests + '回</b></div></div>' +
    '<div style="font-size:13px;text-align:left;margin-top:6px">ランク：<b class="kk-f" style="font-size:17px">' + RANKS[r1].name + '</b>' + (r1 > r0 ? '　<span style="color:#c0452c">▲ランクアップ！</span>' : '') + '</div>' +
    '<div class="kk-rb"><i style="width:0%"></i></div><div style="font-size:11px;text-align:right;font-weight:500">' + (nx ? 'つぎの「' + nx.name + '」まで あと ' + fmt(nx.kp - SAVE.totalKP) + ' KP' : '最高ランク到達！') + '　（通算 ' + fmt(SAVE.totalKP) + '）</div>' +
    (zl ? '<div style="font-size:13px;text-align:left;margin-top:8px"><b>📖 今日うめた図鑑</b></div>' + zl : '');
  HUD.resBody.scrollTop = 0; HUD.resBtns.innerHTML = '';
  bigBtn(HUD.resBtns, GAME.free ? '▶ もう一度' : '▶ 次の日へ', 'y', function () { beginDay(); });
  bigBtn(HUD.resBtns, '🏠 タイトルへ', '', function () { toTitle(false); });
  HUD.root.classList.add('off'); showScreen('result'); setSong('result'); SFX.fanfare();
  setTimeout(function () { var b = HUD.resBody.querySelector('.kk-rb i'); if (b) b.style.width = pct + '%'; }, 80);
}

// ---- first-day tips ----------------------------------------------------------------------------------------
var TIPS = [
  ['start', function () { return GAME.time > 2.5; }, '🤪 下の奇行ボタンをタップしてみよう'],
  ['alone', function () { return KIK.cur && KIK.t > 3 && KIK.watch === 0 && KIK.cur.kps; }, '👁 人のいる所でやるとKPがぐんと増える'],
  ['combo', function () { return GAME.kp > 150 && GAME.combo < 2; }, '🔁 見られているうちに別の奇行へ → コンボ！'],
  ['stale', function () { return KIK.cur && freshOf(KIK.cur.id) < 0.45; }, '😐 同じ奇行は飽きられる（ボタン下の緑ゲージ）'],
  ['star', function () { return GAME.stars >= 1; }, '🚨 通報された！おとなしくするか、隠れよう'],
  ['spots', function () { return GAME.time > 70; }, '📖 噴水・神社・公園・ゴミ箱…町のものも調べてみよう'],
  ['booth', function () { return GAME.time > 130 && curRank() >= 1; }, '☎ 駅前の電話ボックスで かぶりもの を変えられる']
];
function updateTips(dt) {
  GAME.tipT -= dt; if (GAME.tipT > 0) return; GAME.tipT = 1;
  if (SAVE.days > 1) return;
  for (var i = 0; i < TIPS.length; i++) { var t = TIPS[i]; if (!GAME.tips[t[0]] && t[1]()) { GAME.tips[t[0]] = 1; toast(t[2]); GAME.tipT = 6; return; } }
}

// ---- per-frame game update ---------------------------------------------------------------------------------
function updateGame(dt) {
  var G = GAME;
  if (G.mode === 'play') {
    if (consume('pause')) { pauseGame(); return; }
    if (!G.free) {
      G.time += dt;
      if (!G.chimed && G.time > G.dayLen - 22) { G.chimed = true; SFX.chime(); toast('🌇 夕方のチャイムだ。そろそろ帰る時間…'); }
      if (G.time >= G.dayLen) { endDay(); return; }
      setTimeOfDay(G.time / G.dayLen);
    } else { G.time += dt; setTimeOfDay(0.5 - 0.5 * Math.cos(G.time / 240)); }
    updateTimers(dt);
    updatePlayer(dt); kikouUpdate(dt); updateNPCs(dt); updateProps(dt); updateCars(dt); updatePigeons(dt); updateFx(dt); updateWorldFx(dt, G.time);
    updateTips(dt); updateHUD(dt);
    if (PL.act && PL.act.id === 'dance' && chance(dt * 5)) fxNotes(PL.x, PL.y + 2, PL.z);
    if (dist2(PL.x, PL.z, 0, 24) < 2500 && chance(dt * 30)) fxPart(rnd(-0.2, 0.2), 3.1, 24 + rnd(-0.2, 0.2), rnd(-1.3, 1.3), rnd(2, 3.5), rnd(-1.3, 1.3), 0xdff4ff, 0.9, 9);
  } else if (G.mode === 'title') {
    G.titleT += dt; G.time += dt; setTimeOfDay(0.35);
    var a = G.titleT * 0.12 + 0.6, cam = RENDER.camera, portrait = RENDER.w < RENDER.h, d = portrait ? 9.5 : 7.5;
    PL.x = 0; PL.z = 15; PL.y = 0; PL.kik = null; PL.speed = 0; PL.t += dt;
    var cyc = ['dance', 'hop', 'dogeza', 'dance', 'tpose', 'laugh'][Math.floor(G.titleT / 4.5) % 6];
    animPose(PL.rig, cyc, PL.t, 0); rigFace(PL.rig, 'derp'); rigApply(PL.rig, dt, 10); PL.rig.root.position.set(0, 0, 15); PL.rig.root.rotation.set(0, a + PI * 0.9, 0); PL.rig.blob.visible = !RENDER.shadows;
    cam.position.set(Math.sin(a) * d, portrait ? 2.4 : 2.2, 15 + Math.cos(a) * d); cam.lookAt(0, portrait ? 1.15 : 1.3, 15); updateSun(0, 15);
    PL.camYaw = a + PI; updateNPCs(dt); updateCars(dt); updatePigeons(dt); updateFx(dt); updateWorldFx(dt, G.time); updateBubbles(dt);
    if (chance(dt * 30)) fxPart(rnd(-0.2, 0.2), 3.1, 24 + rnd(-0.2, 0.2), rnd(-1.3, 1.3), rnd(2, 3.5), rnd(-1.3, 1.3), 0xdff4ff, 0.9, 9);
  } else if (G.mode === 'pause') { if (consume('pause')) { if (SCR.pause.classList.contains('show')) resumeGame(); } }
  else if (G.mode === 'result') { updateFx(dt); }
  if (G.mode !== 'play') clearPressed();
}
