// scripts/build-curriculum-notes.mjs
// Builds Textbook-Grade Large-Typography A4 Study Handouts (Web + PDF) AND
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
import { getPublisherGuideForUnit } from '../dist/publisher-matrix.js';
import { examTypesData } from '../dist/exam-types-data.js';
import { unitWonderData } from '../dist/joyful-learning.js';
import { supplements } from '../dist/supplements.js';
import { getDiagram } from '../dist/diagrams.js';
import { getSubjectIconSVG } from '../dist/lesson-illustrations.js';
import { cases as shortAnswerCases } from '../dist/short-answers.js';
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
const labelFor = { chapter: '核心章節講義', supplement: '課綱完整性補強' };
const general = { label: '教育部十二年國教課綱總綱', url: 'https://edu.law.moe.gov.tw/LawContent.aspx?id=GL002057' };
const learningGuideUrl = 'https://ies.ed.gov/ncee/WWC/PracticeGuide/1/Published';

// Domain accent palettes (matched to notes.css for SVG diagrams)
const domainColors = {
  '語文': { accent: '#0f5c50', soft: '#e6f4f0', tint: '#f3faf8' },
  '數學': { accent: '#184e77', soft: '#e7f2fa', tint: '#f3f9fd' },
  '自然科學': { accent: '#1a6345', soft: '#e7f5ee', tint: '#f3faf6' },
  '社會': { accent: '#7f431e', soft: '#f9eee6', tint: '#fdf7f3' },
  '科技': { accent: '#2b4980', soft: '#eaf0fa', tint: '#f4f7fd' },
  '藝術': { accent: '#6c3a6e', soft: '#f5ebf6', tint: '#fbf5fc' },
  '健康與體育': { accent: '#14666b', soft: '#e6f5f6', tint: '#f2fbfb' },
  '綜合活動': { accent: '#526124', soft: '#f0f5e3', tint: '#f8faf0' },
};

// Load prep-mastery per-subject enrichment (conceptContrasts, examSpectrum, capCount, clinic)
const prepMasteryByUnit = new Map();
for (const s of subjects) {
  const p = path.join(distDir, 'prep-mastery', `${s.id}.json`);
  if (fsSync.existsSync(p)) {
    const parsed = JSON.parse(fsSync.readFileSync(p, 'utf8'));
    for (const [uid, data] of Object.entries(parsed)) {
      prepMasteryByUnit.set(uid, data);
    }
  }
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
  ['01 雙圖解建立骨架', '每章皆配「核心觀念圖解」＋「考場破題心智路線圖」兩大視覺圖表，先建立圖像直覺再讀細項。'],
  ['02 易混辨析＋三版對照', '完整收錄全章重點表、易混觀念紅綠燈對照、康軒／翰林／南一三版焦點與深度補充判準表。'],
  ['03 段考×會考題型全覽', '以舒適大字滿版卡片逐題拆解必考題型與破題 SOP，搭配實戰五步詳解與考場避坑雷達。'],
  ['04 主動提取＋A4／A3 雙印', '內建遮蔽自測、寬敞手寫線與 1/3/7/14 天複習打卡；A3 版由 A4 等比放大 141%，大字超清晰。'],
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

// Truncate only on complete sentence/clause boundaries when a concise summary is needed inside SVG nodes
function conciseText(raw, maxChars = 76) {
  const s = stripMd(raw);
  if (s.length <= maxChars) return s;
  const sub = s.slice(0, maxChars);
  const cut = Math.max(sub.lastIndexOf('。'), sub.lastIndexOf('；'), sub.lastIndexOf('，'), sub.lastIndexOf('、'));
  if (cut >= Math.floor(maxChars * 0.55)) {
    const out = sub.slice(0, cut + 1).replace(/[，、；]$/, '。');
    return out;
  }
  return sub.trim() + '…';
}

function wrapSvgText(raw, maxUnits = 24, maxLines = 6) {
  const text = stripMd(raw);
  const tokens = text.match(/[A-Za-z0-9._%+-]+|[\s]|./gu) || [];
  const weight = tok => [...tok].reduce((n, ch) => n + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 2 : 1.08), 0);
  const noLineStart = /^[。，、；：！？）」』】》〉.,;:!?\)]$/;
  const lines = [];
  let cur = '', u = 0;
  for (const tok of tokens) {
    const w = weight(tok);
    if (u + w > maxUnits && cur.trim() && !(noLineStart.test(tok) && u + w <= maxUnits + 2.2)) {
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

// ============================================================================
// FIGURE 1 FOR SUPPLEMENTS: Zero-Truncation Crisp 3-Pillar Concept Diagram SVG
// ============================================================================
function renderSupplementDiagramSVG(note) {
  const domain = subjectById[note.subject]?.domain || '語文';
  const dc = domainColors[domain] || domainColors['語文'];
  const pts = note.points.slice(0, 3);
  const palettes = [
    { stroke: dc.accent, fill: dc.soft, text: dc.accent },
    { stroke: '#1d5b8c', fill: '#e8f3fb', text: '#164972' },
    { stroke: '#8c4c10', fill: '#fdf3e2', text: '#7d4108' },
  ];

  // ViewBox width 640 => 1 SVG unit ≈ 0.773pt on A4; 13px header ≈ 10pt, 12px body ≈ 9.3pt!
  const parsed = pts.map(([term, meaning, use], i) => {
    const tLines = wrapSvgText(term, 18, 2);
    const mLines = wrapSvgText(meaning, 22, 8);
    const uLines = wrapSvgText(`實例：${use}`, 23, 7);
    const hdrH = tLines.length > 1 ? 46 : 34;
    const bodyH = mLines.length * 18 + 14;
    const useH = uLines.length * 16.5 + 14;
    return { tLines, mLines, uLines, hdrH, bodyH, useH, totalH: hdrH + bodyH + useH + 14, c: palettes[i % 3] };
  });

  const cardH = Math.max(210, ...parsed.map(p => p.totalH));
  const svgH = cardH + 26;
  const cardW = 192;
  const gap = 18;
  const startX = 14;

  const boxes = parsed.map((p, i) => {
    const x = startX + i * (cardW + gap);
    const mStartY = p.hdrH + 20;
    const divY = p.hdrH + p.bodyH + 6;
    const uStartY = divY + 19;
    const midY = 13 + Math.round(cardH / 2);
    const arrow = i < parsed.length - 1
      ? `<path d="M ${x + cardW + 3} ${midY} L ${x + cardW + gap - 6} ${midY}" stroke="${p.c.stroke}" stroke-width="2.2" stroke-linecap="round"/><polygon points="${x + cardW + gap - 1},${midY} ${x + cardW + gap - 9},${midY - 5} ${x + cardW + gap - 9},${midY + 5}" fill="${p.c.stroke}"/>`
      : '';
    return `
      <g transform="translate(${x}, 13)">
        <rect width="${cardW}" height="${cardH}" rx="10" fill="#ffffff" stroke="${p.c.stroke}" stroke-width="1.6"/>
        <rect width="${cardW}" height="${p.hdrH}" rx="10" fill="${p.c.fill}"/>
        <rect y="${p.hdrH - 10}" width="${cardW}" height="10" fill="${p.c.fill}"/>
        <text x="10" y="${p.tLines.length > 1 ? 18 : 22}" font-size="13" font-weight="800" fill="${p.c.text}">
          ${p.tLines.map((ln, idx) => `<tspan x="10" dy="${idx === 0 ? 0 : 17}">${idx === 0 ? `0${i + 1} ` : ''}${esc(ln)}</tspan>`).join('')}
        </text>
        <text x="10" y="${mStartY}" font-size="12" fill="#162627">
          ${p.mLines.map((ln, idx) => `<tspan x="10" dy="${idx === 0 ? 0 : 17.8}">${esc(ln)}</tspan>`).join('')}
        </text>
        <line x1="10" y1="${divY}" x2="${cardW - 10}" y2="${divY}" stroke="#cfdcd8" stroke-width="1" stroke-dasharray="3.5,2.5"/>
        <text x="10" y="${uStartY}" font-size="11.2" fill="#3b5253">
          ${p.uLines.map((ln, idx) => `<tspan x="10" dy="${idx === 0 ? 0 : 16.2}">${esc(ln)}</tspan>`).join('')}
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
      <svg class="concept-svg" viewBox="0 0 640 ${svgH}" width="100%" style="height:auto" role="img" aria-label="${esc(note.title)} 核心架構圖解" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="1" width="638" height="${svgH - 2}" rx="12" fill="#f7faf9" stroke="#ccd9d5" stroke-width="1.2"/>
        ${boxes}
      </svg>
    </div>
    <p class="diagram-caption">${esc(note.core)}</p>
  </div>`;
}

// ============================================================================
// FIGURE 2 FOR ALL 232 CHAPTERS: Exam-Solving Decision & Strategy Flowchart SVG
// ============================================================================
function renderExamFlowDiagramSVG(note) {
  const domain = subjectById[note.subject]?.domain || '語文';
  const dc = domainColors[domain] || domainColors['語文'];

  // ViewBox width 640 => 13px header ≈ 10pt printed, 12px body ≈ 9.3pt printed!
  const s1Text = conciseText(note.clues || `核心焦點：${note.points.slice(0, 3).map(p => p[0]).join('、')}`, 72);
  const archLines = (note.schoolArchetypes || []).slice(0, 3).map((sa, idx) =>
    `${idx + 1}. ${conciseText(sa.title, 34)}`
  );
  const s3Text = conciseText(note.strategy || `先依定義確認條件，再分步推導並核對單位與前提。`, 74);
  const s4Text = conciseText(note.pitfall || '檢查符號、單位與限制條件，避免誤選誘答。', 72);

  const l1 = wrapSvgText(s1Text, 36, 5);
  const l2 = archLines.length ? archLines.flatMap(a => wrapSvgText(a, 36, 2)).slice(0, 6) : wrapSvgText(note.core, 36, 5);
  const l3 = wrapSvgText(s3Text, 36, 5);
  const l4 = wrapSvgText(s4Text, 36, 5);

  const row1H = Math.max(104, Math.max(l1.length, l2.length) * 18.2 + 46);
  const row2H = Math.max(104, Math.max(l3.length, l4.length) * 18.2 + 46);
  const topY = 14;
  const vGap = 24;
  const row2Y = topY + row1H + vGap;
  const svgH = row2Y + row2H + 14;

  const boxW = 290;
  const leftX = 14;
  const rightX = 336;
  const midGapX = leftX + boxW;
  const row1MidY = topY + Math.round(row1H / 2);
  const row2MidY = row2Y + Math.round(row2H / 2);

  const drawBox = (x, y, h, num, title, lines, { stroke, fill, badgeBg, text }) => `
    <g transform="translate(${x}, ${y})">
      <rect width="${boxW}" height="${h}" rx="10" fill="#ffffff" stroke="${stroke}" stroke-width="1.6"/>
      <rect width="${boxW}" height="32" rx="10" fill="${fill}"/>
      <rect y="22" width="${boxW}" height="10" fill="${fill}"/>
      <rect x="9" y="6.5" width="24" height="19" rx="5" fill="${badgeBg}"/>
      <text x="21" y="20" text-anchor="middle" font-size="11.2" font-weight="800" fill="#ffffff">${num}</text>
      <text x="40" y="20.5" font-size="12.8" font-weight="800" fill="${text}">${esc(title)}</text>
      <text x="11" y="51" font-size="12" fill="#162627">
        ${lines.map((ln, idx) => `<tspan x="11" dy="${idx === 0 ? 0 : 18}">${esc(ln)}</tspan>`).join('')}
      </text>
    </g>`;

  const box1 = drawBox(leftX, topY, row1H, '01', '審題抓題眼（題幹關鍵訊號）', l1, {
    stroke: dc.accent, fill: dc.soft, badgeBg: dc.accent, text: dc.accent,
  });
  const box2 = drawBox(rightX, topY, row1H, '02', '鎖定必考題型（段考 × 會考）', l2, {
    stroke: '#1d588a', fill: '#e8f2fa', badgeBg: '#1d588a', text: '#16466f',
  });
  const box3 = drawBox(leftX, row2Y, row2H, '03', '核心破題路徑（出手 SOP）', l3, {
    stroke: '#1c6b48', fill: '#e8f6ef', badgeBg: '#1c6b48', text: '#155237',
  });
  const box4 = drawBox(rightX, row2Y, row2H, '04', '紅燈避坑防線（必檢驗算）', l4, {
    stroke: '#c97b1e', fill: '#fdf3e2', badgeBg: '#9a5208', text: '#7d4105',
  });

  const arrow12 = `<path d="M ${midGapX + 4} ${row1MidY} L ${rightX - 9} ${row1MidY}" stroke="${dc.accent}" stroke-width="2.2" stroke-linecap="round"/><polygon points="${rightX - 2},${row1MidY} ${rightX - 11},${row1MidY - 5} ${rightX - 11},${row1MidY + 5}" fill="${dc.accent}"/>`;
  const midGapY = topY + row1H + Math.round(vGap / 2);
  const arrow23 = `<path d="M ${rightX + Math.round(boxW / 2)} ${topY + row1H + 2} L ${rightX + Math.round(boxW / 2)} ${midGapY} L ${leftX + Math.round(boxW / 2)} ${midGapY} L ${leftX + Math.round(boxW / 2)} ${row2Y - 8}" fill="none" stroke="#1d588a" stroke-width="2" stroke-linejoin="round"/><polygon points="${leftX + Math.round(boxW / 2)},${row2Y - 2} ${leftX + Math.round(boxW / 2) - 5},${row2Y - 10} ${leftX + Math.round(boxW / 2) + 5},${row2Y - 10}" fill="#1d588a"/>`;
  const arrow34 = `<path d="M ${midGapX + 4} ${row2MidY} L ${rightX - 9} ${row2MidY}" stroke="#c97b1e" stroke-width="2.2" stroke-linecap="round"/><polygon points="${rightX - 2},${row2MidY} ${rightX - 11},${row2MidY - 5} ${rightX - 11},${row2MidY + 5}" fill="#c97b1e"/>`;

  return `<div class="diagram-box">
    <div class="diagram-header">
      <div class="diagram-title-group">
        <strong>${esc(note.title)} · 考場解題四步心智路線圖</strong>
        <span class="subtle">考場反射路徑：抓題眼 ➔ 分流題型 ➔ 套用破題策略 ➔ 避坑驗算</span>
      </div>
    </div>
    <div class="diagram-svg-wrap">
      <svg class="exam-flow-svg" viewBox="0 0 640 ${svgH}" width="100%" style="height:auto" role="img" aria-label="${esc(note.title)} 考場解題四步心智路線圖" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="1" width="638" height="${svgH - 2}" rx="12" fill="#f7faf9" stroke="#ccd9d5" stroke-width="1.2"/>
        ${box1}${arrow12}${box2}${arrow23}${box3}${arrow34}${box4}
      </svg>
    </div>
  </div>`;
}

function extractMnemonic(unitId) {
  const raw = unitWonderData[unitId]?.mnemonic || '';
  if (!raw) return '';
  return raw.replace(/^[^：\n]*快樂秒殺口訣[^：\n]*[：:\n]?\s*/u, '').replace(/\s+/g, ' ').trim();
}

function cleanCompleteSentence(text, fallback) {
  const s = stripMd(text);
  if (!s) return fallback;
  // Detect mid-sentence truncation from publisher-matrix (e.g., "...看到的細胞數通常" without terminal punctuation)
  if (s.length > 50 && !/[。！？；」』）\.]$/.test(s)) {
    const cut = Math.max(s.lastIndexOf('。'), s.lastIndexOf('；'), s.lastIndexOf('！'));
    if (cut >= 18) return s.slice(0, cut + 1).replace(/；$/, '。');
    return fallback;
  }
  return s.replace(/；$/, '。');
}

function extractPubFull(unit, worked) {
  const pg = getPublisherGuideForUnit(unit);
  const defaults = {
    康軒: ['生活實境圖解導入', '著重具象情境觀察與基礎規則推演，適合先建立直覺影像。'],
    翰林: ['定義邏輯嚴謹推演', '著重符號規範、雙向條件判準與正反實例對照。'],
    南一: ['跨題圖表素養應用', '著重生活長文情境、圖表轉譯與多步驟遷移推理。'],
  };
  const clsMap = { 康軒: 'knsh', 翰林: 'hl', 南一: 'nani' };
  if (!pg?.versions) {
    return Object.entries(defaults).map(([p, [tag, desc]]) => ({ pub: p, cls: clsMap[p], tag, desc }));
  }
  return ['康軒', '翰林', '南一'].map(p => {
    const v = pg.versions[p] || {};
    let status = stripMd(v.chapterStatus || '')
      .replace(/^本站建議[：:]/, '')
      .replace(new RegExp(`^${p}\\s*`, 'g'), '')
      .replace(new RegExp(`；${p}\\s*`, 'g'), '；')
      .trim();
    const style = stripMd(v.styleTag || '').replace(/^本站建議[：:]/, '').trim();
    const fallbackDesc = p === '南一' && worked?.steps?.length
      ? `解題思維鏈：${worked.steps.slice(0, 2).join(' ➔ ')}`
      : defaults[p][1];
    const desc = cleanCompleteSentence(v.coreFocus, fallbackDesc);
    const tag = (status && !status.startsWith('依 108 課綱')) ? conciseText(status, 48) : (style || defaults[p][0]);
    return { pub: p, cls: clsMap[p], tag, desc };
  });
}

function extractPrepEnrichment(unitId) {
  const pm = prepMasteryByUnit.get(unitId);
  if (!pm) return { contrasts: [], capCount: 0, capSummary: '', midtermLabel: '', clinic: null };

  const contrasts = (pm.prepBridge?.conceptContrasts || [])
    .filter(c => c.concept && !c.concept.includes('基本直球題'))
    .slice(0, 3)
    .map(c => ({
      concept: stripMd(c.concept),
      difference: stripMd(c.difference),
      example: stripMd(c.example),
    }));

  const capCount = Number(pm.capCount || 0);
  let capSummary = '';
  const rawCap = stripMd(pm.teachingDeepDive?.examSpectrum?.capFocus || '');
  if (capCount > 0 && rawCap) {
    // Keep concise first sentence (frequency + pass rate + representative official items)
    const firstSentence = rawCap.split('。').filter(Boolean)[0] || '';
    capSummary = conciseText(firstSentence, 155);
  }

  let midtermLabel = '';
  const rawMid = stripMd(pm.teachingDeepDive?.examSpectrum?.midtermFocus || '');
  const midMatch = rawMid.match(/對應([^（(。]+)/);
  if (midMatch) midtermLabel = midMatch[1].trim();

  const rawClinic = pm.studio?.clinic;
  const clinic = rawClinic?.problem ? {
    problem: stripMd(rawClinic.problem),
    wrongStep: stripMd((rawClinic.work || [])[Math.max(0, (rawClinic.errorAt || 1) - 1)] || ''),
    why: stripMd(rawClinic.why || ''),
    fix: stripMd(rawClinic.fix || ''),
  } : null;

  return { contrasts, capCount, capSummary, midtermLabel, clinic };
}

// Build complete, richly enriched note objects for all 188 core units
const baseNotes = units.map(unit => {
  const alignment = officialAlignment[unit.id];
  const worked = workedCases[unit.id];
  const etFull = examTypesData[unit.id] || {};
  const et = etFull.examType || {};
  const supp = supplements[unit.id] || null;
  const rows = teachingTables[unit.id]?.rows || [];
  const prep = extractPrepEnrichment(unit.id);
  const shortCase = shortAnswerCases[unit.id] || null;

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
    publishers: extractPubFull(unit, worked),
    points: rows.map(row => row.map(c => String(c).trim())),
    contrasts: prep.contrasts,
    capCount: prep.capCount,
    capSummary: prep.capSummary,
    midtermLabel: prep.midtermLabel,
    clinic: prep.clinic,
    shortCase,
    diagramHtml: getDiagram(unit) || '',
    deepSupplement: supp,
    schoolArchetypes: etFull.schoolExamArchetypes || [],
    workedExample: etFull.workedExample || null,
    capLinkedPatterns: capPatternsByChapter.get(unit.id) || [],
    example: worked.problem,
    steps: worked.steps,
    check: worked.check,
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
const supplementNotes = addedNotes.map(note => {
  const firstUnit = unitById[note.links[0]];
  const codeList = note.refs.map(([code]) => code).join('、');
  const linkedPats = capPatternsByChapter.get(note.id) || [];
  const full = {
    ...note,
    kind: 'supplement',
    sourceId: note.sourceId ?? officialAlignment[note.links[0]].sourceId,
    refs: note.refs.map(([code, page, kind = '學習內容']) => ({ code, page, kind })),
    clues: `核心課綱節點：${note.points.map(p => p[0]).join('、')}；題幹常出現與「${firstUnit?.title || note.title}」相連的條件判讀或變式計算。`,
    strategy: `先辨識「${note.points[0][0]}」的前提條件，再結合「${note.points[1][0]}」與「${note.points[2][0]}」分步推理，最後代回原題核對單位與界線。`,
    frequency: `對照均一教育平台與 108 課綱（${codeList}）之國中核心延伸補強節點`,
    mnemonic: `三步串聯記憶：${note.points[0][0]} ➔ ${note.points[1][0]} ➔ ${note.points[2][0]}`,
    publishers: [
      { pub: '康軒', cls: 'knsh', tag: '情境圖解對照', desc: `銜接同冊「${firstUnit?.title || note.title}」，以生活情境與圖表導入「${note.points[0][0]}」核心觀察。` },
      { pub: '翰林', cls: 'hl', tag: '定義判準比較', desc: `強調「${note.points[1][0]}」的嚴謹前提與雙向判準，釐清易混淆概念界線。` },
      { pub: '南一', cls: 'nani', tag: '素養遷移實作', desc: `結合「${note.points[2][0]}」之跨題與生活應用，建議同步搭配均一平台對應單元檢核。` },
    ],
    contrasts: [],
    capCount: linkedPats.reduce((n, p) => n + p.refs.length, 0),
    capSummary: linkedPats.length
      ? `對應歷屆會考高頻練法：${linkedPats.map(p => `「${p.title}」（${p.refs.length} 題參照）`).join('、')}。`
      : '',
    midtermLabel: '',
    clinic: null,
    shortCase: null,
    deepSupplement: null,
    capLinkedPatterns: linkedPats,
    schoolArchetypes: [
      {
        code: '題型一',
        examTiming: '段考基礎概念判別',
        title: `${note.points[0][0]}：定義與情境直接應用`,
        requiredKnowledge: `${note.points[0][1]}（例：${note.points[0][2]}）`,
        sop: `先確認題幹前提是否符合「${note.points[0][0]}」，再套用對應規則與實例判準作答。`,
      },
      {
        code: '題型二',
        examTiming: '段考／會考進階比較',
        title: `${note.points[1][0]}與${note.points[2][0]}整合判讀`,
        requiredKnowledge: `${note.points[1][1]}；${note.points[2][1]}`,
        sop: `將已知數據或文本線索對照表格條件，逐項比較異同並排除誘答選項。`,
      },
      {
        code: '題型三',
        examTiming: '素養推理與跨章遷移',
        title: `${note.title}：綜合生活情境與反例辨識`,
        requiredKnowledge: `${note.core}（銜接主單元「${firstUnit?.title || note.title}」，對應課綱 ${codeList}）。`,
        sop: `依示範推理步驟分步拆解，最後核對前提、單位與適用界線，主動避開易錯陷阱。`,
      },
    ],
    workedExample: null,
    check: `三步防呆檢核：① 確認題幹條件對應哪一項課綱規則 ② 檢查單位、符號與前提邊界 ③ 代回原題驗證是否踩中上方陷阱。`,
    questions: [{
      prompt: note.prompt,
      options: note.options || null,
      answer: null,
      explanation: note.answer,
    }],
    apply: note.apply || `請結合「${note.points[0][0]}」與「${note.points[1][0]}」，舉出一個生活或考題應用實例，並寫出判斷依據與檢核方式。`,
  };
  full.diagramHtml = renderSupplementDiagramSVG(full);
  return full;
});

const notes = [...baseNotes, ...supplementNotes].sort((a, b) =>
  a.grade - b.grade || a.term - b.term || subjects.indexOf(subjectById[a.subject]) - subjects.indexOf(subjectById[b.subject])
);
const noteById = new Map(notes.map(n => [n.id, n]));

// Pre-render Figure 2 (Exam Decision Flowchart SVG) for all 232 notes
for (const note of notes) {
  note.examFlowHtml = renderExamFlowDiagramSVG(note);
}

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
  <meta name="description" content="知行學院國中 108 課綱學霸重點講義（教科書級大字排版 × 雙視覺圖解 × 完整課綱與考題攻略），提供網頁版、A4 主版與 A3 等比放大版 PDF。">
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
// MASTER STUDY HANDOUT ARTICLE (A4 PRIMARY LAYOUT — DIRECTLY ENLARGED 141% FOR A3)
// ============================================================================
function renderStudyNote(note, printOnly = false) {
  const subject = subjectById[note.subject];
  const source = note.sourceId === 'general' ? general : officialSources[note.sourceId];
  const semester = semesters.find(s => s.grade === note.grade && s.term === note.term);
  const resource = getResource(note);
  const related = supplementsByUnit.get(note.id) ?? [];
  const scope = note.scope?.trim();
  const codeSummary = note.refs.map(r => r.code).join(' · ');

  // Clean sequential section counter (01, 02, 03...)
  let secIdx = 0;
  const nextSec = () => String(++secIdx).padStart(2, '0');

  const firstCapPattern = note.capLinkedPatterns?.[0] || null;

  return `<article class="note" data-note-id="${esc(note.id)}" data-domain="${esc(subject.domain)}">
  <!-- Editorial Header -->
  <header class="note-head">
    <div class="note-head-icon">${getSubjectIconSVG(note.subject, 52)}</div>
    <div class="note-head-text">
      <div class="note-head-meta">
        <span class="metadata">${esc(subject.domain)}領域 · ${esc(subject.name)} · ${semester.label}</span>
        <span class="pill${note.kind === 'supplement' ? ' supp' : ''}">${labelFor[note.kind]}</span>
        ${codeSummary ? `<span class="pill">108 課綱 ${esc(codeSummary)}</span>` : ''}
        ${note.capCount > 0 ? `<span class="pill cap-hot">🔥 會考近七年 ${note.capCount} 題</span>` : ''}
      </div>
      <h1>${esc(note.title)}</h1>
      <p class="core"><strong class="core-tag">核心直覺｜</strong>${fmt(note.core)}</p>
    </div>
  </header>

  <!-- Learning Outpost: Symmetric 2-Column Cue & Mnemonic Strip -->
  <div class="prep-strip" aria-label="康乃爾提取線索與記憶口訣">
    <div class="prep-box">
      <div class="prep-box-label">▸ 康乃爾提取線索・考場題眼</div>
      <p>${fmt(note.clues || `核心焦點：${note.points.map(p => p[0]).join('、')}`)}</p>
    </div>
    <div class="prep-box mnemonic-box">
      <div class="prep-box-label">★ 學霸記憶口訣錨點</div>
      <p><span class="recall-target">${fmt(note.mnemonic || note.strategy)}</span></p>
    </div>
  </div>

  <!-- FIGURE 1: Concept Structure Visual Diagram -->
  <section class="note-diagram-card">
    <h2><span class="sec-num">${nextSec()}</span>視覺結構圖解（圖 1：建立核心直覺）</h2>
    ${note.diagramHtml}
  </section>

  <!-- Core Knowledge Comparison Table + Concept Contrasts -->
  <section class="note-section">
    <h2><span class="sec-num">${nextSec()}</span>章節核心重點完整比較表<span class="sec-subtitle">108 課綱關鍵定義 × 課本實例</span></h2>
    <div class="note-table-wrap">
      <table class="note-table">
        <thead><tr><th style="width:21%;">概念／判準</th><th style="width:45%;">核心規則與原理</th><th style="width:34%;">課本實例與應用</th></tr></thead>
        <tbody>
          ${note.points.map(([term, meaning, use]) => `<tr><th scope="row">${fmt(term)}</th><td><span class="recall-target">${fmt(meaning)}</span></td><td><span class="recall-target">${fmt(use)}</span></td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    ${note.contrasts?.length ? `<div class="contrast-block">
      <div class="contrast-title">▲ 易混觀念紅綠燈辨析（考場最常搞混的成對概念）</div>
      <div class="note-table-wrap">
        <table class="note-table contrast-table">
          <thead><tr><th style="width:23%;">易混成對概念</th><th style="width:45%;">關鍵分界與辨析</th><th style="width:32%;">經典對照實例</th></tr></thead>
          <tbody>
            ${note.contrasts.map(c => `<tr><th scope="row">${fmt(c.concept)}</th><td><span class="recall-target">${fmt(c.difference)}</span></td><td><span class="recall-target">${fmt(c.example)}</span></td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>` : ''}
  </section>

  <!-- 3-Publisher Comparison Horizontal Matrix -->
  <section class="note-section pub-section">
    <h2><span class="sec-num">${nextSec()}</span>康軒 · 翰林 · 南一 三版教材焦點對照</h2>
    <div class="note-table-wrap">
      <table class="note-table pub-table">
        <thead><tr><th style="width:28%;">版本與編排焦點</th><th style="width:72%;">課本切入重點與學習提醒</th></tr></thead>
        <tbody>
          ${note.publishers.map(p => `<tr><td><span class="pub-badge ${p.cls}">${esc(p.pub)}</span><span class="pub-tag">${esc(p.tag)}</span></td><td>${esc(p.desc)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  </section>

  <!-- Deep Supplement & Boundary Verification Table (Core Units) -->
  ${note.deepSupplement ? `<section class="full-section">
    <h2><span class="sec-num">${nextSec()}</span>深度補充與邊界檢核：${esc(note.deepSupplement.title)}</h2>
    <ul class="deep-points">
      ${note.deepSupplement.points.map(p => `<li>${fmt(p)}</li>`).join('')}
    </ul>
    <div class="note-table-wrap">
      <table class="note-table">
        <thead><tr><th style="width:22%;">進階辨識</th><th style="width:44%;">解題做法與公式</th><th style="width:34%;">邊界檢核防線</th></tr></thead>
        <tbody>
          ${note.deepSupplement.rows.map(r => `<tr><th scope="row">${fmt(r[0])}</th><td><span class="recall-target">${fmt(r[1])}</span></td><td><span class="recall-target">${fmt(r[2])}</span></td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  </section>` : ''}

  <!-- FIGURE 2: Exam-Solving Decision & Strategy Flowchart SVG -->
  <section class="note-diagram-card">
    <h2><span class="sec-num">${nextSec()}</span>考場破題心智路線圖（圖 2：題型分流與解題決策）</h2>
    ${note.examFlowHtml}
  </section>

  <!-- School Midterm & CAP Exam Archetypes (Full-Width Stacked Cards) -->
  <section class="full-section" id="cap-prep">
    <h2><span class="sec-num">${nextSec()}</span>段考 × 會考 必考題型全覽與破題 SOP</h2>
    ${(note.frequency || note.capSummary || note.strategy) ? `<div class="exam-radar-bar">
      ${note.frequency ? `<p><strong>【命題定位】</strong>${esc(note.frequency)}${note.midtermLabel ? `（${esc(note.midtermLabel)}）` : ''}</p>` : ''}
      ${note.capSummary ? `<p><strong>【會考實況】</strong>${esc(note.capSummary)}</p>` : ''}
      ${note.strategy ? `<p><strong>【核心破題心法】</strong><span class="recall-target">${fmt(note.strategy)}</span></p>` : ''}
    </div>` : ''}
    <div class="archetype-stack">
      ${note.schoolArchetypes.map(sa => `<div class="archetype-card">
        <div class="arch-header">
          <span class="pill">${esc(sa.code)}</span>
          <strong class="arch-title">${fmt(sa.title)}</strong>
          <span class="arch-timing">${esc(sa.examTiming)}</span>
        </div>
        <p class="arch-know"><strong>必備知識：</strong>${fmt(sa.requiredKnowledge)}</p>
        <p class="arch-sop">⚡ 破題 SOP：<span class="recall-target">${fmt(sa.sop)}</span></p>
      </div>`).join('')}
    </div>
  </section>

  <!-- Worked Reasoning + Pitfall Defense Radar (Balanced 2-Column Strip) -->
  <div class="dual-strip">
    <section class="work-card">
      <h2><span class="sec-num">${nextSec()}</span>示範與推理</h2>
      <p class="ex-prompt">${fmt(note.example)}</p>
      <ol class="steps">${note.steps.map(step => `<li><span class="recall-target">${fmt(step)}</span></li>`).join('')}</ol>
    </section>
    <section class="pitfall-card">
      <h2><span class="sec-num">${nextSec()}</span>易錯避坑雷達</h2>
      <p>${fmt(note.pitfall)}</p>
      ${note.check ? `<p class="supp-tip"><strong>【防呆驗算檢核】</strong>${fmt(note.check)}</p>` : ''}
      ${note.clinic ? `<div class="clinic-box">
        <strong class="clinic-hd">【考場抓錯診所】${fmt(note.clinic.problem)}</strong>
        ${note.clinic.wrongStep ? `<p><strong>常見錯步：</strong>${fmt(note.clinic.wrongStep)}</p>` : ''}
        <p><strong>診斷與正解：</strong>${fmt(note.clinic.fix)}</p>
      </div>` : ''}
    </section>
  </div>

  <!-- Authentic 5-Step Exam Practice (Core Units) OR CAP Pattern Variation (Supplements) -->
  ${note.workedExample ? `<section class="full-section">
    <h2><span class="sec-num">${nextSec()}</span>實戰典範例題與五步階梯詳解</h2>
    <div class="exam-worked-box">
      <p class="exam-worked-stem">${fmt(note.workedExample.title)}：${fmt(note.workedExample.stem)}</p>
      <ul class="exam-worked-opts">${note.workedExample.options.map((opt, idx) => `<li><strong>(${'ABCD'[idx]})</strong> ${fmt(opt)}</li>`).join('')}</ul>
      <details class="answer-panel"${printOnly ? ' open' : ''}>
        <summary>✓ 正確答案（${'ABCD'[note.workedExample.answer]}）· 展開五步階梯詳解</summary>
        <div class="answer-body">
          <ol class="exam-steps-list">${note.workedExample.steps.map(st => `<li>${fmt(st)}</li>`).join('')}</ol>
        </div>
      </details>
    </div>
  </section>` : firstCapPattern ? `<section class="full-section">
    <h2><span class="sec-num">${nextSec()}</span>會考高頻變式演練：${esc(firstCapPattern.title)}</h2>
    <div class="exam-worked-box">
      <p class="exam-worked-stem">【原創會考變式】${fmt(firstCapPattern.prompt)}</p>
      <p style="margin-bottom:.45rem;"><strong>解題檢核線索：</strong>${esc(firstCapPattern.clue)}</p>
      <ol class="steps">${firstCapPattern.steps.map(st => `<li><span class="recall-target">${fmt(st)}</span></li>`).join('')}</ol>
      <details class="answer-panel"${printOnly ? ' open' : ''}>
        <summary>✓ 展開變式詳解與避錯提醒</summary>
        <div class="answer-body">
          <p><strong>參考解析：</strong>${fmt(firstCapPattern.answer)}</p>
          <p><strong>考場避錯：</strong>${fmt(firstCapPattern.trap)}</p>
        </div>
      </details>
    </div>
  </section>` : ''}

  <!-- Active Recall Self-Test + Myth Buster + Handwriting Lines + 1/3/7/14 Spaced Repetition -->
  <section class="recall-section">
    <h2><span class="sec-num">${nextSec()}</span>闔上筆記，試著回想（主動提取自測）</h2>
    <ol class="questions">
      ${note.questions.map(q => `<li>${fmt(q.prompt)}${q.options ? `<ul class="options">${q.options.map((option, i) => `<li>${'ABCD'[i]}．${fmt(option)}</li>`).join('')}</ul>` : ''}</li>`).join('')}
      ${note.apply ? `<li><strong>費曼遷移任務：</strong>${fmt(note.apply)}</li>` : ''}
    </ol>
    ${note.shortCase ? `<div class="quick-myth-box">
      <strong>⚡ 一句破迷思快問快答：</strong>${fmt(note.shortCase[0])}<br>
      <span class="quiet">思考提示：${fmt(note.shortCase[1])}</span>
    </div>` : ''}
    <div class="writing-lines" aria-hidden="true"><span></span><span></span></div>
    <details class="answer-panel"${printOnly ? ' open' : ''}>
      <summary>參考解答與自評</summary>
      <div class="answer-body">
        ${note.questions.map((q, idx) => `<p><strong>第 ${idx + 1} 題：</strong>${q.options && Number.isInteger(q.answer) ? `${'ABCD'[q.answer]}（${fmt(q.options[q.answer])}）。` : ''}${fmt(q.explanation)}</p>`).join('')}
        ${note.shortCase ? `<p><strong>一句破迷思解答：</strong>${fmt(note.shortCase[2])}</p>` : ''}
        ${note.deepSupplement?.task ? `<p><strong>進階自測參考：</strong>${fmt(note.deepSupplement.task)} ➔ ${fmt(note.deepSupplement.answer)}</p>` : ''}
        ${note.apply ? `<p><strong>遷移檢核：</strong>對照上方核心比較表與避坑雷達，寫出判斷依據、適用條件與驗算步驟。</p>` : ''}
      </div>
    </details>
    <div class="sr-bar">
      <span><strong>科學間隔複習追蹤（1 / 3 / 7 / 14 天）</strong> <small class="quiet screen-only" id="sr-status"></small></span>
      <div class="sr-checks screen-only" role="group" aria-label="1、3、7、14 天間隔複習打卡">
        <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d1"> D1 初學</label>
        <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d3"> D3 回想</label>
        <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d7"> D7 複檢</label>
        <label class="sr-check-label"><input type="checkbox" class="sr-check" data-stage="d14"> D14 精熟</label>
      </div>
      <div class="sr-print-boxes" aria-hidden="true"><span>□ D1 初學</span><span>□ D3 回想</span><span>□ D7 複檢</span><span>□ D14 精熟</span></div>
    </div>
  </section>

  <!-- Official 108 Curriculum Citations & Links -->
  <footer>
    <p><strong>課綱依據</strong>　${link(source.url, source.label)}${note.refs.length ? `　${note.refs.map(ref => link(`${source.url}#page=${ref.page}`, `${ref.code}（PDF ${ref.page} 頁）`)).join('、')}` : ''}</p>
    ${scope ? `<p><strong>國中課綱範圍</strong>　${esc(scope)}</p>` : ''}
    <p><strong>均一／官方延伸資源</strong>　${resource ? link(resource[1], resource[0]) : '教育部 108 課綱'} · 知行學院學霸講義 A4 主版（A3 版等比放大 141%）${printOnly ? ` · ${link(`${rootUrl}notes/chapters/${note.id}.html`, '線上互動版')} · ${link(`${rootUrl}notes/a3/${note.id}.html`, 'A3 放大版')}` : ''}</p>
    ${printOnly ? '' : `<p class="note-links screen-only"><strong>完整互動教學頁</strong>　${note.links.map(id => link(`../../#/lesson/${id}`, unitById[id].title)).join('、')}${related.length ? ` ｜ <strong>相關課綱補強</strong>　${related.map(item => link(`./${item.id}.html`, item.title)).join('、')}` : ''}</p>`}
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
      <a class="button" download href="./pdf/cap-guide.pdf">⬇ 下載會考題型 A4 PDF</a>
      <a class="button outline" download href="./pdf-a3/cap-guide.pdf">⬇ 下載會考題型 A3 放大版 PDF</a>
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
<footer class="site-footer shell">知行學院｜民國 109–115 年國中教育會考題型與變式演練（A4 主版 ＋ A3 141% 放大版）</footer>`, { prefix: './', cssFile: 'notes.css' });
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

  return layout(`${note.title}（A4 學霸重點講義）`, `${masthead(prefix)}
<main id="main" class="shell note-shell">
  <div class="note-toolbar screen-only">
    <div class="actions">
      <a class="button" download href="../pdf/${note.id}.pdf">⬇ 下載 A4 重點講義 PDF</a>
      <a class="button outline" href="../a3/${note.id}.html">🔍 切換 A3 放大版（141%）</a>
      <a class="button outline" download href="../pdf-a3/${note.id}.pdf">⬇ 下載 A3 放大版 PDF</a>
      <button class="button outline" type="button" id="toggle-recall" aria-pressed="false" hidden>🙈 遮蔽重點自我提取</button>
      <button class="button outline" type="button" id="print-note" hidden>🖨️ 列印 A4</button>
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

  return layout(`${note.title}（A3 等比放大版講義）`, `${masthead(prefix)}
<main id="main" class="a3-shell">
  <div class="note-toolbar screen-only">
    <div class="actions">
      <a class="button" download href="../pdf-a3/${note.id}.pdf">⬇ 下載 A3 放大版 PDF</a>
      <a class="button outline" href="../chapters/${note.id}.html">📄 切換 A4 標準版</a>
      <a class="button outline" download href="../pdf/${note.id}.pdf">⬇ 下載 A4 PDF</a>
      <button class="button outline" type="button" id="toggle-recall" aria-pressed="false" hidden>🙈 遮蔽重點自我提取</button>
      <button class="button outline" type="button" id="print-note" hidden>🖨️ 列印 A3 放大版</button>
    </div>
    <a href="../index.html?subject=${note.subject}#catalog" class="quiet">← 回${esc(subject.name)}目錄</a>
  </div>
  <div class="a3-scale-notice screen-only">
    <span><strong>🔍 A3 等比放大版（297 × 420 mm）</strong>｜直接將 A4 完整講義無損放大 141.4%，分頁結構與圖表比例 100% 一致，字體更大、留白更寬敞，適合教室投影、大紙手寫筆記與護眼閱讀。</span>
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
  return layout('國中 108 課綱學霸重點講義（網頁版 / A4 主版 & A3 141% 放大版 PDF）', `${masthead('./')}
<main id="main" class="shell">
  <header class="intro">
    <p class="overline">臺灣十二年國教 108 課綱 × 學霸筆記講義編排 × 雙視覺圖解 × A4／A3 大字好讀版</p>
    <h1>國中課綱重點筆記與學霸講義</h1>
    <p class="lede">以最易讀的 <strong>A4 教科書級大字版面（10.5pt 正文、每章至少 2 頁＋雙原生 SVG 圖解）</strong>為主體，完整編排 108 課綱定義、易混觀念紅綠燈辨析、康軒／翰林／南一三版焦點、段考×會考必考題型與破題 SOP、實戰五步詳解與主動提取自測。<strong>A3 版本則將 A4 講義直接等比放大 141.4%（297×420mm）</strong>，確保大字護眼與寬敞手寫空間，絕不擠字壓縮。</p>
    <div class="hero-stats">
      <span class="pill">八大領域 · ${subjects.length} 門科目</span>
      <span class="pill">${baseNotes.length} 核心章節 ＋ ${addedNotes.length} 課綱補強 ＝ ${notes.length} 份完整講義</span>
      <span class="pill">雙規格下載：A4 教科書大字版 ＋ A3 等比放大 141% PDF</span>
      <span class="progress-pill" id="notes-progress-pill" hidden></span>
    </div>
    <dl class="study-guide">${guide.map(([label, body]) => `<div><dt>${esc(label)}</dt><dd>${esc(body)}</dd></div>`).join('')}</dl>
    <p class="quiet">科學學習設計參照${link(learningGuideUrl, '美國教育科學研究院學習實務指南')}與提取／間隔記憶實證；課程完整性全面對照均一教育平台、教育部因材網與國教院官方領綱。</p>
  </header>

  <section class="packs-grid" id="downloads" aria-labelledby="downloads-title">
    <div class="pack-card">
      <h2 id="downloads-title">📦 依學期下載整冊講義 PDF（A4 標準大字版 ／ A3 等比放大版）</h2>
      <p class="quiet">收錄該學期全部核心章節與課綱補強，含雙 SVG 圖解、易混辨析、三版對照、段考／會考題型與五步詳解。A3 冊為 A4 冊直接放大 141.4% 之大字護眼版。</p>
      <div class="actions" style="margin-top:.7rem;">
        <strong class="quiet" style="min-width:6.2rem;">A4 標準大字冊：</strong>
        ${semesters.map(s => `<a class="button outline" download href="./pdf/semester-${s.key}.pdf">⬇ ${s.label} A4</a>`).join('')}
      </div>
      <div class="actions" style="margin-top:.55rem;">
        <strong class="quiet" style="min-width:6.2rem;">A3 放大 141%：</strong>
        ${semesters.map(s => `<a class="button" download href="./pdf-a3/semester-${s.key}.pdf">🔍 ${s.label} A3</a>`).join('')}
      </div>
      <div class="actions" style="margin-top:.65rem;padding-top:.65rem;border-top:1px dashed var(--line);">
        <strong class="quiet" style="min-width:6.2rem;">會考題型專冊：</strong>
        <a class="button outline" href="./cap.html">📖 線上讀會考 62 種題型</a>
        <a class="button outline" download href="./pdf/cap-guide.pdf">⬇ 會考題型 A4 PDF</a>
        <a class="button" download href="./pdf-a3/cap-guide.pdf">🔍 會考題型 A3 放大 PDF</a>
      </div>
    </div>

    <div class="pack-card">
      <h2>📚 依學科下載全三年總複習 PDF（21 門科目 · A4 主版 ＋ A3 放大版）</h2>
      <p class="quiet">適合段考分科衝刺與國三會考總複習，一次打包國中三年完整雙圖解、易混辨析、三版表格與必考題型解析。</p>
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
              <a class="button" style="flex:1;min-height:1.95rem;padding:.2rem .4rem;font-size:.78rem;" download href="./pdf-a3/subject-${s.id}.pdf">A3 放大 ↓</a>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </section>

  <section class="catalog" id="catalog" aria-labelledby="catalog-title">
    <h2 id="catalog-title">🗂️ 找章節（線上學霸筆記 · A3 放大預覽 · A4／A3 PDF 下載）</h2>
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
<footer class="site-footer shell">知行學院｜國中全科 108 課綱學霸重點講義（A4 教科書大字版 ＋ A3 141% 等比放大版）· 免費下載列印</footer>`);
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

  const footerA4 = '<div style="width:100%;text-align:center;font:8.5px \'Microsoft JhengHei\',Arial,sans-serif;color:#4f6465">知行學院 · 國中 108 課綱學霸重點講義（A4 主版）　第 <span class="pageNumber"></span> / <span class="totalPages"></span> 頁</div>';
  const footerA3 = '<div style="width:100%;text-align:center;font:12px \'Microsoft JhengHei\',Arial,sans-serif;color:#4f6465">知行學院 · 國中 108 課綱學霸重點講義（A3 放大 141% 版）　第 <span class="pageNumber"></span> / <span class="totalPages"></span> 頁</div>';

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

  const sampleIds = new Set(['math-1', 'biology-1', 'chinese-1', 'physics-torque-lever', 'biology-abo-blood', 'civics-labor-rights']);

  // Unified job list: each job renders HTML ONCE, then outputs A4 PDF and/or A3 enlarged PDF!
  const allJobs = [
    ...notes.map(note => ({ id: note.id, title: note.title, kind: 'single', chapters: [note] })),
    { id: 'cap-guide', title: '歷屆會考題型與變式演練', kind: 'bundle', isCapGuide: true },
    ...semesters.map(s => ({
      id: `semester-${s.key}`, title: `${s.label}完整重點講義`, kind: 'bundle',
      chapters: notes.filter(note => note.grade === s.grade && note.term === s.term),
    })),
    ...subjects.map(s => ({
      id: `subject-${s.id}`, title: `${s.name}全三年重點講義`, kind: 'bundle',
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
      : `<main>${job.chapters.map(note => renderStudyNote(note, true)).join('\n')}</main>`;
    const html = layout(job.title, bodyHtml, { inlineCss: pdfCss, printOnly: true });

    await session.setContent(html);

    let a4Res = null;
    let a3Res = null;
    const tagOpts = { generateTaggedPDF: !isBundle, generateDocumentOutline: !isBundle };

    if (job.needA4) {
      a4Res = await printWithFallback(session, path.join(root, 'pdf', `${job.id}.pdf`), { ...a4PrintBase, ...tagOpts });
      totalA4Pages += a4Res.pages;
    }
    if (job.needA3) {
      a3Res = await printWithFallback(session, path.join(root, 'pdf-a3', `${job.id}.pdf`), { ...a3PrintBase, ...tagOpts });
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
  await runInBatches(singleJobs, { batchSize: 60, concurrency: sampleOnly ? 2 : 4 });
  // Phase 2: Multi-chapter semester/subject/CAP bundles in fresh Chrome batches of 6 (concurrency 1 for zero OOM)
  await runInBatches(bundleJobs, { batchSize: 6, concurrency: 1 });
  console.log(`PDFs built: ${pendingJobs.length} jobs (A4 ${totalA4Pages}p, A3 ${totalA3Pages}p, parity mismatches: ${parityMismatches})`);
}

console.log(`Notes built: ${baseNotes.length} chapters + ${addedNotes.length} supplements (${notes.length} A4 web + ${notes.length} A3 enlarged web + cap.html)`);
