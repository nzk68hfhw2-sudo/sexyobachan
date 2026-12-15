// Japanese / English text. Every string the player can read goes through t(); the language is a setting.
// Each entry is [日本語, English]. Keys are checked by the compiler, so a typo does not ship as a blank label.
import { settings, type Lang } from '../settings/settings';
import { TEXT } from './text';

export type TextKey = keyof typeof TEXT;
export function lang(): Lang { return settings.get().lang; }
/** the text for a key in the current language; {name} parts are filled from vars */
export function t(key: TextKey, vars?: Record<string, string | number>): string {
  const e = TEXT[key] as readonly [string, string];
  let s = e[lang() === 'en' ? 1 : 0];
  if (vars) for (const k in vars) s = s.split(`{${k}}`).join(String(vars[k]));
  return s;
}
/** picks from a pair written in place: tr('日本語', 'English') — for one-off lines kept next to their code */
export function tr(ja: string, en: string): string { return lang() === 'en' ? en : ja; }
/** a text that is either plain or a [日本語, English] pair, in the current language */
export function trL(p: string | readonly [string, string]): string { return typeof p === 'string' ? p : tr(p[0], p[1]); }
/** picks from a stored pair: pick(['日本語', 'English']) — for tables of names and lines */
export function pick(p: readonly [string, string]): string { return p[lang() === 'en' ? 1 : 0]; }
/** called when the player switches language (and once now), so screens can redraw their fixed labels */
export function onLang(fn: (l: Lang) => void): void { settings.onChange((s, ch) => { if (ch.includes('lang')) fn(s.lang); }); fn(lang()); }
