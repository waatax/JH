// scripts/build-prep-mastery-2026.mjs
// Validates and compiles scripts/prep-mastery-2026-sources/*.json into dist/prep-mastery/<subject>.json.
// Supports `--batch <path>` for per-batch validation during parallel authoring.
// Enforces:
// 1. Complete schema: prepBridge (prerequisite, coreIntuition, 3 conceptContrasts, preCheck),
//    teachingDeepDive (3 keyFrameworks, examSpectrum: prepFocus/midtermFocus/capFocus),
//    workedExamples (3 distinct-tier original examples: 預備/段考/會考, 4 options, 3+ steps, 4 optionDiagnostics, commonMistake),
//    appliedLab (scenarioTitle, context, 3 guidedTasks, 3 selfEvalRubric)
// 2. Answer integrity (4 distinct options, integer answer 0..3, optionDiagnostics length 4, answer matches)
// 3. Zero duplicate stems across existing examDrills / examTypesData / mastery-2026 + new examples
// 4. Zero boilerplate/placeholder phrases
// 5. 解析與答案一致：例題末步標示的選項字母必須等於 answer
// 內容增幅由 scripts/check-expansion.mjs 以「扣除跨課重複句」的方式統計

import fs from 'node:fs';
import path from 'node:path';
import { units, unitById } from '../dist/curriculum.js';
import { examTypesData } from '../dist/exam-types-data.js';
import { examDrills } from '../dist/exam-drills-data.js';
import mathStudio from './prep-math-studio.mjs';
import lifeStudio from './prep-life-studio.mjs';

const CORE_STUDIO_PATH = 'scripts/prep-core-studio.generated.json';
const coreStudio = fs.existsSync(CORE_STUDIO_PATH)
  ? JSON.parse(fs.readFileSync(CORE_STUDIO_PATH, 'utf8'))
  : {};
const capSubjects = new Set(['chinese', 'english', 'biology', 'physics', 'chemistry', 'earth', 'history', 'geography', 'civics']);
const studios = { ...mathStudio, ...lifeStudio, ...coreStudio };

const SRC_DIR = 'scripts/prep-mastery-2026-sources';
const OUT_DIR = 'dist/prep-mastery';

const norm = s => String(s ?? '').replace(/\s/g, '');
const countChars = s => [...norm(s)].length;


const args = process.argv.slice(2);
const batchIdx = args.indexOf('--batch');
const singleBatchPath = batchIdx >= 0 ? args[batchIdx + 1] : null;
const allowPartial = args.includes('--partial') || Boolean(singleBatchPath);

let sourceFiles = [];
if (singleBatchPath) {
  sourceFiles = [singleBatchPath];
} else if (fs.existsSync(SRC_DIR)) {
  sourceFiles = fs.readdirSync(SRC_DIR).filter(f => f.endsWith('.json')).sort().map(f => path.join(SRC_DIR, f));
}

// 藍圖中的 LaTeX 記號轉為一般 Unicode；頁面以純文字顯示，只另外支援 **粗體**
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', n: 'ⁿ' };
const SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄' };
const tex = t => t
  .replace(/\\text\{([^{}]*)\}/g, '$1')
  .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '（$1）÷（$2）')
  .replace(/\\uparrow/g, '↑').replace(/\\downarrow/g, '↓').replace(/\\to/g, '→')
  .replace(/\\div/g, '÷').replace(/\\approx/g, '≈')
  .replace(/\^\{([^{}]*)\}|\^([\dn])/g, (_, a, b) => { const v = a ?? b; return [...v].every(c => SUP[c]) ? [...v].map(c => SUP[c]).join('') : `^(${v})`; })
  .replace(/_\{([^{}]*)\}|_(\d)/g, (_, a, b) => { const v = a ?? b; return [...v].every(c => SUB[c]) ? [...v].map(c => SUB[c]).join('') : `（${v}）`; });
const plain = s => s.replace(/([（(][A-D][）)])\s*(?:史實)?100% ?(?:完全)?(?:精準|正確|吻合)/g, '$1 正確').replace(/(?<!NT)\$([^$\n]{1,120}?)(?<!NT)\$/g, (_, t) => tex(t));
const deepPlain = v => typeof v === 'string' ? plain(v)
  : Array.isArray(v) ? v.map(deepPlain)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepPlain(x)])) : v;

// 答案位置平衡：早期稿件的正解過半落在 B。以題幹雜湊決定目標位置，把正解與該位置的選項對調，
// 並同步改寫解析中的選項字母；若解析含有無法確定是否為選項代號的 A–D（如血型、變數），整題保持原樣。
const L = 'ABCD';
const REF = /([（(]\s*)([A-D])(?=\s*[）)])|((?:排除|選項?|答案[為是]?|誤選|正解為?|故選)\s?)([A-D])(?![A-Za-z0-9′'’])/g;
const hash = t => [...t].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7);
let moved = 0, kept = 0;
function balance(q, stemKey, listKeys, textKeys) {
  const from = q.answer, to = hash(q[stemKey]) % 4;
  if (from === to) return;
  const texts = [...listKeys.flatMap(k => q[k] || []), ...textKeys.map(k => q[k] || '')];
  const unclear = t => /(?<![A-Za-z0-9])[A-D](?![A-Za-z0-9])/.test(t.replace(REF, '').replace(/(?<![A-Za-z])A (?=[a-z])/g, ''));
  if (texts.some(unclear) || [q[stemKey], ...q.options].some(t => /[（(][A-D][）)]|選項\s?[A-D]/.test(t))) { kept++; return; }
  const sw = c => c === L[from] ? L[to] : c === L[to] ? L[from] : c;
  const fix = t => t.replace(REF, (m, p, a, w, b) => a ? p + sw(a) : w + sw(b));
  for (const k of listKeys) q[k] = q[k].map(fix);
  for (const k of textKeys) if (q[k]) q[k] = fix(q[k]);
  for (const k of ['options', listKeys[1]]) [q[k][from], q[k][to]] = [q[k][to], q[k][from]];
  q.answer = to;
  moved++;
}

const merged = {};
const errors = [];

for (const filePath of sourceFiles) {
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    errors.push(`${filePath}: JSON parse error: ${err.message}`);
    continue;
  }
  for (const [uid, entry] of Object.entries(parsed)) {
    if (!unitById[uid]) {
      errors.push(`${filePath}: Unknown unit id "${uid}"`);
      continue;
    }
    if (merged[uid]) {
      errors.push(`${filePath}: Duplicate unit id "${uid}"`);
      continue;
    }
    merged[uid] = deepPlain(entry);
  }
}

const FORBIDDEN_PHRASES = [
  '以上皆是',
  '以上皆非',
  'TBD',
  'TODO',
  'Lorem ipsum',
  '與題幹條件不符，或存在觀念混淆',
  '經推導計算求得對應結果',
  '完全符合題幹核心要求與推導結論',
  '在準備學校段考與未來技高',
  '【進階遷移情境】',
];

// Collect existing question stems to prevent any duplication
const existingStems = new Set();
for (const u of units) {
  for (const q of (u.questions || [])) existingStems.add(norm(q.prompt));
  const et = examTypesData[u.id];
  if (et) {
    for (const k of ['workedExample', 'followUpPractice', 'periodicExamPractice']) {
      if (et[k]?.stem) existingStems.add(norm(et[k].stem));
    }
  }
  const d = examDrills[u.id];
  if (d) for (const q of (d.qs || [])) existingStems.add(norm(q.q));
}

export function extractPrepMasteryStrings(entry) {
  if (!entry) return [];
  const pb = entry.prepBridge || {};
  const td = entry.teachingDeepDive || {};
  const exs = entry.workedExamples || [];
  const lab = entry.appliedLab || {};
  return [
    pb.prerequisite,
    pb.coreIntuition,
    ...(pb.conceptContrasts || []).flatMap(c => [c.concept, c.difference, c.example]),
    pb.preCheck?.q,
    ...(pb.preCheck?.options || []),
    ...(pb.preCheck?.steps || []),
    ...(pb.preCheck?.optionNotes || []),
    pb.preCheck?.takeaway,
    ...(td.keyFrameworks || []).flatMap(f => [f.name, f.whenToUse, f.procedure, f.pitfallGuard]),
    td.examSpectrum?.prepFocus,
    td.examSpectrum?.midtermFocus,
    td.examSpectrum?.capFocus,
    ...exs.flatMap(ex => [
      ex.tier, ex.title, ex.stem,
      ...(ex.options || []),
      ...(ex.thinkingSteps || []),
      ...(ex.optionDiagnostics || []),
      ex.commonMistake,
    ]),
    lab.scenarioTitle,
    lab.context,
    ...(lab.guidedTasks || []).flatMap(t => [t.task, t.guide]),
    ...(lab.selfEvalRubric || []),
  ].filter(s => typeof s === 'string' && s.trim().length > 0);
}

// 只有正解附長括號說明時會洩漏答案：說明已寫在選項診斷，選項中移除（題目本身在問成因者除外）
const NOTE = /（[^（）]{8,}）/g;
const trimLeak = (stem, q) => {
  if (stem.includes('成因')) return;
  const right = q.options[q.answer];
  if (!right.match(NOTE) || q.options.some((o, i) => i !== q.answer && o.match(NOTE))) return;
  const cut = right.replace(NOTE, '');
  if (cut.length >= 4 && !q.options.includes(cut)) q.options[q.answer] = cut;
};

for (const m of Object.values(merged)) {
  if (m.prepBridge?.preCheck?.options?.length === 4) trimLeak(m.prepBridge.preCheck.q, m.prepBridge.preCheck);
  for (const ex of m.workedExamples || []) if (ex.options?.length === 4) trimLeak(ex.stem, ex);
  if (m.prepBridge?.preCheck?.options?.length === 4) balance(m.prepBridge.preCheck, 'q', ['steps', 'optionNotes'], ['takeaway']);
  for (const ex of m.workedExamples || []) if (ex.options?.length === 4) balance(ex, 'stem', ['thinkingSteps', 'optionDiagnostics'], ['commonMistake']);
}

const newStems = new Set();
const outData = {};

const targetUnits = singleBatchPath
  ? Object.keys(merged).map(id => unitById[id]).filter(Boolean)
  : units;

for (const u of targetUnits) {
  const m = merged[u.id];
  const tag = u.id;
  if (!m) {
    if (!allowPartial) errors.push(`${tag}: missing prep-mastery-2026 entry`);
    continue;
  }

  // Forbidden phrase scan
  const serialized = JSON.stringify(m);
  for (const bad of FORBIDDEN_PHRASES) {
    if (serialized.includes(bad)) errors.push(`${tag}: contains forbidden boilerplate "${bad}"`);
  }

  // 1. prepBridge
  const pb = m.prepBridge;
  if (!pb || typeof pb !== 'object') {
    errors.push(`${tag}: missing prepBridge`);
  } else {
    if (countChars(pb.prerequisite) < 60) errors.push(`${tag}: prepBridge.prerequisite < 60 chars (${countChars(pb.prerequisite)})`);
    if (countChars(pb.coreIntuition) < 80) errors.push(`${tag}: prepBridge.coreIntuition < 80 chars (${countChars(pb.coreIntuition)})`);
    if (!Array.isArray(pb.conceptContrasts) || pb.conceptContrasts.length < 3) {
      errors.push(`${tag}: prepBridge.conceptContrasts must have >= 3 items`);
    } else {
      pb.conceptContrasts.forEach((c, i) => {
        if (countChars(c.concept) < 5 || countChars(c.difference) < 25 || countChars(c.example) < 15) {
          errors.push(`${tag}: conceptContrasts[${i}] too brief`);
        }
      });
    }
    const pc = pb.preCheck;
    if (!pc || countChars(pc.q) < 16 || !Array.isArray(pc.options) || pc.options.length !== 4 ||
        new Set(pc.options.map(norm)).size !== 4 || !Number.isInteger(pc.answer) || pc.answer < 0 || pc.answer > 3 ||
        !Array.isArray(pc.steps) || pc.steps.length < 2 ||
        !Array.isArray(pc.optionNotes) || pc.optionNotes.length !== 4 || countChars(pc.takeaway) < 12) {
      errors.push(`${tag}: prepBridge.preCheck malformed or incomplete`);
    } else {
      const sn = norm(pc.q);
      if (existingStems.has(sn) || newStems.has(sn)) errors.push(`${tag}: preCheck stem duplicates another question`);
      newStems.add(sn);
    }
  }

  // 2. teachingDeepDive
  const td = m.teachingDeepDive;
  if (!td || typeof td !== 'object') {
    errors.push(`${tag}: missing teachingDeepDive`);
  } else {
    if (!Array.isArray(td.keyFrameworks) || td.keyFrameworks.length < 3) {
      errors.push(`${tag}: teachingDeepDive.keyFrameworks must have >= 3 items`);
    } else {
      td.keyFrameworks.forEach((f, i) => {
        if (countChars(f.name) < 5 || countChars(f.whenToUse) < 8 || countChars(f.procedure) < 35 || countChars(f.pitfallGuard) < 15) {
          errors.push(`${tag}: keyFrameworks[${i}] too brief`);
        }
      });
    }
    const es = td.examSpectrum;
    if (!es || countChars(es.prepFocus) < 50 || countChars(es.midtermFocus) < 50 || countChars(es.capFocus) < 50) {
      errors.push(`${tag}: examSpectrum (prepFocus/midtermFocus/capFocus) missing or too brief`);
    }
  }

  // 3. workedExamples (3 tiers: 預備 / 段考 / 會考)
  if (!Array.isArray(m.workedExamples) || m.workedExamples.length < 3) {
    errors.push(`${tag}: workedExamples must have >= 3 complete examples`);
  } else {
    m.workedExamples.forEach((ex, i) => {
      if (countChars(ex.tier) < 4 || countChars(ex.title) < 5 || countChars(ex.stem) < 18) {
        errors.push(`${tag}: workedExamples[${i}] missing tier/title/stem`);
      }
      if (!Array.isArray(ex.options) || ex.options.length !== 4 || new Set(ex.options.map(norm)).size !== 4) {
        errors.push(`${tag}: workedExamples[${i}] must have 4 distinct options`);
      }
      if (!Number.isInteger(ex.answer) || ex.answer < 0 || ex.answer > 3) {
        errors.push(`${tag}: workedExamples[${i}] invalid answer index`);
      }
      if (!Array.isArray(ex.thinkingSteps) || ex.thinkingSteps.length < 3 || ex.thinkingSteps.some(s => countChars(s) < 8)) {
        errors.push(`${tag}: workedExamples[${i}] needs >= 3 thinkingSteps`);
      }
      if (!Array.isArray(ex.optionDiagnostics) || ex.optionDiagnostics.length !== 4 || ex.optionDiagnostics.some(s => countChars(s) < 5)) {
        errors.push(`${tag}: workedExamples[${i}] needs 4 thorough optionDiagnostics`);
      }
      if (countChars(ex.commonMistake) < 15) {
        errors.push(`${tag}: workedExamples[${i}] commonMistake too brief`);
      }
      const lastStep = ex.thinkingSteps?.at(-1) || '';
      const claimed = lastStep.match(/(?:選|答案為|答案是|正解為?|為)\s*[（(]\s*([A-D])\s*[）)]/);
      if (claimed && claimed[1] !== 'ABCD'[ex.answer]) errors.push(`${tag}: workedExamples[${i}] 解析寫 (${claimed[1]})，answer 為 ${'ABCD'[ex.answer]}`);
      ex.optionDiagnostics?.forEach((d, k) => {
        if ((k === ex.answer && /^(【誤區】|錯誤)/.test(d)) || (k !== ex.answer && /^(【正確】|正確)[：:]?/.test(d))) errors.push(`${tag}: workedExamples[${i}] 選項診斷 ${'ABCD'[k]} 與答案矛盾：${d.slice(0, 40)}`);
      });
      const sn = norm(ex.stem);
      if (existingStems.has(sn) || newStems.has(sn)) errors.push(`${tag}: workedExamples[${i}] stem duplicates another question`);
      newStems.add(sn);
    });
  }

  // 4. appliedLab
  const lab = m.appliedLab;
  if (!lab || countChars(lab.scenarioTitle) < 5 || countChars(lab.context) < 40 ||
      !Array.isArray(lab.guidedTasks) || lab.guidedTasks.length < 3 ||
      lab.guidedTasks.some(t => countChars(t.task) < 4 || countChars(t.guide) < 25) ||
      !Array.isArray(lab.selfEvalRubric) || lab.selfEvalRubric.length < 3 ||
      lab.selfEvalRubric.some(r => countChars(r) < 10)) {
    errors.push(`${tag}: appliedLab malformed or too brief`);
  }

  // 5. 找錯與完整示範（全 188 課：數學、藝能生活，以及透過 deep-tutor 產出的 127 課會考核心科 studio）
  const st = studios[u.id];
  if (!capSubjects.has(u.subject) || st) {
    if (!st || st.clinic?.length !== 5 || st.clinic[1].length < 3 || !(st.clinic[2] >= 1 && st.clinic[2] <= st.clinic[1].length) ||
        st.written?.length !== 3 || st.written[1].length < 4 || st.written[2].length < 3 || !(st.drills?.length >= 2) || st.drills.some(d => d.length !== 3 || d.some(x => !x.trim()))) {
      errors.push(`${tag}: studio malformed`);
    } else {
      const [problem, work, errorAt, why, fix] = st.clinic, [stem, solution, checks] = st.written;
      m.studio = { clinic: { problem, work, errorAt, why, fix }, written: { stem, solution, checks }, drills: st.drills.map(([q, a, why]) => ({ q, a, why })) };
    }
  }

  outData[u.id] = m;
}

if (errors.length) {
  console.error(`VALIDATION FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 60)) console.error('  ✖ ' + e);
  process.exit(1);
}

console.log(`✔ ${Object.keys(outData).length} units validated；選項重排 ${moved} 題，因代號有歧義保留原序 ${kept} 題`);
const pos = [0, 0, 0, 0];
for (const m of Object.values(outData)) for (const a of [m.prepBridge.preCheck.answer, ...m.workedExamples.map(e => e.answer)]) pos[a]++;
console.log(`  正解位置 A/B/C/D = ${pos.join('/')}`);

if (!singleBatchPath && Object.keys(outData).length === units.length) {
  // 依科目拆檔：進入課程時才下載該科，不增加首頁載入量
  const capBank = JSON.parse(fs.readFileSync('dist/cap-bank.json', 'utf8'));
  const cap = {};
  for (const q of capBank.questions) if (q.answer && q.kind !== 'written') for (const id of q.unitIds || []) cap[id] = (cap[id] || 0) + 1;
  fs.mkdirSync(OUT_DIR, { recursive: true });
  let bytes = 0;
  for (const subject of new Set(units.map(u => u.subject))) {
    const pack = Object.fromEntries(units.filter(u => u.subject === subject).map(u => [u.id, { ...outData[u.id], capCount: cap[u.id] || 0 }]));
    const text = JSON.stringify(pack);
    bytes += Buffer.byteLength(text);
    fs.writeFileSync(path.join(OUT_DIR, `${subject}.json`), text, 'utf8');
  }
  console.log(`✔ Wrote ${OUT_DIR}/*.json (${(bytes / 1024 / 1024).toFixed(2)} MB)`);
}
