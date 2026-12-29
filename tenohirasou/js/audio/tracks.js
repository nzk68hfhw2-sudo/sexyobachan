// The tunes. All written for this game.
// lead: one string per bar, one token per step: 1-7 = scale degree ( ' = octave up, "," = octave down ), - = hold, . = rest
// chords: scale degree of each bar's chord ("1/5" = two chords in a bar). comp / bass: chord tone index (0 root, 1 third, 2 fifth, 3 top), x = whole chord
// drums: k kick, h hat, s shaker, n snare, w wood block, r rim, t big drum, b bell, c clap
export const TRACKS = {
  // title screen: a kalimba on a quiet morning
  title: { n: 'てのひらの朝', bpm: 80, key: 60, inst: 'kalimba', leadOct: 1, compInst: 'pad', compLen: 8, vol: { lead: 0.16, comp: 0.05, bass: 0.13 },
    chords: '1 5 6 4 1 5 4 5',
    lead: ['3 - 5 - 1\' - 5 -', '2 - 5 - 7 - 5 -', '1 - 3 - 6 - 5 3', '4 - - 3 4 - 6 -', '5 - 3\' - 2\' 1\' 5 -', '7 - 2\' - 7 5 4 -', '6 - 4 - 1\' - 6 -', '5 - - 2 5 - - .'],
    comp: 'x . . . . . . .', bass: '0 - - . 2 - - .' },
  // the island by day
  island: { n: 'しまの ひるま', bpm: 104, key: 65, inst: 'mallet', compInst: 'pluck', vol: { lead: 0.17, comp: 0.045, bass: 0.15, drums: 0.07 },
    chords: '1 1 4 1 2 5 1 5 1 6 4 5 4 5 1 1',
    lead: ['5 . 5 6 5 . 3 .', '1 . 3 . 5 - - .', '6 . 6 1\' 6 . 4 .', '5 - 3 . 1 - - .', '2 . 2 4 6 . 4 .', '5 . 7 . 2\' - 7 .', '1\' . 5 . 3 5 1\' .', '2\' - 7 . 5 - - .',
      '3\' . 3\' 2\' 1\' . 5 .', '6 . 1\' . 3\' - 1\' .', '4\' . 2\' . 1\' 6 4 .', '5 . 7 . 2\' . 5 .', '6 1\' 6 . 4 . 6 .', '7 2\' 7 . 5 . 7 .', '1\' . 3\' . 5\' - 3\' .', '1\' - - . . . 5 .'],
    comp: '. x . x . x . x', bass: '0 . . 0 2 . . .', drums: ['k . . . k . . .', '. . s . . . s s', '. . . . w . . .'] },
  // the island towards evening
  dusk: { n: 'ゆうやけ こやけ道', bpm: 86, key: 62, inst: 'whistle', leadOct: 1, compInst: 'kalimba', vol: { lead: 0.1, comp: 0.06, bass: 0.13 },
    chords: '1 6 4 5 1 6 2 5',
    lead: ['3 - - 2 1 - 5, -', '6, - 1 - 3 - - 2', '1 - 4 - 6 - 4 -', '5 - - 3 2 - - .', '3 - 5 - 1\' - - 7', '6 - 3 - 6 - 5 3', '2 - 4 - 6 - 4 2', '2 - - 7, 2 - - .'],
    comp: '0 . 1 . 2 . 1 .', bass: '0 - - . . . 2 .' },
  // night: a music box
  night: { n: 'おやすみ オルゴール', bpm: 63, key: 69, inst: 'musicbox', compInst: 'pad', compLen: 8, vol: { lead: 0.13, comp: 0.04, bass: 0.1 },
    chords: '1 4 1 5 6 4 5 1',
    lead: ['5 - 3 - 1 - - -', '6 - 4 - 1 - - -', '3 - 5 - 1\' - 6 -', '5 - - - 2 - - -', '6 - 1\' - 3\' - 1\' -', '6 - 4 - 6 - 1\' -', '7 - 5 - 2 - 5 -', '1 - - - . . . .'],
    comp: 'x . . . . . . .', bass: '0 - - - . . . .' },
  // the apartment and the rooms
  home: { n: 'へやの じかん', bpm: 96, key: 67, inst: 'whistle', compInst: 'pluck', vol: { lead: 0.1, comp: 0.04, bass: 0.14, drums: 0.05 },
    chords: '1 4 1 5 1 4 5 1 6 2 5 1 4 1 5 5',
    lead: ['1 . 3 . 5 . 3 .', '4 . 6 . 1\' - 6 .', '5 . 3 . 1 2 3 .', '2 - - . 5, . 7, .', '1 . 3 . 5 . 1\' .', '6 . 1\' . 6 4 6 .', '7 . 2\' . 7 5 2 .', '1 - - . . . . .',
      '6 . 1\' . 3\' - 1\' .', '2\' . 1\' . 6 - 4 .', '5 . 7 . 2\' . 7 .', '1\' . 5 . 3 - - .', '4 . 6 . 1\' . 6 .', '3 . 5 . 1\' . 5 .', '2 . 5 . 7 . 2\' .', '2\' - 7 . 5 . . .'],
    comp: '0 1 2 1 0 1 2 1', bass: '0 - . . 2 - . .', drums: ['. . w . . . w .', '. s . s . s . s'] },
  // making and dressing residents, the catalogue, the photo studio
  studio: { n: 'かがみの まえで', bpm: 100, key: 58, inst: 'kalimba', leadOct: 1, swing: 0.16, compInst: 'pluck', vol: { lead: 0.15, comp: 0.045, bass: 0.15, drums: 0.045 },
    chords: '1 6 2 5 1 6 2 5 4 5 3 6 2 5 1 1',
    lead: ['3 . 5 . 3 . 1 .', '1 . 3 . 6 - . .', '2 . 4 . 6 . 4 .', '5 - 7 . 2\' - . .', '3\' . 1\' . 5 . 3 .', '6 . 1\' . 3\' - . .', '4\' . 2\' . 6 . 4 .', '5 . 7 . 5 - . .',
      '4 . 6 . 1\' . 6 .', '5 . 7 . 2\' . 7 .', '3 . 5 . 7 . 5 .', '6 - 3 . 1 - . .', '2 . 4 . 6 . 2\' .', '7 . 5 . 2 . 4 .', '3 . 1 . 5, . 1 .', '1 - - . . . . .'],
    comp: '. . x . . . x .', bass: '0 . 2 . 0 . 2 .', drums: ['h . h h h . h h', '. . . . r . . .'] },
  // the shops
  shop: { n: 'いらっしゃいマーチ', bpm: 112, key: 63, inst: 'mallet', compInst: 'pluck', vol: { lead: 0.16, comp: 0.045, bass: 0.15, drums: 0.06 },
    chords: '1 1 4 5 1 1 2 5 4 4 1 1 2 5 1 5',
    lead: ['1 3 5 . 3 5 1\' .', '1\' . 5 . 3 - . .', '4 6 1\' . 6 1\' 4\' .', '2\' . 7 . 5 - . .', '1 3 5 . 3 5 1\' .', '3\' . 1\' . 5 - . .', '2 4 6 . 4 6 2\' .', '7 . 5 . 2 - . .',
      '6 - 4 . 1\' - 6 .', '4 . 6 . 1\' . 4\' .', '5 - 3 . 1\' - 5 .', '3 . 5 . 1\' . 3\' .', '2\' . 6 . 4 . 2 .', '5 . 7 . 2\' . 4\' .', '3\' . 1\' . 5 . 3 .', '2 - 5 . 7 . . .'],
    comp: 'x . . x . . x .', bass: '0 . . 0 . . 2 .', drums: ['k . . . k . . .', 's s s s s s s s', 'w . . w . . w .'] },
  // the park: a small waltz
  park: { n: 'ブランコ ワルツ', bpm: 132, key: 60, steps: 6, inst: 'whistle', leadOct: 1, compInst: 'pluck', vol: { lead: 0.1, comp: 0.05, bass: 0.15, drums: 0.04 },
    chords: '1 1 4 4 5 5 1 1 6 6 2 2 4 5 1 1',
    lead: ['3 - 5 - 1\' -', '5 - - - 3 -', '4 - 6 - 1\' -', '6 - - - 4 -', '5 - 7 - 2\' -', '7 - - - 5 4', '3 - 1 - 3 -', '5 - - - . .',
      '6 - 1\' - 3\' -', '1\' - - 7 6 -', '2 - 4 - 6 -', '4 - - 3 2 -', '1\' - 6 - 4 -', '7 - 5 - 2\' -', '1\' - - - 5 -', '1\' - - - . .'],
    comp: '. . x . x .', bass: '0 - - . . .', drums: ['. . s . s .'] },
  // the cafe: slow and swung
  cafe: { n: 'ゆげの むこう', bpm: 78, key: 53, inst: 'kalimba', leadOct: 1, swing: 0.3, sevenths: true, compInst: 'pluck', vol: { lead: 0.15, comp: 0.035, bass: 0.16, drums: 0.035 },
    chords: '1 6 2 5 3 6 2 5 4 4 1 1 2 5 1 5',
    lead: ['5 . . 3 . 1 . .', '6 . 5 . . 3 - .', '4 . . 2 . 6, . .', '5 - . 4 . 2 . .', '3 . 5 . 7 . 5 .', '6 - . 5 . 3 . .', '2 . 4 . 6 . 1\' .', '7 - 5 . 4 - . .',
      '6 . . 4 . 1\' . .', '1\' - . 6 . 4 . .', '5 . . 3 . 1 . .', '3 - . 5 . 1\' . .', '2\' . 1\' . 6 . 4 .', '5 . 7 . 2\' - . .', '1\' . 5 . 3 . 1 .', '2 - . 4 . 5 . .'],
    comp: '. . x . . . x .', bass: '0 . 2 . 1 . 2 .', drums: ['s . s s s . s s'] },
  // the plaza: a cheerful little march
  plaza: { n: 'ひろばの こうしん', bpm: 118, key: 62, inst: 'whistle', leadOct: 1, compInst: 'pluck', vol: { lead: 0.1, comp: 0.04, bass: 0.15, drums: 0.065 },
    chords: '1 1 5 5 1 4 5 1 4 4 1 1 2 2 5 5',
    lead: ['1 . 1 3 5 . 5 .', '1\' . 5 . 3 - . .', '2 . 2 5 7 . 7 .', '2\' . 7 . 5 - . .', '1 . 3 . 5 . 1\' .', '6 . 1\' . 4\' - 1\' .', '7 . 2\' . 7 . 5 .', '1\' - 5 . 1 - . .',
      '4 . 6 . 1\' . 6 .', '4\' . 1\' . 6 - . .', '3 . 5 . 1\' . 5 .', '3\' . 1\' . 5 - . .', '2 . 4 . 6 . 4 .', '2\' . 6 . 4 - . .', '5 . 7 . 2\' . 7 .', '5 5 7 7 2\' . . .'],
    comp: '. x . x . x . x', bass: '0 . 2 . 0 . 2 .', drums: ['k . . . k . . .', '. . n . . . n .', '. r . r . r r r'] },
  // while an event is on: flute, bell and the big drum
  festival: { n: 'てのひら ばやし', bpm: 124, key: 62, scale: 'yo', harm: 'mixo', power: true, inst: 'fue', leadOct: 1, compInst: 'pluck', vol: { lead: 0.12, comp: 0.03, bass: 0.15, drums: 0.085 },
    chords: '1 1 1 1 1 1 5 1',
    lead: ['1 . 3 4 5 . 4 .', '3 . 4 . 5 - . .', '1\' . 5 4 3 . 4 .', '5 . 3 . 2 - . .', '1 . 3 4 5 . 1\' .', '2\' . 1\' . 5 - 4 .', '3 4 5 . 4 3 2 .', '1 - . . 1 . 1 .'],
    comp: '. . 0 . . . 2 .', bass: '0 . . . 0 . 2 .', drums: ['t . . t . t . .', 'b . b b . b b .', '. . r . . . r r'] },
  // confessions, apologies, introductions
  heart: { n: 'どきどきの まえ', bpm: 70, key: 56, inst: 'musicbox', leadOct: 1, compInst: 'pad', compLen: 8, vol: { lead: 0.13, comp: 0.045, bass: 0.12 },
    chords: '4 5 3 6 2 5 1 1',
    lead: ['6 - 4 - 1\' - 6 -', '7 - 5 - 2\' - 7 -', '5 - 3 - 7 - 5 -', '6 - - 5 6 - 1\' -', '2\' - 6 - 4 - 6 -', '7 - 2\' - 4\' - 2\' -', '3\' - - 1\' 5 - 3 -', '1 - - - . . . .'],
    comp: 'x . . . . . . .', bass: '0 - - - 2 - - .' },
  // the newspaper and the friendship chart
  paper: { n: 'しんぶんの あしおと', bpm: 98, key: 55, scale: 'mixo', inst: 'pluck', leadOct: 1, compInst: 'kalimba', vol: { lead: 0.11, comp: 0.045, bass: 0.15, drums: 0.05 },
    chords: '1 1 7 7 1 1 4 5',
    lead: ['1 . 3 . 5 . 3 .', '1 . . 5, 1 . . .', '7, . 2 . 4 . 2 .', '7, . . 4, 7, . . .', '1 . 3 . 5 . 7 .', '1\' . . 5 3 . . .', '4 . 6 . 1\' . 6 .', '5 . 2 . 5, . . .'],
    comp: '. . 1 . . . 2 .', bass: '0 . . . 2 . . .', drums: ['. . w . . . w .', 'h . . h h . . h'] },
  // the play corner
  arcade: { n: 'あそびばの ベル', bpm: 126, key: 60, inst: 'soft', leadOct: 1, compInst: 'pluck', vol: { lead: 0.13, comp: 0.035, bass: 0.15, drums: 0.06 },
    chords: '1 5 6 3 4 1 4 5',
    lead: ['5 5 . 3 5 . 1\' .', '7 7 . 5 7 . 2\' .', '1\' 1\' . 6 1\' . 3\' .', '7 . 5 . 3 - . .', '6 6 . 4 6 . 1\' .', '5 . 3 . 1 - . .', '4 . 6 . 1\' . 6 .', '5 . 7 . 2\' 2\' . .'],
    comp: '0 2 1 2 0 2 1 2', bass: '0 . 0 . 2 . 2 .', drums: ['k . k . k . k .', '. h . h . h . h'] },
  // during a game
  game: { n: 'いそげ いそげ', bpm: 144, key: 57, scale: 'minor', inst: 'soft', leadOct: 1, compInst: 'pluck', vol: { lead: 0.13, comp: 0.035, bass: 0.14, drums: 0.07 },
    chords: '1 1 6 7 1 1 4 5',
    lead: ['1 . 3 . 5 . 3 .', '1 3 5 3 1\' . 5 .', '6 . 1\' . 3\' . 1\' .', '7 . 2\' . 4\' . 2\' .', '1\' . 5 . 3 . 5 .', '1\' 7 5 3 1 . . .', '4 . 6 . 1\' . 6 .', '5 . 7 . 2\' . 5 5'],
    comp: '. x . x . x . x', bass: '0 0 0 0 0 0 2 2', drums: ['k . . . k . . k', '. . n . . . n .', 'h h h h h h h h'] },
  // the dance game: the taps follow this tune
  rhythm: { n: 'ステップ ふんで', bpm: 120, key: 60, inst: 'mallet', leadOct: 1, compInst: 'pluck', vol: { lead: 0.19, comp: 0.035, bass: 0.15, drums: 0.08 },
    chords: '1 4 5 1 6 4 5 5 1 4 5 1 4 5 1 1',
    lead: ['3 . 5 . 1\' . 5 .', '6 . 4 . 6 . . .', '5 . 7 . 2\' . 7 .', '1\' . . . 5 . . .', '6 . 1\' . 3\' . 1\' .', '4\' . 1\' . 6 6 . .', '7 . 2\' . 7 7 . .', '5 . 5 . 2\' . . .',
      '3 3 5 . 1\' . 5 .', '6 6 4 . 6 . . .', '5 5 7 . 2\' . 7 .', '1\' . 1\' . 5 . . .', '4 . 6 . 1\' . 4\' .', '2\' . 7 . 5 5 7 .', '1\' . 5 . 3 . 5 .', '1\' . . . 1\' . . .'],
    comp: '. . x . . . x .', bass: '0 . . . 2 . . .', drums: ['k . . . k . . .', '. . n . . . n .', 'h . h . h . h .'] },
};
export const TRACK_IDS = Object.keys(TRACKS);
