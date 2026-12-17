// What money buys, and where: outfits, car tuning, safehouses, shops, fast-travel points.
// Data only. Positions come from the grid (src/world/grid.ts).
import { HALF, cross, pavement, roadCenter, type P2 } from '../world/grid';

export type L = readonly [ja: string, en: string];
export interface Outfit { id: string; name: L; price: number; /** colour the body is tinted with */ tint: number; hat: 'none' | 'cap' | 'helmet' | 'crown' | 'beanie' | 'visor' | 'halo' }
export const OUTFITS: readonly Outfit[] = [
  { id: 'default', name: ['いつもの服', 'Everyday clothes'], price: 0, tint: 0xffffff, hat: 'none' },
  { id: 'suit', name: ['グレーのスーツ', 'Grey suit'], price: 800, tint: 0x9aa3b5, hat: 'none' },
  { id: 'aloha', name: ['オレンジのシャツとキャップ', 'Orange shirt and cap'], price: 1500, tint: 0xffb066, hat: 'cap' },
  { id: 'worker', name: ['作業服とヘルメット', 'Work wear and hard hat'], price: 2500, tint: 0xffd9b0, hat: 'helmet' },
  { id: 'street', name: ['ストリート（ニット帽）', 'Street style (beanie)'], price: 4000, tint: 0xa8ffd8, hat: 'beanie' },
  { id: 'shadow', name: ['オールブラック', 'All black'], price: 6000, tint: 0x3a3a48, hat: 'none' },
  { id: 'rider', name: ['ライダー（バイザーつき）', 'Rider (visor helmet)'], price: 9000, tint: 0xd8c0ff, hat: 'visor' },
  { id: 'gold', name: ['ゴールド（王冠）', 'Gold (crown)'], price: 20000, tint: 0xffd84a, hat: 'crown' },
  { id: 'halo', name: ['エンジェル（光の輪）', 'Angel (halo)'], price: 50000, tint: 0xfff6e0, hat: 'halo' },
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
  { name: ['白', 'White'], color: 0xf2f2f2, price: 0 }, { name: ['赤', 'Red'], color: 0xd0342c, price: 500 }, { name: ['青', 'Blue'], color: 0x1f6fb2, price: 500 },
  { name: ['黒', 'Black'], color: 0x1b1c20, price: 800 }, { name: ['黄', 'Yellow'], color: 0xf5c400, price: 800 }, { name: ['ピンク', 'Pink'], color: 0xff4fa3, price: 1200 },
  { name: ['ミントグリーン', 'Mint green'], color: 0x39d98a, price: 1200 }, { name: ['金', 'Gold'], color: 0xd4a017, price: 8000 },
];
/** the cars the dealer sells (the types of 60_carmodels.js). 'my' is the custom car every game starts with.
 * speed, accel, grip: multipliers; ram: how much speed a ram costs (lower is better) */
export interface CarType { id: string; name: L; price: number; speed: number; accel: number; grip: number; ram: number }
export const CARS: readonly CarType[] = [
  { id: 'my', name: ['カスタムカー', 'Custom car'], price: 0, speed: 1, accel: 1, grip: 1, ram: 1 },
  { id: 'kei', name: ['コンパクトカー', 'Compact car'], price: 3000, speed: 0.86, accel: 1.05, grip: 1.15, ram: 1.2 },
  { id: 'sedan', name: ['セダン', 'Sedan'], price: 8000, speed: 0.96, accel: 0.95, grip: 1, ram: 0.95 },
  { id: 'van', name: ['ワンボックス', 'Van'], price: 12000, speed: 0.88, accel: 0.85, grip: 0.9, ram: 0.75 },
  { id: 'suv', name: ['SUV', 'SUV'], price: 18000, speed: 0.97, accel: 0.95, grip: 0.95, ram: 0.6 },
  { id: 'truck', name: ['トラック', 'Truck'], price: 25000, speed: 0.8, accel: 0.7, grip: 0.8, ram: 0.35 },
  { id: 'sports', name: ['スポーツカー', 'Sports car'], price: 45000, speed: 1.15, accel: 1.25, grip: 1.2, ram: 1.1 },
];
export const carById = (id: string): CarType => CARS.find((c) => c.id === id) ?? CARS[0];
/** multipliers the player's own car gets from its tuning levels (and from what kind of car it is) */
export function tuneEffect(t: { engine: number; grip: number; armor: number }, car = 'my'): { speed: number; accel: number; grip: number; ram: number } {
  const c = carById(car);
  return { speed: (1 + t.engine * 0.1) * c.speed, accel: (1 + t.engine * 0.1) * c.accel, grip: (1 + t.grip * 0.18) * c.grip, ram: (1 - t.armor * 0.22) * c.ram };
}

export interface Place { id: string; name: L; at: P2 }
export interface Safehouse extends Place { price: number }
// the door of each place stands on the pavement; the interior is entered from there
export const SAFEHOUSES: readonly Safehouse[] = [
  { id: 'home', name: ['隠れ家（ダウンタウン）', 'Downtown safehouse'], at: pavement(10, 12, 0, 0.5), price: 0 },
  { id: 'port', name: ['隠れ家（ハーバー）', 'Harbor safehouse'], at: pavement(4, 18, 0, 0.5), price: 12000 },
  { id: 'hills', name: ['隠れ家（サンセットヒルズ）', 'Sunset Hills safehouse'], at: pavement(18, 10, 2, 0.5), price: 40000 },
];
export const CLOTHES_SHOPS: readonly Place[] = [
  { id: 'cloth1', name: ['ブティック ダウンタウン店', 'Boutique Downtown'], at: pavement(11, 9, 1, 0.5) },
  { id: 'cloth2', name: ['ブティック ヒルズ店', 'Boutique Sunset Hills'], at: pavement(17, 12, 3, 0.5) },
];
export const GARAGES: readonly Place[] = [
  { id: 'garage1', name: ['カスタムガレージ ミッドタウン店', 'Custom Garage Midtown'], at: pavement(7, 10, 3, 0.5) },
  { id: 'garage2', name: ['カスタムガレージ 工業地帯店', 'Custom Garage Industrial'], at: pavement(2, 3, 1, 0.5) },
];
/** fast-travel points: free to use once visited (or, for safehouses, once owned) */
export const STATIONS: readonly Place[] = [
  { id: 'st_plaza', name: ['セントラルプラザ', 'Central Plaza'], at: cross(10, 11) },
  { id: 'st_down', name: ['ダウンタウン北', 'Downtown North'], at: cross(11, 8) },
  { id: 'st_mid', name: ['ミッドタウン西', 'Midtown West'], at: cross(5, 10) },
  { id: 'st_res', name: ['住宅街南', 'Residential South'], at: cross(10, 18) },
  { id: 'st_lux', name: ['サンセットヒルズ', 'Sunset Hills'], at: cross(18, 11) },
  { id: 'st_ind', name: ['工業地帯', 'Industrial Zone'], at: cross(3, 3) },
  { id: 'st_port', name: ['ハーバー', 'Harbor'], at: cross(3, 18) },
];
export const HOSPITAL: Place = { id: 'hospital', name: ['病院', 'Hospital'], at: pavement(9, 8, 1, 0.5) };
export const POLICE: Place = { id: 'police', name: ['警察署', 'Police station'], at: pavement(12, 11, 2, 0.5) };

/** piers: they start at the edge of the land and run out to sea; boats are moored at their far end */
export interface Pier { id: string; name: L; /** where the pier leaves the land */ at: P2; /** unit direction out to sea */ dx: number; dz: number; length: number }
export const PIERS: readonly Pier[] = [
  { id: 'pier_sw', name: ['南西ふ頭', 'South-west pier'], at: { x: roadCenter(3), z: HALF }, dx: 0, dz: 1, length: 46 },
  { id: 'pier_se', name: ['南東ふ頭', 'South-east pier'], at: { x: roadCenter(18), z: HALF }, dx: 0, dz: 1, length: 46 },
  { id: 'pier_s', name: ['南ふ頭', 'South pier'], at: { x: roadCenter(10), z: HALF }, dx: 0, dz: 1, length: 46 },
  { id: 'pier_w', name: ['西ふ頭', 'West pier'], at: { x: -HALF, z: roadCenter(17) }, dx: -1, dz: 0, length: 46 },
  { id: 'pier_e', name: ['東ふ頭', 'East pier'], at: { x: HALF, z: roadCenter(10) }, dx: 1, dz: 0, length: 46 },
  { id: 'pier_n', name: ['工場ふ頭', 'Factory pier'], at: { x: roadCenter(4), z: -HALF }, dx: 0, dz: -1, length: 46 },
];
/** the far end of a pier, where its boats are */
export const pierEnd = (p: Pier): P2 => ({ x: p.at.x + p.dx * p.length, z: p.at.z + p.dz * p.length });
export const PIER_HALF_WIDTH = 4;
