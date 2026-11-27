# IRONVEIL ― 鉄霧の戦線

**日本語** · [English](#english) · [简体中文](#简体中文) · [繁體中文](#繁體中文)

> **IRONVEIL ― 鉄霧の戦線** — 戦争の霧のあるポケットRTS / a pocket RTS **with fog of war** / 带战争之雾的掌上即时战略 / 帶戰爭之霧的掌上即時戰略

`index.html` 1ファイルで動くブラウザRTS **「Conflict」の改良版**です。
戦争の霧・攻城兵器・研究・∞無限防衛・コントロールグループを追加し、地形生成と演出を外部ライブラリで強化しました。
ダブルクリックで起動、セーブはブラウザの localStorage、オフラインでも遊べます(ライブラリ分だけ見た目/演出が落ちます)。

---

## 日本語

### Conflict からの主な変更点

| 追加・改良 | 内容 |
|---|---|
| 🌫 **戦争の霧** | 開始時の戦場は霧に覆われます。視界はユニットと建物ごとに異なり、斥候騎兵が最も広い範囲を偵察。探索済みはうっすら記憶、未探索は黒。メニューや `F` / HUDの🌫でON・OFF切替 |
| 🪨 **投石機＆器械工場** | 射程190・建物に×1.6の破壊力。接近戦は無防備なので槍兵で護衛。STAGE6から解禁 |
| ✦ **研究(本城)** | 製鉄(攻撃+2) / 石工(建物HP+30%) / 斥候(視界+40%)。敵AIも研究してきます |
| ∞ **無限防衛** | 終わらない攻城戦。波は強くなり、耐えるほど防衛ボーナスとスコアが増える。ベスト記録を保存 |
| ⧉ **コントロールグループ** | `Shift+1〜4` で登録、`1〜4` で呼び出し、同キー2回でカメラがその組へ |
| 🌲 **手続き地形** | simplex-noise で森の塊と開けた回廊を生成。マップごとに表情が変わり、森が視界と進路を遮ります |
| 🎬 **演出** | GSAPによるタイトル/ステージ/結果のアニメ、勝利時のコンフィッティ(canvas-confetti) |
| ⚙ **その他** | 3倍速ボタン、霧の凡例、AIの攻城＆研究、難易度の影響拡大、単位上限の最適化、`Ironveil_save_v1` への保存 |

### ファイル構成

| ファイル | 役割 |
|---|---|
| `index.html` | ゲーム本体(これ1ファイルで完結・外部ライブラリはCDNから読込) |
| `test/smoke.js` | ヘッドレス自動テスト(全16ステージ+∞無限防衛+霧/研究/投石機/編队/画面/保存/4言語、約23秒) |
| `test/perf.js` | ゲームループのパフォーマンス測定(長時間シミュレート・停滞/重さの自動検出) |
| `test/shots/` | Headless Edgeで実描画を検証したスクリーンショット(タイトル / ST9 / ∞無限防衛) |

### 遊び方

1. `index.html` をブラウザで開く(スマホは**横画面**推奨、縦画面対応)
2. 「ゲーム開始」→ ステージを選択(最後の **∞ 無限防衛** は最初から遊べます)
3. 本城(★)を中心に開拓 → 偵察 → 編成 → 攻略

**目標** … ⚔全殲滅 / 🛡防衛 / ⏳本城破壊 / ∞無限防衛(やがて敗けるまで延波)。敵本城を全滅させると即クリア、自軍本城が全て壊されると敗北。クリア時間で★×3。

### 戦争の霧

* 自軍ユニット・建物の周囲だけが見えます(マス単位・滑らかに減衰)
* 視界:労働者95 / 步兵120 / 弓兵150 / **斥候騎兵215** / 監視塔165 / 本城175
* 「探索済み(暗い)」は地形は見えますが敵は見えません。「未確認」は完全な黒
* ミニマップも同じ霧がかかり、視界外の敵は表示されません
* 研究「斥候」で視界+40%。「見えない情報は無いのと同じ」が設計思想です

### 兵種

| 兵種 | コスト | 時間 | HP | 攻撃 | 射程 | 視界 | 特徴 |
|---|---|---|---|---|---|---|---|
| 労働者 | 50 | 6s | 45 | 3 | 14 | 95 | 採掘・建設・修理 |
| 民兵 | 70 | 7s | 64 | 9 | 16 | 120 | 弓兵に強い |
| 槍兵 | 100 | 9s | 90 | 13 | 20 | 120 | **騎兵・攻城に強い** |
| 弓兵 | 110 | 9s | 55 | 8 | 110 | 150 | 建物に強い |
| 斥候騎兵 | 130 | 10s | 85 | 8 | 18 | 215 | 最速・最広視界 |
| 重騎兵 | 200 | 14s | 140 | 16 | 18 | 145 | 歩兵・弓兵に強い(人口2) |
| 具足騎兵 | 340 | 20s | 240 | 22 | 18 | 140 | 装甲+3(人口3) |
| **投石機** | 300 | 18s | 120 | 26 | **190** | 110 | 建物×1.6・人口2・接近戦に弱い |
| 英雄 | 500 | 30s | 420 | 30 | 20 | 170 | 装甲+4・1体限定(人口4) |

**相関**: 槍兵 ＞ 騎兵・攻城 / 騎兵 ＞ 歩兵 / 歩兵 ＞ 弓兵 / 弓兵・投石機 ＞ 建物

### 建物

| 建物 | コスト | HP | 人口 | 備考 |
|---|---|---|---|---|
| 本城 | — | 1650 | +8 | 労働者・英雄・研究、自衛攻撃、自動収入 |
| 兵舎 | 220 | 800 | +2 | 民兵・槍兵 |
| 弓矢場 | 260 | 650 | +2 | 弓兵 |
| 馬小屋 | 320 | 800 | +3 | 斥候・重騎・具足 |
| **器械工場** | 300 | 720 | +2 | 投石機(STAGE6〜) |
| 農場 | 80 | 420 | +6 | 人口の要 |
| 監視塔 | 180 | 620 | — | 射程200の防御施設 |

### 研究(本城のキュー)

| 研究 | コスト | 時間 | 効果 |
|---|---|---|---|
| ✦ 製鉄 | 350 | 30s | 全軍の攻撃 +2 |
| ✦ 石工 | 300 | 26s | 全建物のHP +30% |
| ✦ 斥候 | 180 | 16s | 視界 +40% |

### ∞ 無限防衛

* 約58秒ごとに敵波。波が進むと兵種構成・数がエスカレート(同時存在数には上限あり＝重くならない設計)
* 波を凌ぐたびに**防衛ボーナス**の金貨が入るので、限られた金鉱でも経済が回り続けます
* スコア = 生存時間×2 + 撃破×5 + 撃破建物×25 + 波×30。ベスト記録はタイトル／ステージ一覧に表示

### 操作

**マウス & キーボード(PC)**

* 左クリック選択 / 左ドラッグ囲み選択、右クリックで 移動・攻撃・採掘・建設手伝い・修理
* ホイールズーム、ミニマップドラッグで視点、矢印/WASDでスクロール
* `Space` 一時停止 · **`-` と `=` で倍速**(HUDに1×/2×/3×) · `Esc` 取消→ポーズ
* **`1`〜`4` グループ選択 / `Shift+1`〜`Shift+4` グループ登録 / 同キー2回でカメラ移動**
* `F1` 全労働者 · `Q W E R T` 生産・研究キュー1〜5 · `H` 攻勢 `G` 防御 `S` 停止 `A` 攻撃移動
* `B` 農場 `V` 兵舎 `N` 弓矢場 `C` 馬小屋 `T` 監視塔 **`U` 器械工場** · **`F` 戦争の霧 ON/OFF**

**タッチ(スマホ・タブレット)**

* 1本指ドラッグで視点、ピンチでズーム、HUDの「範囲」をオンにするとドラッグで囲み選択
* タップ=選択 → 再度タップで 移動/攻撃/採掘/建設手伝い/修理、同種ダブルタップで一括選択
* HUDに **🌫(霧切替)**・**3×**・⏸・🔊・言語ボタン、下部パネルで生産・建設・研究

### 言語・サウンド・データ

* **4言語**(日本語 / English / 简体中文 / 繁體中文)、ブラウザ言語を自動検出、随時切替
* サウンドはすべてブラウザ内合成(WebAudio)。🔊でON/OFF
* 保存キー `Ironveil_save_v1`(解禁・星・ベスト・設定・∞のベスト)。ポーズ画面の🗑で初期化

### 外部ライブラリ(ネットワークから取得)

| ライブラリ | 取得元 | 用途 |
|---|---|---|
| Cinzel / Noto Sans JP | Google Fonts | タイトルとUIのタイポグラフィ |
| GSAP 3.15.1 | `cdn.jsdelivr.net` | タイトル／ステージ一覧／結果カード／HUDの演出 |
| canvas-confetti 1.9.4 | `cdn.jsdelivr.net` | 勝利時のコンフィッティ |
| simplex-noise 4.0.2 | `cdn.jsdelivr.net`(ESM import) | 地形の地塊・森林クラスターの手続き生成 |

タイトル画面の下に**読込状態**が表示されます。未取得の項目があってもゲームは内蔵フォールバックで正常に遊べます(完全オフライン対応)。

### 開発者向け:自動テスト

```bash
node test/smoke.js            # 9セクション全チェック(約23秒) → PASS / FAIL
node test/smoke.js --fast     # シミュ時間を短縮した高速版
```

`smoke.js` の検査内容 … [1] 4言語のキー整合 [2] 兵種・建物データ [3] 全16ステージのAI対戦シミュ(例外・霧・経済・勝敗) [4] 戦争の霧 [5] 研究と投石機 [6] ∞無限防衛 [7] コントロールグループ [8] 保存データ [9] ステージ一覧画面と∞カード。

```bash
node test/perf.js                       # ∞無限防衛を600秒分シミュレートし、重い1フレームを報告
IV_LEVEL=9 IV_SECONDS=300 node test/perf.js
```

`smoke.js` 用の環境変数: `IV_ONLY=4,6`(実行するセクション) / `IV_SYNC_LOG=1`(ログを同期出力して進行をリアルタイム確認) / `IV_BENCH=1`,`IV_BENCH2=1`(ステップ処理の耗时測定)。

描画の実機検証は Headless Edge で行いました(`test/shots/` に結果画像):

```bash
msedge --headless=new --window-size=1440,860 --virtual-time-budget=26000 \
       --screenshot=test/shots/shot_stage9.png "file:///.../index.html"
```

`prefers-reduced-motion: reduce` を検出すると GSAP の演出とコンフィッティを停止し、UIを即時に表示します(全アニメーションは失敗しても残らない設計)。

### 動作環境

Chrome / Edge / Firefox / Safari 最新版(iOS Safari・Android Chrome含む)。ネットワーク無しでも動作し、外部へのデータ送信はありません。

---

## English

**IRONVEIL — Fog of Iron** is the improved version of the single-file browser RTS *Conflict*.

### What's new

* 🌫 **Fog of war** — the map starts shrouded. Every unit/building has its own vision radius (Scout Cavalry see 215). Explored ground stays dimly remembered, unexplored stays black. Toggle with `F`, the 🌫 button, or in the menus.
* 🪨 **Catapult & Siege Workshop** — 190 range, ×1.6 damage against buildings, helpless in melee. Unlocked from Stage 6.
* ✦ **Research at the Stronghold** — Iron Forging (+2 attack), Masonry (+30% building HP), Scouting (+40% vision). The AI researches too.
* ∞ **Endless Siege** — waves that never stop, a survival bounty that keeps your economy alive, and a score saved as your record.
* ⧉ **Control groups** — `Shift+1..4` assign, `1..4` recall, press twice to jump the camera.
* 🌲 **Procedural terrain** (simplex-noise): forest clumps and clearings that block sight and routes.
* 🎬 GSAP transitions + victory confetti; 3× speed button; better AI (siege, research, towers).

### Play

1. Open `index.html` in a browser (landscape recommended on phones)
2. Start → pick a stage (∞ Endless Siege is available immediately)
3. Expand → scout → research → break the enemy line

### Unit counters

Spear beats Cavalry & Siege · Cavalry beats Infantry · Infantry beats Archers · Archers & Catapults beat buildings.

### Keyboard

Drag-select · right-click command · `Q W E R T` train/research · `B V N C T U` buildings · `A` attack-move · `H` aggressive · `G` defend · `S` stop · `F1` workers · `1-4` / `Shift+1-4` control groups · `Space` pause · `-` `=` speed · `F` fog · `Esc` cancel → pause.

### Libraries (loaded from the network)

Google Fonts (Cinzel, Noto Sans JP) · GSAP 3.15.1 · canvas-confetti 1.9.4 · simplex-noise 4.0.2 — all via jsDelivr/Google CDN, each with an in-app fallback so the game still runs fully offline. The title screen shows which ones loaded.

### Tests

```bash
node test/smoke.js        # 9 sections: i18n keys, unit data, AI simulation of all 16 stages + ∞, fog, research/siege, groups, save, stage-select screen
node test/smoke.js --fast
node test/perf.js         # 600 sim-seconds of ∞ mode, reports any heavy frame (>30ms)
```

Animations honour `prefers-reduced-motion: reduce` (GSAP transitions and confetti are skipped, UI shows instantly).

---

## 简体中文

**IRONVEIL — 铁雾战线** 是单文件网页RTS《Conflict》的改进版。

### 新增内容

* 🌫 **战争之雾** — 开局战场被迷雾覆盖，各单位视野不同（斥候骑兵 215）。已探明区域保留暗色记忆，未探明全黑。可按 `F`、🌫 按钮或菜单开关。
* 🪨 **投石车 & 器械工坊** — 射程190、对建筑×1.6伤害、近战无力；第6关解锁。
* ✦ **主城研究** — 冶铁(攻击+2)、石工(建筑生命+30%)、斥候(视野+40%)。敌方AI同样会研究。
* ∞ **无尽守城** — 敌潮不止；每波守住都有守城奖金，维持经济；分数会保存为纪录。
* ⧉ **编队** — `Shift+1..4` 设置，`1..4` 调用，连按两次镜头前往。
* 🌲 **程序化地形**（simplex-noise）— 森林成块、林间走廊，遮挡视线与道路。
* 🎬 GSAP 过场与胜利彩带、3倍速按钮、AI更强（攻城、研究、箭塔）。

### 玩法

打开 `index.html` → 选择关卡（∞ 无尽守城随时可玩）→ 扩张 → 侦查 → 研究 → 破阵。

### 克制

枪兵克骑兵与攻城 · 骑兵克步兵 · 步兵克弓手 · 弓手与投石车克建筑。

### 外部库（从网络获取）

Google Fonts（Cinzel / Noto Sans JP）· GSAP 3.15.1 · canvas-confetti 1.9.4 · simplex-noise 4.0.2，全部来自 CDN，均带内置回退，离线也能完整游玩。

### 测试

```bash
node test/smoke.js
```

---

## 繁體中文

**IRONVEIL — 鐵霧戰線** 是單檔網頁RTS《Conflict》的改良版。

### 新增內容

* 🌫 **戰爭之霧** — 開局被迷霧覆蓋，各單位視野不同（斥候騎兵 215）。已探明區域保留暗色記憶，未探明全黑。可用 `F`、🌫 按鈕或選單切換。
* 🪨 **投石車 ＆ 器械工坊** — 射程190、對建築×1.6傷害、近戰無力；第6關解禁。
* ✦ **主城研究** — 冶鐵(攻擊+2)、石工(建築生命+30%)、斥候(視野+40%)。敵方AI也會研究。
* ∞ **無盡守城** — 敵潮無止盡；撐過每波可得守城奖金以維持經濟，分數會存為紀錄。
* ⧉ **編隊** — `Shift+1..4` 設定、`1..4` 呼叫、連按兩次鏡頭前往。
* 🌲 **程序化地形**（simplex-noise）— 森林成塊並遮擋視線與道路。
* 🎬 GSAP 過場與勝利彩帶、3倍速按鈕、更聰明的AI。

### 玩法

開啟 `index.html` → 選擇關卡（∞ 無盡守城隨時可玩）→ 擴張 → 偵察 → 研究 → 破陣。

### 剋制

槍兵剋騎兵與攻城 · 騎兵剋步兵 · 步兵剋弓手 · 弓手與投石車剋建築。

### 外部庫（自網路取得）

Google Fonts（Cinzel / Noto Sans JP）· GSAP 3.15.1 · canvas-confetti 1.9.4 · simplex-noise 4.0.2，皆為 CDN 來源並附內建退回機制，離線仍可完整遊玩。

### 測試

```bash
node test/smoke.js
```

---

*IRONVEIL v2.0 — single-file pocket RTS with fog of war · 16 stages + ∞ endless · 4 languages · libraries from CDN with offline fallback.*
