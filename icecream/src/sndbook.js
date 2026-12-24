// おとずかん: every sound effect the player has heard so far, to play again as often as they like.
// The list is derived from the sound tables of audio.js (plus one voice per customer type), so a sound that is
// added there later shows up here by itself; give it a label below, otherwise it is listed as 「あたらしい おと」.
import { sfx } from './audio.js';
import { S, ext, saveSoon, addMoney } from './state.js';
import { ui, el, esc, toysCss } from './ui.js';
import { CUSTOMERS } from './texts.js';
import { pick } from './util.js';

// [group title, hint shown on sounds not heard yet, 'soundName:label,…']  (the last group takes names without a label)
const GROUPS = [
  ['つくる', 'アイスを つくると…', 'vessel:うつわを えらぶ,scrape:こすって すくう,scoopDone:すくえた！,land:うつわに ぽとん,plop:アイスに ぽとん,splat:べちゃっ,miss:はずれ,wobble:ぐらぐら,topple:くずれた！,drip:ぽたり'],
  ['きかい', 'きかいを つかうと…', 'softHum:マシンの うなり,lever:レバー,softStart:ソフトが でる,softFlow:にゅるにゅる,softEnd:ソフトが とまる,overflow:あふれた！,slabDrop:プレートに ぺたっ,mixSquish:ヘラで まぜまぜ,mixin:ぐざいを ぱらぱら,popcandy:パチパチ キャンディ,ribbon:リボンを しぼる'],
  ['トッピング', 'かざりつけで…', 'pickup:つまむ,place:のせる,stick:さす,shake:ふりふり,sprinkleHit:ぱらぱら,pour:たらーり'],
  ['おくの きかい', 'おくの アレで…', 'buttCharge:ぎゅるるる…,gauge:メーターの はり,buttStart:でた！,buttFlow:ぶりぶり,buttLand:とぐろが つもる,buttEnd:ぷすぅ〜,steam:ほかほかの ゆげ,buttThin:ぴすぅ…（ゆるい）,buttGloss:つやつや！,buttBurst:どばぁっ！,gold:き、金の…！,buttJiggle:ぷるん,buttGiggle:くすぐったい,buttPuff:ぷぅ,buttHmph:むっ,buttSulk:ぷいっ（すねた）,buttOk:きげんが なおった,buttIdle:おなかが きゅるる'],
  ['おみせ', 'おみせを ひらくと…', 'doorbell:ドアの ベル,step:あしおと,hop:ぴょん,servebell:よびだしベル,happy:おおよろこび,fail:がっかり,stomp:じだんだ,thud:ばたり,doorSlam:ドアを バタン,star:ほし,register:レジ,coin:コイン,money:おかねを かぞえる,newzukan:ずかんに のった,rare:めずらしい しょうごう,buy:おかいもの,unlock:つかえるように なった,paint:もようがえ,comboUp:れんぞく ★5！,comboBreak:コンボが とぎれた,usual:「いつもの」,peek:おもいだす,memory:きおくボーナス,goal:おだい たっせい,claim:ごほうびを うけとる,printer:レシートが でる,tick:いそぎの カウント,coinDrop:コインを おいていく,ev_critic:ひょうろんかが きた,ev_rush:おおいそぎ！,ev_dark:ていでん,ev_rich:おかねもちが きた,ev_pass:とおりすがり'],
  ['がめん', 'ボタンや パネルで…', 'tap:ポチッ,tab:タブ,toggle:きりかえ,open:ひらく,close:とじる,page:ページを めくる,ticket:ちゅうもんひょう,whoosh:いどう,start:はじまり,locked:かぎが かかってる,error:ブブー'],
  ['おきゃくさんの こえ', 'あった ひとの こえ', ''],
  ['そのた', 'どこかで きこえる', ''],
];
const VG = GROUPS.length - 2;
// materials a sound changes with (one is picked at random for every preview, as varied as in the game)
const VES = 'cone,waffle,paper,glass,ceramic,squish,pot', GRAIN = 'sugar,nut,powder,flake';
const MAT = { vessel: VES, land: VES, mixin: 'chip,crumb,pop,nut,soft,wet,crisp,rubber,stone', place: 'hard,cream,leaf,wet,crunch,teeth,ojisan,crisp,pick,metal,wood,soft', stick: 'pick,metal,wood,crunch,teeth', sprinkleHit: GRAIN, shake: GRAIN, pour: 'sauce,thin,mayo' };
const SHOWER = { sprinkleHit: 12, popcandy: 9, money: 6 }; // tiny sounds come as a little shower, as they do in the game
const VKIND = ['talk', 'hello', 'happy', 'wow', 'yum', 'hmm', 'laugh', 'eh', 'gasp', 'rave'];
const RANKS = [[0, 'みみを すませて みよう'], [0.25, 'おとの みならい'], [0.5, 'おと あつめ'], [0.8, 'おとの めきき'], [1, 'おとの はかせ']];
const REWARD = 500;

const voiceId = new Map(CUSTOMERS.map((c) => [c.voice, c.id]));
// "heard": one object lookup per sound; the save itself is written by the usual debounced saveSoon()
sfx.onHear((k) => {
  if (typeof k !== 'string') { k = voiceId.get(k); if (!k) return; k = 'v:' + k; }
  const h = S.save.snd || (S.save.snd = {});
  if (!h[k]) { h[k] = 1; saveSoon(); }
});

// every entry: { id, label, g (group index), loop, v (voice profile) } in the order of the tables above
export function soundList() {
  const N = sfx.names(), kind = {}, out = [], seen = {};
  N.play.forEach((n) => (kind[n] = 1)); N.loop.forEach((n) => (kind[n] = 2));
  GROUPS.forEach((g, gi) => g[2] && g[2].split(',').forEach((kv) => { const i = kv.indexOf(':'), id = kv.slice(0, i); if (kind[id]) { seen[id] = 1; out.push({ id, label: kv.slice(i + 1), g: gi, loop: kind[id] === 2 }); } }));
  CUSTOMERS.forEach((c) => out.push({ id: 'v:' + c.id, label: c.name, g: VG, v: c.voice }));
  let n = 0; for (const id in kind) if (!seen[id]) out.push({ id, label: 'あたらしい おと ' + ++n, g: GROUPS.length - 1, loop: kind[id] === 2 });
  return out;
}
export const soundCount = () => { const h = S.save.snd || {}, L = soundList(); return [L.filter((e) => h[e.id]).length, L.length]; };

let loopH = null, loopT = [];
function stopLoop() { loopT.forEach(clearTimeout); loopT = []; if (loopH) { loopH.stop(0.15); loopH = null; } }
// play it the way the game does: random material / pitch / length every time; held sounds run for a moment and stop
function preview(e) {
  stopLoop();
  if (e.v) { sfx.voice(e.v, pick(VKIND), {}); return 0.8; }
  const o = { v: Math.random(), i: Math.floor(Math.random() * 7), z: 1 + Math.floor(Math.random() * 3), dur: 0.95 };
  if (MAT[e.id]) o.mat = pick(MAT[e.id].split(','));
  if (e.loop) {
    o.v = 0.7; o.turbo = Math.random() < 0.3;
    const h = (loopH = sfx.loop(e.id, o));
    loopT = [setTimeout(() => h.set({ v: 1, pitch: 1.08 }), 450), setTimeout(() => h.set({ v: 0.5, pitch: 0.95 }), 950), setTimeout(stopLoop, 1500)];
    return 1.5;
  }
  const n = SHOWER[e.id] || 1; sfx.play(e.id, o);
  for (let i = 1; i < n; i++) loopT.push(setTimeout(() => sfx.play(e.id, o), i * 55 * (0.7 + Math.random() * 0.6)));
  return 0.35;
}

function render(body) {
  toysCss();
  const h = S.save.snd || (S.save.snd = {}), L = soundList(), got = L.filter((e) => h[e.id]).length, all = L.length;
  let rank = RANKS[0][1]; for (const r of RANKS) if (got >= Math.ceil(r[0] * all)) rank = r[1];
  if (got >= all && !S.save.sndR) { // everything heard: a title and a little reward, once
    S.save.sndR = 1; addMoney(REWARD); ui.setMoney(S.save.money); sfx.play('rare'); ui.toast('おとずかん コンプリート！ ¥' + REWARD);
  }
  body.appendChild(el('div', 'ti-note', `きいた おと <b>${got}</b> / ${all}　<span style="font-size:11.5px;color:#96707c">しょうごう：${esc(rank)}</span><br><span style="font-size:11.5px;color:#96707c">${got >= all ? 'ぜんぶ きいた！ すきなだけ ならして いいよ' : 'あそんで きこえた おとが ふえていく。タップで ならせる'}</span>`));
  GROUPS.forEach((g, gi) => {
    const es = L.filter((e) => e.g === gi); if (!es.length) return;
    body.appendChild(el('div', 'ti-sg', `${esc(g[0])}<i>${es.filter((e) => h[e.id]).length} / ${es.length}</i>`));
    const grid = el('div', 'ti-sgrid');
    for (const e of es) {
      const ok = !!h[e.id], b = el('button', 'ti-sr' + (ok ? '' : ' un'), ok ? `<i>${e.v ? '&#9786;' : e.loop ? '&#8734;' : '&#9834;'}</i><span>${esc(e.label)}</span>` : `<i>?</i><span>？？？<small>${esc(g[1])}</small></span>`);
      b.dataset.s = e.id;
      b.addEventListener('click', (ev) => {
        ev.stopPropagation(); sfx.unlock();
        if (!ok) { sfx.play('locked'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; }
        const sec = preview(e);
        for (const x of grid.parentNode.querySelectorAll('.ti-sr.on')) x.classList.remove('on');
        b.style.animationDuration = sec + 's'; void b.offsetWidth; b.classList.add('on'); // a pulse for as long as it sounds
      });
      grid.appendChild(b);
    }
    body.appendChild(grid);
  });
}
ext.zukanTabs.push({ id: 'snd', label: 'おと', render });
