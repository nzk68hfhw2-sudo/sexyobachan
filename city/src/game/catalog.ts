// What money buys, and where: outfits, car tuning, safehouses, shops, fast-travel points.
// Data only. Positions come from the grid (src/world/grid.ts).
import { HALF, cross, pavement, roadCenter, type P2 } from '../world/grid';

export type L = readonly [ja: string, en: string];
export interface Outfit { id: string; name: L; price: number; /** colour the body is tinted with */ tint: number; hat: 'none' | 'cap' | 'cone' | 'crown' | 'antenna' | 'chair' | 'halo' }
export const OUTFITS: readonly Outfit[] = [
  { id: 'default', name: ['いつもの（初期装備）', 'The usual'], price: 0, tint: 0xffffff, hat: 'none' },
  { id: 'suit', name: ['出勤の気配（グレー）', 'Office grey'], price: 800, tint: 0x9aa3b5, hat: 'none' },
  { id: 'aloha', name: ['有給の色（オレンジ）', 'Day-off orange'], price: 1500, tint: 0xffb066, hat: 'cap' },
  { id: 'cone', name: ['工事中（三角コーン）', 'Under construction'], price: 2500, tint: 0xffd9b0, hat: 'cone' },
  { id: 'antenna', name: ['受信中（アンテナ）', 'Receiving'], price: 4000, tint: 0xa8ffd8, hat: 'antenna' },
  { id: 'shadow', name: ['深夜残業（まっくろ）', 'Overtime black'], price: 6000, tint: 0x3a3a48, hat: 'none' },
  { id: 'chair', name: ['イスを被る者', 'Wearer of the chair'], price: 9000, tint: 0xd8c0ff, hat: 'chair' },
  { id: 'gold', name: ['全身ボーナス（金）', 'Bonus gold'], price: 20000, tint: 0xffd84a, hat: 'crown' },
  { id: 'halo', name: ['上の者ごっこ（輪っか）', 'The one above (cosplay)'], price: 50000, tint: 0xfff6e0, hat: 'halo' },
];
export const outfitById = (id: string): Outfit => OUTFITS.find((o) => o.id === id) ?? OUTFITS[0];

export type TuneKey = 'engine' | 'grip' | 'armor';
export const TUNE_MAX = 3;
export const TUNE_PRICE: readonly number[] = [1500, 4000, 9000]; // level 1, 2, 3
export const TUNES: readonly { id: TuneKey; name: L; note: L }[] = [
  { id: 'engine', name: ['エンジン', 'Engine'], note: ['最高速と加速 +10% ずつ', 'Top speed and acceleration +10% each'] },
  { id: 'grip', name: ['タイヤ', 'Tyres'], note: ['よく曲がり、すべりにくい', 'Turns harder, slides less'] },
  { id: 'armor', name: ['バンパー', 'Bumper'], note: ['体当たりで速度が落ちにくい', 'Loses less speed when ramming'] },
];
export const PAINTS: readonly { name: L; color: number; price: number }[] = [
  { name: ['白（納車時）', 'White (as delivered)'], color: 0xf2f2f2, price: 0 }, { name: ['赤', 'Red'], color: 0xd0342c, price: 500 }, { name: ['青', 'Blue'], color: 0x1f6fb2, price: 500 },
  { name: ['黒', 'Black'], color: 0x1b1c20, price: 800 }, { name: ['黄', 'Yellow'], color: 0xf5c400, price: 800 }, { name: ['ピンク', 'Pink'], color: 0xff4fa3, price: 1200 },
  { name: ['電波グリーン', 'Signal green'], color: 0x39d98a, price: 1200 }, { name: ['金', 'Gold'], color: 0xd4a017, price: 8000 },
];
/** multipliers the player's own car gets from its tuning levels */
export function tuneEffect(t: { engine: number; grip: number; armor: number }): { speed: number; accel: number; grip: number; ram: number } {
  return { speed: 1 + t.engine * 0.1, accel: 1 + t.engine * 0.1, grip: 1 + t.grip * 0.18, ram: 1 - t.armor * 0.22 };
}

export interface Place { id: string; name: L; at: P2 }
export interface Safehouse extends Place { price: number }
// the door of each place stands on the pavement; the interior is entered from there
export const SAFEHOUSES: readonly Safehouse[] = [
  { id: 'home', name: ['隠れ家（四畳半・風呂なし・電波あり）', 'Safehouse (tiny, no bath, good signal)'], at: pavement(10, 12, 0, 0.5), price: 0 },
  { id: 'port', name: ['隠れ家・港（コンテナ改）', 'Harbor safehouse (ex-container)'], at: pavement(4, 18, 0, 0.5), price: 12000 },
  { id: 'hills', name: ['隠れ家・上の者ヒルズ（見栄）', 'Uptown safehouse (for show)'], at: pavement(18, 10, 2, 0.5), price: 40000 },
];
export const CLOTHES_SHOPS: readonly Place[] = [
  { id: 'cloth1', name: ['服屋「着るもの（概念）」', 'Clothes: "Things to wear (concept)"'], at: pavement(11, 9, 1, 0.5) },
  { id: 'cloth2', name: ['服屋「上の者御用達」', 'Clothes: "By appointment to the one above"'], at: pavement(17, 12, 3, 0.5) },
];
export const GARAGES: readonly Place[] = [
  { id: 'garage1', name: ['改造屋「たぶん合法」', 'Garage: "Probably legal"'], at: pavement(7, 10, 3, 0.5) },
  { id: 'garage2', name: ['改造屋・工場直売', 'Garage: factory outlet'], at: pavement(2, 3, 1, 0.5) },
];
/** fast-travel points: free to use once visited (or, for safehouses, once owned) */
export const STATIONS: readonly Place[] = [
  { id: 'st_plaza', name: ['セントラルプラザ前', 'Central Plaza'], at: cross(10, 11) },
  { id: 'st_down', name: ['繁華街・北', 'Downtown north'], at: cross(11, 8) },
  { id: 'st_mid', name: ['ミッドタウン・西', 'Midtown west'], at: cross(5, 10) },
  { id: 'st_res', name: ['住宅街・南', 'Residential south'], at: cross(10, 18) },
  { id: 'st_lux', name: ['上の者ヒルズ', 'Uptown Heights'], at: cross(18, 11) },
  { id: 'st_ind', name: ['工業地帯', 'Industrial Zone'], at: cross(3, 3) },
  { id: 'st_port', name: ['港', 'Harbor'], at: cross(3, 18) },
];
export const HOSPITAL: Place = { id: 'hospital', name: ['病院（気合いで治す）', 'Hospital (cured by willpower)'], at: pavement(9, 8, 1, 0.5) };
export const POLICE: Place = { id: 'police', name: ['警察署（概念）', 'Police station (conceptual)'], at: pavement(12, 11, 2, 0.5) };

/** piers: they start at the edge of the land and run out to sea; boats are moored at their far end */
export interface Pier { id: string; name: L; /** where the pier leaves the land */ at: P2; /** unit direction out to sea */ dx: number; dz: number; length: number }
export const PIERS: readonly Pier[] = [
  { id: 'pier_sw', name: ['南西ふ頭', 'South-west pier'], at: { x: roadCenter(3), z: HALF }, dx: 0, dz: 1, length: 46 },
  { id: 'pier_se', name: ['南東ふ頭', 'South-east pier'], at: { x: roadCenter(18), z: HALF }, dx: 0, dz: 1, length: 46 },
  { id: 'pier_s', name: ['南ふ頭', 'South pier'], at: { x: roadCenter(10), z: HALF }, dx: 0, dz: 1, length: 46 },
  { id: 'pier_w', name: ['西ふ頭', 'West pier'], at: { x: -HALF, z: roadCenter(17) }, dx: -1, dz: 0, length: 46 },
  { id: 'pier_e', name: ['東ふ頭（上の者専用のつもり）', 'East pier (meant to be private)'], at: { x: HALF, z: roadCenter(10) }, dx: 1, dz: 0, length: 46 },
  { id: 'pier_n', name: ['工場ふ頭', 'Factory pier'], at: { x: roadCenter(4), z: -HALF }, dx: 0, dz: -1, length: 46 },
];
/** the far end of a pier, where its boats are */
export const pierEnd = (p: Pier): P2 => ({ x: p.at.x + p.dx * p.length, z: p.at.z + p.dz * p.length });
export const PIER_HALF_WIDTH = 4;
