// scripts/build-three-engine.mjs
// Builds dist/three-engine-data.js:
// Complete structured specifications & 188-unit data for the Three-Engine Cross-Stage Learning OS:
//   Engine 1: Ultralearning (Scott H. Young — 9 Principles & 5-Step Project Execution)
//   Engine 2: Musk First Principles & 5-Step Engineering Method (Idiot Index, Delete, Parallel, Telemetry, Safety Margin)
//   Engine 3: Octalysis Human-Focused Gamification (Yu-kai Chou — 8 Core Drives, White/Black Hat, 4-Stage Journey, Bartle Types)
// Across 5 Education Stages (Elementary, Junior High, Senior High, University, Certification)
// plus AI System Prompt Architecture, 4 Reusable Ignition Patterns & 4 Non-Negotiable Guardrails.

import fs from 'node:fs';
import { subjects, units, subjectById, unitById } from '../dist/curriculum.js';
import { teachingFor } from '../dist/teaching.js';
import { workedCases } from '../dist/worked-cases.js';
import { exegesisData } from '../dist/exegesis-data.js';
import { knowledgeNetwork } from '../dist/knowledge-network.js';
import { unitUltraData } from '../dist/ultralearning-data.js';

const capBank = JSON.parse(fs.readFileSync('dist/cap-bank.json', 'utf8'));

// Real CAP question hit frequency per unit (from 1,674 verified 109-115 CAP questions)
const capHitsByUnit = {};
for (const q of capBank.questions) {
  for (const uid of q.unitIds || []) {
    capHitsByUnit[uid] = (capHitsByUnit[uid] || 0) + 1;
  }
}

// Real downstream prerequisite fan-out (how many units depend on this unit)
const downstreamCountByUnit = {};
for (const u of units) {
  const kn = knowledgeNetwork[u.id];
  for (const prereqId of kn?.prerequisites || []) {
    downstreamCountByUnit[prereqId] = (downstreamCountByUnit[prereqId] || 0) + 1;
  }
}

function clean(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function firstSentence(s) {
  const t = clean(s);
  const idx = t.indexOf('。');
  return idx > 0 ? t.slice(0, idx + 1) : t;
}

function secondSentence(s) {
  const t = clean(s);
  const parts = t.split('。').map(x => x.trim()).filter(Boolean);
  return parts.length > 1 ? parts[1] + '。' : (parts[0] ? parts[0] + '。' : '');
}

const CORE_EXAM_SUBJECTS = new Set([
  'chinese', 'english', 'math', 'physics', 'chemistry', 'biology', 'earth', 'history', 'geography', 'civics'
]);

// ============================================================================
// 1. Five Education Stages Cross-Stage Adaptive Matrix (Report Section 4)
// ============================================================================
export const EDUCATION_STAGES = [
  {
    id: 'elementary',
    name: '國小階段',
    shortName: '國小',
    enName: 'Elementary',
    icon: '🌱',
    tagline: '保護內在好奇與玩樂直覺，零高壓排名的探索起點',
    gamificationMode: 'explicit',
    gamificationLabel: '顯性遊戲化（故事任務 × 好奇彩蛋）',
    whiteHatRatio: 92,
    blackHatRatio: 8,
    dominantDrives: ['CD1', 'CD3', 'CD7'],
    focusBlockMinutes: 15,
    struggleLockSeconds: 0,
    struggleLabel: '溫和引導模式（不鎖詳解，鼓勵動手玩懂）',
    pruningStrategy: '系統於後台自動裁剪課綱與拆解微目標，每次畫面只聚焦單一具體任務，保護兒童工作記憶容量。',
    directnessStrategy: '以蘇格拉底式生活提問、圖像模擬與動手實作建立直覺，嚴禁未懂先背抽象公式；透過遊戲重複將基礎算術與語感「程序化」。',
    guardrails: {
      hideCompetitiveLeaderboard: true,
      hideCountdownAnxiety: true,
      allowDeductionPenalty: false,
      lockSolutionDuringStruggle: false,
      autoPruneSingleTask: true
    },
    preferredDefaultLens: 'see',
    recommendedCtaLabel: '開啟故事探索與視覺玩懂'
  },
  {
    id: 'junior',
    name: '國中階段',
    shortName: '國中',
    enName: 'Junior High',
    icon: '🧭',
    tagline: '破除假性理解與拖延，建立三欄拆解、問題本與會考／段考實戰力',
    gamificationMode: 'hybrid',
    gamificationLabel: '顯隱混合（破關成就 × 知識所有權 × 夥伴互助）',
    whiteHatRatio: 78,
    blackHatRatio: 22,
    dominantDrives: ['CD2', 'CD4', 'CD5'],
    focusBlockMinutes: 25,
    struggleLockSeconds: 120,
    struggleLabel: '2 分鐘自主破題緩衝（可隨時自主解鎖）',
    pruningStrategy: '引導學生親手進行簡易「概念／事實／程序」三欄分類，並識別段考與會考高投報單元，戒除無效抄筆記。',
    directnessStrategy: '以「5 分鐘微啟動法則」＋「25 分鐘番茄鐘」克服拖延；以個人「問題筆記本」取代機械抄寫，累積專屬錯題圖鑑（IKEA 效應）並啟動間隔重複。',
    guardrails: {
      hideCompetitiveLeaderboard: false,
      hideCountdownAnxiety: false,
      allowDeductionPenalty: false,
      lockSolutionDuringStruggle: false,
      autoPruneSingleTask: false
    },
    preferredDefaultLens: 'full',
    recommendedCtaLabel: '啟動 5 分鐘微啟動與問題本'
  },
  {
    id: 'senior',
    name: '高中階段',
    shortName: '高中',
    enName: 'Senior High',
    icon: '⚡',
    tagline: '第一性原理破除類比刷題，10 分鐘深思與跨科交錯直攻學測頂標',
    gamificationMode: 'implicit',
    gamificationLabel: '偏隱性遊戲化（精通推導 × 考期迫切感）',
    whiteHatRatio: 72,
    blackHatRatio: 28,
    dominantDrives: ['CD2', 'CD3', 'CD6'],
    focusBlockMinutes: 50,
    struggleLockSeconds: 600,
    struggleLabel: '10 分鐘掙扎計時保護鎖（先提交自身推導或倒數完解鎖）',
    pruningStrategy: '導入「第一性原理公理拆解」與「強調／排除法」，果斷刪除重複性機械刷題，聚焦跨章節核心公理與變形遷移。',
    directnessStrategy: '啟用「50–60 分鐘深度專注塊＋跨科無提示交錯盲測」；強制「10 分鐘掙扎保護鎖」與費曼直覺驗收，搭配高一階學測 Overkill 過度學習。',
    guardrails: {
      hideCompetitiveLeaderboard: false,
      hideCountdownAnxiety: false,
      allowDeductionPenalty: false,
      lockSolutionDuringStruggle: true,
      autoPruneSingleTask: false
    },
    preferredDefaultLens: 'do',
    recommendedCtaLabel: '開啟 50 分鐘跨科交錯與 10 分鐘深思'
  },
  {
    id: 'university',
    name: '大學階段',
    shortName: '大學',
    enName: 'University',
    icon: '🔬',
    tagline: '黃金角落創造力 × MIT Challenge 2x 減法 × 專案並行與跨界實驗',
    gamificationMode: 'implicit',
    gamificationLabel: '隱性遊戲化（黃金角落 CD3 創造力 × 使命與專家社群）',
    whiteHatRatio: 88,
    blackHatRatio: 12,
    dominantDrives: ['CD3', 'CD1', 'CD5'],
    focusBlockMinutes: 50,
    struggleLockSeconds: 600,
    struggleLabel: '10 分鐘第一性原理推導沙盒（先提出假說再檢視詳解）',
    pruningStrategy: '實踐「MIT Challenge」與專家路徑對標法，直接以 2 倍速裁剪冗餘基礎，直指核心公理與真實研究／實務產出。',
    directnessStrategy: '淡化標準題庫、主打真實專案作品集與「前置知識連鎖（Prerequisite Chaining）」；導入馬斯克「並行推進」看板與跨界技能實驗（Hybrid Skills）。',
    guardrails: {
      hideCompetitiveLeaderboard: false,
      hideCountdownAnxiety: false,
      allowDeductionPenalty: false,
      lockSolutionDuringStruggle: true,
      autoPruneSingleTask: false
    },
    preferredDefaultLens: 'prune',
    recommendedCtaLabel: '啟動專案並行看板與前置連鎖'
  },
  {
    id: 'certification',
    name: '資格考階段',
    shortName: '資格考',
    enName: 'Certification',
    icon: '🎯',
    tagline: '特種部隊作戰模式：極致白痴指數裁剪 × 飛行模擬 × 安全邊際防線',
    gamificationMode: 'pure-implicit',
    gamificationLabel: '純隱性數據儀表（零卡通干擾 × 反帕金森倒數 × 安全邊際）',
    whiteHatRatio: 55,
    blackHatRatio: 45,
    dominantDrives: ['CD2', 'CD6', 'CD8'],
    focusBlockMinutes: 45,
    struggleLockSeconds: 300,
    struggleLabel: '5 分鐘實戰限時鎖定（模擬高壓考場獨立決策）',
    pruningStrategy: '極致減法：以歷屆真題頻率熱力圖（Roger Craig 模式）計算每單元「白痴指數」，毫不猶豫砍掉高耗時低出題率冷門考點。',
    directnessStrategy: '開啟全真「飛行模擬器」與「過度挑戰模式（Overkill）」；執行馬斯克「壞消息大聲說」遙測故障碼分析、SRS 全面管理與「核心安全邊際」護盤。',
    guardrails: {
      hideCompetitiveLeaderboard: false,
      hideCountdownAnxiety: false,
      allowDeductionPenalty: false,
      lockSolutionDuringStruggle: true,
      autoPruneSingleTask: false
    },
    preferredDefaultLens: 'feedback',
    recommendedCtaLabel: '啟動特種作戰安全邊際與真題模擬'
  }
];

// ============================================================================
// 2. Four Dynamic Motivation Lifecycle Stages × Ultralearning 5 Steps (Report Section 2)
// ============================================================================
export const JOURNEY_STAGES = [
  {
    id: 'discovery',
    stepNumber: 1,
    name: '發現階段',
    enName: 'Discovery',
    ultraStep: '目標確立與動機校準',
    dominantDrives: ['CD7', 'CD1', 'CD5'],
    hatFocus: '白帽點燃好奇與使命（零焦慮入場）',
    coreAction: '設定超越分數的真實學習使命、選擇你的教育階段與玩家風格，透過真實生活場景點燃好奇心。',
    oasisActionLabel: '🎯 完成學習使命校準與階段設定',
    oasisTarget: '#/three-engine?tab=overview'
  },
  {
    id: 'onboarding',
    stepNumber: 2,
    name: '加入階段',
    enName: 'Onboarding',
    ultraStep: '步驟一：10% 課前研究與減法裁剪；步驟二：試跑週排程',
    dominantDrives: ['CD2', 'CD1'],
    hatFocus: '純白帽勝任感（消除愚蠢感，快速體驗第一次破關）',
    coreAction: '運用「知識三欄拆解」與「白痴指數五步減法」裁剪出高投報路徑，並執行 5 分鐘微啟動與試跑週負荷校準。',
    oasisActionLabel: '✂️ 進入 M1 課綱減法與 5 分鐘首戰',
    oasisTarget: '#/three-engine?tab=m1'
  },
  {
    id: 'scaffolding',
    stepNumber: 3,
    name: '攀登階段',
    enName: 'Scaffolding',
    ultraStep: '步驟三：Direct-Then-Drill 雙循環；步驟四：遙測復盤與元反饋',
    dominantDrives: ['CD3', 'CD4', 'CD5', 'CD6'],
    hatFocus: '白帽環境 ➔ 黑帽促動（限時衝刺）➔ 白帽回歸（資產與成就）',
    coreAction: '進入高頻實戰、無提示交錯盲測、5 大瓶頸鑽研與 SRS 主動提取循環；累積錯題圖鑑所有權（IKEA 效應）並動態校準心流。',
    oasisActionLabel: '⚡ 執行瓶頸狙擊與心流並行衝刺',
    oasisTarget: '#/three-engine?tab=m4'
  },
  {
    id: 'endgame',
    stepNumber: 4,
    name: '結束與精通階段',
    enName: 'Endgame',
    ultraStep: '步驟五：維持、重學或邁向精通（導師與原創產出）',
    dominantDrives: ['CD1', 'CD3', 'CD5', 'CD8'],
    hatFocus: '白帽深層意義與創造（拒絕沉沒成本監獄）',
    coreAction: '將低頻知識安全封存待未來重學，核心能力轉為低頻維護，透過會考 A++／學測 Overkill、費曼原創輸出或跨界專案邁向真正精通。',
    oasisActionLabel: '🧠 進入 M6 費曼原創驗收與 A/B 實驗',
    oasisTarget: '#/three-engine?tab=m6'
  }
];

// ============================================================================
// 3. Octalysis 8 Core Drives & Bartle 4 Player Types (Report Sections 1.2 & 2.2-2.3)
// ============================================================================
export const OCTALYSIS_DRIVES = [
  { id: 'CD1', num: 1, name: '重大使命與呼召', en: 'Epic Meaning & Calling', hat: 'white', brain: 'right', desc: '超越分數的真實問題解決、知識探索故事與利他導師感。' },
  { id: 'CD2', num: 2, name: '發展與成就', en: 'Development & Accomplishment', hat: 'white', brain: 'left', desc: '沙漠綠洲清晰路徑、精熟指標進度、攻克困難後的真實勝任感。' },
  { id: 'CD3', num: 3, name: '賦予創造力與回饋', en: 'Empowerment of Creativity & Feedback', hat: 'white', brain: 'right', goldenCorner: true, desc: '八角「黃金角落」：費曼自造解釋、A/B 策略實驗、即時無自尊回饋與多解探索。' },
  { id: 'CD4', num: 4, name: '所有權與占有欲', en: 'Ownership & Possession', hat: 'neutral', brain: 'left', desc: 'IKEA 效應（親手組裝問題本與錯題圖鑑）＋ 艾佛烈效應（系統記住弱點與偏好）。' },
  { id: 'CD5', num: 5, name: '社會影響力與同理心', en: 'Social Influence & Relatedness', hat: 'neutral', brain: 'right', desc: '專家對標路徑、共同負責夥伴、師徒分享與「急迫的樂觀」同級動態對照。' },
  { id: 'CD6', num: 6, name: '稀缺性與迫切', en: 'Scarcity & Impatience', hat: 'black', brain: 'left', desc: '考期倒數、反帕金森短期死線與限時實戰衝刺（作為啟動催化劑，完賽後回歸白帽）。' },
  { id: 'CD7', num: 7, name: '不確定性與好奇心', en: 'Unpredictability & Curiosity', hat: 'black', brain: 'right', desc: '前向測試懸念、偶發性復活節彩蛋洞察與無提示交錯盲測的探索感。' },
  { id: 'CD8', num: 8, name: '損失與避免', en: 'Loss & Avoidance', hat: 'black', brain: 'left', desc: '記憶衰退臨界提醒與安全邊際護盤（嚴禁對國小與初學者濫用扣分懲罰）。' }
];

export const BARTLE_TYPES = [
  {
    id: 'achiever',
    name: '成就者',
    en: 'Achiever',
    icon: '🏆',
    drives: ['CD2', 'CD4'],
    desc: '熱愛攻克清晰門檻、點亮五星精熟技能樹與段考／大考里程碑。',
    scaffoldingTip: '為你優先呈現高槓桿技能樹過關檢核、三階拿分攻略與精熟百分比。'
  },
  {
    id: 'explorer',
    name: '探索者',
    en: 'Explorer',
    icon: '🧭',
    drives: ['CD3', 'CD7'],
    desc: '享受挖掘底層公理、跨科知識網絡圖譜、實驗沙盒與隱藏彩蛋。',
    scaffoldingTip: '為你優先展開第一性原理溯源、跨科連結圖譜、A/B 學習實驗與互動實驗室。'
  },
  {
    id: 'socializer',
    name: '社交者',
    en: 'Socializer',
    icon: '🤝',
    drives: ['CD1', 'CD5'],
    desc: '重視同儕共學、費曼教學分享、真實社會應用與專家前輩故事。',
    scaffoldingTip: '為你優先呈現學以致用真實情境、費曼白話講給朋友聽範本與同儕學習夥伴計畫。'
  },
  {
    id: 'killer',
    name: '競技破關手',
    en: 'Competitor',
    icon: '⚔️',
    drives: ['CD2', 'CD6'],
    desc: '在「急迫的樂觀」同級動態對決與 Overkill 限時挑戰中發揮極致專注。',
    scaffoldingTip: '為你啟用置中 ±2 名「急迫的樂觀」同級動態基準（國小階段自動鎖定關閉）與 25 秒限時衝刺。'
  }
];

// ============================================================================
// 4. SpaceX SN8 Telemetry Fault Codes (Report Sections 3.5 & 5.1)
// ============================================================================
export const TELEMETRY_FAULTS = [
  {
    code: 'ERR-AXIOM',
    name: '底層公理誤用',
    legacyTag: '概念盲區',
    signal: '核心定義或物理定律前提未成立就套用公式。',
    drillTool: 'prereqChain',
    drillLabel: '前置知識連鎖 ＋ 費曼公理重述'
  },
  {
    code: 'ERR-COND',
    name: '邊界條件遺漏',
    legacyTag: '審題漏條件',
    signal: '漏讀關鍵限制條件（如負號、單位、範圍、反例邊界）。',
    drillTool: 'timeSlice',
    drillLabel: '時間切片（10 秒題眼訊號快篩）'
  },
  {
    code: 'ERR-PROC',
    name: '推導程序跳步',
    legacyTag: '計算粗心',
    signal: '多步驟運算或語法轉換中發生跳步、移項或計算斷裂。',
    drillTool: 'copycat',
    drillLabel: '模仿法 ＋ 挖空補全程序自動化'
  },
  {
    code: 'ERR-XFER',
    name: '跨章遷移混淆',
    legacyTag: '跨章混淆',
    signal: '單章練習會寫，但跨單元混考時錯認解題模型。',
    drillTool: 'cognitiveComponents',
    drillLabel: '認知成分拆解 ＋ 無提示交錯盲測'
  },
  {
    code: 'ERR-ILLUSION',
    name: '高信心幻覺盲區',
    legacyTag: '高信心答錯',
    signal: '高度自信作答卻答錯——最危險的考場系統性失分源！',
    drillTool: 'magnifyingGlass',
    drillLabel: '放大鏡法高密度反轉重學（Unlearning）'
  }
];

// ============================================================================
// 5. AI System Prompt Architecture, 4 Ignition Patterns & 4 Guardrails (Report Section 5)
// ============================================================================
export const AI_SYSTEM_DIMENSIONS = [
  {
    id: 'pruning',
    title: '維度一：知識拆解與減法邏輯',
    theory: '《馬斯克原理》五步法＆白痴指數；《Ultralearning》後設學習',
    constraint: '生成任何學習計畫前，必先拆解為「概念／事實／程序」三欄；對照終極應用場景標註「可刪除或延後」的低投報內容，禁止無差別傾倒完整教科書目錄。'
  },
  {
    id: 'telemetry',
    title: '維度二：反饋語氣與遙測診斷規則',
    theory: '《馬斯克原理》壞消息大聲說；《Ultralearning》糾正性反饋',
    constraint: '嚴格區分「無關痛癢的鼓勵（噪音）」與「可執行的錯誤定位（訊號）」。答錯時不可只說「加油」或秒給正解，必定位故障碼（ERR-AXIOM/COND/PROC/XFER）並給出無關自尊的精準修正線索。'
  },
  {
    id: 'struggle',
    title: '維度三：抗錯覺與掙扎保護',
    theory: '《Ultralearning》提取＆直覺；《馬斯克原理》第一性原理',
    constraint: '嚴禁扮演有求必應的詳解機！索取答案前必須先引導「閉卷提取」或「費曼白話解釋」；高中與大學階段未見學生自主推導前，僅能給底層公理線索。'
  },
  {
    id: 'alfred',
    title: '維度四：個人化記憶與動機校準',
    theory: '《遊戲化實戰全書》八角框架；艾佛烈效應與隱／顯性設計',
    constraint: '持續調用學習者弱點與偏好記憶（艾佛烈效應）提升所有權感；並依「五大教育階段」與「四階段體驗旅程」動態切換顯／隱性語氣，嚴守白帽回歸節奏。'
  }
];

export const ARCHITECTURAL_GUARDRAILS = [
  {
    id: 'G1_NO_EMPTY_PBL',
    code: '紅線 01',
    title: '嚴禁單純的 PBL 貼標籤行為',
    rule: '任何未與真實能力進展（CD2）、創造力輸出（CD3）或深度意義（CD1）綁定的機械點數／徽章／簽到，都會引發「過度辯證效應」，應刪除或改為低預期復活節彩蛋（CD7）。',
    enforcedBy: 'engagement.js 動機健康偵測器（追蹤主動輸出比例 vs 被動閱讀比值）'
  },
  {
    id: 'G2_ELEMENTARY_NO_BLACKHAT',
    code: '紅線 02',
    title: '嚴禁對國小與初學階段濫用黑帽機制',
    rule: '絕不可透過扣分、公開排名羞辱或沉沒成本威脅強迫低齡與新手學習者，否則將導致長期焦慮與系統性逃離。',
    enforcedBy: 'enforceStageGuardrails("elementary") 於執行期自動隱藏競爭排行與倒數壓迫並切換為純白帽自我成長軌跡'
  },
  {
    id: 'G3_NO_LOCAL_OPTIMIZATION',
    code: '紅線 03',
    title: '嚴禁「糟糕的局部優化」與「非遷移性練習」',
    rule: '只在網站小遊戲拿高分、卻無法提升真實考場或專案實作表現的功能，屬於白痴指數過高的冗餘設計，必須以無提示交錯盲測與直接實戰驗證遷移率。',
    enforcedBy: 'M1 白痴指數裁剪器 ＋ M3 無提示交錯盲測遷移追蹤'
  },
  {
    id: 'G4_SAFETY_MARGIN',
    code: '紅線 04',
    title: '嚴禁無安全邊際的「災難性試錯」',
    rule: '鼓勵星艦試飛式高頻容錯試錯以獲取數據，但在資格考與關鍵升學衝刺期，必先守住高頻核心考點基礎盤（安全邊際 ≥ 80%），防止單點實驗失敗導致總分崩盤。',
    enforcedBy: 'M3 / 資格考「安全邊際護盾計算器（Safety Margin Shield）」即時監控核心盤穩健度'
  }
];

// ============================================================================
// 6. Generate 100% Unit-Specific Three-Engine Data for All 188 Units
// ============================================================================
const unitThreeEngineData = {};

for (const u of units) {
  const s = subjectById[u.subject];
  const ud = unitUltraData[u.id];
  const ex = exegesisData[u.id];
  const kn = knowledgeNetwork[u.id] || { prerequisites: [], crossLinks: [], tags: [], senior: '' };
  const tbl = teachingFor(u);
  const wc = workedCases[u.id];

  const capHits = capHitsByUnit[u.id] || 0;
  const downstream = downstreamCountByUnit[u.id] || 0;
  const isCoreExam = CORE_EXAM_SUBJECTS.has(u.subject);

  // Compute genuine Learning Idiot Index (Time / High-Leverage Capability Output Ratio)
  // Lower = higher ROI (closer to 1.0 = indispensable core physics axiom & safety margin floor)
  // Higher = lower immediate exam ROI (candidate for Musk Step-2 Deletion / Deferral during sprints)
  const capSignal = Math.log1p(capHits) * 0.85;            // 0 .. ~4.40 (real 109-115 CAP frequency)
  const depSignal = Math.min(2.4, downstream * 0.65);      // 0 .. 2.40 (knowledge graph fan-out)
  const subjectSignal = isCoreExam ? 1.15 : 0.35;          // core exam vs applied/arts
  const gradeBoost = (isCoreExam && u.grade >= 8 && capHits >= 5) ? 0.25 : 0;
  const outputSignal = subjectSignal + capSignal + depSignal + gradeBoost;
  const rawIndex = Number(Math.max(1.05, Math.min(4.5, 5.2 / Math.max(1.15, outputSignal))).toFixed(2));

  let tier = 'leverage';
  let tierLabel = '⚖️ 策略槓桿（精練核心步驟）';
  let pruneAdvice = `聚焦本課「${(ud?.metalearning?.concepts?.[0] || firstSentence(u.concept)).slice(0, 26)}」與高頻變形題（會考關聯 ${capHits} 題），略過重複性抄寫。`;
  if (rawIndex <= 1.65) {
    tier = 'core';
    tierLabel = '🛡️ 必守物理公理（核心安全盤）';
    pruneAdvice = `高槓桿核心單元（會考關聯 ${capHits} 題、影響 ${downstream} 個後續單元），屬安全邊際必守地帶，建議練至程序自動化。`;
  } else if (rawIndex >= 2.6) {
    tier = 'prunable';
    tierLabel = '✂️ 優先裁剪／延後候選';
    pruneAdvice = `短期考場投入產出比偏低（白痴指數 ${rawIndex}，會考直接關聯 ${capHits} 題），衝刺期可先依馬斯克減法原則延後；若實戰發現卡關再補回（10% 補回檢核）。`;
  }

  // First-Principles Axioms (3-4 irreducible laws stripped of textbook chapter jargon)
  const axiomList = [];
  if (ex?.definitions?.length) {
    for (const d of ex.definitions.slice(0, 2)) {
      const termClean = clean(d.term).replace(/（[^）]*核心\s*\d+）/g, '');
      axiomList.push(`【公理】${termClean}：${firstSentence(d.meaning)}`);
    }
  }
  const conceptCore = firstSentence(u.concept);
  if (conceptCore && !axiomList.some(a => a.includes(conceptCore.slice(0, 12)))) {
    axiomList.push(`【底層原理】${conceptCore}`);
  }
  const tableCore = tbl?.rows?.[0];
  if (tableCore) {
    axiomList.push(`【不可違背判準】遇到「${clean(tableCore[0])}」必先檢核：${clean(tableCore[1])}`);
  }
  if (axiomList.length < 3) {
    axiomList.push(`【邊界限制】${firstSentence(u.pitfall)}`);
  }

  // Forward-Testing Micro-Challenge (Ultralearning P5 — test BEFORE reading to prime encoding)
  const firstQ = u.questions?.[0];
  const forwardTest = {
    prompt: `在翻開「${u.title}」講義前，先憑直覺預測：${firstQ ? firstQ.prompt : `若遇到「${u.title}」核心問題，第一步最該先檢核什麼條件？`}`,
    options: firstQ ? firstQ.options : [
      firstSentence(u.concept),
      firstSentence(u.pitfall),
      `先背下「${u.title}」的所有名詞再找題目`,
      `忽略限制條件直接套用上一單元算式`
    ],
    answer: firstQ ? firstQ.answer : 0,
    primeInsight: `🧠 前向測試啟動效應（Forward-Testing）：無論剛才是否猜中，你的大腦已為「${u.title}」建立檢索鉤子！關鍵原理：${firstSentence(firstQ?.explanation || u.concept)}`
  };

  // 5-Tool Bottleneck Drill Pack (Report Section 3, Module 4)
  const pari = ud?.pari || {};
  const prereqTitles = (kn.prerequisites || [])
    .map(pid => unitById[pid] ? { id: pid, title: unitById[pid].title, subject: subjectById[unitById[pid].subject]?.name || '' } : null)
    .filter(Boolean);
  const crossHybrid = (kn.crossLinks || []).slice(0, 2).map(cl => ({
    unitId: cl.unitId,
    title: unitById[cl.unitId]?.title || cl.unitId,
    badge: cl.badge,
    reason: cl.reason
  }));

  const drillPack = {
    timeSlice: {
      title: '1. 時間切片（Time Slicing · 10 秒破題首動）',
      cue: clean(pari.precursor || `辨識「${u.title}」的關鍵題眼與已知量`),
      firstMove: clean(pari.action || (wc?.steps?.[0] || firstSentence(u.example))),
      secondsTarget: 10
    },
    cognitiveComponents: {
      title: '2. 認知成分拆解（Cognitive Components）',
      layers: [
        { label: '符號／定義層', focus: clean(ud?.metalearning?.concepts?.[0] || firstSentence(u.concept)) },
        { label: '判準／程序層', focus: clean(ud?.metalearning?.procedures?.[0] || (tbl?.rows?.[0]?.[1] || firstSentence(u.example))) },
        { label: '邊界／遷移層', focus: clean(pari.interpretation || firstSentence(u.pitfall)) }
      ]
    },
    copycat: {
      title: '3. 模仿法（Copycat · 大師解題骨架臨摹）',
      template: `【審題題眼】看到「${clean(tbl?.rows?.[0]?.[0] || u.title)}」 ➔ 【公理轉換】套用「${clean(tbl?.rows?.[0]?.[1] || firstSentence(u.concept)).slice(0, 32)}」 ➔ 【邊界防呆】核對「${firstSentence(u.pitfall).slice(0, 34)}」`
    },
    magnifyingGlass: {
      title: '4. 放大鏡法（Magnifying Glass · 速率決定瓶頸）',
      bottleneckFocus: firstSentence(u.pitfall),
      microAction: `連續專攻本課 3 題不同情境變形，刻意檢查「${firstSentence(u.pitfall).slice(0, 28)}」直到零失誤再回到綜合卷。`
    },
    prereqChain: {
      title: '5. 前置知識連鎖（Prerequisite Chaining）',
      prerequisites: prereqTitles,
      fallbackNote: prereqTitles.length
        ? `若在本課卡住超過 5 分鐘，先用最短路徑回補上述 ${prereqTitles.length} 個前置單元，補齊後立刻返回實戰驗證遷移。`
        : `本課為「${s?.name || ''}」起點公理單元，無須回溯他課；直接用具體數值或生活實例從零推導即可！`
    }
  };

  // 3 Socratic / Musk-Polygraph Feynman Probes (Report Section 5.2 Pattern 2)
  const feynmanProbes = [
    {
      dimension: '生活實例具象化',
      question: `如果對方完全沒學過「${u.title}」，你會舉哪一個日常生活場景來說明「${firstSentence(u.concept).slice(0, 28)}」？`
    },
    {
      dimension: '因果順序檢驗（馬斯克層層追問）',
      question: `在運用「${u.title}」解題時，為什麼第一步一定要先「${clean(pari.action || wc?.steps?.[0] || '確認基準與限制條件').slice(0, 30)}」，而不能跳過這一步？`
    },
    {
      dimension: '極端邊界反事實測試',
      question: `如果把題目的前提改成極端情況或觸發易錯陷阱（「${firstSentence(u.pitfall).slice(0, 28)}」），原本的結論會怎麼改變？`
    }
  ];

  // Key jargon terms to check for unexplained jargon jumps in Feynman evaluation
  const jargonTerms = [...new Set([
    ...(kn.tags || []),
    ...(tbl?.rows || []).map(r => clean(r[0]).slice(0, 10))
  ])].filter(t => t && t.length >= 2 && t.length <= 12).slice(0, 6);

  unitThreeEngineData[u.id] = {
    unitId: u.id,
    axioms: axiomList.slice(0, 4),
    idiotIndex: {
      score: rawIndex,
      tier,
      tierLabel,
      capHits,
      downstreamCount: downstream,
      minutes: u.minutes,
      isCoreExam,
      pruneAdvice
    },
    forwardTest,
    drillPack,
    feynmanProbes,
    jargonTerms,
    hybridLinks: crossHybrid
  };
}

const outPath = 'dist/three-engine-data.js';
const header = `// Auto-generated by scripts/build-three-engine.mjs
// Three-Engine Cross-Stage Learning OS Data (Ultralearning × Musk First Principles × Octalysis)
// Covers all ${units.length} 108-Curriculum units + 5 Education Stages + 4 Journey Stages + 8 Core Drives + Telemetry + AI Prompt Specs.

`;

const body = [
  `export const EDUCATION_STAGES = ${JSON.stringify(EDUCATION_STAGES, null, 2)};`,
  `export const JOURNEY_STAGES = ${JSON.stringify(JOURNEY_STAGES, null, 2)};`,
  `export const OCTALYSIS_DRIVES = ${JSON.stringify(OCTALYSIS_DRIVES, null, 2)};`,
  `export const BARTLE_TYPES = ${JSON.stringify(BARTLE_TYPES, null, 2)};`,
  `export const TELEMETRY_FAULTS = ${JSON.stringify(TELEMETRY_FAULTS, null, 2)};`,
  `export const AI_SYSTEM_DIMENSIONS = ${JSON.stringify(AI_SYSTEM_DIMENSIONS, null, 2)};`,
  `export const ARCHITECTURAL_GUARDRAILS = ${JSON.stringify(ARCHITECTURAL_GUARDRAILS, null, 2)};`,
  `export const unitThreeEngineData = ${JSON.stringify(unitThreeEngineData, null, 2)};`
].join('\n\n');

fs.writeFileSync(outPath, header + body + '\n', 'utf8');

const tiers = { core: 0, leverage: 0, prunable: 0 };
for (const d of Object.values(unitThreeEngineData)) tiers[d.idiotIndex.tier]++;
console.log(`✔ Built ${outPath} (${Object.keys(unitThreeEngineData).length} units)`);
console.log(`  Idiot Index distribution: core=${tiers.core}, leverage=${tiers.leverage}, prunable=${tiers.prunable}`);
