// scripts/three-engine.test.mjs
// Comprehensive automated verification suite for the Three-Engine Cross-Stage Learning OS
// (Ultralearning × Musk First Principles × Octalysis Framework across 5 Education Stages & 6 Core Modules)

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { subjects, units, questions } from '../dist/curriculum.js';
import { nextRecord, getRetentionStage, DAY } from '../dist/engine.js';
import { getMotivationalHealth, maybeClaimEasterEgg } from '../dist/engagement.js';
import {
  EDUCATION_STAGES,
  JOURNEY_STAGES,
  OCTALYSIS_DRIVES,
  BARTLE_TYPES,
  TELEMETRY_FAULTS,
  AI_SYSTEM_DIMENSIONS,
  ARCHITECTURAL_GUARDRAILS,
  unitThreeEngineData,
  getUnitThreeEngine,
  getStageProfile,
  enforceStageGuardrails,
  detectJourneyStage,
  computeOctalysisProfile,
  computeWhiteBlackCycleStatus,
  evaluatePruningRatio,
  computeFlowChannel,
  computeSafetyMargin,
  diagnoseTelemetryFaults,
  evaluateFeynmanExplanation,
  computeRelativeLeaderboard,
  evaluateABExperiments,
  generateContextualPrompt,
  renderOctalysisOctagonSvg,
  renderHomeDesertOasis,
  renderThreeEngineCommandCenter,
  renderLessonFirstPrinciplesTop,
  renderLessonDrillLab,
  renderLessonFeynmanSocratic
} from '../dist/three-engine-os.js';

test('1. 188-Unit Three-Engine Data Layer: Axioms, Idiot Index, Forward-Testing, 5-Tool Drill & Socratic Probes', () => {
  assert.equal(Object.keys(unitThreeEngineData).length, 188);
  const tierCounts = { core: 0, leverage: 0, prunable: 0 };

  for (const u of units) {
    const d = getUnitThreeEngine(u.id);
    assert.ok(d, `${u.id}: missing unitThreeEngineData`);
    assert.ok(Array.isArray(d.axioms) && d.axioms.length >= 3, `${u.id}: needs >= 3 first-principles axioms`);

    // Idiot Index
    assert.ok(d.idiotIndex && d.idiotIndex.score >= 1.0 && d.idiotIndex.score <= 5.0, `${u.id}: invalid idiotIndex score`);
    assert.ok(['core', 'leverage', 'prunable'].includes(d.idiotIndex.tier), `${u.id}: invalid tier`);
    tierCounts[d.idiotIndex.tier]++;

    // Forward-Testing
    const ft = d.forwardTest;
    assert.ok(ft && ft.prompt.length >= 15 && ft.primeInsight.length >= 20, `${u.id}: incomplete forwardTest`);
    assert.equal(ft.options.length, 4, `${u.id}: forwardTest must have 4 options`);
    assert.equal(new Set(ft.options).size, 4, `${u.id}: forwardTest options must be distinct`);
    assert.ok(Number.isInteger(ft.answer) && ft.answer >= 0 && ft.answer < 4, `${u.id}: invalid forwardTest answer`);

    // 5-Tool Bottleneck Drill Pack
    const dp = d.drillPack;
    assert.ok(dp.timeSlice?.cue && dp.timeSlice?.firstMove, `${u.id}: missing timeSlice`);
    assert.equal(dp.cognitiveComponents?.layers?.length, 3, `${u.id}: cognitiveComponents needs 3 layers`);
    assert.ok(dp.copycat?.template?.length >= 20, `${u.id}: missing copycat template`);
    assert.ok(dp.magnifyingGlass?.bottleneckFocus && dp.magnifyingGlass?.microAction, `${u.id}: missing magnifyingGlass`);
    assert.ok(Array.isArray(dp.prereqChain?.prerequisites) && dp.prereqChain?.fallbackNote, `${u.id}: missing prereqChain`);

    // 3 Socratic / Musk-Polygraph Feynman Probes
    assert.equal(d.feynmanProbes.length, 3, `${u.id}: needs 3 Feynman Socratic probes`);
  }

  // Must have non-trivial calibrated distribution across all 3 tiers
  assert.ok(tierCounts.core >= 40 && tierCounts.leverage >= 20 && tierCounts.prunable >= 30, `Idiot Index distribution skewed: ${JSON.stringify(tierCounts)}`);
});

test('2. Five Education Stages & Runtime Architectural Guardrails (Red Line 02 Elementary Protection)', () => {
  assert.equal(EDUCATION_STAGES.length, 5);
  assert.equal(JOURNEY_STAGES.length, 4);
  assert.equal(OCTALYSIS_DRIVES.length, 8);
  assert.equal(BARTLE_TYPES.length, 4);
  assert.equal(TELEMETRY_FAULTS.length, 5);
  assert.equal(AI_SYSTEM_DIMENSIONS.length, 4);
  assert.equal(ARCHITECTURAL_GUARDRAILS.length, 4);

  // Elementary Guardrail: MUST hide competitive leaderboard & countdown anxiety & disallow penalties
  const gElem = enforceStageGuardrails('elementary');
  assert.equal(gElem.gamificationMode, 'explicit');
  assert.equal(gElem.showCompetitiveLeaderboard, false);
  assert.equal(gElem.showCountdownAnxiety, false);
  assert.equal(gElem.allowDeductionPenalty, false);
  const elemBoard = computeRelativeLeaderboard({}, 'elementary', 300);
  assert.equal(elemBoard.hidden, true);
  assert.equal(elemBoard.reason, 'GUARDRAIL_ELEMENTARY_NO_RANK');
  assert.equal(elemBoard.rows.length, 0);

  // Junior High: Hybrid gamification + centered ±2 Urgent Optimism benchmark
  const gJr = enforceStageGuardrails('junior');
  assert.equal(gJr.gamificationMode, 'hybrid');
  const jrBoard = computeRelativeLeaderboard({}, 'junior', 200);
  assert.equal(jrBoard.hidden, false);
  assert.equal(jrBoard.rows.length, 5);
  assert.equal(jrBoard.rows[2].isSelf, true);

  // Senior High & University: Struggle Lock enabled (10 minutes = 600s)
  const gSr = enforceStageGuardrails('senior');
  assert.equal(gSr.enableStruggleLock, true);
  assert.equal(gSr.struggleLockSeconds, 600);
  const gUni = enforceStageGuardrails('university');
  assert.equal(gUni.enableStruggleLock, true);
  assert.equal(gUni.struggleLockSeconds, 600);

  // Certification: Pure-Implicit HUD + Safety Margin Required
  const gCert = enforceStageGuardrails('certification');
  assert.equal(gCert.gamificationMode, 'pure-implicit');
  assert.equal(gCert.safetyMarginRequired, true);
});

test('3. Dynamic 4-Stage Motivation Lifecycle, White->Black->White Rhythm & Overjustification Guard', () => {
  assert.equal(detectJourneyStage({}, units).id, 'discovery');
  assert.equal(detectJourneyStage({ threeEngine: { mission: '理解物理底層公理' } }, units).id, 'onboarding');
  assert.equal(detectJourneyStage({ read: ['math-1', 'math-2', 'math-3'] }, units).id, 'scaffolding');
  assert.equal(detectJourneyStage({ read: units.slice(0, 26).map(u => u.id) }, units).id, 'endgame');

  // White -> Black Catalyst -> White Return
  const activeExamCycle = computeWhiteBlackCycleStatus({ active: { mode: 'exam' } });
  assert.equal(activeExamCycle.phase, 'black-catalyst');
  const afterExamCycle = computeWhiteBlackCycleStatus({ history: [{ mode: 'exam', at: 5000 }], threeEngine: { lastWhiteHatReturnAt: 1000 } });
  assert.equal(afterExamCycle.phase, 'white-return');
  const returnedCycle = computeWhiteBlackCycleStatus({ history: [{ mode: 'exam', at: 5000 }], threeEngine: { lastWhiteHatReturnAt: 6000 } });
  assert.equal(returnedCycle.phase, 'white-base');

  // Overjustification Guard detects passive reading without active CD3 output
  const passiveState = { read: units.slice(0, 8).map(u => u.id), records: {}, notes: {}, questionBook: [] };
  const octaPassive = computeOctalysisProfile(passiveState, units, questions);
  assert.equal(octaPassive.overjustificationRisk, true);
  const mhPassive = getMotivationalHealth(passiveState);
  assert.equal(mhPassive.overjustificationWarning, true);

  // Active creation + retrieval clears Overjustification Warning
  const activeState = {
    read: ['math-1', 'math-2', 'math-3', 'math-4'],
    notes: { 'math-1': '這是用白話說的完整費曼解釋，因為距離不為負，例如海平面以下十二公尺。' },
    questionBook: [{ q: '為什麼？', a: '因為絕對值是距離。' }],
    records: Object.fromEntries(questions.slice(0, 6).map(q => [q.id, { attempts: 1, latestCorrect: true, streak: 2 }]))
  };
  const octaActive = computeOctalysisProfile(activeState, units, questions);
  assert.equal(octaActive.overjustificationRisk, false);
  assert.ok(renderOctalysisOctagonSvg(octaActive).includes('<polygon'));

  // CD7 Easter Egg claims once cleanly
  const egg1 = maybeClaimEasterEgg(activeState, 'egg_feynman');
  assert.ok(egg1 && egg1.id === 'egg_feynman');
  assert.equal(maybeClaimEasterEgg(activeState, 'egg_feynman'), null);
});

test('4. Musk 10% Add-Back Pruning, Flow Channel, Safety Margin, Telemetry Fault Codes & SRS Stages', () => {
  // Musk 10% Add-Back Rule
  assert.equal(evaluatePruningRatio(['a', 'b', 'c', 'd', 'e', 'f'], [], 188).status, 'under-pruned');
  const optPrune = evaluatePruningRatio(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'], ['a'], 188);
  assert.equal(optPrune.addBackPercent, 10);
  assert.equal(optPrune.status, 'optimal');

  // Flow Channel (anxiety / flow / boredom)
  const qs10 = questions.slice(0, 10);
  const flowAnxiety = computeFlowChannel({ records: Object.fromEntries(qs10.map((q, i) => [q.id, { attempts: 1, latestCorrect: i < 4 }])) }, qs10);
  assert.equal(flowAnxiety.zone, 'anxiety');
  const flowGold = computeFlowChannel({ records: Object.fromEntries(qs10.map((q, i) => [q.id, { attempts: 1, latestCorrect: i < 8 }])) }, qs10);
  assert.equal(flowGold.zone, 'flow');
  const flowBored = computeFlowChannel({ records: Object.fromEntries(qs10.map(q => [q.id, { attempts: 1, latestCorrect: true }])) }, qs10);
  assert.equal(flowBored.zone, 'boredom');

  // Safety Margin Shield
  const smEmpty = computeSafetyMargin({}, units, questions);
  assert.equal(smEmpty.status, 'exposed');
  assert.ok(smEmpty.coreUnitCount >= 40);

  // SpaceX SN8 Telemetry Faults & Roger Craig Heatmap
  const tel = diagnoseTelemetryFaults({
    errorTags: { [qs10[0].id]: 'ERR-AXIOM', [qs10[1].id]: '審題漏條件' },
    confidenceLog: [{ confidence: 'high', correct: false }, { confidence: 'high', correct: false }]
  }, units, questions);
  assert.equal(tel.topFault.code, 'ERR-ILLUSION');
  assert.equal(tel.topFault.count, 2);
  assert.equal(tel.heatmap.length, 10);

  // SRS Retention Stages (Declarative -> Proceduralizing -> Automated -> Overlearned)
  const t0 = new Date('2026-12-08T10:00:00+08:00').getTime();
  let rec = nextRecord(undefined, false, false, t0);
  assert.equal(rec.retentionStage, 'declarative');
  rec = nextRecord(rec, true, false, t0 + DAY);
  assert.equal(rec.retentionStage, 'proceduralizing');
  rec = nextRecord(rec, true, false, t0 + 2 * DAY);
  assert.equal(rec.retentionStage, 'automated');
  rec = nextRecord(rec, true, false, t0 + 3 * DAY);
  rec = nextRecord(rec, true, false, t0 + 4 * DAY);
  assert.equal(rec.retentionStage, 'overlearned');
  assert.equal(getRetentionStage(rec), 'overlearned');
});

test('5. Socratic / Musk-Polygraph Feynman Verifier, A/B Experiments & Alfred-Effect AI Prompt Generator', () => {
  const u = units[0];
  const teU = getUnitThreeEngine(u.id);

  const weakRes = evaluateFeynmanExplanation('太短', u, null, teU);
  assert.equal(weakRes.passed, false);

  const noExRes = evaluateFeynmanExplanation('正負數表示相對方向與大小，絕對值就是到原點的距離運算規則。', u, null, teU);
  assert.equal(noExRes.dimensions.example, false);
  assert.ok(noExRes.nextProbe.length >= 15);

  const masterRes = evaluateFeynmanExplanation(
    '例如氣溫從零下三度上升八度會變成五度，因為正負號代表相對於基準點的方向，而絕對值是到原點的距離所以永遠非負；但是要注意負號如果在絕對值符號外面，結果就會變成負數，不能搞混！',
    u,
    null,
    teU
  );
  assert.equal(masterRes.passed, true);
  assert.ok(masterRes.score >= 85);
  assert.equal(masterRes.dimensions.example, true);
  assert.equal(masterRes.dimensions.causal, true);
  assert.equal(masterRes.dimensions.boundary, true);

  // A/B Experiment evaluator
  const abEval = evaluateABExperiments([{ hypothesis: 'test', variantA: '重讀', variantB: '前向測試', scoreA: 60, scoreB: 85 }]);
  assert.equal(abEval[0].winner, 'B');
  assert.equal(abEval[0].delta, 25);

  // Context-Aware Alfred-Effect AI Prompt Generator (all 5 templates)
  for (const pid of ['system', 'm1_pruner', 'm6_socratic', 'm4_telemetry', 'm2_scheduler']) {
    const prompt = generateContextualPrompt(pid, {
      state: { threeEngine: { stage: 'certification', playerType: 'achiever' } },
      unit: u,
      units,
      allQuestions: questions,
      stageId: 'certification'
    });
    assert.ok(prompt.includes('資格考階段') && prompt.includes(u.title) && prompt.length >= 250, `${pid}: prompt incomplete`);
    assert.ok(!prompt.includes('undefined') && !prompt.includes('NaN'), `${pid}: prompt contains invalid tokens`);
  }
});

test('6. Full UI Rendering Across Homepage Oasis, All 8 Command Center Tabs & All 188 Lessons (Zero undefined/NaN)', () => {
  const oasisHtml = renderHomeDesertOasis({}, units, subjects, questions, units[0]);
  assert.ok(oasisHtml.includes('te-oasis-shell') && oasisHtml.includes('te-six-modules-strip'));
  assert.ok(!oasisHtml.includes('undefined') && !oasisHtml.includes('NaN'));

  // Elementary auto-prune single-task sanctuary & Certification tactical countdown strip
  const elemOasis = renderHomeDesertOasis({ threeEngine: { stage: 'elementary' } }, units, subjects, questions, units[0]);
  assert.ok(elemOasis.includes('te-elementary-sanctuary') && elemOasis.includes('紅線 02') && !elemOasis.includes('te-cert-tactical-bar'));
  const certOasis = renderHomeDesertOasis({ threeEngine: { stage: 'certification', examDate: '2027-05-15' } }, units, subjects, questions, units[0]);
  assert.ok(certOasis.includes('te-cert-tactical-bar') && certOasis.includes('te-cert-autoprune'));

  for (const tab of ['overview', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'prompts']) {
    const html = renderThreeEngineCommandCenter({}, units, subjects, questions, tab, 'math-1');
    assert.ok(html.includes('class="te-hub"'), `Tab ${tab}: missing root .te-hub`);
    assert.ok(!html.includes('undefined') && !html.includes('NaN') && !html.includes('[object Object]'), `Tab ${tab}: invalid token rendered`);
  }

  for (const u of units) {
    const m1 = renderLessonFirstPrinciplesTop(u, {});
    const m4 = renderLessonDrillLab(u, {});
    const m6 = renderLessonFeynmanSocratic(u, {});
    assert.ok(m1.includes('step-first-principles') && m1.includes('te-ft-opt'), `${u.id}: missing M1 top UI`);
    assert.ok(m4.includes('step-drill-lab') && m4.includes('data-drill-pane="prereqChain"'), `${u.id}: missing M4 5-tool drill UI`);
    assert.ok(m6.includes('te-lesson-socratic-run') && m6.includes('te-lesson-copy-prompt'), `${u.id}: missing M6 Socratic UI`);
    assert.ok(!m1.includes('undefined') && !m4.includes('undefined') && !m6.includes('undefined'), `${u.id}: rendered undefined`);
  }
});

test('7. Full Integration: index.html, app.js, three-engine.css, quest/view.mjs & sw.js v43', () => {
  const html = fs.readFileSync('dist/index.html', 'utf8');
  const app = fs.readFileSync('dist/app.js', 'utf8');
  const css = fs.readFileSync('dist/three-engine.css', 'utf8');
  const sw = fs.readFileSync('dist/sw.js', 'utf8');
  const questView = fs.readFileSync('dist/quest/view.mjs', 'utf8');

  assert.ok(html.includes('./three-engine.css') && html.includes('#/three-engine') && html.includes('id="edu-stage-select"') && html.includes('id="pomodoro-5min-btn"'));
  assert.equal((html.match(/<main\b/g) || []).length, 1, 'index.html must expose exactly one <main> accessibility landmark');
  assert.ok(app.includes('renderThreeEngineCommandCenter') && app.includes('renderHomeDesertOasis') && app.includes('renderLessonFirstPrinciplesTop') && app.includes('home-deck'));
  assert.ok(app.includes('mode-bestiary') && app.includes('filter-core-axioms') && app.includes('te-slim-studio-bar'));
  assert.ok(fs.readFileSync('dist/three-engine-os.js', 'utf8').includes('te-struggle-gate'));
  assert.ok(css.includes('[data-edu-stage="elementary"]') && css.includes('[data-gamification-mode="pure-implicit"]') && css.includes('[data-theme="dark"]'));
  assert.ok(questView.includes('getSyncedEduStage') && questView.includes('紅線 02'));
  assert.ok(Number(sw.match(/const CACHE_NAME = 'zhixing-cache-v(\d+)'/)?.[1]) >= 43);
  assert.ok(sw.includes('./three-engine.css') && sw.includes('./three-engine-data.js') && sw.includes('./three-engine-os.js'));
});
