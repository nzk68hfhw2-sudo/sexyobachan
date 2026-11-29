# 診察室（仮） — Architecture & contracts

Single source of truth for everyone (human or agent) working on the game. The product spec is `docs/SPEC.md`
(Japanese, authoritative). Publishing rules: `docs/gravity_notes.txt`. Progress log: `docs/PROGRESS.md`.

## 0. Non-negotiables

1. **Three layers.** `core` (pure computation: pharmacology engine, patient simulation, clinic/session logic,
   scoring) never touches DOM/WebGL/audio/time-of-day/`Math.random`; it runs unchanged in Node (tests, autoplay
   bots). `view` (three.js, DOM UI, Web Audio) only reads core state and dispatches *actions*. `data` (JSON) holds
   every tunable number: drugs, regulations, difficulty, clock speed, cases.
2. **Determinism.** All randomness comes from `core/rng.js` seeded streams (`rng.fork(label)`); same seed + same
   actions = same result. No `Date.now()`/`Math.random()` in core.
3. **Never reveal the answer in UI** (SPEC ch.2): no "akathisia!" labels. Signs are shown by the body, the words,
   the lab values only. Hidden truth is revealed only in the conference.
4. **Gravity constraints** (SPEC ch.1 + memo): one `game.js` builds all DOM itself; loaded cross-origin by a
   `<script>` tag; **no fetch/XHR** for assets (script chunks + `<img>` only); `BASE_URL` in one place; WebGL2
   only; Google Fonts only; no UI in the top 110 px when embedded; audio after first tap; saves never throw.
5. **Content rules** (SPEC ch.11): no overdose/lethal-dose information anywhere (text *or data*); no misuse
   how-to; restrained depiction of suicidality/restraint; all names fictional; no copied text from package
   inserts, guidelines, diagnostic criteria or rating-scale items (paraphrase; scale name + score only).
6. **Accuracy rules** (SPEC ch.12): label facts come from the current PMDA package insert / interview form,
   regulations from MHLW notices, affinities from PDSP / papers. Every factual field carries a source id and a
   verification state. Unknown stays `null` + listed as 未確認 — never a plausible-looking guess.
7. **Earlier stages keep working.** `npm test` and the end-to-end autoplay must stay green.

## 1. Repository layout

```
docs/                 SPEC.md, ARCHITECTURE.md, PROGRESS.md, sources.md, model.md, shots/ (evidence screenshots)
clinic/
  package.json        scripts: build, serve, test, validate
  config/site.json    BASE_URL and build constants
  data/               ← everything the owner may want to tune (JSON only)
    drugs/*.json        psychotropic drug records (schema §3)
    nonpsych.json       other-department drugs / foods that interact (schema §3.6)
    tags.json           class tags used in interactions (e.g. "MAOI": [...ids])
    regs.json           日本の制度 (入院形態, 診療報酬, 処方日数制限, 登録制) with sources
    population.json     genotype frequencies etc. (Japanese population) with sources
    difficulty.json, clock.json, labs.json, hotlines.json
    cases/*.json|*.js   authored cases (§6)
  src/
    main.js             entry: boot → game
    boot/               DOM/bootstrap/asset loader/error overlay/storage (stage 0)
    core/               PURE. engine + patient + clinic logic + scoring (§4, §5)
    view/               three/ (renderer, rooms, humans, animation), ui/ (EMR etc.), audio/
  tests/                node:test — engine scenarios, data validation, e2e autoplay, balance bots
  tools/                build.mjs, serve.mjs, shot.mjs, pack-assets.mjs, validate-data.mjs, research/pi.py
  pipeline/             offline asset generation (e.g. Blender/MPFB scripts) — not needed to build the game
  static/               index.html, _headers (copied to dist)
  dist/                 Netlify payload: index.html, game.js, assets/, _headers, source.txt
  deliver/              loader prompt, player notes, zip
```
The old game in `/src`, `/dist`, `/tools`, `/deliver` at repo root is unrelated — do not touch.

## 2. Conventions

* Plain modern JavaScript ES modules, no framework, no TypeScript. JSDoc for public functions. 2-space indent.
* `core/` imports nothing from `view/` or `boot/`, uses no globals except standard JS.
* Units are always explicit in field names or a sibling `unit` field. Time inside core: `day` (integer, day 0 =
  first visit of the campaign) and `hour` (0–23); durations in hours unless suffixed.
* Japanese is the UI language. Generic names are primary; brand names secondary (hideable).
* Ids: lowercase ASCII snake/kebab (`risperidone`, `yokukansan`). Receptor keys: `D2, D3, 5HT1A, 5HT2A, 5HT2C,
  5HT3, 5HT7, H1, M1, M3, alpha1, alpha2, beta, SERT, NET, DAT, GABAA_BZ, OX1, OX2, MT1, MT2, NMDA, AChE, VMAT2,
  mu, sigma1`.

## 3. Drug data schema (`clinic/data/drugs/<file>.json` = JSON array of records)

Three kinds of content live in one record, clearly separated so the owner can audit them:
`label` facts (PMDA 添付文書/IF) · `pharm` literature facts (Ki, PET, enzyme fractions) · `model` game
coefficients (invented/calibrated for the game; documented in `docs/model.md`).

```jsonc
{
  "id": "risperidone",
  "generic": { "ja": "リスペリドン", "en": "risperidone" },
  "brands": ["リスパダール", "リスパダール コンスタ"],        // brand names only as small identifiers
  "class": "antipsychotic",          // antipsychotic|antidepressant|mood_stabilizer|anxiolytic|hypnotic|adhd|
                                     // antidementia|antiparkinson|addiction|kampo|td|other
  "subclass": "SDA",                 // free short label (定型, SDA, MARTA, DPA, SSRI, SNRI, NaSSA, TCA, BZD, Z, DORA ...)
  "approvedJP": true,
  "status": "",                      // e.g. "2024-12 発売", "販売中止(2023)", "経過措置" — with source
  "indications": ["統合失調症", "…"], // paraphrased short labels of approved 効能
  "forms": [                         // every form that matters for gameplay
    { "id": "tab", "label": "錠", "route": "po", "release": "IR", "strengths": [1, 2, 3], "unit": "mg" },
    { "id": "lai", "label": "持効性注射", "route": "im", "release": "LAI", "strengths": [25, 37.5, 50],
      "unit": "mg", "intervalDays": 14, "note": "初回から3週間は経口併用" }
  ],
  // release: IR|ER|LAI|patch|SL|OD|liquid|inj
  "dose": {                          // adults, main psychiatric indication first; unit mg/day unless stated
    "unit": "mg/day",
    "start": 2, "usualMin": 2, "usualMax": 6, "max": 12,
    "freqPerDay": [1, 2], "timing": "",        // e.g. "就寝前", "食後", "朝食後"
    "titration": "1回1mgを1日2回から開始し徐々に増量（自分の言葉で要約）",
    "byIndication": [ { "indication": "…", "start": 0, "usualMin": 0, "usualMax": 0, "max": 0, "note": "" } ],
    "byForm": [ { "form": "lai", "start": 25, "max": 50, "unit": "mg/2週", "note": "" } ],
    "elderly": "", "renal": "", "hepatic": "", "cypNote": "",   // dose adjustments stated in the label
    "src": "pi", "verified": "verified"
  },
  "pk": {
    "ref": [ { "form": "tab", "analyte": "parent", "doseMg": 1, "state": "single", "pop": "健康成人",
               "tmaxH": 1.1, "cmax": 7.0, "cmaxUnit": "ng/mL", "thalfH": 3.9, "auc": 30, "aucUnit": "ng·h/mL",
               "aucType": "0-inf", "fed": null, "src": "pi§16.1" } ],
    "proteinBinding": 0.9, "F": null, "vdL": null,
    "enzymes": [ { "enzyme": "CYP2D6", "role": "major" }, { "enzyme": "CYP3A4", "role": "minor" } ],
    "renalUnchanged": null,          // fraction excreted unchanged in urine, if stated
    "activeMetabolites": [ { "id": "paliperidone", "ja": "9-ヒドロキシリスペリドン", "thalfH": 21, "note": "" } ],
    "food": "", "nonlinear": "", "special": "",    // short paraphrases (autoinduction, saturable, …)
    "ddiQuant": [ { "with": "paroxetine", "effect": "活性成分AUC 約1.x倍", "src": "pi§16.7" } ],
    "src": "pi", "verified": "verified"
  },
  "contraindications": [             // §2 禁忌 — one entry per item, paraphrased, with machine tags
    { "text": "昏睡状態", "tags": ["coma"], "src": "pi§2" },
    { "text": "アドレナリン投与中（救急治療等を除く）", "tags": ["drug:adrenaline"], "src": "pi§2" }
  ],
  "interactions": {
    "contraindicated": [ { "with": "adrenaline", "note": "作用逆転による血圧低下", "src": "pi§10.1" } ],
    "caution": [ { "with": "tag:CYP2D6_inhibitor", "effect": "濃度上昇", "src": "pi§10.2" } ]
  },
  "perpetrator": {                   // what THIS drug does to enzymes/transport (label + literature)
    "inhibits": [ { "enzyme": "CYP2D6", "strength": "strong", "src": "…" } ],
    "induces": []
  },
  "monitoring": [ { "test": "glucose", "when": "開始前と定期的に", "why": "高血糖", "src": "pi§8" } ],
  "warnings": ["…"],                 // 警告(boxed) + key 重要な基本的注意, paraphrased, short
  "adverse": { "serious": ["悪性症候群", "…"], "common": ["アカシジア", "…"] },   // names only
  "special": {                       // 特別な決まり
    "maxDays": null,                 // 投与期間の上限 (14|30|90|null) — from regs research, source required
    "registration": null,            // e.g. "CPMS", "ADHD適正流通管理システム"
    "scheduled": "",                 // 向精神薬 第1種/第2種/第3種, 覚醒剤原料, 劇薬 etc. if relevant
    "driving": "",                   // label statement on driving (禁止/注意)
    "pregnancy": "", "lactation": "",
    "notes": []
  },
  "equiv": { "cpz": null, "dzp": null, "imi": null, "src": "", "verified": "unverified" },
            // mg of this drug ≙ CPZ 100 mg / diazepam 5 mg / imipramine 150 mg
  "pharm": {                         // literature pharmacology (filled by the pharmacology pass)
    "ki": { "D2": { "nM": 3.3, "src": "pdsp" }, "5HT2A": { "nM": 0.2, "src": "pdsp" } },
    "intrinsic": { "D2": 0 },        // 0 antagonist … 1 full agonist (partial agonists!)
    "anchor": { "target": "D2", "kind": "dose_ed50|plasma_ec50|dose_occ", "value": 0, "unit": "",
                "occ": null, "analyte": "active_moiety", "src": "" },   // PET anchor
    "fm": { "CYP2D6": 0.0, "CYP3A4": 0.0, "CYP1A2": 0.0, "CYP2C19": 0.0, "UGT": 0.0, "renal": 0.0, "other": 0.0 },
    "metabolitePharm": { "paliperidone": { "ki": {}, "relPotency": 1 } },
    "src": [], "verified": "unverified"
  },
  "model": { },                      // game coefficients — filled after the engine design (docs/model.md)
  "sources": [                       // every source id used above
    { "id": "pi", "kind": "添付文書", "title": "リスパダール錠 添付文書", "rev": "2024年10月改訂(第4版)",
      "url": "https://www.pmda.go.jp/PmdaSearch/iyakuDetail/…", "accessed": "2026-11-29" },
    { "id": "pdsp", "kind": "PDSP Ki DB", "title": "…", "url": "…", "accessed": "…" }
  ],
  "unverified": ["pk.F", "equiv.cpz"],  // field paths whose value is from memory/secondary source only
  "nullReason": { "pk.vdL": "添付文書に記載なし" },
  "notes": ""
}
```
`verified` values: `"verified"` (read in a primary source this session), `"secondary"` (reliable secondary
source only), `"unverified"` (recalled; needs checking). A field that could not be determined is `null`.

### 3.1 Machine tags
`contraindications[].tags` and `interactions[].with` use: a drug id present in `drugs/*.json` or `nonpsych.json`
(`"adrenaline"`), or `tag:<name>` defined in `data/tags.json` (`tag:MAOI`, `tag:CYP3A4_strong_inhibitor`,
`tag:QT_prolonging`, `tag:CNS_depressant`, `tag:alcohol` …), or a patient-condition tag:
`coma, glaucoma_angle_closure, urinary_retention, myasthenia_gravis, severe_hepatic, severe_renal,
diabetes, diabetes_history, pregnancy, lactation, epilepsy, qt_long, heart_failure, recent_mi, bradycardia,
hypokalemia, parkinson_disease, dlb, dementia_elderly, agranulocytosis_history, bone_marrow_suppression,
dehydration, sodium_depletion, age_under_18, age_under_6, hypersensitivity, cns_depressant_intoxication,
pheochromocytoma, prolactinoma, ileus, sleep_apnea, respiratory_failure, alcohol_dependence, drug_dependence_history`.
New tags may be added — list them in your report so `tags.json` can be completed.

### 3.6 `nonpsych.json` records (other-department drugs, foods, habits)
```jsonc
{ "id": "loxoprofen", "generic": {"ja":"ロキソプロフェン","en":"loxoprofen"}, "brands": ["ロキソニン"],
  "class": "NSAID", "dept": "整形外科", "typicalUse": "腰痛・関節痛", "otc": true,
  "tags": ["NSAID"],
  "perpetrator": { "inhibits": [], "induces": [] },
  "effects": { "lithiumClearance": "decrease", "qt": 0, "serotonergic": 0, "anticholinergic": 0,
               "potassium": "", "sodium": "", "seizureThreshold": "", "note": "" },   // qualitative, sourced
  "quant": [ { "what": "リチウム血中濃度", "effect": "上昇", "magnitude": "…", "src": "…" } ],
  "sources": [], "unverified": [] }
```

## 4. Core engine (to be detailed in docs/model.md by the engine design)

Facade the rest of the game uses (names fixed; internals free):
```js
import { createWorld } from './core/index.js'
const world = createWorld({ db, regs, config, seed })
const p = world.addPatient(caseDef, { variantSeed })
world.advanceDays(n)                       // simulate everyone, hour steps inside
p.signs()                                   // { akathisia: 0..1, ... } observable now
p.vitals(); p.lab(testId); p.exam(examId)   // noisy observations of latent state
p.ask(intent, style)                        // dialogue engine → { lines[], trustDelta, minutes, reveals[] }
p.setRegimen(items); p.intervene(id, opts)  // decisions
p.history                                   // daily log for the conference graphs
world.serialize() / restoreWorld(json)
```

## 5. Game core (headless clinic)

`core/game.js`: `createGame({ seed, difficulty, settings, save })` → `{ state, dispatch(action), subscribe }`.
Every player input is a serializable action (`ask`, `askFree`, `exam`, `order`, `open`, `phone`, `rxSet`, `rxDo`,
`explain`, `intervene`, `note`, `setDx`, `endVisit`, …). Each action costs in-game minutes (table in
`data/clock.json`). Bots and the browser UI use the same actions.

## 6. Cases
Authored cases are data (`data/cases/`): hidden truth, physiology, conditions, initial regimen, referral letter,
お薬手帳, companion, dialogue (intent → lines with trust/style conditions), clues (id + where), timeline events,
branch points, common mistakes, model answers, scoring keys. Detailed format: see docs/model.md §cases.

## 7. View
* `view/three`: rooms, lighting by time of day, human characters behind one interface
  `createHuman(spec) → { object3D, setSigns(signs), setFace(...), playAction(...), update(dt), dispose() }`
  so the character implementation (MPFB GLB or procedural) can be swapped.
* Procedural animation layer blends sign intensities (0..1) on bones/morphs; no baked-only motion.
* `view/ui`: EMR (business-software look), interview panel, exam tools, phone, settings, conference, 図鑑.
* `view/audio`: everything synthesized with Web Audio.

## 8. Commands
```
cd clinic
npm run build            # dist/game.js (+ static files, source.txt)
npm run serve            # http://localhost:8080 (dist with _headers)
npm test                 # node --test tests/
npm run validate         # data validation (schema, sources, symmetry, dose ordering)
node tools/shot.mjs …    # headless screenshots (see tools/shot.mjs --help)
python3 tools/research/pi.py …   # package-insert research helper
```
