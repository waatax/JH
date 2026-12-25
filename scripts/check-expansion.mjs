// scripts/check-expansion.mjs
// Rigorous verification of unit content expansion across all 188 units
// Enforces triple benchmarks:
// 1. Historical baseline (c54dc06: 118,267 characters): >= 30% growth
// 2. Pre-optimization baseline (575,580 characters): >= 30% growth
// 3. Pre-2026-11-26 optimization baseline (2,456,218 characters): EVERY unit MUST achieve >= 20.00% practical learning growth!

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { units } from '../dist/curriculum.js';
import { teachingFor } from '../dist/teaching.js';
import { workedCases, renderWorkedCase } from '../dist/worked-cases.js';
import { examTypesData, renderExamTypeAndExample } from '../dist/exam-types-data.js';
import { unitWonderData } from '../dist/joyful-learning.js';
import { supplements, renderSupplement } from '../dist/supplements.js';
import { examDrills } from '../dist/exam-drills-data.js';
import { renderExamDrills } from '../dist/exam-drills.js';
import { assessmentCases } from '../dist/assessment-evidence.js';
import { transferPractice } from '../dist/transfer-practice.js';
import { tvePeriodicUnitData, renderLessonTvePeriodicSection } from '../dist/tve-periodic-mastery.js';
import { mastery2026Data, renderMasteryUpgradeSection } from '../dist/mastery-2026.js';
import { cases as shortAnswers } from '../dist/short-answers.js';
import { figureStrings } from '../dist/figures/index.js';

const baseline = JSON.parse(fs.readFileSync('docs/expansion-baseline.json', 'utf8'));
const preOptBaselinePath = 'docs/expansion-pre-opt-baseline.json';
const preOptBaseline = fs.existsSync(preOptBaselinePath)
  ? JSON.parse(fs.readFileSync(preOptBaselinePath, 'utf8'))
  : null;
const pre2026Path = 'docs/expansion-pre-2026-11-26-baseline.json';
const pre2026Baseline = fs.existsSync(pre2026Path)
  ? JSON.parse(fs.readFileSync(pre2026Path, 'utf8'))
  : null;
// 4. Pre-2026-11-27 baseline（段考×會考題型實戰補強前）：每個單元再成長 ≥ 20%
const pre1127Path = 'docs/expansion-pre-2026-11-27-baseline.json';
const pre1127Baseline = JSON.parse(fs.readFileSync(pre1127Path, 'utf8'));
const pre1127BeforeById = Object.fromEntries(pre1127Baseline.units.map(u => [u.id, u.after]));
assert.deepEqual(Object.keys(pre1127BeforeById).sort(), units.map(u => u.id).sort());

// 5. Pre-2026-12-01 baseline（會考頂標×全版本×段考三階攻略深度升級前）：每個單元再成長 ≥ 25%
const pre1201Path = 'docs/expansion-pre-2026-12-01-baseline.json';
const pre1201Baseline = JSON.parse(fs.readFileSync(pre1201Path, 'utf8'));
const pre1201BeforeById = Object.fromEntries(pre1201Baseline.units.map(u => [u.id, u.after]));
assert.deepEqual(Object.keys(pre1201BeforeById).sort(), units.map(u => u.id).sort());

const count = text => [...text.replace(/\s/g, '')].length;

assert.equal(Object.keys(workedCases).length, units.length, 'Each unit needs exactly one original example');
assert.equal(Object.keys(examTypesData).length, units.length, 'Each unit needs high-frequency exam types and 5-step scaffolding practice');
assert.equal(Object.keys(supplements).length, units.length, 'Each unit needs authored deep supplement notes');

const beforeById = Object.fromEntries(baseline.units.map(u => [u.id, u]));
const preOptBeforeById = preOptBaseline ? Object.fromEntries(preOptBaseline.units.map(u => [u.id, u])) : {};
const pre2026BeforeById = pre2026Baseline ? Object.fromEntries(pre2026Baseline.units.map(u => [u.id, u])) : {};
const originalTeaching = new Set(), newTeaching = new Set();
const priorByUnit = {};

const rows = units.map(u => {
  const c = workedCases[u.id], before = beforeById[u.id];
  assert(c && before, `Missing example or baseline: ${u.id}`);
  assert(c.teaching.length >= 50, `Teaching too short: ${u.id}`);
  assert(c.problem.length >= 20, `Missing meaningful problem: ${u.id}`);
  assert(c.steps.length >= 3, `Missing reasoning steps: ${u.id}`);
  assert(c.steps.every(s => s.length >= 12), `Empty reasoning step: ${u.id}`);
  assert(c.check.length >= 20, `Missing scope check: ${u.id}`);

  const et = examTypesData[u.id];
  const supp = supplements[u.id];
  assert(et && supp, `Missing exam types or supplement data for ${u.id}`);
  assert(et.zeroToTopLadder && et.zeroToTopLadder.zeroFoundation && et.zeroToTopLadder.mainstreamBtoA && et.zeroToTopLadder.topTierAPlusPlus, `Missing zeroToTopLadder for ${u.id}`);
  assert(et.examType && et.examType.typeName && et.examType.strategy, `Missing examType spec: ${u.id}`);
  assert(Array.isArray(et.schoolExamArchetypes) && et.schoolExamArchetypes.length === 3, `Missing 3 schoolExamArchetypes: ${u.id}`);
  assert(Array.isArray(et.questionTypeList) && et.questionTypeList.length === 3, `Missing 3-archetype questionTypeList: ${u.id}`);
  assert(et.knowledgeSufficiencyPatch && Array.isArray(et.knowledgeSufficiencyPatch.patchPoints) && et.knowledgeSufficiencyPatch.patchPoints.length === 3, `Missing 3-point knowledgeSufficiencyPatch: ${u.id}`);
  assert(et.workedExample && et.workedExample.stem && et.workedExample.options.length === 4, `Missing workedExample 4-options: ${u.id}`);
  assert(Number.isInteger(et.workedExample.answer) && et.workedExample.answer >= 0 && et.workedExample.answer < 4, `Invalid answer index: ${u.id}`);
  assert(et.workedExample.steps && et.workedExample.steps.length === 5, `Missing 5-step scaffolding solution: ${u.id}`);
  assert(et.workedExample.steps.every(s => s.length >= 20), `5-step solution step too brief: ${u.id}`);
  assert(et.followUpPractice && et.followUpPractice.stem && et.followUpPractice.options.length === 4, `Missing followUpPractice 4-options: ${u.id}`);
  assert(et.followUpPractice.steps && et.followUpPractice.steps.length === 5, `Missing followUpPractice 5-step solution: ${u.id}`);
  assert(et.periodicExamPractice && et.periodicExamPractice.stem && et.periodicExamPractice.options.length === 4, `Missing periodicExamPractice 4-options: ${u.id}`);
  assert(et.periodicExamPractice.steps && et.periodicExamPractice.steps.length === 5, `Missing periodicExamPractice 5-step solution: ${u.id}`);

  const existing = [u.concept, u.example, u.pitfall, u.task, ...teachingFor(u).rows.flat(), ...u.questions.flatMap(q => [q.prompt, ...q.options, q.explanation, q.hint])];
  const additions = [
    c.teaching, c.problem, ...c.steps, c.check,
    supp.title, ...supp.points, ...supp.rows.flat(), supp.task, supp.answer,
    et.zeroToTopLadder.zeroFoundation, et.zeroToTopLadder.mainstreamBtoA, et.zeroToTopLadder.topTierAPlusPlus,
    et.examType.typeName, et.examType.frequency, et.examType.targetCodes, et.examType.clues, et.examType.strategy, et.examType.publishersFocus, et.examType.knowledgeAudit,
    ...(et.examType.knowledgeAuditDetail ? [et.examType.knowledgeAuditDetail] : []),
    ...(et.examType.publishersBreakdown ? [et.examType.publishersBreakdown] : []),
    ...(et.examType.examCluesRadar ? [et.examType.examCluesRadar] : []),
    ...(et.examType.scoringCriteria ? [et.examType.scoringCriteria] : []),
    ...et.schoolExamArchetypes.flatMap(sa => [sa.code, sa.examTiming, sa.title, sa.schoolContext, sa.requiredKnowledge, sa.sop]),
    ...et.questionTypeList.flatMap(qt => [
      qt.archetypeName, qt.capRef, qt.questionPattern, qt.requiredKnowledge, qt.solvingSOP,
      ...(qt.archetypeDrill ? [qt.archetypeDrill.stem, ...qt.archetypeDrill.options, qt.archetypeDrill.explanation] : [])
    ]),
    et.knowledgeSufficiencyPatch.auditConclusion,
    ...et.knowledgeSufficiencyPatch.patchPoints.flatMap(pt => [pt.tag, pt.title, pt.content]),
    et.workedExample.title, et.workedExample.stem, ...et.workedExample.options, ...et.workedExample.steps,
    et.followUpPractice.title, et.followUpPractice.stem, ...et.followUpPractice.options, ...et.followUpPractice.steps,
    et.periodicExamPractice.title, et.periodicExamPractice.badge || '', et.periodicExamPractice.stem, ...et.periodicExamPractice.options, ...et.periodicExamPractice.steps,
    ...(et.examPrepDigest ? [
      et.examPrepDigest.summaryHeader,
      ...et.examPrepDigest.evidenceLedger.flatMap(ev => [ev.source, ev.focus, ev.sufficiency]),
      ...et.examPrepDigest.oralCheckpoints.flatMap(oc => [oc.q, oc.a])
    ] : []),
    ...(et.constructedResponseLab ? [
      et.constructedResponseLab.title,
      et.constructedResponseLab.badge,
      et.constructedResponseLab.scenarioContext,
      ...et.constructedResponseLab.subQuestions,
      ...et.constructedResponseLab.rubric.flatMap(rb => [rb.level, rb.criteria]),
      et.constructedResponseLab.modelAnswer,
      ...et.constructedResponseLab.deductionDiagnostics
    ] : []),
    ...(unitWonderData[u.id] ? [
      unitWonderData[u.id].lifeConnection,
      unitWonderData[u.id].funFact,
      unitWonderData[u.id].mnemonic,
      unitWonderData[u.id].curiosityQ,
      unitWonderData[u.id].curiosityA,
      ...unitWonderData[u.id].kpFlipCards.flatMap(fc => [fc.frontPrompt, fc.backRule, fc.backExample, fc.backTip]),
      ...unitWonderData[u.id].kpBlitz.flatMap(bq => [bq.prompt, ...bq.options, bq.cheer])
    ] : [])
  ];
  const baselineCount = count([...existing, ...additions].join(''));
  const d = examDrills[u.id];
  const tp = tvePeriodicUnitData[u.id];
  const m26 = mastery2026Data[u.id];
  assert(tp && renderLessonTvePeriodicSection(u).includes('step-tve-periodic'), `TVE & Periodic Exam mastery section not rendered: ${u.id}`);
  assert(m26 && renderMasteryUpgradeSection(u).includes('step-mastery-2026'), `Mastery-2026 section not rendered: ${u.id}`);
  const latest = [
    ...(d ? [
      d.focus,
      ...d.types.flatMap(([name, , clue, knowledge, method]) => [name, clue, knowledge, method]),
      ...d.patch.flat(),
      ...d.qs.flatMap(q => [q.q, ...q.o, ...q.x, ...q.d, ...(q.v || [])])
    ] : []),
    ...(tp ? [
      ...tp.publisherDeepMatrix.flatMap(row => [row.focus, row.examTip]),
      ...tp.preExamChecklist,
      tp.tveBridge.tveSubject,
      tp.tveBridge.vhsBridge,
      tp.tveBridge.topTierKey,
      tp.challenge.stem,
      ...tp.challenge.options,
      ...tp.challenge.steps,
      ...tp.challenge.diagnostics
    ] : []),
    ...(m26 ? [
      m26.joyfulStory,
      m26.memoryHook,
      ...(m26.publisherTranslation || []).flatMap(r => [r[1], r[2]]),
      ...(m26.midtermFinalLadder || []).flatMap(lv => [lv.pattern, lv.sop, lv.check3s]),
      m26.tveTopTierDeepDive?.targetExam,
      m26.tveTopTierDeepDive?.bridgeConcept,
      m26.tveTopTierDeepDive?.workedProblem,
      ...(m26.tveTopTierDeepDive?.expertSteps || []),
      m26.tveTopTierDeepDive?.speedHack,
      ...(m26.lightningChecks || []).flatMap(lc => [lc.stmt, lc.explain]),
      ...(m26.flipCards || []).flatMap(fc => [fc.front, fc.backRule, fc.backExample, fc.examAlert])
    ].filter(Boolean) : []),
    ...(assessmentCases[u.id] || []).flatMap(([, , type, reasoning, prompt, steps]) => [type, reasoning, prompt, ...steps]),
    ...(transferPractice[u.id] || [])
  ];
  const normalize = value => value.replace(/\s/g, '');
  const priorTexts = new Set([...existing, ...additions].map(normalize));
  const uniqueLatest = [...new Set(latest.map(normalize))].filter(value => !priorTexts.has(value));
  existing.forEach(t => originalTeaching.add(t));
  [...additions, ...uniqueLatest].forEach(t => newTeaching.add(t));

  priorByUnit[u.id] = [...new Set([...existing, ...additions, ...uniqueLatest])];
  const current = baselineCount + count(uniqueLatest.join('')), added = current - before.chars;

  // 1. Historical baseline (c54dc06)
  assert(current >= before.chars * 1.30, `${u.id}: less than 30% growth from historical baseline`);

  // 2. Pre-opt baseline
  let preOptGrowthPercent = 0;
  if (preOptBeforeById[u.id]) {
    const preOptBefore = preOptBeforeById[u.id].chars;
    preOptGrowthPercent = Number(((current - preOptBefore) / preOptBefore * 100).toFixed(2));
    assert(current >= preOptBefore * 1.30, `${u.id}: less than 30% growth from pre-opt baseline (got ${preOptGrowthPercent}%)`);
  }

  // 3. Pre-2026-11-26 optimization baseline: EVERY unit MUST achieve >= +20.00% practical content growth!
  let cycle2026GrowthPercent = 0;
  const pre2026Before = pre2026BeforeById[u.id]?.after || 0;
  if (pre2026Before > 0) {
    cycle2026GrowthPercent = Number(((current - pre2026Before) / pre2026Before * 100).toFixed(2));
    assert(current >= pre2026Before * 1.20, `${u.id}: less than 20% growth over 2026-11-26 baseline (got ${cycle2026GrowthPercent}%, before=${pre2026Before}, current=${current})`);
  }

  // 4. 2026-11-27 cycle: EVERY unit MUST grow >= 20% over the pre-2026-11-27 baseline
  const pre1127Before = pre1127BeforeById[u.id];
  const cycle1127GrowthPercent = Number(((current - pre1127Before) / pre1127Before * 100).toFixed(2));
  const remainingTo20Percent = Math.max(0, Math.ceil(pre1127Before * 6 / 5) - current);

  // 5. 2026-12-01 v2 cycle: EVERY unit MUST grow >= 25% over the pre-2026-12-01 baseline
  const pre1201Before = pre1201BeforeById[u.id];
  const cycle1201GrowthPercent = Number(((current - pre1201Before) / pre1201Before * 100).toFixed(2));
  const remainingTo25Percent = Math.max(0, Math.ceil(pre1201Before * 1.25) - current);
  assert(uniqueLatest.length > 0, `Missing new lesson practice for ${u.id}`);
  if (d) {
    assert(d.qs.length >= 5 && d.types.length >= 4 && d.patch.length >= 2, `Incomplete multiple-choice drills: ${u.id}`);
    assert(d.qs.every(q => q.loc.every(([, where]) => where)), `Drill knowledge point not traced back to lesson page: ${u.id}`);
  }
  assert(renderExamDrills(u).includes('step-exam-drills'), `Exam drills not rendered: ${u.id}`);

  const examHtml = renderExamTypeAndExample(u);
  const suppHtml = renderSupplement(u);
  assert(renderWorkedCase(u).includes('case-solution'), `Example not rendered: ${u.id}`);
  assert(examHtml.includes('exam-type-matrix-card') && examHtml.includes('practice-opt-btn') && examHtml.includes(`exam-periodic-${u.id}`) && examHtml.includes('exam-roadmap-svg-card'), `Exam type or illustration not rendered: ${u.id}`);
  assert(suppHtml.includes('supp-visual-strip'), `Supplement visual strip not rendered: ${u.id}`);

  return {
    id: u.id,
    title: u.title,
    historicalBefore: before.chars,
    preOptBefore: preOptBeforeById[u.id]?.chars || before.chars,
    pre2026Before,
    after: current,
    added,
    growthPercent: Number((added / before.chars * 100).toFixed(2)),
    historicalGrowthPercent: Number((added / before.chars * 100).toFixed(2)),
    preOptGrowthPercent,
    cycle2026GrowthPercent,
    pre1127Before,
    cycle1127GrowthPercent,
    remainingTo20Percent,
    pre1201Before,
    cycle1201GrowthPercent,
    remainingTo25Percent,
    drillQuestions: d?.qs.length ?? 0,
    writtenQuestions: (assessmentCases[u.id]?.length ?? 0) + Number(Boolean(transferPractice[u.id]))
  };
});

assert.equal(new Set(units.map(u => workedCases[u.id].problem)).size, units.length, 'Do not repeat example prompts across units');
assert.equal(new Set(units.map(u => examTypesData[u.id].workedExample.stem)).size, units.length, 'Do not repeat exam practice stems across units');
assert.equal(new Set(units.map(u => examTypesData[u.id].followUpPractice.stem)).size, units.length, 'Do not repeat follow-up practice stems across units');
assert.equal(new Set(units.map(u => examTypesData[u.id].periodicExamPractice.stem)).size, units.length, 'Do not repeat periodic exam practice stems across units');

const after = rows.reduce((n, u) => n + u.after, 0);
const added = after - baseline.total;
const uniqueNewCharacters = [...newTeaching].filter(s => !originalTeaching.has(s)).reduce((n, s) => n + count(s), 0);

const preOptTotal = preOptBaseline ? preOptBaseline.total : baseline.total;
const preOptAdded = after - preOptTotal;
const preOptGrowthPercent = Number((preOptAdded / preOptTotal * 100).toFixed(2));
const preOptMinUnitGrowth = Math.min(...rows.map(u => u.preOptGrowthPercent));

const pre2026Total = pre2026Baseline ? pre2026Baseline.afterCharacters : after;
const cycle2026Added = after - pre2026Total;
const cycle2026GrowthPercent = pre2026Total ? Number((cycle2026Added / pre2026Total * 100).toFixed(2)) : 0;
const cycle2026MinUnitGrowth = Math.min(...rows.map(u => u.cycle2026GrowthPercent));

const pre1127Total = pre1127Baseline.afterCharacters;
const cycle1127Added = after - pre1127Total;
const cycle1127GrowthPercent = pre1127Total ? Number((cycle1127Added / pre1127Total * 100).toFixed(2)) : 0;
const cycle1127MinUnitGrowth = Math.min(...rows.map(u => u.cycle1127GrowthPercent));

const pre1201Total = pre1201Baseline.afterCharacters;
const cycle1201Added = after - pre1201Total;
const cycle1201GrowthPercent = pre1201Total ? Number((cycle1201Added / pre1201Total * 100).toFixed(2)) : 0;
const cycle1201MinUnitGrowth = Math.min(...rows.map(u => u.cycle1201GrowthPercent));

// 6. 2026-12-23 cycle（預備 × 段考 × 會考分級教學）：以「去模板」字元數衡量，全站 ≥ 20%
// 以句為單位；同一句出現在 4 課以上視為模板，新舊兩邊都不計。新內容若與該課既有句子相同也不計。
const segments = texts => new Set(texts.flatMap(s => String(s).replace(/\s/g, '').split(/(?<=[。！？；])/)).filter(Boolean));
const stringsOf = (o, out = []) => {
  if (typeof o === 'string') out.push(o);
  else if (o && typeof o === 'object') Object.values(o).forEach(v => stringsOf(v, out));
  return out;
};
const packs = Object.assign({}, ...[...new Set(units.map(u => u.subject))].map(s => JSON.parse(fs.readFileSync(`dist/prep-mastery/${s}.json`, 'utf8'))));
const priorSegs = units.map(u => segments(priorByUnit[u.id])), prepSegs = units.map(u => segments(stringsOf(packs[u.id])));
const tally = list => { const m = new Map(); for (const set of list) for (const g of set) m.set(g, (m.get(g) || 0) + 1); return m; };
const priorFreq = tally(priorSegs), prepFreq = tally(prepSegs);
const sumChars = (set, keep) => [...set].reduce((n, g) => n + (keep(g) ? [...g].length : 0), 0);
const cycle1223 = units.map((u, i) => ({
  before: sumChars(priorSegs[i], g => priorFreq.get(g) < 4),
  added: sumChars(prepSegs[i], g => prepFreq.get(g) < 4 && !priorSegs[i].has(g)),
}));
rows.forEach((r, i) => { r.cycle1223Before = cycle1223[i].before; r.cycle1223Added = cycle1223[i].added; r.cycle1223GrowthPercent = Number((cycle1223[i].added / cycle1223[i].before * 100).toFixed(2)); });
const cycle1223Before = cycle1223.reduce((n, x) => n + x.before, 0), cycle1223Added = cycle1223.reduce((n, x) => n + x.added, 0);
const cycle1223GrowthPercent = Number((cycle1223Added / cycle1223Before * 100).toFixed(2));

// 7. 2026-12-24 cycle（一對一深度精讀家教艙 Deep Tutor Studio ＋ 全 127 課會考核心科找錯與完整示範 ＋ 圖文對讀）：
//    以嚴格句級去模板字元數衡量，對照 docs/expansion-pre-2026-12-24-baseline.json，全站須 ≥ 20.00%，單一單元下限 8%（不為湊字數而灌水）
const pre1224Path = 'docs/expansion-pre-2026-12-24-baseline.json';
const pre1224Baseline = JSON.parse(fs.readFileSync(pre1224Path, 'utf8'));
const pre1224BeforeById = Object.fromEntries(pre1224Baseline.units.map(u => [u.id, u.chars]));
const capCoreSubjects = new Set(['chinese', 'english', 'biology', 'physics', 'chemistry', 'earth', 'history', 'geography', 'civics']);
const deepTutorPacks = Object.assign({}, ...[...new Set(units.map(u => u.subject))].map(s => {
  const fp = `dist/deep-tutor/${s}.json`;
  return fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, 'utf8')) : {};
}));
const prior1224Segs = units.map((u, i) => {
  const pm = packs[u.id] ? { ...packs[u.id], studio: capCoreSubjects.has(u.subject) ? undefined : packs[u.id].studio } : {};
  return segments([...priorByUnit[u.id], ...stringsOf(pm), ...(shortAnswers[u.id] || [])]);
});
const new1224Segs = units.map(u => segments([
  ...stringsOf(deepTutorPacks[u.id] || {}),
  ...figureStrings(u.id),
  ...(capCoreSubjects.has(u.subject) ? stringsOf(packs[u.id]?.studio || {}) : [])
]));
const new1224Freq = tally(new1224Segs);
const cycle1224 = units.map((u, i) => {
  const before = pre1224BeforeById[u.id];
  const added = sumChars(new1224Segs[i], g => new1224Freq.get(g) < 4 && !prior1224Segs[i].has(g));
  const pct = Number((added / before * 100).toFixed(2));
  const remaining = Math.max(0, Math.ceil(before * 0.2) - added);
  return { before, added, pct, remaining };
});
rows.forEach((r, i) => {
  r.cycle1224Before = cycle1224[i].before;
  r.cycle1224Added = cycle1224[i].added;
  r.cycle1224GrowthPercent = cycle1224[i].pct;
  r.remainingTo20Percent1224 = cycle1224[i].remaining;
});
const cycle1224Before = cycle1224.reduce((n, x) => n + x.before, 0);
const cycle1224Added = cycle1224.reduce((n, x) => n + x.added, 0);
const cycle1224GrowthPercent = Number((cycle1224Added / cycle1224Before * 100).toFixed(2));
const cycle1224MinUnitGrowth = Math.min(...rows.map(u => u.cycle1224GrowthPercent));
const cycle1224UnitsAtTarget20 = rows.filter(u => u.remainingTo20Percent1224 === 0).length;

const report = {
  baselineCommit: baseline.commit,
  method: baseline.method,
  historicalBaselineCharacters: baseline.total,
  preOptBaselineCharacters: preOptTotal,
  pre2026BaselineCharacters: pre2026Total,
  afterCharacters: after,
  addedCharacters: added,
  preOptAddedCharacters: preOptAdded,
  cycle2026AddedCharacters: cycle2026Added,
  historicalGrowthPercent: Number((added / baseline.total * 100).toFixed(2)),
  preOptGrowthPercent,
  cycle2026GrowthPercent,
  minimumUnitGrowthPercent: Math.min(...rows.map(u => u.historicalGrowthPercent)),
  preOptMinimumUnitGrowthPercent: preOptMinUnitGrowth,
  cycle2026MinimumUnitGrowthPercent: cycle2026MinUnitGrowth,
  pre1127BaselineCharacters: pre1127Total,
  cycle1127CountingMethod: '每課排除與既有教材或本輪新增文字完全相同的段落與欄位。以去除空白後的字元數統計。題型來源標籤、題號、連結與介面文案不計。',
  cycle1127AddedCharacters: cycle1127Added,
  cycle1127GrowthPercent,
  cycle1127MinimumUnitGrowthPercent: cycle1127MinUnitGrowth,
  cycle1127UnitsAtTarget: rows.filter(u => u.remainingTo20Percent === 0).length,
  pre1201BaselineCharacters: pre1201Total,
  cycle1201AddedCharacters: cycle1201Added,
  cycle1201GrowthPercent,
  cycle1201MinimumUnitGrowthPercent: cycle1201MinUnitGrowth,
  cycle1201UnitsAtTarget25: rows.filter(u => u.remainingTo25Percent === 0).length,
  cycle1223CountingMethod: '以句為單位，去除空白；同一句出現於 4 課以上視為模板，新舊兩邊皆不計；與該課既有句子相同者不計。',
  cycle1223BeforeCharacters: cycle1223Before,
  cycle1223AddedCharacters: cycle1223Added,
  cycle1223GrowthPercent,
  cycle1223MinimumUnitGrowthPercent: Math.min(...rows.map(u => u.cycle1223GrowthPercent)),
  cycle1224CountingMethod: '以句為單位去除空白，對照 2026-12-24 優化前基線（含全部既有模組、分級例題與短答挑戰）；出現於 4 課以上之重複句視為模板不計，與該課既有句子相同者不計。',
  cycle1224BeforeCharacters: cycle1224Before,
  cycle1224AddedCharacters: cycle1224Added,
  cycle1224GrowthPercent,
  cycle1224MinimumUnitGrowthPercent: cycle1224MinUnitGrowth,
  cycle1224UnitsAtTarget20,
  examDrillQuestions: rows.reduce((n, u) => n + u.drillQuestions, 0),
  writtenQuestions: rows.reduce((n, u) => n + u.writtenQuestions, 0),
  growthPercent: Number((added / baseline.total * 100).toFixed(2)),
  unitsWithAddedTeaching: rows.length,
  newWorkedExamples: rows.length * 3,
  newReasoningSteps: units.reduce((n, u) => n + workedCases[u.id].steps.length + examTypesData[u.id].workedExample.steps.length + examTypesData[u.id].followUpPractice.steps.length + examTypesData[u.id].periodicExamPractice.steps.length, 0),
  uniqueNewCharacters,
  units: rows
};

fs.writeFileSync('docs/expansion-report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ...report, units: undefined }, null, 2));
const belowTarget = rows.filter(u => u.remainingTo20Percent > 0);
const belowTarget25 = rows.filter(u => u.remainingTo25Percent > 0);
if (belowTarget.length) {
  console.error(`${belowTarget.length} units are below 20% growth (1127 cycle). See remainingTo20Percent in docs/expansion-report.json.`);
  if (!process.argv.includes('--report-only')) process.exitCode = 1;
}
if (belowTarget25.length) {
  console.error(`${belowTarget25.length} units are below 25% growth (1201 cycle). See remainingTo25Percent in docs/expansion-report.json.`);
  if (!process.argv.includes('--report-only')) process.exitCode = 1;
}
if (cycle1223GrowthPercent < 20) {
  console.error(`2026-12-23 cycle growth is ${cycle1223GrowthPercent}%, below 20%.`);
  if (!process.argv.includes('--report-only')) process.exitCode = 1;
}
const belowTarget1224 = rows.filter(u => u.cycle1224GrowthPercent < 8);
if (cycle1224GrowthPercent < 20 || belowTarget1224.length) {
  console.error(`2026-12-24 cycle growth is ${cycle1224GrowthPercent}% (min unit ${cycle1224MinUnitGrowth}%, ${belowTarget1224.length} units below 8%).`);
  if (!process.argv.includes('--report-only')) process.exitCode = 1;
}
