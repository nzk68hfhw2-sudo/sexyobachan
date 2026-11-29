# 出典記録：ADHD治療薬（batch `adhd`）

対象データ：`clinic/data/drugs/adhd.json`（methylphenidate / atomoxetine / guanfacine / lisdexamfetamine）
確認日（accessed）：2026-11-29

## 調べ方

* 各薬とも先発品の添付文書を KEGG MEDICUS（JAPIC ミラー）で全項目読み、PMDA の最新 PDF と改訂年月・版を照合した。4成分5製品すべてで KEGG と PMDA は同じ版だった（PMDA の方が新しいものはなかった）。
* PMDA の PDF で冒頭（改訂履歴・規制区分・販売開始）と禁忌・用法用量を直接確認した。ストラテラの PDF は poppler で文字が取れなかったため pdfminer で読んだ。
* §13（過量投与）は読んでおらず、データにも入れていない。
* 文章はすべて要約。数値は表のとおり（`pk.ref` の数値は元テキストとの機械照合を実施し、不一致なし）。

## 1. メチルフェニデート（methylphenidate）

| id | 文書 | 版 | URL |
|---|---|---|---|
| pi | コンサータ錠18mg・27mg・36mg 電子添文（ヤンセンファーマ） | 2026年6月改訂(第5版)（PMDA PDF 2026年06月24日付） | https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/800155_1179009G1022_1_21 |
| pi-kegg | 同上（KEGG ミラー、同一版） | 2026年6月改訂(第5版) | https://www.kegg.jp/medicus-bin/japic_med?japic_code=00062727 |
| pi-rit | リタリン錠10mg 電子添文（ノバルティスファーマ） | 2025年9月改訂(第3版)（PMDA PDF 2025年09月01日付） | https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/300242_1179009F1035_1_07 |
| pi-rit-kegg | 同上（KEGG ミラー、同一版） | 2025年9月改訂(第3版) | https://www.kegg.jp/medicus-bin/japic_med?japic_code=00066878 |
| if-rit | リタリン錠10mg インタビューフォーム | 2025年9月改訂(改訂第13版) | https://www.info.pmda.go.jp/go/interview/1/300242_1179009F1035_1_RIT_1F.pdf |
| rmp | コンサータ錠 医薬品リスク管理計画書 | 令和8年8月12日提出 | https://www.pmda.go.jp/RMP/www/800155/b52b9fa7-9061-4488-a6dc-94a5fe847a25/800155_1179009G1022_008RMP.pdf |
| rmp-mat | コンサータ錠 RMP資材一覧（「コンサータ錠，ビバンセカプセル ADHD適正流通管理システムと処方までの流れ」ほか） | 版数記載なし | https://www.pmda.go.jp/RMP/www/800155/b52b9fa7-9061-4488-a6dc-94a5fe847a25/800155_1179009G1022_01_001RMPm.pdf |
| mhlw-2019 | 厚生労働省通知「メチルフェニデート塩酸塩製剤（コンサータ錠…）の使用にあたっての留意事項について」（薬生総発0904第1号ほか） | 令和元年9月4日 | https://www.pmda.go.jp/files/000231397.pdf |
| mhlw-2019-web | 同通知（別添の流通管理概要を含む） | 令和元年9月4日 | https://www.mhlw.go.jp/web/t_doc?dataId=00tc4489&dataType=1&pageNo=1 |
| pmda-list | PMDA 製品一覧（一般名コード1179009） | — | https://www.pmda.go.jp/PmdaSearch/iyakuDetail/GeneralList/1179009 |
| （補助） | PMDA 使用上の注意改訂（警告の変更：登録患者への限定） | 令和元年10月29日 | https://www.info.pmda.go.jp/kaiteip/20191029A002/01.pdf |

項目ごとの出典
* 禁忌9項目・併用禁忌（MAO阻害薬）・併用注意：pi §2, §10（リタリンも同じ9項目：pi-rit §2）
* 用量（18歳未満：開始18mg、維持18〜45mg、上限54mg／18歳以上：開始18mg、上限72mg、増量は1週間以上あけて9mgまたは18mg）：pi §6, §7
* リタリン（ナルコレプシーのみ、成人1日20〜60mgを1〜2回）：pi-rit §4, §6
* 動態（18mg 反復1日目・4日目、PPA、蛋白結合約15〜16%、尿中排泄、食事の影響なし）：pi §16
* 即放錠の動態（Tmax 1〜2時間、半減期約3時間、バイオアベイラビリティ31.4±15.9%）：if-rit Ⅶ
* 規制区分（向精神薬第一種・劇薬）：pi／pi-rit 冒頭
* 登録制：警告 pi §1、承認条件 pi §21、通知 mhlw-2019、名称「ADHD適正流通管理システム」は rmp-mat
* 投薬期間30日：pi §25（告示第75号 平成24年3月5日付）、pi-rit §25（告示第97号 平成20年3月19日付）

2025〜2026年の改訂
* コンサータ 2026年6月改訂(第5版)：改訂印は「その他の副作用」の眼障害の行。禁忌・用量・相互作用に変更なし。2025年9月改訂の印は精神障害の行（副作用）。
* リタリン 2025年9月改訂(第3版)：改訂印は「その他の副作用」の各行。2024年2月改訂(第2版)で禁忌2.8（褐色細胞腫の項）に改訂印。

未確認・null
* `dose.usualMin` / `dose.usualMax` = null：コンサータの18歳以上には維持用量範囲の記載がない（初回18mgと上限72mgのみ）。
* `pk.F` = 0.314：即放錠（リタリンIF）の値。コンサータ徐放錠の値は添付文書に記載がなく、`unverified` に登録。
* `pk.vdL` = null：成人の分布容積の記載なし（IFに小児4例の L/kg 値のみ）。
* `pk.proteinBinding` = 0.155：添付文書は「約15〜16%」。中央値として入力した旨を `pk.special` に記載。
* `perpetrator`：添付文書は「抗けいれん薬・三環系抗うつ薬・SSRIの代謝を阻害すると考えられる」とだけ述べ、酵素名がないため配列は空（note に記載）。
* コンサータのインタビューフォームは PMDA 製品一覧にリンクがなく未参照。

## 2. アトモキセチン（atomoxetine）

| id | 文書 | 版 | URL |
|---|---|---|---|
| pi | ストラテラカプセル5mg・10mg・25mg・40mg 電子添文（日本イーライリリー） | 2024年4月改訂(第2版)（PMDA PDF 2024年04月19日付） | https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/530471_1179050M1023_1_21 |
| pi-kegg | 同上（KEGG ミラー、同一版） | 2024年4月改訂(第2版) | https://www.kegg.jp/medicus-bin/japic_med?japic_code=00060723 |
| pi-liq | ストラテラ内用液0.4% 電子添文 | 2024年4月改訂(第2版)（PMDA PDF 2024年04月19日付） | https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/530471_1179050S1022_1_10 |
| pi-liq-kegg | 同上（KEGG ミラー、同一版） | 2024年4月改訂(第2版) | https://www.kegg.jp/medicus-bin/japic_med?japic_code=00061997 |
| if | ストラテラ インタビューフォーム | 2024年4月改訂(第14版) | https://www.info.pmda.go.jp/go/interview/1/530471_1179050M1023_1_14F_2F.pdf |
| mhlw-supply | 厚生労働省事務連絡「アトモキセチン製剤の安定供給について（協力依頼）」 | 令和7年8月27日 | https://www.mhlw.go.jp/content/001549993.pdf |
| pmda-list | PMDA 製品一覧（一般名コード1179050） | — | https://www.pmda.go.jp/PmdaSearch/iyakuDetail/GeneralList/1179050 |

項目ごとの出典
* 禁忌5項目（過敏症、MAO阻害薬、重篤な心血管障害、褐色細胞腫・パラガングリオーマ（既往含む）、閉塞隅角緑内障）：pi §2
* 用量（18歳以上：40mg→80mg→維持80〜120mg、上限120mg、1日1〜2回／18歳未満：0.5→0.8→1.2mg/kg、維持1.2〜1.8mg/kg、上限1.8mg/kgまたは120mgの少ない方、1日2回）：pi §6
* CYP2D6阻害薬併用・PM、肝機能障害（Child-Pugh B：50%、C：25%）：pi §7
* 動態（EM単回10・40・90・120mg、反復、PM、日本人EM/IM、食事、肝・腎障害、パロキセチン併用でCmax約3.5倍・AUC約6.5倍）：pi §16
* 内用液の生物学的同等性（50mg相当）：pi-liq §16.1.2
* 自殺念慮の注意：pi §8.3, §15.1.1（警告欄はない）
* 発売年月日：if 表紙

2025〜2026年の改訂・状況
* 添付文書の改訂はなし（2024年4月の第2版が最新）。
* 供給：ニトロソアミン類の検出を受けて2024年9月に先発品（カプセル・内用液）の新規製造が停止。供給は主に後発品（mhlw-supply）。先発品の販売中止・経過措置の告示は確認していない（未確認）。

未確認・null
* `pk.vdL` = null：体重あたり（0.85L/kg：EM、0.91L/kg：PM）でのみ記載。
* `pk.renalUnchanged` = 0.01：「尿中に回収された放射能のうち未変化体が約1%（EM）」という記載に基づく（PMは約2%）。
* `special.maxDays` = null：添付文書に記載なし（制度パスで確認が必要）。
* 後発品の錠剤（5・10・25・40mg）は PMDA 製品一覧で存在を確認しただけで、個々の添付文書は読んでいない。

## 3. グアンファシン（guanfacine）

| id | 文書 | 版 | URL |
|---|---|---|---|
| pi | インチュニブ錠1mg・3mg 電子添文（武田薬品工業） | 2026年6月改訂(第6版、再審査結果)（PMDA PDF 2026年06月15日付） | https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/400256_1179057G1021_2_04 |
| pi-kegg | 同上（KEGG ミラー、同一版） | 2026年6月改訂(第6版) | https://www.kegg.jp/medicus-bin/japic_med?japic_code=00066854 |
| if | インチュニブ インタビューフォーム | 2026年6月改訂(第8版) | https://www.info.pmda.go.jp/go/interview/2/400256_1179057G1021_2_003_1F.pdf |
| pi-ldx | ビバンセカプセル 電子添文（併用試験の数値） | 2026年10月改訂(第6版) | https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/400256_1179059M1024_2_04 |
| kegg-ge | グアンファシン徐放錠「サワイ」添付文書情報（後発品） | 2026年8月作成(第1版) | https://www.kegg.jp/medicus-bin/japic_med?japic_code=00072149 |
| pmda-list | PMDA 製品一覧（一般名コード1179057） | — | https://www.pmda.go.jp/PmdaSearch/iyakuDetail/GeneralList/1179057 |

項目ごとの出典
* 禁忌3項目（過敏症、妊婦・妊娠の可能性、房室ブロック第二度・第三度）：pi §2。併用禁忌の項はない。
* 用量（18歳以上：2mg開始、1週間以上あけて1mgずつ、維持4〜6mg、上限6mg／18歳未満：体重別の表）：pi §6
* CYP3A4/5阻害薬併用・重度肝障害・重度腎障害は1mgから開始、中止時は3日以上あけて1mgずつ漸減：pi §7
* 血圧・脈拍（開始前、用量変更の1〜2週後、以後4週に1回目安）、心電図、体重：pi §8.3, §8.4, §8.9
* 動態（2・4・6mg反復5日目、T1/2 18.4時間、蛋白結合約70%、尿中排泄40.9%／36.0%、食事、ケトコナゾール・リファンピシン併用）：pi §16
* 単回1mgの Cmax・AUC・Tmax：if Ⅶ-1(2)
* 成人への効能追加（2019年6月18日）、再審査結果（2026年6月10日）、投薬期間制限なし：if Ⅹ

2025〜2026年の改訂
* 2026年6月改訂(第6版)：再審査結果の反映。改訂印は有効期間（4年）の項。禁忌・用量・相互作用に変更は確認されず、妊婦禁忌は維持。
* 2025年11月改訂(第5版)：PDF 上で変更箇所を特定できなかった（未確認）。
* 後発品の徐放錠（1mg・2mg・3mg）の添付文書が2026年8月作成で KEGG に掲載。発売時期は未確認。

未確認・null
* `pk.F` = null：徐放錠の絶対的バイオアベイラビリティは添付文書に記載なし。
* `pk.vdL` = null：添付文書に記載なし（IFに小児母集団解析の式のみ）。
* 反復投与行の `thalfH` = null：表に列がない。
* `special.maxDays` = null：添付文書に記載なし。

## 4. リスデキサンフェタミン（lisdexamfetamine）

| id | 文書 | 版 | URL |
|---|---|---|---|
| pi | ビバンセカプセル20mg・30mg 電子添文（武田薬品工業） | 2026年10月改訂(第6版)（PMDA PDF 2026年10月01日付） | https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/400256_1179059M1024_2_04 |
| pi-kegg | 同上（KEGG ミラー、同一版） | 2026年10月改訂(第6版) | https://www.kegg.jp/medicus-bin/japic_med?japic_code=00068014 |
| if | ビバンセ インタビューフォーム | 2026年10月改訂(第10版) | https://www.info.pmda.go.jp/go/interview/2/400256_1179059M1024_2_004_1F.pdf |
| rmp-mat | コンサータ錠 RMP資材一覧（システム名称「ADHD適正流通管理システム」の確認） | 版数記載なし | https://www.pmda.go.jp/RMP/www/800155/b52b9fa7-9061-4488-a6dc-94a5fe847a25/800155_1179009G1022_01_001RMPm.pdf |
| pmda-list | PMDA 製品一覧（一般名コード1179059） | — | https://www.pmda.go.jp/PmdaSearch/iyakuDetail/GeneralList/1179059 |

項目ごとの出典
* 効能（小児期のAD/HD）、6歳未満と18歳以上は未確立、18歳未満で開始した患者の継続：pi §4, §5
* 禁忌9項目（交感神経刺激アミン過敏症、重篤な心血管障害、甲状腺機能亢進、過度の不安・緊張・興奮性、チック・Tourette、薬物乱用の既往、閉塞隅角緑内障、褐色細胞腫・パラガングリオーマ、MAO阻害薬）：pi §2
* 用量（通常30mg 1日1回朝、上限70mg、増量は1週間以上あけ20mg以内、腎障害時の上限50mg）：pi §6, §7
* 動態（プロドラッグとd-アンフェタミンの20・50・70mg反復5日目、T1/2 0.44時間／9.65時間、尿中排泄、腎機能別の表、食事）：pi §16
* 規制区分（覚醒剤原料・劇薬）：pi 冒頭
* 登録制：警告 pi §1、承認条件 pi §21、流通管理の概要 if ⅩⅢ-2
* 投薬量30日分：pi §25（告示第234号 令和2年6月1日付）
* 承認日・発売日：if Ⅹ-8

2025〜2026年の改訂
* **2026年6月：承認条件「乱用・依存性の評価が行われるまでは他のAD/HD治療薬が効果不十分な場合にのみ使用されるよう措置を講じる」が解除された**（if Ⅰ-5）。添付文書も同月の第5版で §5・§21・§25 と副作用（過敏症の行）に改訂印がある。改訂前の §5 の文言はこの調査では読んでいない。
* 2026年10月改訂(第6版)：改訂印は「その他の副作用」のその他の行。
* 効能は引き続き「小児期における」AD/HD のみで、成人の効能追加はない。

未確認・null
* `dose`：成人の効能がないため、主ブロックに小児の値（通常30mg、上限70mg）を入れている。
* `pk.F`, `pk.vdL` = null：添付文書に記載なし。
* `pk.renalUnchanged` = 0.022 はプロドラッグ自体の尿中排泄。活性体 d-アンフェタミンとしての排泄（41.5%）は `activeMetabolites[0].renalFraction`。
* `pk.proteinBinding` = 0.16 は d-アンフェタミンの値。

## 新しく使ったタグ（`tags.json` に追加が必要）

患者状態タグ
* `anxiety_agitation_severe`（過度の不安・緊張・興奮性）
* `hyperthyroidism`（甲状腺機能亢進）
* `tachyarrhythmia`（不整頻拍）
* `angina`（狭心症）
* `tic_tourette`（運動性チック、Tourette症候群。既往歴・家族歴を含む）
* `severe_depression`（重症うつ病）
* `severe_cardiovascular`（重篤な心血管障害）
* `av_block_2_3`（房室ブロック第二度・第三度）
* `maoi_within_14d`（MAO阻害薬の中止後14日／2週間以内）
* `sympathomimetic_amine_hypersensitivity`（交感神経刺激アミンへの過敏症の既往）
* `drug_abuse_history`（薬物乱用の既往。既存の `drug_dependence_history` も併記）
* `pheochromocytoma` は既存タグを使い、パラガングリオーマも同じタグで扱った。

薬の分類タグ
* `tag:vasopressor`, `tag:TCA`, `tag:SSRI`, `tag:SNRI`, `tag:beta_agonist`, `tag:CYP2D6_inhibitor`, `tag:CYP3A4_inhibitor`, `tag:CYP3A4_inducer`, `tag:antihypertensive`, `tag:bradycardic`, `tag:urine_alkalinizer`, `tag:urine_acidifier`, `tag:serotonergic`
* 既存：`tag:MAOI`（セレギリン・ラサギリン・サフィナミド）、`tag:CNS_depressant`, `tag:alcohol`, `tag:QT_prolonging`

相互作用で参照した薬の id（他のファイルに必要）
* `selegiline`, `rasagiline`, `safinamide`, `warfarin`, `phenobarbital`, `phenytoin`, `primidone`, `clonidine`, `salbutamol`, `valproate`, `ioflupane`, `paroxetine`, `fluoxetine`（国内未承認）, `midazolam`, `omeprazole`, `ketoconazole`, `rifampicin`, `venlafaxine`

## スキーマにない追加キー（監査しやすさのために付けたもの）

* `pk.ref[].note`（SD・範囲・例数）、`pk.enzymes[].note`、`pk.activeMetabolites[].renalFraction`
* `perpetrator.note`
* `interactions.contraindicated[].members`（MAO阻害薬の3成分）
* `dose.byIndication[].unit`（アトモキセチン小児の mg/kg/day）、`dose.byIndication[].weightBands`（グアンファシン小児の体重別表）
* `special.maxDaysSrc`
