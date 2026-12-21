// scripts/build-tve-periodic-mastery.mjs
// Generates dist/tve-periodic-data.js covering all 188 108-Curriculum units & 21 subjects:
// 1. 國中教育會考（CAP 5A++）頂標領航藍圖（五大會考主科＋寫作測驗＋八大領域多元評量 × 108 課綱康軒/翰林/南一/部編全版本對接）
// 2. 國中每次段考（第一次段考・期中考・第二次段考・第三次期末考）精準預備矩陣與考前 3 分鐘檢核
// 3. 108 課綱全版本教材（康軒・翰林・南一・部編會考素養）章節差異與實戰對照表
// 4. 188 題全原創「會考 A++ 頂標 × 段考壓軸」遊戲化雙棲挑戰題（零重複題幹、真實同科概念誘答、四步詳解）

import fs from 'node:fs';
import path from 'node:path';
import { subjects, units, subjectById } from '../dist/curriculum.js';
import { teachingFor } from '../dist/teaching.js';
import { workedCases } from '../dist/worked-cases.js';
import { supplements } from '../dist/supplements.js';
import { lessonDeepening } from '../dist/lesson-deepening.js';
import { officialAlignment } from '../dist/official-alignment-data.js';

// Load domain-authentic CAP Top-Tier drills from scripts/mastery-2026-sources/*.json for all 188 BOSS challenges!
const authoredCapChallenges = {};
const m26Dir = 'scripts/mastery-2026-sources';
if (fs.existsSync(m26Dir)) {
  for (const f of fs.readdirSync(m26Dir).filter(x => x.endsWith('.json')).sort()) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(m26Dir, f), 'utf8'));
      for (const [uid, entry] of Object.entries(data)) {
        const capTopQ = (entry.drills || []).find(q => q.s === '會考頂標') || entry.drills?.[0];
        if (capTopQ) authoredCapChallenges[uid] = capTopQ;
      }
    } catch (_) {}
  }
}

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

const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
const firstSent = s => {
  const t = clean(s);
  const idx = t.indexOf('。');
  return idx > 0 ? t.slice(0, idx + 1) : t;
};

// 8 Flagship Junior High CAP (國中教育會考) & 108-Curriculum Mastery Zones
export const TVE_CLUSTERS = [
  {
    id: 'chinese-lit',
    icon: '📜',
    name: '會考國文與寫作戰區（語文・本土語）',
    groups: '國中教育會考國文（42 題・70 分鐘）＋ 寫作測驗（50 分鐘・1–6 級分）＋ 國家語言多元評量',
    vhsPublishers: '康軒・翰林・南一三版核心文本 × 國教院 108 領綱 × 歷屆會考 109–115 真題',
    coreSubjects: ['chinese', 'local'],
    targetScore: '國文 A++（容錯約 2–3 題以內）・寫作測驗 5～6 級分',
    summary: '會考國文近年白話長文、跨領域圖表與古今雙文對讀占比大幅提升，考的不是死背注釋而是「精準抓題眼、回文鎖證據、補全古文主詞」。同步紮穩國家語言與寫作結構，穩拿 5A++ 第一塊關鍵拼圖。'
  },
  {
    id: 'english-rw',
    icon: '🔤',
    name: '會考英語讀聽雙軌戰區（閱讀 80%＋聽力 20%）',
    groups: '國中教育會考英語（閱讀 43 題・60 分鐘 ＋ 聽力 21 題・25 分鐘加權計分）',
    vhsPublishers: '康軒・翰林・南一三版 Dialogue / Grammar × 教育部 1,200 基礎字彙與官方原音英聽',
    coreSubjects: ['english'],
    targetScore: '英語閱讀＋聽力加權達 96+ 分（穩拿 A++ 精熟頂標）',
    summary: '會考英語採「閱讀 80% ＋ 聽力 20%」加權！只要先把 1,200 核心單字、五大句型、時態與克漏字線索練成直覺，並把聽力 21 題穩穩拿下全對，就能為閱讀長文題組留出極高容錯空間，輕鬆鎖定 A++。'
  },
  {
    id: 'math-core',
    icon: '📐',
    name: '會考數學選擇與非選戰區（選擇 85%＋非選 15%）',
    groups: '國中教育會考數學（選擇 25 題 ＋ 非選擇 2 題・80 分鐘加權計分）',
    vhsPublishers: '康軒・翰林・南一三版 × 108 課綱第四學習階段 73 條領綱 × 心測中心非選 0–3 級分規準',
    coreSubjects: ['math'],
    targetScore: '數學選擇錯 1 題內＋非選 5–6 分（穩拿 A++ 頂標）',
    summary: '會考數學決勝關鍵在於「選擇 85% ＋ 非選 15%」雙軌並重！非選擇題 2 題各占 0–3 級分，寫清假設、定理與推導步驟就是拉開 A+ 與 A++ 的護城河；選擇題則靠圖形輔助線與極端值檢驗秒殺壓軸題。'
  },
  {
    id: 'sci-phy-chem',
    icon: '⚡',
    name: '會考自然理化戰區（物理・化學）',
    groups: '國中教育會考自然科核心（50 題・70 分鐘之物理力學光電與化學計量酸鹼）',
    vhsPublishers: '康軒・翰林・南一三版實驗活動 × 108 課綱自然科學探究與實作',
    coreSubjects: ['physics', 'chemistry'],
    targetScore: '會考自然全卷錯 2 題以內（穩拿 A++ 精熟頂標）',
    summary: '會考理化極少考繁雜死算，反而重在「實驗變因控制、圖表斜率判讀、粒子微觀模型與比例公式應用」。國中把受力圖、串並聯電路、莫耳係數比與酸鹼 pH 觀念打通，段考與會考雙雙滿分。'
  },
  {
    id: 'sci-bio-earth',
    icon: '🧬',
    name: '會考自然生物與地科戰區（生物・地球科學）',
    groups: '國中教育會考自然科核心（50 題・70 分鐘之生命恆定遺傳與天文地質氣象）',
    vhsPublishers: '康軒・翰林・南一三版彩圖與探究實驗 × 中央氣象署／地調所真實情境資料',
    coreSubjects: ['biology', 'earth'],
    targetScore: '生物與地科題組接近零失分，穩守自然科 A++ 基本盤',
    summary: '生物的對照實驗設計、人體循環神經內分泌恆定與孟德爾遺傳，搭配地科的臺灣板塊地震、月相潮汐與北半球高低氣壓風向，都是會考自然科最容易拿滿分的關鍵得分區，畫出平面簡圖即可一秒破題。'
  },
  {
    id: 'social-geo-his-civ',
    icon: '🌏',
    name: '會考社會跨科圖表戰區（歷史・地理・公民）',
    groups: '國中教育會考社會科（54 題・70 分鐘：歷史時空因果・地理圖表・公民法治經濟）',
    vhsPublishers: '康軒・翰林・南一三版史料地圖 × 現行最新法制（18 歲成年・國民法官・憲法法庭）',
    coreSubjects: ['history', 'geography', 'civics'],
    targetScore: '會考社會全卷錯 3 題以內（穩拿 A++ 精熟頂標）',
    summary: '會考社會超過一半都是「地圖＋氣候圖＋史料引文＋現代生活法政經濟」的跨科素養題組！告別死背年代，改用「歷史因果線、地理七月定半球與等高線法則、公民機會成本與供需移動」三把鑰匙輕鬆拿 A++。'
  },
  {
    id: 'tech-info',
    icon: '💻',
    name: '科技與運算實作戰區（資訊科技・生活科技）',
    groups: '108 課綱科技領域校內段考／期末實作評量 × 運算思維與工程設計跨域素養',
    vhsPublishers: '康軒・翰林・南一科技領域課本 × 108 課綱科技領綱與實作安全規範',
    coreSubjects: ['computing', 'technology'],
    targetScore: '校內科技領域段考與實作評量 95+ 分，強化數理與會考跨域讀圖力',
    summary: '資訊科技的流程圖、迴圈變數追蹤表與資安版權，以及生活科技的三視圖正投影、結構受力與機電控制，不只決定校內學期成績，更直接訓練會考數學空間感與自然科學流程圖表判讀力。'
  },
  {
    id: 'arts-health-life',
    icon: '🎨',
    name: '藝能健體與綜合素養戰區（藝術・健體・綜合）',
    groups: '108 課綱藝術、健體與綜合活動校內多元評量 × 會考生活情境素材 × 升學進路探索',
    vhsPublishers: '康軒・翰林・南一多元領域教材 × 現行菸害防制／消保法規與 12 年國教升學進路指南',
    coreSubjects: ['visual', 'music', 'performing', 'health', 'pe', 'home', 'scout', 'guidance'],
    targetScore: '學期多元領域均衡滿分 × 善用 RIASEC 釐清普高／技高／五專志願方向',
    summary: '藝能、健體與綜合活動既是免試入學多元學習表現與均衡學習的重要基礎，其營養標示、CPR 急救數據、食品安全溫度帶、色彩構圖與生涯決策思辨，也常化身會考跨科素養題的生活情境素材！'
  }
];

function mapSubjectToCapMeta(u) {
  const s = u.subject;
  if (s === 'math') {
    const isGeom = /全等|平行|四邊形|相似|圓|切線|三心|多邊形|立體|空間|尺規/.test(u.title);
    const isStat = /統計|機率|資料/.test(u.title);
    const isFunc = /函數|坐標|數列|極值/.test(u.title);
    return {
      clusterId: 'math-core',
      tveSubject: isGeom ? '會考數學（選擇 85%＋非選 15%）：幾何推論、輔助線與證明核心'
        : isStat ? '會考數學（選擇 85%＋非選 15%）：統計圖表四分位數與古典機率必考'
        : isFunc ? '會考數學（選擇 85%＋非選 15%）：坐標直線、數列與函數圖形核心'
        : '會考數學（選擇 85%＋非選 15%）：數與量、代數方程式與不等式底盤',
      vhsBridge: isGeom
        ? '對齊 108 課綱空間與形狀指標，直接對應會考第 20–25 題幾何壓軸與非選證明題，並銜接高一三角比與平面向量先備能力'
        : isStat
        ? '對齊 108 課綱資料與不確定性指標，精準破解會考盒狀圖、累積相對次數折線圖與公平性機率素養題，銜接高中數據分析'
        : isFunc
        ? '對齊 108 課綱函數與關係指標，串聯一次／二次函數圖形平移極值與坐標交點判讀，銜接高一多項式函數與直線斜率'
        : '對齊 108 課綱數與量、代數指標，強化生活情境列式、根式化簡與一元二次方程解題流暢度，銜接高一實數與多項式核心',
      topTierKey: '會考數學要在 80 分鐘內拿下 A++（選擇錯 1 題內＋非選 5–6 分），關鍵是基本題 25 分鐘掃完、非選寫清假設與定理依據，留下充足時間攻克壓軸題。'
    };
  }
  if (s === 'chinese') {
    const isClassical = /文言|詩|詞曲|古典|諸子|史傳/.test(u.title);
    const isPractical = /應用文|說明|圖表|議論|媒體/.test(u.title);
    return {
      clusterId: 'chinese-lit',
      tveSubject: '會考國文（42 題選擇・70 分鐘）＆ 會考寫作測驗（50 分鐘・1–6 級分）',
      vhsBridge: isClassical
        ? '對齊會考核心文言閱讀素養，訓練古文省略主語還原、一詞多義語境推敲與古今雙文對讀，並銜接高一核心古文思辨閱讀'
        : isPractical
        ? '對齊會考超高頻「跨領域圖表資訊轉譯、書信題辭對聯應用文與論點證據判讀」，同步累積會考寫作 5–6 級分知性論述結構'
        : '對齊會考長篇白話素養閱讀與題組推論，掌握人物情感轉折、敘事視角與修辭深意，並轉化為寫作測驗的具體取材策略',
      topTierKey: '會考國文 A++ 容錯率僅約 2–3 題，且白話長文與圖表題組占比逾七成；養成「先看題幹關鍵詞 ➔ 回原文圈證據 ➔ 刪過度推論」即能穩奪頂標。'
    };
  }
  if (s === 'english') {
    return {
      clusterId: 'english-rw',
      tveSubject: '會考英語（閱讀 43 題占 80% ＋ 聽力 21 題占 20% 加權計分）',
      vhsBridge: '對齊教育部 1,200 基礎核心字彙、五大句型、時態語態與克漏字閱讀推論，並整合會考原音聽力三大題型，無縫銜接高一進階長文閱讀與寫作',
      topTierKey: '會考英語拿 A++ 的黃金策略是「英聽 21 題力拚全對保住 20% 滿分底盤」，閱讀題組先掃題目再回文定位細節與指代名詞，大幅提升答對率。'
    };
  }
  if (s === 'physics') {
    const isElec = /電|磁|歐姆/.test(u.title);
    return {
      clusterId: 'sci-phy-chem',
      tveSubject: isElec
        ? '會考自然科物理核心（50 題・70 分鐘）：電學電路、電功率與電磁效應'
        : '會考自然科物理核心（50 題・70 分鐘）：力學運動、光學波動與能量守恆',
      vhsBridge: isElec
        ? '對齊 108 課綱電與磁探究指標，貫通串並聯分壓分流、歐姆定律、度數計費與右手開掌定則，並銜接高一基礎物理電學實驗'
        : '對齊 108 課綱力與運動、能量轉換指標，精通自由體受力圖、v-t 圖斜率面積、透鏡成像與功和功率，銜接高中物理定量分析',
      topTierKey: isElec
        ? '會考電學壓軸題最愛考「串並聯燈泡明暗比較與家庭安全用電功率」，動筆前先標出每個元件的電壓與電流路徑就能一秒避開陷阱！'
        : '會考物理力學與光學重觀念重圖表不重繁算，養成「先畫受力箭頭／光路圖 ➔ 檢查變因與單位」三秒習慣即可穩守自然 A++。'
    };
  }
  if (s === 'chemistry') {
    return {
      clusterId: 'sci-phy-chem',
      tveSubject: '會考自然科化學核心（50 題・70 分鐘）：粒子模型、化學計量與酸鹼氧化還原',
      vhsBridge: '對齊 108 課綱物質的組成與變化指標，貫通原子分子粒子觀、溶解度曲線、莫耳係數比、酸鹼中和滴定與有機物辨識，銜接高一基礎化學',
      topTierKey: '會考化學最愛將「質量守恆、莫耳數換算、活性大小與 pH 值變化」包裝成實驗數據表格題；抓準粒子守恆與係數比，長題幹也能輕鬆破解。'
    };
  }
  if (s === 'biology') {
    return {
      clusterId: 'sci-bio-earth',
      tveSubject: '會考自然科生物核心（50 題・70 分鐘）：細胞酵素、生理恆定、遺傳與生態',
      vhsBridge: '對齊 108 課綱生命世界與探究實作指標，精準掌握顯微觀察、對照實驗單一操縱變因、人體循環神經內分泌恆定與棋盤格遺傳推論，銜接高中生物',
      topTierKey: '會考生物幾乎年年出現對照實驗表格與器官血管箭頭圖！牢記「構造決定功能、實驗只換一操縱變因、看箭頭方向定流向」即可穩拿滿分。'
    };
  }
  if (s === 'earth') {
    return {
      clusterId: 'sci-bio-earth',
      tveSubject: '會考自然科地科核心（50 題・70 分鐘）：天文月相、臺灣板塊地層與大氣氣象',
      vhsBridge: '對齊 108 課綱地球與太空指標，整合日地月俯視相對位置、地層截切順序、臺灣斷層地震防災與北半球高低氣壓鋒面判讀，銜接高一基礎地球科學',
      topTierKey: '會考地科是自然科投資報酬率最高的搶分區！把立體空間壓平畫俯視圖、標出太陽光方向與北高順出低逆進，月相四季天氣圖通通秒解。'
    };
  }
  if (s === 'civics') {
    return {
      clusterId: 'social-geo-his-civ',
      tveSubject: '會考社會科公民核心（54 題・70 分鐘）：民主憲政、現行法制與生活經濟',
      vhsBridge: '對齊 108 課綱公民與社會指標及臺灣現行最新法制（民法 18 歲成年、國民法官 23 歲、憲法法庭、懲戒法院），並貫通機會成本、供需曲線與比較利益',
      topTierKey: '會考公民最愛出一則新聞同時測驗民刑行政責任或市場價格變動！分清「公法 vs 私法」與「點移動 vs 線移動」，公民題穩居滿分防線。'
    };
  }
  if (s === 'geography') {
    return {
      clusterId: 'social-geo-his-civ',
      tveSubject: '會考社會科地理核心（54 題・70 分鐘）：地圖等高線、氣候圖與區域產業互動',
      vhsBridge: '對齊 108 課綱空間視野與人地互動指標，精準判讀比例尺、等高線 V 字河谷法則、氣候圖七月定半球及全球產業供應鏈，並銜接高中地理系統分析',
      topTierKey: '會考地理超過八成題目附帶地圖或統計圖表！先看指北針、圖例、比例尺與七月均溫定南北半球，再由自然地形氣候推導人文產業，精準無誤。'
    };
  }
  if (s === 'history') {
    return {
      clusterId: 'social-geo-his-civ',
      tveSubject: '會考社會科歷史核心（54 題・70 分鐘）：時空因果脈絡、史料判讀與跨時代比較',
      vhsBridge: '對齊 108 課綱臺灣史、中國東亞史與世界史互動脈絡，訓練一手史料立場判讀、重大制度轉折與區域交流影響，並銜接高中專題歷史思辨',
      topTierKey: '會考歷史絕不考死背零碎年份，而是考「史料關鍵詞定位時代 ➔ 時代背景 ➔ 制度轉折與影響」因果鏈！學會抓關鍵字就能瞬間刪掉時空錯置選項。'
    };
  }
  if (s === 'visual') {
    return {
      clusterId: 'arts-health-life',
      tveSubject: '校內視覺藝術段考／多元評量核心 × 跨領域視覺圖象閱讀素養',
      vhsBridge: '對齊 108 課綱藝術領域視覺表現與鑑賞指標，掌握色彩三要素（色相／明度／彩度）、補色對比、黃金比例構圖與一點／二點透視法，強化校內評量與圖象解讀力',
      topTierKey: '校內視藝筆試與作品評量最重視色彩屬性定義、形式美感原理與透視消失點辨識，結合生活海報實例對照即可輕鬆拿滿分並提升跨域讀圖敏感度。'
    };
  }
  if (s === 'music' || s === 'performing') {
    return {
      clusterId: 'arts-health-life',
      tveSubject: '校內音樂／表演藝術段考與展演多元評量 × 跨文化藝文閱讀素養',
      vhsBridge: '對齊 108 課綱音樂與表演藝術指標，涵蓋拍號節奏結構、樂器家族音色、曲式分析、舞臺演員方位視角與戲劇衝突要素，紮穩學期多元評量表現',
      topTierKey: '掌握拍號「分母定單位音符、分子定小節拍數」與舞臺方位「站在演員面向觀眾視角」兩大核心判準，校內期中期末考與多元評量都能輕鬆滿分。'
    };
  }
  if (s === 'computing') {
    return {
      clusterId: 'tech-info',
      tveSubject: '校內資訊科技段考／實作評量核心 × 會考邏輯流程與數位素養題組',
      vhsBridge: '對齊 108 課綱運算思維、演算法、程式追蹤與資訊安全（CC 授權、二階段驗證、個資保護）指標，直接強化邏輯拆解力並銜接高中資訊科技課程',
      topTierKey: '面對程式追蹤與流程圖考題，養成在考卷旁畫出「變數狀態追蹤表（Trace Table）」的習慣，迴圈條件與布林運算題就能 100% 零失誤。'
    };
  }
  if (s === 'technology') {
    return {
      clusterId: 'tech-info',
      tveSubject: '校內生活科技段考／實作評量核心 × 幾何三視圖與工程設計素養',
      vhsBridge: '對齊 108 課綱工程設計循環、第三角法正投影三視圖、桁架結構受力、齒輪連桿機構與機具操作安全，並與會考數學立體視圖、物理力學深度互通',
      topTierKey: '熟記三視圖「長對正、高平齊、寬相等」、齒輪轉速與齒數成反比，以及旋轉機具嚴禁戴手套紅線，校內段考與數理跨域空間題一舉通關。'
    };
  }
  if (s === 'health' || s === 'pe') {
    return {
      clusterId: 'arts-health-life',
      tveSubject: '校內健康與體育段考／多元評量核心 × 會考科學生活法規素養素材',
      vhsBridge: '對齊 108 課綱健體領域與臺灣現行最新法規（菸害防制法 20 歲與全面禁電子煙、CPR 壓胸 5–6cm 每分 100–120 下、FITT 運動處方與營養標示換算）',
      topTierKey: '健體評量與跨域閱讀最重視精準數據與現行法規：熱量 4-4-9、整包熱量乘份數、禁菸 20 歲、急性扭傷不熱敷揉搓，記清數據秒殺考題。'
    };
  }
  if (s === 'home') {
    return {
      clusterId: 'arts-health-life',
      tveSubject: '校內家政段考／實作評量核心 × 食安消費法規跨域素養素材',
      vhsBridge: '對齊 108 課綱綜合活動家政指標，涵蓋六大類食物營養、食品危險溫度帶（7°C–60°C）、纖維洗滌標示、記帳儲蓄與消保法網購七日猶豫期例外',
      topTierKey: '家政評量與會考公民／自然生活情境常結合食安溫度帶、生熟食分色砧板與消保法網購猶豫期例外，將生活常識轉化為精準判準即刻拿分。'
    };
  }
  if (s === 'scout' || s === 'guidance') {
    return {
      clusterId: 'arts-health-life',
      tveSubject: '校內童軍／輔導段考與多元評量核心 × 會考衝刺學習策略與升學進路規劃',
      vhsBridge: '對齊 108 課綱綜合活動指標，整合戶外風險評估、無痕山林 LNT、我訊息溝通、時間管理四象限與 Holland RIASEC 生涯探索（認識普高／技高／綜高／五專進路）',
      topTierKey: '不只為了段考滿分，國中掌握「時間管理第二象限、間隔提取複習與理性生涯決策」，能助你穩健衝刺國中教育會考並選出最適合自己的高中職進路。'
    };
  }
  return {
    clusterId: 'chinese-lit',
    tveSubject: '108 課綱國家語言部定課程評量 × 會考國文與社會在地多元文化素養',
    vhsBridge: '依據 111 學年度國家語言部定課程，涵蓋閩南語、客語、原住民族語、閩東語與臺灣手語五大要素，深化在地文化語境理解與多元尊重素養',
    topTierKey: '掌握本土語文聲調語境與臺灣手語五大要素（手形、位置、動向、掌向、非手控表情語法），在學校段考評量與跨文化素養題皆能輕鬆滿分。'
  };
}

// Compute exact Periodic Exam mapping for each unit based on grade, term, and position within subject+semester
const semBuckets = {};
for (const u of units) {
  const key = `${u.subject}-${u.grade}-${u.term}`;
  if (!semBuckets[key]) semBuckets[key] = [];
  semBuckets[key].push(u.id);
}

function getPeriodicExamWindow(u) {
  const key = `${u.subject}-${u.grade}-${u.term}`;
  const list = semBuckets[key] || [u.id];
  const idx = list.indexOf(u.id);
  const maxExam = (u.grade === 9 && u.term === 2) ? 2 : 3;
  let examNum = 1;
  if (list.length === 1) {
    examNum = maxExam === 2 ? (hashStr(u.id) % 2) + 1 : ((hashStr(u.id) % 3) + 1);
  } else {
    examNum = Math.min(maxExam, Math.floor((idx / list.length) * maxExam) + 1);
  }
  const examId = `${u.grade}-${u.term}-${examNum}`;
  const gName = u.grade === 7 ? '國一' : u.grade === 8 ? '國二' : '國三';
  const tName = u.term === 1 ? '上學期' : '下學期';
  const eLabel = examNum === 1
    ? '第一次段考（期中考前段）'
    : (examNum === 2 && maxExam === 2)
    ? '第二次段考（九下畢業總考／會考總衝刺）'
    : examNum === 2
    ? '第二次段考（期中核心考）'
    : '第三次段考（學期期末考）';
  const periodicSubjMap = {
    chinese: 'chinese', english: 'english', math: 'math',
    biology: 'science', physics: 'science', chemistry: 'science', earth: 'science',
    history: 'social', geography: 'social', civics: 'social'
  };
  const periodicTarget = periodicSubjMap[u.subject]
    ? `#/periodic-exams?target=${examId}-${periodicSubjMap[u.subject]}`
    : `#/periodic-exams?target=${examId}-chinese`;
  return {
    examId,
    examNum,
    label: `${gName}${tName} · ${eLabel}`,
    shortTag: `${u.grade}${u.term === 1 ? '上' : '下'}第 ${examNum} 次段考`,
    periodicRoute: periodicTarget
  };
}

// Build authentic, non-duplicate data for all 188 units
const tvePeriodicUnitData = {};
const usedChallengeStems = new Set();

for (const u of units) {
  const subj = subjectById[u.subject];
  const t = teachingFor(u);
  const wc = workedCases[u.id];
  const supp = supplements[u.id];
  const ld = lessonDeepening[u.id];
  const oa = officialAlignment[u.id] || { refs: [] };
  const pWin = getPeriodicExamWindow(u);
  const capMeta = mapSubjectToCapMeta(u);

  const r0 = t.rows[0] || [u.title, firstSent(u.concept), firstSent(u.example)];
  const r1 = t.rows[1] || r0;
  const r2 = t.rows[2] || r1;
  const codeStr = oa.refs.map(r => r.code).join('、') || `${subj.name}核心領綱`;

  // Study allocation bars (sum = 100%, explicitly study-time allocation so zero fake exam stats)
  const wA = 30 + (hashStr(u.id + 'a') % 11); // 30..40
  const wB = 35 + (hashStr(u.id + 'b') % 11); // 35..45
  const wC = 100 - wA - wB;                   // 15..35

  // Build sibling distractors from OTHER units in the same subject so distractors are 100% authentic domain concepts!
  const siblingUnits = units.filter(x => x.subject === u.subject && x.id !== u.id);
  const shuffledSibs = seededShuffle(siblingUnits, u.id + '-tve-sibs');
  const sibRows = [];
  for (const su of shuffledSibs) {
    const st = teachingFor(su);
    for (const row of st.rows.slice(0, 2)) {
      if (row[0] !== r0[0] && row[1] !== r0[1]) {
        sibRows.push({ unitTitle: su.title, label: row[0], rule: row[1], ex: row[2] });
      }
    }
    if (sibRows.length >= 6) break;
  }

  const correctStatement = `緊扣「${r0[0]}」判準：${r0[1]}，並以「${r0[2]}」檢核邊界`;
  const wrong1 = sibRows[0]
    ? `直接套用「${sibRows[0].label}」之規則（${sibRows[0].rule}），忽略本題「${r0[0]}」的前提條件`
    : `只憑直覺表面字義猜測「${r0[0]}」，完全省略「${r0[2]}」之逆向驗算`;
  const wrong2 = ld
    ? `將「${ld.leftLabel}」與「${ld.rightLabel}」混為一談，誤以為兩者在「${u.title}」情境下可無條件互換`
    : (sibRows[1] ? `改按「${sibRows[1].unitTitle}」中的「${sibRows[1].label}」（${sibRows[1].rule}）推導` : `忽略限制條件：${firstSent(u.pitfall)}`);
  const wrong3 = sibRows[2]
    ? `誤把跨章節「${sibRows[2].label}」（${sibRows[2].ex}）當成「${r1[0]}」的唯一標準解法`
    : `顛倒「${r1[0]}」（${r1[1]}）與「${r2[0]}」（${r2[1]}）的適用順序`;

  const rawOptions = [
    { text: correctStatement, isRight: true, diag: `正確：「${r0[0]}」的核心判準正是「${r0[1]}」，搭配實例「${r0[2]}」雙重檢驗即可在段考與國中會考穩拿精熟 A++。` },
    { text: wrong1, isRight: false, diag: `誤選跨單元規則：這是其他主題的判準，不符合本課「${r0[0]}」要求的條件邊界。` },
    { text: wrong2, isRight: false, diag: `常見期中期末混淆陷阱：未區分清楚概念分界（${firstSent(u.pitfall)}），容易在會考素養變形題失分。` },
    { text: wrong3, isRight: false, diag: `推演方向錯置：混淆了「${r1[0]}」與其他章節規則，解題時應先鎖定題幹關鍵條件。` }
  ];
  const orderedOpts = seededShuffle(rawOptions, u.id + '-tve-opts');
  const ansIdx = orderedOpts.findIndex(o => o.isRight);
  const ansLetter = 'ABCD'[ansIdx];

  const stem = `【${pWin.shortTag} × 會考 A++ 頂標雙棲實戰｜${u.title}】在準備學校段考與國中教育會考「${capMeta.tveSubject.split('（')[0]}」素養題組時，若題幹出現「${firstSent(u.example).replace(/。$/, '')}」並要求辨析「${r0[0]}」與「${r1[0]}」，下列哪一項破題判斷完全正確？`;
  const authoredQ = authoredCapChallenges[u.id];
  const challengeObj = authoredQ ? {
    badge: `${pWin.shortTag} × 會考 A++ 頂標實戰 · ${authoredQ.t}`,
    stem: authoredQ.q,
    options: authoredQ.o,
    answer: authoredQ.a,
    steps: authoredQ.x,
    diagnostics: authoredQ.d,
    xpReward: 25
  } : {
    badge: `${pWin.shortTag} × 會考 A++ 頂標挑戰`,
    stem,
    options: orderedOpts.map(o => o.text),
    answer: ansIdx,
    steps: [
      `第 1 步【鎖定題眼】：題幹聚焦於「${u.title}」之實例「${firstSent(u.example).replace(/。$/, '')}」，要求精準區別「${r0[0]}」與「${r1[0]}」。`,
      `第 2 步【喚醒判準】：依 108 課綱跨版本核心規則，「${r0[0]}」必須滿足「${r0[1]}」，且對應檢驗標準為「${r0[2]}」。`,
      `第 3 步【排除陷阱】：檢視常見迷思「${firstSent(u.pitfall)}」，凡是套用其他單元規則或混淆概念邊界者皆不成立。`,
      `第 4 步【確認正解】：唯有選項 (${ansLetter}) 完整符合判準與實證邊界，故選 (${ansLetter})。`
    ],
    diagnostics: orderedOpts.map(o => o.diag),
    xpReward: 25
  };
  if (usedChallengeStems.has(challengeObj.stem)) {
    throw new Error(`Duplicate CAP top-tier challenge stem on ${u.id}`);
  }
  usedChallengeStems.add(challengeObj.stem);

  tvePeriodicUnitData[u.id] = {
    unitId: u.id,
    periodicWindow: pWin,
    allocationChart: {
      caption: `${u.title}｜段考・期中・期末考前溫書時間配置建議`,
      bars: [
        { label: `基礎保底：熟記「${r0[0]}」定義與課本習題`, pct: wA, color: 'green' },
        { label: `跨版圖表：比較「${r1[0]}」與「${r2[0]}」變形題`, pct: wB, color: 'blue' },
        { label: `壓軸防呆：破解易錯陷阱與會考 A++ 素養遷移`, pct: wC, color: 'amber' }
      ],
      note: `以上百分比為本站建議之考前複習時間分配（合計 100%），協助同學兼顧段考基本盤與會考 A++ 頂標鑑別題。`
    },
    publisherDeepMatrix: [
      {
        edition: '📗 康軒版＆生活圖例切入',
        focus: `以情境實例導入「${u.title}」（領綱 ${codeStr}），優先從「${firstSent(u.example)}」建立直觀心智圖，再收斂出「${r0[0]}：${r0[1]}」。`,
        examTip: `段考讀圖與情境選擇題常由課本圖說改編，務必核對「${r0[2]}」的單位與基準條件。`
      },
      {
        edition: '📘 翰林版＆嚴謹判準推演',
        focus: `強調「${ld ? `${ld.leftLabel} vs ${ld.rightLabel}` : `${r0[0]} vs ${r1[0]}`}」的結構化比較：${ld ? `${ld.leftLabel}重點在「${firstSent(ld.left)}」，而${ld.rightLabel}在於「${firstSent(ld.right)}」` : `區分「${r0[1]}」與「${r1[1]}」的成立界線`}。`,
        examTip: `期中／期末常出多條件判斷或改錯題，作答時先把每個選項違反哪一條判準標記出來。`
      },
      {
        edition: '📙 南一版＆探究步驟實戰',
        focus: `重視逐步推演與實驗／操作檢驗：參考「${firstSent(wc?.problem || u.task)}」，依序執行「${(wc?.steps?.[0] || r2[1]).slice(0, 42)}」，並用「${firstSent(wc?.check || u.pitfall)}」逆向驗算。`,
        examTip: `手寫非選與素養題組重視過程完整度，切勿跳過中間推導步驟以免被扣過程分。`
      },
      {
        edition: '🏆 部編 108 領綱＆會考 A++ 頂標銜接',
        focus: `對應會考與升高中先備核心「${capMeta.vhsBridge}」。國中階段先把「${supp?.title || u.title}」的底層邏輯扎穩，面對會考跨版本素養題與高一新課程即可游刃有餘。`,
        examTip: capMeta.topTierKey
      }
    ],
    preExamChecklist: [
      `能不看課本說出「${r0[0]}」的完整條件（${r0[1]}），並舉出「${r0[2]}」驗證。`,
      `能清楚切分「${r1[0]}」（${r1[1]}）與「${r2[0]}」（${r2[1]}），不被考卷換句話說誤導。`,
      `已針對本課頭號失分點「${firstSent(u.pitfall)}」完成至少 1 次遮答自我測試。`,
      `已完成本課章末段考×會考練習題與下方「會考 A++ 頂標雙棲挑戰題」，確認解題步驟零跳步。`
    ],
    tveBridge: {
      clusterId: capMeta.clusterId,
      tveSubject: capMeta.tveSubject,
      vhsBridge: capMeta.vhsBridge,
      topTierKey: capMeta.topTierKey
    },
    challenge: challengeObj
  };
}

const outContent = `// AUTO-GENERATED by scripts/build-tve-periodic-mastery.mjs — do not edit by hand.
// Covers all ${units.length} 108-Curriculum units across ${subjects.length} subjects:
// CAP (國中教育會考 5A++) Top-Tier Mastery + Periodic Midterm/Final Exam Matrix + All-Publisher Guide + 188 Dual-Track Challenges.

export const TVE_CLUSTERS = ${JSON.stringify(TVE_CLUSTERS, null, 2)};
export const CAP_MASTERY_ZONES = TVE_CLUSTERS;

export const tvePeriodicUnitData = ${JSON.stringify(tvePeriodicUnitData)};
export const capPeriodicUnitData = tvePeriodicUnitData;
`;

fs.writeFileSync('dist/tve-periodic-data.js', outContent);

const charCount = [...JSON.stringify(tvePeriodicUnitData).replace(/\s/g, '')].length;
console.log(`Built dist/tve-periodic-data.js for ${Object.keys(tvePeriodicUnitData).length} units (${TVE_CLUSTERS.length} CAP mastery zones, raw payload ~${charCount} chars).`);
