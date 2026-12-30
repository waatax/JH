// scripts/build-curriculum-notes.mjs
// Builds figure-led A4 study handouts (Web + PDF) AND
// Direct 141.4%-Enlarged A3 Portrait Editions (Web + PDF, 1:1 identical layout & pagination to A4).
// Covers: 188 curriculum chapters + 44 MOE/Junyi completeness supplements = 232 complete study notes
// across all 8 domains & 21 subjects, plus the CAP Question Patterns Guide (cap.html + cap-guide.pdf).
//
// Outputs:
// - Web Edition:
//   - dist/notes/index.html, dist/notes/cap.html
//   - dist/notes/chapters/<id>.html (232 A4 master web pages)
//   - dist/notes/a3/<id>.html (232 A3 large-print web pages)
// - A4 Portrait PDFs (260):
//   - dist/notes/pdf/<id>.pdf (232), semester-<g>-<t>.pdf (6), subject-<id>.pdf (21), cap-guide.pdf (1)
// - A3 Portrait PDFs (260 — directly enlarged √2× from A4 Portrait):
//   - dist/notes/pdf-a3/<id>.pdf (232), semester-<g>-<t>.pdf (6), subject-<id>.pdf (21), cap-guide.pdf (1)

import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { units, subjects, subjectById, unitById } from '../dist/curriculum.js';
import { officialAlignment, officialSources } from '../dist/official-alignment-data.js';
import { teachingTables } from '../dist/teaching.js';
import { workedCases } from '../dist/worked-cases.js';
import { supplements as extensions } from '../dist/supplements.js';
import { probes } from './cap-transfer.mjs';
import { reasoning } from './cap-reasoning.mjs';
import { figures, svgOf } from '../dist/figures/index.js';
import { getSubjectIconSVG } from '../dist/lesson-illustrations.js';
import { addedNotes } from './curriculum-note-supplements.mjs';
import { capGroups, capPatterns } from './cap-note-patterns.mjs';
import { capIndexUrl, capReferences, capYears } from './cap-note-sources.mjs';
import { launchChromePdfEngine } from './lib/chrome-cdp-pdf.mjs';

const root = fileURLToPath(new URL('../dist/notes/', import.meta.url));
const distDir = fileURLToPath(new URL('../dist/', import.meta.url));
const tmp = fileURLToPath(new URL('../tmp/pdfs/curriculum-notes/', import.meta.url));
const rootUrl = 'https://waatax.github.io/JH/';
const grades = { 7: '國一', 8: '國二', 9: '國三' };
const semesters = [7, 8, 9].flatMap(grade => [1, 2].map(term => ({
  grade, term, key: `${grade}-${term}`, label: `${grades[grade]}${term === 1 ? '上' : '下'}學期`,
})));
const general = { label: '教育部十二年國教課綱總綱', url: 'https://edu.law.moe.gov.tw/LawContent.aspx?id=GL002057' };
const learningGuideUrl = 'https://ies.ed.gov/ncee/WWC/PracticeGuide/1/Published';

// Load prep-mastery per-subject enrichment (capCount) and the deep-tutor explanations
const prepMasteryByUnit = new Map();
const deepByUnit = new Map();
for (const s of subjects) {
  const p = path.join(distDir, 'prep-mastery', `${s.id}.json`);
  if (fsSync.existsSync(p)) {
    const parsed = JSON.parse(fsSync.readFileSync(p, 'utf8'));
    for (const [uid, data] of Object.entries(parsed)) {
      prepMasteryByUnit.set(uid, data);
    }
  }
  for (const [uid, data] of Object.entries(JSON.parse(fsSync.readFileSync(path.join(distDir, 'deep-tutor', `${s.id}.json`), 'utf8')))) deepByUnit.set(uid, data);
}

// Map CAP exam patterns to chapters
const capPatternsByChapter = new Map();
for (const pat of capPatterns) {
  for (const cid of pat.chapterIds) {
    if (!capPatternsByChapter.has(cid)) capPatternsByChapter.set(cid, []);
    capPatternsByChapter.get(cid).push(pat);
  }
}

const guide = [
  ['先看圖', '每章從一張重新繪製的圖開始。圖上有 ①②③④，旁邊的文字用同樣的編號，一步一步帶你讀。'],
  ['再懂理由', '例題的左邊寫步驟，右邊說為什麼可以這樣做。不必背流程，也知道下一步從哪裡來。'],
  ['釐清想法', '把常見的誤會攤開來看，用反例和原因說清楚，並整理題目的線索適合哪一種方法。'],
  ['自己想一次', '遮住重點、寫下答案，再對照解答。隔幾天重做一次，比連續重讀更容易記住。'],
];

const research = [
  ['均一教育平台｜115 學年度上學期資源包', 'https://www.junyiacademy.org/event/115-1-semester-junyi-academy-courses/', '對照現行學期入口、三版單元脈絡與差異化教材路徑。'],
  ['均一教育平台｜七年級數學', 'https://www.junyiacademy.org/topics/math-7', '對照整數、指數、方程式、坐標、比例與統計編排。'],
  ['均一教育平台｜八年級數學', 'https://www.junyiacademy.org/topics/math-8', '對照乘法公式、多項式、平方根、畢氏定理、數列與幾何。'],
  ['均一教育平台｜九年級數學', 'https://www.junyiacademy.org/topics/math-9', '對照相似形、圓形、幾何證明、二次函數與統計機率。'],
  ['均一教育平台｜國中國語文核心課程', 'https://www.junyiacademy.org/course-compare/j-chinese', '對照字詞語法、文言白話選文與閱讀理解素養。'],
  ['均一教育平台｜國中英語', 'https://www.junyiacademy.org/topics/eng-junior', '依年級查找國中英語核心字彙、文法與聽讀練習。'],
  ['均一教育平台｜酷課雲自然與地理專區', 'https://www.junyiacademy.org/topics/cooc', '對照國中生物、理化、地科與地理之視覺化概念解說。'],
  ['均一教育平台｜國中歷史與社會', 'https://www.junyiacademy.org/course-compare/j-history', '對照臺灣史、東亞史、世界史時空脈絡與史料思辨。'],
  ['均一教育平台｜國中公民', 'https://www.junyiacademy.org/topics/middle-school-civics', '對照生活法律、政府體制、勞動權益與市場經濟。'],
  ['均一教育平台｜AI 與電腦科學專區', 'https://www.junyiacademy.org/course-compare/ai-cs', '對照模組化程式設計、資安倫理、生成式 AI 與半導體素養。'],
  ['國家教育研究院｜十二年國教課程綱要', 'https://www.naer.edu.tw/PageSyllabus?fid=52', '正式總綱、領綱與學習內容代碼之官方查核來源。'],
  [general.label, general.url, '核對國中第四學習階段八大領域與部定課程規範。'],
  ['教育部｜因材網（知識結構星空圖）', 'https://adl.edu.tw/', '對照國中各領域細分知識節點與補強診斷資源。'],
  ['教育部｜本土語言資源網', 'https://mhi.moe.edu.tw/', '依選習語別（台語、客語、族語、閩東語、手語）取得官方教材。'],
  ['國中教育會考｜官方歷屆試題', 'https://cap.rcpet.edu.tw/examination.html', '對照歷年會考正式題本、評量目標與素養命題趨勢。'],
  ['美國教育科學研究院｜學習實務指南', learningGuideUrl, '實證支持之主動提取、範例對照與間隔練習教學原則。'],
  ['Roediger & Karpicke (2006)｜提取練習效應', 'https://pubmed.ncbi.nlm.nih.gov/16507066/', '證實主動回想測驗顯著優於重複閱讀之長期記憶保留。'],
  ['Cepeda et al. (2006)｜間隔效應統合分析', 'https://pubmed.ncbi.nlm.nih.gov/16719566/', '為 1/3/7/14 天分階段複習提供認知心理學實證依據。'],
];

const subjectResources = {
  chinese: ['均一｜國中國語文課程', 'https://www.junyiacademy.org/course-compare/j-chinese'],
  english: ['均一｜國中英語專區', 'https://www.junyiacademy.org/topics/eng-junior'],
  history: ['均一｜國中歷史課程', 'https://www.junyiacademy.org/course-compare/j-history'],
  civics: ['均一｜國中公民專區', 'https://www.junyiacademy.org/topics/middle-school-civics'],
  computing: ['均一｜AI 與電腦科學', 'https://www.junyiacademy.org/course-compare/ai-cs'],
  technology: ['均一｜AI 與科技素養', 'https://www.junyiacademy.org/course-compare/ai-cs'],
  local: ['教育部｜本土語言資源網', 'https://mhi.moe.edu.tw/'],
  visual: ['教育部因材網｜藝術領域', 'https://adl.edu.tw/'],
  music: ['教育部因材網｜藝術領域', 'https://adl.edu.tw/'],
  performing: ['教育部因材網｜藝術領域', 'https://adl.edu.tw/'],
  health: ['教育部因材網｜健康與體育', 'https://adl.edu.tw/'],
  pe: ['教育部因材網｜健康與體育', 'https://adl.edu.tw/'],
  home: ['教育部因材網｜綜合活動', 'https://adl.edu.tw/'],
  scout: ['教育部因材網｜綜合活動', 'https://adl.edu.tw/'],
  guidance: ['教育部因材網｜綜合活動', 'https://adl.edu.tw/'],
};
for (const subject of ['biology', 'physics', 'chemistry', 'earth', 'geography']) {
  subjectResources[subject] = ['均一｜酷課雲學科專區', 'https://www.junyiacademy.org/topics/cooc'];
}

const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const fmt = value => esc(value)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\*\*/g, '')
  .replace(/`([^`]+)`/g, '<code class="supp-code">$1</code>');
const stripMd = value => String(value ?? '').replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
const link = (url, label) => `<a href="${esc(url)}"${url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>`;

// Build complete, richly enriched note objects for all 188 core units
const baseNotes = units.map(unit => {
  const alignment = officialAlignment[unit.id];
  const worked = workedCases[unit.id];
  return {
    id: unit.id, title: unit.title, subject: unit.subject, grade: unit.grade, term: unit.term, kind: 'chapter',
    sourceId: alignment.sourceId,
    refs: alignment.refs,
    core: unit.concept,
    points: (teachingTables[unit.id]?.rows || []).map(row => row.map(c => String(c).trim())),
    capCount: Number(prepMasteryByUnit.get(unit.id)?.capCount || 0),
    deep: deepByUnit.get(unit.id),
    capLinkedPatterns: capPatternsByChapter.get(unit.id) || [],
    example: worked.problem,
    steps: worked.steps,
    pitfall: unit.pitfall,
    questions: unit.questions,
    apply: unit.task,
    links: [unit.id],
  };
});

// Targeted factual calibrations
const revisedNotes = {
  'local-4': {
    points: [
      ['記下語境', '記錄誰在什麼情境使用這個詞、故事或歌謠。', '可記下學校或家庭中不同世代的說法與脈絡。'],
      ['保存來源', '記錄語別、教材名稱及頁次，使用他人的聲音或影像前先取得同意。', '用文字或口述皆可，依語別及教材調整。'],
      ['回饋與行動', '與老師或具該語別能力的人核對原意。', '加入一則問候、家庭用語或生活場景的練習。'],
    ],
  },
  'geography-13': {
    core: '由地形、氣候及海洋位置解讀大洋洲地景。澳洲內陸多乾燥，東岸山地影響區域氣候。紐西蘭有火山地熱與冰河地景。太平洋島嶼的火山島與低平珊瑚島面臨不同的環境條件。',
    points: [
      ['澳洲', '澳洲大部分內陸乾燥。地勢、環流與距海遠近會影響不同地區的氣候。', '判讀氣候圖時要分辨溫度、降雨量及降雨季節。'],
      ['紐西蘭', '北島有火山與地熱地形，南島有高山、冰河與峽灣。', '同一山脈兩側可因盛行風出現降雨差異。'],
      ['大洋洲島嶼', '火山島與珊瑚環礁的高度、地形和水源不同。', '低平環礁特別需要注意海岸淹水與淡水資源。'],
    ],
    example: '地圖上澳洲內陸比東岸乾燥。可以用什麼資料檢驗？',
    steps: ['在相近緯度選一處東岸和一處內陸測站。', '比對同時段月雨量與年雨量。', '參考地勢、距海和盛行風，說明可能的影響。'],
    pitfall: '澳洲的有袋類和單孔類特有比例高，但也有原生的胎盤類，例如蝙蝠和囓齒類。',
    resource: 'https://australian.museum/learn/animals/mammals/endemism-in-australian-mammals/',
    resourceName: '澳洲博物館｜澳洲哺乳類特有性',
  },
};
for (const note of baseNotes) Object.assign(note, revisedNotes[note.id]);

// Build complete note objects for all 44 MOE/Junyi curriculum supplements
const supplementNotes = addedNotes.map(note => ({
  ...note,
  kind: 'supplement',
  sourceId: note.sourceId ?? officialAlignment[note.links[0]].sourceId,
  refs: note.refs.map(([code, page, kind = '學習內容']) => ({ code, page, kind })),
  capCount: 0,
  capLinkedPatterns: capPatternsByChapter.get(note.id) || [],
  questions: [{ prompt: note.prompt, options: note.options || null, answer: null, explanation: note.answer }],
}));

const notes = [...baseNotes, ...supplementNotes].sort((a, b) =>
  a.grade - b.grade || a.term - b.term || subjects.indexOf(subjectById[a.subject]) - subjects.indexOf(subjectById[b.subject])
);
const noteById = new Map(notes.map(n => [n.id, n]));

const supplementsByUnit = new Map();
for (const note of supplementNotes) {
  for (const unitId of note.links) {
    if (!supplementsByUnit.has(unitId)) supplementsByUnit.set(unitId, []);
    supplementsByUnit.get(unitId).push(note);
  }
}

function getResource(note) {
  if (note.resource) return [note.resourceName, note.resource];
  if (note.subject === 'math') return [`均一｜${note.grade} 年級數學`, `https://www.junyiacademy.org/topics/math-${note.grade}`];
  return subjectResources[note.subject];
}

function layout(title, body, { prefix = './', cssFile = 'notes.css', printOnly = false, inlineCss = '' } = {}) {
  return `<!doctype html>
<html lang="zh-Hant-TW" data-theme="sage">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="知行學院國中講義：每章一張主圖、逐步讀圖、附理由的例題與自測解答，提供網頁、A4 與 A3 放大版 PDF。">
  <title>${esc(title)}｜知行學院重點筆記</title>
  ${inlineCss ? `<style>${inlineCss}</style>` : `<link rel="stylesheet" href="${prefix}${cssFile}">`}
  ${printOnly ? '' : `<script src="${prefix}notes.js" defer></script>`}
</head>
<body>
${body}
</body>
</html>\n`.replace(/[ \t]+$/gm, '');
}

function masthead(prefix) {
  return `<a class="skip screen-only" href="#main">跳到主要內容</a>
<header class="masthead screen-only"><nav class="shell" aria-label="重點筆記導覽">
  <a class="brand" href="${prefix}../"><span class="brand-dot">知</span><span>知行學院 · 講義</span></a>
  <a href="${prefix}index.html#catalog">章節目錄</a>
  <a href="${prefix}index.html#downloads">A4 / A3 整冊下載</a>
  <a href="${prefix}cap.html">會考題型總覽</a>
  <a href="${prefix}index.html#sources">參考資料</a>
  <button type="button" id="toggle-theme" class="theme-toggle-btn" hidden aria-label="切換閱讀主題">🌿 柔綠</button>
</nav></header>`;
}

// ============================================================================
// 講義本文：圖 → 讀圖步驟 → 重點 → 一步一步解題 → 想法釐清 → 選方法 → 自測
// ============================================================================
const CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const SUBS = { ...Object.fromEntries([...'0123456789'].map((c, i) => [c, '₀₁₂₃₄₅₆₇₈₉'[i]])) };
/** 只整理呈現方式（下標、箭頭、口號式標記），不改動內容。 */
const tidy = raw => stripMd(raw)
  .replace(/(?<=[A-Za-z])’(?=[A-Za-z]|\s|$)/g, "'")
  .replace(/([A-Za-zα-ωΔ])_([0-9]+)(?![A-Za-z])/g, (_, a, n) => a + [...n].map(c => SUBS[c]).join(''))
  .replace(/➔/g, '→').replace(/[⚡🔥💥]/gu, '')
  .replace(/！！+/g, '！').replace(/作功/g, '做功').replace(/^(?:結論|迷思)?破解[：:]\s*/, '');
/** 已有編號的步驟，去掉文字裡重複的「步驟一：」。 */
const step = raw => say(tidy(raw).replace(/^[【（(]?(?:第\s*[一二三四五六七八九十\d]+\s*步|步驟\s*[一二三四五六七八九十\d]+)[】）)]?\s*[：:、,，]?\s*/, '').replace(/^（([^（）]+)）\s*[：:]/, '$1：'));
const inner = raw => say(tidy(raw).replace(/「/g, '『').replace(/」/g, '』'));
const model = raw => { const t = tidy(raw).replace(/（.*$/, ''); return [...t].length <= 18 ? `<strong>${say(t)}</strong><br>` : ''; };
const say = value => esc(tidy(value)).replace(/([A-Za-zρτμ])_([\u4e00-\u9fffA-Za-z⊥∥]{1,4})(?![A-Za-z_])/g, '$1<sub>$2</sub>');

function figureBlock(note) {
  const f = figures[note.id];
  return `<section class="hn-figure">
    <h2>${esc(f.title)}</h2>
    <p class="hn-intro">${say(f.intro)}</p>
    <figure class="hn-plate">${svgOf(f)}</figure>
    <ol class="hn-guide" aria-label="照著編號讀圖">${f.guide.map(([t, d], i) => `<li><span class="hn-no" aria-hidden="true">${i + 1}</span><p><strong>${say(t)}</strong>　<span class="recall-target">${say(d)}</span></p></li>`).join('')}</ol>
    ${f.misread ? `<p class="hn-misread"><b>容易看成</b>${say(f.misread[0])}</p><p class="hn-misread is-right"><b>其實是</b>${say(f.misread[1])}</p>` : ''}
  </section>`;
}

const answerItem = (n, body) => `<li value="${n}">${body}</li>`;

function renderStudyNote(note, printOnly = false) {
  const subject = subjectById[note.subject];
  const source = note.sourceId === 'general' ? general : officialSources[note.sourceId];
  const semester = semesters.find(s => s.grade === note.grade && s.term === note.term);
  const resource = getResource(note);
  const related = supplementsByUnit.get(note.id) ?? [];
  const f = figures[note.id];
  const deep = note.deep;
  const cap = note.capLinkedPatterns?.[0] || null;
  let sec = 0;
  const h = (title, hint = '') => `<h2><span class="hn-sec">${CN[sec++]}</span>${title}${hint ? `<small>${hint}</small>` : ''}</h2>`;
  const figureHtml = figureBlock(note).replace(/<h2>(.*?)<\/h2>/, (_, t) => h(t, '先看圖，再照編號讀'));
  const [wProblem, ...wRest] = f.worked, wCheck = wRest.pop();
  const full = deep?.fadedLadder?.fullExample;
  const challenge = deep?.fadedLadder?.challenge;
  const extension = extensions[note.links[0]];
  const transfer = probes.filter(p => p.unit === note.id);
  const practiceFocus = {
    english: '英聽練習時先遮住逐字稿。第一遍記人物、場所和目的，再聽一次核對否定、改口與最後決定。例如原約三點，改口說 half an hour later，最後是三點半。用原音驗證，不靠選項中重複的單字。',
    chinese: '寫作時先把題目改寫成一句要回答的問題，選一個有轉折的場景，寫出行動與結果。例如先寫「我把票讓給他」，再交代做決定前的猶豫及事後的變化。回讀末段，檢查是否回答原題。',
    math: '非選題要讓讀者能重算。先定義未知數與單位，再寫關係式和理由，最後代回題目。若平方得到兩根，都要逐一檢查原式與情境限制，並說明捨去哪一根及原因。'
  }[note.subject];

  // 自測題與解答
  const qs = [], as = [];
  const add = (q, a) => { qs.push(`<li>${q}</li>`); as.push(answerItem(qs.length, a)); };
  const optionList = opts => `<ul class="options">${opts.map((o, i) => `<li>(${'ABCD'[i]}) ${say(o)}</li>`).join('')}</ul>`;
  add(say(f.ask[0]), say(f.ask[1]));
  for (const q of note.questions) {
    add(`${say(q.prompt)}${q.options ? optionList(q.options) : ''}`, `${q.options && Number.isInteger(q.answer) ? `<strong>(${'ABCD'[q.answer]})</strong>　` : ''}${say(q.explanation)}`);
  }
  if (note.kind === 'supplement' && note.points.length >= 2) {
    const [[a, meaningA, useA], [b, meaningB, useB]] = note.points;
    add(`<b class="task-kind">概念比較</b>用自己的話說明「${say(a)}」與「${say(b)}」，各舉一例，再說明例子如何對應概念。`,
      `<b>${say(a)}</b>　${say(meaningA)}　${say(useA)}<br><b>${say(b)}</b>　${say(meaningB)}　${say(useB)}`);
  }
  add(`<b class="task-kind">跨情境練習</b>${say(extension.task)}`, say(extension.answer));
  const bridge = deep?.fadedLadder?.completion;
  if (bridge) {
    add(`<b class="task-kind">接續推理</b>${say(bridge.problem)}<p class="cue"><b>已知推理　</b>${say(bridge.givenBefore)}</p>${say(bridge.blankPrompt)}${optionList(bridge.options)}`, `<strong>(${'ABCD'[bridge.answer]})</strong>　${say(bridge.explain)}`);
  }
  if (challenge) {
    add(`<b class="task-kind">獨立挑戰</b>${say(challenge.stem)}${optionList(challenge.options)}`, `<strong>(${'ABCD'[challenge.answer]})</strong>　${challenge.steps.map(step).join('')}${challenge.trapAlert ? `<br><span class="quiet">留意：${say(challenge.trapAlert)}</span>` : ''}`);
  }
  for (const pattern of note.capLinkedPatterns) {
    add(`<b class="task-kind">會考變式</b>${say(pattern.prompt)}`,
      `<strong>${say(pattern.title)}</strong>　${say(pattern.answer)}<br>判斷線索：${say(pattern.clue)}<br>易錯處：${say(pattern.trap)}`);
  }

  return `<article class="note" data-note-id="${esc(note.id)}" data-domain="${esc(subject.domain)}">
  <header class="note-head">
    <div class="note-head-text">
      <p class="metadata">${esc(subject.name)}　${semester.label}${note.kind === 'supplement' ? '　課綱補強' : ''}${note.capCount > 0 ? `　近七年會考 ${note.capCount} 題` : ''}</p>
      <h1>${esc(note.title)}</h1>
      <p class="core">${say(note.core)}</p>
    </div>
    <div class="note-head-icon">${getSubjectIconSVG(note.subject, 52)}</div>
  </header>

  ${figureHtml}

  <section class="hn-worked">
    ${h('看著圖，解一題')}
    <p class="hn-problem">${say(wProblem)}</p>
    <ol class="steps">${wRest.map(s => `<li><span class="recall-target">${say(s)}</span></li>`).join('')}</ol>
    <p class="hn-check"><b>回頭檢查</b>${say(wCheck)}</p>
  </section>

  <section>
    ${h('重點整理', '規則、意思與例子')}
    <table class="note-table">
      <thead><tr><th style="width:20%">項目</th><th style="width:44%">規則與意思</th><th>例子</th></tr></thead>
      <tbody>${note.points.map(([term, meaning, use]) => `<tr><th scope="row">${say(term)}</th><td><span class="recall-target">${say(meaning)}</span></td><td>${say(use)}</td></tr>`).join('')}</tbody>
    </table>
  </section>

  <section>
    ${h('示範與推理', full ? '左邊寫步驟，右邊說理由' : '一步一步寫出理由')}
    ${full ? `<p class="hn-problem">${say(full.problem)}</p>
    <table class="note-table hn-steps">
      <thead><tr><th style="width:52%">步驟</th><th>為什麼可以這樣做</th></tr></thead>
      <tbody>${full.steps.map((s, i) => `<tr><td><b class="hn-step-no">${i + 1}</b>${step(s.step)}</td><td><span class="recall-target">${say(s.why)}</span></td></tr>`).join('')}</tbody>
    </table>
    ${full.takeaway ? `<p class="hn-check"><b>帶走一句</b>${say(full.takeaway)}</p>` : ''}`
    : `<p class="hn-problem">${say(note.example)}</p>
    <ol class="steps">${note.steps.map(s => `<li><span class="recall-target">${say(s)}</span></li>`).join('')}</ol>`}
  </section>

  <section class="hn-myths">
    ${h(deep ? '常見的想法，哪裡不對' : '容易弄錯的地方')}
    ${deep ? deep.refutations.map(r => `<div class="hn-myth"><h3>${inner(r.myth)}</h3><p>${say(r.counterexample)}</p><p class="hn-why"><b>原因</b>${say(r.mechanism)}</p></div>`).join('') : ''}
    <p class="hn-reminder"><b>本章提醒</b>${say(note.pitfall)}</p>
  </section>

  ${deep ? `<section>
    ${h('遇到題目，怎麼選方法', '從題目的線索開始')}
    <table class="note-table hn-choose">
      <thead><tr><th style="width:27%">題目這樣說</th><th style="width:43%">可以這樣做</th><th>別和什麼弄混</th></tr></thead>
      <tbody>${deep.decisionTree.map(d => `<tr><th scope="row">${say(d.trigger)}</th><td>${model(d.model)}${say(d.steps)}</td><td>${say(d.distinguish)}</td></tr>`).join('')}</tbody>
    </table>
  </section>` : cap ? `<section>
    ${h('遇到題目，怎麼選方法', esc(cap.title))}
    <p><b>題目的線索</b>　${say(cap.clue)}</p>
    <ol class="steps">${cap.steps.map(s => `<li>${say(s)}</li>`).join('')}</ol>
  </section>` : ''}

  <section class="transfer" id="transfer">
    ${h(note.kind === 'supplement' ? '連回主題，換情境思考' : '延伸知識與應用', '讀完後，試著說明適用條件')}
    <h3>${say(extension.title)}</h3>
    <ol class="steps">${extension.points.map(t => `<li>${say(t)}</li>`).join('')}</ol>
    ${transfer.map(p => `<div class="hn-myth"><h3>${p.year} 年會考・第 ${p.no} 題｜${esc(p.cues[0])}</h3><p>${say(p.rule)}</p><p class="hn-why"><b>推論</b><span class="recall-target">${say(p.reason)}</span></p></div>`).join('')}
    ${practiceFocus ? `<p class="hn-check"><b>換一種考法</b>${practiceFocus}</p>` : ''}
    ${printOnly ? '' : reasoning.filter(x=>x.unit===note.id).map(x=>{
      const [year,subject,no]=x.id.split('-');
      return `<details class="hn-check"><summary>${year} 年第 ${no} 題・${x.pick?'試著推論':'補充知識'}　${link('../../downloads/cap/'+year+'-'+subject+'.pdf','查看原卷')}</summary><p>${say(x.reason)}</p></details>`;
    }).join('')}
    ${printOnly ? '' : '<p class="screen-only"><a href="../seven-years.html">七年會考檢測</a>　<a href="../seven-years.pdf">下載五科 35 題推理與補充講義</a></p>'}
  </section>
  <section class="recall-section" id="cap-prep">
    ${h('闔上筆記，試著回想', '先寫，再看解答')}
    <ol class="questions">${qs.join('')}${note.apply ? `<li>${say(note.apply)}<span class="quiet">（開放題，寫完請說明用了哪一條重點）</span></li>` : ''}</ol>
    <div class="writing-lines" aria-hidden="true"><span></span><span></span><span></span></div>
    <div class="sr-bar">
      <span>隔幾天再想一次，記得更久 <small class="quiet screen-only" id="sr-status"></small></span>
      <div class="sr-checks screen-only" role="group" aria-label="間隔複習紀錄">
        ${[['d1', '第 1 天'], ['d3', '第 3 天'], ['d7', '第 7 天'], ['d14', '第 14 天']].map(([k, t]) => `<label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="${k}"> ${t}</label>`).join('')}
      </div>
      <div class="sr-print-boxes" aria-hidden="true"><span>□ 第 1 天</span><span>□ 第 3 天</span><span>□ 第 7 天</span><span>□ 第 14 天</span></div>
    </div>
    <details class="answer-panel"${printOnly ? ' open' : ''}>
      <summary>參考解答</summary>
      <ol class="answer-body">${as.join('')}</ol>
    </details>
  </section>

  <footer>
    <p>課綱依據　${link(source.url, source.label)}${note.refs.length ? `　${note.refs.map(ref => link(`${source.url}#page=${ref.page}`, `${ref.code}（第 ${ref.page} 頁）`)).join('、')}` : ''}</p>
    <p>延伸閱讀　${resource ? link(resource[1], resource[0]) : link(general.url, general.label)}${printOnly ? `　${link(`${rootUrl}notes/chapters/${note.id}.html`, '本章線上版')}` : ''}</p>
    ${printOnly ? '' : `<p class="note-links screen-only">互動課程　${note.links.map(id => link(`../../#/lesson/${id}`, unitById[id].title)).join('、')}${related.length ? `<br>相關補強　${related.map(item => link(`./${item.id}.html`, item.title)).join('、')}` : ''}</p>`}
  </footer>
</article>`;
}

// ============================================================================
// CAP QUESTION PATTERNS GUIDE (cap.html + cap-guide.pdf A4 & A3)
// ============================================================================
function renderCapCard(pattern, { prefix = './', printOnly = false } = {}) {
  const items = pattern.refs.map(id => capReferences.get(id)).filter(Boolean);
  const sourceRoot = printOnly ? rootUrl : '../';
  const refsHtml = items.map(ref =>
    `<li>${link(`${sourceRoot}${ref.pdf}#page=${ref.page}`, `${ref.title}｜PDF 第 ${ref.page} 頁`)}${!printOnly && ref.analysis ? ` · ${link(sourceRoot + ref.analysis, '官方分析')}` : ''}${!printOnly && ref.practice ? ` · ${link(sourceRoot + ref.practice, ref.hasDetailedDerivation ? '練習與本站解析' : '線上作答')}` : ''}</li>`
  ).join('');
  const chapterLinks = pattern.chapterIds
    .map(id => noteById.get(id))
    .filter(Boolean)
    .map(n => link(`${prefix}chapters/${n.id}.html#cap-prep`, n.title))
    .join('、');

  return `<section class="cap-card" id="${esc(pattern.id)}">
  <p class="metadata">${esc(capGroups[pattern.group])}</p>
  <h3>${esc(pattern.title)}</h3>
  <p><strong>看到什麼</strong>　${esc(pattern.clue)}</p>
  <ol class="steps">${pattern.steps.map(st => `<li>${esc(st)}</li>`).join('')}</ol>
  <p class="pitfall"><strong>易錯辨識</strong>　${esc(pattern.trap)}</p>
  <p class="cap-question"><strong>原創變式</strong>　${esc(pattern.prompt)}</p>
  <details class="answer-panel cap-answer"${printOnly ? ' open' : ''}>
    <summary>查看變式解答</summary>
    <div class="answer-body"><p>${esc(pattern.answer)}</p></div>
  </details>
  <div class="cap-sources"><strong>歷屆考法參照</strong><ul>${refsHtml}</ul></div>
  ${!printOnly && chapterLinks ? `<p class="cap-sources"><strong>回章節讀觀念</strong>　${chapterLinks}</p>` : ''}
</section>`;
}

function capPage() {
  const entries = Object.entries(capGroups);
  const linkedChapterCount = capPatternsByChapter.size;
  return layout('歷屆會考題型與變式演練', `${masthead('./')}
<main id="main" class="shell cap-guide">
  <header class="intro">
    <p class="overline">民國 109–115 年國中教育會考</p>
    <h1>歷屆會考題型與變式演練</h1>
    <p class="lede">先找題幹線索，確認出手條件，自己做一道變式，再回正式題本驗證會不會遷移。</p>
    <p class="metadata">${capPatterns.length} 種練法 · ${linkedChapterCount} 份章節筆記已連結 · ${capReferences.size} 筆正式試題參照</p>
    <div class="actions cap-intro-actions">
      <a class="button" download href="./pdf/cap-guide.pdf">下載 A4 PDF</a>
      <a class="button outline" download href="./pdf-a3/cap-guide.pdf">下載 A3 PDF</a>
      <a class="button outline" href="#papers">依年份找題本與答案</a>
    </div>
    <p class="quiet">參照為代表題目及寫作題本。解題步驟、變式與答法由本站編寫，依題本的完整題組、圖表和錄音作答。</p>
  </header>
  <nav class="actions group-nav" aria-label="依考科跳到題型">${entries.map(([id, title]) => `<a href="#group-${id}">${esc(title)}</a>`).join('')}</nav>
  ${entries.map(([id, title]) => `<section class="cap-group" id="group-${id}"><h2>${esc(title)}</h2>${capPatterns.filter(p => p.group === id).map(p => renderCapCard(p, { prefix: './', printOnly: false })).join('\n')}</section>`).join('\n')}
  <section class="source-list" id="papers">
    <h2>正式題本、參考答案與試題說明</h2>
    <p class="quiet">以下連結對應本站收錄之官方會考題本與 ${link(capIndexUrl, '心測中心歷屆試題總覽')}。</p>
    <ul>${capYears.map(y => `<li><strong>${y.year} 年會考：</strong>${y.items.map(f => link(`../${f.pdf}`, f.label)).join(' · ')} · ${link(`../${y.answers}`, '參考答案')} · ${link(`../${y.notes}`, '試題說明')}</li>`).join('')}</ul>
  </section>
</main>
<footer class="site-footer shell">知行學院｜民國 109–115 年國中教育會考題型與變式演練</footer>`, { prefix: './', cssFile: 'notes.css' });
}

function renderCapGuidePrintHtml() {
  const entries = Object.entries(capGroups);
  return `<main class="cap-guide">${entries.map(([id, title]) =>
    `<section class="cap-group"><h2>知行學院 · 歷屆會考題型與變式演練｜${esc(title)}</h2>${capPatterns.filter(p => p.group === id).map(p => renderCapCard(p, { prefix: './', printOnly: true })).join('\n')}</section>`
  ).join('\n')}</main>`;
}

// ============================================================================
// WEB PAGES: A4 CHAPTER PAGE, A3 ENLARGED CHAPTER PAGE, AND CATALOG INDEX
// ============================================================================
function a4ChapterPage(note) {
  const prefix = '../';
  const sameSubject = notes.filter(n => n.subject === note.subject);
  const idx = sameSubject.findIndex(n => n.id === note.id);
  const prev = idx > 0 ? sameSubject[idx - 1] : null;
  const next = idx >= 0 && idx < sameSubject.length - 1 ? sameSubject[idx + 1] : null;
  const subject = subjectById[note.subject];

  return layout(`${note.title}講義`, `${masthead(prefix)}
<main id="main" class="shell note-shell">
  <div class="note-toolbar screen-only">
    <div class="actions">
      <a class="button" download href="../pdf/${note.id}.pdf">下載 A4 PDF</a>
      <a class="button outline" href="../a3/${note.id}.html">看 A3 放大版</a>
      <a class="button outline" download href="../pdf-a3/${note.id}.pdf">下載 A3 PDF</a>
      <button class="button outline" type="button" id="toggle-recall" aria-pressed="false" hidden>遮住重點</button>
      <button class="button outline" type="button" id="print-note" hidden>列印</button>
    </div>
    <a href="../index.html?subject=${note.subject}#catalog" class="quiet">← 回${esc(subject.name)}目錄</a>
  </div>
  ${renderStudyNote(note, false)}
  <nav class="chapter-seq-nav screen-only" aria-label="同科目上下章導覽">
    ${prev ? `<a class="button outline" href="./${prev.id}.html">← 上一章：${esc(prev.title)}</a>` : '<span></span>'}
    <a class="quiet" href="../index.html?subject=${note.subject}#catalog">共 ${sameSubject.length} 章 · 第 ${idx + 1} 章</a>
    ${next ? `<a class="button outline" href="./${next.id}.html">下一章：${esc(next.title)} →</a>` : '<span></span>'}
  </nav>
</main>`, { prefix, cssFile: 'notes.css' });
}

function a3ChapterPage(note) {
  const prefix = '../';
  const sameSubject = notes.filter(n => n.subject === note.subject);
  const idx = sameSubject.findIndex(n => n.id === note.id);
  const prev = idx > 0 ? sameSubject[idx - 1] : null;
  const next = idx >= 0 && idx < sameSubject.length - 1 ? sameSubject[idx + 1] : null;
  const subject = subjectById[note.subject];

  return layout(`${note.title}講義（A3 放大版）`, `${masthead(prefix)}
<main id="main" class="a3-shell">
  <div class="note-toolbar screen-only">
    <div class="actions">
      <a class="button" download href="../pdf-a3/${note.id}.pdf">下載 A3 PDF</a>
      <a class="button outline" href="../chapters/${note.id}.html">看 A4 版</a>
      <a class="button outline" download href="../pdf/${note.id}.pdf">下載 A4 PDF</a>
      <button class="button outline" type="button" id="toggle-recall" aria-pressed="false" hidden>遮住重點</button>
      <button class="button outline" type="button" id="print-note" hidden>列印</button>
    </div>
    <a href="../index.html?subject=${note.subject}#catalog" class="quiet">← 回${esc(subject.name)}目錄</a>
  </div>
  ${renderStudyNote(note, false)}
  <nav class="chapter-seq-nav screen-only" aria-label="同科目 A3 上下章導覽">
    ${prev ? `<a class="button outline" href="./${prev.id}.html">← 上一章 A3：${esc(prev.title)}</a>` : '<span></span>'}
    <a class="quiet" href="../index.html?subject=${note.subject}#catalog">共 ${sameSubject.length} 章 · 第 ${idx + 1} 章</a>
    ${next ? `<a class="button outline" href="./${next.id}.html">下一章 A3：${esc(next.title)} →</a>` : '<span></span>'}
  </nav>
</main>`, { prefix, cssFile: 'notes-a3.css' });
}

function renderRow(note) {
  const subject = subjectById[note.subject];
  const search = [note.id, note.title, subject.name, subject.domain, ...note.refs.map(ref => ref.code)]
    .join(' ').normalize('NFKC').toLowerCase();
  return `<li class="list-row" data-id="${note.id}" data-subject="${note.subject}" data-term="${note.grade}-${note.term}" data-kind="${note.kind}" data-search="${esc(search)}">
    <span class="quiet">${esc(subject.name)}${note.kind === 'supplement' ? ' · 補強' : ''}</span>
    <a class="row-title" href="./chapters/${note.id}.html">${esc(note.title)}</a>
    <span class="row-sr-badge">未開始</span>
    <div class="actions" style="gap:.35rem;">
      <a class="button outline" aria-label="開啟${esc(note.title)} A3 放大版網頁" href="./a3/${note.id}.html">A3 網頁</a>
      <a class="button outline" aria-label="下載${esc(note.title)} A4 講義 PDF" href="./pdf/${note.id}.pdf" download>A4 PDF</a>
      <a class="button" aria-label="下載${esc(note.title)} A3 放大版 PDF" href="./pdf-a3/${note.id}.pdf" download>A3 PDF</a>
    </div>
  </li>`;
}

function indexPage() {
  return layout('國中各科講義', `${masthead('./')}
<main id="main" class="shell">
  <header class="intro">
    <h1>國中各科講義</h1>
    <p><a href="./seven-years.html">109–115 年會考檢測結果與逐題補強索引</a></p>
    <p class="lede">${baseNotes.length} 章課程和 ${addedNotes.length} 份課綱補強，每份都從一張圖講起，接著說明重點、示範解題、釐清常見的誤會，最後留給你自己回想。A3 版內容相同，字放大 1.41 倍，適合張貼或在旁邊寫筆記。</p>
    <p class="progress-pill" id="notes-progress-pill" hidden></p>
    <dl class="study-guide">${guide.map(([label, body]) => `<div><dt>${esc(label)}</dt><dd>${esc(body)}</dd></div>`).join('')}</dl>
    <p class="quiet">回想與間隔複習的安排，參考${link(learningGuideUrl, '美國教育科學研究院的學習實務指南')}。</p>
  </header>

  <section class="packs-grid" id="downloads" aria-labelledby="downloads-title">
    <div class="pack-card">
      <h2 id="downloads-title">依學期下載</h2>
      <div class="actions" style="margin-top:.7rem;">
        <strong class="quiet" style="min-width:6.2rem;">A4</strong>
        ${semesters.map(s => `<a class="button outline" download href="./pdf/semester-${s.key}.pdf">${s.label}</a>`).join('')}
      </div>
      <div class="actions" style="margin-top:.55rem;">
        <strong class="quiet" style="min-width:6.2rem;">A3 放大</strong>
        ${semesters.map(s => `<a class="button" download href="./pdf-a3/semester-${s.key}.pdf">${s.label}</a>`).join('')}
      </div>
      <div class="actions" style="margin-top:.65rem;padding-top:.65rem;border-top:1px dashed var(--line);">
        <strong class="quiet" style="min-width:6.2rem;">會考題型</strong>
        <a class="button outline" href="./cap.html">線上閱讀</a>
        <a class="button outline" download href="./pdf/cap-guide.pdf">A4 PDF</a>
        <a class="button" download href="./pdf-a3/cap-guide.pdf">A3 PDF</a>
      </div>
    </div>

    <div class="pack-card">
      <h2>依科目下載</h2>
      <div class="subject-pack-grid">
        ${subjects.map(s => {
          const cnt = notes.filter(n => n.subject === s.id).length;
          return `<div class="subject-pack-link" style="flex-direction:column;align-items:stretch;gap:.4rem;">
            <div style="display:flex;align-items:center;gap:.5rem;">
              ${getSubjectIconSVG(s.id, 30)}
              <span class="subject-pack-meta"><strong>${esc(s.name)}</strong><small>共 ${cnt} 章</small></span>
            </div>
            <div class="actions" style="gap:.35rem;">
              <a class="button outline" style="flex:1;min-height:1.95rem;padding:.2rem .4rem;font-size:.78rem;" download href="./pdf/subject-${s.id}.pdf">A4</a>
              <a class="button" style="flex:1;min-height:1.95rem;padding:.2rem .4rem;font-size:.78rem;" download href="./pdf-a3/subject-${s.id}.pdf">A3</a>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </section>

  <section class="catalog" id="catalog" aria-labelledby="catalog-title">
    <h2 id="catalog-title">找章節</h2>
    <form id="note-filters" aria-label="筆記篩選" hidden>
      <div class="filters">
        <div class="filter-field"><label for="filter-query">關鍵字搜尋</label><input id="filter-query" type="search" name="query" maxlength="100" placeholder="輸入章節、觀念、科目或課綱代碼（如 Eb-IV-2）"></div>
        <div class="filter-field"><label for="filter-subject">科目</label><select id="filter-subject" name="subject"><option value="">全部 21 科目</option>${subjects.map(subject => `<option value="${subject.id}">${esc(subject.name)}</option>`).join('')}</select></div>
        <div class="filter-field"><label for="filter-term">學期</label><select id="filter-term" name="term"><option value="">全部六學期</option>${semesters.map(s => `<option value="${s.key}">${s.label}</option>`).join('')}</select></div>
        <div class="filter-field"><label for="filter-kind">類型</label><select id="filter-kind" name="kind"><option value="">全部類型</option><option value="chapter">核心章節（${baseNotes.length}）</option><option value="supplement">課綱補強（${addedNotes.length}）</option></select></div>
      </div>
      <div class="filter-footer">
        <div class="actions">
          <p class="quiet" id="note-count" role="status">共 ${notes.length} 章</p>
          <label class="filter-toggle"><input type="checkbox" id="filter-unreviewed"> 只看還沒複習完的</label>
        </div>
        <button class="clear" type="reset">清除篩選</button>
      </div>
    </form>
    <p id="no-notes" hidden>沒有符合條件的章節。請換用較短關鍵字或按「清除篩選」。</p>
    ${semesters.map((s, i) => {
      const rows = notes.filter(note => note.grade === s.grade && note.term === s.term);
      return `<details class="group"${i === 0 ? ' open' : ''}><summary><span>${s.label}</span><span class="quiet">${rows.length} 章</span></summary><ul>${rows.map(renderRow).join('\n')}</ul></details>`;
    }).join('\n')}
  </section>

  <section class="source-list" id="sources" aria-labelledby="sources-title">
    <h2 id="sources-title">參考資料</h2>
    <p class="quiet">每份講義的頁尾都附有課綱的頁碼連結，可以直接查對原文。</p>
    <ul>${research.map(([name, url, use]) => `<li>${link(url, name)}：${esc(use)}</li>`).join('')}</ul>
  </section>
</main>
<footer class="site-footer shell">知行學院｜國中各科講義，可自由下載列印</footer>`);
}

// ============================================================================
// 1. ALWAYS BUILD COMPLETE WEB EDITIONS (index + cap + 232 A4 + 232 A3 HTML)
// ============================================================================
await fs.mkdir(path.join(root, 'chapters'), { recursive: true });
await fs.mkdir(path.join(root, 'a3'), { recursive: true });
await fs.writeFile(path.join(root, 'index.html'), indexPage());
await fs.writeFile(path.join(root, 'cap.html'), capPage());
await Promise.all(notes.flatMap(note => [
  fs.writeFile(path.join(root, 'chapters', `${note.id}.html`), a4ChapterPage(note)),
  fs.writeFile(path.join(root, 'a3', `${note.id}.html`), a3ChapterPage(note)),
]));

// ============================================================================
// 2. BUILD PDFs WHEN --pdf IS PASSED (A4 Master + Exact √2-Enlarged A3 Portrait)
// ============================================================================
if (process.argv.includes('--pdf')) {
  const sampleOnly = process.argv.includes('--sample');
  const a4Only = process.argv.includes('--a4-only');
  const a3Only = process.argv.includes('--a3-only');
  const resumeMode = process.argv.includes('--resume');
  const doA4 = !a3Only;
  const doA3 = !a4Only;

  await fs.mkdir(path.join(root, 'pdf'), { recursive: true });
  await fs.mkdir(path.join(root, 'pdf-a3'), { recursive: true });
  await fs.mkdir(tmp, { recursive: true });

  const baseCss = await fs.readFile(path.join(root, 'notes.css'), 'utf8');
  // Strip CSS @page rule when printing via Chrome CDP so explicit paperWidth/paperHeight/margins/scale
  // control BOTH A4 (1.0×) and A3 Portrait (√2 = 1.4142×) edge-to-edge with 100% identical pagination!
  const pdfCss = baseCss.replace(/@page\s*\{[^}]*\}/g, '');

  const MM = 1 / 25.4;
  const SQRT2 = Math.SQRT2;

  const footerA4 = '<div style="width:100%;text-align:center;font:8.5px \'Microsoft JhengHei\',Arial,sans-serif;color:#4f6465">知行學院國中講義　第 <span class="pageNumber"></span> / <span class="totalPages"></span> 頁</div>';
  const footerA3 = '<div style="width:100%;text-align:center;font:12px \'Microsoft JhengHei\',Arial,sans-serif;color:#4f6465">知行學院國中講義　第 <span class="pageNumber"></span> / <span class="totalPages"></span> 頁</div>';

  const a4PrintBase = {
    preferCSSPageSize: false,
    landscape: false,
    paperWidth: 210 * MM,
    paperHeight: 297 * MM,
    marginTop: 11 * MM,
    marginBottom: 13.5 * MM,
    marginLeft: 12 * MM,
    marginRight: 12 * MM,
    scale: 1,
    footerTemplate: footerA4,
  };

  // Exact √2 (141.42%) enlargement of A4 Portrait onto A3 Portrait (297mm × 420mm)
  const a3PrintBase = {
    preferCSSPageSize: false,
    landscape: false,
    paperWidth: 297 * MM,
    paperHeight: 420 * MM,
    marginTop: 11 * SQRT2 * MM,
    marginBottom: 13.5 * SQRT2 * MM,
    marginLeft: 12 * SQRT2 * MM,
    marginRight: 12 * SQRT2 * MM,
    scale: Number(SQRT2.toFixed(6)),
    footerTemplate: footerA3,
  };

  const sampleIds = new Set(['health-1', 'math-1', 'biology-1', 'chinese-1', 'physics-torque-lever', 'biology-abo-blood', 'civics-labor-rights']);

  // Unified job list: each job renders HTML ONCE, then outputs A4 PDF and/or A3 enlarged PDF!
  const allJobs = [
    ...notes.map(note => ({ id: note.id, title: note.title, kind: 'single', chapters: [note] })),
    { id: 'cap-guide', title: '歷屆會考題型與變式演練', kind: 'bundle', isCapGuide: true },
    ...semesters.map(s => ({
      id: `semester-${s.key}`, title: `${s.label}講義`, kind: 'bundle',
      chapters: notes.filter(note => note.grade === s.grade && note.term === s.term),
    })),
    ...subjects.map(s => ({
      id: `subject-${s.id}`, title: `${s.name}三年講義`, kind: 'bundle',
      chapters: notes.filter(note => note.subject === s.id),
    })),
  ];

  const targetJobs = sampleOnly ? allJobs.filter(j => sampleIds.has(j.id)) : allJobs;

  async function isValidPdf(p) {
    try {
      const st = await fs.stat(p);
      if (st.size < 5000) return false;
      const fh = await fs.open(p, 'r');
      const buf = Buffer.alloc(5);
      await fh.read(buf, 0, 5, 0);
      await fh.close();
      return buf.toString('latin1') === '%PDF-';
    } catch {
      return false;
    }
  }

  const pendingJobs = [];
  for (const job of targetJobs) {
    const needA4 = doA4 && !(resumeMode && await isValidPdf(path.join(root, 'pdf', `${job.id}.pdf`)));
    const needA3 = doA3 && !(resumeMode && await isValidPdf(path.join(root, 'pdf-a3', `${job.id}.pdf`)));
    if (needA4 || needA3) pendingJobs.push({ ...job, needA4, needA3 });
  }

  const singleJobs = pendingJobs.filter(j => j.kind === 'single');
  const bundleJobs = pendingJobs.filter(j => j.kind === 'bundle');
  if (resumeMode) {
    console.log(`Resume mode: ${targetJobs.length - pendingJobs.length} already valid, ${pendingJobs.length} remaining (${singleJobs.length} single + ${bundleJobs.length} bundles)`);
  }

  let totalA4Pages = 0;
  let totalA3Pages = 0;
  let parityMismatches = 0;
  const compact = new Set();
  let doneJobs = targetJobs.length - pendingJobs.length;

  async function printWithFallback(session, outPath, opts) {
    try {
      await session.printToPdf(outPath, opts);
    } catch {
      await session.printToPdf(outPath, { ...opts, generateTaggedPDF: false, generateDocumentOutline: false });
    }
    const raw = await fs.readFile(outPath, 'latin1');
    const pages = [...raw.matchAll(/\/Type\s+\/Page\b/g)].length;
    const sizeKb = Math.round(Buffer.byteLength(raw, 'latin1') / 1024);
    const mb = raw.match(/\/MediaBox\s*\[\s*([\d.\s-]+)\]/);
    return { pages, sizeKb, mediaBox: mb ? mb[1].trim() : '' };
  }

  async function runJob(session, job) {
    const isBundle = job.kind === 'bundle';
    const bodyHtml = job.isCapGuide
      ? renderCapGuidePrintHtml()
      : `<main>${job.chapters.map(note => compact.has(note.id) ? renderStudyNote(note, true).replace('class="note"', 'class="note is-compact"') : renderStudyNote(note, true)).join('\n')}</main>`;
    const html = layout(job.title, bodyHtml, { inlineCss: pdfCss, printOnly: true });

    await session.setContent(html);

    let a4Res = null;
    let a3Res = null;
    const tagOpts = { generateTaggedPDF: !isBundle, generateDocumentOutline: !isBundle };

    if (job.needA4) {
      const a4Path = path.join(root, 'pdf', `${job.id}.pdf`);
      a4Res = await printWithFallback(session, a4Path, { ...a4PrintBase, ...tagOpts });
      // 行距稍微收緊就能少印一頁時，改用緊湊版，避免最後一頁只剩兩三行。合冊沿用同一個選擇。
      if (job.kind === 'single' && !job.isCapGuide) {
        await session.setContent(html.replace('class="note"', 'class="note is-compact"'));
        const tight = await printWithFallback(session, `${a4Path}.tmp`, { ...a4PrintBase, ...tagOpts });
        if (tight.pages < a4Res.pages) {
          compact.add(job.id);
          await fs.rename(`${a4Path}.tmp`, a4Path);
          a4Res = tight;
        } else {
          await fs.rm(`${a4Path}.tmp`);
          await session.setContent(html);
        }
      }
      totalA4Pages += a4Res.pages;
    }
    if (job.needA3) {
      a3Res = await printWithFallback(session, path.join(root, 'pdf-a3', `${job.id}.pdf`), { ...a3PrintBase, ...tagOpts });
      totalA3Pages += a3Res.pages;
    }

    // 頁數卡在邊界而不一致時，兩種尺寸都換成另一種行距，維持頁碼一致。
    if (job.kind === 'single' && !job.isCapGuide && a4Res && a3Res && a4Res.pages !== a3Res.pages) {
      const useCompact = !compact.delete(job.id);
      if (useCompact) compact.add(job.id);
      totalA4Pages -= a4Res.pages;
      totalA3Pages -= a3Res.pages;
      await session.setContent(useCompact ? html.replace('class="note"', 'class="note is-compact"') : html);
      a4Res = await printWithFallback(session, path.join(root, 'pdf', `${job.id}.pdf`), { ...a4PrintBase, ...tagOpts });
      a3Res = await printWithFallback(session, path.join(root, 'pdf-a3', `${job.id}.pdf`), { ...a3PrintBase, ...tagOpts });
      totalA4Pages += a4Res.pages;
      totalA3Pages += a3Res.pages;
    }

    if (a4Res && a3Res && a4Res.pages !== a3Res.pages) {
      parityMismatches++;
      console.warn(`⚠ Page parity mismatch on ${job.id}: A4=${a4Res.pages}p vs A3=${a3Res.pages}p`);
    }

    doneJobs += 1;
    if (sampleOnly || isBundle || doneJobs % 30 === 0 || doneJobs === targetJobs.length) {
      const a4Info = a4Res ? `A4:${a4Res.pages}p(${a4Res.sizeKb}KB)` : '';
      const a3Info = a3Res ? `A3:${a3Res.pages}p(${a3Res.sizeKb}KB)` : '';
      console.log(`[${doneJobs}/${targetJobs.length}] ${job.id} | ${[a4Info, a3Info].filter(Boolean).join(' | ')}`);
    }
  }

  async function runInBatches(list, { batchSize, concurrency }) {
    for (let start = 0; start < list.length; start += batchSize) {
      const slice = list.slice(start, start + batchSize);
      const workers = Math.min(concurrency, slice.length);
      const engine = await launchChromePdfEngine(workers);
      try {
        await Promise.all(engine.sessions.map(async (session, offset) => {
          for (const job of slice.filter((_, idx) => idx % workers === offset)) {
            await runJob(session, job);
          }
        }));
      } finally {
        await engine.close();
      }
    }
  }

  // Phase 1: Single-chapter PDFs in fresh Chrome batches of 60 (concurrency 4)
  await runInBatches(singleJobs, { batchSize: 60, concurrency: sampleOnly ? 2 : 3 });
  // Phase 2: Multi-chapter semester/subject/CAP bundles in fresh Chrome batches of 6 (concurrency 1 for zero OOM)
  await runInBatches(bundleJobs, { batchSize: 6, concurrency: 1 });
  // 學習資料庫與本頁共用同一套講義 PDF，不另存第二份。
  if (!sampleOnly && !process.argv.includes('--a3-only')) {
    const files = await Promise.all(units.map(async u => {
      const file = `notes/pdf/${u.id}.pdf`, bytes = await fs.readFile(path.join(distDir, file));
      return { unitId: u.id, title: u.title, grade: u.grade, term: u.term, subject: u.subject, path: file, bytes: bytes.length, pages: (bytes.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length };
    }));
    await fs.writeFile(path.join(distDir, 'handouts-manifest.json'), JSON.stringify({ generatedAt: '2026-12-30', files }, null, 2));
  }
  console.log(`PDFs built: ${pendingJobs.length} jobs (A4 ${totalA4Pages}p, A3 ${totalA3Pages}p, parity mismatches: ${parityMismatches}, compact: ${compact.size})`);
}

console.log(`Notes built: ${baseNotes.length} chapters + ${addedNotes.length} supplements (${notes.length} A4 web + ${notes.length} A3 enlarged web + cap.html)`);
