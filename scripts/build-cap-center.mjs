// 產生「會考備戰站」三個輕量頁面（考古題下載／依單元與隨機練習／課綱單元總表）所需的資料檔。
// 來源：dist/downloads/cap 實際檔案、dist/cap-bank.json（已完成 108 課綱對照校核）、dist/curriculum.js、dist/official-alignment-data.js、講義與筆記 PDF。
// 輸出：dist/lite/data.js、dist/practice/bank.json
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve('dist');
const rel = (...p) => path.join(root, ...p);
const exists = (p) => fs.existsSync(rel(p));
const size = (p) => fs.statSync(rel(p)).size;

const SUBJECT_LABEL = {
  chinese: '國文', english: '英語閱讀', listening: '英語聽力', math: '數學',
  social: '社會', science: '自然', writing: '寫作測驗', answers: '參考答案', notes: '試題說明'
};
const ORDER = ['chinese', 'english', 'listening', 'math', 'social', 'science', 'writing', 'answers', 'notes'];

// ---------- 歷屆試題（以實際檔案為準） ----------
const capDir = rel('downloads', 'cap');
const byYear = new Map();
for (const name of fs.readdirSync(capDir).sort()) {
  const m = name.match(/^(\d{3})-(xindian-retest-)?([a-z]+)\.(pdf|zip|mp3)$/);
  if (!m) continue;
  const [, y, retest, subject, ext] = m;
  if (!SUBJECT_LABEL[subject]) continue;
  const key = y + (retest ? 'R' : '');
  if (!byYear.has(key)) byYear.set(key, { year: Number(y), retest: Boolean(retest), items: [] });
  byYear.get(key).items.push({ s: subject, ext, path: `downloads/cap/${name}`, bytes: size(`downloads/cap/${name}`) });
}
const papers = [...byYear.values()]
  .sort((a, b) => b.year - a.year || Number(a.retest) - Number(b.retest))
  .map((p) => ({
    ...p,
    note: p.year === 102 ? '試辦年' : p.retest ? '新店高中考場重考' : '',
    items: p.items.sort((a, b) => ORDER.indexOf(a.s) - ORDER.indexOf(b.s) || (a.ext === 'pdf' ? -1 : 1))
  }));

// ---------- 官方試題分析 ----------
const analysis = [];
const anaDir = rel('downloads', 'cap-analysis');
if (fs.existsSync(anaDir)) {
  for (const name of fs.readdirSync(anaDir).sort()) {
    const m = name.match(/^(\d{3})-([a-z]+)\.pdf$/);
    if (m) analysis.push({ year: Number(m[1]), s: m[2], path: `downloads/cap-analysis/${name}`, bytes: size(`downloads/cap-analysis/${name}`) });
  }
}

// ---------- 互動題庫（含可靠 108 課綱單元對應、官方通過率與已核實解析） ----------
const bank = JSON.parse(fs.readFileSync(rel('cap-bank.json'), 'utf8'));
const groups = {};
for (const g of bank.groups) groups[g.id] = { img: g.crops.map((c) => c.src), text: g.text || '' };
const questions = [];
const unitCapCounts = new Map();
const TEMPLATED = /^掌握「.+」之核心觀念與解題邏輯$/;

for (const q of bank.questions) {
  if (!q.answer || q.kind === 'written') continue; // 非選擇題無單一答案，不進選擇題隨機練習
  const uids = Array.isArray(q.unitIds) ? q.unitIds : [];
  for (const uid of uids) unitCapCounts.set(uid, (unitCapCounts.get(uid) || 0) + 1);

  const isAiReady = q.explanation?.provenance?.status === 'ai-derived' && q.explanation.answer === q.answer;
  const rawKey = q.officialObjective
    || (TEMPLATED.test(q.explanation?.keyIdea || '') ? '' : (q.explanation?.keyIdea || '').replace(/^掌握核心概念[:：]\s*/, ''));

  const item = {
    id: q.id,
    y: q.year,
    s: q.subject,
    n: q.number,
    img: q.crops.map((c) => c.src),
    g: q.groupId || undefined,
    au: q.audio || undefined,
    opt: q.optionLetters || 'ABCD',
    a: q.answer,
    u: uids,
    oc: (q.officialCodes || []).length ? q.officialCodes : undefined,
    k: isAiReady ? (q.explanation.keyIdea || rawKey) : rawKey,
    pr: Number.isFinite(q.analysis?.passRate) ? Math.round(q.analysis.passRate * 100) : undefined,
    disc: Number.isFinite(q.analysis?.discrimination) ? Number(q.analysis.discrimination.toFixed(2)) : undefined,
    op: q.analysis?.optionPercent || undefined,
    ap: q.analysisRef?.page || undefined,
  };
  if (isAiReady) {
    item.ex = {
      ai: 1,
      s: q.explanation.steps || [],
      o: q.explanation.options || {},
      t: q.explanation.trap || '',
      h: q.explanation.hint || '',
    };
  }
  questions.push(item);
}

fs.mkdirSync(rel('practice'), { recursive: true });
fs.writeFileSync(rel('practice', 'bank.json'), JSON.stringify({ groups, questions }));

// ---------- 課綱單元（整合官方 108 代碼、真實會考題數、觀念／例題／避坑摘要） ----------
const cur = await import(pathToFileURL(rel('curriculum.js')).href);
const official = await import(pathToFileURL(rel('official-alignment-data.js')).href);

const units = cur.units.map((u) => {
  const codes = (official.officialAlignment[u.id]?.refs || []).map((r) => r.code);
  return {
    id: u.id,
    s: u.subject,
    g: u.grade,
    t: u.term,
    title: u.title,
    c: u.concept.split('。')[0] + '。',
    ex: u.example || '',
    pf: u.pitfall || '',
    m: u.minutes,
    h: exists(`downloads/handouts/${u.id}.pdf`) ? 1 : 0,
    nt: exists(`notes/pdf/${u.id}.pdf`) ? 1 : 0,
    cap: unitCapCounts.get(u.id) || 0,
    codes,
  };
});
const subjects = cur.subjects.map((s) => ({
  id: s.id, name: s.name, domain: s.domain, icon: s.icon,
  tint: s.tint, accent: s.accent, sum: exists(`notes/pdf/subject-${s.id}.pdf`) ? 1 : 0
}));
const chapterTitle = (id) => {
  const f = rel('notes', 'chapters', `${id}.html`);
  if (!fs.existsSync(f)) return '';
  const m = fs.readFileSync(f, 'utf8').match(/<h1[^>]*>([^<]+)/);
  return m ? m[1].trim() : '';
};
for (const u of units) u.ch = exists(`notes/chapters/${u.id}.html`) ? 1 : 0;

// 專題補強筆記（跨單元主題）
const topics = fs.readdirSync(rel('notes', 'pdf'))
  .filter((n) => n.endsWith('.pdf') && !/^(subject-|semester-|cap-)/.test(n) && !/-\d+\.pdf$/.test(n))
  .map((n) => {
    const id = n.replace(/\.pdf$/, '');
    return { id, s: id.split('-')[0], title: chapterTitle(id) || id, ch: exists(`notes/chapters/${id}.html`) ? 1 : 0 };
  });

// 六學期總複習講義
const semesters = [];
for (const g of [7, 8, 9]) for (const t of [1, 2]) {
  const p = `notes/pdf/semester-${g}-${t}.pdf`;
  if (exists(p)) semesters.push({ g, t, path: p, bytes: size(p) });
}

const mappedUnits = units.filter((u) => u.cap > 0).length;
const aiQuestions = questions.filter((q) => q.ex?.ai).length;

const data = {
  generatedAt: new Date().toISOString().slice(0, 10),
  subjectLabel: SUBJECT_LABEL,
  papers, analysis, units, subjects, topics, semesters,
  capGuide: exists('notes/pdf/cap-guide.pdf') ? 'notes/pdf/cap-guide.pdf' : '',
  stats: {
    years: new Set(papers.map((p) => p.year)).size,
    paperFiles: papers.reduce((n, p) => n + p.items.length, 0),
    questions: questions.length,
    units: units.length,
    mappedUnits,
    aiQuestions,
  }
};
fs.mkdirSync(rel('lite'), { recursive: true });
fs.writeFileSync(rel('lite', 'data.js'), '// 由 scripts/build-cap-center.mjs 產生，請勿手動修改\nexport const DATA = ' + JSON.stringify(data) + ';\n');
console.log(`lite/data.js: ${data.stats.years} 年 ${data.stats.paperFiles} 檔 · ${units.length} 單元 (${mappedUnits} 單元有會考題) · practice/bank.json ${questions.length} 題 (${aiQuestions} 題完整逐題解析)`);
