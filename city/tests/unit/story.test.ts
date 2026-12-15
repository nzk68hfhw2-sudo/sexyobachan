import { describe, expect, it } from 'vitest';
import { MISSIONS, START_KIT, STORY, WEAPON_IDS, WEAPON_REWARDS, kitAfter, weaponChapter } from '../../src/missions/data';
import { OUTFITS, CLOTHES_SHOPS, GARAGES, HOSPITAL, PAINTS, PIERS, POLICE, SAFEHOUSES, STATIONS, TUNES } from '../../src/game/catalog';
import { defaultProgress, sanitizeProgress } from '../../src/game/progress';
import { migrate, parseSave, type Save } from '../../src/save/save';
import { ACTIONS } from '../../src/input/bindings';
import { TEXT } from '../../src/i18n/text';
import { lang, onLang, pick, t, tr } from '../../src/i18n/i18n';
import { settings } from '../../src/settings/settings';

describe('language setting', () => {
  it('switching the setting switches every kind of text, and tells the screens that listen', () => {
    settings.set({ lang: 'ja' });
    const seen: string[] = []; onLang((l) => seen.push(l));
    expect(lang()).toBe('ja'); expect(t('pause.resume')).toBe('つづける'); expect(tr('はい', 'Yes')).toBe('はい'); expect(pick(STORY[0].title)).toBe(STORY[0].title[0]);
    settings.set({ lang: 'en' });
    expect(lang()).toBe('en'); expect(t('pause.resume')).toBe('Resume'); expect(tr('はい', 'Yes')).toBe('Yes'); expect(pick(STORY[0].title)).toBe(STORY[0].title[1]);
    expect(t('end.go')).toBe(TEXT['end.go'][1]); expect(t('pause.saved', { slot: 'Slot 1' })).toBe('Saved to Slot 1');
    settings.set({ lang: 'ja' });
    expect(seen).toEqual(['ja', 'en', 'ja']); // once when it starts listening, then once per switch
  });
});

describe('reward flow', () => {
  // walking pace for the estimate: slower than the game's run, so the real thing is quicker
  const WALK = 5;
  /** a generous estimate of how long a chapter takes: the time limit if it has one, otherwise its route on foot plus reading time */
  const minutes = (id: string): number => {
    const m = STORY.find((x) => x.id === id)!; if (m.timeLimit) return m.timeLimit / 60 + 0.5;
    let at = m.giver, dist = 0, lines = 0;
    for (const s of m.steps) {
      if (s.type === 'say') lines += s.lines.length;
      const pts = s.type === 'goto' ? [s.at] : s.type === 'collect' || s.type === 'checkpoints' ? s.points : [];
      for (const p of pts) { dist += Math.abs(p.x - at.x) + Math.abs(p.z - at.z); at = p; }
    }
    return (dist / WALK + lines * 3.4) / 60;
  };
  it('a new game starts with a pistol, a safehouse and a car', () => {
    expect(START_KIT.weapons).toEqual(['pistol']); expect(START_KIT.car).toBe(true);
    expect(START_KIT.safehouses).toEqual(defaultProgress().safehouses); // the safehouse the save really starts with
  });
  it('within the first ten minutes of the story the player holds two weapons, a vehicle and a safehouse', () => {
    const early: string[] = []; let spent = 0;
    for (const m of STORY) { const need = minutes(m.id); if (spent + need > 10) break; spent += need; early.push(m.id); }
    expect(early.length, 'chapters that fit into ten minutes').toBeGreaterThanOrEqual(1);
    const kit = kitAfter(early);
    expect(kit.weapons.length).toBeGreaterThanOrEqual(2); expect(kit.car).toBe(true); expect(kit.safehouses.length).toBeGreaterThanOrEqual(1);
    expect(kitAfter(['s01']).weapons.length, 'the first chapter alone already hands over a second weapon').toBe(2);
  });
  it('every weapon is handed over by exactly one story chapter (or held from the start), and the whole story gives them all', () => {
    const all = [...WEAPON_IDS, 'hook'] as const, given = Object.values(WEAPON_REWARDS).flat();
    expect(new Set(given).size).toBe(given.length);
    for (const id of Object.keys(WEAPON_REWARDS)) expect(STORY.some((m) => m.id === id), id).toBe(true);
    for (const w of all) expect(START_KIT.weapons.includes(w) !== (weaponChapter(w) !== undefined), w).toBe(true);
    expect(kitAfter(STORY.map((m) => m.id)).weapons.sort()).toEqual([...all].sort());
    expect(kitAfter([]).weapons).toEqual(['pistol']);
  });
  it('rewards grow through the story', () => { for (let k = 1; k < STORY.length; k++) expect(STORY[k].reward).toBeGreaterThan(STORY[k - 1].reward); });
});

describe('ending', () => {
  const save = (prog: unknown): unknown => ({ v: 3, prog, app: '0.40.0', savedAt: 1_800_000_000_000, playSec: 5, name: 'A', char: 'A', player: { x: 0, y: 0, z: 0, facing: 0 }, cam: { yaw: 0, pitch: 0.2 }, stars: 0, chaos: 0, heat: 0 });
  it('a new game has not shown the ending', () => { expect(defaultProgress().ending).toBe(false); });
  it('a version 3 save written before the ending existed still loads, with the ending not yet shown', () => {
    const old = JSON.parse(JSON.stringify(defaultProgress())) as Record<string, unknown>; delete old.ending; old.money = 4321;
    const back = migrate(save(old)) as Save | null;
    expect(back).not.toBeNull(); expect(back!.prog.ending).toBe(false); expect(back!.prog.money).toBe(4321);
  });
  it('the flag survives a save and a load; anything but true counts as not shown', () => {
    const p = defaultProgress(); p.ending = true;
    expect(parseSave(JSON.stringify(save(p)))!.prog.ending).toBe(true);
    expect(sanitizeProgress({ ending: 'yes' }).ending).toBe(false); expect(sanitizeProgress({ ending: 1 }).ending).toBe(false);
  });
});

describe('wording', () => {
  // words the rework removed from the game: none may come back in text the player reads
  const BANNED = ['概念', '電波', '上の者', '虚無', '納期', '部長', '残業', '有給', '労災', 'ソーセージ', 'イスのひと', 'カオス度', '気合い', 'やる気', 'うどん', 'だるま', 'T字', 'ポリゴン'];
  const texts: [string, readonly [string, string]][] = [];
  for (const [k, v] of Object.entries(TEXT)) texts.push([k, v as readonly [string, string]]);
  for (const m of MISSIONS) {
    texts.push([m.id, m.title], [m.id, m.brief]);
    for (const s of m.steps) { if (s.type === 'say') for (const l of s.lines) texts.push([m.id, l]); else texts.push([m.id, s.text]); if (s.type === 'goto' && s.carry) texts.push([m.id, s.carry]); }
  }
  for (const list of [OUTFITS, PAINTS, TUNES, SAFEHOUSES, CLOTHES_SHOPS, GARAGES, STATIONS, PIERS, [HOSPITAL, POLICE]]) for (const e of list) texts.push(['catalog', e.name]);
  for (const u of TUNES) texts.push(['catalog', u.note]);
  for (const a of ACTIONS) texts.push([a.id, a.label]);
  it('every text is a pair with both languages filled in', () => {
    expect(texts.length).toBeGreaterThan(300);
    for (const [k, v] of texts) { expect(v.length, k).toBe(2); expect(v[0].trim().length, k).toBeGreaterThan(0); expect(v[1].trim().length, k).toBeGreaterThan(0); }
  });
  it('none of the removed words is left, in either language', () => {
    for (const [k, v] of texts) for (const w of BANNED) { expect(v[0].includes(w), `${k}: ${v[0]}`).toBe(false); expect(v[1].includes(w), `${k}: ${v[1]}`).toBe(false); }
    for (const [k, v] of texts) expect(/the one above|sausage|udon|denpa/i.test(v[1]), `${k}: ${v[1]}`).toBe(false);
  });
  it('the English side is English: no Japanese characters left in it', () => {
    for (const [k, v] of texts) if (k !== 'login.lang') expect(/[ぁ-んァ-ヶ一-龠]/.test(v[1]), `${k}: ${v[1]}`).toBe(false);
  });
});
