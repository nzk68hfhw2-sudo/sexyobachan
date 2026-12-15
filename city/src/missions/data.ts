// The missions: 10 story missions (in order) and 5 each of races, deliveries, collections and time attacks.
// All text is original to this game. [日本語, English].
//
// The story: the player has just arrived in the city and takes jobs as a handyman — deliveries, driving,
// dealing with the security robots that have gone haywire — until the town trusts them. Four clients:
// Kotoha (runs the handyman office), Gen (harbor boatman and mechanic), Mio (robot engineer), Chief Taki (police).
import { HALF, cross, roadCenter, type P2 } from '../world/grid';
import { HOSPITAL, PIERS, POLICE, SAFEHOUSES, pierEnd } from '../game/catalog';
import type { MissionDef } from './engine';

const X = cross; // a crossing: X(i, j)
const home = SAFEHOUSES[0].at, pier = (id: string): P2 => pierEnd(PIERS.find((p) => p.id === id)!);
const sea = (x: number, z: number): P2 => ({ x, z });
// a little way up the road from a south pier: two missions never start from the same spot
const inland = (p: P2): P2 => ({ x: p.x, z: p.z - 26 });
const SW = pier('pier_sw'), SE = pier('pier_se'), S = pier('pier_s');
const OUT = HALF + 110; // a line of water this far from the city's centre runs clear of the piers
const PLAZA: P2 = { x: 0, z: 44 };
const HOSPITAL_ROAD: P2 = { x: HOSPITAL.at.x, z: roadCenter(9) }; // the road in front of the hospital's door

export const STORY: MissionDef[] = [
  {
    id: 's01', kind: 'story', title: ['第1話　はじめての街', 'Ch.1  New in town'], brief: ['便利屋のコトハに会い、この街での部屋を受け取る。', 'Meet Kotoha of the handyman office and get a room in the city.'],
    giver: PLAZA, reward: 800,
    steps: [
      { type: 'say', lines: [['コトハ：グランドシティへようこそ！ 便利屋のコトハです。', 'Kotoha: Welcome to Grand City! I am Kotoha, from the handyman office.'], ['コトハ：今日からいっしょに働きましょう。まずは街を案内しますね。', 'Kotoha: You start with us today. Let me show you around first.'], ['コトハ：この先の交差点まで来てください。', 'Kotoha: Come to the crossing just ahead.']] },
      { type: 'goto', at: X(10, 12), text: ['光の柱が立つ交差点へ行く', 'Go to the crossing marked by the column of light'] },
      { type: 'say', lines: [['コトハ：いい足ですね！ この街は広いので、たくさん走りますよ。', 'Kotoha: Quick feet! This is a big city, so you will be running a lot.'], ['コトハ：すぐ近くに、あなたの部屋を用意しました。', 'Kotoha: There is a room ready for you close by.']] },
      { type: 'goto', at: home, text: ['隠れ家の前まで行く', 'Go to the door of the safehouse'] },
      { type: 'say', lines: [['コトハ：ここがあなたの隠れ家です。E で入れて、ベッドでセーブできます。', 'Kotoha: This is your safehouse. Press E to go in; the bed saves your game.'], ['コトハ：最近は警備ロボの調子がおかしいので、護身用にこれもどうぞ。', 'Kotoha: The security robots have been acting up lately, so take this too, just in case.']] },
    ],
  },
  {
    id: 's02', kind: 'story', requires: 's01', title: ['第2話　初仕事はお弁当', 'Ch.2  First job: lunch run'], brief: ['マイカーでお弁当を受け取り、時間内にダウンタウンへ届ける。', 'Pick up the lunch boxes in your car and deliver them Downtown in time.'],
    giver: home, reward: 1500, timeLimit: 170,
    steps: [
      { type: 'say', lines: [['コトハ：初仕事です！ お弁当をダウンタウンのお客さんへ届けてください。', 'Kotoha: Your first job! Take some lunch boxes to a customer Downtown.'], ['コトハ：歩くと冷めてしまうので、車を使いましょう。', 'Kotoha: They would get cold on foot, so take a car.']] },
      { type: 'ride', vehicle: 'car', text: ['近くの車に乗る（E）', 'Get into a nearby car (E)'] },
      { type: 'goto', at: X(5, 10), vehicle: 'car', text: ['ミッドタウン西でお弁当を受け取る', 'Pick up the lunch boxes in Midtown West'] },
      { type: 'goto', at: X(11, 8), vehicle: 'car', carry: ['お弁当', 'Lunch boxes'], text: ['ダウンタウン北へ届ける', 'Deliver them to Downtown North'] },
      { type: 'say', lines: [['コトハ：時間ぴったり！ お客さんも喜んでいます。', 'Kotoha: Right on time! The customer is delighted.'], ['コトハ：この調子で、街の人の力になっていきましょう。', 'Kotoha: Keep this up and the whole town will come to rely on you.']] },
    ],
  },
  {
    id: 's03', kind: 'story', requires: 's02', title: ['第3話　丘の落とし物', 'Ch.3  Lost on the hill'], brief: ['配達ドローンが落とした荷物を、サンセットヒルズで5つ集める。', 'Collect the five parcels a delivery drone dropped over Sunset Hills.'],
    giver: X(18, 11), reward: 2500,
    steps: [
      { type: 'say', lines: [['コトハ：配達ドローンが急におかしくなって、荷物を落としていったそうです。', 'Kotoha: A delivery drone suddenly went wrong and dropped its parcels.'], ['コトハ：サンセットヒルズに5つ。持ち主が困っているので、集めてください。', 'Kotoha: Five of them, around Sunset Hills. The owners need them back.']] },
      { type: 'collect', points: [X(17, 9), X(18, 10), X(19, 11), X(18, 12), X(17, 13)], text: ['落ちた荷物を集める', 'Collect the dropped parcels'] },
      { type: 'goto', at: X(18, 11), text: ['はじめの交差点へ戻る', 'Return to the first crossing'] },
      { type: 'say', lines: [['コトハ：全部そろいました。ありがとうございます！', 'Kotoha: That is all of them. Thank you!'], ['コトハ：それにしても、ドローンまで……。機械の様子が気になりますね。', 'Kotoha: Drones too, though... I wonder what is happening to the machines.']] },
    ],
  },
  {
    id: 's04', kind: 'story', requires: 's03', title: ['第4話　止まらない警備ロボ', 'Ch.4  The robots that will not stop'], brief: ['工業地帯で警備ロボが暴走中。非常停止スイッチを押し、残ったロボを倒す。', 'Security robots are out of control in the Industrial Zone. Hit the emergency stop switches, then defeat the ones still moving.'],
    giver: X(3, 3), reward: 3000,
    steps: [
      { type: 'say', lines: [['ミオ：ロボット技師のミオです。来てくれて助かりました！', 'Mio: I am Mio, a robot engineer. Thank you for coming!'], ['ミオ：工場の警備ロボが命令を聞かなくなりました。', 'Mio: The security robots at the plant have stopped obeying orders.'], ['ミオ：非常停止スイッチが5か所にあります。全部押してください！', 'Mio: There are five emergency stop switches. Please hit them all!']] },
      { type: 'collect', points: [X(2, 2), X(4, 2), X(4, 4), X(2, 4), X(1, 3)], text: ['非常停止スイッチを押して回る', 'Hit the emergency stop switches'] },
      { type: 'say', lines: [['ミオ：ほとんど止まりました！ でも、門の前にまだ動いているロボがいます。', 'Mio: Most of them have stopped! But some are still moving in front of the gate.'], ['ミオ：武器で倒して止めてください！', 'Mio: Please take them down with your weapons!']] },
      { type: 'defeat', count: 4, spawn: { at: X(3, 3), drones: 2, walkers: 2 }, text: ['暴走ロボを4体倒す', 'Defeat 4 rogue robots'] },
      { type: 'say', lines: [['ミオ：全部止まりました！ 門まで戻ってきてください。', 'Mio: That is all of them! Come back to the gate.']] },
      { type: 'goto', at: X(3, 3), text: ['工場の門へ戻る', 'Return to the factory gate'] },
      { type: 'say', lines: [['ミオ：助かりました。でも、どこかから変な信号が出ているようです。', 'Mio: You saved us. But a strange signal seems to be coming from somewhere.'], ['ミオ：原因を調べます。またロボが暴れたら、これを使ってください。', 'Mio: I will look into it. If the robots act up again, use this.']] },
    ],
  },
  {
    id: 's05', kind: 'story', requires: 's04', title: ['第5話　港の交換パーツ', 'Ch.5  Spare parts from the harbor'], brief: ['港に届いたロボの交換パーツを、バイクでダウンタウンへ運ぶ。', 'Carry the robot spare parts that arrived at the harbor to Downtown by bike.'],
    giver: X(3, 18), reward: 3500, timeLimit: 200,
    steps: [
      { type: 'say', lines: [['ゲン：港のゲンだ。ミオのたのんだ交換パーツが、船で届いたぞ。', 'Gen: Gen, from the harbor. The spare parts Mio ordered just came in by ship.'], ['ゲン：道が混んでいる。バイクでさっと運んでくれ。', 'Gen: The roads are busy. Take a bike and be quick.']] },
      { type: 'ride', vehicle: 'bike', text: ['バイクに乗る（港の交差点に停めてある）', 'Get on a bike (parked at the harbor crossing)'] },
      { type: 'goto', at: X(2, 19), vehicle: 'bike', text: ['港のはずれでパーツを受け取る', 'Pick up the parts at the edge of the harbor'] },
      { type: 'goto', at: X(10, 9), vehicle: 'bike', carry: ['ロボの交換パーツ', 'Robot spare parts'], text: ['ダウンタウンのミオへ届ける', 'Deliver them to Mio in Downtown'] },
      { type: 'say', lines: [['ミオ：早い！ これで修理が進みます。', 'Mio: That was fast! Now the repairs can move on.'], ['ゲン：いい腕だ。今度は船の仕事もたのむぞ。', 'Gen: Good work. Next time I have a boat job for you.']] },
    ],
  },
  {
    id: 's06', kind: 'story', requires: 's05', title: ['第6話　沖のブイ点検', 'Ch.6  Checking the buoys'], brief: ['ボートで沖へ出て、信号ブイを順番に点検する。', 'Take a boat out and check the signal buoys one by one.'],
    giver: PIERS[0].at, reward: 4000,
    steps: [
      { type: 'say', lines: [['ゲン：沖の信号ブイが、変な信号をひろっているらしい。', 'Gen: They say the signal buoys offshore are picking up something odd.'], ['ゲン：ボートを貸す。順番に回って、見てきてくれ。', 'Gen: Take my boat. Go round them in order and have a look.']] },
      { type: 'ride', vehicle: 'boat', text: ['ふ頭の先のボートに乗る', 'Board the boat at the end of the pier'] },
      { type: 'checkpoints', vehicle: 'boat', points: [sea(SW.x, OUT), sea(-300, OUT + 60), sea(S.x + 120, OUT + 90), sea(SE.x, OUT)], text: ['沖のブイを順に回る', 'Round the buoys in order'] },
      { type: 'goto', at: SE, vehicle: 'boat', r: 18, text: ['南東ふ頭にボートを着ける', 'Bring the boat in at the south-east pier'] },
      { type: 'say', lines: [['ゲン：ごくろうさん。ブイは無事か。なら、原因は街の中だな。', 'Gen: Good job. The buoys are fine? Then the cause is inside the city.'], ['ゲン：操縦もうまいじゃないか。また頼むぞ。', 'Gen: You handle a boat well, too. I will call on you again.']] },
    ],
  },
  {
    id: 's07', kind: 'story', requires: 's06', title: ['第7話　救助ドライブ', 'Ch.7  Rescue run'], brief: ['ロボに道をふさがれた人たちを車で迎えに行き、病院まで送る。', 'Pick up the people cut off by robots and drive them to the hospital.'],
    giver: POLICE.at, reward: 4500,
    steps: [
      { type: 'say', lines: [['タキ署長：署長のタキだ。君のうわさは聞いている。', 'Chief Taki: I am Chief Taki. I have heard good things about you.'], ['タキ署長：暴走ロボが道をふさいで、動けない人が3か所にいる。', 'Chief Taki: Runaway robots have blocked the streets. People are stuck in three places.'], ['タキ署長：車で迎えに行き、病院まで送ってくれ。', 'Chief Taki: Pick them up by car and take them to the hospital.']] },
      { type: 'ride', vehicle: 'car', text: ['車に乗る', 'Get into a car'] },
      { type: 'checkpoints', vehicle: 'car', points: [X(13, 12), X(14, 9), X(11, 7)], text: ['待っている人を順に迎えに行く', 'Pick up the people who are waiting, in order'] },
      { type: 'goto', at: HOSPITAL_ROAD, vehicle: 'car', carry: ['助けた人たち', 'The people you rescued'], text: ['病院の前まで送る', 'Drive them to the hospital'] },
      { type: 'say', lines: [['タキ署長：全員無事だ。ありがとう、助かった。', 'Chief Taki: Everyone is safe. Thank you, that was a real help.'], ['タキ署長：警察も君を頼りにしている。これを持っていけ。', 'Chief Taki: The police are counting on you as well. Take this.']] },
    ],
  },
  {
    id: 's08', kind: 'story', requires: 's07', title: ['第8話　大型ロボを追え', 'Ch.8  Chase the big one'], brief: ['ダウンタウンを走り回る大型ロボを追いかけて倒し、隠れ家で休む。', 'Chase the big robot racing through Downtown, defeat it, then rest at the safehouse.'],
    giver: X(11, 9), reward: 6000,
    steps: [
      { type: 'say', lines: [['ミオ：大変です！ 大型の警備ロボが、ダウンタウンを走り回っています！', 'Mio: Trouble! A big security robot is racing around Downtown!'], ['ミオ：通った場所に追跡マーカーを出します。追いかけてください！', 'Mio: I will mark where it has been. Please follow it!']] },
      { type: 'checkpoints', points: [X(12, 10), X(13, 12), X(11, 13), X(9, 12), X(9, 10)], text: ['追跡マーカーを順にたどる', 'Follow the tracking markers in order'] },
      { type: 'say', lines: [['ミオ：追いつきました！ でも、遠隔の停止信号がききません！', 'Mio: You caught up! But it is not answering the remote stop signal!'], ['ミオ：倒して止めるしかありません。気をつけて！', 'Mio: You will have to defeat it. Be careful!']] },
      { type: 'boss', boss: 'mech', at: X(9, 10), text: ['大型ロボ「ヘビーメック」を倒す', 'Defeat the big robot, the Heavy Mech'] },
      { type: 'say', lines: [['ミオ：止まりました！ おつかれさまでした。', 'Mio: It has stopped! Well done.'], ['ミオ：今日は隠れ家で休んでください。', 'Mio: Go and rest at your safehouse for today.']] },
      { type: 'goto', at: home, text: ['隠れ家へ帰る', 'Go home to the safehouse'] },
      { type: 'say', lines: [['ミオ：信号の出どころが分かりました。街でいちばん高い場所です。', 'Mio: I have found where the signal comes from: the highest place in the city.'], ['ミオ：明日、いっしょに止めに行きましょう。', 'Mio: Tomorrow, let us go and switch it off together.']] },
    ],
  },
  {
    id: 's09', kind: 'story', requires: 's08', title: ['第9話　空の上のアンテナ', 'Ch.9  The antenna in the sky'], brief: ['ロボを狂わせる信号を止めるため、街の高い場所へ上がる。', 'Climb high above the city to switch off the signal that is confusing the robots.'],
    giver: PLAZA, reward: 8000,
    steps: [
      { type: 'say', lines: [['ミオ：ロボを狂わせている信号は、高い所のアンテナから出ています。', 'Mio: The signal confusing the robots comes from an antenna high up.'], ['ミオ：ジャンプパッドや屋上を使って、上がってください。', 'Mio: Use the jump pads and the rooftops to get up there.']] },
      { type: 'height', y: 60, text: ['高さ60m以上へ上がる（ジャンプパッド・屋上・ホバー）', 'Get 60 m above the street (jump pads, rooftops, hover)'] },
      { type: 'say', lines: [['ミオ：信号が強くなりました。でも、もっと上です！', 'Mio: The signal is stronger here. But it is higher still!']] },
      { type: 'height', y: 150, text: ['高さ150m以上へ上がる', 'Get 150 m above the street'] },
      { type: 'say', lines: [['ミオ：見つけました、こわれた中継アンテナです。スイッチを切ります……', 'Mio: Found it: a broken relay antenna. Switching it off...'], ['ミオ：成功です！ 街じゅうのロボが落ち着きました！', 'Mio: It worked! The robots all over the city have calmed down!']] },
      { type: 'goto', at: PLAZA, text: ['プラザへ降りる', 'Come back down to the plaza'] },
    ],
  },
  {
    id: 's10', kind: 'story', requires: 's09', title: ['最終話　最後の1体', 'Final chapter: the last one'], brief: ['全部の地区を回ってロボの無事を確かめ、プラザに残った最後の1体を倒す。乗り物は自由。', 'Visit every district to check on the robots, then defeat the last rogue one at the plaza. Any vehicle.'],
    giver: home, reward: 20000, timeLimit: 840,
    steps: [
      { type: 'say', lines: [['コトハ：最後の仕上げです。全部の地区を回って、ロボの様子を見てきてください。', 'Kotoha: One last job. Go round every district and check on the robots.'], ['コトハ：終わったらプラザへ。みんなが待っていますよ。', 'Kotoha: Then come to the plaza. Everyone will be waiting for you.']] },
      { type: 'checkpoints', r: 14, points: [X(11, 8), X(5, 10), X(3, 3), X(18, 4), X(18, 11), X(17, 18), X(10, 18), X(3, 18)], text: ['街じゅうの地区を順に回る', 'Visit the districts in order'] },
      { type: 'goto', at: PLAZA, r: 30, text: ['セントラルプラザへ戻る', 'Return to Central Plaza'] },
      { type: 'say', lines: [['ミオ：待ってください！ プラザに、まだ信号を受けているロボが1体います！', 'Mio: Wait! One robot at the plaza is still receiving the signal!'], ['ミオ：それが最後の1体です。お願いします！', 'Mio: It is the last one. Please stop it!']] },
      { type: 'boss', boss: 'spider', at: PLAZA, text: ['最後のボス「スパイダータンク」を倒す', 'Defeat the last boss, the Spider Tank'] },
      { type: 'say', lines: [['コトハ：おかえりなさい！ 街はすっかり元どおりです。', 'Kotoha: Welcome back! The city is itself again.'], ['ゲン：港も静かになった。たいしたもんだ。', 'Gen: The harbor is quiet again. You did well.'], ['ミオ：ロボも元気に働いています。本当にありがとう！', 'Mio: The robots are back at work and happy. Thank you so much!'], ['タキ署長：君はもう、この街になくてはならない便利屋だ。', 'Chief Taki: This city could not do without its handyman now.']] },
    ],
  },
];

// ---------- what the story hands over ----------
// The ten guns of src/main.js, in the order they stand in GUNS there; 'hook' is the grappling hook (src/36_fly.js).
export const WEAPON_IDS = ['pistol', 'revolver', 'smg', 'rifle', 'shotgun', 'sniper', 'minigun', 'rocket', 'laser', 'plasma'] as const;
export type WeaponId = (typeof WEAPON_IDS)[number] | 'hook';
export interface Kit { weapons: WeaponId[]; /** the player's own car */ car: boolean; safehouses: string[] }
/** what a new game starts with: a pistol, the first safehouse and the car parked outside it */
export const START_KIT: Kit = { weapons: ['pistol'], car: true, safehouses: [SAFEHOUSES[0].id] };
/** story chapter → the weapons its client hands over when it is finished */
export const WEAPON_REWARDS: Readonly<Record<string, readonly WeaponId[]>> = {
  s01: ['smg'], s02: ['shotgun'], s03: ['revolver', 'hook'], s04: ['rocket'], s05: ['rifle'], s06: ['sniper'], s07: ['minigun'], s08: ['laser'], s09: ['plasma'],
};
/** the chapter that hands a weapon over (undefined: the player has it from the start) */
export function weaponChapter(id: WeaponId): string | undefined { return Object.keys(WEAPON_REWARDS).find((m) => WEAPON_REWARDS[m].includes(id)); }
/** what the player holds once these missions are done */
export function kitAfter(done: readonly string[]): Kit {
  const weapons = [...START_KIT.weapons];
  for (const m of done) for (const w of WEAPON_REWARDS[m] ?? []) if (!weapons.includes(w)) weapons.push(w);
  return { weapons, car: START_KIT.car, safehouses: [...START_KIT.safehouses] };
}

const race = (id: string, title: MissionDef['title'], brief: MissionDef['brief'], vehicle: 'car' | 'bike' | 'boat', pts: P2[], timeLimit: number, reward: number, giver: P2 = pts[0]): MissionDef => ({
  id, kind: 'race', title, brief, giver, reward, timeLimit,
  steps: [
    { type: 'ride', vehicle, text: vehicle === 'car' ? ['車に乗る', 'Get into a car'] : vehicle === 'bike' ? ['バイクに乗る', 'Get on a bike'] : ['ボートに乗る', 'Board a boat'] },
    { type: 'checkpoints', vehicle, points: pts, text: ['チェックポイントを順に通る', 'Pass the checkpoints in order'] },
  ],
});
export const RACES: MissionDef[] = [
  race('r01', ['レース：ダウンタウン1周', 'Race: Downtown loop'], ['ダウンタウンの外周を車で1周する。', 'One lap around Downtown by car.'], 'car', [X(12, 9), X(12, 12), X(9, 12), X(9, 9), X(12, 9)], 95, 1800, X(9, 9)),
  race('r02', ['レース：南北ストレート', 'Race: north–south straight'], ['街の北から南の端まで、車でまっすぐ走りぬける。', 'Straight through the city by car, from the north end to the south.'], 'car', [X(8, 5), X(8, 10), X(8, 15), X(8, 20)], 85, 2000, X(8, 1)),
  race('r03', ['レース：ヒルズサーキット', 'Race: Hills circuit'], ['サンセットヒルズをバイクで四角く1周する。', 'A square lap of Sunset Hills by bike.'], 'bike', [X(19, 8), X(19, 13), X(17, 13), X(17, 8)], 90, 2200, X(17, 8)),
  race('r04', ['レース：港から工場へ', 'Race: harbor to factory'], ['港から工業地帯まで、西の道をバイクで北へ。', 'From the harbor to the Industrial Zone by bike, north along the west road.'], 'bike', [X(2, 14), X(2, 9), X(2, 4), X(3, 3)], 100, 2400, X(2, 18)),
  race('r05', ['レース：サウスベイ', 'Race: South Bay'], ['南西ふ頭から南東ふ頭まで、ボートで海を走る。', 'By boat across the bay, from the south-west pier to the south-east pier.'], 'boat', [sea(SW.x, OUT), sea(-250, OUT + 50), sea(250, OUT + 50), sea(SE.x, OUT), SE], 150, 3000, inland(PIERS[0].at)),
];

const delivery = (id: string, title: MissionDef['title'], brief: MissionDef['brief'], what: MissionDef['title'], from: P2, to: P2, timeLimit: number, reward: number, vehicle?: 'car' | 'bike' | 'boat'): MissionDef => ({
  id, kind: 'delivery', title, brief, giver: from, reward, timeLimit,
  steps: [
    ...(vehicle ? [{ type: 'ride' as const, vehicle, text: (vehicle === 'car' ? ['車に乗る', 'Get into a car'] : vehicle === 'bike' ? ['バイクに乗る', 'Get on a bike'] : ['ボートに乗る', 'Board a boat']) as MissionDef['title'] }] : []),
    { type: 'goto', at: to, vehicle, carry: what, r: vehicle === 'boat' ? 18 : undefined, text: ['届け先まで運ぶ', 'Take it to the address'] },
  ],
});
export const DELIVERIES: MissionDef[] = [
  delivery('d01', ['配達：お弁当ダッシュ', 'Delivery: lunch dash'], ['できたてのお弁当を、走って届ける。', 'Run a freshly made lunch box to the customer.'], ['お弁当', 'Lunch box'], X(10, 13), X(13, 10), 75, 900),
  delivery('d02', ['配達：町内のお知らせ', 'Delivery: neighbourhood notice'], ['住宅街のお知らせを、車でとなりの町内へ届ける。', 'Drive the neighbourhood notice over to the next block of the Residential district.'], ['町内のお知らせ', 'Neighbourhood notice'], X(6, 15), X(14, 16), 60, 1000, 'car'),
  delivery('d03', ['配達：港からヒルズへ', 'Delivery: harbor to the Hills'], ['港に届いた荷物を、車でサンセットヒルズへ運ぶ。', 'Drive a parcel that arrived at the harbor up to Sunset Hills.'], ['港からの荷物', 'Parcel from the harbor'], X(4, 18), X(18, 9), 135, 1600, 'car'),
  delivery('d04', ['配達：ピザのバイク便', 'Delivery: pizza by bike'], ['焼きたてのピザを、バイクで住宅街へ届ける。', 'Take a hot pizza to the Residential district by bike.'], ['ピザ', 'Pizza'], X(11, 10), X(15, 15), 80, 1400, 'bike'),
  delivery('d05', ['配達：海上便', 'Delivery: by sea'], ['南ふ頭から西ふ頭まで、ボートで書類を運ぶ。', 'Carry documents by boat from the south pier to the west pier.'], ['防水ケースの書類', 'Documents in a waterproof case'], PIERS[2].at, pierEnd(PIERS[3]), 150, 2200, 'boat'),
];

const collect = (id: string, title: MissionDef['title'], brief: MissionDef['brief'], pts: P2[], reward: number, giver: P2, vehicle?: 'boat'): MissionDef => ({
  id, kind: 'collect', title, brief, giver, reward,
  steps: [...(vehicle ? [{ type: 'ride' as const, vehicle, text: ['ボートに乗る', 'Board a boat'] as MissionDef['title'] }] : []), { type: 'collect', points: pts, vehicle, text: ['ぜんぶ集める', 'Collect them all'] }],
});
export const COLLECTS: MissionDef[] = [
  collect('c01', ['収集：ダウンタウンの落とし物', 'Collect: lost property Downtown'], ['ダウンタウンに落とし物が6つ。集めて交番へ届けよう。', 'Six lost items lie around Downtown. Collect them for the police box.'], [X(9, 9), X(11, 9), X(12, 10), X(12, 12), X(10, 12), X(9, 11)], 1200, X(10, 9)),
  collect('c02', ['収集：ミッドタウンのチラシ', 'Collect: Midtown flyers'], ['風で飛ばされたお店のチラシを、7枚回収する。', 'Recover seven shop flyers the wind blew away.'], [X(5, 8), X(6, 10), X(5, 12), X(7, 13), X(8, 6), X(6, 6), X(7, 9)], 1500, X(6, 9)),
  collect('c03', ['収集：工場の部品', 'Collect: factory parts'], ['工業地帯にちらばった部品を、6つ集める。', 'Collect six parts scattered around the Industrial Zone.'], [X(2, 2), X(4, 2), X(3, 4), X(1, 3), X(19, 3), X(18, 2)], 2000, X(2, 3)),
  collect('c04', ['収集：ヒルズの金のメダル', 'Collect: gold medals of the Hills'], ['サンセットヒルズにかくされた金のメダルを、7枚さがす。', 'Find the seven gold medals hidden around Sunset Hills.'], [X(17, 8), X(18, 9), X(19, 10), X(19, 12), X(18, 13), X(17, 12), X(16, 10)], 2200, X(18, 10)),
  collect('c05', ['収集：海のうきわ', 'Collect: floats at sea'], ['沖に流されたうきわを、ボートで5つ回収する。', 'Recover five floats that drifted offshore, by boat.'], [sea(-500, OUT), sea(-150, OUT + 70), sea(200, OUT + 40), sea(520, OUT + 80), sea(820, OUT)], 2800, inland(PIERS[2].at), 'boat'),
];

const time = (id: string, title: MissionDef['title'], brief: MissionDef['brief'], steps: MissionDef['steps'], timeLimit: number, reward: number, giver: P2): MissionDef => ({ id, kind: 'time', title, brief, giver, reward, timeLimit, steps });
export const TIMES: MissionDef[] = [
  time('t01', ['タイムアタック：3ブロックダッシュ', 'Time attack: three-block dash'], ['3ブロック先まで、自分の足で全力で走る。', 'Run flat out to a point three blocks away.'], [{ type: 'goto', at: X(10, 14), foot: true, text: ['3ブロック南まで走る（乗り物なし）', 'Run three blocks south (no vehicle)'] }], 34, 800, X(10, 11)),
  time('t02', ['タイムアタック：屋上へ急げ', 'Time attack: race to the roof'], ['45秒以内に高さ40mへ。ジャンプパッドが近道。', 'Reach 40 m in 45 seconds. A jump pad is the short cut.'], [{ type: 'height', y: 40, text: ['高さ40m以上へ上がる', 'Get 40 m above the street'] }], 45, 1200, X(8, 8)),
  time('t03', ['タイムアタック：街を横断', 'Time attack: across the city'], ['西の端から東の端まで、車で走りぬける。', 'Drive from the west edge of the city to the east edge.'], [{ type: 'ride', vehicle: 'car', text: ['車に乗る', 'Get into a car'] }, { type: 'goto', at: X(20, 12), vehicle: 'car', text: ['東の端まで走る', 'Drive to the east edge'] }], 92, 1800, X(1, 12)),
  time('t04', ['タイムアタック：バイクでコーナー', 'Time attack: bike cornering'], ['バイクで角を曲がり、街の南東まで走る。', 'Take the corner by bike and ride to the south-east of the city.'], [{ type: 'ride', vehicle: 'bike', text: ['バイクに乗る', 'Get on a bike'] }, { type: 'checkpoints', vehicle: 'bike', points: [X(15, 5), X(15, 15)], text: ['角を曲がって南東へ', 'Round the corner and head south-east'] }], 95, 2000, X(5, 5)),
  time('t05', ['タイムアタック：3か所ラン', 'Time attack: three-point run'], ['3つのポイントを、自分の足だけで順に回る。', 'Visit three points in order, on foot only.'], [{ type: 'checkpoints', foot: true, points: [X(13, 13), X(14, 12), X(13, 11)], text: ['3か所を順に回る（乗り物なし）', 'Visit the three places in order (no vehicle)'] }], 66, 1500, X(12, 12)),
];

export const MISSIONS: readonly MissionDef[] = [...STORY, ...RACES, ...DELIVERIES, ...COLLECTS, ...TIMES];
