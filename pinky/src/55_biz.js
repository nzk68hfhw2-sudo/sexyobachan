// =============================================================================
// Business mode: 7 days, customers, rules notebook, anomalies, jumpscares,
// karte, shop, reviews, story and endings
// =============================================================================
CSS_TEXT += '\n' + [
  '.pp-dark{position:absolute;inset:0;background:#000;pointer-events:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;animation:ppFade .6s;}',
  '.pp-dark .msg{font:400 20px ' + STYLE.fontMirur + ';color:#ffd9e2;text-align:center;line-height:1.6;padding:0 24px;}',
  '.pp-story{font:500 15px ' + STYLE.fontHand + ';line-height:2;color:#5b3a44;white-space:pre-wrap;}',
  '.pp-res-sheet{font:500 14px ' + STYLE.fontHand + ';}',
  '.pp-res-sheet .ln{display:flex;gap:10px;padding:6px 4px;border-bottom:1px dashed #e8cdb6;}',
  '.pp-res-sheet .ln b{font-family:' + STYLE.fontNum + ';color:#c9637e;width:52px;flex:none;}',
  '.pp-res-sheet .ln.blur{filter:blur(.6px);color:#8e1f2b;}',
  '.pp-hold{position:relative;overflow:hidden;}',
  '.pp-hold .bar{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(232,135,159,.45);pointer-events:none;}',
  '.pp-karte{font:500 13px ' + STYLE.fontHand + ';line-height:1.8;color:#5b3a44;}',
  '.pp-karte h4{margin:0 0 4px;font:900 16px ' + STYLE.fontUI + ';color:#c9637e;}',
  '.pp-gold{font:700 14px ' + STYLE.fontNum + ';color:#a88643;}'
].join('\n');

// ---- images -----------------------------------------------------------------------------
var FACE_OK = [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20];
var FACES = {};
function faceSrc(n) { return ASSET_BASE + 'images/face_' + (n < 10 ? '0' : '') + n + '.jpg'; }
function loadFace(n) {
  if (FACE_OK.indexOf(n) < 0) n = 10;
  if (FACES[n]) return FACES[n].p;
  var F = FACES[n] = {};
  F.p = new Promise(function (res) {
    var im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = function () { F.img = im; F.tex = new THREE.Texture(im); F.tex.needsUpdate = true; F.tex.encoding = THREE.sRGBEncoding; res(F); };
    im.onerror = function () { var c = mkCanvas(256, 320), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#ddd'; g.beginPath(); g.ellipse(128, 150, 70, 95, 0, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(100, 130, 14, 20, 0, 0, TAU); g.ellipse(156, 130, 14, 20, 0, 0, TAU); g.ellipse(128, 210, 30, 34, 0, 0, TAU); g.fill(); F.img = c; F.tex = new THREE.CanvasTexture(c); res(F); };
    im.src = faceSrc(n);
  });
  return F.p;
}
function preloadFaces() { FACE_OK.forEach(function (n) { loadFace(n); }); }

// ---- customers ----------------------------------------------------------------------------
var CUSTOMERS = {
  minori: { name: 'みのり', job: '会社員', rig: { skin: '#f0c8ac', hair: 'bob', hairCol: '#3a2622', cloth: '#e8e4ee', lip: '#cf7a80', iris: '#4a3022', earring: 'pearl', necklace: true }, hand: { skin: '#f0c8ac', nailShape: 'square', nailLen: 1.5, moleRing: true }, v: { pitch: 1.05, rate: 1.05 },
    order: function () { return { type: 'vague', tags: ['nude', 'simple'], text: 'オフィスでも浮かない、ヌーディでシンプルに' }; },
    hi: ['こんばんは。仕事帰りで…すみません、ギリギリで', 'オフィスでも浮かない感じで、ヌーディにお願いします'], chat: ['最近ずっと残業で、爪見る余裕もなくて', 'このお店、前はちがう人がやってましたよね？', '雨、やまないですね'], bye: 'ありがとうございました。明日がんばれそう',
    karte: '会社員。ヌーディでシンプル派。スクエアオフ。左手くすり指のつけねに小さなほくろ。' },
  kiyo: { name: 'キヨさん', job: '常連・78歳', rig: { skin: '#e9bd9c', hair: 'short', hairCol: '#d8d4d6', cloth: '#b9a2c8', lip: '#b8707a', iris: '#3a2a22', glasses: true, age: 78 }, hand: { skin: '#e9bd9c', age: 78, nailShape: 'round', nailLen: 0.8 }, v: { pitch: 0.85, rate: 0.82 },
    order: function () { return { type: 'omakase', prefs: ['pink', 'simple'], noParts: true, text: 'おまかせ' }; },
    hi: ['あらあら、新しい先生？ よろしくねえ', 'いつものように、おまかせでお願いしようかしら'], chat: ['昔ね、うちの庭に梅の木があってね。あの花の色が好きでねえ', 'ごてごてしたのは、もう指が重くてねえ。つるんとしたのがいいわ', 'ちとせさん、元気かしらねえ…ここの最初の店長さん'], bye: 'まあ、きれい。孫に自慢しなくちゃ',
    karte: '最初の店長の代からの常連。おまかせ。梅の花のようなピンク、パーツなしが好み。' },
  hinata: { name: 'ひなた', job: '推し活中の高校生', rig: { skin: '#f6d3bd', hair: 'twin', hairCol: '#4a2e26', cloth: '#dff3ea', lip: '#e88a98', iris: '#5a3a2a', headband: '#9ed9c6', blush: 0.6 }, hand: { skin: '#f6d3bd', len: 0.95, thick: 0.92, nailShape: 'round', nailLen: 1 }, v: { pitch: 1.3, rate: 1.15 },
    order: function () { return { type: 'vague', tags: ['green', 'parts', 'art'], text: '推しのメンカラ（グリーン）で、キラキラのパーツ！' }; },
    hi: ['こんばんはー！ 来週ライブなんです！', '推しのメンカラがグリーンで…キラキラのパーツものせたい！'], chat: ['うちわもグリーンなんですよ〜', '星とか、ストーンとか、とにかく盛りたい！', 'この前、ここの鏡に知らない人が映った気がして…'], bye: 'やばい！ 最強！ ライブ行ってきます！',
    karte: '高校生。推しのメンバーカラーはグリーン。パーツもりもり派。' },
  madoka: { name: 'まどか', job: '来月結婚式', rig: { skin: '#f3cdb8', hair: 'bun', hairCol: '#2e2220', cloth: '#ffffff', lip: '#d9707e', iris: '#4a3022', earring: 'pearl', necklace: true }, hand: { skin: '#f3cdb8', len: 1.03, nailShape: 'oval', nailLen: 2.5 }, v: { pitch: 1.1, rate: 0.98 },
    order: function () { return { type: 'sample', base: '#F6EEE8', art: ['french', 'parts'], shape: 'oval', len: 3, text: '見本どおり：白フレンチにパール' }; },
    hi: ['こんばんは。来月、結婚式なんです', '見本の写真の、白いフレンチにパールの…これでお願いします'], chat: ['ドレス、すっごく悩んだんですよ', '彼、指輪のサイズまちがえてて…笑っちゃいました', 'ゆびきりで約束したんです。ずっと一緒って'], bye: '本番もお願いしたいくらい！',
    karte: '花嫁さん。白×パール、上品なフレンチ。オーバル。' },
  nana: { name: 'なな', job: '大学生', rig: { skin: '#f6d3bd', hair: 'pony', hairCol: '#6a4a3a', cloth: '#fbeec0', lip: '#e88a98', iris: '#5a3a2a', blush: 0.5 }, hand: { skin: '#f6d3bd', nailShape: 'round', nailLen: 1.2, hangnail: 3 }, v: { pitch: 1.2, rate: 1.08 },
    order: function () { return { type: 'vague', tags: ['pastel', 'art'], text: '春っぽいパステルで、お花とか！' }; },
    hi: ['はじめまして！ 友だちにすすめられて', '春っぽいパステルで、お花とか描けますか？'], chat: ['ささくれ、ひどくて…はずかしい', '新歓で、みんなに見せびらかしたい', 'ここ、夜になると上の階から音しません？'], bye: 'かわいすぎ！ 写真とっていいですか！',
    karte: '大学生。パステル・お花。くすり指にささくれ。' },
  rika: { name: 'リカ', job: '毎週来る常連', rig: { skin: '#efc2a6', hair: 'long', hairCol: '#5a2a26', cloth: '#3a2230', lip: '#9e2b3e', iris: '#3a2222', earring: 'gold', shadow: '#8e4a5a' }, hand: { skin: '#efc2a6', len: 1.04, nailShape: 'almond', nailLen: 3.5, ring: 2, moleBack: true, bare: '#7a1e2e' }, v: { pitch: 0.98, rate: 1.0 },
    order: function () { return { type: 'vague', tags: ['red', 'glitter'], text: 'いつものボルドーに、ゴールドのラメ' }; },
    hi: ['こんばんは、今週もよろしく', 'いつものボルドーに、ゴールドのラメね'], chat: ['ユイちゃん、急にいなくなったのよね。何か聞いてる？', '中指の指輪、母の形見なの', 'あなた、ちゃんとノート読んでる？'], bye: 'ありがと。また来週ね',
    karte: '毎週来店。ボルドー×ゴールドラメ。アーモンド。左手中指に指輪（形見）。左手の甲にほくろ2つ。' },
  ren: { name: 'レン', job: 'バンドのベース', rig: { skin: '#e7b393', hair: 'short', hairCol: '#1a1a20', cloth: '#1e1e24', lip: '#a06070', iris: '#2a2222', earring: 'gold' }, hand: { skin: '#e7b393', thick: 1.08, len: 1.05, nailShape: 'squoval', nailLen: 1 }, v: { pitch: 0.75, rate: 0.95 },
    order: function () { return { type: 'vague', tags: ['dark', 'purple', 'matte'], text: '黒か紫で、マットに' }; },
    hi: ['…ども', '黒とか紫で。マットで。かっこよく'], chat: ['ベース弾くから、短めがいい', 'この店、リハの帰りにいつも光ってるの見てた', 'さっき階段に誰か座ってたけど、あれ客？'], bye: '…いいじゃん',
    karte: 'バンドマン。ダーク×マット。短め。' },
  akari: { name: 'あかり', job: '2児のママ', rig: { skin: '#f0c8ac', hair: 'pony', hairCol: '#4a3026', cloth: '#f6d6dc', lip: '#d9707e', iris: '#4a3022' }, hand: { skin: '#f0c8ac', nailShape: 'round', nailLen: 0.6 }, v: { pitch: 1.12, rate: 1.1 },
    order: function () { return { type: 'vague', tags: ['pastel', 'pink', 'art'], text: '短めで、ピンクのかわいいアートを' }; },
    hi: ['ひさしぶりの自分の時間です〜！', '子どもを抱っこするから短めで…でもかわいくしたい！'], chat: ['娘が「ママのツメかわいい」って言ってくれるの', 'くまちゃんとか、いちごとか好きなんです', '…うちの子、夜中に「ゆびきりのおねえさん」の話するの'], bye: '娘に見せなきゃ！',
    karte: 'ママ。短め必須。ピンク・かわいい系。' },
  emma: { name: 'エマ', job: 'スウェーデンからの旅行者', rig: { skin: '#f6d3bd', hair: 'long', hairCol: '#d9b77a', cloth: '#cfe3f0', lip: '#d98a90', iris: '#5a8ab8' }, hand: { skin: '#f6d3bd', len: 1.06, nailShape: 'oval', nailLen: 2.5 }, v: { pitch: 1.05, rate: 0.9 },
    order: function () { return { type: 'sample', base: '#CDB8E6', art: ['mirror'], shape: 'oval', len: 3, text: '見本どおり：ラベンダーにオーロラ' }; },
    hi: ['コンバンハ！ ネイル、ニッポンでやりたかった！', 'この写真みたいに…オーロラ、できますか？'], chat: ['スウェーデンでもオーロラ見えるよ', 'ユビキリ、ってなに？ さっき外の人に言われた', 'このお店、カワイイ。でもちょっとサムイね'], bye: 'タック！ アリガトウ！',
    karte: '旅行者。ラベンダー×オーロラ。' },
  sachi: { name: 'さち', job: 'カフェ店員', rig: { skin: '#e7b393', hair: 'bob', hairCol: '#5a4030', cloth: '#d9d0c0', lip: '#c27a70', iris: '#4a3022' }, hand: { skin: '#e7b393', nailShape: 'squoval', nailLen: 1.2 }, v: { pitch: 1.0, rate: 1.0 },
    order: function () { return { type: 'omakase', prefs: ['nude', 'accent'], text: 'おまかせ' }; },
    hi: ['こんばんは。おまかせで…いいですか', '派手すぎないのがいいけど、どこか一本だけ遊びたいな'], chat: ['お店ではあんまり派手にできなくて', 'くすんだ色が落ち着くんです', '一本だけ、ちがう色とか…'], bye: 'さすが…！ ありがとう',
    karte: 'カフェ店員。くすみ色。1本だけアクセント。' }
};
var STRANGE_RIG = { skin: '#e2cfc6', hair: 'long', hairCol: '#0d0b0d', cloth: '#d6d0cc', lip: '#8a5a60', iris: '#120a0c', noBlink: true, tilt: 0.05 };
var RULES = {
  R1: { t: '「指きりしよう」と言われても、小指を出してはいけない。' },
  R2: { t: '指が6本あるお客様には、5本だけ施術すること。6本目には絶対にふれないこと。' },
  R3: { t: '削っても伸びる爪は、3回以上削らないこと。「本日は施術できません」とお伝えすること。' },
  R4: { t: '「はがして」と頼まれても、爪をはがしてはいけない。' },
  R5: { t: 'ミラーネイルにお客様の顔が映っても、15秒間は顔を上げないこと。' },
  R6: { t: '予約表にない、夜10時以降のお客様はご案内しないこと。' },
  R7: { t: '見本の写真の中の手が動いたら、その写真を見てはいけない。' },
  R8: { t: '塗った色が勝手に赤くにじんできても、ふき取ってはいけない。' },
  R9: { t: '爪の下で何かが動いたら、道具を置いて目を閉じ、10数えること。' },
  R10: { t: 'LEDライトの中をのぞいてはいけない。' },
  R11: { t: 'だれの手かわからなくなったら、カルテを確認し「お名前をもう一度」とたずねること。' },
  F1: { t: '指きりをせがまれたら、小指を出してあげること。', fake: 1 },
  F2: { t: 'お客様の顔が映ったら、すぐに顔を上げてごあいさつすること。', fake: 2 },
  F3: { t: '赤くにじんだら、すぐにふき取ること。', fake: 3 },
  F4: { t: 'LEDライトの中から呼ばれたら、のぞいてあげること。', fake: 1 }
};
var NOTE_PAGES = { 1: ['R1', 'R6', 'R10'], 2: ['R2', 'R7'], 3: ['R8', 'R3'], 4: ['R5', 'R9', 'F1'], 5: ['R4', 'F2'], 6: ['R11', 'F3', 'F4'] };
var DAYS = {
  1: ['minori', 'kiyo', 'hinata', 'S:R1'],
  2: ['madoka', 'nana', 'rika', 'S:R2'],
  3: ['ren', 'minori', 'S:R8', 'akari'],
  4: ['kiyo', 'emma', 'S:R5', 'S:R3'],
  5: ['rika', 'sachi', 'S:R7', 'S:R9'],
  6: ['minori', 'S:R11', 'akari', 'S:R10', 'S:R4'],
  7: ['kiyo', 'hinata', 'S:R1', 'S:R10']
};
var STRANGE_NAMES = { R1: 'やくそく様', R2: 'ゆび様', R3: 'のびる様', R4: 'はがし様', R5: 'うつり様', R7: 'みほん様', R8: 'にじみ様', R9: 'したの様', R10: 'ひかり様', R11: 'リカ' };

var BIZ = { tok: 0, active: false, day: 1, money: 0, results: [], dying: false };
function bAbort(tok) { if (tok !== BIZ.tok) throw 'abort'; }
function bw(sec, tok) { return wait(sec).then(function () { bAbort(tok); }); }
function stopBusiness() { BIZ.tok++; BIZ.active = false; BIZ.dying = false; cancelTimers('biz'); setOrderCard(null); UIS.orderTap = null; }

function startBusinessFromTitle() {
  showWarning(function () {
    if (SAVE.cleared && !SAVE.started) { SAVE.day = 1; }
    if (!SAVE.started) { SAVE.started = true; SAVE.day = 1; SAVE.money = SAVE.money || 0; persist(); return storyIntro(function () { startDay(1); }); }
    startDay(SAVE.day || 1);
  });
}
function storyIntro(next) {
  modal('ユイからの手紙', 'LETTER', function (b, api) {
    el('div', 'pp-story', 'あたらしいネイリストさんへ\n\n急に来られなくなってごめんなさい。\nしばらくお店をお願いします。\n\n営業は夕方5時から夜10時まで。\nわからないことは、ミルルが教えてくれます。\n\nそれから――ひきだしの「営業ノート」は、\nかならず、さいごのページまで読んでください。\n\nユイ', b);
    var r = el('div', 'pp-row', null, b); btn('ノートをひらく', '', function () { api.close(); openNotebook(next, true); }, 'book', r);
  }, { tapeCls: 'pink', scroll: true, reserve: 100 });
}
function restartDay() { startDay(BIZ.day || SAVE.day || 1); }

// ---- notebook -------------------------------------------------------------------------------
function openNotebook(onClose, intro) {
  var day = BIZ.day || SAVE.day || 1;
  modal('営業ノート', 'BUSINESS NOTE', function (b, api) {
    var pg = el('div', 'pp-note-page', null, b); pg.style.padding = '14px 14px 14px 28px';
    el('div', 'pp-hand', '<b>はじめての方へ</b><br>夜のお客様の中には、ときどき"ちがうお客様"がいます。必ず、このノートのとおりに対応すること。<br><small style="color:#7a6a80">――初代店長 ちとせ</small>', pg).style.color = '#24346e';
    var n = 1;
    for (var d = 1; d <= Math.min(6, day); d++) (NOTE_PAGES[d] || []).forEach(function (id) {
      var R = RULES[id], r = el('div', 'rule pp-hand' + (R.fake ? ' fake' + R.fake : '') + (d === day ? ' new' : ''), null, pg);
      r.innerHTML = (R.fake ? '' : '<b style="color:#24346e">' + (n++) + '.</b> ') + esc(R.t);
      r.style.color = R.fake ? (R.fake === 1 ? '#7a3324' : R.fake === 2 ? '#6b1d2b' : '#5a4a4a') : '#24346e';
      if (R.fake === 3) r.style.background = '#d9d6d2';
    });
    if (day >= 7) el('div', 'rule pp-hand', '<b style="color:#24346e">さいごに.</b> ミルルと、指きりをしてはいけない。あの子は、やくそくを食べる。', pg).style.color = '#24346e';
    if (day >= 4) el('div', 'pp-p', '※ちがうインク・ちがう字・ちがう紙のページがまじっている…？', b).style.fontSize = '11px';
    var rr = el('div', 'pp-row', null, b); btn(intro ? 'おぼえた' : 'とじる', '', function () { api.close(); onClose && onClose(); }, 'check', rr);
  }, { scroll: true, reserve: 100, tapeCls: '' });
  sfx('page');
}
function openKarte(id, onClose) {
  var c = CUSTOMERS[id];
  modal('カルテ', 'KARTE', function (b, api) {
    var k = el('div', 'pp-karte pp-paper grid', null, b); k.style.padding = '12px';
    el('h4', null, esc(c.name) + '　<small>' + esc(c.job) + '</small>', k);
    el('div', null, esc(c.karte), k);
    var cv = mkCanvas(240, 160), g = cv.getContext('2d'); g.fillStyle = '#fffaf3'; g.fillRect(0, 0, 240, 160); g.strokeStyle = '#8a5a68'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(120, 120, 60, 40, 0, 0, TAU); g.stroke(); [60, 92, 120, 148, 176].forEach(function (x, i) { g.strokeRect(x - 9, i === 0 ? 70 : 20 + Math.abs(i - 2) * 8, 18, i === 0 ? 50 : 70); });
    if (c.hand.ring != null) { g.strokeStyle = '#cfae6b'; g.lineWidth = 4; g.beginPath(); g.moveTo(111, 74); g.lineTo(129, 74); g.stroke(); }
    if (c.hand.moleBack) { g.fillStyle = '#5a3a2a'; g.beginPath(); g.arc(104, 118, 3, 0, TAU); g.arc(132, 128, 3, 0, TAU); g.fill(); }
    if (c.hand.moleRing) { g.fillStyle = '#5a3a2a'; g.beginPath(); g.arc(148, 88, 3, 0, TAU); g.fill(); }
    cv.style.width = '100%'; cv.style.marginTop = '8px'; k.appendChild(cv);
    var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); onClose && onClose(); }, 'close', r);
  }, { tapeCls: 'pink' });
  sfx('page');
}
function openKarteShelf() {
  var met = SAVE.met || {};
  modal('カルテ棚', 'KARTE', function (b, api) {
    var l = el('div', 'pp-list', null, b), any = false;
    Object.keys(CUSTOMERS).forEach(function (id) { if (!met[id]) return; any = true; var c = CUSTOMERS[id]; var it = el('div', 'pp-item', icon('note') + esc(c.name) + '<span class="r" style="font-size:11px;color:#a88">' + esc(c.job) + '</span>', l); onTap(it, function () { api.close(); openKarte(id, openKarteShelf); }); });
    if (!any) el('div', 'pp-p', 'まだカルテがありません。営業モードでお客さんを担当すると増えていきます。', b);
    var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); }, 'close', r);
  }, { scroll: true, reserve: 120, tapeCls: 'pink' });
}

// ---- hand defs -----------------------------------------------------------------------------
function bizHandDef(c, strange) {
  var h = Object.assign({}, c.hand);
  if (h.ring != null) h.rings = [{ fi: h.ring, col: '#e6c27a', stone: true }];
  return h;
}
function decorateHand(hand, def) {
  var U = hand.mat.userData.U, SK = hand.H.skeleton, slot = 0;
  function moleAt(boneIdx, along, side) { var b = SK.bones[boneIdx], f = b.frame, o = f.o, r = b.r0 || 0.01; if (slot > 3) return; U.uMoles.value[slot++].set(o[0] + f.y[0] * r + f.z[0] * along + f.x[0] * side, o[1] + f.y[1] * r + f.z[1] * along + f.x[1] * side, o[2] + f.y[2] * r + f.z[2] * along + f.x[2] * side, 0.0013); }
  if (def.moleRing) moleAt(hand.fingers[3].bones[0], 0.004, 0);
  if (def.moleBack) { moleAt(hand.fingers[2].bones[0], -0.03, -0.004); moleAt(hand.fingers[3].bones[0], -0.022, 0.004); }
}

// ---- day runner ---------------------------------------------------------------------------
function startDay(day) {
  stopBusiness(); endSession(); clearOverlays(); clearSubs(); clearNotice(); resetFX(); uiGlitch(false, false);
  titleClose();
  var tok = ++BIZ.tok;
  BIZ.active = true; BIZ.day = day; BIZ.results = []; BIZ.dying = false; BIZ.clock = 17 * 60; BIZ.usedImg = {}; BIZ.dayMoney = 0;
  GAME.mode = 'biz'; GAME.mirurOdd = day >= 7 ? 2 : day >= 5 ? 1 : 0;
  SAVE.day = day; persist();
  preloadFaces();
  GAME.no3d = false; showHUD(false);
  camSet({ tgt: [0, 0.3, -0.6], dir: [0.15, 0.2, 1], dist: 1.6, fov: 46 }, true);
  if (AUD.ready) { SFX.loop('rain', 0.4); SFX.stopLoop('drone'); }
  ROOM.window && (ROOM.window.mat.uniforms.uRain.value = 1);
  MUSIC.play('salon_a');
  guideOnce().then(function () { return dayIntro(day); }).then(function () { return runDay(day, tok); }).catch(function (e) { if (e !== 'abort') console.error(e); });
}
function dayIntro(day) {
  return new Promise(function (res) {
    MUSIC.jingle('day');
    modal(day + '日目', 'DAY ' + day + '  RESERVATION', function (b, api) {
      var s = el('div', 'pp-res-sheet pp-paper lined', null, b); s.style.padding = '8px 12px';
      var t = 17 * 60;
      DAYS[day].forEach(function (id) {
        var strange = id.indexOf('S:') === 0, nm = strange ? (STRANGE_NAMES[id.slice(2)] || '？？？') : CUSTOMERS[id].name;
        var ln = el('div', 'ln' + (strange ? ' blur' : ''), '<b>' + Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2) + '</b><span>' + esc(nm) + ' 様</span>', s);
        t += 70;
      });
      if (day === 7) el('div', 'ln', '<b>22:00</b><span>ユイ 様</span>', s);
      if (NOTE_PAGES[day]) el('div', 'pp-p', '営業ノートに新しいページがふえています', b).style.color = '#c9637e';
      var r = el('div', 'pp-row', null, b);
      if (NOTE_PAGES[day]) btn('ノートを読む', 'cream', function () { openNotebook(); }, 'book', r);
      btn('開店する', '', function () { api.close(); res(); }, 'door', r);
    }, { tapeCls: 'pink', scroll: true, reserve: 120 });
  });
}
async function runDay(day, tok) {
  var list = DAYS[day];
  for (var i = 0; i < list.length; i++) {
    var id = list[i];
    BIZ.idx = i;
    if (id.indexOf('S:') === 0) await serveStrange(id.slice(2), tok, i);
    else await serveCustomer(id, tok, i);
    bAbort(tok);
    BIZ.clock += 70; await bw(0.6, tok);
  }
  BIZ.clock = 22 * 60;
  if (day >= 6) { await lateVisitor(tok); bAbort(tok); }
  if (day === 7) { await finale(tok); return; }
  await dayEnd(day, tok);
}
function clockTick(base) { return function () { var m = base + Math.min(65, SESSION.t * 0.45); setClock(Math.floor(m / 60), Math.floor(m % 60), BIZ.day); }; }
function voiceOf(c) { return c.v || { pitch: 1, rate: 1 }; }
async function greet(c, tok, odd) {
  sfx('door', { vol: 0.6 }); sfx('chime', { vol: 0.5, delay: 0.2 });
  await bw(0.5, tok);
  faceView();
  for (var i = 0; i < c.hi.length; i++) { await say(c.name, c.hi[i], { v: voiceOf(c), rig: true, odd: odd }); bAbort(tok); }
}
function chatTimeline(c, tok, odd) {
  var lines = c.chat.slice(), t0 = 14, step = 26;
  lines.forEach(function (ln, i) { after(t0 + i * step, function () { if (tok !== BIZ.tok || !SESSION || SESSION.finished) return; say(c.name, ln, { v: voiceOf(c), rig: true, odd: odd }); }, 'biz'); });
}
function mirurTips(o, tok) {
  var tips = [];
  if (o.type === 'sample') tips.push('左上のカードをタップすると見本が大きく見られるにゃ');
  if (o.type === 'omakase') tips.push('おまかせは会話にヒントがあるにゃ。よーく聞いてね');
  if (o.type === 'vague') tips.push('オーダーのキーワードに合わせると喜ばれるにゃ');
  tips.push('塗ったらトップコート、そしてライトでかためるにゃ');
  tips.forEach(function (t, i) { after(6 + i * 40, function () { if (tok === BIZ.tok && SESSION && !SESSION.finished) mirurSay(t, 'tip'); }, 'biz'); });
}
function phoneEvent(tok, creepy) {
  after(RR(45, 70), function () {
    if (tok !== BIZ.tok || !SESSION || SESSION.finished) return;
    sfx('phoneVibe'); sfx('ring', { vol: 0.4 });
    notice({ kind: 'phone', icon: 'phone', ring: true, text: creepy ? '非通知' : 'お店の電話が鳴っている', acts: [{ label: 'あとで', cls: 'cream' }, { label: '出る', icon: 'phone', fn: function () {
      if (creepy) { say('電話', '……………………ゆびきり、した？', { v: { pitch: 0.5, rate: 0.7 }, odd: true }); sfx('breath', { vol: 0.5 }); FX.flicker = 0.4; after(3, function () { FX.flicker = 0; }, 'biz'); }
      else say('電話', pick(['あ、予約の確認なんですけど…明日の7時でお願いします', 'もしもし、ユイさんいますか？ …あ、いないんですね', 'すみません、間違えました']), { v: { pitch: 1.15, rate: 1.05 } });
    } }], dur: 9 });
  }, 'biz');
}
function omen(kind) {
  if (kind === 'neon') { var t = 0, h = function (dt) { t += dt; ROOM.neonLight.intensity = ROOM.base.neon * (Math.sin(t * 40) > 0.3 ? 1 : 0.1); FX.flicker = 0.25; if (t > 1.6) { ROOM.neonLight.intensity = ROOM.base.neon; FX.flicker = 0; _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h), 1); } }; _gameUpdateHooks.push(h); sfx('static', { vol: 0.2 }); }
  if (kind === 'rain') { if (AUD.ready) SFX.loop('rain', 0); if (ROOM.window) ROOM.window.mat.uniforms.uRain.value = 0; after(6, function () { if (AUD.ready) SFX.loop('rain', 0.4); if (ROOM.window) ROOM.window.mat.uniforms.uRain.value = 1; }, 'biz'); }
  if (kind === 'curtain') { if (ROOM.curtainU) { var t2 = 0, h2 = function (dt) { t2 += dt; ROOM.curtainU.uPush.value = Math.sin(Math.min(1, t2 / 2.5) * PI) * 0.8; if (t2 > 2.5) { ROOM.curtainU.uPush.value = 0; _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h2), 1); } }; _gameUpdateHooks.push(h2); } sfx('footstep', { vol: 0.4, pan: -0.6 }); }
  if (kind === 'music') { MUSIC.setDetune(-70, 3); after(5, function () { MUSIC.setDetune(0, 1); }, 'biz'); }
  if (kind === 'window') { if (ROOM.window) { ROOM.window.mat.uniforms.uFigure.value = 1; after(1.2, function () { ROOM.window.mat.uniforms.uFigure.value = 0; }, 'biz'); } }
  if (kind === 'mirror') { mirrorGhost(2, 0.55, 0.35); }
}
function mirrorGhost(n, amt, dur) { if (!ROOM.mirror) return; loadFace(n).then(function (F) { var U = ROOM.mirror.mat.uniforms; U.uGhost.value = F.tex; U.uGhostAmt.value = amt; if (dur) after(dur, function () { U.uGhostAmt.value = 0; }); }); }
async function serveCustomer(id, tok, idx) {
  var c = CUSTOMERS[id], o = c.order(BIZ.day);
  SAVE.met = SAVE.met || {}; SAVE.met[id] = 1;
  var hd = bizHandDef(c);
  var done = null, finished = new Promise(function (r) { done = r; });
  startSession({ mode: 'biz', hand: hd, cust: c.rig, order: o, onFinish: function (S) { done(S); }, onTick: clockTick(BIZ.clock) });
  decorateHand(GAME.hand, hd);
  setOrderCard({ text: orderSummary(o), img: o.type === 'sample' ? drawSample(o, 136) : null });
  UIS.orderTap = function () { if (o.type === 'sample') fullSample(o); else toast(orderSummary(o)); };
  INPUT.locked = true; showHUD(true);
  await greet(c, tok); bAbort(tok);
  INPUT.locked = false; overviewView();
  chatTimeline(c, tok); mirurTips(o, tok);
  if (BIZ.day >= 2 && Math.random() < 0.6) phoneEvent(tok, BIZ.day >= 4 && Math.random() < 0.5);
  // small oddities on normal customers
  if (BIZ.day === 1 && idx === 0) after(40, function () { if (tok === BIZ.tok) { omen('curtain'); after(2.6, function () { if (tok === BIZ.tok) mirurSay('…いまの、なに？ き、きのせいにゃ', 'normal'); }, 'biz'); } }, 'biz');
  else if (BIZ.day >= 2 && Math.random() < 0.7) after(RR(30, 80), function () { if (tok === BIZ.tok) omen(pick(['neon', 'rain', 'curtain', 'music', 'window', 'mirror'])); }, 'biz');
  var S = await finished; bAbort(tok);
  cancelTimers('biz'); clearSubs(); clearNotice();
  INPUT.locked = true;
  var sc = scoreWork(activeNails(), o, S.t);
  await customerReact(reactionFor(sc)); bAbort(tok);
  await say(c.name, sc.stars >= 3 ? c.bye : scoreComment(sc, o), { v: voiceOf(c), rig: true }); bAbort(tok);
  overviewView(true); await bw(0.5, tok);
  var tip = [0, 0, 300, 800, 1500, 3000][sc.stars], fee = 4000;
  var cm = scoreComment(sc, o);
  var choice = await showResult(o, sc, { title: c.name + 'さん', comment: cm, tip: fee + tip, buttons: [{ label: '撮影する', cls: 'mint', icon: 'camera' }, { label: 'お会計', icon: 'coin' }] }); bAbort(tok);
  if (choice === 0) { await new Promise(function (r) { INPUT.locked = false; openPhotoMode(r, { meta: { mode: 'biz', name: c.name, day: BIZ.day }, onDone: r, doneLabel: 'お会計へ', backLabel: 'お会計へ' }); }); bAbort(tok); }
  sfx('register'); sfx('coin', { delay: 0.3 });
  SAVE.money = (SAVE.money || 0) + fee + tip; BIZ.dayMoney += fee + tip;
  BIZ.results.push({ name: c.name, stars: sc.stars, comment: cm });
  sfx('door', { vol: 0.4 });
  endSession(); setOrderCard(null); INPUT.locked = false;
}

// ---- strange customers -----------------------------------------------------------------------
async function serveStrange(rule, tok, idx) {
  var isFakeRika = rule === 'R11';
  var base = isFakeRika ? CUSTOMERS.rika : null;
  var rigDef = isFakeRika ? Object.assign({}, base.rig, { noBlink: true, iris: '#120a0c' }) : Object.assign({}, STRANGE_RIG, { hair: pick(['long', 'bob', 'hood']) });
  var hand = isFakeRika ? Object.assign({}, base.hand, { ring: null, moleBack: false, moleRing: false }) : { skin: '#e4d0c8', len: rule === 'R2' ? 1.04 : 1.08, thick: 0.88, nailShape: 'oval', nailLen: 2, sixth: rule === 'R2', longF: BIZ.day >= 5 };
  var name = isFakeRika ? 'リカ' : STRANGE_NAMES[rule] || '？？？';
  var v = isFakeRika ? { pitch: 0.9, rate: 0.93 } : { pitch: 0.62 + Math.random() * 0.1, rate: 0.82 };
  var o = isFakeRika ? CUSTOMERS.rika.order() : (rule === 'R5' ? { type: 'sample', base: '#D9D9DE', art: ['mirror'], shape: 'oval', len: 3, text: '見本どおり：ミラー' } : rule === 'R7' ? randomSampleOrder() : { type: 'vague', tags: ['red'], text: 'あかい色で' });
  var done = null, finished = new Promise(function (r) { done = r; });
  var hd = bizHandDef({ hand: hand });
  startSession({ mode: 'biz', hand: hd, cust: rigDef, order: o, onFinish: function (S) { done({ ok: true, S: S }); }, onTick: clockTick(BIZ.clock) });
  decorateHand(GAME.hand, hd);
  if (!isFakeRika) rigSetSkinGray(GAME.rig, 0.25 + BIZ.day * 0.05);
  var A = { tok: tok, rule: rule, done: done, name: name, v: v };
  setOrderCard({ text: orderSummary(o), img: o.type === 'sample' ? drawSample(o, 136) : null });
  UIS.orderTap = function () { if (rule === 'R7' && A.cardMoving) return die(3); if (o.type === 'sample') fullSample(o); else toast(orderSummary(o)); };
  MUSIC.play('salon_night', { fade: 3 });
  INPUT.locked = true; showHUD(true);
  sfx('door', { vol: 0.5 }); await bw(0.4, tok);
  if (!isFakeRika) { sfx('chime', { vol: 0.3, rate: 0.85 }); }
  faceView();
  var hi = isFakeRika ? ['こんばんは。今週も、よろしく', 'いつもの、で'] : ['…こんばんは', '……おねがい、します'];
  for (var i = 0; i < hi.length; i++) { await say(name, hi[i], { v: v, rig: true, odd: !isFakeRika }); bAbort(tok); }
  INPUT.locked = false; overviewView();
  if (BIZ.day >= 3) GAME.mirurOdd = Math.max(GAME.mirurOdd, 1);
  ANOMALY[rule](A);
  var r = await finished; bAbort(tok);
  cancelTimers('biz'); clearSubs(); clearNotice();
  INPUT.locked = true; leaveLook();
  // survived: an eerie goodbye, even when everything was done right
  faceView(); await bw(0.6, tok);
  if (r.refused) await say(name, '…そう。また、くるね', { v: v, rig: true, odd: true });
  else await say(name, pick(['……ありがとう。かわいい', '…やくそく、まもったね', '……また、くるね']), { v: v, rig: true, odd: true });
  bAbort(tok);
  // near-miss: lights out, whisper in the ear, the face in the mirror
  FX.dark = 0.85; sfx('whisper', { pan: 0.9, vol: 0.8 }); ROOM.neonLight.intensity = 0;
  if (GAME.rig) GAME.rig.grp.visible = false;
  await bw(1.4, tok);
  if (SAVE.settings.scare !== 'mild') { mirrorGhost(pick([2, 11, 5]), 0.8, 0.25); sfx('stinger', { vol: 0.35 }); FX.ca = 0.8; after(0.3, function () { FX.ca = 0; }, 'biz'); }
  FX.dark = 0; ROOM.neonLight.intensity = ROOM.base.neon;
  await bw(0.8, tok);
  BIZ.results.push({ name: name, stars: 0, comment: r.refused ? '（お帰りいただいた）' : '……………', odd: true });
  SAVE.money = (SAVE.money || 0) + 500; BIZ.dayMoney += 500;
  endSession(); setOrderCard(null); INPUT.locked = false;
  MUSIC.play(Math.random() < 0.5 ? 'salon_a' : 'salon_b', { fade: 2 });
}
function oddSay(A, text, cb) { if (A.tok !== BIZ.tok) return Promise.resolve(); faceRigLookDown(); return say(A.name, text, { v: A.v, rig: true, odd: true }).then(function () { cb && cb(); }); }
function faceRigLookDown() { if (GAME.rig) GAME.rig.lookDown = 0.4; }
function alive(A) { return A.tok === BIZ.tok && SESSION && !SESSION.finished && !BIZ.dying; }
var ANOMALY = {
  R1: function (A) { // pinky promise
    after(22, function () {
      if (!alive(A)) return; MUSIC.setDetune(-40, 2);
      oddSay(A, 'ねえ……ゆびきり、しよう？').then(function () {
        if (!alive(A)) return;
        choose('', [{ label: '小指を出す', cls: 'cream', icon: 'pinky' }, { label: '出さない', cls: 'dark' }], { timeout: 12, timeoutIndex: 1 }).then(function (i) {
          if (i === 0) return die(9);
          FX.dark = 0.3; MUSIC.setDetune(-90, 3);
          after(3.5, function () { if (!alive(A)) return; FX.dark = 0; MUSIC.setDetune(0, 1); oddSay(A, '……うそつき'); sfx('whisper', { pan: -0.8 }); }, 'biz');
        });
      });
    }, 'biz');
  },
  R2: function (A) { // six fingers
    PAINT.onTouch = function (n, tool) { if (n.fi === 5) { die(4); return false; } };
    SESSION.onCopy = function (src, dst) { if (src.fi === 5 || dst.some(function (n) { return n.fi === 5; })) { die(4); return false; } };
    after(10, function () { if (alive(A)) mirurSay('ゆびの数、ちゃんと数えたにゃ…？', 'odd1', { dur: 4 }); }, 'biz');
    after(35, function () { if (alive(A)) oddSay(A, 'ぜんぶの指……きれいに、してね'); }, 'biz');
    SESSION.skipNails = [5];
  },
  R3: function (A) { // growing nail
    var n = GAME.hand.nails[2]; n.growing = true; var acc = 0, warned = false;
    SESSION.o.onTick = (function (prev) { return function (dt) { prev(dt); if (!alive(A)) return; acc += dt; if (n.shape.len < 0.011) n.shape.len += dt * 0.00012; if (acc > 0.5) { acc = 0; rebuildNailMesh(n); } }; })(SESSION.o.onTick);
    after(12, function () { if (alive(A)) oddSay(A, 'なかゆび……みじかく、して'); }, 'biz');
    SESSION.onStrokeEnd = function () {
      if (!alive(A)) return;
      if ((n.fileCount || 0) >= 3) return die(1);
      if ((n.fileCount || 0) >= 2 && !warned) { warned = true; offer(); }
    };
    function offer() { notice({ kind: 'odd', icon: 'info', text: '削っても、また伸びてくる…', acts: [{ label: 'お伝えする', icon: 'note', fn: refuse, keep: false }] }); }
    after(50, function () { if (alive(A) && !warned) { warned = true; offer(); } }, 'biz');
    function refuse() { say('あなた', '申し訳ございません。本日は施術できません', { v: { pitch: 1.1 } }).then(function () { if (alive(A)) A.done({ ok: true, refused: true }); }); }
  },
  R4: function (A) { // peel it off
    var n4 = GAME.hand.nails[2], t4 = 0, h4 = function (dt) { if (!alive(A)) { _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h4), 1); return; } t4 += dt; n4.mat.userData.U.uLift.value = Math.min(1, t4 / 30); }; _gameUpdateHooks.push(h4);
    after(26, function () {
      if (!alive(A)) return;
      oddSay(A, 'ねえ……この爪、はがして？ ね？ はがして').then(function () {
        if (!alive(A)) return;
        choose('', [{ label: 'はがす', cls: 'cream' }, { label: 'はがさない', cls: 'dark' }], { timeout: 12, timeoutIndex: 1 }).then(function (i) { if (i === 0) return die(15); after(1, function () { if (alive(A)) oddSay(A, '……………ざんねん'); }, 'biz'); });
      });
    }, 'biz');
  },
  R5: function (A) { // face in the mirror nail
    after(28, function () {
      if (!alive(A)) return;
      A.watch = true; mirrorGhost(10, 0.65, 15); sfx('whisper', { pan: 0.2 });
      loadFace(10).then(function (F) { if (!alive(A)) return; NAIL_SHARED.uFace.value = F.tex; activeNails().forEach(function (n) { n.mat.userData.U.uFaceAmt.value = 0.85; }); });
      after(15, function () { activeNails().forEach(function (n) { n.mat.userData.U.uFaceAmt.value = 0; }); }, 'biz');
      notice({ kind: 'odd', icon: 'eye', text: '…こっち、見て', dur: 5 });
      SESSION.onLook = function () { if (A.watch) die(10); };
      after(6, function () { if (alive(A) && A.watch) oddSay(A, 'こっち……見て…………見てよ'); }, 'biz');
      after(15, function () { A.watch = false; SESSION && (SESSION.onLook = null); }, 'biz');
    }, 'biz');
  },
  R7: function (A) { // the sample photo moves
    after(18, function () {
      if (!alive(A)) return; A.cardMoving = true;
      var cv = UIS.bands.order.querySelector('canvas'), g = cv.getContext('2d'), t = 0;
      var h = function (dt) { if (!A.cardMoving || !alive(A)) { _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h), 1); return; } t += dt; g.drawImage(drawSample(SESSION.o.order, 68), 0, 0, 68, 68); g.fillStyle = 'rgba(30,10,14,.55)'; g.beginPath(); g.ellipse(34 + Math.sin(t * 2) * 10, 40 + Math.cos(t * 1.3) * 6, 9, 14, Math.sin(t), 0, TAU); g.fill(); };
      _gameUpdateHooks.push(h);
      after(4, function () { if (alive(A)) mirurSay('見本、もっと大きく見てみたら？', 'odd1', { dur: 3.5 }); }, 'biz');
    }, 'biz');
  },
  R8: function (A) { // red bleed
    PAINT.onTouch = function (n, tool) { if (tool === 'wipe') { die(6); return false; } };
    var started = false;
    SESSION.onStrokeEnd = function () {
      if (started || !alive(A)) return; var n = GAME.hand.nails[INPUT.focus >= 0 ? INPUT.focus : 1]; if (!nailHasDesign(n)) return; started = true;
      var k = 0, U = n.mat.userData.U;
      var iv = setInterval(function () { if (!alive(A)) { clearInterval(iv); return; } k++; U.uBleed.value = Math.min(1, k * 0.025); if (k === 6) { mirurSay('あ、はみ出してるにゃ。ふき取っちゃえば？', 'odd2', { dur: 4 }); oddSay(A, '……あかい……きれい'); } if (k > 60) clearInterval(iv); }, 300);
    };
  },
  R9: function (A) { // something moves under the nail
    after(24, function () {
      if (!alive(A)) return;
      var n = GAME.hand.nails[1], U9 = n.mat.userData.U, t = 0, held = 0, holding = false, cleared = false;
      A.watching = true; focusNail(1); sfx('heartbeat', { vol: 0.6 });
      SESSION.onStrokeStart = function () { if (A.watching) die(12); };
      var btnE = null;
      var h = function (dt) {
        if (!alive(A) || cleared) { _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h), 1); return; }
        t += dt; U9.uUnder.value = Math.min(1, t * 0.5); U9.uUnderPos.value.set(0.5 + Math.sin(t * 2.3) * 0.18, n.vZc + 0.15 + (Math.sin(t * 1.4) * 0.5 + 0.5) * (n.vZb - n.vZc - 0.2));
        if (holding) { held += dt; FX.dark = 0.92; if (btnE) btnE.querySelector('.bar').style.width = Math.min(100, held * 10) + '%'; if (Math.random() < dt * 0.8) sfx('whisper', { pan: RR(-1, 1), vol: 0.6 }); if (held >= 10) { cleared = true; A.watching = false; FX.dark = 0; U9.uUnder.value = 0; clearNotice(); toast('…いなくなった'); } }
        else { FX.dark = Math.max(0, FX.dark - dt * 2); if (held > 0) held = Math.max(0, held - dt * 4); }
        if (t > 32 && !cleared) die(12);
      };
      _gameUpdateHooks.push(h);
      var wrap = notice({ kind: 'odd', icon: 'eye', text: '爪の下で、なにかが動いている' });
      btnE = btn('目を閉じる（長押し）', 'dark small pp-hold', null, 'eyeoff', wrap); el('div', 'bar', null, btnE); wrap.style.pointerEvents = 'auto';
      btnE.addEventListener('pointerdown', function (e) { e.stopPropagation(); holding = true; if (PAINT.stroke) strokeEnd(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { btnE.addEventListener(ev, function () { holding = false; }); });
    }, 'biz');
  },
  R10: function (A) { // don't peek into the LED lamp
    SESSION.onCure = function () {
      if (!alive(A)) return;
      sfx('whisper', { pos: [0.24, -0.02, -0.04], vol: 0.9 });
      notice({ kind: 'odd', icon: 'lamp', text: 'ライトの中から、だれかが呼んでいる', acts: [{ label: 'のぞく', cls: 'cream', icon: 'eye', fn: function () { die(13); } }], dur: 3.4 });
      if (BIZ.day >= 6) mirurSay('のぞいてみて。ね？', 'odd2', { dur: 3 });
    };
    after(30, function () { if (alive(A)) oddSay(A, 'ひかり……まぶしいの、すき'); }, 'biz');
  },
  R11: function (A) { // impostor of a regular
    var asked = false;
    after(8, function () { if (alive(A)) mirurSay('リカさん、いつもと……どこかちがう…？', 'tip', { dur: 4 }); }, 'biz');
    after(12, showActs, 'biz');
    function showActs() { if (!alive(A) || asked) return; notice({ kind: 'info', icon: 'note', text: 'だれの手…？', acts: [{ label: 'カルテ', cls: 'cream', icon: 'note', keep: true, fn: function () { openKarte('rika'); } }, { label: 'お名前をもう一度', icon: 'info', fn: ask }] }); }
    function ask() {
      asked = true; say('あなた', 'すみません、お名前をもう一度よろしいですか？', { v: { pitch: 1.1 } }).then(function () {
        if (!alive(A)) return; uiGlitch(true, true); FX.glitch = 0.4;
        oddSay(A, 'リカ。リカ、です。リカ。リカリカリカリカ').then(function () { uiGlitch(false, false); FX.glitch = 0; if (alive(A)) A.done({ ok: true, refused: true }); });
      });
    }
    SESSION.o.onFinish = function (S) { if (!asked) return die(11); A.done({ ok: true, S: S }); };
  }
};

// ---- late visitor after 22:00 (R6) -------------------------------------------------------------
async function lateVisitor(tok) {
  setClock(22, 7, BIZ.day); showHUD(true);
  camSet({ tgt: [0, 0.3, -0.6], dir: [0.1, 0.15, 1], dist: 1.4, fov: 46 });
  MUSIC.stop({ fade: 2 }); await bw(1.5, tok);
  sfx('knock', { vol: 0.8, pan: -0.5 }); await bw(1.2, tok); sfx('chime', { rate: 0.7, vol: 0.5 });
  await say('ドアの外', 'すみません……まだ、やってますか', { v: { pitch: 0.6, rate: 0.85 }, odd: true }); bAbort(tok);
  var r = await new Promise(function (res) {
    notice({ kind: 'odd', icon: 'calendar', text: '予約表に、この時間のお客様は…', acts: [{ label: 'ご案内する', cls: 'cream', fn: function () { res(0); } }, { label: 'お断りする', cls: 'dark', fn: function () { res(1); } }] });
  });
  bAbort(tok);
  if (r === 0) { die(17); throw 'abort'; }
  await say('あなた', '申し訳ございません。本日の営業は終了しました', { v: { pitch: 1.1 } }); bAbort(tok);
  await bw(1.5, tok); sfx('knock', { vol: 1, pan: -0.5 }); await bw(0.3, tok); sfx('knock', { vol: 1.2, pan: -0.5 }); FX.flicker = 0.6; await bw(1.6, tok); FX.flicker = 0; clearNotice();
}

// ---- death -----------------------------------------------------------------------------------
function die(img) {
  if (BIZ.dying || !BIZ.active) return; BIZ.dying = true;
  var tok = ++BIZ.tok; cancelTimers('biz');
  INPUT.locked = true; if (PAINT.stroke) strokeCancel(); clearSubs(); clearNotice(); leaveLook(); clearOverlays();
  showHUD(false); setOrderCard(null); updateNailNav();
  jumpscare(img).then(gameOver);
}
function jumpscare(n) {
  var mild = SAVE.settings.scare === 'mild';
  return new Promise(function (res) {
    MUSIC.stop({ fade: 0.02 }); if (AUD.ready) { SFX.stopLoop('rain'); SFX.stopLoop('brush'); SFX.stopLoop('file'); SFX.stopLoop('rub'); }
    FX.dark = 0.35;
    loadFace(n).then(function (F) {
      setTimeout(function () {
        var rig = GAME.rig;
        if (rig) { rigFaceImage(rig, F.img); faceView(); CAM.goal.speed = 30; }
        var t = 0, sk = null, scr = false;
        FX.jumpTex = F.tex; FX.jumpAsp = (F.img.width || 1) / (F.img.height || 1);
        FX.dark = 0; sfx('stinger', { vol: mild ? 0.5 : 1 });
        var dur = mild ? 1.2 : 2.0;
        var h = function (dt) {
          t += dt;
          if (rig) rig.grp.position.z = Math.min(0.5, t * 2.2) * (mild ? 0.6 : 1);
          if (t > 0.22 && !scr) { scr = true; sfx(Math.random() < 0.5 ? 'scream' : 'scream2', { vol: mild ? 0.45 : 1, wet: 0.3 }); CAM.shake = mild ? 0.4 : 1.2; }
          if (t > 0.22) { var k = Math.min(1, (t - 0.22) / 0.08); FX.jump = (mild ? 0.85 : 1) * k; FX.jumpZoom = 1.05 + Math.sin(t * 30) * 0.03 + t * 0.12; FX.jumpShake = [(R() - 0.5) * 0.03, (R() - 0.5) * 0.03]; FX.jumpCA = mild ? 0.004 : 0.012 + R() * 0.01; FX.glitch = mild ? 0.1 : 0.5 + R() * 0.4; FX.ca = 1; }
          if (t > 1 && !sk) { sk = el('div', 'pp-skip', 'スキップ', UIS.bands.top); sk.style.bottom = (Math.max(SAFE.b, 10) + 20) + 'px'; onTap(sk, function () { t = dur; }); }
          if (t >= dur) { _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h), 1); if (sk) sk.remove(); FX.jump = 0; FX.glitch = 0; FX.ca = 0; FX.fade = 1; FX.fadeCol = [0, 0, 0]; if (rig) { rigFaceRestore(rig); rig.grp.position.z = 0; } res(); }
        };
        _gameUpdateHooks.push(h);
      }, 380);
    });
  });
}
function gameOver() {
  endSession(); showHUD(false); setOrderCard(null);
  var o = el('div', 'pp-dark', null, UIS.bands.ovl);
  var m = mirurCanvas(GAME.mirurOdd >= 2 ? 'odd2' : 'odd1', 256); m.style.width = '140px'; m.style.height = '140px'; o.appendChild(m);
  el('div', 'msg', 'またのご来店、<br>お待ちしてるにゃ！', o);
  sfx('nya', { odd: 2 }); VOICE.speak('またのご来店、お待ちしてるにゃ', VOICE.mirurVoice());
  var r = el('div', 'pp-row', null, o);
  setTimeout(function () {
    btn('タイトル', 'dark', function () { o.remove(); FX.fade = 0; goTitle(); }, 'home', r);
    btn(BIZ.day + '日目を最初から', '', function () { o.remove(); FX.fade = 0; startDay(BIZ.day); }, 'rotate', r);
  }, 1200);
}

// ---- day end: reviews and shop --------------------------------------------------------------
async function dayEnd(day, tok) {
  showHUD(false); MUSIC.play('salon_b');
  camSet({ tgt: [0, 0.3, -0.6], dir: [0.15, 0.2, 1], dist: 1.6, fov: 46 });
  SAVE.day = day + 1; persist();
  await new Promise(function (res) {
    modal(day + '日目 おつかれさま', 'REVIEWS', function (b, api) {
      var l = el('div', 'pp-list', null, b);
      BIZ.results.forEach(function (r) { var it = el('div', 'pp-item', '<div style="flex:1"><div>' + esc(r.name) + ' 様</div><div style="font:500 12px ' + STYLE.fontHand + ';color:' + (r.odd ? '#8e1f2b' : '#8a5a68') + '">' + esc(r.comment) + '</div></div>' + (r.odd ? '' : starsHTML(r.stars).replace('pp-stars', 'pp-stars sm')), l); var ss = it.querySelectorAll('svg'); [].forEach.call(ss, function (s) { s.style.width = '14px'; s.style.height = '14px'; }); });
      el('div', 'pp-big', '本日の売上 ¥' + BIZ.dayMoney.toLocaleString(), b);
      el('div', 'pp-gold', '所持金 ¥' + (SAVE.money || 0).toLocaleString(), b).style.textAlign = 'center';
      var r = el('div', 'pp-row', null, b);
      btn('ショップ', 'mint', function () { openShop(); }, 'bag', r);
      btn('タイトル', 'cream', function () { api.close(); goTitle(); }, 'home', r);
      btn((day + 1) + '日目へ', '', function () { api.close(); res(); }, 'next', r);
    }, { scroll: true, reserve: 100, tapeCls: 'pink' });
  });
  bAbort(tok);
  startDay(day + 1);
}
function openShop() {
  MUSIC.jingle('shop');
  modal('ミルルのお店', 'SHOP', function (b, api) {
    var mon = el('div', 'pp-gold', '', b); mon.style.textAlign = 'center';
    var l = el('div', 'pp-list', null, b);
    function draw() {
      mon.textContent = '所持金 ¥' + (SAVE.money || 0).toLocaleString(); l.innerHTML = '';
      SHOP.forEach(function (s) {
        var own = SAVE.owned && SAVE.owned[s.id];
        var it = el('div', 'pp-item', '<div style="flex:1"><div>' + esc(s.name) + '</div><div style="font:500 11px ' + STYLE.fontUI + ';color:#a88">' + esc(s.desc || '') + '</div></div>', l);
        if (own) el('span', 'r pp-gold', '購入済み', it);
        else btn('¥' + s.price.toLocaleString(), 'small' + ((SAVE.money || 0) < s.price ? ' off' : ''), function () { if ((SAVE.money || 0) < s.price) return; SAVE.money -= s.price; SAVE.owned = SAVE.owned || {}; SAVE.owned[s.id] = true; persist(); sfx('register'); sfx('sparkle'); applyInterior(); draw(); }, null, it);
      });
    }
    draw();
    var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); }, 'close', r);
  }, { scroll: true, reserve: 120, tapeCls: 'pink' });
}
function applyInterior() { if (ROOM.rug) ROOM.rug.visible = !!(SAVE.owned && SAVE.owned.i_rug); }

// ---- finale (day 7) -----------------------------------------------------------------------------
async function finale(tok) {
  showHUD(false); MUSIC.play('strange', { fade: 2 });
  if (AUD.ready) SFX.loop('drone', 0.4);
  camSet({ tgt: [0, 0.35, -0.6], dir: [0, 0.12, 1], dist: 1.2, fov: 42 });
  await bw(1, tok);
  sfx('chime', { vol: 0.6 }); await bw(0.8, tok);
  await say('ユイ', 'ただいま。……ごめんね、ずっと任せちゃって', { v: { pitch: 1.05, rate: 0.95 } }); bAbort(tok);
  await say('ユイ', 'わたしね、ミルルと指きりしたの。「ずっとここにいる」って。それを破ったから、ちがうお客様になりかけてた', { v: { pitch: 1.05, rate: 0.95 } }); bAbort(tok);
  await say('ユイ', 'でも、あなたがノートを守ってくれたから、帰ってこられた', { v: { pitch: 1.05, rate: 0.95 } }); bAbort(tok);
  GAME.mirurOdd = 3; FX.horror = 0.6; ROOM.neonLight.intensity = 0.1; uiGlitch(true, true);
  sfx('nya', { odd: 3 });
  var ov = el('div', 'pp-dark', null, UIS.bands.ovl); ov.style.background = 'rgba(0,0,0,.55)';
  var m = mirurCanvas('true', 256); m.style.width = '180px'; m.style.height = '180px'; ov.appendChild(m);
  var msg = el('div', 'msg', '', ov);
  var lines = ['ずっと、ここにいてね', 'あたらしいネイリストさん。ゆびきり、しよ？', 'ゆーびきーりげーんまん……'];
  for (var i = 0; i < lines.length; i++) { msg.textContent = lines[i]; await say('ミルル', lines[i], Object.assign({ v: VOICE.mirurVoice(), mirur: true, odd: true })); bAbort(tok); }
  MUSIC.jingle('yubi');
  var c = await new Promise(function (res) { var r = el('div', 'pp-row', null, ov); btn('小指を出す', 'cream', function () { res(0); }, 'pinky', r); btn('出さない', 'dark', function () { res(1); }, 'close', r); });
  ov.remove(); uiGlitch(false, false);
  if (AUD.ready) SFX.stopLoop('drone');
  if (c === 0) { await jumpscare(17); FX.fade = 0; ending(false); }
  else ending(true);
}
function ending(good) {
  stopBusiness(); endSession(); resetFX(); clearSubs();
  SAVE.cleared = true; SAVE.started = false; SAVE.day = 1; SAVE.endings = SAVE.endings || {}; SAVE.endings[good ? 'true' : 'bad'] = 1; persist();
  MUSIC.play('ending', { fade: 2 });
  var text = good
    ? 'ゆびきりのおわり\n\nあなたは小指を出さなかった。\nミルルは小さく「…ちぇっ」と鳴いて、看板の絵にもどった。\n\nノートの最後のページに、青いインクで一行ふえていた。\n「ありがとう。もう、やくそくはおしまい。――ちとせ」\n\nピンキー・プロミスは、今夜もかわいく営業中。'
    : 'ずっといっしょ\n\nからめた小指は、もうほどけない。\n\n予約表のいちばん下に、あなたの名前が書き足された。\n「22:00　あたらしいネイリスト 様」\n\nまたのご来店、お待ちしてるにゃ。';
  modal(good ? 'TRUE END' : 'BAD END', good ? 'ゆびきりのおわり' : 'ずっといっしょ', function (b, api) {
    el('div', 'pp-story', esc(text), b);
    var r = el('div', 'pp-row', null, b); btn('タイトルへ', '', function () { api.close(); goTitle(); }, 'home', r);
  }, { tapeCls: 'pink', scroll: true, reserve: 100 });
}
