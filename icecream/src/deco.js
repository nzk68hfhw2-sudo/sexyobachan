// おみせの かざりつけ: something to spend money on once everything else is bought.
// Wall, floor, sign + counter trim, lamp colour and the bell. Only colours, light colours, repaints of canvases that
// exist anyway (same size) and synthesis numbers: no new textures or meshes, no material feature is switched.
import { G } from './core.js';
import { shop } from './shop.js';
import { S, ext, saveSoon } from './state.js';
import { ui, el, esc, button, toysCss } from './ui.js';
import { sfx } from './audio.js';
import { SIGNS } from './texts.js';
import { FONT, roundRect } from './tex.js';
import { rgbCss } from './util.js';

const P = [0, 800, 1500, 2500]; // price by option (the first of every kind is what the shop starts with)
// kind -> [id, title, options]; option: n name, then what it sets
export const DECO = [
  ['wall', 'かべ', [
    { n: 'さくら', a: 0xfff3e4, b: 0xffdbe6, w: 0xbfeadb },
    { n: 'ミント', a: 0xf5fff9, b: 0xc8ecd9, w: 0xffd0dd },
    { n: 'そらいろ', a: 0xf4faff, b: 0xcbe4f6, w: 0xffefb0 },
    { n: 'ゆうやけ', a: 0xfff2de, b: 0xffcc9e, w: 0xd9ccf5 }]],
  ['floor', 'ゆか', [
    { n: 'ピンク', a: 0xffd3df, b: 0xfff7ea },
    { n: 'ミント', a: 0xb9e6d3, b: 0xfffaf0 },
    { n: 'レモン', a: 0xffe592, b: 0xfffdf2 },
    { n: 'チョコ', a: 0x6f4630, b: 0xfff1d6 }]],
  ['sign', 'かんばん', [
    { n: 'いちご', a: 0xff8fb3, b: 0xff6f9f },
    { n: 'ソーダ', a: 0x74c6ec, b: 0x3a9fd4 },
    { n: 'メロン', a: 0x74d6a8, b: 0x2fa873 },
    { n: 'ぶどう', a: 0xab90e2, b: 0x8763d4 }]],
  // lamp: bulb, glow (+ opacity), sun colour, sky / ground colour of the ambient light
  // (the light itself is tinted only a little: a flavour must still look like itself under every lamp)
  ['lamp', 'あかり', [
    { n: 'ふつう', a: 0xfff6dc, b: 0xfff0c8, o: 0.35, s: 0xfff1dd, h: 0xfff4f8, g: 0xffc9d6 },
    { n: 'ぽかぽか', a: 0xffe6b0, b: 0xffcf8a, o: 0.55, s: 0xffe9ca, h: 0xfff0e2, g: 0xffc9c0 },
    { n: 'すずしげ', a: 0xf0f8ff, b: 0xcfe8ff, o: 0.45, s: 0xecf3ff, h: 0xf0f6ff, g: 0xd2e0ff },
    { n: 'ゆめかわ', a: 0xffe0f6, b: 0xffb8ec, o: 0.55, s: 0xffe9f2, h: 0xfcebff, g: 0xe6ccff }]],
  // bell: colour of the two bells; the timbre itself is table BELLS in audio.js (same order)
  ['bell', 'ベルの ねいろ', [
    { n: 'しんちゅう', a: 0xf6c654 },
    { n: 'ふうりん', a: 0xbfe6f5 },
    { n: 'もくぎょ', a: 0xb5835a },
    { n: 'おりん', a: 0xa98f5c }]],
];
const cur = {}; // what is on the room right now
let ref = null, pv = null; // save object the room was last matched to; option being previewed { kind: index }
const sel = (k) => { const d = S.save.deco || {}; return pv && pv[k] != null ? pv[k] : d[k] | 0; };
const owns = (k, i) => !i || !!(S.save.decoOwn && S.save.decoOwn[k + i]);

const PAINT = {
  wall(o) { // the one stripe canvas all wall textures share
    const D = shop.deco, c = D.wall[0].image, x = c.getContext('2d'), q = c.width / 2;
    for (let i = 0; i < 2; i++) { x.fillStyle = rgbCss(i % 2 ? o.a : o.b); x.fillRect(i * q, 0, q + 1, c.height); }
    for (const t of D.wall) t.needsUpdate = true; D.wains.color.setHex(o.w);
  },
  floor(o) {
    const t = shop.deco.floor, c = t.image, x = c.getContext('2d'), q = c.width / 2;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      x.fillStyle = rgbCss((i + j) % 2 ? o.a : o.b); x.fillRect(i * q, j * q, q, q);
      x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(i * q + 2, j * q + 2, q - 4, 3);
      x.fillStyle = 'rgba(120,90,110,0.10)'; x.fillRect(i * q, j * q + q - 2, q, 2); x.fillRect(i * q + q - 2, j * q, 2, q);
    }
    t.needsUpdate = true;
  },
  sign(o) {
    const t = shop.deco.sign, x = t.image.getContext('2d');
    x.clearRect(0, 0, 512, 128); x.fillStyle = rgbCss(o.a); roundRect(x, 0, 0, 512, 128, 40); x.fill(); x.fillStyle = '#fffdf7'; roundRect(x, 10, 10, 492, 108, 32); x.fill();
    x.fillStyle = rgbCss(o.b); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 50px ${FONT}`; x.fillText(SIGNS.shop, 256, 68);
    t.needsUpdate = true; for (const m of shop.deco.trim) m.color.setHex(o.a);
  },
  lamp(o) {
    for (const m of shop.deco.bulbs) m.color.setHex(o.a);
    for (const m of shop.deco.glows) { m.color.setHex(o.b); m.opacity = o.o; }
    G.sun.color.setHex(o.s); G.hemi.color.setHex(o.h); G.hemi.groundColor.setHex(o.g);
  },
  bell(o, i) { for (const m of shop.deco.brass) { if (m.c0 == null) m.c0 = m.color.getHex(); m.color.setHex(i ? o.a : m.c0); } sfx.setBell(i); }, // (the two bells start in slightly different brass)
};
// put the saved choice (or the one being previewed) on the room; only what differs is touched
export function applyDeco() {
  for (const [k, , opts] of DECO) { const i = opts[sel(k)] ? sel(k) : 0; if ((cur[k] | 0) !== i) { cur[k] = i; PAINT[k](opts[i], i); } }
  G.invalidate();
}
// every frame (cheap): a save that was loaded / reset, or a preview left behind by a closed panel
export function decoTick() {
  if (ref !== S.save.deco || (pv && !ui.modalOpen)) { ref = S.save.deco; pv = null; applyDeco(); }
}

const css = (h) => '#' + h.toString(16).padStart(6, '0');
// a little picture of the shop with the chosen (or previewed) things: the scene itself is mostly hidden by the panel
function card() {
  const o = {}; for (const [k, , opts] of DECO) o[k] = opts[sel(k)] || opts[0];
  return `<div class="ti-dv" style="background:repeating-linear-gradient(90deg,${css(o.wall.b)} 0 24px,${css(o.wall.a)} 24px 48px)">`
    + `<u style="background:${css(o.wall.w)}"></u><s style="background:repeating-conic-gradient(${css(o.floor.a)} 0 25%,${css(o.floor.b)} 0 50%) 0 0/40px 40px"></s>`
    + `<b style="border-color:${css(o.sign.a)};color:${css(o.sign.b)}">${esc(SIGNS.shop)}</b>`
    + `<i style="background:${css(o.lamp.a)};box-shadow:0 0 18px 12px ${css(o.lamp.b)}99"></i><em style="background:${css(o.bell.a)}"></em>`
    + `<span style="background:${css(o.lamp.s)}"></span></div>`;
}
function render(body, rerender) {
  toysCss();
  const save = S.save, d = save.deco || (save.deco = {});
  ref = save.deco; // (created just now: nothing to repaint)
  const own = save.decoOwn || (save.decoOwn = {});
  body.appendChild(el('div', 'ti-note', `しょじきん <b>¥${save.money}</b><br><span style="font-size:11.5px;color:#96707c">えらぶと ためせる。かったら いつでも きがえ OK</span>`));
  const pic = el('div', '', card()); body.appendChild(pic);
  for (const [k, title, opts] of DECO) {
    body.appendChild(el('div', 'ti-sg', esc(title)));
    const row = el('div', 'ti-drow'), buy = el('div', 'ti-dbuy');
    opts.forEach((o, i) => {
      const mine = owns(k, i), on = (d[k] | 0) === i, try1 = pv && pv[k] === i && !mine;
      const b = el('button', 'ti-do' + (on ? ' sel' : '') + (try1 ? ' pv' : ''), `<i style="background:linear-gradient(135deg,${css(o.a)} 50%,${css(o.b == null ? o.a : o.b)} 50%)"></i><span>${esc(o.n)}</span><em>${on ? 'つかってる' : mine ? 'もってる' : '¥' + P[i]}</em>`);
      b.addEventListener('click', (ev) => {
        ev.stopPropagation(); sfx.unlock();
        if (mine) { pv = null; d[k] = i; saveSoon(); } else pv = { [k]: i }; // not bought yet: try it on
        applyDeco(); sfx.play('paint', { vol: mine ? 1 : 0.6 }); if (k === 'bell') sfx.play('servebell', { delay: 0.3 });
        rerender();
      });
      row.appendChild(b);
      if (try1) {
        const bb = button(`「${esc(o.n)}」を かう　¥${P[i]}`, 'small mint', () => {
          if (save.money < P[i]) { sfx.play('error'); ui.toast('おかねが たりない…'); return; }
          save.money -= P[i]; own[k + i] = 1; d[k] = i; pv = null; saveSoon(); applyDeco();
          sfx.play('buy'); for (let n = 0; n < 5; n++) setTimeout(() => sfx.play('money'), 90 + n * 55); sfx.play('paint', { delay: 0.4 }); // (coins counted out, then the brush)
          ui.toast('もようがえ かんりょう！'); rerender();
        }, null);
        if (save.money < P[i]) bb.style.filter = 'grayscale(.8)';
        buy.appendChild(bb);
      }
    });
    body.appendChild(row); if (buy.firstChild) body.appendChild(buy);
  }
}
ext.shopTabs.push({ id: 'deco', label: 'かざり', render });
