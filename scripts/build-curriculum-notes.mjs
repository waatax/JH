// scripts/build-curriculum-notes.mjs
// Builds BOTH Complete Zero-Truncation A4 Study Handouts (Web + PDF) AND A3 Landscape Panoramic Master Review Sheets (Web + PDF).
// Covers: 188 curriculum chapters + 44 MOE/Junyi completeness supplements = 232 complete study notes across all 8 domains & 21 subjects.
// Outputs:
// - Web Edition: dist/notes/index.html, dist/notes/chapters/<id>.html (232 A4 full pages), dist/notes/a3/<id>.html (232 A3 panoramic pages)
// - A4 PDFs: dist/notes/pdf/<id>.pdf (232), semester-<g>-<t>.pdf (6), subject-<id>.pdf (21)
// - A3 Landscape PDFs: dist/notes/pdf-a3/<id>.pdf (232), semester-<g>-<t>.pdf (6), subject-<id>.pdf (21)

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { units, subjects, subjectById, unitById } from '../dist/curriculum.js';
import { officialAlignment, officialSources } from '../dist/official-alignment-data.js';
import { teachingTables } from '../dist/teaching.js';
import { workedCases } from '../dist/worked-cases.js';
import { getPublisherGuideForUnit } from '../dist/publisher-matrix.js';
import { examTypesData } from '../dist/exam-types-data.js';
import { unitWonderData } from '../dist/joyful-learning.js';
import { supplements } from '../dist/supplements.js';
import { getDiagram } from '../dist/diagrams.js';
import { getSubjectIconSVG } from '../dist/lesson-illustrations.js';
import { addedNotes } from './curriculum-note-supplements.mjs';
import { launchChromePdfEngine } from './lib/chrome-cdp-pdf.mjs';

const root = fileURLToPath(new URL('../dist/notes/', import.meta.url));
const tmp = fileURLToPath(new URL('../tmp/pdfs/curriculum-notes/', import.meta.url));
const rootUrl = 'https://waatax.github.io/JH/';
const grades = { 7: '國一', 8: '國二', 9: '國三' };
const semesters = [7, 8, 9].flatMap(grade => [1, 2].map(term => ({
  grade, term, key: `${grade}-${term}`, label: `${grades[grade]}${term === 1 ? '上' : '下'}學期`,
})));
const labelFor = { chapter: '核心章節講義', supplement: '課綱完整性補強' };
const general = { label: '教育部十二年國教課綱總綱', url: 'https://edu.law.moe.gov.tw/LawContent.aspx?id=GL002057' };
const learningGuideUrl = 'https://ies.ed.gov/ncee/WWC/PracticeGuide/1/Published';

const guide = [
  ['01 康乃爾與圖解建立骨架', '先看 SVG 結構圖解、核心概念與左欄題眼線索，搭配三版教材焦點快速抓出章節全貌。'],
  ['02 完整比較表＋深度補強', '零刪減收錄全章重點比較表與深度補充規則表，一次打通定義、公式與適用邊界。'],
  ['03 題型地圖＋五步詳解', '對照各校段考與會考必考題型清單，研讀實戰例題與五步階梯詳解，事前防堵誘答陷阱。'],
  ['04 遮蔽自測＋1/3/7/14 間隔複習', '切換遮蔽重點主動提取，配合 A4 雙面或 A3 橫式海報版與四階打卡格，轉化為長期記憶。'],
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

function wrapSvgText(raw, maxUnits = 18, maxLines = 3) {
  const text = stripMd(raw);
  const tokens = text.match(/[A-Za-z0-9._%+-]+|[\s]|./gu) || [];
  const weight = tok => [...tok].reduce((n, ch) => n + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 2 : 1.05), 0);
  const lines = [];
  let cur = '', u = 0;
  for (const tok of tokens) {
    const w = weight(tok);
    if (u + w > maxUnits && cur.trim()) {
      lines.push(cur.trim());
      if (lines.length === maxLines) {
        const last = lines[maxLines - 1];
        lines[maxLines - 1] = last.length > 2 ? last.slice(0, -1) + '…' : last + '…';
        return lines;
      }
      cur = tok.trimStart();
      u = weight(cur);
    } else {
      cur += tok;
      u += w;
    }
  }
  if (cur.trim() && lines.length < maxLines) lines.push(cur.trim());
  return lines.length ? lines : [''];
}

// Bespoke native SVG conceptual diagram for the 44 MOE/Junyi completeness supplements
function renderSupplementDiagramSVG(note) {
  const pts = note.points.slice(0, 3);
  const colors = [
    { stroke: '#0f5c50', fill: '#e8f4f0', text: '#0f5c50' },
    { stroke: '#1d5b8c', fill: '#e9f3fa', text: '#1d5b8c' },
    { stroke: '#9c5a12', fill: '#fdf4e5', text: '#8f4d08' }
  ];
  const boxes = pts.map(([term, meaning, use], i) => {
    const x = 14 + i * 208;
    const c = colors[i % 3];
    const tLines = wrapSvgText(term, 18, 2);
    const mLines = wrapSvgText(meaning, 23, 4);
    const uLines = wrapSvgText(use, 24, 3);
    const arrow = i < pts.length - 1
      ? `<path d="M ${x + 198} 96 L ${x + 206} 96" stroke="${c.stroke}" stroke-width="2"/><polygon points="${x + 208},96 ${x + 202},92 ${x + 202},100" fill="${c.stroke}"/>`
      : '';
    const hdrH = tLines.length > 1 ? 34 : 26;
    const mStartY = hdrH + 15;
    const divY = 112;
    const uStartY = 126;
    return `
      <g transform="translate(${x}, 12)">
        <rect width="196" height="168" rx="9" fill="#ffffff" stroke="${c.stroke}" stroke-width="1.4"/>
        <rect width="196" height="${hdrH}" rx="9" fill="${c.fill}"/>
        <rect y="${hdrH - 10}" width="196" height="10" fill="${c.fill}"/>
        <text x="9" y="${tLines.length > 1 ? 14 : 17}" font-size="9.6" font-weight="800" fill="${c.text}">
          ${tLines.map((ln, idx) => `<tspan x="9" dy="${idx === 0 ? 0 : 12.5}">${idx === 0 ? `0${i + 1} ` : ''}${esc(ln)}</tspan>`).join('')}
        </text>
        <text x="9" y="${mStartY}" font-size="8.7" fill="#1b3031">
          ${mLines.map((ln, idx) => `<tspan x="9" dy="${idx === 0 ? 0 : 12.8}">${esc(ln)}</tspan>`).join('')}
        </text>
        <line x1="9" y1="${divY}" x2="187" y2="${divY}" stroke="#d9e4e0" stroke-width="0.9" stroke-dasharray="3,2"/>
        <text x="9" y="${uStartY}" font-size="8.1" fill="#4f6667">
          ${uLines.map((ln, idx) => `<tspan x="9" dy="${idx === 0 ? 0 : 11.8}">${esc(ln)}</tspan>`).join('')}
        </text>
      </g>${arrow}`;
  }).join('');

  return `<div class="diagram-box">
    <div class="diagram-header">
      <div class="diagram-title-group">
        <strong>${esc(note.title)} · 課綱核心架構圖解</strong>
        <span class="subtle">三階概念拆解：辨識定義 ➔ 核心機制 ➔ 實例判準</span>
      </div>
    </div>
    <div class="diagram-svg-wrap">
      <svg class="concept-svg" viewBox="0 0 640 192" width="100%" style="height:auto" role="img" aria-label="${esc(note.title)} 結構圖解" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="1" width="638" height="190" rx="10" fill="#f7faf9" stroke="#cfdcd8" stroke-width="1.2"/>
        ${boxes}
      </svg>
    </div>
    <p class="diagram-caption">${esc(note.core)}</p>
  </div>`;
}

function extractMnemonic(unitId) {
  const raw = unitWonderData[unitId]?.mnemonic || '';
  if (!raw) return '';
  return raw.replace(/^[^：\n]*快樂秒殺口訣[^：\n]*[：:\n]?\s*/u, '').replace(/\s+/g, ' ').trim();
}

function extractPubFull(unit) {
  const pg = getPublisherGuideForUnit(unit);
  const defaults = {
    康軒: ['生活實境圖解導入', '著重具象情境觀察與基礎推演'],
    翰林: ['定義邏輯嚴謹推演', '著重符號嚴謹度與雙向概念辨析'],
    南一: ['跨題圖表素養應用', '著重生活素養長文與圖表數據轉譯']
  };
  if (!pg?.versions) return Object.entries(defaults).map(([p, [tag, desc]]) => ({ pub: p, tag, desc }));
  return ['康軒', '翰林', '南一'].map(p => {
    const v = pg.versions[p] || {};
    const status = stripMd(v.chapterStatus || '').replace(/^本站建議[：:]/, '').trim();
    const style = stripMd(v.styleTag || '').replace(/^本站建議[：:]/, '').trim();
    const focus = stripMd(v.coreFocus || '');
    const tag = (status && !status.startsWith('依 108 課綱')) ? status : (style || defaults[p][0]);
    return { pub: p, tag, desc: focus || defaults[p][1] };
  });
}

// Build complete zero-truncation note objects for all 188 units
const baseNotes = units.map(unit => {
  const alignment = officialAlignment[unit.id];
  const worked = workedCases[unit.id];
  const etFull = examTypesData[unit.id] || {};
  const et = etFull.examType || {};
  const supp = supplements[unit.id] || null;
  const rows = teachingTables[unit.id]?.rows || [];

  return {
    id: unit.id,
    title: unit.title,
    subject: unit.subject,
    grade: unit.grade,
    term: unit.term,
    kind: 'chapter',
    sourceId: alignment.sourceId,
    refs: alignment.refs,
    scope: alignment.scope,
    core: unit.concept,
    clues: et.clues || '',
    strategy: et.strategy || '',
    frequency: et.frequency || '',
    mnemonic: extractMnemonic(unit.id),
    publishers: extractPubFull(unit),
    points: rows.map(row => row.map(c => String(c).trim())),
    diagramHtml: getDiagram(unit) || '',
    deepSupplement: supp,
    schoolArchetypes: etFull.schoolExamArchetypes || [],
    workedExample: etFull.workedExample || null,
    example: worked.problem,
    steps: worked.steps,
    check: worked.check,
    pitfall: unit.pitfall,
    questions: unit.questions,
    apply: unit.task,
    links: [unit.id],
  };
});

// Keep targeted factual calibrations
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

// Build complete zero-truncation note objects for all 44 MOE/Junyi curriculum supplements
const supplementNotes = addedNotes.map(note => {
  const firstUnit = unitById[note.links[0]];
  const codeList = note.refs.map(([code]) => code).join('、');
  const full = {
    ...note,
    kind: 'supplement',
    sourceId: note.sourceId ?? officialAlignment[note.links[0]].sourceId,
    refs: note.refs.map(([code, page, kind = '學習內容']) => ({ code, page, kind })),
    clues: `核心課綱節點：${note.points.map(p => p[0]).join('、')}`,
    strategy: `先辨識「${note.points[0][0]}」，再結合「${note.points[1][0]}」與「${note.points[2][0]}」逐步推理並代回檢核。`,
    frequency: `對照均一教育平台與 108 課綱（${codeList}）之國中核心延伸補強節點`,
    mnemonic: `三步串聯：${note.points[0][0]} ➔ ${note.points[1][0]} ➔ ${note.points[2][0]}`,
    publishers: [
      { pub: '康軒', tag: '情境圖解對照', desc: `銜接同冊「${firstUnit?.title || note.title}」，以生活情境與圖表導入「${note.points[0][0]}」核心觀察。` },
      { pub: '翰林', tag: '定義判準比較', desc: `強調「${note.points[1][0]}」的嚴謹前提與雙向判準，釐清易混淆概念界線。` },
      { pub: '南一', tag: '素養遷移實作', desc: `結合「${note.points[2][0]}」之跨題與生活應用，建議同步搭配均一平台對應單元檢核。` }
    ],
    deepSupplement: null,
    schoolArchetypes: [
      {
        code: '題型一',
        examTiming: '段考基礎概念判別',
        title: `${note.points[0][0]}：定義與情境直接應用`,
        requiredKnowledge: `${note.points[0][1]}（例：${note.points[0][2]}）`,
        sop: `先確認題幹前提是否符合「${note.points[0][0]}」，再依核心規則精準作答。`
      },
      {
        code: '題型二',
        examTiming: '段考／會考進階比較',
        title: `${note.points[1][0]}與${note.points[2][0]}整合判讀`,
        requiredKnowledge: `${note.points[1][1]}；${note.points[2][1]}`,
        sop: `將已知數據或文本線索對照表格條件，逐項篩選並排除誘答選項。`
      },
      {
        code: '題型三',
        examTiming: '素養推理與跨章遷移',
        title: `${note.title}：綜合生活情境與反例辨識`,
        requiredKnowledge: `${note.core}（銜接主單元「${firstUnit?.title || note.title}」，對應課綱 ${codeList}）。`,
        sop: `依示範步驟逐步推導，最後核對前提、單位與適用範圍，主動排除易錯陷阱。`
      }
    ],
    workedExample: null,
    check: `三步防呆檢核：① 確認題幹條件對應哪一項課綱規則 ② 檢查單位、符號與前提邊界 ③ 代回原題驗證是否踩中上方陷阱。`,
    questions: [{
      prompt: note.prompt,
      options: note.options || null,
      answer: null,
      explanation: note.answer
    }],
    apply: note.apply || `請結合「${note.points[0][0]}」與「${note.points[1][0]}」，舉出一個生活或考題應用實例並說明理由。`,
  };
  full.diagramHtml = renderSupplementDiagramSVG(full);
  return full;
});

const notes = [...baseNotes, ...supplementNotes].sort((a, b) =>
  a.grade - b.grade || a.term - b.term || subjects.indexOf(subjectById[a.subject]) - subjects.indexOf(subjectById[b.subject])
);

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
  <meta name="description" content="知行學院國中 108 課綱完整重點講義（均一對照 × 康乃爾科學學習法），提供網頁版、完整 A4 講義與 A3 橫式全景複習海報 PDF。">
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
  <a class="brand" href="${prefix}../"><span class="brand-dot">知</span><span>知行學院 · 課綱重點講義</span></a>
  <a href="${prefix}index.html#catalog">章節目錄</a>
  <a href="${prefix}index.html#downloads">A4 / A3 整冊下載</a>
  <a href="${prefix}cap.html">會考題型總覽</a>
  <a href="${prefix}index.html#sources">均一與課綱依據</a>
  <button type="button" id="toggle-theme" class="theme-toggle-btn" hidden aria-label="切換閱讀主題">🌿 柔綠</button>
</nav></header>`;
}

// ============================================================================
// FORMAT 1: COMPLETE ZERO-TRUNCATION A4 STUDY HANDOUT ARTICLE
// ============================================================================
function renderA4Article(note, printOnly = false) {
  const subject = subjectById[note.subject];
  const source = note.sourceId === 'general' ? general : officialSources[note.sourceId];
  const semester = semesters.find(s => s.grade === note.grade && s.term === note.term);
  const resource = getResource(note);
  const related = supplementsByUnit.get(note.id) ?? [];
  const scope = note.scope?.trim();
  const codeSummary = note.refs.map(r => r.code).join(' · ');

  return `<article class="note" data-note-id="${esc(note.id)}">
  <header class="note-head">
    <div class="note-head-icon">${getSubjectIconSVG(note.subject, 44)}</div>
    <div class="note-head-text">
      <div class="note-head-meta">
        <span class="metadata">${esc(subject.name)} · ${semester.label}</span>
        <span class="pill${note.kind === 'supplement' ? ' supp' : ''}">${labelFor[note.kind]}</span>
        ${codeSummary ? `<span class="pill">108 課綱 ${esc(codeSummary)}</span>` : ''}
      </div>
      <h1>${esc(note.title)}</h1>
      <p class="core">${fmt(note.core)}</p>
    </div>
  </header>

  <!-- 01 & 02: Cornell Cue Rail + Complete Unabridged Comparison Table -->
  <div class="cornell-grid">
    <aside class="cue-rail" aria-label="康乃爾提取線索與三版教材焦點">
      <h2><span class="sec-num">01</span>康乃爾提取線索</h2>
      ${note.clues ? `<div class="cue-block"><strong>考場題眼與判題線索</strong><p>${fmt(note.clues)}</p></div>` : ''}
      ${note.strategy ? `<div class="cue-block"><strong>破題核心策略</strong><p><span class="recall-target">${fmt(note.strategy)}</span></p></div>` : ''}
      ${note.mnemonic ? `<div class="cue-block"><strong>記憶口訣錨點</strong><p><span class="recall-target">${fmt(note.mnemonic)}</span></p></div>` : ''}
      ${note.publishers?.length ? `<div class="cue-block"><strong>康軒 · 翰林 · 南一三版焦點</strong><ul class="cue-pub-list">${note.publishers.map(p => `<li><b>${esc(p.pub)}（${esc(p.tag)}）：</b>${esc(p.desc)}</li>`).join('')}</ul></div>` : ''}
    </aside>

    <section class="notes-main">
      <h2><span class="sec-num">02</span>章節重點（完整結構對照表）</h2>
      <div class="note-table-wrap">
        <table class="note-table">
          <thead><tr><th style="width:20%;">概念／判準</th><th style="width:45%;">核心規則與原理</th><th style="width:35%;">課本實例與應用</th></tr></thead>
          <tbody>
            ${note.points.map(([term, meaning, use]) => `<tr><th scope="row">${fmt(term)}</th><td><span class="recall-target">${fmt(meaning)}</span></td><td><span class="recall-target">${fmt(use)}</span></td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </section>
  </div>

  <!-- 03: Native Vector SVG Concept Diagram -->
  ${note.diagramHtml ? `<section class="note-diagram-card"><h2><span class="sec-num">03</span>視覺結構圖解</h2>${note.diagramHtml}</section>` : ''}

  <!-- 04: Complete Deep Supplement Notes & Boundary Table (for core units) -->
  ${note.deepSupplement ? `<section class="full-section">
    <h2><span class="sec-num">04</span>深度補充講義：${esc(note.deepSupplement.title)}</h2>
    ${note.deepSupplement.points.map(p => `<p>${fmt(p)}</p>`).join('')}
    <div class="note-table-wrap">
      <table class="note-table">
        <thead><tr><th style="width:22%;">進階辨識</th><th style="width:44%;">解題做法與公式</th><th style="width:34%;">邊界檢核防線</th></tr></thead>
        <tbody>
          ${note.deepSupplement.rows.map(r => `<tr><th scope="row">${fmt(r[0])}</th><td><span class="recall-target">${fmt(r[1])}</span></td><td><span class="recall-target">${fmt(r[2])}</span></td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  </section>` : ''}

  <!-- 05: School Midterm/Final & CAP Exam Archetypes -->
  ${note.schoolArchetypes?.length ? `<section class="full-section archetype-section">
    <h2><span class="sec-num">${note.deepSupplement ? '05' : '04'}</span>段考 × 會考 必考題型全覽</h2>
    ${note.frequency ? `<p class="quiet sec-lead" style="margin-bottom:.35rem;">命題定位：${esc(note.frequency)}</p>` : ''}
    <div class="archetype-grid">
      ${note.schoolArchetypes.map(sa => `<div class="archetype-card">
        <div class="arch-meta"><span class="pill">${esc(sa.code)}</span><span class="quiet">${esc(sa.examTiming)}</span></div>
        <strong class="arch-title">${fmt(sa.title)}</strong>
        <p><strong>必備知識：</strong>${fmt(sa.requiredKnowledge)}</p>
        <p class="arch-sop">⚡ 破題 SOP：${fmt(sa.sop)}</p>
      </div>`).join('')}
    </div>
  </section>` : ''}

  <!-- 06: Worked Reasoning + Pitfall Defense + Authentic 5-Step Exam Practice -->
  <div class="dual-strip">
    <section class="work-card">
      <h2><span class="sec-num">${note.deepSupplement ? '06' : '05'}</span>示範與推理</h2>
      <p class="ex-prompt">${fmt(note.example)}</p>
      <ol class="steps">${note.steps.map(step => `<li><span class="recall-target">${fmt(step)}</span></li>`).join('')}</ol>
    </section>
    <section class="pitfall-card">
      <h2><span class="sec-num">${note.deepSupplement ? '07' : '06'}</span>易錯避坑雷達</h2>
      <p>${fmt(note.pitfall)}</p>
      ${note.check ? `<p class="supp-tip"><strong>防呆驗算檢查：</strong>${fmt(note.check)}</p>` : ''}
    </section>
  </div>

  ${note.workedExample ? `<section class="full-section">
    <h2><span class="sec-num">08</span>實戰典範例題與五步階梯詳解</h2>
    <div class="exam-worked-box">
      <p class="exam-worked-stem">${fmt(note.workedExample.title)}：${fmt(note.workedExample.stem)}</p>
      <ul class="exam-worked-opts">${note.workedExample.options.map((opt, idx) => `<li><strong>(${'ABCD'[idx]})</strong> ${fmt(opt)}</li>`).join('')}</ul>
      <details class="answer-panel"${printOnly ? ' open' : ''}>
        <summary>展開正確答案（${'ABCD'[note.workedExample.answer]}）與五步詳解</summary>
        <div class="answer-body">
          <ol class="exam-steps-list">${note.workedExample.steps.map(st => `<li>${fmt(st)}</li>`).join('')}</ol>
        </div>
      </details>
    </div>
  </section>` : ''}

  <!-- Active Recall Self-Test & 1/3/7/14-Day Spaced Repetition -->
  <section class="recall-section">
    <h2><span class="sec-num">${note.workedExample ? '09' : '07'}</span>闔上筆記，試著回想</h2>
    <ol class="questions">
      ${note.questions.map(q => `<li>${fmt(q.prompt)}${q.options ? `<ul class="options">${q.options.map((option, i) => `<li>${'ABCD'[i]}．${fmt(option)}</li>`).join('')}</ul>` : ''}</li>`).join('')}
      ${note.apply ? `<li><strong>費曼遷移任務：</strong>${fmt(note.apply)}</li>` : ''}
    </ol>
    <div class="writing-lines" aria-hidden="true"><span></span><span></span></div>
    <details class="answer-panel"${printOnly ? ' open' : ''}>
      <summary>參考解答與自評</summary>
      <div class="answer-body">
        ${note.questions.map((q, idx) => `<p><strong>第 ${idx + 1} 題：</strong>${q.options && Number.isInteger(q.answer) ? `${'ABCD'[q.answer]}（${fmt(q.options[q.answer])}）。` : ''}${fmt(q.explanation)}</p>`).join('')}
        ${note.deepSupplement?.task ? `<p><strong>進階自測參考：</strong>${fmt(note.deepSupplement.task)} ➔ ${fmt(note.deepSupplement.answer)}</p>` : ''}
        ${note.apply ? `<p><strong>遷移檢核：</strong>對照上方核心比較表與避坑雷達，寫出判斷依據、適用條件與驗算步驟。</p>` : ''}
      </div>
    </details>
    <div class="sr-bar">
      <span><strong>科學間隔複習追蹤</strong> <small class="quiet screen-only" id="sr-status"></small></span>
      <div class="sr-checks screen-only" role="group" aria-label="1、3、7、14 天間隔複習打卡">
        <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d1"> D1 初學</label>
        <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d3"> D3 回想</label>
        <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d7"> D7 複檢</label>
        <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d14"> D14 精熟</label>
      </div>
      <div class="sr-print-boxes" aria-hidden="true"><span>□ D1 初學</span><span>□ D3 回想</span><span>□ D7 複檢</span><span>□ D14 精熟</span></div>
    </div>
  </section>

  <footer>
    <p><strong>課綱依據</strong>　${link(source.url, source.label)}${note.refs.length ? `　${note.refs.map(ref => link(`${source.url}#page=${ref.page}`, `${ref.code}（PDF ${ref.page} 頁）`)).join('、')}` : ''}</p>
    ${scope ? `<p><strong>國中課綱範圍</strong>　${esc(scope)}</p>` : ''}
    <p><strong>均一／官方延伸資源</strong>　${resource ? link(resource[1], resource[0]) : '教育部 108 課綱'} · 知行學院完整版 A4 講義${printOnly ? ` · ${link(`${rootUrl}notes/chapters/${note.id}.html`, '線上互動版')} · ${link(`${rootUrl}notes/a3/${note.id}.html`, 'A3 橫式全景版')}` : ''}</p>
    ${printOnly ? '' : `<p class="note-links screen-only"><strong>完整互動教學頁</strong>　${note.links.map(id => link(`../../#/lesson/${id}`, unitById[id].title)).join('、')}${related.length ? ` ｜ <strong>相關課綱補強</strong>　${related.map(item => link(`./${item.id}.html`, item.title)).join('、')}` : ''}</p>`}
  </footer>
</article>`;
}

// ============================================================================
// FORMAT 2: A3 LANDSCAPE (420mm × 297mm) PANORAMIC 3-COLUMN MASTER REVIEW SHEET
// ============================================================================
function renderA3Sheet(note, printOnly = false) {
  const subject = subjectById[note.subject];
  const source = note.sourceId === 'general' ? general : officialSources[note.sourceId];
  const semester = semesters.find(s => s.grade === note.grade && s.term === note.term);
  const resource = getResource(note);
  const scope = note.scope?.trim();
  const codeSummary = note.refs.map(r => r.code).join(' · ');

  return `<article class="a3-sheet" data-note-id="${esc(note.id)}">
  <header class="a3-banner">
    <div class="note-head-icon">${getSubjectIconSVG(note.subject, 48)}</div>
    <div class="a3-banner-title">
      <div class="note-head-meta">
        <span class="metadata">${esc(subject.name)} · ${semester.label} · A3 橫式全景複習講義</span>
        <span class="pill${note.kind === 'supplement' ? ' supp' : ''}">${labelFor[note.kind]}</span>
        ${codeSummary ? `<span class="pill">108 課綱 ${esc(codeSummary)}</span>` : ''}
      </div>
      <h1>${esc(note.title)}</h1>
      <p class="core">${fmt(note.core)}</p>
    </div>
    <aside class="a3-mnemonic-box">
      <strong>記憶錨點與破題題眼</strong>
      ${note.mnemonic ? `<p style="margin-bottom:.25rem;">${fmt(note.mnemonic)}</p>` : ''}
      ${note.clues ? `<p style="color:var(--muted);">${fmt(note.clues)}</p>` : ''}
    </aside>
  </header>

  <div class="a3-bento">
    <!-- COLUMN 1: Visual Diagram + Full Key-Points Table + 3-Publisher Focus -->
    <div class="a3-col">
      ${note.diagramHtml ? `<section class="a3-card">
        <h2><span class="sec-num">01</span>視覺結構圖解（SVG）</h2>
        <div class="a3-diagram-wrap">${note.diagramHtml}</div>
      </section>` : ''}

      <section class="a3-card">
        <h2><span class="sec-num">02</span>章節核心重點完整比較表</h2>
        <table class="a3-table">
          <thead><tr><th style="width:22%;">辨識</th><th style="width:46%;">核心規則與定義</th><th style="width:32%;">實例核對</th></tr></thead>
          <tbody>
            ${note.points.map(([term, meaning, use]) => `<tr><td><strong>${fmt(term)}</strong></td><td><span class="recall-target">${fmt(meaning)}</span></td><td><span class="recall-target">${fmt(use)}</span></td></tr>`).join('')}
          </tbody>
        </table>
      </section>

      ${note.publishers?.length ? `<section class="a3-card accent-card">
        <h2><span class="sec-num">03</span>康軒 · 翰林 · 南一 三版教材對照</h2>
        <ul class="cue-pub-list" style="gap:.28rem;">
          ${note.publishers.map(p => `<li><b>${esc(p.pub)}（${esc(p.tag)}）：</b>${esc(p.desc)}</li>`).join('')}
        </ul>
      </section>` : ''}
    </div>

    <!-- COLUMN 2: School/CAP Exam Archetypes + Deep Supplement Table + Pitfall Defense -->
    <div class="a3-col">
      <section class="a3-card">
        <h2><span class="sec-num">04</span>段考 × 會考 必考題型全覽與破題 SOP</h2>
        ${note.strategy ? `<p style="font-size:.79rem;margin-bottom:.38rem;"><strong>破題核心策略：</strong>${fmt(note.strategy)}</p>` : ''}
        <div class="a3-arch-list">
          ${note.schoolArchetypes.map(sa => `<div class="a3-arch-item">
            <div class="a3-arch-head"><span class="pill">${esc(sa.code)}</span><strong>${fmt(sa.title)}</strong><span class="quiet">（${esc(sa.examTiming)}）</span></div>
            <div>${fmt(sa.requiredKnowledge)}</div>
            <div class="a3-arch-sop">⚡ SOP：${fmt(sa.sop)}</div>
          </div>`).join('')}
        </div>
      </section>

      ${note.deepSupplement ? `<section class="a3-card">
        <h2><span class="sec-num">05</span>深度補充判準表：${esc(note.deepSupplement.title)}</h2>
        ${note.deepSupplement.points.map(p => `<p style="font-size:.78rem;margin-bottom:.28rem;line-height:1.42;">${fmt(p)}</p>`).join('')}
        <table class="a3-table">
          <thead><tr><th style="width:24%;">辨識</th><th style="width:42%;">做法與公式</th><th style="width:34%;">檢核防線</th></tr></thead>
          <tbody>
            ${note.deepSupplement.rows.map(r => `<tr><td><strong>${fmt(r[0])}</strong></td><td><span class="recall-target">${fmt(r[1])}</span></td><td><span class="recall-target">${fmt(r[2])}</span></td></tr>`).join('')}
          </tbody>
        </table>
      </section>` : ''}

      <section class="a3-card warn-card">
        <h2><span class="sec-num">${note.deepSupplement ? '06' : '05'}</span>易錯避坑雷達與防呆驗算</h2>
        <p style="font-size:.8rem;line-height:1.46;">${fmt(note.pitfall)}</p>
        ${note.check ? `<p style="font-size:.78rem;margin-top:.32rem;padding-top:.28rem;border-top:1px dashed var(--warn-border);color:var(--muted);"><strong>防呆驗算：</strong>${fmt(note.check)}</p>` : ''}
      </section>
    </div>

    <!-- COLUMN 3: Worked Example + Full 5-Step Exam Solution + Active Recall & Spaced Repetition -->
    <div class="a3-col">
      <section class="a3-card">
        <h2><span class="sec-num">${note.deepSupplement ? '07' : '06'}</span>${note.workedExample ? '實戰典範例題與完整五步詳解' : '示範與推理步驟'}</h2>
        ${note.workedExample ? `
          <div class="a3-practice-stem">
            <strong>${fmt(note.workedExample.title)}：</strong>${fmt(note.workedExample.stem)}
            <ul class="a3-practice-opts">${note.workedExample.options.map((o, idx) => `<li><strong>(${'ABCD'[idx]})</strong> ${fmt(o)}</li>`).join('')}</ul>
          </div>
          <p style="font-size:.78rem;color:var(--accent);font-weight:750;margin-bottom:.22rem;">正確答案：(${'ABCD'[note.workedExample.answer]}) · 五步階梯解析</p>
          <ol class="a3-steps-5">${note.workedExample.steps.map(st => `<li><span class="recall-target">${fmt(st)}</span></li>`).join('')}</ol>
        ` : `
          <div class="a3-practice-stem"><strong>示範例題：</strong>${fmt(note.example)}</div>
          <ol class="a3-steps-5">${note.steps.map(st => `<li><span class="recall-target">${fmt(st)}</span></li>`).join('')}</ol>
        `}
      </section>

      <section class="a3-card">
        <h2><span class="sec-num">${note.deepSupplement ? '08' : '07'}</span>闔上筆記，試著回想（主動提取自測）</h2>
        <ol class="questions">
          ${note.questions.map(q => `<li>${fmt(q.prompt)}${q.options ? `<ul class="options">${q.options.map((option, i) => `<li>${'ABCD'[i]}．${fmt(option)}</li>`).join('')}</ul>` : ''}</li>`).join('')}
          ${note.apply ? `<li><strong>遷移任務：</strong>${fmt(note.apply)}</li>` : ''}
        </ol>
        <div class="writing-lines" aria-hidden="true"><span></span><span></span></div>
        <details class="answer-panel"${printOnly ? ' open' : ''}>
          <summary>參考解答與自評</summary>
          <div class="answer-body">
            ${note.questions.map((q, idx) => `<p><strong>第 ${idx + 1} 題：</strong>${q.options && Number.isInteger(q.answer) ? `${'ABCD'[q.answer]}（${fmt(q.options[q.answer])}）。` : ''}${fmt(q.explanation)}</p>`).join('')}
          </div>
        </details>
        <div class="sr-bar">
          <span><strong>1/3/7/14 天科學複習</strong> <small class="quiet screen-only" id="sr-status"></small></span>
          <div class="sr-checks screen-only" role="group" aria-label="1、3、7、14 天間隔複習打卡">
            <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d1"> D1</label>
            <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d3"> D3</label>
            <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d7"> D7</label>
            <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d14"> D14</label>
          </div>
          <div class="sr-print-boxes" aria-hidden="true"><span>□ D1 初學</span><span>□ D3 回想</span><span>□ D7 複檢</span><span>□ D14 精熟</span></div>
        </div>
      </section>
      ${note.workedExample ? '' : `<section class="a3-card accent-card">
        <h2><span class="sec-num">08</span>費曼概念速寫與錯題筆記區</h2>
        <p style="font-size:.76rem;color:var(--muted);line-height:1.45;">用自己的話整理本章 3 個關鍵判準、易忘公式或段考錯題心得，再於 D3／D7 回頭快速檢視：</p>
        <div class="a3-sketch-lines" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      </section>`}
    </div>
  </div>

  <footer class="a3-footer">
    <div><strong>課綱依據：</strong>${link(source.url, source.label)}${note.refs.length ? `（${note.refs.map(ref => `${ref.code} p.${ref.page}`).join('、')}）` : ''}${scope ? ` ｜ ${esc(scope)}` : ''}</div>
    <div><strong>延伸資源：</strong>${resource ? link(resource[1], resource[0]) : '教育部 108 課綱'} · 知行學院 A3 橫式全景講義${printOnly ? ` · ${link(`${rootUrl}notes/a3/${note.id}.html`, '線上 A3 版')}` : ''}</div>
  </footer>
</article>`;
}

function a4ChapterPage(note) {
  const prefix = '../';
  const sameSubject = notes.filter(n => n.subject === note.subject);
  const idx = sameSubject.findIndex(n => n.id === note.id);
  const prev = idx > 0 ? sameSubject[idx - 1] : null;
  const next = idx >= 0 && idx < sameSubject.length - 1 ? sameSubject[idx + 1] : null;
  const subject = subjectById[note.subject];

  return layout(`${note.title}（A4 完整重點講義）`, `${masthead(prefix)}
<main id="main" class="shell note-shell">
  <div class="note-toolbar screen-only">
    <div class="actions">
      <a class="button" download href="../pdf/${note.id}.pdf">⬇ 下載完整 A4 PDF</a>
      <a class="button outline" href="../a3/${note.id}.html">🗺️ 切換 A3 橫式全景版</a>
      <a class="button outline" download href="../pdf-a3/${note.id}.pdf">⬇ 下載 A3 全景 PDF</a>
      <button class="button outline" type="button" id="toggle-recall" aria-pressed="false" hidden>🙈 遮蔽重點自我提取</button>
      <button class="button outline" type="button" id="print-note" hidden>🖨️ 列印 A4</button>
    </div>
    <a href="../index.html?subject=${note.subject}#catalog" class="quiet">← 回${esc(subject.name)}目錄</a>
  </div>
  ${renderA4Article(note, false)}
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

  return layout(`${note.title}（A3 橫式全景總整理）`, `${masthead(prefix)}
<main id="main" class="a3-shell">
  <div class="note-toolbar screen-only">
    <div class="actions">
      <a class="button" download href="../pdf-a3/${note.id}.pdf">⬇ 下載 A3 橫式全景 PDF</a>
      <a class="button outline" href="../chapters/${note.id}.html">📄 切換 A4 閱讀版</a>
      <a class="button outline" download href="../pdf/${note.id}.pdf">⬇ 下載 A4 PDF</a>
      <button class="button outline" type="button" id="toggle-recall" aria-pressed="false" hidden>🙈 遮蔽重點自我提取</button>
      <button class="button outline" type="button" id="print-note" hidden>🖨️ 列印 A3 橫式</button>
    </div>
    <a href="../index.html?subject=${note.subject}#catalog" class="quiet">← 回${esc(subject.name)}目錄</a>
  </div>
  ${renderA3Sheet(note, false)}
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
      <a class="button outline" aria-label="開啟${esc(note.title)} A3 橫式全景網頁" href="./a3/${note.id}.html">A3 網頁</a>
      <a class="button outline" aria-label="下載${esc(note.title)} 完整 A4 PDF" href="./pdf/${note.id}.pdf" download>A4 PDF</a>
      <a class="button" aria-label="下載${esc(note.title)} A3 橫式全景 PDF" href="./pdf-a3/${note.id}.pdf" download>A3 PDF</a>
    </div>
  </li>`;
}

function indexPage() {
  return layout('國中 108 課綱完整重點講義（網頁版 / A4 & A3 橫式 PDF）', `${masthead('./')}
<main id="main" class="shell">
  <header class="intro">
    <p class="overline">臺灣十二年國教 108 課綱 × 均一教育平台完整對照 × 康乃爾科學學習法</p>
    <h1>國中課綱重點筆記與全景講義</h1>
    <p class="lede">零刪減完整收錄 108 課綱條目、原生 SVG 結構圖解、全章重點比較表、深度補充講義、三版教材焦點、段考×會考必考題型分析、實戰五步詳解與主動提取自測。同時提供 <strong>A4 完整學習講義版</strong> 與 <strong>A3 橫式三欄全景複習海報版</strong> 網頁閱讀及免費 PDF 下載列印。</p>
    <div class="hero-stats">
      <span class="pill">八大領域 · ${subjects.length} 門科目</span>
      <span class="pill">${baseNotes.length} 核心章節 ＋ ${addedNotes.length} 課綱補強 ＝ ${notes.length} 份完整講義</span>
      <span class="pill">雙規格下載：完整 A4 ＋ A3 橫式全景 PDF</span>
      <span class="progress-pill" id="notes-progress-pill" hidden></span>
    </div>
    <dl class="study-guide">${guide.map(([label, body]) => `<div><dt>${esc(label)}</dt><dd>${esc(body)}</dd></div>`).join('')}</dl>
    <p class="quiet">科學學習設計參照${link(learningGuideUrl, '美國教育科學研究院學習實務指南')}與提取／間隔記憶實證；課程完整性全面對照均一教育平台、教育部因材網與國教院官方領綱。</p>
  </header>

  <section class="packs-grid" id="downloads" aria-labelledby="downloads-title">
    <div class="pack-card">
      <h2 id="downloads-title">📦 依學期下載整冊講義 PDF（A4 完整版 ／ A3 橫式全景版）</h2>
      <p class="quiet">收錄該學期全部核心章節與課綱補強，含完整 SVG 圖解、表格、段考／會考題型與五步詳解。</p>
      <div class="actions" style="margin-top:.7rem;">
        <strong class="quiet" style="min-width:5.5rem;">A4 完整冊：</strong>
        ${semesters.map(s => `<a class="button outline" download href="./pdf/semester-${s.key}.pdf">⬇ ${s.label} A4</a>`).join('')}
      </div>
      <div class="actions" style="margin-top:.55rem;">
        <strong class="quiet" style="min-width:5.5rem;">A3 全景冊：</strong>
        ${semesters.map(s => `<a class="button" download href="./pdf-a3/semester-${s.key}.pdf">🗺️ ${s.label} A3 橫式</a>`).join('')}
      </div>
    </div>

    <div class="pack-card">
      <h2>📚 依學科下載全三年總複習 PDF（21 門科目 · 雙規格 A4 ＋ A3 橫式）</h2>
      <p class="quiet">適合段考分科衝刺與國三會考總複習，一次打包國中三年完整觀念圖解、三版表格與必考題型解析。</p>
      <div class="subject-pack-grid">
        ${subjects.map(s => {
          const cnt = notes.filter(n => n.subject === s.id).length;
          return `<div class="subject-pack-link" style="flex-direction:column;align-items:stretch;gap:.4rem;">
            <div style="display:flex;align-items:center;gap:.5rem;">
              ${getSubjectIconSVG(s.id, 30)}
              <span class="subject-pack-meta"><strong>${esc(s.name)}</strong><small>共 ${cnt} 章完整收錄</small></span>
            </div>
            <div class="actions" style="gap:.35rem;">
              <a class="button outline" style="flex:1;min-height:1.95rem;padding:.2rem .4rem;font-size:.78rem;" download href="./pdf/subject-${s.id}.pdf">A4 PDF ↓</a>
              <a class="button" style="flex:1;min-height:1.95rem;padding:.2rem .4rem;font-size:.78rem;" download href="./pdf-a3/subject-${s.id}.pdf">A3 全景 ↓</a>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </section>

  <section class="catalog" id="catalog" aria-labelledby="catalog-title">
    <h2 id="catalog-title">🗂️ 找章節（線上康乃爾筆記 · A3 橫式全景預覽 · A4/A3 PDF 下載）</h2>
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
          <label class="filter-toggle"><input type="checkbox" id="filter-unreviewed"> 只看尚未四階精熟</label>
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
    <h2 id="sources-title">🔗 均一教育平台、官方課綱與認知科學依據</h2>
    <p class="quiet">每份講義皆標註國教院官方 108 領綱 PDF 實體頁碼與均一／因材網對應連結，方便學員雙向延伸查核。</p>
    <ul>${research.map(([name, url, use]) => `<li>${link(url, name)}：${esc(use)}</li>`).join('')}</ul>
  </section>
</main>
<footer class="site-footer shell">知行學院｜國中全科 108 課綱重點講義（A4 完整版 ＋ A3 橫式全景版）· 簡潔排版 · 科學學習 · 免費下載列印</footer>`);
}

// 1. Always build complete Web Editions (index + 232 A4 web pages + 232 A3 panoramic web pages)
await fs.mkdir(path.join(root, 'chapters'), { recursive: true });
await fs.mkdir(path.join(root, 'a3'), { recursive: true });
await fs.writeFile(path.join(root, 'index.html'), indexPage());
await Promise.all(notes.flatMap(note => [
  fs.writeFile(path.join(root, 'chapters', `${note.id}.html`), a4ChapterPage(note)),
  fs.writeFile(path.join(root, 'a3', `${note.id}.html`), a3ChapterPage(note)),
]));

// 2. Build PDFs when --pdf is passed (supports --sample, --a4-only, --a3-only)
if (process.argv.includes('--pdf')) {
  const sampleOnly = process.argv.includes('--sample');
  const a4Only = process.argv.includes('--a4-only');
  const a3Only = process.argv.includes('--a3-only');
  const doA4 = !a3Only;
  const doA3 = !a4Only;

  await fs.mkdir(path.join(root, 'pdf'), { recursive: true });
  await fs.mkdir(path.join(root, 'pdf-a3'), { recursive: true });
  await fs.mkdir(tmp, { recursive: true });

  const baseCss = await fs.readFile(path.join(root, 'notes.css'), 'utf8');
  const a3ExtraCss = (await fs.readFile(path.join(root, 'notes-a3.css'), 'utf8')).replace(/@import[^;]+;/g, '');
  const a3InlineCss = `${baseCss}\n${a3ExtraCss}`;

  const footerA4 = '<div style="width:100%;text-align:center;font:7.5px \'Microsoft JhengHei\',Arial,sans-serif;color:#556869">知行學院 · 國中 108 課綱完整 A4 科學講義　第 <span class="pageNumber"></span> / <span class="totalPages"></span> 頁</div>';
  const footerA3 = '<div style="width:100%;text-align:center;font:7.5px \'Microsoft JhengHei\',Arial,sans-serif;color:#556869">知行學院 · 國中 108 課綱 A3 橫式全景複習海報講義　第 <span class="pageNumber"></span> / <span class="totalPages"></span> 頁</div>';

  const sampleIds = new Set(['math-1', 'physics-torque-lever', 'biology-abo-blood', 'civics-labor-rights']);
  const buildJobList = format => {
    const list = [
      ...notes.map(note => ({ format, id: note.id, title: note.title, chapters: [note] })),
      ...semesters.map(s => ({
        format, id: `semester-${s.key}`, title: `${s.label}完整重點講義`,
        chapters: notes.filter(note => note.grade === s.grade && note.term === s.term),
      })),
      ...subjects.map(s => ({
        format, id: `subject-${s.id}`, title: `${s.name}全三年重點講義`,
        chapters: notes.filter(note => note.subject === s.id),
      }))
    ];
    return sampleOnly ? list.filter(j => sampleIds.has(j.id)) : list;
  };

  const jobs = [
    ...(doA4 ? buildJobList('a4') : []),
    ...(doA3 ? buildJobList('a3') : []),
  ];

  const resumeMode = process.argv.includes('--resume');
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
  for (const job of jobs) {
    const outPath = path.join(root, job.format === 'a3' ? 'pdf-a3' : 'pdf', `${job.id}.pdf`);
    if (resumeMode && await isValidPdf(outPath)) continue;
    pendingJobs.push(job);
  }
  const singleJobs = pendingJobs.filter(j => j.chapters.length === 1);
  const bundleJobs = pendingJobs.filter(j => j.chapters.length > 1);
  if (resumeMode) console.log(`Resume mode: ${jobs.length - pendingJobs.length} already valid, ${pendingJobs.length} remaining (${singleJobs.length} single + ${bundleJobs.length} bundles)`);

  let totalPages = 0;
  let doneCount = jobs.length - pendingJobs.length;

  async function runJob(session, job) {
    const isA3 = job.format === 'a3';
    const isBundle = job.chapters.length > 1;
    const html = layout(
      job.title,
      `<main>${job.chapters.map(note => isA3 ? renderA3Sheet(note, true) : renderA4Article(note, true)).join('\n')}</main>`,
      { inlineCss: isA3 ? a3InlineCss : baseCss, printOnly: true }
    );
    await session.setContent(html);
    const outDir = isA3 ? 'pdf-a3' : 'pdf';
    const outPath = path.join(root, outDir, `${job.id}.pdf`);
    const printOpts = {
      footerTemplate: isA3 ? footerA3 : footerA4,
      landscape: isA3,
      generateTaggedPDF: !isBundle,
      generateDocumentOutline: !isBundle,
    };
    try {
      await session.printToPdf(outPath, printOpts);
    } catch {
      await session.printToPdf(outPath, { ...printOpts, generateTaggedPDF: false, generateDocumentOutline: false });
    }
    const raw = await fs.readFile(outPath, 'latin1');
    const pages = [...raw.matchAll(/\/Type\s+\/Page\b/g)].length;
    const sizeKb = Math.round(Buffer.byteLength(raw, 'latin1') / 1024);
    const mb = raw.match(/\/MediaBox\s*\[\s*([\d.\s-]+)\]/);
    totalPages += pages;
    doneCount += 1;
    if (sampleOnly || isBundle || doneCount % 40 === 0 || doneCount === jobs.length) {
      console.log(`[${doneCount}/${jobs.length}] ${job.format.toUpperCase()} ${job.id}: ${pages}p, ${sizeKb} KB${mb ? `, MediaBox [${mb[1].trim()}]` : ''}`);
    }
    if (sampleIds.has(job.id)) {
      const w = isA3 ? 1510 : 706;
      const h = isA3 ? 1050 : 1040;
      await session.screenshot(path.join(tmp, `${job.id}-${job.format}.png`), { width: w, height: h });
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

  // Phase 1: Single-chapter PDFs in fresh Chrome batches of 80 (concurrency 4)
  await runInBatches(singleJobs, { batchSize: 80, concurrency: sampleOnly ? 2 : 4 });
  // Phase 2: Multi-chapter semester & subject bundles in fresh Chrome batches of 10 (concurrency 1 for zero OOM)
  await runInBatches(bundleJobs, { batchSize: 10, concurrency: 1 });
  console.log(`PDFs built: ${pendingJobs.length} new files (${totalPages} new pages; ${jobs.length} total target)`);
}

console.log(`Notes built: ${baseNotes.length} chapters + ${addedNotes.length} supplements (${notes.length} A4 web + ${notes.length} A3 panoramic web)`);
