# 知行學院 2026-12-01 v2 RPDCA 深度升級報告：全 188 課 ≥ +25% 實質擴充（實達 +44.01%）× 四版本術語翻譯 × 段考三階攻略 × 統測 700 分試算與遊戲化評量

## 1. 研究與問題診斷（Research & Think）

針對前版（`04bc115`，純教學字數 `5,010,027` 字）進行全系統深度盤點，找出六大可顯著提升學習愉悅度、考場實戰力與多裝置體驗的關鍵切入點：

1. **統測雙棲題庫與題型缺口**：既有 `exam-drills-data.js` 僅涵蓋 `段考` 與 `會考` 兩軌（`0` 題標註 `統測`），且原 `tve-periodic-data.js` 的 188 道雙棲挑戰題幹屬高度制式模板句型，缺乏多樣化情境與技高群科實戰題感。
2. **段考講義科別與行動互動盲點**：`#/periodic-exams` 原僅提供國英數自社 5 大科分頁，缺少藝能、科技、健體、綜合、本土語／臺灣手語期末多元評量導覽；「遮蔽自我回想」模式在觸控手機上仰賴 `:hover` 無法點擊單張揭曉；且缺乏即時答題戰績環形儀表。
3. **四主題護眼配色與圖示細節缺陷**：
   - `dist/lesson-illustrations.js` 誤將 `technology` 寫成 `tech`，導致生活科技單元退回預設圖示；且 Panel 1 圖頭於深色模式仍為淺色底。
   - `dist/diagrams.js` 全 188 張概念向量圖使用固定淺色色碼，在極光深色模式呈現刺眼白底。
   - `dist/learning-entrance.css` 與 `dist/style.css` 段考講義卡片在深色模式下因引用未定義變數（`--bg-surface` 等）或寫死淺色背景，導致深色對比失調。
   - 橫式全螢幕工作台導航鈕 `data-studio-anchor="step-tve-periodic"` 與實際 DOM ID `studio-tve-periodic` 不一致。
4. **遊戲化評量與全域等級連動深度不足**：單元頁面缺乏輕量高頻的「真假快篩」與「3D 互動翻翻卡」微遊戲，且 `#/tve` 競技場與新攻略艙獲得的 XP 尚未併入頂部全域等級（`engagement.js`）與彩帶慶祝回饋。

---

## 2. 規劃與執行成果（Plan, Optimize & Execute）

| 升級向度 | 核心交付檔案 | 實質功能與教學價值 |
| :--- | :--- | :--- |
| **全 188 課「滿分攻略艙」資料與互動引擎** | `scripts/mastery-2026-sources/*.json`<br>`scripts/generate-mastery-2026-all.mjs`<br>`scripts/build-mastery-2026.mjs`<br>`dist/mastery-2026-data.js`<br>`dist/mastery-2026.js` | 每課（188/188 單元）全面新增：① **快樂開竅故事＋黃金秒記口訣**；② **段考 ➔ 會考 ➔ 統測頂標三階知識升維 SVG 全景圖（支援高清放大）**；③ **108 課綱四版本實戰差異與考卷術語翻譯表（康軒／翰林／南一／部編＆技高台科大・全華・龍騰，支援自動適配／直式圖卡／完整表格切換）**；④ **段考・期中・期末三階拿分攻略（70 分保底 → 88 分變形 → 98+ 壓軸）**；⑤ **統測頂標實戰範例五步展開實驗室＋15 秒速解心法**；⑥ **30 秒真假雷區快篩（4 題連擊＋XP＋Canvas 彩帶）**；⑦ **4 張跨版本 3D 翻翻卡（含本機已記熟持久化）**。 |
| **題庫暴增至 3,817 題（全新 `統測` 軌）** | `scripts/build-exam-drills.mjs`<br>`dist/exam-drills-data.js`<br>`dist/exam-drills.js`<br>`scripts/build-tve-periodic-mastery.mjs`<br>`dist/tve-periodic-data.js` | 淨增 **+1,518 道原創實戰題**（總題庫由 2,299 題躍升至 **3,817 題**），全面打通 `段考`、`🏆 統測`、`會考` 三軌篩選與專屬金色徽章，加入 **🔥 狂熱連擊 x3+** 與滿分彩帶特效；並將全 188 課統測雙棲 BOSS 挑戰題全面替換為去模板化的獨立情境題。 |
| **統測總部與段考講義互動全面升級** | `dist/tve-periodic-mastery.js`<br>`dist/periodic-exams.js`<br>`dist/engagement.js`<br>`dist/app.js` / `dist/index.html` | `#/tve` 新增 **四技二專統測 700 分加權目標試算器（國×1＋英×1＋數×1＋專一×2＋專二×2）**、**⏱️ 25 秒限時衝刺模式（XP ×1.5）**與 `?exam=` 深層連結；`#/periodic-exams` 新增 **SVG 即時答對率戰績環**、**第 6 分頁「🎨 藝能・科技・健體・綜合・本土」多元評量導覽**及行動端點擊單張揭曉；全域 `calculateXP` 統一納入統測競技場與攻略艙 XP；手機底部導覽列直達 `🏆 統測段考`；修正 `#landscape-studio` 錨點。 |
| **圖示、188 概念圖、564 圖卡與四主題極致 RWD** | `dist/diagrams.js`<br>`dist/lesson-illustrations.js`<br>`dist/learning-entrance.js`<br>`scripts/grounded-knowledge.mjs`<br>`dist/mastery-2026.css`<br>`dist/tve-mastery.css`<br>`dist/sw.js` (`v42`) | 修正 `technology` 雙齒輪專屬向量圖示；全面升級 188 張概念圖、564 張知識點圖卡（放大字級提升手機閱讀清晰度）與首頁閉環 SVG 為四主題自適應 `var(--svg-...)` 色票；修復首頁與段考頁深色模式對比，完整覆蓋手機直式（`<= 640px` 雙欄分頁與零水平溢位）、手機橫向（`orientation: landscape`）、平板雙欄與寬螢幕桌機；PWA 快取升級至 `zhixing-cache-v42`。 |

---

## 3. 嚴格量化擴充與自動化測試確效（Verification）

1. **第五階段內容淨增稽核（`node scripts/check-expansion.mjs`，排除重複句、標籤與空白）**：
   - **升級前基準（`docs/expansion-pre-2026-12-01-baseline.json`）**：`5,010,027` 字
   - **升級後全站純教學字數**：**`7,214,908` 字**
   - **本輪淨增不重複純教學字數**：**`+2,204,881` 字**
   - **全站整體淨成長率**：**`+44.01%`**（遠超 `+25%` 目標）
   - **188 單元最低單一單元淨成長率**：**`+34.59%`**
   - **達成 ≥ +25.00% 單元數**：**`188 / 188`（100% 全數達標）**
   - **原創實戰題總題數**：**`3,817` 題**（淨增 `+1,518` 題，涵蓋段考／統測／會考三軌）
2. **完整 CI 測試與建置驗證（`npm test && npm run build`）**：
   - 新增 [`scripts/mastery-2026.test.mjs`](../scripts/mastery-2026.test.mjs)，並整合至 `package.json` 測試與建置閘門，全站 27 組測試套件、課綱筆記查核、系統健康稽核與 77 項 JH Quest QA 100% 通過。
