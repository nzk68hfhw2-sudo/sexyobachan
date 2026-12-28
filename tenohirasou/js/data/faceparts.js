// Face part catalogue. Each table row is one selectable type.
// Painters (gfx/character/face.js) and builders (hair.js, parts3d.js, head.js) read these.

// ---- 輪郭 (head shapes) ----------------------------------------------------
// w/h/d: size, top: crown height, chin: chin length, jaw: jaw width (1 = round),
// pt: pointy chin, cheek: cheek bulge, temple: forehead width, sqr: square jaw
export const HEAD_SHAPES = [
  { n: 'まる', w: 1.0, h: 0.96, d: 0.94, top: 1.0, chin: 1.0, jaw: 1.0, pt: 0, cheek: 0.02, temple: 0, sqr: 0 },
  { n: 'たまご', w: 0.95, h: 1.02, d: 0.93, top: 1.02, chin: 1.08, jaw: 0.86, pt: 0.1, cheek: 0, temple: 0, sqr: 0 },
  { n: 'おもなが', w: 0.88, h: 1.12, d: 0.92, top: 1.04, chin: 1.14, jaw: 0.9, pt: 0.05, cheek: 0, temple: -0.02, sqr: 0 },
  { n: 'ふっくら', w: 1.06, h: 0.95, d: 0.96, top: 0.98, chin: 0.98, jaw: 1.02, pt: 0, cheek: 0.1, temple: -0.03, sqr: 0.05 },
  { n: 'しもぶくれ', w: 1.0, h: 1.0, d: 0.95, top: 1.0, chin: 1.0, jaw: 1.04, pt: 0, cheek: 0.16, temple: -0.1, sqr: 0.12 },
  { n: 'ぎゃく三角', w: 1.0, h: 1.0, d: 0.93, top: 1.0, chin: 1.1, jaw: 0.7, pt: 0.35, cheek: -0.03, temple: 0.05, sqr: 0 },
  { n: 'ベース', w: 1.02, h: 0.98, d: 0.94, top: 0.98, chin: 0.96, jaw: 1.0, pt: 0, cheek: 0.02, temple: 0, sqr: 0.3 },
  { n: 'しかく', w: 0.98, h: 1.0, d: 0.94, top: 0.94, chin: 0.94, jaw: 1.04, pt: -0.1, cheek: 0, temple: 0.08, sqr: 0.42 },
  { n: 'ひしがた', w: 1.0, h: 1.04, d: 0.93, top: 1.04, chin: 1.08, jaw: 0.78, pt: 0.2, cheek: 0.08, temple: -0.12, sqr: 0 },
  { n: 'ハート', w: 1.02, h: 0.98, d: 0.94, top: 0.98, chin: 1.06, jaw: 0.74, pt: 0.28, cheek: 0.06, temple: 0.1, sqr: 0 },
  { n: 'おにぎり', w: 1.02, h: 0.98, d: 0.95, top: 1.04, chin: 0.92, jaw: 1.08, pt: -0.08, cheek: 0.1, temple: -0.18, sqr: 0.22 },
  { n: 'まめ', w: 0.9, h: 0.92, d: 0.9, top: 0.96, chin: 0.96, jaw: 0.94, pt: 0, cheek: 0.04, temple: 0, sqr: 0 },
  { n: 'よこなが', w: 1.12, h: 0.88, d: 0.96, top: 0.94, chin: 0.92, jaw: 0.98, pt: 0, cheek: 0.06, temple: 0, sqr: 0.1 },
  { n: 'ほっそり', w: 0.9, h: 1.04, d: 0.9, top: 1.0, chin: 1.12, jaw: 0.76, pt: 0.22, cheek: -0.04, temple: 0, sqr: 0 },
];

// ---- 前髪 (front hair) -----------------------------------------------------
// kind: edge family. e: edge height (deg lat, lower = longer fringe), vol: thickness,
// part: where the hair parts (-1..1), rise: how far the part opens, slope: diagonal,
// scal/scalN: scalloped locks, ridge: strand grooves, temple: sideburn level (deg),
// pomp: front volume, extras: list of add-ons built by hair.js
export const HAIR_FRONT = [
  { n: 'なし', kind: 'none' },
  { n: 'ぱっつん', kind: 'fringe', e: 20, curve: 3, vol: 0.05, ridge: 0.1, ridgeN: 16, temple: -12 },
  { n: 'オンまゆ', kind: 'fringe', e: 32, curve: 2, vol: 0.05, ridge: 0.1, ridgeN: 16, temple: -8 },
  { n: 'ななめ（左）', kind: 'swept', e: 23, slope: 12, vol: 0.055, ridge: 0.16, ridgeN: 9, temple: -10 },
  { n: 'ななめ（右）', kind: 'swept', e: 23, slope: -12, vol: 0.055, ridge: 0.16, ridgeN: 9, temple: -10 },
  { n: 'センター分け', kind: 'part', e: 17, part: 0, rise: 34, pw: 0.34, vol: 0.055, ridge: 0.12, ridgeN: 10, temple: -14 },
  { n: 'かきあげ', kind: 'part', e: 30, part: -0.35, rise: 24, pw: 0.5, vol: 0.075, pomp: 0.05, ridge: 0.2, ridgeN: 7, temple: -6 },
  { n: 'シースルー', kind: 'fringe', e: 21, curve: 3, vol: 0.04, scal: 9, scalN: 9, ridge: 0.05, ridgeN: 18, temple: -12 },
  { n: 'ひめカット', kind: 'fringe', e: 20, curve: 1, vol: 0.05, ridge: 0.08, ridgeN: 16, temple: -12, extras: [['hime']] },
  { n: 'かため隠れ', kind: 'swept', e: 6, slope: 22, vol: 0.06, ridge: 0.2, ridgeN: 7, temple: -16 },
  { n: 'めかくれ', kind: 'fringe', e: -6, curve: 2, vol: 0.055, scal: 3, scalN: 7, ridge: 0.12, ridgeN: 14, temple: -18 },
  { n: 'エムじ', kind: 'm', e: 38, dip: 12, vol: 0.045, ridge: 0.1, ridgeN: 8, temple: 2 },
  { n: 'オールバック', kind: 'up', e: 46, vol: 0.05, ridge: 0.22, ridgeN: 9, temple: 4 },
  { n: 'リーゼント', kind: 'up', e: 40, vol: 0.06, pomp: 0.2, ridge: 0.12, ridgeN: 7, temple: 2 },
  { n: 'ツンツン', kind: 'fringe', e: 26, curve: 4, vol: 0.06, scal: 12, scalN: 6, sharp: 1, ridge: 0.1, ridgeN: 6, temple: -2 },
  { n: 'しょっかく', kind: 'part', e: 20, part: 0, rise: 26, pw: 0.3, vol: 0.05, ridge: 0.12, ridgeN: 10, temple: -12, extras: [['locks', 0.2, 0.36]] },
  { n: 'アシメ', kind: 'swept', e: 20, slope: -18, vol: 0.055, scal: 5, scalN: 5, ridge: 0.12, ridgeN: 8, temple: -10 },
  { n: 'まるおでこ', kind: 'up', e: 34, round: 8, vol: 0.04, ridge: 0.06, ridgeN: 12, temple: -2 },
  { n: 'くるん', kind: 'fringe', e: 22, curve: 5, vol: 0.085, ridge: 0.06, ridgeN: 10, temple: -12, lip: 1 },
  { n: 'しちさん', kind: 'part', e: 28, part: 0.45, rise: 20, pw: 0.22, vol: 0.05, slope: 6, ridge: 0.18, ridgeN: 9, temple: 0 },
  { n: 'アホ毛', kind: 'fringe', e: 20, curve: 3, vol: 0.05, ridge: 0.1, ridgeN: 16, temple: -12, extras: [['ahoge']] },
  { n: 'ギザギザ', kind: 'fringe', e: 20, curve: 2, vol: 0.05, scal: 9, scalN: 8, sharp: 1, ridge: 0.08, ridgeN: 8, temple: -10 },
  { n: 'ちょんまげ', kind: 'up', e: 40, vol: 0.045, ridge: 0.12, ridgeN: 10, temple: -2, extras: [['tuft']] },
  { n: 'たてがみ', kind: 'up', e: 36, vol: 0.035, ridge: 0.05, ridgeN: 8, temple: 4, extras: [['mohawk']] },
];

// ---- 後ろ髪 (back hair) ----------------------------------------------------
// nape: back edge (deg lat), ear: edge height around ears (deg; low = ears covered),
// vol: thickness, lump: bumpy volume (curls), drop: hanging hair {len, sideLen, from, shape...}
export const HAIR_BACK = [
  { n: 'なし', kind: 'none' },
  { n: 'ベリーショート', nape: -22, ear: 14, vol: 0.035 },
  { n: 'ショート', nape: -34, ear: 4, vol: 0.055, scal: 4, scalN: 9 },
  { n: 'かりあげ', nape: -6, ear: 22, vol: 0.05, under: 1 },
  { n: 'マッシュ', nape: -24, ear: -6, vol: 0.075, lip: 1 },
  { n: 'ボブ', nape: -30, ear: -30, vol: 0.06, drop: { len: 0.4, side: 0.4, from: 62, curl: -0.25 } },
  { n: 'うちまきボブ', nape: -30, ear: -30, vol: 0.065, drop: { len: 0.5, side: 0.5, from: 58, curl: -0.6, puff: 0.1 } },
  { n: 'そとハネ', nape: -30, ear: -30, vol: 0.06, drop: { len: 0.52, side: 0.52, from: 60, curl: 0.55 } },
  { n: 'ミディアム', nape: -30, ear: -30, vol: 0.06, drop: { len: 0.72, side: 0.62, from: 62, curl: -0.12 } },
  { n: 'ロング', nape: -30, ear: -30, vol: 0.06, drop: { len: 1.15, side: 0.66, from: 64, curl: -0.08 } },
  { n: 'ゆるウェーブ', nape: -30, ear: -30, vol: 0.065, drop: { len: 1.05, side: 0.66, from: 64, wave: 0.045, waveN: 3.2, puff: 0.08 } },
  { n: 'スーパーロング', nape: -30, ear: -30, vol: 0.06, drop: { len: 1.75, side: 0.66, from: 66, curl: -0.05, vcut: 0.12 } },
  { n: 'ポニーテール', nape: -26, ear: 8, vol: 0.05, tails: [{ at: [180, 18], len: 0.7, r: 0.1, droop: 0.9 }] },
  { n: 'ハイポニー', nape: -26, ear: 8, vol: 0.05, tails: [{ at: [180, 48], len: 0.85, r: 0.105, droop: 0.75, lift: 0.2 }] },
  { n: 'サイドテール', nape: -26, ear: 6, vol: 0.05, tails: [{ at: [108, 22], len: 0.66, r: 0.095, droop: 1 }] },
  { n: 'ツインテール', nape: -26, ear: 6, vol: 0.05, tails: [{ at: [112, 4], len: 0.72, r: 0.085, droop: 1, sym: 1 }] },
  { n: 'ツーサイドアップ', nape: -30, ear: -30, vol: 0.06, drop: { len: 0.8, side: 0.62, from: 64, curl: -0.1 }, tails: [{ at: [118, 44], len: 0.5, r: 0.06, droop: 0.9, sym: 1, lift: 0.12 }] },
  { n: 'おさげ', nape: -28, ear: -10, vol: 0.055, tails: [{ at: [120, -22], len: 0.62, r: 0.075, droop: 1.05, sym: 1, braid: 5 }] },
  { n: 'みつあみ', nape: -28, ear: 4, vol: 0.05, tails: [{ at: [180, -8], len: 0.95, r: 0.085, droop: 1.05, braid: 7 }] },
  { n: 'おだんご', nape: -26, ear: 8, vol: 0.05, buns: [{ at: [180, 58], r: 0.17 }] },
  { n: 'ダブルおだんご', nape: -26, ear: 6, vol: 0.05, buns: [{ at: [128, 52], r: 0.135, sym: 1 }] },
  { n: 'ローシニヨン', nape: -26, ear: 2, vol: 0.05, buns: [{ at: [180, -14], r: 0.15, flat: 0.8 }] },
  { n: 'たてロール', nape: -28, ear: -12, vol: 0.055, tails: [{ at: [112, -8], len: 0.7, r: 0.085, droop: 1, sym: 1, drill: 2.6 }] },
  { n: 'アフロ', nape: -26, ear: -4, vol: 0.2, lump: 0.045, lumpN: 9, all: 1 },
  { n: 'くるくるパーマ', nape: -30, ear: -14, vol: 0.085, lump: 0.05, lumpN: 13, all: 1 },
  { n: 'ウルフ', nape: -34, ear: -8, vol: 0.06, scal: 5, scalN: 8, drop: { len: 0.62, side: 0.3, from: 96, curl: 0.25, ends: 0.07, endsN: 9, narrow: 0.86 } },
];

// ---- 眉 (brows) ------------------------------------------------------------
// L: half length, t1/t2: inner/outer thickness, arch: height of the arch,
// peak: arch position (0 inner..1 outer), drop: outer end drop, st: style
export const BROWS = [
  { n: 'ふつう', L: 24, t1: 8, t2: 4, arch: 5, peak: 0.55, drop: 2 },
  { n: 'ほそめ', L: 25, t1: 4, t2: 2.5, arch: 5, peak: 0.6, drop: 2 },
  { n: 'ふとめ', L: 25, t1: 13, t2: 8, arch: 4, peak: 0.5, drop: 2 },
  { n: 'へいこう', L: 25, t1: 7, t2: 6, arch: 0.5, peak: 0.5, drop: 0 },
  { n: 'アーチ', L: 25, t1: 6, t2: 3, arch: 11, peak: 0.5, drop: 7 },
  { n: 'きりっと', L: 26, t1: 8, t2: 3, arch: 3, peak: 0.75, drop: -7 },
  { n: 'こまり', L: 24, t1: 6, t2: 5, arch: 2, peak: 0.3, drop: 11 },
  { n: 'まろ', L: 9, t1: 12, t2: 12, arch: 0, peak: 0.5, drop: 0, st: 'oval' },
  { n: 'ちょこん', L: 13, t1: 8, t2: 6, arch: 2, peak: 0.5, drop: 0 },
  { n: 'げじげじ', L: 26, t1: 14, t2: 10, arch: 4, peak: 0.5, drop: 2, st: 'bushy' },
  { n: 'さんかく', L: 20, t1: 13, t2: 1.5, arch: 2, peak: 0.3, drop: 3 },
  { n: 'やま', L: 24, t1: 7, t2: 4, arch: 12, peak: 0.6, drop: 3, st: 'angle' },
  { n: 'ながめ', L: 32, t1: 6, t2: 3, arch: 6, peak: 0.55, drop: 5 },
  { n: 'スリット', L: 25, t1: 9, t2: 5, arch: 4, peak: 0.6, drop: 0, st: 'slit' },
  { n: 'つながり', L: 26, t1: 9, t2: 6, arch: 3, peak: 0.5, drop: 2, st: 'uni' },
  { n: 'うすめ', L: 23, t1: 7, t2: 4, arch: 4, peak: 0.55, drop: 2, st: 'faint' },
  { n: 'しりあがり', L: 25, t1: 5, t2: 4, arch: 0, peak: 0.5, drop: -10 },
  { n: 'しりさがり', L: 25, t1: 5, t2: 5, arch: 0, peak: 0.5, drop: 10 },
  { n: 'てん', L: 5, t1: 9, t2: 9, arch: 0, peak: 0.5, drop: 0, st: 'oval' },
  { n: 'なみ', L: 25, t1: 6, t2: 4, arch: 6, peak: 0.3, drop: -4, st: 'wave' },
  { n: 'なし', L: 0, t1: 0, t2: 0, arch: 0, peak: 0.5, drop: 0, st: 'none' },
];

// ---- 目 (eyes) -------------------------------------------------------------
// st: std | dot | bead | arc | line | ring | spiral
// w: half width, up/lo: upper/lower lid height, ci/co: inner/outer corner offset (+ = down),
// kx: lid roundness, ir: iris radius, pu: pupil ratio, hl: highlight style, lash: lash style,
// lid: 0 none, 1 double-lid line, 2 heavy lid, cut: resting openness (sleepy types)
export const EYES = [
  { n: 'まる', st: 'std', w: 20, up: 20, lo: 19, ir: 13, pu: 0.5, hl: 1, lash: 1 },
  { n: 'アーモンド', st: 'std', w: 27, up: 15, lo: 13, ci: 3, co: -1, ir: 12.5, pu: 0.48, hl: 1, lash: 1 },
  { n: 'たれ', st: 'std', w: 26, up: 16, lo: 14, ci: -3, co: 6, ir: 13, pu: 0.5, hl: 1, lash: 1 },
  { n: 'つり', st: 'std', w: 27, up: 14, lo: 12, ci: 5, co: -6, ir: 11.5, pu: 0.5, hl: 1, lash: 2 },
  { n: 'ぱっちり', st: 'std', w: 24, up: 23, lo: 20, ir: 16, pu: 0.5, hl: 2, lash: 4, lid: 1 },
  { n: 'ねむた', st: 'std', w: 26, up: 17, lo: 14, ir: 13, pu: 0.5, hl: 1, lash: 1, lid: 2, cut: 0.6 },
  { n: 'じとー', st: 'std', w: 27, up: 16, lo: 13, ir: 10, pu: 0.55, hl: 0, lash: 2, cut: 0.52, flatTop: 1 },
  { n: 'ほそめ', st: 'std', w: 28, up: 9, lo: 8, ci: 1, co: -1, ir: 8.5, pu: 0.55, hl: 1, lash: 1 },
  { n: 'くりくり', st: 'bead', w: 15, up: 17, ir: 15, hl: 3 },
  { n: 'てん', st: 'dot', w: 7, up: 7, hl: 0 },
  { n: 'たてなが', st: 'dot', w: 8, up: 15, hl: 1 },
  { n: 'にっこり', st: 'arc', w: 22, up: 11 },
  { n: 'いちもんじ', st: 'line', w: 22, up: 0 },
  { n: 'さんぱく', st: 'std', w: 25, up: 17, lo: 16, ir: 8, pu: 0.55, hl: 1, lash: 1 },
  { n: 'きらきら', st: 'std', w: 24, up: 23, lo: 21, ir: 17.5, pu: 0.42, hl: 4, lash: 3 },
  { n: 'まつげ', st: 'std', w: 25, up: 17, lo: 15, ci: 2, co: -1, ir: 13, pu: 0.5, hl: 1, lash: 4 },
  { n: 'したまつげ', st: 'std', w: 24, up: 18, lo: 17, ir: 13.5, pu: 0.5, hl: 1, lash: 5 },
  { n: 'ねこ', st: 'std', w: 26, up: 17, lo: 14, ci: 4, co: -5, ir: 13.5, pu: 0.5, hl: 1, lash: 3, slit: 1 },
  { n: 'ふたえ', st: 'std', w: 26, up: 16, lo: 14, ci: 1, co: 0, ir: 12.5, pu: 0.5, hl: 1, lash: 1, lid: 1 },
  { n: 'どんぐり', st: 'std', w: 22, up: 14, lo: 21, ir: 13.5, pu: 0.5, hl: 2, lash: 2, flatTop: 1 },
  { n: 'しずく', st: 'std', w: 24, up: 18, lo: 17, ci: -6, co: 8, ir: 13, pu: 0.5, hl: 2, lash: 1 },
  { n: 'きつね', st: 'std', w: 29, up: 10, lo: 8, ci: 7, co: -8, ir: 8.5, pu: 0.55, hl: 0, lash: 3 },
  { n: 'うるうる', st: 'std', w: 24, up: 22, lo: 22, ir: 18.5, pu: 0.4, hl: 5, lash: 1 },
  { n: 'リング', st: 'ring', w: 15, up: 15 },
  { n: 'ぐるぐる', st: 'spiral', w: 17, up: 17 },
  { n: 'よこなが', st: 'dot', w: 15, up: 7, hl: 0 },
  { n: 'はんげつ', st: 'std', w: 25, up: 20, lo: 4, ir: 12, pu: 0.5, hl: 1, lash: 2, kx: 0.6, iy: -4 },
  { n: 'さんかく', st: 'std', w: 26, up: 12, lo: 12, ci: 9, co: -4, ir: 10, pu: 0.55, hl: 0, lash: 2, flatTop: 1 },
  { n: 'しかく', st: 'std', w: 21, up: 17, lo: 17, ir: 11, pu: 0.5, hl: 1, lash: 1, kx: 0.95 },
  { n: 'ごま', st: 'dot', w: 4.5, up: 4.5, hl: 0 },
  { n: 'ビーズ', st: 'bead', w: 10, up: 10, ir: 10, hl: 1 },
  { n: 'ねぼけ', st: 'std', w: 24, up: 18, lo: 16, ir: 13, pu: 0.5, hl: 0, lash: 1, cut: 0.4, lid: 2 },
];

// ---- 鼻 (noses) ------------------------------------------------------------
// 3D clay noses: k = kind, w/h/d = size. drawn: painted on the face instead.
export const NOSES = [
  { n: 'ちょこん', k: 'ball', w: 0.05, h: 0.045, d: 0.05 },
  { n: 'まる', k: 'ball', w: 0.075, h: 0.07, d: 0.075 },
  { n: 'だんご', k: 'ball', w: 0.105, h: 0.085, d: 0.09 },
  { n: 'しずく', k: 'drop', w: 0.07, h: 0.11, d: 0.075 },
  { n: 'すじ', k: 'bridge', w: 0.05, h: 0.16, d: 0.07 },
  { n: 'たかめ', k: 'bridge', w: 0.065, h: 0.19, d: 0.11 },
  { n: 'さんかく', k: 'wedge', w: 0.085, h: 0.1, d: 0.085 },
  { n: 'つん', k: 'snub', w: 0.06, h: 0.07, d: 0.085 },
  { n: 'わし', k: 'hook', w: 0.07, h: 0.17, d: 0.12 },
  { n: 'よこひろ', k: 'ball', w: 0.13, h: 0.065, d: 0.07 },
  { n: 'ぶた', k: 'pig', w: 0.1, h: 0.08, d: 0.075 },
  { n: 'のっぽ', k: 'long', w: 0.055, h: 0.055, d: 0.2 },
  { n: 'てんてん', drawn: 'dots' },
  { n: 'くのじ', drawn: 'ku' },
  { n: 'かげ', drawn: 'shade' },
  { n: 'エル', drawn: 'el' },
  { n: 'なし', drawn: 'none' },
];

// ---- 口 (mouths) -----------------------------------------------------------
// st: line | lips | open | cat | wave | o | tri | zig | dot | smirk | grin | buck | tongue | fang | pout
// w: half width, c: curve (+ smile / - frown), lw: line width, f: fullness
export const MOUTHS = [
  { n: 'にこ', st: 'line', w: 24, c: 9, lw: 4.5 },
  { n: 'ちいさめ', st: 'line', w: 12, c: 4, lw: 4.5 },
  { n: 'まっすぐ', st: 'line', w: 18, c: 0, lw: 4.5 },
  { n: 'への字', st: 'line', w: 18, c: -7, lw: 4.5 },
  { n: 'おおきくにこ', st: 'line', w: 36, c: 15, lw: 5 },
  { n: 'えくぼ', st: 'line', w: 24, c: 8, lw: 4.5, dimple: 1 },
  { n: 'うすリップ', st: 'lips', w: 22, c: 4, f: 0.7 },
  { n: 'ふっくらリップ', st: 'lips', w: 22, c: 3, f: 1.25 },
  { n: 'ちょこリップ', st: 'lips', w: 13, c: 2, f: 1.1 },
  { n: 'ほほえみリップ', st: 'lips', w: 26, c: 9, f: 0.9 },
  { n: 'ぱかっ', st: 'open', w: 22, c: 6, depth: 16, tongue: 1 },
  { n: 'にかっ', st: 'grin', w: 28, c: 10, depth: 15 },
  { n: 'わー', st: 'open', w: 26, c: 8, depth: 24, tongue: 1, teeth: 1 },
  { n: 'ねこぐち', st: 'cat', w: 20, c: 7, lw: 4.5 },
  { n: 'なみなみ', st: 'wave', w: 22, c: 0, lw: 4.5 },
  { n: 'お', st: 'o', w: 8, c: 0 },
  { n: 'さんかく', st: 'tri', w: 14, c: 0, depth: 14 },
  { n: 'ぎざぎざ', st: 'zig', w: 22, c: 0, lw: 4 },
  { n: 'ちょん', st: 'dot', w: 4.5, c: 0 },
  { n: 'にやり', st: 'smirk', w: 22, c: 8, lw: 4.5 },
  { n: 'でっぱ', st: 'buck', w: 20, c: 6, lw: 4.5 },
  { n: 'ぺろり', st: 'tongue', w: 20, c: 8, lw: 4.5 },
  { n: 'やえば', st: 'fang', w: 22, c: 8, lw: 4.5 },
  { n: 'とがらせ', st: 'pout', w: 10, c: 0, f: 1 },
  { n: 'むすび', st: 'line', w: 26, c: -1, lw: 6 },
  { n: 'ゆる', st: 'line', w: 16, c: 12, lw: 4.5 },
  { n: 'おちょぼ', st: 'lips', w: 9, c: 1, f: 1.4 },
  { n: 'しかくぐち', st: 'box', w: 18, c: 0, depth: 14 },
];

// ---- 耳 (ears) -------------------------------------------------------------
// s: size, out: how far it sticks out, pt: pointed top, lobe: big lobe, len: long,
// y: height offset (deg), sq: squareness
export const EARS = [
  { n: 'ふつう', s: 1, out: 0.5 },
  { n: 'ちいさめ', s: 0.72, out: 0.4 },
  { n: 'おおきめ', s: 1.3, out: 0.6 },
  { n: 'たち耳', s: 1.1, out: 1.0 },
  { n: 'ねかせ', s: 1, out: 0.15 },
  { n: 'とがり', s: 1.05, out: 0.55, pt: 0.5 },
  { n: 'ながとがり', s: 1.1, out: 0.7, pt: 1.2 },
  { n: 'ふくみみ', s: 1.1, out: 0.5, lobe: 0.8 },
  { n: 'まる', s: 1.05, out: 0.75, round: 1 },
  { n: 'しかく', s: 1, out: 0.5, sq: 1 },
  { n: 'うえつき', s: 0.95, out: 0.6, y: 12 },
  { n: 'したつき', s: 0.95, out: 0.5, y: -12 },
  { n: 'なし', s: 0 },
];

// ---- ほくろ・そばかす ---------------------------------------------------------
export const MARKS = [
  'なし', 'なきぼくろ（左）', 'なきぼくろ（右）', 'くちもと（左）', 'くちもと（右）', 'ほっぺ',
  'あご', 'おでこ', 'ふたつぼくろ', 'そばかす（うすめ）', 'そばかす（しっかり）', 'そばかす（いっぱい）',
  'ハートシール', 'ほしシール', 'ばんそうこう', 'きずあと',
].map((n) => ({ n }));

// ---- メイク -----------------------------------------------------------------
export const MAKEUPS = [
  'なし', 'まるチーク', 'ふんわりチーク', 'めした赤み', 'ぐるぐるほっぺ', 'ななめせんチーク',
  'ブラウンシャドウ', 'ピンクシャドウ', 'ブルーシャドウ', 'スモーキー', 'はねあげライン', 'なみだぶくろ',
  'キラキラ', 'はなチーク', 'くま', 'ピエロほっぺ', 'ひやけ',
].map((n) => ({ n }));

// ---- ひげ -------------------------------------------------------------------
export const BEARDS = [
  'なし', 'ぶしょうひげ', 'ちょびひげ', 'くるんひげ', 'ハの字ひげ', 'あごひげ',
  'ちょんあご', 'あごライン', 'もじゃ（みじかめ）', 'もじゃ（ながめ）', 'もみあげ＋くち', 'まるひげ',
  'えんぴつひげ', 'どろぼうひげ',
].map((n) => ({ n }));

// ---- メガネ ------------------------------------------------------------------
// w/h: lens half size, n2: superellipse exponent, r: rim thickness, skew: cat-eye lift,
// lens: opacity, tint: lens colour, half: no lower rim, rimless, mono: one lens
export const GLASSES_TYPES = [
  { n: 'なし' },
  { n: 'まる', w: 0.105, h: 0.105, n2: 2, r: 0.011, lens: 0.12 },
  { n: 'スクエア', w: 0.12, h: 0.08, n2: 5, r: 0.012, lens: 0.12 },
  { n: 'オーバル', w: 0.12, h: 0.075, n2: 2, r: 0.01, lens: 0.12 },
  { n: 'ウェリントン', w: 0.125, h: 0.1, n2: 3.4, r: 0.017, lens: 0.12, trap: 0.14 },
  { n: 'ボストン', w: 0.115, h: 0.105, n2: 2.5, r: 0.012, lens: 0.12, trap: 0.1 },
  { n: 'キャットアイ', w: 0.125, h: 0.08, n2: 3, r: 0.015, lens: 0.12, skew: 0.3 },
  { n: 'ハーフリム', w: 0.12, h: 0.08, n2: 4, r: 0.013, lens: 0.12, half: 1 },
  { n: 'ふちなし', w: 0.115, h: 0.08, n2: 4, r: 0.004, lens: 0.2, rimless: 1 },
  { n: 'ふとぶち', w: 0.125, h: 0.095, n2: 3.2, r: 0.024, lens: 0.12 },
  { n: 'ティアドロップ', w: 0.125, h: 0.105, n2: 2.4, r: 0.009, lens: 0.3, tint: '#6a7a5a', drop: 0.3 },
  { n: 'まるサングラス', w: 0.105, h: 0.105, n2: 2, r: 0.012, lens: 0.88, tint: '#1e1a1a' },
  { n: 'かくサングラス', w: 0.13, h: 0.085, n2: 5, r: 0.018, lens: 0.9, tint: '#1e1a1a' },
  { n: 'かためがね', w: 0.1, h: 0.1, n2: 2, r: 0.01, lens: 0.15, mono: 1 },
  { n: 'ハート', w: 0.115, h: 0.105, shape: 'heart', r: 0.013, lens: 0.45, tint: '#e06a8a' },
  { n: 'びんぞこ', w: 0.11, h: 0.11, n2: 2, r: 0.02, lens: 0.78, tint: '#eef2f0', swirl: 1 },
  { n: 'ほし', w: 0.12, h: 0.115, shape: 'star', r: 0.013, lens: 0.5, tint: '#e9b949' },
];

export const PART_TABLES = {
  shape: HEAD_SHAPES, front: HAIR_FRONT, back: HAIR_BACK, brow: BROWS, eye: EYES, nose: NOSES,
  mouth: MOUTHS, ear: EARS, mark: MARKS, makeup: MAKEUPS, beard: BEARDS, glasses: GLASSES_TYPES,
};

export const PART_LABELS = {
  shape: 'りんかく', front: 'まえがみ', back: 'うしろがみ', brow: 'まゆ', eye: 'め', nose: 'はな',
  mouth: 'くち', ear: 'みみ', mark: 'ほくろ', makeup: 'メイク', beard: 'ひげ', glasses: 'メガネ',
};
