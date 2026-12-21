// scripts/build-ultralearning.mjs
// Generates dist/ultralearning-data.js covering all 188 Junior High 108-Curriculum units & 21 subjects
// Synthesizes Scott H. Young's "Ultralearning" & "Get Better at Anything"
// with a complete Junior High 7-9th Grade -> Periodic Exams -> CAP 5A++ (國中教育會考頂標) Mastery Blueprint.

import fs from 'node:fs';
import { subjects, units, subjectById } from '../dist/curriculum.js';
import { teachingFor } from '../dist/teaching.js';
import { workedCases } from '../dist/worked-cases.js';
import { exegesisData } from '../dist/exegesis-data.js';

const capBank = JSON.parse(fs.readFileSync('dist/cap-bank.json', 'utf8'));
const validCapExamIds = new Set(capBank.questions.map(q => `${q.year}-${q.subject}`));

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle(arr, seedStr) {
  const out = [...arr];
  let s = hashStr(seedStr);
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function cleanText(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function firstSentence(s) {
  const t = cleanText(s);
  const idx = t.indexOf('。');
  return idx > 0 ? t.slice(0, idx + 1) : t;
}

// Subject -> Junior High CAP (國中教育會考) Mastery Mapping
const SUBJECT_TO_CAP = {
  math: {
    code: 'math',
    name: '會考數學（選擇 85%＋非選 15%）',
    tier: 'core',
    examId: '115-math',
    examLabel: '115 會考 數學',
    evolutionMap: [
      [/正負|絕對值|因數|分數|科學記號/, '對應會考數學第 1–10 題數與量核心得分區：熟練正負號運算、質因數分解與科學記號數量級估算，穩守基礎滿分。'],
      [/方程式|不等式|比例|正比|反比/, '對應會考數學生活情境列式與不等式應用題：能快速將長題幹文字轉成代數式，並用邊界條件篩選合理答案。'],
      [/坐標|統計|機率|資料/, '對應會考數學必考的盒狀圖、四分位數、折線圖判讀與等可能古典機率題組，幾乎年年穩定出題。'],
      [/乘法公式|多項式|因式分解|平方根|畢氏/, '對應會考數學代數變形與直角三角形斜邊測距題，練到運算自動化可為後半段壓軸題省下大量時間。'],
      [/數列|一次函數/, '對應會考數學規律推理、等差數列應用與平面直線坐標圖形題，能從圖形快速讀出斜率與交點意義。'],
      [/全等|平行|四邊形|相似|圓|切線/, '對應會考數學第 20–25 題幾何壓軸與非選證明題，掌握輔助線添畫與定理條件是衝刺 A++ 的核心勝負手。'],
      [/二次函數|極值/, '對應會考數學壓軸圖形平移、對稱軸與開口極值判讀，搭配頂點式圖象直覺一秒鎖定答案。']
    ],
    defaultEvolution: '全面紮穩國中數學 108 課綱概念建模、圖形推理與非選擇題完整書寫，直衝會考數學 A++ 精熟頂標。',
    topTierTactic: '運用「多表徵切換（代數式 ⇄ 圖形 ⇄ 數值特例）」與「無標題交錯盲測」，非選 2 題務必寫清假設、定理與推導步驟穩拿 5–6 分。'
  },
  chinese: {
    code: 'chinese',
    name: '會考國文（42 題）＆ 寫作測驗',
    tier: 'core',
    examId: '115-chinese',
    examLabel: '115 會考 國文',
    evolutionMap: [
      [/文言|虛字|古文|韻文|詩詞/, '對應會考國文文言文單題與題組：精準還原古文省略主詞、辨識實虛詞語境義與作者情感轉折。'],
      [/說明|圖表|論證|議論文|媒體/, '對應會考國文超高頻「跨領域圖表資訊整合」與論點證據判讀，並轉化為寫作測驗的嚴謹立論架構。'],
      [/敘事|小說|人物|修辭|語境/, '對應會考國文長篇白話閱讀題組與人物心境推論，同步累積寫作測驗 5–6 級分的細膩敘事素材。']
    ],
    defaultEvolution: '全面強化會考國文長篇白話推論、古文對讀與圖表資訊轉譯，並兼顧 50 分鐘寫作測驗 5–6 級分高分結構。',
    topTierTactic: '實踐「證據鎖定法（每個選項必回原文找對應句子）」與「先看題幹鎖關鍵詞 ➔ 刪除過度推論或偷換主詞選項」。'
  },
  english: {
    code: 'english',
    name: '會考英語（閱讀 80%＋聽力 20%）',
    tier: 'core',
    examId: '115-english',
    examLabel: '115 會考 英語閱讀',
    evolutionMap: [
      [/句型|現在式|過去|未來|完成式|時態/, '對應會考英語單題文法與克漏字時態題組：從時間線索與語境瞬間鎖定正確動詞型態與主詞動詞一致。'],
      [/子句|關係|被動|假設|連接/, '對應會考英語長文題組中的複合長句拆解，快速抓出主詞核心、被動語態與連接詞因果邏輯。'],
      [/閱讀|字彙|推論|聽力|對話/, '對應會考 1,200 基礎核心字彙語境猜字、雙文本公告比對與官方原音聽力 21 題全對策略。']
    ],
    defaultEvolution: '全面打通國中英語 1,200 基礎字彙、文法句構、長文細節掃描與英語聽力辨識，雙軌加權穩奪 A++。',
    topTierTactic: '以「英聽 21 題力拚全對守住 20% 滿分底盤」搭配「閱讀先掃問題再回文定位細節與指代對象」，輕鬆突破 A++。'
  },
  physics: {
    code: 'science',
    name: '會考自然（物理）',
    tier: 'core',
    examId: '115-science',
    examLabel: '115 會考 自然',
    evolutionMap: [
      [/運動|速度|加速度|力|牛頓|功|能/, '對應會考自然物理力學核心：精熟 v-t 圖斜率與面積意義、自由體受力分析與功和能量轉換實驗題。'],
      [/電|磁|電流|歐姆|電功率/, '對應會考自然高頻壓軸電學題組：貫通串並聯分壓分流、歐姆定律、耗電度數計算與電磁感應判斷。'],
      [/光|波|聲|熱/, '對應會考自然光學成像、聲波介質傳播與比熱熱平衡圖表題，重觀念圖像判讀與單位統一。']
    ],
    defaultEvolution: '紮穩國中理化「物理圖像建模、實驗圖表判讀與守恆比例推論」，直取會考自然科 A++ 頂標。',
    topTierTactic: '永遠先畫「受力／電路／光路簡圖」再列式，並用「極端條件檢驗與 SI 單位核對」避開粗心陷阱。'
  },
  chemistry: {
    code: 'science',
    name: '會考自然（化學）',
    tier: 'core',
    examId: '115-science',
    examLabel: '115 會考 自然',
    evolutionMap: [
      [/原子|分子|元素|週期表|粒子/, '對應會考自然微觀粒子模型題：用原子重組與週期表同族性質規律直接推導物質特性，不靠死背。'],
      [/莫耳|反應|化學計量|質量守恆/, '對應會考自然定量表格與化學計量題：掌握反應前後原子數守恆與「質量 ⇄ 莫耳數 ⇄ 係數比」轉換。'],
      [/酸鹼|電解質|氧化還原|有機/, '對應會考自然實驗操作與生活化學題組：精準判讀 pH 值稀釋中和、金屬活性大小與常見有機聚合物。']
    ],
    defaultEvolution: '貫通國中化學「巨觀實驗現象 ⇄ 微觀粒子模型 ⇄ 化學反應式」三重表徵，穩拿會考自然高分。',
    topTierTactic: '落實「粒子示意圖化＋反應前後質量與原子數守恆雙重驗算」，一眼識破限量試劑與飽和度陷阱。'
  },
  biology: {
    code: 'science',
    name: '會考自然（生物）',
    tier: 'core',
    examId: '115-science',
    examLabel: '115 會考 自然',
    evolutionMap: [
      [/細胞|酵素|代謝|光合|呼吸/, '對應會考自然高頻生物實驗題組：精準判別顯微鏡操作成像、酵素活性折線圖與光合／呼吸氣體變化。'],
      [/遺傳|DNA|染色體|生殖|演化/, '對應會考自然染色體套數變化、減數分裂、棋盤格遺傳機率與達爾文天擇演化題組。'],
      [/神經|內分泌|恆定|循環|免疫|生態/, '對應會考自然人體器官血管箭頭圖、血糖體溫負回饋恆定與食物網能量流向判讀。']
    ],
    defaultEvolution: '建立國中生物「構造決定功能、對照實驗單一操縱變因與生理恆定因果鏈」，守住自然科 A++ 基本盤。',
    topTierTactic: '用「白紙重繪流程箭頭圖（Free Recall）」檢驗循環與調控路徑，遇到實驗表格第一秒先找唯一操縱變因。'
  },
  earth: {
    code: 'science',
    name: '會考自然（地球科學）',
    tier: 'core',
    examId: '115-science',
    examLabel: '115 會考 自然',
    evolutionMap: [
      [/板塊|地層|地震|岩石/, '對應會考自然地質剖面與臺灣板塊題組：精準判讀地層截切先後順序、正逆斷層受力與地震規模強度。'],
      [/天氣|大氣|氣候|洋流|水循環/, '對應會考自然地面天氣圖與臺灣季風鋒面題：快速判斷北半球高低氣壓風向與冷暖鋒過境變化。'],
      [/天文|月相|日食|四季|宇宙/, '對應會考自然日地月空間幾何題：靠平面俯視簡圖秒解初一朔／十五望、日月食、潮汐與四季晝夜長短。']
    ],
    defaultEvolution: '強化國中地科「立體空間平面化、多圖表疊合判讀與臺灣在地防災素養」，是自然科投資報酬率最高的搶分區。',
    topTierTactic: '每題強制畫出「俯視相對位置簡圖（先標太陽光方向）」或「老層在下新層切穿」地質軸，徹底消滅空間錯覺。'
  },
  history: {
    code: 'social',
    name: '會考社會（歷史）',
    tier: 'core',
    examId: '115-social',
    examLabel: '115 會考 社會',
    defaultEvolution: '建立國中歷史「臺灣史、東亞史與世界史時空因果網」，用一手史料關鍵詞精準定位時代與制度變遷。',
    topTierTactic: '以「時代背景 ➔ 關鍵制度轉折 ➔ 社會文化影響」因果鏈進行交錯對比練習，絕不死背零碎年份。'
  },
  geography: {
    code: 'social',
    name: '會考社會（地理）',
    tier: 'core',
    examId: '115-social',
    examLabel: '115 會考 社會',
    defaultEvolution: '精熟會考社會「地圖比例尺、等高線地形、氣候圖七月定半球與區域產業人地互動」高頻圖表題組。',
    topTierTactic: '養成「先查指北針、圖例、比例尺與 7 月均溫，再由自然環境推導人文產業」的標準讀圖反射動作。'
  },
  civics: {
    code: 'social',
    name: '會考社會（公民）',
    tier: 'core',
    examId: '115-social',
    examLabel: '115 會考 社會',
    defaultEvolution: '貫通國中公民「民主憲政五權分立、現行最新法制（18 歲成年／國民法官 23 歲）與市場供需機會成本」核心考點。',
    topTierTactic: '用真實生活新聞進行遷移自測，對每個案例精準切分民刑行政責任或需求量點移動 vs 需求線整條移動。'
  },
  computing: {
    code: 'math',
    name: '國中資訊科技評量 × 會考邏輯運算素養',
    tier: 'literacy',
    examId: '115-math',
    examLabel: '115 會考 數學',
    defaultEvolution: '紮穩國中 108 課綱運算思維、流程圖判讀、迴圈變數追蹤與數位資安版權，並強化會考邏輯步驟推理力。',
    topTierTactic: '把每個程式流程畫成「輸入 ➔ 條件判斷 ➔ 變數追蹤表（Trace Table）➔ 輸出」，迴圈與邏輯題 100% 零失誤。'
  },
  technology: {
    code: 'science',
    name: '國中生活科技評量 × 會考空間與力學素養',
    tier: 'literacy',
    examId: '115-science',
    examLabel: '115 會考 自然',
    defaultEvolution: '掌握國中 108 課綱工程設計循環、第三角法三視圖、結構受力與機構傳動，並與會考數學立體視圖、理化力學互通。',
    topTierTactic: '熟記三視圖「長對正、高平齊、寬相等」與「限制條件 ➔ 原型測試修正」流程，旋轉機具安全紅線絕不混淆。'
  },
  visual: {
    code: 'chinese',
    name: '國中視覺藝術評量 × 會考圖像閱讀素養',
    tier: 'literacy',
    examId: '115-chinese',
    examLabel: '115 會考 國文',
    defaultEvolution: '建立色彩三要素、構圖留白與透視空間概念，兼顧校內段考實作評量與會考非連續圖像文本判讀敏感度。',
    topTierTactic: '練習「形式觀察 ➔ 色彩構圖原則 ➔ 文化脈絡詮釋」三步賞析，輕鬆拿下視覺藝術評量與跨域圖表題。'
  },
  music: {
    code: 'chinese',
    name: '國中音樂評量 × 跨文化藝文素養',
    tier: 'literacy',
    examId: '115-chinese',
    examLabel: '115 會考 國文',
    defaultEvolution: '精通國中拍號節奏、管弦樂器家族發聲原理、曲式結構與臺灣多元音樂文化，紮穩校內多元評量與文化閱讀素養。',
    topTierTactic: '記牢「拍號分母定單位音符、分子定小節拍數」並結合聲音三要素（音高／音量／音色）與文化脈絡記憶。'
  },
  performing: {
    code: 'chinese',
    name: '國中表演藝術評量 × 敘事表達素養',
    tier: 'literacy',
    examId: '115-chinese',
    examLabel: '115 會考 國文',
    defaultEvolution: '掌握舞臺演員視角方位、腹式發聲、即興「Yes, and...」與戲劇衝突弧線，同步強化閱讀敘事理解與寫作張力。',
    topTierTactic: '以「角色目標 ➔ 阻礙衝突 ➔ 轉折行動」拆解劇本與生活故事，舞台方位一律以演員面向觀眾為基準。'
  },
  health: {
    code: 'science',
    name: '國中健康教育評量 × 會考生活科學素養',
    tier: 'literacy',
    examId: '115-science',
    examLabel: '115 會考 自然',
    defaultEvolution: '掌握營養標示換算、最新《菸害防制法》（未滿 20 歲禁菸與全面禁電子煙）與 CPR+AED 急救數據，校內與跨域評量雙贏。',
    topTierTactic: '牢記精準數據（熱量 4-4-9、整包乘份數、CPR 壓深 5–6cm 每分 100–120 下），辨識科學證據與誇大宣稱。'
  },
  pe: {
    code: 'science',
    name: '國中體育評量 × 備考身心能量管理',
    tier: 'literacy',
    examId: '115-science',
    examLabel: '115 會考 自然',
    defaultEvolution: '熟練 FITT 運動處方、最大心率估算、球類攻防站位與急性運動傷害處置，並維持國中會考衝刺期的體能與專注力。',
    topTierTactic: '落實熱身 ➔ 主運動 ➔ 收操與動作分解特訓，把規律運動化為考前減壓與穩固記憶的秘密武器。'
  },
  home: {
    code: 'social',
    name: '國中家政評量 × 食安消費素養',
    tier: 'literacy',
    examId: '115-social',
    examLabel: '115 會考 社會',
    defaultEvolution: '掌握食品危險溫度帶（7°C–60°C）、纖維洗標、家庭記帳與《消費者保護法》網購七日猶豫期，直接呼應會考生活題。',
    topTierTactic: '用「需要 vs 想要、食安溫度紅線、消保法通訊交易例外」三把尺檢視生活情境，校內段考與素養題全對。'
  },
  scout: {
    code: 'social',
    name: '國中童軍評量 × 戶外安全與定向素養',
    tier: 'literacy',
    examId: '115-social',
    examLabel: '115 會考 社會',
    defaultEvolution: '精通基本繩結用途、指北針與等高線定向判讀、風險評估與無痕山林 LNT，並與國中地理地形判讀深度整合。',
    topTierTactic: '在戶外情境題永遠優先「事前風險評估 ➔ 人員撤離安全 ➔ 無痕山林垃圾帶下山」，繩結對照受力防滑原則。'
  },
  guidance: {
    code: 'writing',
    name: '國中輔導評量 × 自學策略與生涯探索',
    tier: 'literacy',
    examId: '115-chinese',
    examLabel: '115 會考 國文',
    defaultEvolution: '實踐我訊息正向溝通、重要不緊急時間管理、主動提取與間隔複習策略，並善用 RIASEC 探索國中自我特質。',
    topTierTactic: '結合「5 分鐘微啟動法則」與「漸進暴露階梯」，把考前緊張轉化為穩定的每日複習節奏。'
  },
  local: {
    code: 'social',
    name: '國中本土語文部定評量 × 多元文化素養',
    tier: 'literacy',
    examId: '115-social',
    examLabel: '115 會考 社會',
    defaultEvolution: '依據 111 學年度國家語言部定課程，涵蓋閩南、客語、原住民族語、閩東語與臺灣手語五大要素，厚植在地文化理解。',
    topTierTactic: '結合語境與文化脈絡記憶詞彙，臺灣手語必背「手形、位置、動向、掌向、非手控表情語法」五大構成要素。'
  }
};

// Extract 4-6 clean recall keywords for Blank-Sheet Free Recall evaluation
const GENERIC_KW = new Set([
  '本課核心判準', '本課易錯防線', '本課核心概念', '核心概念', '核心判準',
  '易錯防線', '概念', '定義', '規則', '例子', '應用', '重點', '辨識'
]);
function extractKeywords(u, tableRows) {
  const raw = [];
  u.title.split(/[、，,與及／\/\s・()（）]+/).forEach(tok => {
    const t = tok.trim();
    if (t.length >= 2 && t.length <= 10 && !GENERIC_KW.has(t)) raw.push(t);
  });
  for (const row of tableRows) {
    const head = cleanText(row[0]).replace(/[（(][^）)]*[）)]/g, '').trim();
    head.split(/[、，,與及／\/\s]+/).forEach(tok => {
      const t = tok.trim();
      if (t.length >= 2 && t.length <= 10 && !GENERIC_KW.has(t) && !t.startsWith('本課')) raw.push(t);
    });
  }
  if (raw.length < 4) {
    const matches = cleanText(u.concept).match(/[\u4e00-\u9fff]{2,5}/g) || [];
    for (const m of matches) {
      if (!GENERIC_KW.has(m) && !['可以', '通常', '代表', '表示', '就是', '所以', '因此', '一個', '兩個', '如果', '必須', '才能', '不會', '不能', '時候', '不是'].includes(m)) {
        raw.push(m);
      }
      if (new Set(raw).size >= 6) break;
    }
  }
  const unique = [...new Set(raw)].filter(k => k.length >= 2);
  return unique.slice(0, 6);
}

const unitsBySubject = {};
for (const u of units) {
  if (!unitsBySubject[u.subject]) unitsBySubject[u.subject] = [];
  unitsBySubject[u.subject].push(u);
}

function buildCompletionProblem(u, wc, siblings) {
  const step1 = cleanText(wc.steps[0]);
  const correctStep2 = cleanText(wc.steps[1]);
  const step3 = cleanText(wc.steps[2] || wc.check);

  const distractorPool = [];
  const pitfallFirst = firstSentence(u.pitfall);
  if (pitfallFirst && pitfallFirst !== correctStep2) {
    distractorPool.push(`忽略邊界條件直接跳步：誤落入「${pitfallFirst.replace(/。$/, '')}」的常見迷思而直接套答案。`);
  }

  const otherSiblings = siblings.filter(s => s.id !== u.id);
  const rotated = seededShuffle(otherSiblings, u.id + ':siblings');
  for (const sib of rotated) {
    const swc = workedCases[sib.id];
    if (swc && swc.steps && swc.steps[1]) {
      const cand = cleanText(swc.steps[1]);
      if (cand && cand !== correctStep2 && cand !== step1 && !distractorPool.includes(cand)) {
        distractorPool.push(cand);
      }
    }
    if (distractorPool.length >= 3) break;
  }

  if (distractorPool.length < 3) {
    const dom = subjectById[u.subject].domain;
    const domUnits = seededShuffle(units.filter(x => x.id !== u.id && subjectById[x.subject].domain === dom), u.id + ':dom');
    for (const du of domUnits) {
      const dwc = workedCases[du.id];
      if (dwc && dwc.steps && dwc.steps[1]) {
        const cand = cleanText(dwc.steps[1]);
        if (cand && cand !== correctStep2 && !distractorPool.includes(cand)) {
          distractorPool.push(cand);
        }
      }
      if (distractorPool.length >= 3) break;
    }
  }

  const chosenDistractors = distractorPool.slice(0, 3);
  const indexedOptions = [
    { text: correctStep2, isCorrect: true },
    ...chosenDistractors.map(text => ({ text, isCorrect: false }))
  ];
  const shuffled = seededShuffle(indexedOptions, u.id + ':completion');
  const answer = shuffled.findIndex(o => o.isCorrect);

  return {
    problem: cleanText(wc.problem),
    givenStep1: step1,
    givenStep3: step3,
    options: shuffled.map(o => o.text),
    answer,
    explanation: `【Copy ➔ Complete ➔ Create 補全解析】第 1 步確立已知與目標後，核心關鍵橋梁正是「${correctStep2}」，接著才能嚴謹推進至第 3 步並通過防呆檢核：${cleanText(wc.check)}`
  };
}

function resolveCapEvolution(u, cfg) {
  if (cfg.evolutionMap) {
    for (const [regex, text] of cfg.evolutionMap) {
      if (regex.test(u.title + ' ' + u.concept)) return text;
    }
  }
  return cfg.defaultEvolution;
}

const unitUltraData = {};
for (const u of units) {
  const s = subjectById[u.subject];
  const table = teachingFor(u);
  const wc = workedCases[u.id];
  const ex = exegesisData[u.id];
  const capCfg = SUBJECT_TO_CAP[u.subject];

  if (!validCapExamIds.has(capCfg.examId)) {
    throw new Error(`Invalid CAP examId ${capCfg.examId} for subject ${u.subject}`);
  }

  const concepts = [
    firstSentence(u.concept),
    ...table.rows.slice(0, 2).map(r => `${cleanText(r[0])}：${cleanText(r[1])}`)
  ];
  const facts = table.rows.slice(0, 3).map(r => `${cleanText(r[0])} ➔ ${cleanText(r[2])}`);
  const procedures = wc.steps.slice(0, 3).map(cleanText);
  const recallKeywords = extractKeywords(u, table.rows);

  const precursor = ex?.examEye?.triggerClue
    ? cleanText(ex.examEye.triggerClue)
    : `當題幹出現「${u.title}」或「${table.rows.map(r => r[0]).slice(0, 2).join('、')}」線索時，立即啟動本單元模型。`;

  const pari = {
    precursor,
    action: `${cleanText(wc.steps[0])} 接著執行核心推導：${cleanText(wc.steps[1])}`,
    result: cleanText(wc.steps[2] || wc.check),
    interpretation: `${cleanText(wc.check)}（避坑雷達：${firstSentence(u.pitfall)}）`
  };

  const completionProblem = buildCompletionProblem(u, wc, unitsBySubject[u.subject]);

  unitUltraData[u.id] = {
    unitId: u.id,
    subject: u.subject,
    metalearning: {
      why: `掌握「${u.title}」是國中${s.name}（${u.grade}年級${u.term === 1 ? '上' : '下'}）段考必考基石，也是攻克【${capCfg.name}】A++ 精熟推理的核心模組。`,
      concepts,
      facts,
      procedures,
      recallKeywords
    },
    pari,
    completionProblem,
    gsatBridge: {
      gsatSubjectCode: capCfg.code,
      gsatSubjectName: capCfg.name,
      tier: capCfg.tier,
      seniorEvolution: resolveCapEvolution(u, capCfg),
      topTierTactic: capCfg.topTierTactic,
      recommendedGsatExamId: capCfg.examId,
      recommendedGsatLabel: capCfg.examLabel
    }
  };
}

// Comprehensive 7-Track Junior High CAP 5A++ (國中教育會考精熟頂標) Mastery Blueprint
const gsatTopTierBlueprint = [
  {
    code: 'chinese',
    name: '會考國文（42 題）',
    target: '精熟 A++（容錯約 2–3 題）',
    jhSubjects: ['chinese', 'local', 'music'],
    coreSkills: ['白話長文語意推論與轉折定位', '文言文省略主詞還原與虛詞語境判讀', '跨領域圖表與應用文資訊轉譯'],
    ultraProtocol: '【直接實戰＋問題本】每讀完一篇古文或長文，闔上講義用白紙寫出「作者主張＋轉折點＋2 個文本證據」，並將易混虛詞收入問題本。',
    overkillExams: ['115-chinese', '114-chinese', '113-chinese']
  },
  {
    code: 'writing',
    name: '會考寫作測驗（50 分鐘）',
    target: '5～6 級分高分寫作',
    jhSubjects: ['chinese', 'visual', 'performing', 'guidance'],
    coreSkills: ['精準審題立意、避免偏題與空泛套句', '具體生活經驗細節＋深層個人反思觀點', '起承轉合結構嚴密與流暢修辭標點'],
    ultraProtocol: '【臨摹➔補全➔原創 (GBAA Ch.2)】先花 5 分鐘列三段大綱鎖定主旨，再進行 50 分鐘限時寫作並依立意、結構、遣詞自評修正。',
    overkillExams: ['115-chinese', '114-chinese', '113-chinese']
  },
  {
    code: 'english',
    name: '會考英語閱讀（占 80%）',
    target: '精熟 A++（閱讀與聽力加權 96+）',
    jhSubjects: ['english'],
    coreSkills: ['教育部 1,200 基礎單字與上下文猜字推論', '五大句型、時態語態與關係子句結構秒解', '雙文本公告圖表比對與長文細節掃描'],
    ultraProtocol: '【直接浸泡＋自動化量變 (GBAA Ch.8)】把國中核心句型與時態練到零思考反射，閱讀題組先掃題目再回文定位證據句。',
    overkillExams: ['115-english', '114-english', '113-english']
  },
  {
    code: 'listening',
    name: '會考英語聽力（占 20%）',
    target: '21 題全對（守住 20% 滿分底盤）',
    jhSubjects: ['english'],
    coreSkills: ['辨識圖片、基本問答與言談理解三大題型', '播放前先瀏覽選項預測 5W1H 關鍵資訊', '精準捕捉轉折詞 but / however 與否定語氣'],
    ultraProtocol: '【真實原音直接實戰】直接使用 110–115 會考官方原音 MP3 演練，答錯必對照逐字稿定位連音或關鍵字盲點。',
    overkillExams: ['115-listening', '114-listening', '113-listening']
  },
  {
    code: 'math',
    name: '會考數學（選擇 85%＋非選 15%）',
    target: '選擇錯 1 題內＋非選 5–6 分（A++）',
    jhSubjects: ['math', 'computing'],
    coreSkills: ['代數／幾何／函數多表徵自由轉換與輔助線', '盒狀圖統計與古典機率樣本空間列舉', '非選 2 題嚴謹寫清假設、定理與推導步驟'],
    ultraProtocol: '【85% 甜蜜點＋交錯盲測＋2 分鐘自主破題】關掉章節標題做跨單元混考；遇壓軸題先自己畫圖嘗試 2 分鐘，絕不秒看詳解！',
    overkillExams: ['115-math', '114-math', '113-math']
  },
  {
    code: 'science',
    name: '會考自然（50 題探究）',
    target: '全卷錯 2 題以內（精熟 A++）',
    jhSubjects: ['physics', 'chemistry', 'biology', 'earth', 'technology', 'health', 'pe'],
    coreSkills: ['物化生地跨章實驗設計與單一操縱變因判別', '受力圖／電路圖／莫耳係數比／俯視天文簡圖', '圖表數據趨勢推論與粒子微觀模型解釋'],
    ultraProtocol: '【PARI 專家讀圖法＋變異練習 (GBAA Ch.4 & Ch.7)】每見實驗題必先鎖定操縱／應變／控制變因，四科交錯演練消除單科慣性。',
    overkillExams: ['115-science', '114-science', '113-science']
  },
  {
    code: 'social',
    name: '會考社會（54 題跨科）',
    target: '全卷錯 3 題以內（精熟 A++）',
    jhSubjects: ['history', 'geography', 'civics', 'home', 'scout'],
    coreSkills: ['歷史時空因果脈絡與一手史料立場辨析', '地理氣候圖七月定半球、等高線與區域產業', '公民現行法制（18 歲成年／國民法官）與市場供需'],
    ultraProtocol: '【信心校準＋跨科交錯特訓 (GBAA Ch.9)】答題前先標註信心度，優先針對「高信心卻答錯」的混淆概念進行反轉重學（Unlearning）。',
    overkillExams: ['115-social', '114-social', '113-social']
  }
];

// Verify all overkillExams exist in cap-bank.json
for (const b of gsatTopTierBlueprint) {
  for (const eid of b.overkillExams) {
    if (!validCapExamIds.has(eid)) {
      throw new Error(`Invalid CAP exam ${eid} in blueprint ${b.code}`);
    }
  }
}

const outContent = `// Auto-generated by scripts/build-ultralearning.mjs
// Synthesizes Scott H. Young's "Ultralearning" (9 Principles) & "Get Better at Anything" (See · Do · Feedback, 12 Maxims)
// across all 188 Junior High 108-Curriculum units -> Periodic Exams -> CAP 5A++ (國中教育會考頂標).

export const gsatTopTierBlueprint = ${JSON.stringify(gsatTopTierBlueprint, null, 2)};
export const capTopTierBlueprint = gsatTopTierBlueprint;

export const unitUltraData = ${JSON.stringify(unitUltraData, null, 2)};
`;

fs.writeFileSync('dist/ultralearning-data.js', outContent, 'utf8');
console.log(`✔ Generated dist/ultralearning-data.js for ${Object.keys(unitUltraData).length} units & ${gsatTopTierBlueprint.length} CAP tracks (${(outContent.length / 1024).toFixed(1)} KB).`);
