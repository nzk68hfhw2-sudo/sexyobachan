// The missions: 10 story missions (in order) and 5 each of races, deliveries, collections and time attacks.
// All text is original to this game. [日本語, English].
import { HALF, cross, type P2 } from '../world/grid';
import { PIERS, POLICE, SAFEHOUSES, pierEnd } from '../game/catalog';
import type { MissionDef } from './engine';

const X = cross; // a crossing: X(i, j)
const home = SAFEHOUSES[0].at, pier = (id: string): P2 => pierEnd(PIERS.find((p) => p.id === id)!);
const sea = (x: number, z: number): P2 => ({ x, z });
// a little way up the road from a south pier: two missions never start from the same spot
const inland = (p: P2): P2 => ({ x: p.x, z: p.z - 26 });
const SW = pier('pier_sw'), SE = pier('pier_se'), S = pier('pier_s');
const OUT = HALF + 110; // a line of water this far from the city's centre runs clear of the piers

export const STORY: MissionDef[] = [
  {
    id: 's01', kind: 'story', title: ['第1話　受信しました', 'Ch.1  Signal received'], brief: ['頭の中に、知らない人の声がする。とりあえず歩く。', 'A stranger is talking inside your head. Walk, for now.'],
    giver: { x: 0, z: 44 }, reward: 800,
    steps: [
      { type: 'say', lines: [['＜上の者＞聞こえますか。聞こえなくても続けます。', '<The One Above> Can you hear me? I will go on either way.'], ['＜上の者＞あなたは選ばれました。抽選です。', '<The One Above> You have been chosen. By lottery.'], ['＜上の者＞まず、電波のいい交差点へ。', '<The One Above> First, go to a crossing with good reception.']] },
      { type: 'goto', at: X(10, 12), text: ['電波のいい交差点へ行く', 'Go to the crossing with good reception'] },
      { type: 'say', lines: [['＜上の者＞そこです。アンテナが3本立ちました（気持ち）。', '<The One Above> There. Three bars (in spirit).'], ['＜上の者＞近くに部屋を用意しました。四畳半です。', '<The One Above> A room is ready nearby. It is very small.']] },
      { type: 'goto', at: home, text: ['隠れ家の前まで行く', 'Go to the door of the safehouse'] },
      { type: 'say', lines: [['＜上の者＞家賃は概念で払われました。E で入れます。', '<The One Above> The rent was paid in concept. Press E to go in.']] },
    ],
  },
  {
    id: 's02', kind: 'story', requires: 's01', title: ['第2話　初出勤', 'Ch.2  First day at work'], brief: ['車を借りて（返すとは言っていない）弁当を届ける。', 'Borrow a car (nobody said return) and deliver a lunch.'],
    giver: home, reward: 1500, timeLimit: 170,
    steps: [
      { type: 'say', lines: [['＜上の者＞仕事です。弁当（概念）を運んでください。', '<The One Above> Work. Carry a lunch box (conceptual).'], ['＜上の者＞徒歩では冷めます。車を使いなさい。', '<The One Above> On foot it gets cold. Use a car.']] },
      { type: 'ride', vehicle: 'car', text: ['近くの車に乗る（E）', 'Get into a nearby car (E)'] },
      { type: 'goto', at: X(5, 10), vehicle: 'car', text: ['ミッドタウン西で弁当（概念）を受け取る', 'Pick up the lunch (concept) in west Midtown'] },
      { type: 'goto', at: X(11, 8), vehicle: 'car', carry: ['弁当（概念）', 'Lunch (concept)'], text: ['繁華街・北へ届ける', 'Deliver it to north Downtown'] },
      { type: 'say', lines: [['＜上の者＞届きました。中身は空でしたが、気持ちは満タンです。', '<The One Above> Delivered. It was empty, but full of feeling.']] },
    ],
  },
  {
    id: 's03', kind: 'story', requires: 's02', title: ['第3話　イスの儀式', 'Ch.3  The rite of the chair'], brief: ['高級街には金のイスがある。座ってはいけない。権利だけ集める。', 'Uptown has golden chairs. Do not sit. Collect only the right to.'],
    giver: X(18, 11), reward: 2500,
    steps: [
      { type: 'say', lines: [['＜上の者＞この街でいちばん偉いのはイスです。', '<The One Above> The highest rank in this city is held by chairs.'], ['＜上の者＞「座る権利」を5つ集めなさい。座ってはいけません。', '<The One Above> Collect five Rights To Sit. Do not sit.']] },
      { type: 'collect', points: [X(17, 9), X(18, 10), X(19, 11), X(18, 12), X(17, 13)], text: ['「座る権利」を集める', 'Collect the Rights To Sit'] },
      { type: 'goto', at: X(18, 11), text: ['はじめの交差点へ戻る', 'Return to the first crossing'] },
      { type: 'say', lines: [['＜上の者＞よろしい。権利は私が預かります（座ります）。', '<The One Above> Good. I shall keep the rights (and sit).']] },
    ],
  },
  {
    id: 's04', kind: 'story', requires: 's03', title: ['第4話　工場の煙は誰のため', 'Ch.4  For whom the chimney smokes'], brief: ['工業地帯で何かを壊すと、だいたい怒られる。怒られてから逃げる。', 'Break things in the Industrial Zone and you get told off. Then run.'],
    giver: X(3, 3), reward: 3000,
    steps: [
      { type: 'say', lines: [['＜上の者＞あの煙、電波のじゃまです。', '<The One Above> That smoke is jamming my signal.'], ['＜上の者＞ビルを2棟ほど、退職させてください。', '<The One Above> Kindly retire about two buildings.']] },
      { type: 'destroy', what: 'buildings', count: 2, text: ['ビルを2棟こわす', 'Destroy 2 buildings'] },
      { type: 'wanted', level: 2, text: ['手配度を★2まで上げる（もっと壊す）', 'Raise your wanted level to ★2 (keep breaking)'] },
      { type: 'say', lines: [['＜上の者＞警察（概念）が来ました。私は知りません。', '<The One Above> The police (conceptual) are here. I know nothing.']] },
      { type: 'escape', text: ['警察の視界から消えて、手配が解けるまで逃げる', 'Get out of sight and stay hidden until the search ends'] },
    ],
  },
  {
    id: 's05', kind: 'story', requires: 's04', title: ['第5話　港の荷物', 'Ch.5  The parcel from the port'], brief: ['バイクで箱を運ぶ。中身を聞いてはいけない。箱も聞いてくる。', 'Carry a box by bike. Do not ask what is inside. The box will ask you.'],
    giver: X(3, 18), reward: 3500, timeLimit: 200,
    steps: [
      { type: 'say', lines: [['＜上の者＞港に箱が届いています。バイクで運びなさい。', '<The One Above> A box has arrived at the port. Take it by bike.']] },
      { type: 'ride', vehicle: 'bike', text: ['バイクに乗る（港の交差点に停めてある）', 'Get on a bike (parked at the harbor crossing)'] },
      { type: 'goto', at: X(2, 19), vehicle: 'bike', text: ['港のはずれで箱を受け取る', 'Pick up the box at the edge of the port'] },
      { type: 'goto', at: X(10, 9), vehicle: 'bike', carry: ['聞いてはいけない箱', 'The box you must not ask about'], text: ['繁華街まで箱を運ぶ', 'Carry the box to Downtown'] },
      { type: 'say', lines: [['＜箱＞ここはどこですか。', '<Box> Where is this?'], ['＜上の者＞答えなくてよろしい。', '<The One Above> You need not answer.']] },
    ],
  },
  {
    id: 's06', kind: 'story', requires: 's05', title: ['第6話　海の向こうは未実装', 'Ch.6  Beyond the sea: not implemented'], brief: ['ボートで沖へ出る。世界の端を確かめに行く。', 'Take a boat out. Go and check where the world ends.'],
    giver: PIERS[0].at, reward: 4000,
    steps: [
      { type: 'say', lines: [['＜上の者＞海の向こうに何があるか、知っていますか。', '<The One Above> Do you know what lies across the sea?'], ['＜上の者＞私は知りません。見てきてください。', '<The One Above> Neither do I. Go and look.']] },
      { type: 'ride', vehicle: 'boat', text: ['ふ頭の先のボートに乗る', 'Board the boat at the end of the pier'] },
      { type: 'checkpoints', vehicle: 'boat', points: [sea(SW.x, OUT), sea(-300, OUT + 60), sea(S.x + 120, OUT + 90), sea(SE.x, OUT)], text: ['沖のブイを順に回る', 'Round the buoys in order'] },
      { type: 'goto', at: SE, vehicle: 'boat', r: 18, text: ['南東ふ頭に着ける', 'Bring her in at the south-east pier'] },
      { type: 'say', lines: [['＜上の者＞何もなかった？　よかった。作っていないので。', '<The One Above> Nothing there? Good. Nobody built it.']] },
    ],
  },
  {
    id: 's07', kind: 'story', requires: 's06', title: ['第7話　指名手配ごっこ', 'Ch.7  Playing at being wanted'], brief: ['警察署の前で、わざと目立つ。★3まで。そのあと消える。', 'Make a scene outside the police station. Up to ★3. Then vanish.'],
    giver: POLICE.at, reward: 4500,
    steps: [
      { type: 'say', lines: [['＜上の者＞警察（概念）の練習相手になってあげなさい。', '<The One Above> Be a sparring partner for the police (conceptual).'], ['＜上の者＞★3つまで。4つめは自己責任です。', '<The One Above> Up to three stars. The fourth is on you.']] },
      { type: 'wanted', level: 3, text: ['手配度を★3まで上げる', 'Raise your wanted level to ★3'] },
      { type: 'escape', text: ['逃げきる（視界から消えて、捜索が終わるまで）', 'Escape (out of sight until the search ends)'] },
      { type: 'say', lines: [['＜上の者＞お見事。警察は「いい運動になった」と言っています。', '<The One Above> Splendid. The police say it was good exercise.']] },
    ],
  },
  {
    id: 's08', kind: 'story', requires: 's07', title: ['第8話　ソーセージ銀行（未遂）', 'Ch.8  The Sausage Bank (attempted)'], brief: ['銀行の看板を外して持ち帰る。お金には触らない（無いので）。', 'Take the bank\'s signs home. Do not touch the money (there is none).'],
    giver: X(11, 9), reward: 6000,
    steps: [
      { type: 'say', lines: [['＜上の者＞ソーセージ銀行の看板が気に入りません。', '<The One Above> I dislike the signs of the Sausage Bank.'], ['＜上の者＞3枚、撃ち落としてください。金庫は空です。', '<The One Above> Shoot down three. The vault is empty.']] },
      { type: 'destroy', what: 'signs', count: 3, text: ['看板を3枚こわす（撃つ）', 'Destroy 3 signs (shoot them)'] },
      { type: 'wanted', level: 1, text: ['通報されるまで続ける（★1）', 'Keep going until someone calls it in (★1)'] },
      { type: 'escape', text: ['逃げきる', 'Escape'] },
      { type: 'goto', at: home, text: ['隠れ家へ帰る', 'Go home to the safehouse'] },
      { type: 'say', lines: [['＜上の者＞銀行は「看板が無いと営業中か分からない」と困っています。', '<The One Above> The bank no longer knows whether it is open.']] },
    ],
  },
  {
    id: 's09', kind: 'story', requires: 's08', title: ['第9話　上の者に会いに行く', 'Ch.9  Going up to meet the one above'], brief: ['上の者は上にいる。上とはどこか。とりあえず60m。', 'The one above is above. How far above? Start with 60 m.'],
    giver: { x: 0, z: 44 }, reward: 8000,
    steps: [
      { type: 'say', lines: [['＜上の者＞会いたいですか。では上がってきなさい。', '<The One Above> You wish to meet me? Then come up.'], ['＜上の者＞光るジャンプ台が、だいたい送ってくれます。', '<The One Above> The glowing jump pads will more or less take you.']] },
      { type: 'height', y: 60, text: ['高さ60m以上へ上がる（光るジャンプ台・屋上・気合い）', 'Get 60 m above the street (glowing jump pad, roofs, willpower)'] },
      { type: 'say', lines: [['＜上の者＞そこではありません。もっと上です。', '<The One Above> Not there. Higher.']] },
      { type: 'height', y: 150, text: ['高さ150m以上へ上がる', 'Get 150 m above the street'] },
      { type: 'say', lines: [['＜上の者＞……実は私、下にいます。', '<The One Above> ...In truth, I am below.'], ['＜上の者＞「上の者」は名字です。', '<The One Above> "The One Above" is my surname.']] },
      { type: 'goto', at: { x: 0, z: 44 }, text: ['プラザへ降りる', 'Come back down to the plaza'] },
    ],
  },
  {
    id: 's10', kind: 'story', requires: 's09', title: ['最終話（仮）　ぜんぶの街', 'Final chapter (provisional): the whole city'], brief: ['7つの地区を回って、プラザへ戻る。乗り物は自由。終わったら、続く。', 'Visit all seven districts and return to the plaza. Any vehicle. Afterwards: to be continued.'],
    giver: home, reward: 20000, timeLimit: 600,
    steps: [
      { type: 'say', lines: [['＜上の者＞最後の仕事です。この街を一周してきなさい。', '<The One Above> One last job. Go once around this city.'], ['＜上の者＞理由は、あとで考えます。', '<The One Above> I will think of a reason later.']] },
      { type: 'checkpoints', r: 14, points: [X(11, 8), X(5, 10), X(3, 3), X(18, 4), X(18, 11), X(17, 18), X(10, 18), X(3, 18)], text: ['街じゅうの地区を順に回る', 'Visit the districts in order'] },
      { type: 'goto', at: { x: 0, z: 44 }, r: 10, text: ['セントラルプラザへ戻る', 'Return to Central Plaza'] },
      { type: 'say', lines: [['＜上の者＞おかえりなさい。理由は思いつきませんでした。', '<The One Above> Welcome back. I could not think of a reason.'], ['＜上の者＞報酬は本物です。街は、まだ続きます。', '<The One Above> The reward is real. The city goes on.'], ['― つづく（予定は未定）―', '— To be continued (date undecided) —']] },
    ],
  },
];

const race = (id: string, title: MissionDef['title'], brief: MissionDef['brief'], vehicle: 'car' | 'bike' | 'boat', pts: P2[], timeLimit: number, reward: number, giver: P2 = pts[0]): MissionDef => ({
  id, kind: 'race', title, brief, giver, reward, timeLimit,
  steps: [
    { type: 'ride', vehicle, text: vehicle === 'car' ? ['車に乗る', 'Get into a car'] : vehicle === 'bike' ? ['バイクに乗る', 'Get on a bike'] : ['ボートに乗る', 'Board a boat'] },
    { type: 'checkpoints', vehicle, points: pts, text: ['チェックポイントを順に通る', 'Pass the checkpoints in order'] },
  ],
});
export const RACES: MissionDef[] = [
  race('r01', ['レース：繁華街ひとまわり', 'Race: once around Downtown'], ['繁華街の外周を車で1周。信号は飾りです。', 'One lap of Downtown by car. The signals are decoration.'], 'car', [X(12, 9), X(12, 12), X(9, 12), X(9, 9), X(12, 9)], 95, 1800, X(9, 9)),
  race('r02', ['レース：南北いっき', 'Race: north to south'], ['街の北の端から南の端まで、まっすぐ。', 'From the north edge to the south edge, straight.'], 'car', [X(8, 5), X(8, 10), X(8, 15), X(8, 20)], 85, 2000, X(8, 1)),
  race('r03', ['レース：ヒルズの角', 'Race: Uptown corners'], ['高級街をバイクで四角く回る。生け垣は友だち。', 'Square laps of Uptown by bike. The hedges are friends.'], 'bike', [X(19, 8), X(19, 13), X(17, 13), X(17, 8)], 90, 2200, X(17, 8)),
  race('r04', ['レース：港から工場', 'Race: port to factory'], ['港から工業地帯まで、西の端を北へ。', 'From the port to the Industrial Zone, north along the west edge.'], 'bike', [X(2, 14), X(2, 9), X(2, 4), X(3, 3)], 100, 2400, X(2, 18)),
  race('r05', ['レース：南の海', 'Race: the south sea'], ['南西ふ頭から南東ふ頭まで、ボートで。', 'From the south-west pier to the south-east pier, by boat.'], 'boat', [sea(SW.x, OUT), sea(-250, OUT + 50), sea(250, OUT + 50), sea(SE.x, OUT), SE], 150, 3000, inland(PIERS[0].at)),
];

const delivery = (id: string, title: MissionDef['title'], brief: MissionDef['brief'], what: MissionDef['title'], from: P2, to: P2, timeLimit: number, reward: number, vehicle?: 'car' | 'bike' | 'boat'): MissionDef => ({
  id, kind: 'delivery', title, brief, giver: from, reward, timeLimit,
  steps: [
    ...(vehicle ? [{ type: 'ride' as const, vehicle, text: (vehicle === 'car' ? ['車に乗る', 'Get into a car'] : vehicle === 'bike' ? ['バイクに乗る', 'Get on a bike'] : ['ボートに乗る', 'Board a boat']) as MissionDef['title'] }] : []),
    { type: 'goto', at: to, vehicle, carry: what, r: vehicle === 'boat' ? 18 : undefined, text: ['届け先まで運ぶ', 'Carry it to the address'] },
  ],
});
export const DELIVERIES: MissionDef[] = [
  delivery('d01', ['配達：弁当（概念）特急', 'Delivery: lunch (concept) express'], ['走って届ける。冷める前に。もともと冷たい。', 'Run it over before it gets cold. It was cold to begin with.'], ['弁当（概念）', 'Lunch (concept)'], X(10, 13), X(13, 10), 75, 900),
  delivery('d02', ['配達：回覧板', 'Delivery: the neighbourhood notice'], ['住宅街の回覧板。誰も読まないが、回らないと怒られる。', 'Nobody reads it, but it must go round.'], ['回覧板', 'Notice board'], X(6, 15), X(14, 16), 60, 1000, 'car'),
  delivery('d03', ['配達：コンテナの中の人', 'Delivery: the person in the container'], ['港から高級街へ。荷物が道を教えてくれる。', 'Port to Uptown. The cargo gives directions.'], ['道を教えてくれる荷物', 'Cargo that gives directions'], X(4, 18), X(18, 9), 135, 1600, 'car'),
  delivery('d04', ['配達：逆出前', 'Delivery: reverse take-away'], ['店が客のところへ行く。バイクで。店ごとは無理なので、のれんだけ。', 'The shop goes to the customer. By bike. Only the curtain fits.'], ['のれん', 'Shop curtain'], X(11, 10), X(15, 15), 80, 1400, 'bike'),
  delivery('d05', ['配達：海上便', 'Delivery: by sea'], ['南ふ頭から西ふ頭へ。陸で行くと怒られる（船の人に）。', 'South pier to west pier. Going by land upsets the boat people.'], ['防水の書類', 'Waterproof paperwork'], PIERS[2].at, pierEnd(PIERS[3]), 150, 2200, 'boat'),
];

const collect = (id: string, title: MissionDef['title'], brief: MissionDef['brief'], pts: P2[], reward: number, giver: P2, vehicle?: 'boat'): MissionDef => ({
  id, kind: 'collect', title, brief, giver, reward,
  steps: [...(vehicle ? [{ type: 'ride' as const, vehicle, text: ['ボートに乗る', 'Board a boat'] as MissionDef['title'] }] : []), { type: 'collect', points: pts, vehicle, text: ['ぜんぶ集める', 'Collect them all'] }],
});
export const COLLECTS: MissionDef[] = [
  collect('c01', ['収集：落とし物（電波）', 'Collect: lost signals'], ['繁華街に電波が6つ落ちている。拾うと少し頭が良くなる（気がする）。', 'Six signals lie around Downtown. Picking them up makes you feel cleverer.'], [X(9, 9), X(11, 9), X(12, 10), X(12, 12), X(10, 12), X(9, 11)], 1200, X(10, 9)),
  collect('c02', ['収集：ミッドタウンのやる気', 'Collect: Midtown motivation'], ['通勤途中で落とされたやる気を7つ回収する。持ち主には返さない。', 'Recover seven lots of motivation dropped on the commute. Not returned.'], [X(5, 8), X(6, 10), X(5, 12), X(7, 13), X(8, 6), X(6, 6), X(7, 9)], 1500, X(6, 9)),
  collect('c03', ['収集：煙の領収書', 'Collect: receipts for smoke'], ['工業地帯の煙には領収書が出る。6枚。経費で落ちない。', 'The smoke of the Industrial Zone comes with receipts. Six. Not deductible.'], [X(2, 2), X(4, 2), X(3, 4), X(1, 3), X(19, 3), X(18, 2)], 2000, X(2, 3)),
  collect('c04', ['収集：金のイスの破片', 'Collect: splinters of the golden chair'], ['高級街に7つ。集めても元には戻らない。値段は戻る。', 'Seven in Uptown. They will not go back together. The price will.'], [X(17, 8), X(18, 9), X(19, 10), X(19, 12), X(18, 13), X(17, 12), X(16, 10)], 2200, X(18, 10)),
  collect('c05', ['収集：海の落とし物', 'Collect: lost at sea'], ['沖に5つ浮いている。だいたい誰かの定期券。', 'Five things float offshore. Mostly somebody\'s season ticket.'], [sea(-500, OUT), sea(-150, OUT + 70), sea(200, OUT + 40), sea(520, OUT + 80), sea(820, OUT)], 2800, inland(PIERS[2].at), 'boat'),
];

const time = (id: string, title: MissionDef['title'], brief: MissionDef['brief'], steps: MissionDef['steps'], timeLimit: number, reward: number, giver: P2): MissionDef => ({ id, kind: 'time', title, brief, giver, reward, timeLimit, steps });
export const TIMES: MissionDef[] = [
  time('t01', ['タイムアタック：駅まで全力', 'Time attack: flat out to the station'], ['3ブロック先まで走る。遅刻の再現。', 'Run three blocks. A re-enactment of being late.'], [{ type: 'goto', at: X(10, 14), foot: true, text: ['3ブロック南まで走る（乗り物なし）', 'Run three blocks south (no vehicle)'] }], 34, 800, X(10, 11)),
  time('t02', ['タイムアタック：階段は無い', 'Time attack: there are no stairs'], ['45秒で高さ40mへ。光るジャンプ台を探せ。', 'Reach 40 m in 45 seconds. Find a glowing jump pad.'], [{ type: 'height', y: 40, text: ['高さ40m以上へ上がる', 'Get 40 m above the street'] }], 45, 1200, X(8, 8)),
  time('t03', ['タイムアタック：反対側まで', 'Time attack: to the other side'], ['西の端から東の端まで、車で。', 'From the west edge to the east edge, by car.'], [{ type: 'ride', vehicle: 'car', text: ['車に乗る', 'Get into a car'] }, { type: 'goto', at: X(20, 12), vehicle: 'car', text: ['東の端まで走る', 'Drive to the east edge'] }], 92, 1800, X(1, 12)),
  time('t04', ['タイムアタック：二輪で直角', 'Time attack: right angle on two wheels'], ['街を斜めに渡りたいが、道は直角にしか無い。', 'You want to cross diagonally. The roads only do right angles.'], [{ type: 'ride', vehicle: 'bike', text: ['バイクに乗る', 'Get on a bike'] }, { type: 'checkpoints', vehicle: 'bike', points: [X(15, 5), X(15, 15)], text: ['角を曲がって南東へ', 'Round the corner and head south-east'] }], 95, 2000, X(5, 5)),
  time('t05', ['タイムアタック：徒歩で三角', 'Time attack: a triangle on foot'], ['3か所を足だけで回る。乗り物に乗ると数えない。', 'Three places on foot only. Vehicles do not count.'], [{ type: 'checkpoints', foot: true, points: [X(13, 13), X(14, 12), X(13, 11)], text: ['3か所を順に回る（乗り物なし）', 'Visit the three places in order (no vehicle)'] }], 66, 1500, X(12, 12)),
];

export const MISSIONS: readonly MissionDef[] = [...STORY, ...RACES, ...DELIVERIES, ...COLLECTS, ...TIMES];
