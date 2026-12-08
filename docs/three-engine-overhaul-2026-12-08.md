# 2026-12-08 知行學院「三引擎跨階段學習 OS」全專案架構、UI/UX、呈現次序與底層邏輯重構報告

## 1. 重構定位：告別「功能中心設計」，全面落地三引擎融合架構

本次改版深度對齊《三引擎驅動之跨階段學習網站架構與 Prompt 開發洞察報告》，融合 **Scott H. Young《Ultralearning》超速學習**、**《馬斯克原理》第一性原理與工程五步減法**，以及 **周郁凱《遊戲化實戰全書》八角框架（Octalysis）**，從資訊架構（IA）、首頁與課程呈現次序、跨階段差異化適配、底層動機／記憶／遙測演算法，到個人化 AI Prompt 工程工坊，進行全專案系統性重構。

---

## 2. 四大維度徹底改版對照

| 重構向度 | 舊版系統病灶 | 三引擎改版後架構 |
| :--- | :--- | :--- |
| **資訊架構與導覽（IA）** | 側邊欄 18 個平面連結無分層；首頁垂直堆疊 12+ 個競爭橫幅造成嚴重認知過載。 | 側邊欄重組為四大語意群組（核心總部 / M1 減法與地圖 / M2–M4 直接實戰與鑽研 / M5–M6 提取與精通）；首頁導入 **沙漠綠洲（Desert Oasis）** 單一最高槓桿行動卡 ＋ **六大核心模組快啟列** ＋ **專項模組整合分頁台（Progressive Disclosure Tab Deck）**，初始滾動雜訊大幅下降。 |
| **課程頁內容呈現次序** | 17 區塊交錯堆疊、段考／統測穿插於觀念理解之間，缺少課前前向測試與第一性原理減法。 | 重組為嚴格認知科學 5 階段次序：**Phase 0（M1 底層公理・白痴指數・前向測試・元學習三欄）➔ Phase 1（SEE 趣味啟發・觀念錨定・研經板書・圖解對照・版本矩陣）➔ Phase 2（DO 思維鏈・挖空補全・掙扎保護鎖・M4 五大瓶頸鑽研・學以致用 IKEA 專案）➔ Phase 3（段考×會考×統測直接遷移）➔ Phase 4（FEEDBACK SN8 遙測避坑・M6 蘇格拉底費曼驗收・跨科網絡）**；聚焦模式升級為 5 視角（全覽 / M1 減法前測 / SEE / DO / FEEDBACK）。 |
| **跨階段適配與系統紅線** | 全站單一均質體驗，未區分不同年齡與備考風險的動機光譜與容錯成本。 | 全域導入 **五大教育階段動態適配引擎（國小 / 國中 / 高中 / 大學 / 資格考）**，即時切換 `data-edu-stage` 與 `data-gamification-mode`（顯性 / 顯隱混合 / 偏隱性 / 純隱性數據儀表），並於執行期強制執行四條防錯紅線（含 **紅線 02**：國小階段於主站與 JH Quest 自動隱藏競爭排名與倒數焦慮；**紅線 04**：資格考／升學核心安全邊際護盾）。 |
| **底層邏輯引擎升級** | 缺乏白痴指數計算、並行看板、SpaceX 遙測故障碼、過度辯證防護、費曼測謊追問與個人化 AI Prompt。 | 建立 `dist/three-engine-data.js`（188 課真實會考頻率 × 知識依賴圖白痴指數、公理、前向測試、5 工具鑽研包與 3 層蘇格拉底追問）與 `dist/three-engine-os.js`；升級 `engine.js`（陳述性➔程序化➔自動化➔過度學習 SRS 階段）與 `engagement.js`（過度辯證風險警示＋CD7 低預期復活節彩蛋）。 |

---

## 3. 新增與升級核心檔案清單

- `scripts/build-three-engine.mjs` ➔ `dist/three-engine-data.js`：基於 109–115 年 1,674 題真實會考關聯頻率與 188 課前置知識網絡依賴度，計算每課真實 **學習白痴指數（core=79 / leverage=49 / prunable=60）**，並產出每課 3–4 條底層公理、前向測試題、5 大瓶頸鑽研包與 3 維度蘇格拉底追問。
- `dist/three-engine-os.js` & `dist/three-engine.css`：實作 `#/three-engine` 旗艦三引擎跨階段總部（含八角 SVG 雷達、四階段旅程狀態機、白帽➔黑帽催化➔白帽回歸節奏、Bartle 四類型玩家與置中 ±2 急迫樂觀基準、M1–M6 六大互動工作台，以及自動注入艾佛烈記憶畫像的 AI Prompt 工程工坊）。
- `dist/app.js`、`dist/index.html`、`dist/learning-entrance.js`、`dist/lesson-interface.css`、`dist/ultralearning.js`、`dist/engine.js`、`dist/engagement.js`、`dist/quest/view.mjs`、`dist/sw.js`（快取升級至 `zhixing-cache-v43`）。
- `scripts/three-engine.test.mjs`：7 大自動化驗證套件，納入 `package.json` 測試與建置閘門。
