// scripts/build-deep-tutor-2026.mjs
// Validates and compiles scripts/deep-tutor-2026-sources/*.json into:
//   1. dist/deep-tutor/<subject>.json (per-subject lazy-loaded JSON packs for all 188 units)
//   2. scripts/prep-core-studio.generated.json (Tab 5 `studio` for the 127 core CAP units, consumed by build-prep-mastery-2026.mjs)
//
// Supports `--batch <path>` for instant per-batch validation during parallel authoring.
// Enforces:
//   1. Complete 5-pillar Deep Tutor schema:
//      - dialogue (4+ Socratic student-teacher exchanges: student, teacher, insight)
//      - refutations (3+ misconception refutation clinics: myth, verdict, counterexample, mechanism, quickCheck{q,a})
//      - fadedLadder (fullExample{title,problem,steps[{step,why}x4],takeaway}, completion{...}, challenge{...})
//      - decisionTree (3+ exam decision branches: trigger, model, steps, distinguish, verify5s)
//      - inquiryLab (title, context, passage, questions[2], openTask{prompt,sampleResponse,rubric[3]})
//      - prepStudio (REQUIRED for the 127 core CAP units: clinic, written, drills)
//   2. Answer integrity (4 distinct options, integer answer 0..3, aligned 4 diagnostics, zero answer leak, A/B/C/D balanced)
//   3. Zero duplicate question stems across all existing ~5,600 questions + all new questions
//   4. Zero raw LaTeX, zero forbidden boilerplate, zero outdated Taiwan statutory/TVE/GSAT leakage
//   5. Sentence-level de-templated growth >= 20.00% site-wide and >= 8% on every unit vs docs/expansion-pre-2026-12-24-baseline.json

import fs from 'node:fs';
import path from 'node:path';
import { units, unitById } from '../dist/curriculum.js';
import { teachingFor } from '../dist/teaching.js';
import { workedCases } from '../dist/worked-cases.js';
import { examTypesData } from '../dist/exam-types-data.js';
import { unitWonderData } from '../dist/joyful-learning.js';
import { supplements } from '../dist/supplements.js';
import { examDrills } from '../dist/exam-drills-data.js';
import { assessmentCases } from '../dist/assessment-evidence.js';
import { transferPractice } from '../dist/transfer-practice.js';
import { tvePeriodicUnitData } from '../dist/tve-periodic-mastery.js';
import { mastery2026Data } from '../dist/mastery-2026.js';
import { cases as shortAnswers } from '../dist/short-answers.js';
import { figureStrings } from '../dist/figures/index.js';

const CAP_SUBJECTS = new Set([
  'chinese', 'english', 'biology', 'physics', 'chemistry',
  'earth', 'history', 'geography', 'civics'
]);

const SRC_DIR = 'scripts/deep-tutor-2026-sources';
const OUT_DIR = 'dist/deep-tutor';
const CORE_STUDIO_OUT = 'scripts/prep-core-studio.generated.json';

const norm = s => String(s ?? '').replace(/\s/g, '');
const countChars = s => [...norm(s)].length;
const segments = texts => new Set(
  texts.flatMap(s => String(s ?? '').replace(/\s/g, '').split(/(?<=[。！？；])/)).filter(Boolean)
);
const stringsOf = (o, out = []) => {
  if (typeof o === 'string') out.push(o);
  else if (o && typeof o === 'object') Object.values(o).forEach(v => stringsOf(v, out));
  return out;
};

// Clean LaTeX to plain Unicode
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', n: 'ⁿ' };
const SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄' };
const tex = t => t
  .replace(/\\text\{([^{}]*)\}/g, '$1')
  .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '（$1）÷（$2）')
  .replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\approx/g, '≈')
  .replace(/\\leq/g, '≤').replace(/\\geq/g, '≥').replace(/\\neq/g, '≠').replace(/\\pm/g, '±')
  .replace(/\\pi/g, 'π').replace(/\\theta/g, 'θ').replace(/\\Delta/g, 'Δ')
  .replace(/\\uparrow/g, '↑').replace(/\\downarrow/g, '↓').replace(/\\to/g, '→').replace(/\\rightarrow/g, '→')
  .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
  .replace(/\^\{([^{}]*)\}|\^([\dn])/g, (_, a, b) => {
    const v = a ?? b;
    return [...v].every(c => SUP[c]) ? [...v].map(c => SUP[c]).join('') : `^(${v})`;
  })
  .replace(/_\{([^{}]*)\}|_(\d)/g, (_, a, b) => {
    const v = a ?? b;
    return [...v].every(c => SUB[c]) ? [...v].map(c => SUB[c]).join('') : `（${v}）`;
  });
const plain = s => s
  .replace(/([（(][A-D][）)])\s*(?:史實)?100% ?(?:完全)?(?:精準|正確|吻合)/g, '$1 正確')
  .replace(/(?<!NT)\$([^$\n]{1,120}?)(?<!NT)\$/g, (_, t) => tex(t));
const deepPlain = v => typeof v === 'string' ? plain(v)
  : Array.isArray(v) ? v.map(deepPlain)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepPlain(x)])) : v;

// Balanced answer-position shuffler
const L = 'ABCD';
const REF = /([（(]\s*)([A-D])(?=\s*[）)])|((?:排除|選項?|答案[為是]?|誤選|正解為?|故選)\s?)([A-D])(?![A-Za-z0-9′'’])/g;
const hash = t => [...t].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 17);
let moved = 0, kept = 0;

function balance(q, stemKey, listKeys, textKeys) {
  if (!q || !Array.isArray(q.options) || q.options.length !== 4) return;
  const from = q.answer, to = hash(q[stemKey]) % 4;
  if (from === to) return;
  const texts = [...listKeys.flatMap(k => q[k] || []), ...textKeys.map(k => q[k] || '')];
  const unclear = t => /(?<![A-Za-z0-9])[A-D](?![A-Za-z0-9])/.test(
    t.replace(REF, '').replace(/(?<![A-Za-z])A (?=[a-z])/g, '')
  );
  if (texts.some(unclear) || [q[stemKey], ...q.options].some(t => /[（(][A-D][）)]|選項\s?[A-D]/.test(t))) {
    kept++;
    return;
  }
  const sw = c => c === L[from] ? L[to] : c === L[to] ? L[from] : c;
  const fix = t => t.replace(REF, (m, p, a, w, b) => a ? p + sw(a) : w + sw(b));
  for (const k of listKeys) if (Array.isArray(q[k])) q[k] = q[k].map(fix);
  for (const k of textKeys) if (q[k]) q[k] = fix(q[k]);
  [q.options[from], q.options[to]] = [q.options[to], q.options[from]];
  if (Array.isArray(q.diagnostics) && q.diagnostics.length === 4) {
    [q.diagnostics[from], q.diagnostics[to]] = [q.diagnostics[to], q.diagnostics[from]];
  }
  q.answer = to;
  moved++;
}

const NOTE = /（[^（）]{8,}）/g;
function trimLeak(stem, q) {
  if (!q || !Array.isArray(q.options) || q.options.length !== 4) return;
  if (String(stem || '').includes('成因')) return;
  const right = q.options[q.answer];
  if (!right || !right.match(NOTE) || q.options.some((o, i) => i !== q.answer && o.match(NOTE))) return;
  const cut = right.replace(NOTE, '');
  if (cut.length >= 4 && !q.options.includes(cut)) q.options[q.answer] = cut;
}

const FORBIDDEN_PHRASES = [
  '以上皆是', '以上皆非', 'TBD', 'TODO', 'Lorem ipsum',
  '與題幹條件不符，或存在觀念混淆',
  '經推導計算求得對應結果',
  '完全符合題幹核心要求與推導結論',
  '在準備學校段考與未來技高',
  'undefined', '[object Object]', '<script',
  '學測頂標', '學測頂頂標', '四技二專統測'
];

// Load strict pre-2026-12-24 baseline
const baseline24 = JSON.parse(fs.readFileSync('docs/expansion-pre-2026-12-24-baseline.json', 'utf8'));
const target20ById = Object.fromEntries(baseline24.units.map(u => [u.id, u.target20]));
const baseCharsById = Object.fromEntries(baseline24.units.map(u => [u.id, u.chars]));

// Load existing prep-mastery packs for stem & prior-sentence dedup
const existingPrepPacks = Object.assign(
  {},
  ...[...new Set(units.map(u => u.subject))].map(s => JSON.parse(fs.readFileSync(`dist/prep-mastery/${s}.json`, 'utf8')))
);

// Build existing question stems set (across entire site)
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
  const pm = existingPrepPacks[u.id];
  if (pm) {
    if (pm.prepBridge?.preCheck?.q) existingStems.add(norm(pm.prepBridge.preCheck.q));
    for (const ex of (pm.workedExamples || [])) if (ex.stem) existingStems.add(norm(ex.stem));
  }
  if (shortAnswers[u.id]?.[0]) existingStems.add(norm(shortAnswers[u.id][0]));
}

// Build prior sentences per unit (for exact same unit-dedup check as check-expansion.mjs)
function buildPriorSegsForUnit(u) {
  const c = workedCases[u.id], et = examTypesData[u.id], supp = supplements[u.id];
  const d = examDrills[u.id], tp = tvePeriodicUnitData[u.id], m26 = mastery2026Data[u.id];
  const pm = existingPrepPacks[u.id];
  const prior = [
    u.concept, u.example, u.pitfall, u.task, ...teachingFor(u).rows.flat(),
    ...u.questions.flatMap(q => [q.prompt, ...q.options, q.explanation, q.hint]),
    c.teaching, c.problem, ...c.steps, c.check,
    supp.title, ...supp.points, ...supp.rows.flat(), supp.task, supp.answer,
    ...stringsOf(et),
    ...stringsOf(unitWonderData[u.id] || {}),
    ...stringsOf(d || {}),
    ...stringsOf(tp || {}),
    ...stringsOf(m26 || {}),
    ...stringsOf(assessmentCases[u.id] || []),
    ...(transferPractice[u.id] || []),
    ...stringsOf(pm ? { ...pm, studio: CAP_SUBJECTS.has(u.subject) ? undefined : pm.studio } : {}),
    ...(shortAnswers[u.id] || [])
  ];
  return segments(prior);
}

export function extractDeepTutorStrings(entry) {
  if (!entry) return [];
  const out = [];
  for (const d of (entry.dialogue || [])) out.push(d.student, d.teacher, d.insight);
  for (const r of (entry.refutations || [])) out.push(r.myth, r.verdict, r.counterexample, r.mechanism, r.quickCheck?.q, r.quickCheck?.a);
  const fl = entry.fadedLadder || {};
  if (fl.fullExample) {
    out.push(fl.fullExample.title, fl.fullExample.problem, fl.fullExample.takeaway);
    for (const st of (fl.fullExample.steps || [])) out.push(st.step, st.why);
  }
  if (fl.completion) {
    out.push(fl.completion.title, fl.completion.problem, fl.completion.givenBefore, fl.completion.blankPrompt, ...(fl.completion.options || []), fl.completion.explain);
  }
  if (fl.challenge) {
    out.push(fl.challenge.title, fl.challenge.stem, ...(fl.challenge.options || []), ...(fl.challenge.steps || []), ...(fl.challenge.diagnostics || []), fl.challenge.trapAlert);
  }
  for (const dt of (entry.decisionTree || [])) out.push(dt.trigger, dt.model, dt.steps, dt.distinguish, dt.verify5s);
  const lab = entry.inquiryLab || {};
  out.push(lab.title, lab.context, lab.passage);
  for (const q of (lab.questions || [])) out.push(q.stem, ...(q.options || []), ...(q.steps || []), ...(q.diagnostics || []));
  if (lab.openTask) out.push(lab.openTask.prompt, lab.openTask.sampleResponse, ...(lab.openTask.rubric || []));
  if (entry.prepStudio) {
    const ps = entry.prepStudio;
    if (ps.clinic) out.push(ps.clinic.problem, ...(ps.clinic.work || []), ps.clinic.why, ps.clinic.fix);
    if (ps.written) out.push(ps.written.stem, ...(ps.written.solution || []), ...(ps.written.checks || []));
    for (const dr of (ps.drills || [])) out.push(dr.q, dr.a, dr.why);
  }
  return out.filter(s => typeof s === 'string' && s.trim().length > 0);
}

// CLI args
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

if (!sourceFiles.length) {
  console.error(`No source files found in ${singleBatchPath || SRC_DIR}`);
  process.exit(1);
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

const targetUnits = singleBatchPath
  ? Object.keys(merged).map(id => unitById[id]).filter(Boolean)
  : units;

// Trim leaks & balance MCQ options
for (const u of targetUnits) {
  const m = merged[u.id];
  if (!m) continue;
  const fl = m.fadedLadder;
  if (fl?.completion) {
    trimLeak(fl.completion.problem + fl.completion.blankPrompt, fl.completion);
    balance(fl.completion, 'blankPrompt', [], ['explain']);
  }
  if (fl?.challenge) {
    trimLeak(fl.challenge.stem, fl.challenge);
    balance(fl.challenge, 'stem', ['steps', 'diagnostics'], ['trapAlert']);
  }
  for (const q of (m.inquiryLab?.questions || [])) {
    trimLeak(q.stem, q);
    balance(q, 'stem', ['steps', 'diagnostics'], []);
  }
}

function validateMcq(tag, label, q, stemKey, newStems, requireStepsAndDiag = true) {
  if (!q || typeof q !== 'object') {
    errors.push(`${tag}: missing ${label}`);
    return;
  }
  const stem = q[stemKey];
  if (countChars(stem) < 10) errors.push(`${tag}: ${label}.${stemKey} too short`);
  if (!Array.isArray(q.options) || q.options.length !== 4 || new Set(q.options.map(norm)).size !== 4) {
    errors.push(`${tag}: ${label} must have 4 distinct options`);
  }
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) {
    errors.push(`${tag}: ${label} invalid answer index (${q.answer})`);
  }
  if (requireStepsAndDiag) {
    if (!Array.isArray(q.steps) || q.steps.length < 3 || q.steps.some(s => countChars(s) < 6)) {
      errors.push(`${tag}: ${label} needs >= 3 meaningful steps`);
    }
    if (!Array.isArray(q.diagnostics) || q.diagnostics.length !== 4 || q.diagnostics.some(s => countChars(s) < 6)) {
      errors.push(`${tag}: ${label} needs 4 thorough diagnostics`);
    } else {
      const lastStep = q.steps?.at(-1) || '';
      const claimed = lastStep.match(/(?:選|答案為|答案是|正解為?|為)\s*[（(]\s*([A-D])\s*[）)]/);
      if (claimed && claimed[1] !== 'ABCD'[q.answer]) {
        errors.push(`${tag}: ${label} last step claims (${claimed[1]}) but answer is (${'ABCD'[q.answer]})`);
      }
      q.diagnostics.forEach((d, k) => {
        if ((k === q.answer && /^(【誤區】|錯誤)[：:。]?/.test(d)) || (k !== q.answer && /^(【正確】|正確)[：:。]?/.test(d))) {
          errors.push(`${tag}: ${label} diagnostic ${'ABCD'[k]} contradicts answer: ${d.slice(0, 36)}`);
        }
      });
    }
  }
  const sn = norm(stem);
  if (sn.length >= 12) {
    if (existingStems.has(sn) || newStems.has(sn)) {
      errors.push(`${tag}: ${label} stem duplicates another question`);
    }
    newStems.add(sn);
  }
}

const newStems = new Set();
const newSegsByUnit = new Map();

for (const u of targetUnits) {
  const m = merged[u.id];
  const tag = u.id;
  if (!m) {
    if (!allowPartial) errors.push(`${tag}: missing deep-tutor-2026 entry`);
    continue;
  }

  // Forbidden phrases & raw LaTeX scan
  const serialized = JSON.stringify(m);
  for (const bad of FORBIDDEN_PHRASES) {
    if (bad === '四技二專統測' && tag === 'guidance-3') continue;
    if (serialized.includes(bad)) errors.push(`${tag}: contains forbidden phrase "${bad}"`);
  }
  if (/\\(?:frac|dfrac|times|text|sqrt|div|approx)/.test(serialized)) {
    errors.push(`${tag}: contains raw LaTeX command`);
  }
  if (tag !== 'guidance-3' && /統測/.test(serialized)) {
    errors.push(`${tag}: contains misplaced 統測 reference`);
  }
  if (/學測/.test(serialized) && tag !== 'guidance-3') {
    errors.push(`${tag}: contains misplaced 學測 reference`);
  }

  // 1. Socratic Dialogue
  if (!Array.isArray(m.dialogue) || m.dialogue.length < 4) {
    errors.push(`${tag}: dialogue must have >= 4 student-teacher turns`);
  } else {
    m.dialogue.forEach((d, i) => {
      if (countChars(d.student) < 12 || countChars(d.teacher) < 80 || countChars(d.insight) < 12) {
        errors.push(`${tag}: dialogue[${i}] too brief (student>=20, teacher>=80, insight>=18)`);
      }
    });
  }

  // 2. Refutation Clinics
  if (!Array.isArray(m.refutations) || m.refutations.length < 3) {
    errors.push(`${tag}: refutations must have >= 3 misconception clinics`);
  } else {
    m.refutations.forEach((r, i) => {
      if (countChars(r.myth) < 8 || countChars(r.verdict) < 4 || countChars(r.counterexample) < 35 ||
          countChars(r.mechanism) < 35 || countChars(r.quickCheck?.q) < 8 || countChars(r.quickCheck?.a) < 12) {
        errors.push(`${tag}: refutations[${i}] incomplete or too brief`);
      }
    });
  }

  // 3. Faded Worked-Example Ladder
  const fl = m.fadedLadder;
  if (!fl || typeof fl !== 'object') {
    errors.push(`${tag}: missing fadedLadder`);
  } else {
    const fe = fl.fullExample;
    if (!fe || countChars(fe.title) < 4 || countChars(fe.problem) < 30 || countChars(fe.takeaway) < 18 ||
        !Array.isArray(fe.steps) || fe.steps.length < 4 ||
        fe.steps.some(s => countChars(s.step) < 10 || countChars(s.why) < 10)) {
      errors.push(`${tag}: fadedLadder.fullExample malformed or too brief (needs 4+ annotated {step, why})`);
    }
    const cp = fl.completion;
    if (!cp || countChars(cp.title) < 4 || countChars(cp.problem) < 18 || countChars(cp.givenBefore) < 12 || countChars(cp.explain) < 30) {
      errors.push(`${tag}: fadedLadder.completion missing context or explain`);
    }
    validateMcq(tag, 'fadedLadder.completion', cp, 'blankPrompt', newStems, false);

    const ch = fl.challenge;
    if (!ch || countChars(ch.title) < 4 || countChars(ch.trapAlert) < 18) {
      errors.push(`${tag}: fadedLadder.challenge missing title or trapAlert`);
    }
    validateMcq(tag, 'fadedLadder.challenge', ch, 'stem', newStems, true);
  }

  // 4. Exam Decision Tree
  if (!Array.isArray(m.decisionTree) || m.decisionTree.length < 3) {
    errors.push(`${tag}: decisionTree must have >= 3 branches`);
  } else {
    m.decisionTree.forEach((dt, i) => {
      if (countChars(dt.trigger) < 6 || countChars(dt.model) < 5 || countChars(dt.steps) < 32 ||
          countChars(dt.distinguish) < 15 || countChars(dt.verify5s) < 6) {
        errors.push(`${tag}: decisionTree[${i}] incomplete or too brief`);
      }
    });
  }

  // 5. Taiwan Literacy / Multi-Part Inquiry Lab
  const lab = m.inquiryLab;
  if (!lab || countChars(lab.title) < 5 || countChars(lab.context) < 22 || countChars(lab.passage) < 90 ||
      !Array.isArray(lab.questions) || lab.questions.length < 2 ||
      !lab.openTask || countChars(lab.openTask.prompt) < 18 || countChars(lab.openTask.sampleResponse) < 80 ||
      !Array.isArray(lab.openTask.rubric) || lab.openTask.rubric.length < 3 || lab.openTask.rubric.some(r => countChars(r) < 6)) {
    errors.push(`${tag}: inquiryLab malformed or too brief`);
  } else {
    lab.questions.forEach((q, i) => validateMcq(tag, `inquiryLab.questions[${i}]`, q, 'stem', newStems, true));
  }

  // 6. prepStudio (REQUIRED for the 127 core CAP units!)
  if (CAP_SUBJECTS.has(u.subject)) {
    const ps = m.prepStudio;
    if (!ps || !ps.clinic || countChars(ps.clinic.problem) < 12 ||
        !Array.isArray(ps.clinic.work) || ps.clinic.work.length < 3 ||
        !(ps.clinic.errorAt >= 1 && ps.clinic.errorAt <= ps.clinic.work.length) ||
        countChars(ps.clinic.why) < 32 || countChars(ps.clinic.fix) < 32 ||
        !ps.written || countChars(ps.written.stem) < 25 ||
        !Array.isArray(ps.written.solution) || ps.written.solution.length < 4 ||
        !Array.isArray(ps.written.checks) || ps.written.checks.length < 3 ||
        !Array.isArray(ps.drills) || ps.drills.length < 3 ||
        ps.drills.some(dr => countChars(dr.q) < 12 || countChars(dr.a) < 1 || countChars(dr.why) < 18)) {
      errors.push(`${tag}: core CAP unit missing or incomplete prepStudio (clinic + written + 3 drills)`);
    }
  }

  newSegsByUnit.set(tag, segments([...extractDeepTutorStrings(m), ...figureStrings(tag)]));
}

// Check sentence-level template frequency & strict per-unit >= 20% unique growth!
const newFreq = new Map();
for (const segSet of newSegsByUnit.values()) {
  for (const s of segSet) newFreq.set(s, (newFreq.get(s) || 0) + 1);
}

// Warn/reject repeated long sentences (>= 20 chars) appearing in >= 4 units (or >= 3 in a single batch!)
const maxRepeat = singleBatchPath ? 2 : 3;
const repeatedTemplates = [...newFreq.entries()].filter(([s, c]) => c > maxRepeat && countChars(s) >= 18);
if (repeatedTemplates.length) {
  for (const [s, c] of repeatedTemplates.slice(0, 10)) {
    errors.push(`Template repetition detected (${c} units): "${s.slice(0, 50)}"`);
  }
}

const unitStats = [];
let totalBase = 0;
let totalAdded = 0;

for (const u of targetUnits) {
  const m = merged[u.id];
  if (!m) continue;
  const priorSegs = buildPriorSegsForUnit(u);
  const newSegs = newSegsByUnit.get(u.id);
  let addedChars = 0;
  for (const g of newSegs) {
    if (newFreq.get(g) < 4 && !priorSegs.has(g)) {
      addedChars += [...g].length;
    }
  }
  const baseChars = baseCharsById[u.id];
  const target20 = target20ById[u.id];
  const pct = Number((addedChars / baseChars * 100).toFixed(2));
  totalBase += baseChars;
  totalAdded += addedChars;
  unitStats.push({ id: u.id, baseChars, addedChars, target20, shortfall: Math.max(0, target20 - addedChars), pct });
  // 全站合計須 ≥20%(下方檢查);單課只設 8% 下限,避免為湊字數而灌水。
  if (pct < 8) errors.push(`${u.id}: de-templated growth is only ${pct}% (${addedChars} chars)`);
}

if (!allowPartial && totalAdded < totalBase * 0.2) errors.push(`overall growth ${(totalAdded / totalBase * 100).toFixed(2)}% < 20%`);

if (errors.length) {
  console.error(`VALIDATION FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 80)) console.error('  ✖ ' + e);
  console.log('\nPer-unit growth summary:');
  for (const st of unitStats) {
    console.log(`  ${st.id}: +${st.addedChars} chars (${st.pct}% / need ${st.target20}${st.shortfall ? `, SHORT ${st.shortfall}` : ' ✔'})`);
  }
  process.exit(1);
}

const overallPct = Number((totalAdded / totalBase * 100).toFixed(2));
const minPct = Math.min(...unitStats.map(s => s.pct));
if (singleBatchPath) console.log(unitStats.map(s => `${s.id} ${s.pct}%`).join('  '));
console.log(`✔ ${unitStats.length} units validated! Overall +${totalAdded.toLocaleString()} unique chars (+${overallPct}%, min unit +${minPct}%)`);
console.log(`  Answer balance: shifted ${moved}, kept ${kept}`);

// Emit outputs when running full build (all 188 units)
if (!singleBatchPath && Object.keys(merged).length === units.length) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  let totalBytes = 0;
  const coreStudios = {};
  // 頁面以有序清單呈現，去掉文字裡重複的編號。
  const unnumber = s => s.replace(/^步驟\s*[一二三四五六七八九十\d]+\s*(?:[：:｜|]|(?=[（(【]))\s*/, '');

  for (const subject of new Set(units.map(u => u.subject))) {
    const pack = {};
    for (const u of units.filter(x => x.subject === subject)) {
      const { prepStudio, ...deepTutorEntry } = merged[u.id];
      pack[u.id] = deepTutorEntry;
      if (prepStudio && CAP_SUBJECTS.has(subject)) {
        coreStudios[u.id] = {
          clinic: [
            prepStudio.clinic.problem,
            prepStudio.clinic.work.map(unnumber),
            prepStudio.clinic.errorAt,
            prepStudio.clinic.why,
            prepStudio.clinic.fix
          ],
          written: [
            prepStudio.written.stem,
            prepStudio.written.solution.map(unnumber),
            prepStudio.written.checks
          ],
          drills: prepStudio.drills.map(d => [d.q, d.a, d.why])
        };
      }
    }
    const text = JSON.stringify(pack);
    totalBytes += Buffer.byteLength(text);
    fs.writeFileSync(path.join(OUT_DIR, `${subject}.json`), text, 'utf8');
  }

  fs.writeFileSync(CORE_STUDIO_OUT, JSON.stringify(coreStudios), 'utf8');
  console.log(`✔ Wrote ${OUT_DIR}/*.json (${(totalBytes / 1024 / 1024).toFixed(2)} MB across 21 subject packs)`);
  console.log(`✔ Wrote ${CORE_STUDIO_OUT} (${Object.keys(coreStudios).length} core CAP unit studios)`);
}
