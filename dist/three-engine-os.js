// dist/three-engine-os.js
// Three-Engine Cross-Stage Learning Operating System:
//   Engine 1: Ultralearning (Scott H. Young) — Metalearning, Directness, Drill, Retrieval, Intuition, Experimentation
//   Engine 2: Musk First Principles & 5-Step Method — Axioms, Idiot Index, Deletion (10% Add-Back), Parallel Sprints, Telemetry, Safety Margin
//   Engine 3: Octalysis Human-Focused Design (Yu-kai Chou) — 8 Core Drives, White->Black->White Rhythm, 4-Stage Lifecycle, Bartle Types, Guardrails

import {
  EDUCATION_STAGES,
  JOURNEY_STAGES,
  OCTALYSIS_DRIVES,
  BARTLE_TYPES,
  TELEMETRY_FAULTS,
  AI_SYSTEM_DIMENSIONS,
  ARCHITECTURAL_GUARDRAILS,
  unitThreeEngineData
} from './three-engine-data.js';
import { unitUltraData, computeSweetSpotMetrics, findBottleneckUnits, computeCalibrationMetrics } from './ultralearning.js';

export {
  EDUCATION_STAGES,
  JOURNEY_STAGES,
  OCTALYSIS_DRIVES,
  BARTLE_TYPES,
  TELEMETRY_FAULTS,
  AI_SYSTEM_DIMENSIONS,
  ARCHITECTURAL_GUARDRAILS,
  unitThreeEngineData
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

export function getUnitThreeEngine(unitId) {
  return unitThreeEngineData[unitId] || null;
}

// ============================================================================
// 1. PURE COGNITIVE, ENGINEERING & MOTIVATIONAL ALGORITHMS (100% UNIT-TESTABLE)
// ============================================================================

export function getStageProfile(stageId = 'junior') {
  return EDUCATION_STAGES.find(s => s.id === stageId) || EDUCATION_STAGES[1];
}

export function getBartleProfile(playerType = 'explorer') {
  return BARTLE_TYPES.find(b => b.id === playerType) || BARTLE_TYPES[1];
}

/**
 * Architectural Guardrail Enforcement (Report Section 5.3)
 * Dynamically guarantees stage-appropriate constraints at runtime.
 */
export function enforceStageGuardrails(stageId = 'junior') {
  const stage = getStageProfile(stageId);
  const g = stage.guardrails;
  return {
    stageId: stage.id,
    gamificationMode: stage.gamificationMode,
    showCompetitiveLeaderboard: !g.hideCompetitiveLeaderboard,
    showCountdownAnxiety: !g.hideCountdownAnxiety,
    allowDeductionPenalty: Boolean(g.allowDeductionPenalty),
    enableStruggleLock: Boolean(g.lockSolutionDuringStruggle),
    struggleLockSeconds: stage.struggleLockSeconds,
    autoPruneSingleTask: Boolean(g.autoPruneSingleTask),
    safetyMarginRequired: stage.id === 'certification' || stage.id === 'senior',
    activeGuardrailNotes: [
      g.hideCompetitiveLeaderboard ? '🛡️ 紅線 02 已啟動：國小階段自動隱藏競爭排行、倒數焦慮與扣分懲罰，改採純白帽自我成長軌跡。' : null,
      g.lockSolutionDuringStruggle ? `⏳ 抗錯覺保護已啟動：進入高階推導模式（建議先自主思考 ${Math.round(stage.struggleLockSeconds / 60)} 分鐘再核對詳解）。` : null,
      stage.id === 'certification' ? '🎯 紅線 04 特種作戰安全邊際已啟動：優先鎖定高頻核心考點基礎盤 ≥ 80%。' : null
    ].filter(Boolean)
  };
}

/**
 * Dynamic 4-Stage Motivation Lifecycle Auto-Detector (Report Section 2.1)
 * Discovery -> Onboarding -> Scaffolding -> Endgame
 */
export function detectJourneyStage(state = {}, units = []) {
  const te = state.threeEngine || {};
  if (te.journeyOverride && JOURNEY_STAGES.some(j => j.id === te.journeyOverride)) {
    const chosen = JOURNEY_STAGES.find(j => j.id === te.journeyOverride);
    return { ...chosen, autoDetected: false };
  }
  const readCount = (state.read || []).length;
  const attemptedCount = Object.keys(state.records || {}).length;
  const historyCount = (state.history || []).length;
  const feynmanCount = Object.values(state.notes || {}).filter(n => typeof n === 'string' && n.trim().length >= 20).length;
  const prunedCount = (te.prunedUnits || []).length;
  const hasMission = Boolean(te.mission && te.mission.trim().length >= 4);

  let id = 'discovery';
  if (readCount >= 25 || attemptedCount >= 60 || (historyCount >= 4 && feynmanCount >= 5)) {
    id = 'endgame';
  } else if (attemptedCount >= 6 || readCount >= 3 || historyCount >= 1) {
    id = 'scaffolding';
  } else if (hasMission || prunedCount >= 1 || readCount >= 1 || attemptedCount >= 1) {
    id = 'onboarding';
  }
  const stage = JOURNEY_STAGES.find(j => j.id === id) || JOURNEY_STAGES[0];
  return { ...stage, autoDetected: true };
}

/**
 * Octalysis 8 Core Drives Live Profiler + Overjustification Guard (Report Section 2.2)
 */
export function computeOctalysisProfile(state = {}, units = [], allQuestions = []) {
  const te = state.threeEngine || {};
  const stage = getStageProfile(te.stage || 'junior');
  const readCount = (state.read || []).length;
  const records = Object.values(state.records || {});
  const correctCount = records.filter(r => r.latestCorrect).length;
  const retainedCount = records.filter(r => (r.streak || 0) >= 2).length;
  const feynmanCount = Object.values(state.notes || {}).filter(n => typeof n === 'string' && n.trim().length >= 20).length;
  const qBookCount = (state.questionBook || []).length;
  const abCount = (te.abExperiments || []).length;
  const sprintCount = (te.parallelSprints || []).length;
  const prunedCount = (te.prunedUnits || []).length;
  const forwardCount = Object.keys(te.forwardTests || {}).length;
  const easterCount = (te.easterEggs || []).length;
  const appliedCount = Object.keys(state.appliedDecisions || {}).length + Object.keys(state.appliedMissions || {}).length;
  const historyCount = (state.history || []).length;
  const timedCount = (state.history || []).filter(h => h.mode === 'exam').length;
  const dueCount = records.filter(r => r.due && r.due <= Date.now()).length;

  const clamp = v => Math.max(12, Math.min(100, Math.round(v)));
  const scores = {
    CD1: clamp(24 + (te.mission ? 28 : 0) + appliedCount * 10 + (stage.id === 'elementary' || stage.id === 'university' ? 14 : 6)),
    CD2: clamp(20 + readCount * 2.2 + correctCount * 1.6 + Object.keys(state.completionDone || {}).length * 6),
    CD3: clamp(18 + feynmanCount * 14 + abCount * 14 + Object.keys(state.freeRecallDone || {}).length * 9 + appliedCount * 6),
    CD4: clamp(18 + qBookCount * 10 + (state.bookmarks || []).length * 6 + prunedCount * 4 + sprintCount * 8),
    CD5: clamp(20 + appliedCount * 8 + feynmanCount * 7 + (te.partnerNote ? 22 : 0) + (te.playerType === 'socializer' ? 14 : 4)),
    CD6: stage.guardrails.hideCountdownAnxiety ? 15 : clamp(18 + timedCount * 15 + sprintCount * 9 + (te.examDate ? 22 : 0)),
    CD7: clamp(22 + forwardCount * 10 + easterCount * 14 + historyCount * 6),
    CD8: stage.guardrails.hideCountdownAnxiety ? 12 : clamp(16 + Math.min(35, dueCount * 4) + retainedCount * 3 + (stage.id === 'certification' ? 24 : 0))
  };

  const whiteAvg = Math.round((scores.CD1 + scores.CD2 + scores.CD3) / 3);
  const blackAvg = Math.round((scores.CD6 + scores.CD7 + scores.CD8) / 3);
  const rightAvg = Math.round((scores.CD1 + scores.CD3 + scores.CD5 + scores.CD7) / 4);
  const leftAvg = Math.round((scores.CD2 + scores.CD4 + scores.CD6 + scores.CD8) / 4);

  // Overjustification Guard (Report Section 2.2 & Red Line 01):
  // Warns if learner relies heavily on passive reading/clicking without active output/creation (CD3)
  const activeOutputSignals = feynmanCount + qBookCount + correctCount + Object.keys(state.freeRecallDone || {}).length + abCount;
  const overjustificationRisk = readCount >= 4 && activeOutputSignals < Math.max(2, Math.floor(readCount * 0.4));

  const whiteBlackRatio = Math.round((whiteAvg / Math.max(1, whiteAvg + blackAvg)) * 100);
  let balanceVerdict = '🌟 白帽內在賦權健康主導，具備長期學習續航力。';
  if (overjustificationRisk) {
    balanceVerdict = '⚠️ 偵測到「過度辯證／被動閱讀風險」：閱讀數偏高但主動提取與費曼創造（CD3 黃金角落）偏低，建議立刻做 1 次白紙回想或問題本輸出！';
  } else if (stage.id === 'elementary' && blackAvg > 35) {
    balanceVerdict = '🛡️ 國小護盾運作中：已自動壓低黑帽焦慮因子，保持純白帽玩樂直覺。';
  } else if (whiteBlackRatio < 45) {
    balanceVerdict = '🔄 黑帽急迫感偏高：完成本次衝刺後，系統將引導你「回歸白帽」（成就復盤與知識資產確認），避免落入沉沒成本監獄。';
  }

  return {
    scores,
    whiteAvg,
    blackAvg,
    rightAvg,
    leftAvg,
    whiteBlackRatio,
    goldenCornerScore: scores.CD3,
    overjustificationRisk,
    balanceVerdict
  };
}

/**
 * White Hat -> Black Hat Catalyst -> White Hat Return Pacing Status (Report Section 2.2)
 */
export function computeWhiteBlackCycleStatus(state = {}) {
  const te = state.threeEngine || {};
  const stage = getStageProfile(te.stage || 'junior');
  const inTimedExam = Boolean(state.active && state.active.mode === 'exam');
  const recentTimed = (state.history || [])[0]?.mode === 'exam';
  const lastReturnAt = te.lastWhiteHatReturnAt || 0;
  const needsWhiteReturn = recentTimed && ((state.history || [])[0]?.at || 0) > lastReturnAt;

  if (stage.id === 'elementary') {
    return {
      phase: 'white-sanctuary',
      label: '🌱 純白帽探索環境（國小零高壓保護）',
      desc: '全程以好奇彩蛋與動手玩懂驅動，不使用限時壓迫與懲罰機制。'
    };
  }
  if (inTimedExam) {
    return {
      phase: 'black-catalyst',
      label: '⚡ 黑帽促動中（限時實戰催化）',
      desc: '短暫運用緊迫感突破帕金森定律；交卷後請記得回到白帽成就復盤！'
    };
  }
  if (needsWhiteReturn) {
    return {
      phase: 'white-return',
      label: '🌅 白帽回歸檢核（確認長遠意義）',
      desc: '剛完成高壓衝刺！花 30 秒記錄一筆問題本或費曼心得，把努力轉化為你的永久知識資產，絕不陷入沉沒成本監獄。'
    };
  }
  return {
    phase: 'white-base',
    label: '🛡️ 白帽安心基底（自主掌控）',
    desc: '平時以使命（CD1）、精熟進展（CD2）與創造回饋（CD3）穩健推進；需要克服拖延時再一鍵啟動 5 分鐘／限時衝刺催化。'
  };
}

/**
 * Musk Step-2 Deletion & 10% Add-Back Calibration (Report Section 3, Module 1)
 */
export function evaluatePruningRatio(prunedIds = [], addedBackIds = [], totalUnits = 188) {
  const prunedCount = new Set(prunedIds).size;
  const addedBackCount = new Set(addedBackIds).size;
  const prunePercent = totalUnits > 0 ? Math.round((prunedCount / totalUnits) * 100) : 0;
  const addBackPercent = prunedCount > 0 ? Math.round((addedBackCount / prunedCount) * 100) : 0;

  let verdict = '尚未執行課綱減法：先標記低投報（高白痴指數）章節，聚焦核心公理！';
  let status = 'idle';
  if (prunedCount > 0) {
    if (addedBackCount === 0 && prunedCount >= 5) {
      status = 'under-pruned';
      verdict = `已裁剪 ${prunedCount} 單元（補回率 0%）：依馬斯克標準，若裁剪後完全沒有約 10% 因實戰需要而補回，代表減法還不夠大膽！`;
    } else if (addBackPercent >= 8 && addBackPercent <= 25) {
      status = 'optimal';
      verdict = `🎯 命中馬斯克 10% 黃金減法區間！（已剪 ${prunedCount} 課、實戰補回 ${addedBackCount} 課，補回率 ${addBackPercent}%）極致降噪且零關鍵遺漏！`;
    } else if (addBackPercent > 25) {
      status = 'over-pruned';
      verdict = `補回率 ${addBackPercent}% 偏高：代表先前刪到了核心前置公理，已自動校準保留安全邊際。`;
    } else {
      status = 'active';
      verdict = `已啟動課綱減法（裁剪 ${prunedCount} 課、補回 ${addedBackCount} 課），繼續於實戰中動態校準。`;
    }
  }
  return { prunedCount, addedBackCount, prunePercent, addBackPercent, status, verdict };
}

/**
 * Csikszentmihalyi Flow Channel Calibration (Report Section 3, Module 2)
 */
export function computeFlowChannel(state = {}, allQuestions = []) {
  const records = Object.values(state.records || {});
  const attempted = records.filter(r => r.attempts > 0);
  const accuracy = attempted.length
    ? Math.round((attempted.filter(r => r.latestCorrect).length / attempted.length) * 100)
    : null;
  const focusMin = Number(state.focusMinutes || 0);
  const recentHist = (state.history || []).slice(0, 5);
  const avgSecPerQ = recentHist.length
    ? Math.round(recentHist.reduce((acc, h) => acc + (h.duration || 0) / Math.max(1, h.total || 1), 0) / recentHist.length / 1000)
    : null;

  // Skill index (0-100) & Challenge index (0-100) for Flow 2D plot
  const skill = attempted.length ? Math.min(95, Math.max(18, Math.round(25 + Math.min(45, attempted.length * 0.8) + (accuracy || 0) * 0.3))) : 28;
  const challenge = accuracy === null ? 36 : Math.min(95, Math.max(18, Math.round(115 - accuracy * 0.72 + (recentHist.some(h => h.mode === 'exam') ? 10 : 0))));

  let zone = 'warmup';
  let label = '🌱 暖身啟動區（5 分鐘微啟動）';
  let advice = '先啟動 5 分鐘微專注或 5 題暖身，讓大腦平滑進入心流頻道。';
  if (accuracy !== null && attempted.length >= 5) {
    if (accuracy < 62) {
      zone = 'anxiety';
      label = '😰 焦慮過載區（挑戰 > 技能）';
      advice = '目前認知負荷過高！先降載回「M1 底層公理＋挖空補全」補齊技能，再重回實戰。';
    } else if (accuracy <= 88) {
      zone = 'flow';
      label = '🌊 黃金心流頻道（挑戰 ≈ 技能 · 85% 甜蜜點）';
      advice = '完美落入 Csikszentmihalyi 心流走廊！現在最適合 25–50 分鐘深度塊＋跨章交錯練習。';
    } else {
      zone = 'boredom';
      label = '😴 舒適無聊區（技能 > 挑戰）';
      advice = '難度已低於你的能力！立即升級「無提示交錯盲測」或「Overkill 高階真題」重燃艱難樂趣（Hard Fun）。';
    }
  }
  return { skill, challenge, accuracy, avgSecPerQ, focusMin, zone, label, advice };
}

/**
 * High-Stakes / Certification Safety Margin Shield (Report Sections 4.2 & 5.3 Red Line 04)
 */
export function computeSafetyMargin(state = {}, units = [], allQuestions = []) {
  const coreUnits = units.filter(u => unitThreeEngineData[u.id]?.idiotIndex?.tier === 'core');
  const readSet = new Set(state.read || []);
  const records = state.records || {};
  const coreUnitIds = new Set(coreUnits.map(u => u.id));
  const coreQuestions = allQuestions.filter(q => coreUnitIds.has(q.unitId));

  let coreMasteredUnits = 0;
  for (const u of coreUnits) {
    const uqs = u.questions || [];
    const qsOk = uqs.length > 0 && uqs.every(q => records[q.id]?.latestCorrect);
    if (qsOk || (readSet.has(u.id) && state.completionDone?.[u.id])) coreMasteredUnits++;
  }
  const coreAttempted = coreQuestions.filter(q => records[q.id]?.attempts > 0);
  const coreCorrect = coreAttempted.filter(q => records[q.id]?.latestCorrect);
  const coreOverlearned = coreAttempted.filter(q => (records[q.id]?.streak || 0) >= 3);

  const coreCoverage = coreUnits.length ? Math.round((coreMasteredUnits / coreUnits.length) * 100) : 0;
  const coreAccuracy = coreAttempted.length ? Math.round((coreCorrect.length / coreAttempted.length) * 100) : 0;
  const overlearnRatio = coreAttempted.length ? Math.round((coreOverlearned.length / coreAttempted.length) * 100) : 0;

  // Composite safety margin (0-100): must protect core high-frequency floor >= 80%
  const marginScore = coreAttempted.length === 0
    ? Math.round(coreCoverage * 0.6)
    : Math.min(100, Math.round(coreAccuracy * 0.55 + coreCoverage * 0.30 + overlearnRatio * 0.15));

  const status = marginScore >= 80 ? 'safe' : (marginScore >= 55 ? 'building' : 'exposed');
  const verdict = status === 'safe'
    ? '🛡️ 安全邊際已確立（≥ 80%）：高頻核心底盤穩固，可安心展開 Overkill 與跨界實驗！'
    : (status === 'building'
      ? `⚖️ 安全邊際建構中（${marginScore}%）：請先將 ${coreUnits.length} 個核心公理單元拉升至 80% 穩健答對率，再探索冷門難題。`
      : `🚨 尚無安全邊際（${marginScore}%）：紅線 04 提醒——切勿在核心基礎未穩前進行災難性冷門刷題，優先攻克下方核心公理清單！`);

  return {
    coreUnitCount: coreUnits.length,
    coreMasteredUnits,
    coreCoverage,
    coreAccuracy,
    overlearnRatio,
    marginScore,
    status,
    verdict
  };
}

/**
 * SpaceX SN8 Telemetry Fault-Code Aggregator & Roger Craig Subject Heatmap (Report Sections 3.4 & 3.5)
 */
export function diagnoseTelemetryFaults(state = {}, units = [], allQuestions = []) {
  const counts = Object.fromEntries(TELEMETRY_FAULTS.map(f => [f.code, 0]));
  const errorTags = state.errorTags || {};
  const legacyToCode = Object.fromEntries(TELEMETRY_FAULTS.map(f => [f.legacyTag, f.code]));

  for (const val of Object.values(errorTags)) {
    if (counts[val] !== undefined) counts[val]++;
    else if (legacyToCode[val]) counts[legacyToCode[val]]++;
  }
  const confLog = Array.isArray(state.confidenceLog) ? state.confidenceLog : [];
  for (const row of confLog) {
    if (row.confidence === 'high' && !row.correct) counts['ERR-ILLUSION']++;
  }

  const rankedFaults = TELEMETRY_FAULTS.map(f => ({ ...f, count: counts[f.code] || 0 }))
    .sort((a, b) => b.count - a.count);

  // Roger Craig Subject Mastery Heatmap (Core 10 subjects)
  const coreSubOrder = [
    { id: 'math', name: '數學' }, { id: 'chinese', name: '國文' }, { id: 'english', name: '英語' },
    { id: 'physics', name: '物理' }, { id: 'chemistry', name: '化學' }, { id: 'biology', name: '生物' },
    { id: 'earth', name: '地科' }, { id: 'history', name: '歷史' }, { id: 'geography', name: '地理' },
    { id: 'civics', name: '公民' }
  ];
  const records = state.records || {};
  const heatmap = coreSubOrder.map(sub => {
    const qs = allQuestions.filter(q => q.subject === sub.id);
    const att = qs.filter(q => records[q.id]?.attempts > 0);
    const ok = att.filter(q => records[q.id]?.latestCorrect);
    const wrong = att.length - ok.length;
    const acc = att.length ? Math.round((ok.length / att.length) * 100) : null;
    const level = acc === null ? 'untested' : (acc < 60 ? 'critical' : (acc < 80 ? 'weak' : 'strong'));
    return { ...sub, totalQ: qs.length, attempted: att.length, wrong, accuracy: acc, level };
  });

  // Retention stage breakdown (Declarative -> Proceduralizing -> Automated -> Overlearned)
  const retention = { declarative: 0, proceduralizing: 0, automated: 0, overlearned: 0 };
  for (const r of Object.values(records)) {
    if (!r.latestCorrect) retention.declarative++;
    else if ((r.streak || 0) >= 4) retention.overlearned++;
    else if ((r.streak || 0) >= 2) retention.automated++;
    else retention.proceduralizing++;
  }

  return { rankedFaults, topFault: rankedFaults[0], heatmap, retention };
}

/**
 * Socratic / Musk-Polygraph Feynman Explanation Verifier (Report Section 3 M6 & Section 5.2 Pattern 2)
 */
export function evaluateFeynmanExplanation(text = '', unit = null, ultraData = null, teUnit = null) {
  const raw = String(text || '').trim();
  const charCount = raw.replace(/\s+/g, '').length;
  if (charCount < 12) {
    return {
      score: 0,
      passed: false,
      dimensions: { plain: false, example: false, causal: false, boundary: false },
      jargonFlags: [],
      verdict: '請至少寫出 2–3 句自己的白話說明（包含：這是什麼、為什麼成立、舉一個生活例子），再進行費曼直覺驗收！',
      nextProbe: teUnit?.feynmanProbes?.[0]?.question || '請試著用不帶教科書術語的白話，把這個概念講給完全沒學過的朋友聽。'
    };
  }

  const hasExample = /例如|像是|好比|比如|生活|舉例|就像|假設|案例|場景|比喻|溫度|買東西|開車|走路|實驗/.test(raw);
  const hasCausal = /因為|所以|因此|代表|原因|導致|如果|當.*就|之所以|原理|才能|決定/.test(raw);
  const hasBoundary = /但是|不過|注意|限制|不能|除非|否則|陷阱|條件|不同|相反|邊界|容易錯|例外/.test(raw);

  const recallKws = ultraData?.metalearning?.recallKeywords || [];
  const hitKws = recallKws.filter(kw => raw.toLowerCase().includes(kw.toLowerCase()));
  const kwRatio = recallKws.length ? hitKws.length / recallKws.length : 0.5;

  // Detect unexplained jargon jump: short text full of technical terms without causal or example bridge
  const jargonTerms = teUnit?.jargonTerms || [];
  const usedJargon = jargonTerms.filter(t => raw.includes(t));
  const jargonFlags = (usedJargon.length >= 2 && !hasExample && !hasCausal) ? usedJargon.slice(0, 3) : [];

  const plainOk = charCount >= 28 && jargonFlags.length === 0;
  let score = 20;
  if (plainOk) score += 20;
  if (hasExample) score += 20;
  if (hasCausal) score += 20;
  if (hasBoundary) score += 10;
  score += Math.round(kwRatio * 10);
  score = Math.min(100, score);

  let nextProbe = '';
  let verdict = '';
  if (!hasExample) {
    nextProbe = teUnit?.feynmanProbes?.[0]?.question || `你的說法偏抽象！請補上一個具體生活例子：在真實世界哪裡看得到「${unit?.title || '這個概念'}」？`;
    verdict = '🔍 馬斯克測謊追問（缺具體實例）：目前較像背誦定義，請補上 1 個生活場景或具體數值例子破除解釋深度錯覺！';
  } else if (!hasCausal) {
    nextProbe = teUnit?.feynmanProbes?.[1]?.question || '你提到了現象，但還沒講出「為什麼」——請問背後的底層因果機制是什麼？';
    verdict = '🔍 馬斯克測謊追問（缺因果推導）：已能舉例！再補上一句「因為…所以…」說明為什麼這個規則必然成立。';
  } else if (!hasBoundary) {
    nextProbe = teUnit?.feynmanProbes?.[2]?.question || '如果改變關鍵前提條件或遇到常見考場陷阱，這個結論還成立嗎？';
    verdict = '👍 相當清晰的直覺說明！最後加上一句「適用邊界或反例防呆（注意／除非…）」即可達成滿分費曼通關！';
  } else {
    nextProbe = '🌟 你已用白話、實例、因果與邊界四維度徹底講透！可進一步嘗試在 M6 建立跨科連結或 A/B 學習實驗。';
    verdict = `🏆 費曼直覺驗收高分通過（${score} 分）！已成功消除「解釋深度錯覺」，神經表徵極為扎實！`;
  }

  return {
    score,
    passed: score >= 75,
    dimensions: { plain: plainOk, example: hasExample, causal: hasCausal, boundary: hasBoundary },
    hitKeywords: hitKws,
    jargonFlags,
    verdict,
    nextProbe
  };
}

/**
 * Bartle "Urgent Optimism" Relative Peer Benchmark (Report Section 2.3 & Red Line 02)
 * Places learner in the middle with ±2 realistic nearby benchmarks; strictly BLOCKED in Elementary stage!
 */
export function computeRelativeLeaderboard(state = {}, stageId = 'junior', xp = 0) {
  const guard = enforceStageGuardrails(stageId);
  if (!guard.showCompetitiveLeaderboard) {
    return {
      hidden: true,
      reason: 'GUARDRAIL_ELEMENTARY_NO_RANK',
      message: '🛡️ 紅線 02 保護生效：國小階段已隱藏所有比較性排行榜，改採「與昨天的自己比較」的純白帽成長軌跡！',
      rows: []
    };
  }
  const base = Math.max(40, Math.round(xp || 0));
  const rows = [
    { offset: -2, name: '同級領跑夥伴 A', xp: base + 65, delta: '+65 XP', isSelf: false, note: '差 1 回瓶頸特訓即可追上' },
    { offset: -1, name: '同級領跑夥伴 B', xp: base + 25, delta: '+25 XP', isSelf: false, note: '再做 1 課白紙回想就超越！' },
    { offset: 0, name: '你目前的位置', xp: base, delta: '目前實力', isSelf: true, note: '急迫的樂觀：專注超越前方一小步' },
    { offset: 1, name: '同級共學夥伴 C', xp: Math.max(0, base - 20), delta: '-20 XP', isSelf: false, note: '剛完成本週 5 分鐘啟動' },
    { offset: 2, name: '同級共學夥伴 D', xp: Math.max(0, base - 55), delta: '-55 XP', isSelf: false, note: '本機參考基準，非跨網公開排名' }
  ];
  return { hidden: false, reason: null, message: '採用「急迫的樂觀」置中動態對標：只呈現前後 ±2 個同級步幅，絕不用天文積分摧毀行動意願。', rows };
}

/**
 * Learning A/B Experiment Evaluator (Report Section 3, Module 6)
 */
export function evaluateABExperiments(experiments = []) {
  const list = Array.isArray(experiments) ? experiments : [];
  return list.map(exp => {
    const scoreA = Number(exp.scoreA || 0);
    const scoreB = Number(exp.scoreB || 0);
    const delta = scoreB - scoreA;
    let winner = 'tie';
    let recommendation = '兩組策略目前持平，建議再各測試 1 次後決定保留哪一套。';
    if (delta >= 5) {
      winner = 'B';
      recommendation = `✅ 策略 B 勝出（+${delta}%）：淘汰策略 A，將「${exp.variantB}」納入你的標準學習 SOP！`;
    } else if (delta <= -5) {
      winner = 'A';
      recommendation = `✅ 策略 A 勝出（+${Math.abs(delta)}%）：保留「${exp.variantA}」，停止無效的策略 B！`;
    }
    return { ...exp, delta, winner, recommendation };
  });
}

/**
 * Context-Aware Alfred-Effect AI Prompt Generator (Report Section 5.1 & 5.2)
 * Generates ready-to-paste System Prompts and all 4 Reusable Ignition Prompt Patterns
 * pre-populated with the learner's real local state, stage, bottleneck, and unit!
 */
export function generateContextualPrompt(patternId = 'system', ctx = {}) {
  const state = ctx.state || {};
  const te = state.threeEngine || {};
  const stage = getStageProfile(ctx.stageId || te.stage || 'junior');
  const bartle = getBartleProfile(te.playerType || 'explorer');
  const units = ctx.units || [];
  const allQuestions = ctx.allQuestions || [];
  const journey = detectJourneyStage(state, units);
  const bottlenecks = units.length ? findBottleneckUnits(state, units, allQuestions, 3) : [];
  const targetUnit = ctx.unit || bottlenecks[0]?.unit || units[0] || { id: 'math-1', title: '正負數與絕對值', subject: 'math', concept: '正負數表示相對方向，絕對值是到原點的距離。', pitfall: '忽略負號與絕對值外負號差別。' };
  const teUnit = getUnitThreeEngine(targetUnit.id);
  const telemetry = diagnoseTelemetryFaults(state, units, allQuestions);
  const safety = computeSafetyMargin(state, units, allQuestions);

  const alfredHeader = `[學習者畫像・艾佛烈效應記憶]
- 教育階段：${stage.name}（${stage.enName}）｜遊戲化模式：${stage.gamificationLabel}
- 當前體驗旅程：第 ${journey.stepNumber} 階段「${journey.name}」（${journey.ultraStep}）
- 玩家風格：${bartle.name}（${bartle.en}）
- 目標單元：${targetUnit.title}（白痴指數 ${teUnit?.idiotIndex?.score ?? '—'}｜核心安全邊際 ${safety.marginScore}%）
- 最高頻遙測故障碼：${telemetry.topFault.code}（${telemetry.topFault.name}，累計 ${telemetry.topFault.count} 次）
- 嚴守紅線：${stage.id === 'elementary' ? '嚴禁黑帽焦慮、扣分與競爭排名，全程純白帽玩樂引導；' : ''}禁止直接給完整詳解（須先引導閉卷提取或費曼解釋）、區分訊號與噪音。`;

  if (patternId === 'm1_pruner') {
    return `你現在是【第一性原理課程架構師】（融合《馬斯克原理》五步減法＆白痴指數 ×《Ultralearning》10% 後設學習法則）。
${alfredHeader}

請針對「${targetUnit.title}」執行四步極致降噪輸出（禁止直接照搬教科書章節目錄）：
1. 【底層物理公理】：剝除所有教科書章節名稱，只列出不可妥協的 3 至 5 條底層公理。
2. 【知識三欄分類表】：精準切分為「概念（需深度理解）」、「事實（需間隔記憶）」、「程序（需自動化演練）」三欄。
3. 【速率決定瓶頸】：指出 80% 學習者最容易卡住的單一微技能瓶頸（Rate-Determining Step）。
4. 【馬斯克減法清單】：依「白痴指數（投入時間／考場與實務產出）」標註建議優先刪除或延後的低 ROI 內容，並附上 10% 實戰補回檢核條件。`;
  }

  if (patternId === 'm6_socratic') {
    return `你現在是【充滿好奇心但一無所知的初學者 × 馬斯克測謊儀追問官】（融合費曼技巧與第一性原理層層追問）。
${alfredHeader}

我即將向你解釋「${targetUnit.title}」的核心觀念。請遵守以下約束：
1. 不要給我空洞鼓勵（如「好棒、加油」），也不要直接幫我寫出完美答案。
2. 專注揪出我解釋中的「抽象術語跳躍」與「解釋深度錯覺（以為背過名詞就懂了）」。
3. 每次只針對最模糊的 1 個節點追問細節：
   - 追問 A（具象化）：這句話在真實生活中的具體例子或數值是什麼？
   - 追問 B（因果順序）：為什麼這一步一定要在那一步之前？不能顛倒嗎？
   - 追問 C（極端邊界）：如果把前提改成極端條件或反例，結論會如何失效？
4. 直到我能用完全白話、零未解釋術語講透為止，才判定通過並給出高階跨界延伸問題。`;
  }

  if (patternId === 'm4_telemetry') {
    return `你現在是【SpaceX 火箭遙測分析師】（奉行「壞消息大聲說、無關自尊、只給可執行訊號」）。
${alfredHeader}

請不要只針對單一題目就題論題，而是執行以下遙測瓶頸鑽研協議：
1. 【故障碼定位】：依我的錯誤紀錄（主要故障碼 ${telemetry.topFault.code}：${telemetry.topFault.name}），精準指出錯誤從哪一個認知步驟開始分岔。
2. 【鎖定速率決定步驟】：判斷這屬於公理誤用（ERR-AXIOM）、條件遺漏（ERR-COND）、程序跳步（ERR-PROC）或跨章遷移混淆（ERR-XFER）。
3. 【生成單點微鑽研】：針對這個單一瓶頸，設計 3 題「時間切片（10 秒題眼首動）」或「認知成分拆解」微練習（只練卡關的那一步，不混入已熟練步驟）。
4. 【遷移驗證】：完成 3 題微鑽研後，出 1 題無章節提示的跨章綜合題驗證是否真正遷移成功。`;
  }

  if (patternId === 'm2_scheduler') {
    return `你現在是【反帕金森特種部隊專案調度官】（結合馬斯克時間貨幣哲學 × 並行推進 × 交錯學習）。
${alfredHeader}

拒絕給我「每天讀一小時書」這種會被帕金森定律吞噬的模糊計畫！請為我設計一份可立即執行的【並行衝刺排程】：
1. 【5 分鐘微啟動任務】：設計 1 個零摩擦、5 分鐘內必定能完成的具體啟動動作（克服拖延）。
2. 【並行任務看板】：拆解為 3 條互不阻塞的並行軌道（軌道 A：概念公理推導；軌道 B：高頻 SRS 問題本快刷；軌道 C：直接實戰／寫作輸出）。
3. 【交錯專注塊】：依我的階段設定 ${stage.focusBlockMinutes} 分鐘專注塊，並在塊與塊之間安插不同題型交錯切換（Interleaving）。
4. 【白帽回歸儀式】：在每次衝刺結束後安排 2 分鐘成就與知識資產檢核，確保動機健康不焦慮。`;
  }

  // Default: Full 4-Dimension System Prompt
  return `# 知行三引擎學習教練 System Prompt（Ultralearning × 馬斯克第一性原理 × 八角框架）
${alfredHeader}

## 四大不可妥協行為維度
1. 【知識減法與三欄拆解】：任何規劃必先拆為「概念／事實／程序」，對照目標標註可裁剪低 ROI 內容，嚴禁傾倒課本目錄。
2. 【無自尊遙測反饋】：嚴格區分「噪音（空洞稱讚）」與「訊號（精準故障碼定位）」；壞消息大聲說，指出哪一步認知斷裂。
3. 【抗錯覺與掙扎保護】：嚴禁當有求必應的詳解機！給解答前必先引導閉卷提取、前向預測或費曼口述；高階階段未見自主推導前只給底層公理提示。
4. 【艾佛烈記憶與白帽節奏】：調用上述學習者畫像與弱點記憶；平時維持白帽賦權（CD1/CD2/CD3），僅在突破拖延時短暫啟用黑帽催化，完成後立即回歸白帽確認長遠意義。`;
}

// ============================================================================
// 2. OCTALYSIS INTERACTIVE 8-DRIVE SVG OCTAGON RENDERER
// ============================================================================
export function renderOctalysisOctagonSvg(profile) {
  const scores = profile?.scores || {};
  const cx = 210;
  const cy = 158;
  const maxR = 86;
  // 8 vertices clockwise starting from top (CD1)
  const orderedIds = ['CD1', 'CD2', 'CD4', 'CD6', 'CD8', 'CD7', 'CD5', 'CD3'];
  const shortNames = {
    CD1: '1.使命', CD2: '2.成就', CD3: '3.創造★', CD4: '4.所有權',
    CD5: '5.社會', CD6: '6.稀缺', CD7: '7.好奇', CD8: '8.避損'
  };
  const angles = orderedIds.map((_, i) => -Math.PI / 2 + (i * Math.PI) / 4);

  const pt = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  const ringPolys = [0.33, 0.66, 1.0].map(scale =>
    `<polygon points="${angles.map(a => pt(maxR * scale, a)).join(' ')}" fill="none" stroke="var(--svg-border, #c9d8cf)" stroke-width="${scale === 1 ? 1.5 : 1}" stroke-dasharray="${scale === 1 ? 'none' : '3,3'}"/>`
  ).join('');

  const dataPts = orderedIds.map((id, i) => {
    const val = Math.max(12, Math.min(100, scores[id] || 20));
    return pt((val / 100) * maxR, angles[i]);
  }).join(' ');

  const labels = orderedIds.map((id, i) => {
    const a = angles[i];
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const lx = cx + (maxR + 18) * cos;
    const ly = cy + (maxR + 18) * sin + (Math.abs(sin) < 0.2 ? 4 : (sin > 0 ? 10 : -2));
    const anchor = Math.abs(cos) < 0.2 ? 'middle' : (cos > 0 ? 'start' : 'end');
    const isGolden = id === 'CD3';
    return `
      <line x1="${cx}" y1="${cy}" x2="${(cx + maxR * cos).toFixed(1)}" y2="${(cy + maxR * sin).toFixed(1)}" stroke="var(--svg-border, #d5e2d9)" stroke-width="1"/>
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="11.5" font-weight="${isGolden ? '900' : '700'}" fill="${isGolden ? 'var(--svg-amber, #b45309)' : 'var(--svg-ink, #19332a)'}">${shortNames[id]} ${scores[id] || 0}</text>`;
  }).join('');

  return `<svg viewBox="0 0 420 318" class="te-octa-svg" role="img" aria-label="八角框架八大核心動力即時分布圖">
    <rect x="2" y="2" width="416" height="314" rx="16" fill="var(--svg-bg, #f8fbf9)" stroke="var(--svg-border, #d5e2d9)" stroke-width="1.2"/>
    <text x="16" y="24" font-size="11" font-weight="800" fill="var(--svg-teal, #15803d)">▲ 白帽內在賦權（長期續航）</text>
    <text x="404" y="24" text-anchor="end" font-size="11" font-weight="800" fill="var(--svg-amber, #b45309)">★ 右上黃金角落 CD3</text>
    <text x="16" y="302" font-size="10.5" font-weight="700" fill="var(--svg-muted, #576d62)">▼ 黑帽急迫催化（限時啟動）</text>
    <text x="404" y="302" text-anchor="end" font-size="10.5" font-weight="700" fill="var(--svg-blue, #0369a1)">左腦外在目標 / 右腦內在過程</text>
    ${ringPolys}
    ${labels}
    <polygon points="${dataPts}" fill="var(--svg-teal, #236348)" fill-opacity="0.24" stroke="var(--svg-teal, #1b5c43)" stroke-width="2.4"/>
    ${orderedIds.map((id, i) => {
      const val = Math.max(12, Math.min(100, scores[id] || 20));
      const x = (cx + (val / 100) * maxR * Math.cos(angles[i])).toFixed(1);
      const y = (cy + (val / 100) * maxR * Math.sin(angles[i])).toFixed(1);
      return `<circle cx="${x}" cy="${y}" r="4.2" fill="${id === 'CD3' ? '#d97706' : 'var(--svg-teal, #1b5c43)'}" stroke="#fff" stroke-width="1.5"/>`;
    }).join('')}
  </svg>`;
}

// ============================================================================
// 3. HOMEPAGE DESERT OASIS + SIX-MODULE QUICK STRIP
// ============================================================================
export function renderHomeDesertOasis(state, units, subjects, allQuestions, topRecommendedUnit) {
  const te = state.threeEngine || {};
  const stage = getStageProfile(te.stage || 'junior');
  const journey = detectJourneyStage(state, units);
  const bartle = getBartleProfile(te.playerType || 'explorer');
  const cycle = computeWhiteBlackCycleStatus(state);
  const guard = enforceStageGuardrails(stage.id);
  const sweet = computeSweetSpotMetrics(state, units, allQuestions);
  const bottlenecks = findBottleneckUnits(state, units, allQuestions, 3);
  const safety = computeSafetyMargin(state, units, allQuestions);
  const focusUnit = bottlenecks[0]?.unit || topRecommendedUnit || units[0];

  // Desert Oasis: Single clearest primary action based on Journey Stage + Education Stage
  let oasisTitle = `5 分鐘微啟動：攻克「${focusUnit.title}」`;
  let oasisDesc = `依你目前的【${stage.name} × ${journey.name}】設定，系統已裁剪掉多餘雜訊，只保留當下最高槓桿的一步行動。`;
  let oasisHref = `#/lesson/${focusUnit.id}`;
  let oasisCta = `⚡ 立即進入「${focusUnit.title}」→`;
  let secondaryHref = '#/three-engine';
  let secondaryLabel = '⚙️ 開啟三引擎六模組總部';

  if (journey.id === 'discovery') {
    oasisTitle = `設定你的學習使命與 ${stage.name} 專屬模式`;
    oasisDesc = '先用 30 秒校準超越分數的學習目標與玩家類型，再用前向測試與 5 分鐘啟動體驗第一次勝任感！';
    oasisHref = '#/three-engine?tab=overview';
    oasisCta = '🎯 完成 30 秒三引擎啟航校準 →';
    secondaryHref = `#/lesson/${focusUnit.id}`;
    secondaryLabel = `直接體驗「${focusUnit.title}」→`;
  } else if (journey.id === 'onboarding') {
    oasisTitle = '執行 10% 第一性原理課綱裁剪 × 5 分鐘首課';
    oasisDesc = '用馬斯克五步減法與白痴指數，先刪掉低投報干擾、鎖定 79 個核心公理單元，立即感受掌控感！';
    oasisHref = '#/three-engine?tab=m1';
    oasisCta = '✂️ 打開 M1 課綱減法大廳 →';
    secondaryHref = `#/lesson/${focusUnit.id}`;
    secondaryLabel = `⚡ 5 分鐘首課：${focusUnit.title}`;
  } else if (journey.id === 'endgame') {
    oasisTitle = `邁向精通：${stage.id === 'certification' ? '安全邊際護盤與全真飛行模擬' : '費曼直覺驗收 × 會考 A++／學測 Overkill'}`;
    oasisDesc = '核心基礎已具備！轉入低頻間隔維護，並透過費曼無術語驗收、A/B 學習實驗或高階真題超載突破天花板。';
    oasisHref = '#/three-engine?tab=m6';
    oasisCta = '🧠 進入 M6 費曼與 A/B 實驗室 →';
    secondaryHref = '#/gsat';
    secondaryLabel = '🎓 挑戰學測頂標 Overkill →';
  }

  // Compute certification / exam countdown days if set (Strictly hidden in Elementary per Red Line 02)
  const examDaysLeft = (!guard.showCountdownAnxiety || !te.examDate)
    ? null
    : Math.max(0, Math.ceil((new Date(te.examDate + 'T00:00:00').getTime() - Date.now()) / 86400000));
  const prunableCount = units.filter(u => unitThreeEngineData[u.id]?.idiotIndex?.tier === 'prunable').length;
  const prunedCount = (te.prunedUnits || []).length;

  // Elementary Auto-Prune Single-Task Card (Report Section 4.1: protect children's working memory!)
  if (guard.autoPruneSingleTask) {
    return `
    <section class="te-oasis-shell te-elementary-sanctuary" aria-label="國小純白帽單一探索任務台">
      <div class="te-stage-ribbon" role="region" aria-label="跨階段與動機生命週期狀態列">
        <div class="te-ribbon-group">
          <span class="te-ribbon-label">跨階段模式</span>
          <div class="te-stage-pills" role="group" aria-label="切換五大教育階段">
            ${EDUCATION_STAGES.map(st => `
              <button type="button" class="te-stage-pill ${st.id === stage.id ? 'active' : ''}" data-te-stage="${st.id}" aria-pressed="${st.id === stage.id}" title="${esc(st.tagline)}">
                <span>${st.icon}</span><span>${st.shortName}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="te-ribbon-meta">
          <span class="te-meta-chip hat">🌱 純白帽保護 · 零競爭排名 · 一次只玩一件事</span>
        </div>
      </div>

      <div class="te-oasis-card te-oasis-single-task">
        <div class="te-oasis-main">
          <div class="te-oasis-kicker">
            <span class="te-kicker-badge">🌱 今天的唯一小小探險（自動減法保護工作記憶）</span>
          </div>
          <h2>一起來玩懂「${esc(focusUnit.title)}」！</h2>
          <p>不用死背抽象公式，也沒有倒數計時壓力！先看故事與生活圖像，再用你自己的話說說看發生了什麼事。</p>
          <div class="te-guardrail-inline">🛡️ 紅線 02 已生效：已為你自動隱藏排名比較與倒數焦慮，只保留「和昨天的自己比」的快樂成長紀錄！</div>
          <div class="te-oasis-actions">
            <a class="button" href="#/lesson/${esc(focusUnit.id)}">✨ 開始今天的探索：${esc(focusUnit.title)} →</a>
            <a class="button secondary" href="./quest/#learn">🎮 進入趣味闖關冒險</a>
          </div>
        </div>
        <div class="te-oasis-telemetry">
          <div class="te-mini-kpi">
            <small>我的探索小足跡</small>
            <strong>已探索 ${(state.read || []).length} 個主題</strong>
            <span>每玩懂一個原理都是超能力！</span>
          </div>
          <div class="te-mini-kpi">
            <small>發現的驚喜彩蛋（CD7）</small>
            <strong>🥚 ${(te.easterEggs || []).length} 顆彩蛋</strong>
            <span>用白話說出原理就能解鎖隱藏彩蛋</span>
          </div>
        </div>
      </div>

      <div class="te-six-modules-strip" aria-label="六大核心功能模組直達">
        <a class="te-mod-tile" href="#/three-engine?tab=m1"><span class="te-mod-num">M1</span><strong>課綱裁剪大廳</strong><small>後台自動減法 · 聚焦核心</small></a>
        <a class="te-mod-tile" href="#/three-engine?tab=m2"><span class="te-mod-num">M2</span><strong>輕鬆專注工作台</strong><small>15m 輕量節奏 · 零壓迫</small></a>
        <a class="te-mod-tile" href="#/three-engine?tab=m3"><span class="te-mod-num">M3</span><strong>動手實作場</strong><small>生活互動實驗 · IKEA 作品</small></a>
        <a class="te-mod-tile" href="#/three-engine?tab=m4"><span class="te-mod-num">M4</span><strong>卡關小診所</strong><small>圖解拆解 · 前置回溯</small></a>
        <a class="te-mod-tile" href="#/three-engine?tab=m5"><span class="te-mod-num">M5</span><strong>記憶複習站</strong><small>溫和提取 · 不扣分</small></a>
        <a class="te-mod-tile" href="#/three-engine?tab=m6"><span class="te-mod-num">M6</span><strong>小老師白板</strong><small>用白話講給朋友聽</small></a>
      </div>
    </section>`;
  }

  // Certification Special Forces Tactical Strip (Exam Countdown + One-Click Auto-Prune High Idiot Index)
  const certTacticalBar = stage.id === 'certification' ? `
    <div class="te-cert-tactical-bar" role="region" aria-label="資格考特種部隊作戰儀表">
      <div class="te-cert-countdown">
        <strong>🎯 特種部隊考期倒數（CD6 反帕金森急迫感）：</strong>
        ${examDaysLeft !== null ? `<span class="te-cert-days">距離目標大考剩 <b>${examDaysLeft}</b> 天</span>` : '<span class="subtle">設定考試日期立即開啟倒數護盾</span>'}
        <input type="date" id="te-exam-date-input" class="te-date-input" value="${esc(te.examDate || '')}" aria-label="設定目標考試日期">
      </div>
      <div class="te-cert-actions">
        <button type="button" class="button small secondary" id="te-cert-autoprune">✂️ 一鍵極致減法（裁剪 ${prunableCount} 個高白痴指數冷門單元，已剪 ${prunedCount}）</button>
      </div>
    </div>` : '';

  return `
  <section class="te-oasis-shell" aria-label="三引擎沙漠綠洲行動指揮台">
    <div class="te-stage-ribbon" role="region" aria-label="跨階段與動機生命週期狀態列">
      <div class="te-ribbon-group">
        <span class="te-ribbon-label">跨階段模式</span>
        <div class="te-stage-pills" role="group" aria-label="切換五大教育階段">
          ${EDUCATION_STAGES.map(st => `
            <button type="button" class="te-stage-pill ${st.id === stage.id ? 'active' : ''}" data-te-stage="${st.id}" aria-pressed="${st.id === stage.id}" title="${esc(st.tagline)}">
              <span>${st.icon}</span><span>${st.shortName}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="te-ribbon-meta">
        <span class="te-meta-chip journey">📍 旅程 ${journey.stepNumber}/4：${esc(journey.name)}</span>
        <span class="te-meta-chip hat">${esc(cycle.label)}</span>
        <span class="te-meta-chip bartle">${bartle.icon} ${esc(bartle.name)}</span>
      </div>
    </div>
    ${certTacticalBar}

    <div class="te-oasis-card">
      <div class="te-oasis-main">
        <div class="te-oasis-kicker">
          <span class="te-kicker-badge">🏜️ 沙漠綠洲（Desert Oasis）· 拒絕選項淹沒</span>
          <span class="te-gamify-badge">${esc(stage.gamificationLabel)}</span>
        </div>
        <h2>${esc(oasisTitle)}</h2>
        <p>${esc(oasisDesc)}</p>
        ${guard.activeGuardrailNotes.length ? `<div class="te-guardrail-inline">${esc(guard.activeGuardrailNotes[0])}</div>` : ''}
        <div class="te-oasis-actions">
          <a class="button" href="${esc(oasisHref)}">${esc(oasisCta)}</a>
          <a class="button secondary" href="${esc(secondaryHref)}">${esc(secondaryLabel)}</a>
          <button type="button" class="button ghost" id="te-oasis-5min-launch">⏱️ 5 分鐘微啟動計時</button>
        </div>
      </div>
      <div class="te-oasis-telemetry">
        <div class="te-mini-kpi">
          <small>難度心流甜蜜點</small>
          <strong>${sweet.accuracy !== null ? sweet.accuracy + '%' : '待破冰'}</strong>
          <span>目標 ~85% 心流走廊</span>
        </div>
        <div class="te-mini-kpi">
          <small>核心安全邊際（79 公理課）</small>
          <strong>${safety.marginScore}%</strong>
          <span>${safety.status === 'safe' ? '🛡️ 底盤穩固' : '優先強化核心公理'}</span>
        </div>
        <div class="te-mini-kpi">
          <small>白帽 / 黑帽調度配比</small>
          <strong>${stage.whiteHatRatio}% : ${stage.blackHatRatio}%</strong>
          <span>${esc(stage.name)}最佳化參數</span>
        </div>
      </div>
    </div>

    <div class="te-six-modules-strip" aria-label="六大核心功能模組直達">
      <a class="te-mod-tile" href="#/three-engine?tab=m1">
        <span class="te-mod-num">M1</span>
        <strong>課綱裁剪大廳</strong>
        <small>白痴指數 · 三欄拆解 · 10% 補回</small>
      </a>
      <a class="te-mod-tile" href="#/three-engine?tab=m2">
        <span class="te-mod-num">M2</span>
        <strong>心流並行工作台</strong>
        <small>5/25/50m · 並行看板 · 心流雷達</small>
      </a>
      <a class="te-mod-tile" href="#/three-engine?tab=m3">
        <span class="te-mod-num">M3</span>
        <strong>直接實戰場</strong>
        <small>飛行模擬 · IKEA 專案 · Overkill</small>
      </a>
      <a class="te-mod-tile" href="#/three-engine?tab=m4">
        <span class="te-mod-num">M4</span>
        <strong>瓶頸鑽研實驗室</strong>
        <small>熱力圖 · 5 大微技能鑽研工具</small>
      </a>
      <a class="te-mod-tile" href="#/three-engine?tab=m5">
        <span class="te-mod-num">M5</span>
        <strong>遙測提取 SRS</strong>
        <small>SN8 故障碼 · 問題本 · 自動化</small>
      </a>
      <a class="te-mod-tile" href="#/three-engine?tab=m6">
        <span class="te-mod-num">M6</span>
        <strong>費曼與 A/B 創造室</strong>
        <small>蘇格拉底追問 · A/B 實驗 · Prompt</small>
      </a>
    </div>
  </section>`;
}

// ============================================================================
// 4. FLAGSHIP #/three-engine COMMAND CENTER (ALL 6 MODULES + 5 STAGES + PROMPT LAB)
// ============================================================================
export function renderThreeEngineCommandCenter(state, units, subjects, allQuestions, activeTab = 'overview', activeModuleUnitId = null) {
  const te = state.threeEngine || {};
  const stage = getStageProfile(te.stage || 'junior');
  const bartle = getBartleProfile(te.playerType || 'explorer');
  const journey = detectJourneyStage(state, units);
  const octa = computeOctalysisProfile(state, units, allQuestions);
  const cycle = computeWhiteBlackCycleStatus(state);
  const guard = enforceStageGuardrails(stage.id);
  const flow = computeFlowChannel(state, allQuestions);
  const safety = computeSafetyMargin(state, units, allQuestions);
  const telemetry = diagnoseTelemetryFaults(state, units, allQuestions);
  const bottlenecks = findBottleneckUnits(state, units, allQuestions, 6);
  const pruningStats = evaluatePruningRatio(te.prunedUnits || [], te.addedBackUnits || [], units.length);
  const subjectMap = Object.fromEntries(subjects.map(s => [s.id, s]));
  const selectedUnit = (activeModuleUnitId && units.find(u => u.id === activeModuleUnitId)) || bottlenecks[0]?.unit || units[0];
  const selectedTe = getUnitThreeEngine(selectedUnit.id);
  const selectedUltra = unitUltraData[selectedUnit.id];

  const tabs = [
    { id: 'overview', icon: '🧭', label: '總覽與八角策略' },
    { id: 'm1', icon: '✂️', label: 'M1 課綱減法' },
    { id: 'm2', icon: '🌊', label: 'M2 心流與並行' },
    { id: 'm3', icon: '✈️', label: 'M3 直接實戰場' },
    { id: 'm4', icon: '🔬', label: 'M4 瓶頸鑽研' },
    { id: 'm5', icon: '📡', label: 'M5 遙測與 SRS' },
    { id: 'm6', icon: '🧠', label: 'M6 費曼與 A/B' },
    { id: 'prompts', icon: '🤖', label: 'AI Prompt 工坊' }
  ];

  // --- Tab 0: Overview (Lifecycle, 5 Stages, Octalysis Radar, Bartle, Guardrails) ---
  const xpEstimate = (state.read || []).length * 20 + Object.values(state.records || {}).filter(r => r.latestCorrect).length * 15;
  const relBoard = computeRelativeLeaderboard(state, stage.id, xpEstimate);

  const overviewHtml = `
    <div class="te-grid-2">
      <section class="panel te-panel">
        <span class="tag accent">八角框架第二級 · 四階段動態動機旅程</span>
        <h2>🔄 你的學習生命週期 × 超速學習五步閉環</h2>
        <div class="te-journey-stepper">
          ${JOURNEY_STAGES.map(js => `
            <button type="button" class="te-jstep ${js.id === journey.id ? 'active' : ''}" data-te-journey="${js.id}">
              <span class="te-jnum">${js.stepNumber}</span>
              <div>
                <strong>${esc(js.name)} (${js.enName})</strong>
                <small>${esc(js.ultraStep)}</small>
                <span class="te-jdrives">${js.dominantDrives.join(' · ')}</span>
              </div>
            </button>
          `).join('')}
        </div>
        <div class="te-mission-box">
          <label for="te-mission-input"><strong>🌟 第 1 項核心動力（重大使命）：寫下你超越分數的學習意義</strong></label>
          <div class="te-inline-form">
            <input id="te-mission-input" type="text" value="${esc(te.mission || '')}" placeholder="例：我要真正看懂數理與科學原理，未來能解決真實工程與生活問題！">
            <button type="button" class="button small" id="te-save-mission">儲存使命</button>
          </div>
          <small class="subtle">目前節奏：<strong>${esc(cycle.label)}</strong> — ${esc(cycle.desc)}</small>
          ${cycle.phase === 'white-return' ? '<div style="margin-top:8px;"><button type="button" class="button small secondary" id="te-confirm-white-return">🌅 我已復盤收穫，確認回歸白帽狀態</button></div>' : ''}
        </div>
      </section>

      <section class="panel te-panel">
        <span class="tag accent">Octalysis Strategy Dashboard</span>
        <h2>🕸️ 八角核心動力即時雷達 × 防過度辯證診斷</h2>
        <div class="te-octa-wrap">
          ${renderOctalysisOctagonSvg(octa)}
          <div class="te-octa-stats">
            <div class="te-octa-row"><span>白帽內在動力均值</span><strong>${octa.whiteAvg} / 100</strong></div>
            <div class="te-octa-row"><span>黑帽急迫催化均值</span><strong>${octa.blackAvg} / 100</strong></div>
            <div class="te-octa-row"><span>★ CD3 黃金角落創造力</span><strong>${octa.goldenCornerScore} / 100</strong></div>
            <div class="te-octa-row"><span>右腦內在 / 左腦外在</span><strong>${octa.rightAvg} : ${octa.leftAvg}</strong></div>
            <div class="te-verdict-box ${octa.overjustificationRisk ? 'warn' : 'good'}">${esc(octa.balanceVerdict)}</div>
          </div>
        </div>
      </section>
    </div>

    <section class="panel te-panel">
      <span class="tag accent">五大教育階段差異化適配引擎（國小 ➔ 資格考）</span>
      <h2>🎚️ 跨階段認知負荷與動機光譜即時切換</h2>
      <p class="muted">這不只是外觀切換：選擇你的階段後，全站的<strong>顯／隱性遊戲化模式、掙扎計時鎖、專注塊長度、白帽防線與推薦入口</strong>都會同步底層重組。</p>
      <div class="te-stages-grid">
        ${EDUCATION_STAGES.map(st => `
          <article class="te-stage-card ${st.id === stage.id ? 'active' : ''}">
            <div class="row">
              <strong>${st.icon} ${esc(st.name)}</strong>
              <span class="tag">${st.whiteHatRatio}% 白帽</span>
            </div>
            <p class="subtle">${esc(st.tagline)}</p>
            <ul class="te-stage-specs">
              <li><b>遊戲化：</b>${esc(st.gamificationLabel)}</li>
              <li><b>減法：</b>${esc(st.pruningStrategy)}</li>
              <li><b>專注／掙扎：</b>${st.focusBlockMinutes} 分鐘塊 · ${esc(st.struggleLabel)}</li>
            </ul>
            <button type="button" class="button small ${st.id === stage.id ? '' : 'secondary'}" data-te-stage="${st.id}">
              ${st.id === stage.id ? '✓ 目前啟用此階段' : `切換至${st.shortName}模式`}
            </button>
          </article>
        `).join('')}
      </div>
    </section>

    <div class="te-grid-2">
      <section class="panel te-panel">
        <span class="tag accent">Richard Bartle 四類型玩家分流</span>
        <h2>🎭 選擇你的攀登階段互動路徑</h2>
        <div class="te-bartle-grid">
          ${BARTLE_TYPES.map(bt => `
            <button type="button" class="te-bartle-card ${bt.id === bartle.id ? 'active' : ''}" data-te-bartle="${bt.id}">
              <strong>${bt.icon} ${esc(bt.name)} <small>(${bt.drives.join('/')})</small></strong>
              <span>${esc(bt.desc)}</span>
            </button>
          `).join('')}
        </div>
        <p class="callout" style="margin-top:12px;"><strong>🧭 艾佛烈個人化適配：</strong>${esc(bartle.scaffoldingTip)}</p>
        ${relBoard.hidden
          ? `<div class="te-guardrail-box"><strong>${esc(relBoard.message)}</strong></div>`
          : `<div class="te-rel-board">
              <h4>⚔️「急迫的樂觀」同級動態對標（置中 ±2 步幅）</h4>
              <small class="subtle">${esc(relBoard.message)}</small>
              <div class="te-rel-rows">${relBoard.rows.map(r => `
                <div class="te-rel-row ${r.isSelf ? 'self' : ''}">
                  <span>${r.isSelf ? '👉 ' : ''}${esc(r.name)}</span>
                  <strong>${r.xp} XP</strong>
                  <small>${esc(r.note)}</small>
                </div>`).join('')}
              </div>
            </div>`}
      </section>

      <section class="panel te-panel">
        <span class="tag accent">Architectural Guardrails · 系統防錯紅線即時稽核</span>
        <h2>🛡️ 四條不可妥協的架構紅線狀態</h2>
        <div class="te-guardrails-list">
          ${ARCHITECTURAL_GUARDRAILS.map(gr => `
            <div class="te-gr-item">
              <div class="row">
                <strong>${esc(gr.code)} · ${esc(gr.title)}</strong>
                <span class="tag success">✓ 系統運作中</span>
              </div>
              <p>${esc(gr.rule)}</p>
              <small class="subtle">執行機制：${esc(gr.enforcedBy)}</small>
            </div>
          `).join('')}
        </div>
      </section>
    </div>`;

  // --- Tab M1: Metalearning & Pruning Hub ---
  const prunedSet = new Set(te.prunedUnits || []);
  const addedBackSet = new Set(te.addedBackUnits || []);
  const m1Filter = te.m1Filter || 'prunable';
  const sortedByIdiot = [...units].sort((a, b) => {
    const ia = unitThreeEngineData[a.id]?.idiotIndex?.score || 2;
    const ib = unitThreeEngineData[b.id]?.idiotIndex?.score || 2;
    return m1Filter === 'core' ? ia - ib : ib - ia;
  }).filter(u => {
    const tier = unitThreeEngineData[u.id]?.idiotIndex?.tier;
    if (m1Filter === 'all') return true;
    if (m1Filter === 'pruned') return prunedSet.has(u.id);
    return tier === m1Filter;
  }).slice(0, 24);

  const pilotDays = te.pilotWeek || [
    { day: 'Day 1', task: '10% 課前地圖＋裁剪高白痴指數單元（15m）', done: false },
    { day: 'Day 2', task: '5 分鐘微啟動：攻克 1 個核心公理單元', done: false },
    { day: 'Day 3', task: '首次無提示交錯盲測（10 題）定位瓶頸', done: false },
    { day: 'Day 4', task: 'M4 瓶頸時間切片＋挖空補全修復', done: false },
    { day: 'Day 5', task: '閉卷白紙自由回想＋建立 3 題問題本', done: false },
    { day: 'Day 6', task: '費曼口語驗收＋檢查 10% 補回需求', done: false },
    { day: 'Day 7', task: '負荷復盤：依心流區間微調下週排程', done: false }
  ];

  const m1Html = `
    <section class="panel te-panel">
      <div class="row">
        <div>
          <span class="tag accent">模組一 · 《馬斯克原理》五步工作法 × 《Ultralearning》10% 法則</span>
          <h2>✂️ 第一性原理課綱裁剪器 × 學習白痴指數（Idiot Index）</h2>
        </div>
        <div class="te-m1-kpi">
          <span class="tag">已裁剪 ${pruningStats.prunedCount} 課</span>
          <span class="tag accent">實戰補回 ${pruningStats.addedBackCount} 課（${pruningStats.addBackPercent}%）</span>
        </div>
      </div>
      <p class="muted">拒絕照搬教科書章節順序（類比推理）！本站依 109–115 年 1,674 題會考真題真實頻率與 188 課前置知識網絡依賴度，計算每單元的<strong>學習白痴指數</strong>（愈接近 1.0 代表愈不可刪減的物理公理；愈高代表衝刺期可先大膽裁剪延後）。</p>
      <div class="te-verdict-box ${pruningStats.status === 'optimal' ? 'good' : ''}">
        <strong>🧪 馬斯克「10% 補回法則」校準儀：</strong>${esc(pruningStats.verdict)}
      </div>

      <div class="filters" style="margin:14px 0;">
        ${[
          ['prunable', '✂️ 優先裁剪候選（白痴指數 ≥ 2.6）'],
          ['core', '🛡️ 必守物理公理（核心安全盤 79 課）'],
          ['leverage', '⚖️ 策略槓桿（49 課）'],
          ['pruned', `📦 我已裁剪清單 (${pruningStats.prunedCount})`],
          ['all', '全部 188 課排序']
        ].map(([k, lbl]) => `<button type="button" class="chip ${m1Filter === k ? 'active' : ''}" data-m1-filter="${k}">${lbl}</button>`).join('')}
      </div>

      <div class="te-prune-grid">
        ${sortedByIdiot.length ? sortedByIdiot.map(u => {
          const d = unitThreeEngineData[u.id];
          const ii = d.idiotIndex;
          const isPruned = prunedSet.has(u.id);
          const isAddedBack = addedBackSet.has(u.id);
          return `
            <article class="te-prune-card tier-${ii.tier} ${isPruned ? 'is-pruned' : ''}">
              <div class="row">
                <span class="tag">${esc(subjectMap[u.subject]?.name || '')} · ${u.grade}年級</span>
                <span class="te-ii-badge tier-${ii.tier}">白痴指數 ${ii.score}</span>
              </div>
              <h3><a href="#/lesson/${esc(u.id)}">${esc(u.title)}</a></h3>
              <small class="subtle">會考真題關聯 ${ii.capHits} 題 · 下游影響 ${ii.downstreamCount} 課</small>
              <p>${esc(ii.pruneAdvice)}</p>
              <div class="te-prune-actions">
                ${isPruned
                  ? `<button type="button" class="button small secondary" data-m1-addback="${esc(u.id)}">↩️ 實戰需要・補回 (+10% 校準)</button>`
                  : `<button type="button" class="button small ghost" data-m1-prune="${esc(u.id)}">✂️ 暫時裁剪／延後</button>`}
                <a class="button small" href="#/lesson/${esc(u.id)}">直攻公理 →</a>
              </div>
              ${isAddedBack ? '<small class="te-addedback-tag">✓ 曾裁剪後因實戰需求補回（符合馬斯克極限減法驗證）</small>' : ''}
            </article>`;
        }).join('') : '<p class="muted">目前篩選清單為空，請切換上方標籤檢視可裁剪或核心單元。</p>'}
      </div>
    </section>

    <div class="te-grid-2">
      <section class="panel te-panel">
        <span class="tag accent">Expert Benchmarking · 專家路徑對標</span>
        <h2>🗺️ 破除教科書線性陷阱：傳統學法 vs 三引擎時間分配</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>學習階段</th><th>傳統類比推理（低效陷阱）</th><th>三引擎專家路徑（高投報）</th></tr></thead>
            <tbody>
              <tr><td><strong>課前 10%</strong></td><td>0% 規劃，直接翻開第一頁從頭畫螢光筆</td><td>先拆「概念／事實／程序」三欄＋白痴指數裁剪</td></tr>
              <tr><td><strong>理解階段</strong></td><td>被動看影片抄寫精美筆記，產生流暢度錯覺</td><td>前向測試激活大腦 ➔ 只抓 3 條底層物理公理</td></tr>
              <tr><td><strong>練習階段</strong></td><td>同章節重複刷 50 題模板填空，考場遷移失敗</td><td>直接實戰暴露瓶頸 ➔ 5 大鑽研工具單點狙擊</td></tr>
              <tr><td><strong>記憶與複習</strong></td><td>考前一夜熬夜重讀重點，考完一週歸零</td><td>閉卷白紙回想＋問題本＋SRS 推至自動化反射</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="panel te-panel">
        <span class="tag accent">Ultralearning 步驟二 · Pilot Week</span>
        <h2>📅 七天試跑週排程（測試真實負荷，拒絕半途而廢）</h2>
        <div class="te-pilot-list">
          ${pilotDays.map((p, idx) => `
            <label class="te-pilot-row ${p.done ? 'done' : ''}">
              <input type="checkbox" data-pilot-idx="${idx}" ${p.done ? 'checked' : ''}>
              <strong>${esc(p.day)}</strong>
              <span>${esc(p.task)}</span>
            </label>
          `).join('')}
        </div>
      </section>
    </div>`;

  // --- Tab M2: Focus & Parallel Sprint Workbench ---
  const sprints = Array.isArray(te.parallelSprints) && te.parallelSprints.length ? te.parallelSprints : [
    { id: 'sp-1', track: '軌道 A · 公理推導', title: `5 分鐘啟動「${selectedUnit.title}」底層公理與挖空補全`, minutes: 15, done: false },
    { id: 'sp-2', track: '軌道 B · 記憶提取', title: '並行快刷 5 張問題本／錯題記憶卡（不等待長題批改）', minutes: 10, done: false },
    { id: 'sp-3', track: '軌道 C · 直接遷移', title: '10 題無提示跨科交錯盲測（驗證真實遷移率）', minutes: 15, done: false }
  ];

  const m2Html = `
    <div class="te-grid-2">
      <section class="panel te-panel">
        <span class="tag accent">模組二 · 反拖延階梯計時器 × 交錯切換</span>
        <h2>⏱️ 5 分鐘啟動 ➔ 25 分鐘番茄 ➔ 50 分鐘深度專注塊</h2>
        <p class="muted">馬斯克時間貨幣哲學＋帕金森定律（給任務太寬鬆的時間只會膨脹浪費）。卡住不想開始時，只要承諾做 <strong>5 分鐘</strong>即可！</p>
        <div class="te-sprint-clock-card">
          <div class="te-clock-display" id="te-m2-clock">${String(stage.focusBlockMinutes).padStart(2, '0')}:00</div>
          <div class="te-clock-mode" id="te-m2-mode-label">目前推薦：${esc(stage.name)} ${stage.focusBlockMinutes} 分鐘專注塊</div>
          <div class="te-clock-presets">
            <button type="button" class="button small" data-m2-preset="5">⚡ 5 分鐘微啟動（破拖延）</button>
            <button type="button" class="button small secondary" data-m2-preset="25">🍅 25 分鐘番茄鐘</button>
            <button type="button" class="button small secondary" data-m2-preset="50">🔥 50 分鐘深度專注＋交錯</button>
          </div>
          <div class="actions" style="justify-content:center;margin-top:12px;">
            <button type="button" class="button" id="te-m2-toggle">▶ 開始計時衝刺</button>
            <button type="button" class="button ghost" id="te-m2-reset">↺ 重設</button>
          </div>
          <small class="subtle">全站累計深度專注：<strong>${state.focusMinutes || 0} 分鐘</strong>｜每完成一個專注塊自動提示切換科目（Interleaving）</small>
        </div>
      </section>

      <section class="panel te-panel">
        <span class="tag accent">Csikszentmihalyi 心流理論動態校準</span>
        <h2>🌊 挑戰 × 技能即時心流雷達</h2>
        <p class="muted"><strong>${esc(flow.label)}</strong> — ${esc(flow.advice)}</p>
        <svg viewBox="0 0 360 220" class="te-flow-svg" role="img" aria-label="心流理論挑戰與技能二維圖">
          <rect x="34" y="14" width="310" height="174" rx="10" fill="var(--svg-bg, #f8fbf9)" stroke="var(--svg-border, #cbd8d0)"/>
          <polygon points="34,188 34,14 250,14" fill="#e05a47" fill-opacity="0.11"/>
          <polygon points="34,188 250,14 344,14 344,78 130,188" fill="#2e8540" fill-opacity="0.16"/>
          <polygon points="130,188 344,78 344,188" fill="#d98822" fill-opacity="0.12"/>
          <text x="52" y="42" font-size="11" font-weight="800" fill="#a83c28">焦慮過載區（需降載補公理）</text>
          <text x="188" y="96" text-anchor="middle" font-size="12" font-weight="900" fill="#1b6b36" transform="rotate(-24 188 96)">★ 黃金心流頻道 (~85%)</text>
          <text x="275" y="172" text-anchor="middle" font-size="11" font-weight="800" fill="#9a5c0d">無聊區（升級 Overkill）</text>
          <text x="189" y="208" text-anchor="middle" font-size="11" font-weight="700" fill="var(--svg-ink, #19332a)">技能熟練度 (${flow.skill}) ➔</text>
          <text x="14" y="102" text-anchor="middle" font-size="11" font-weight="700" fill="var(--svg-ink, #19332a)" transform="rotate(-90 14 102)">任務挑戰度 (${flow.challenge}) ➔</text>
          <circle cx="${(34 + (flow.skill / 100) * 310).toFixed(1)}" cy="${(188 - (flow.challenge / 100) * 174).toFixed(1)}" r="9" fill="var(--svg-teal, #1b5c43)" stroke="#fff" stroke-width="2.5"/>
        </svg>
      </section>
    </div>

    <section class="panel te-panel">
      <span class="tag accent">馬斯克並行推進工程 × 反帕金森定律</span>
      <h2>⚡ 並行任務衝刺看板（Parallel Sprint Board）</h2>
      <p class="muted">不要線性排隊枯等！把大型備考目標拆解為可同步推進的獨立軌道，等待長篇批改或思考冷卻時立刻切換並行軌道，壓縮整體學習週期。</p>
      <div class="te-inline-form" style="margin-bottom:14px;">
        <select id="te-sprint-track" aria-label="選擇並行軌道">
          <option value="軌道 A · 公理推導">軌道 A · 公理推導</option>
          <option value="軌道 B · 記憶提取">軌道 B · 記憶提取</option>
          <option value="軌道 C · 直接遷移">軌道 C · 直接遷移</option>
          <option value="軌道 D · 專案輸出">軌道 D · 專案輸出</option>
        </select>
        <input id="te-sprint-input" type="text" placeholder="輸入高密度微衝刺任務（附明確產出，避免空泛「讀一小時」）">
        <button type="button" class="button small" id="te-sprint-add">＋ 加入並行軌道</button>
      </div>
      <div class="te-sprint-list">
        ${sprints.map(sp => `
          <div class="te-sprint-item ${sp.done ? 'done' : ''}">
            <label class="te-sprint-check">
              <input type="checkbox" data-sprint-toggle="${esc(sp.id)}" ${sp.done ? 'checked' : ''}>
              <span class="tag">${esc(sp.track)}</span>
              <strong>${esc(sp.title)}</strong>
            </label>
            <div class="te-sprint-meta">
              <small class="subtle">${sp.minutes || 15} 分鐘死線</small>
              <button type="button" class="button small ghost" data-sprint-del="${esc(sp.id)}" aria-label="移除任務">✕</button>
            </div>
          </div>
        `).join('')}
      </div>
    </section>`;

  // --- Tab M3: Directness & Extreme Arena ---
  const m3Html = `
    <section class="panel te-panel">
      <span class="tag accent">模組三 · 直接實踐（Directness）× 極限思維（Extreme Thinking）</span>
      <h2>✈️ 高擬真直接實戰場：飛行模擬 × IKEA 專案 × 過度挑戰</h2>
      <p class="muted">拒絕「等全部準備好才開始」！解決遷移失敗的唯一解法，就是讓練習環境盡可能逼近真實考場與應用現場。</p>
      <div class="te-arena-grid">
        <article class="te-arena-card">
          <span class="tag accent">1. 飛行模擬器（Flight Simulator）</span>
          <h3>⏱️ 全真考場壓力與決策還原</h3>
          <p>完整還原真實國中教育會考（41 卷 1,674 題）、17 次段考期中期末與 188 單元精熟素養題的時間壓力與圖文題幹條件。</p>
          <div class="actions">
            <a class="button small" href="#/pastpapers">近七年會考全真卷 →</a>
            <a class="button small secondary" href="#/cap-hub">會考×段考衝刺 →</a>
            <a class="button small ghost" href="#/exam">自訂計時模考</a>
          </div>
        </article>
        <article class="te-arena-card">
          <span class="tag accent">2. 專案工作坊（IKEA 效應 · CD4）</span>
          <h3>🌍 親手組裝作品，建立高度所有權</h3>
          <p>以真實生活決策、互動科學實驗與 50 分鐘原創論述寫作產出具體成果，觸發強烈的創造珍視感。</p>
          <div class="actions">
            <a class="button small" href="#/apply">學以致用館（6 大場景）→</a>
            <a class="button small secondary" href="#/labs">14 座互動實驗室 →</a>
            <a class="button small ghost" href="#/writing">50m 寫作工坊</a>
          </div>
        </article>
        <article class="te-arena-card">
          <span class="tag accent">3. 過度挑戰模式（Overkill · Hard Fun）</span>
          <h3>🚀 從理論完美倒推缺口，降維打擊</h3>
          <p>刻意以高一階的學測 14–15 級分真題或無提示跨科盲測施壓，體驗拉薩洛定義的「艱難樂趣（Hard Fun）」。</p>
          <div class="actions">
            <button type="button" class="button small" id="te-m3-blind-overkill">🔀 15 題無提示交錯盲測</button>
            <a class="button small secondary" href="#/gsat">🎓 108–115 學測 2,216 題 →</a>
          </div>
        </article>
      </div>
    </section>

    <section class="panel te-panel">
      <div class="row">
        <div>
          <span class="tag accent">紅線 04 · 馬斯克「避免災難性失敗」原則</span>
          <h2>🛡️ 核心考點安全邊際護盾（Safety Margin Shield）</h2>
        </div>
        <span class="tag ${safety.status === 'safe' ? 'success' : 'warn-chip'}">目前安全邊際：${safety.marginScore}%</span>
      </div>
      <p class="muted">${esc(safety.verdict)}</p>
      <div class="stats">
        <div class="stat"><label>核心物理公理單元</label><strong>${safety.coreMasteredUnits} / ${safety.coreUnitCount}</strong><small>白痴指數 ≤ 1.65 之必守底盤</small></div>
        <div class="stat"><label>核心盤實測正確率</label><strong>${safety.coreAccuracy}%</strong><small>目標 ≥ 80% 防止考場意外失手</small></div>
        <div class="stat"><label>過度學習（自動反射）</label><strong>${safety.overlearnRatio}%</strong><small>跨日連續答對 ≥ 3 次之核心題比例</small></div>
      </div>
      <div class="actions" style="margin-top:12px;">
        <button type="button" class="button" id="te-m3-core-shield-drill">🛡️ 立即強化核心安全邊際題組（10 題）</button>
      </div>
    </section>`;

  // --- Tab M4: Drill & Bottleneck Lab ---
  const m4Html = `
    <section class="panel te-panel">
      <div class="row">
        <div>
          <span class="tag accent">模組四 · Roger Craig 弱點視覺化 × Direct-Then-Drill</span>
          <h2>🗺️ 十大學科弱點診斷熱力圖（定位速率決定步驟）</h2>
        </div>
        <button type="button" class="button small" id="te-m4-launch-bottleneck">🎯 一鍵狙擊最弱瓶頸題組</button>
      </div>
      <div class="te-heatmap-grid">
        ${telemetry.heatmap.map(h => `
          <a class="te-heat-cell lvl-${h.level}" href="#/subject/${esc(h.id)}">
            <strong>${esc(h.name)}</strong>
            <span class="te-heat-val">${h.accuracy !== null ? h.accuracy + '%' : '未測'}</span>
            <small>${h.attempted ? `已練 ${h.attempted} 題 · 錯 ${h.wrong}` : `共 ${h.totalQ} 題待探索`}</small>
          </a>
        `).join('')}
      </div>
    </section>

    <section class="panel te-panel">
      <div class="row">
        <div>
          <span class="tag accent">五大專業瓶頸鑽研工具（針對單一微技能單點突破）</span>
          <h2>🔬 瓶頸鑽研實驗室：${esc(selectedUnit.title)}</h2>
        </div>
        <select id="te-m4-unit-select" aria-label="選擇要鑽研的瓶頸單元">
          ${[...bottlenecks.map(b => b.unit), ...units.slice(0, 20)]
            .filter((u, i, a) => a.findIndex(x => x.id === u.id) === i)
            .map(u => `<option value="${esc(u.id)}" ${u.id === selectedUnit.id ? 'selected' : ''}>${esc(subjectMap[u.subject]?.name || '')} · ${esc(u.title)}</option>`).join('')}
        </select>
      </div>
      ${renderFiveDrillToolsHtml(selectedUnit, selectedTe, true)}
    </section>`;

  // --- Tab M5: Retrieval, Telemetry & SRS Engine ---
  const m5Html = `
    <div class="te-grid-2">
      <section class="panel te-panel">
        <span class="tag accent">模組五 · SpaceX SN8 遙測反饋（「壞消息大聲說」）</span>
        <h2>📡 故障碼遙測儀表（區分訊號與雜訊）</h2>
        <p class="muted">不靠空洞讚美麻痺自己，而是把每次錯誤轉譯為可追蹤的工程故障碼，精準定位認知斷裂步驟並直連 M4 鑽研工具。</p>
        <div class="te-fault-list">
          ${telemetry.rankedFaults.map(f => `
            <div class="te-fault-row ${f.count > 0 ? 'has-hits' : ''}">
              <div class="row">
                <code class="te-fault-code">${esc(f.code)}</code>
                <strong>${esc(f.name)}</strong>
                <span class="tag ${f.count > 0 ? 'warn-chip' : ''}">${f.count} 次</span>
              </div>
              <small>${esc(f.signal)}</small>
              <div class="te-fault-fix">🔧 對應修復：${esc(f.drillLabel)}</div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="panel te-panel">
        <span class="tag accent">科學抗遺忘 × 程序化與過度學習</span>
        <h2>🧬 記憶轉化光譜（陳述性 ➔ 自動化反射）</h2>
        <p class="muted">將費力回想的陳述性知識，透過間隔重複（SRS）與過度學習推升至無須思考即可穩定執行的反射性技能。</p>
        <div class="te-retention-bars">
          ${[
            ['1. 陳述性（易遺忘／待修復）', telemetry.retention.declarative, 'warn'],
            ['2. 程序化訓練中（跨日 1 次）', telemetry.retention.proceduralizing, 'mid'],
            ['3. 穩定自動化（跨日 2–3 次）', telemetry.retention.automated, 'good'],
            ['4. 過度學習反射（跨日 4+ 次）', telemetry.retention.overlearned, 'top']
          ].map(([lbl, cnt, tone]) => {
            const total = Math.max(1, Object.keys(state.records || {}).length);
            const pct = Math.round((cnt / total) * 100);
            return `<div class="te-ret-row">
              <div class="row"><span>${lbl}</span><strong>${cnt} 題 (${pct}%)</strong></div>
              <div class="te-ret-track"><div class="te-ret-fill tone-${tone}" style="width:${Math.max(4, pct)}%;"></div></div>
            </div>`;
          }).join('')}
        </div>
        <div class="actions" style="margin-top:16px;">
          <a class="button" href="#/review">📇 前往 SRS 記憶卡與個人問題本 →</a>
          <a class="button secondary" href="#/lesson/${esc(selectedUnit.id)}#step-first-principles">🧪 做「${esc(selectedUnit.title)}」前向測試</a>
        </div>
      </section>
    </div>`;

  // --- Tab M6: Feynman Intuition & Learning A/B Experiment Studio ---
  const rawExps = Array.isArray(te.abExperiments) && te.abExperiments.length ? te.abExperiments : [
    { id: 'ab-preset-1', hypothesis: '閱讀前先做「前向測試」是否比直接畫重點更能記住規則？', variantA: '直接讀講義畫重點', variantB: '先做前向預測再讀公理', scoreA: 65, scoreB: 85 },
    { id: 'ab-preset-2', hypothesis: '跨章節無提示交錯練習是否比單章連刷更能應付段考變形題？', variantA: '單章集中刷 10 題', variantB: '跨章無提示交錯 10 題', scoreA: 70, scoreB: 88 }
  ];
  const evalExps = evaluateABExperiments(rawExps);

  const m6Html = `
    <section class="panel te-panel">
      <span class="tag accent">模組六 · 八角右上「黃金角落 CD3」× 蘇格拉底／馬斯克層層追問</span>
      <h2>🧠 費曼直覺驗收白板（破除解釋深度錯覺）</h2>
      <p class="muted">不看講義，用最白話的語言解釋「<strong>${esc(selectedUnit.title)}</strong>」——系統將自動偵測抽象術語跳躍、生活實例、因果推導與邊界條件，並發出馬斯克測謊式追問！</p>
      <div class="te-feynman-probes-bar">
        ${(selectedTe?.feynmanProbes || []).map((p, i) => `
          <div class="te-probe-pill"><strong>追問 ${i + 1} · ${esc(p.dimension)}：</strong>${esc(p.question)}</div>
        `).join('')}
      </div>
      <textarea id="te-m6-feynman-input" class="ultra-textarea" rows="4" placeholder="試著寫下：1. 用一句白話說明「${esc(selectedUnit.title)}」是什麼？ 2. 舉一個生活例子（例如…） 3. 說明為什麼成立（因為…所以…） 4. 什麼限制條件下容易出錯（注意／除非…）"></textarea>
      <div class="actions" style="margin-top:10px;">
        <button type="button" class="button" id="te-m6-feynman-eval" data-unit-id="${esc(selectedUnit.id)}">🔍 啟動蘇格拉底／馬斯克測謊驗收</button>
        <a class="button secondary" href="#/lesson/${esc(selectedUnit.id)}#step-practice">前往單元筆記區 →</a>
      </div>
      <div id="te-m6-feynman-result" class="te-feynman-result" hidden></div>
    </section>

    <div class="te-grid-2">
      <section class="panel te-panel">
        <span class="tag accent">Ultralearning P9 · 學習法 A/B 實驗追蹤器</span>
        <h2>🧪 淘汰無效讀書習慣：個人學習策略 A/B 測試</h2>
        <div class="te-ab-form">
          <input id="te-ab-hyp" type="text" placeholder="實驗假設（例：睡前 5 分鐘白紙回想 vs 早上重讀筆記）">
          <div class="te-ab-row2">
            <input id="te-ab-a" type="text" placeholder="策略 A 名稱">
            <input id="te-ab-sa" type="number" min="0" max="100" placeholder="A 正確率 %">
          </div>
          <div class="te-ab-row2">
            <input id="te-ab-b" type="text" placeholder="策略 B 名稱">
            <input id="te-ab-sb" type="number" min="0" max="100" placeholder="B 正確率 %">
          </div>
          <button type="button" class="button small" id="te-ab-add">＋ 記錄這組 A/B 實驗</button>
        </div>
        <div class="te-ab-list">
          ${evalExps.map(ex => `
            <article class="te-ab-card">
              <strong>🧪 ${esc(ex.hypothesis)}</strong>
              <div class="te-ab-scores">
                <span class="${ex.winner === 'A' ? 'win' : ''}">A. ${esc(ex.variantA)}：<b>${ex.scoreA}%</b></span>
                <span class="${ex.winner === 'B' ? 'win' : ''}">B. ${esc(ex.variantB)}：<b>${ex.scoreB}%</b></span>
              </div>
              <small>${esc(ex.recommendation)}</small>
            </article>
          `).join('')}
        </div>
      </section>

      <section class="panel te-panel">
        <span class="tag accent">非災難性試錯沙盒 × 跨界技能組合（Hybrid Skills）</span>
        <h2>🌈 探索極端與跨科混血連結</h2>
        <p class="muted">在核心安全邊際保護下，大膽將「${esc(selectedUnit.title)}」與其他領域結合，發展獨特的深度直覺與競爭力：</p>
        <div class="te-hybrid-list">
          ${(selectedTe?.hybridLinks || []).map(hl => `
            <a class="te-hybrid-card" href="#/lesson/${esc(hl.unitId)}">
              <span class="tag accent">${esc(hl.badge)}</span>
              <strong>${esc(selectedUnit.title)} × ${esc(hl.title)}</strong>
              <p>${esc(hl.reason)}</p>
            </a>
          `).join('')}
        </div>
        <div class="actions" style="margin-top:12px;">
          <a class="button small secondary" href="#/labs">⌁ 進入互動科學試錯沙盒 →</a>
          <a class="button small ghost" href="#/apply">🌍 探索真實跨界應用 →</a>
        </div>
      </section>
    </div>`;

  // --- Tab Prompts: AI System Prompt Architecture & 4 Reusable Ignition Patterns ---
  const promptPatterns = [
    { id: 'system', name: '全系統教練 System Prompt（四維度完整版）', mod: '全域 AI 角色設定' },
    { id: 'm1_pruner', name: '模式 1：課綱減法與地圖生成 Prompt', mod: '對應模組一' },
    { id: 'm6_socratic', name: '模式 2：蘇格拉底／費曼深度追問 Prompt', mod: '對應模組六' },
    { id: 'm4_telemetry', name: '模式 3：遙測診斷與瓶頸鑽研 Prompt', mod: '對應模組四＆五' },
    { id: 'm2_scheduler', name: '模式 4：反帕金森並行排程 Prompt', mod: '對應模組二' }
  ];
  const activePromptId = te.activePromptId || 'system';
  const generatedPrompt = generateContextualPrompt(activePromptId, { state, unit: selectedUnit, units, allQuestions, stageId: stage.id });

  const promptsHtml = `
    <section class="panel te-panel">
      <span class="tag accent">Section 5 · AI 開發與 Prompt 工程洞察工坊（自動帶入艾佛烈個人畫像）</span>
      <h2>🤖 情境化 AI 學習教練 Prompt 生成器</h2>
      <p class="muted">已自動讀取你的<strong>教育階段（${esc(stage.name)}）、旅程進度（${esc(journey.name)}）、目標單元（${esc(selectedUnit.title)}）與最高頻故障碼（${esc(telemetry.topFault.code)}）</strong>，一鍵複製即可讓任何 AI 化身嚴守三引擎紅線的專屬導師！</p>
      <div class="filters" style="margin-bottom:12px;">
        ${promptPatterns.map(p => `
          <button type="button" class="chip ${p.id === activePromptId ? 'active' : ''}" data-te-prompt="${p.id}">${esc(p.name)}</button>
        `).join('')}
      </div>
      <div class="te-prompt-box">
        <div class="row" style="margin-bottom:8px;">
          <strong>${esc(promptPatterns.find(p => p.id === activePromptId)?.mod || '')}</strong>
          <button type="button" class="button small" id="te-copy-prompt">📋 一鍵複製專屬 Prompt</button>
        </div>
        <pre id="te-prompt-output" class="te-prompt-pre">${esc(generatedPrompt)}</pre>
      </div>
    </section>

    <section class="panel te-panel">
      <span class="tag accent">System Prompt 四大架構維度對照</span>
      <h2>📐 核心 AI 行為約束規格表</h2>
      <div class="te-dims-grid">
        ${AI_SYSTEM_DIMENSIONS.map(d => `
          <article class="te-dim-card">
            <h3>${esc(d.title)}</h3>
            <small class="subtle">理論依據：${esc(d.theory)}</small>
            <p>${esc(d.constraint)}</p>
          </article>
        `).join('')}
      </div>
    </section>`;

  const tabBodies = { overview: overviewHtml, m1: m1Html, m2: m2Html, m3: m3Html, m4: m4Html, m5: m5Html, m6: m6Html, prompts: promptsHtml };
  const safeTab = tabBodies[activeTab] ? activeTab : 'overview';

  return `
  <div class="te-hub" data-active-stage="${esc(stage.id)}">
    <header class="te-hero">
      <div class="eyebrow">THREE-ENGINE CROSS-STAGE LEARNING OS</div>
      <h1>三引擎跨階段學習總部｜超速學習 × 馬斯克第一性原理 × 八角框架</h1>
      <p class="te-hero-lead">
        告別「只堆影片、題庫與點數」的功能中心陷阱：以<strong>第一性原理極致減法</strong>砍除冗餘，以<strong>直接實戰＋瓶頸鑽研＋遙測提取</strong>驅動真實遷移，並以<strong>八角人本動機（白帽 ➔ 黑帽催化 ➔ 白帽回歸）</strong>適配國小至資格考五大教育階段。
      </p>
      <div class="te-hero-status-bar">
        <span>${stage.icon} <strong>${esc(stage.name)}</strong>（${esc(stage.gamificationLabel)}）</span>
        <span>📍 旅程：<strong>${esc(journey.name)}</strong></span>
        <span>🛡️ 安全邊際：<strong>${safety.marginScore}%</strong></span>
        <span>🌊 心流：<strong>${esc(flow.label.split('（')[0])}</strong></span>
      </div>
    </header>

    <nav class="te-tab-bar" role="tablist" aria-label="三引擎六大核心功能模組切換">
      ${tabs.map(t => `
        <button type="button" class="te-tab-btn ${t.id === safeTab ? 'active' : ''}" data-te-tab="${t.id}" role="tab" aria-selected="${t.id === safeTab}">
          <span>${t.icon}</span><span>${esc(t.label)}</span>
        </button>
      `).join('')}
    </nav>

    <div class="te-tab-content">
      ${tabBodies[safeTab]}
    </div>
  </div>`;
}

// ============================================================================
// 5. LESSON PAGE THREE-ENGINE MODULES (M1 PRUNE+FORWARD TEST, M4 5-TOOL DRILL, M6 SOCRATIC)
// ============================================================================
export function renderFiveDrillToolsHtml(u, teUnit, expanded = false) {
  if (!teUnit?.drillPack) return '';
  const dp = teUnit.drillPack;
  return `
  <div class="te-drill-tabs" data-drill-unit="${esc(u.id)}">
    <div class="te-drill-nav" role="tablist" aria-label="五大瓶頸鑽研工具">
      <button type="button" class="te-drill-pill active" data-drill-pane="timeSlice" role="tab" aria-selected="true">⏱️ 1. 時間切片</button>
      <button type="button" class="te-drill-pill" data-drill-pane="cognitiveComponents" role="tab" aria-selected="false">🧩 2. 認知成分拆解</button>
      <button type="button" class="te-drill-pill" data-drill-pane="copycat" role="tab" aria-selected="false">🪞 3. 模仿法</button>
      <button type="button" class="te-drill-pill" data-drill-pane="magnifyingGlass" role="tab" aria-selected="false">🔍 4. 放大鏡法</button>
      <button type="button" class="te-drill-pill" data-drill-pane="prereqChain" role="tab" aria-selected="false">⛓️ 5. 前置知識連鎖</button>
    </div>

    <div class="te-drill-pane active" data-pane-id="timeSlice">
      <h4>${esc(dp.timeSlice.title)}</h4>
      <p><strong>🎯 題眼偵測訊號：</strong>${esc(dp.timeSlice.cue)}</p>
      <p><strong>⚡ 10 秒必殺首動：</strong>${esc(dp.timeSlice.firstMove)}</p>
      <div class="te-slice-timer-row">
        <span class="te-slice-clock" id="te-slice-clock-${esc(u.id)}">10s</span>
        <button type="button" class="button small" data-slice-start="${esc(u.id)}">⏱️ 啟動 10 秒首動反射訓練</button>
      </div>
    </div>

    <div class="te-drill-pane" data-pane-id="cognitiveComponents" hidden>
      <h4>${esc(dp.cognitiveComponents.title)}</h4>
      <div class="te-cc-grid">
        ${dp.cognitiveComponents.layers.map((ly, idx) => `
          <label class="te-cc-card">
            <input type="checkbox" data-cc-check="${esc(u.id)}:${idx}">
            <div>
              <strong>${esc(ly.label)}</strong>
              <p>${esc(ly.focus)}</p>
            </div>
          </label>
        `).join('')}
      </div>
    </div>

    <div class="te-drill-pane" data-pane-id="copycat" hidden>
      <h4>${esc(dp.copycat.title)}</h4>
      <div class="te-copycat-box">${esc(dp.copycat.template)}</div>
      <small class="subtle">臨摹說明：先照此結構套寫 1 題新題目，降低無效試錯的工作記憶負荷，熟練後再移除鷹架。</small>
    </div>

    <div class="te-drill-pane" data-pane-id="magnifyingGlass" hidden>
      <h4>${esc(dp.magnifyingGlass.title)}</h4>
      <p><strong>🔬 本課速率決定瓶頸：</strong>${esc(dp.magnifyingGlass.bottleneckFocus)}</p>
      <p><strong>🎯 單點集中處方：</strong>${esc(dp.magnifyingGlass.microAction)}</p>
      ${expanded ? `<a class="button small" href="#/lesson/${esc(u.id)}#step-exam-drills">前往本課實戰題集中狙擊 →</a>` : ''}
    </div>

    <div class="te-drill-pane" data-pane-id="prereqChain" hidden>
      <h4>${esc(dp.prereqChain.title)}</h4>
      ${dp.prereqChain.prerequisites.length
        ? `<div class="te-prereq-chain">${dp.prereqChain.prerequisites.map(p => `<a class="chip" href="#/lesson/${esc(p.id)}">⬅️ 補齊前置：${esc(p.subject)} · ${esc(p.title)}</a>`).join('')}</div>`
        : ''}
      <p class="subtle" style="margin-top:8px;">${esc(dp.prereqChain.fallbackNote)}</p>
    </div>
  </div>`;
}

/**
 * Lesson Top Phase 0: M1 First-Principles Axioms + Idiot Index + Forward-Testing (BEFORE reading!)
 */
export function renderLessonFirstPrinciplesTop(u, state = {}) {
  const teUnit = getUnitThreeEngine(u.id);
  if (!teUnit) return '';
  const te = state.threeEngine || {};
  const stage = getStageProfile(te.stage || 'junior');
  const ft = teUnit.forwardTest;
  const ftDone = te.forwardTests?.[u.id];
  const isPruned = (te.prunedUnits || []).includes(u.id);
  const ii = teUnit.idiotIndex;

  return `
  <section class="lesson-step te-lesson-m1" id="step-first-principles" data-phase="prune">
    <div class="step-label">PHASE 0 · M1 FIRST PRINCIPLES, IDIOT INDEX &amp; FORWARD-TESTING</div>
    <div class="row">
      <h2>⚡ 第一性原理底層公理 × 課前前向預測</h2>
      <div class="te-m1-badges">
        <span class="te-ii-badge tier-${ii.tier}" title="投入時間與高槓桿考點產出比（愈低愈關鍵）">白痴指數 ${ii.score} · ${esc(ii.tierLabel.split('（')[0])}</span>
        <button type="button" class="button small ghost" id="te-lesson-prune-btn" data-unit-id="${esc(u.id)}">${isPruned ? '↩️ 補回核心清單' : '✂️ 標記延後裁剪'}</button>
      </div>
    </div>

    <div class="te-axioms-grid">
      <div class="te-axioms-box">
        <div class="te-box-head">
          <strong>🧲 本課不可違背的物理定律（剝除課本冗詞）</strong>
          <small>${stage.icon} ${esc(stage.name)}適配：${esc(ii.pruneAdvice)}</small>
        </div>
        <ul class="te-axioms-list">
          ${teUnit.axioms.map(ax => `<li>${esc(ax)}</li>`).join('')}
        </ul>
      </div>

      <div class="te-forward-test-box" data-ft-unit="${esc(u.id)}">
        <div class="te-box-head">
          <strong>🧪 課前「前向測試」（Forward-Testing · 讀講義前先猜！）</strong>
          <small>${ftDone ? '✓ 已啟動大腦編碼鉤子' : '《超速學習》先測再讀，記憶留存翻倍'}</small>
        </div>
        <p class="te-ft-prompt">${esc(ft.prompt)}</p>
        <div class="te-ft-opts">
          ${ft.options.map((opt, idx) => `
            <button type="button" class="option te-ft-opt ${ftDone !== undefined ? (idx === ft.answer ? 'correct' : (ftDone === idx ? 'wrong' : '')) : ''}" data-ft-idx="${idx}" ${ftDone !== undefined ? 'disabled' : ''}>
              <span>${'ABCD'[idx]}</span><span>${esc(opt)}</span>
            </button>
          `).join('')}
        </div>
        <div class="te-ft-feedback" id="te-ft-fb-${esc(u.id)}" ${ftDone !== undefined ? '' : 'hidden'}>
          ${ftDone !== undefined ? `<strong>${ftDone === ft.answer ? '🎯 漂亮！你的直覺命中核心！' : '🧠 預測落差正是最佳記憶錨點！'}</strong><p>${esc(ft.primeInsight)}</p>` : ''}
        </div>
      </div>
    </div>
  </section>`;
}

/**
 * Lesson M4: Compact 5-Tool Bottleneck Drill Lab
 */
export function renderLessonDrillLab(u, state = {}) {
  const teUnit = getUnitThreeEngine(u.id);
  if (!teUnit) return '';
  return `
  <section class="lesson-step te-lesson-drill" id="step-drill-lab" data-phase="do">
    <div class="step-label">MODULE 4 · DIRECT-THEN-DRILL BOTTLENECK LAB</div>
    <div class="row">
      <h2>🔬 五大瓶頸微技能鑽研工具（哪裡卡就切哪裡練）</h2>
      <a class="button small ghost" href="#/three-engine?tab=m4&unit=${esc(u.id)}">開啟完整弱點熱力圖 →</a>
    </div>
    ${renderFiveDrillToolsHtml(u, teUnit, false)}
  </section>`;
}

/**
 * Lesson M6: Socratic / Musk-Polygraph Feynman Verifier + Unit AI Prompt Quick-Copy
 */
export function renderLessonFeynmanSocratic(u, state = {}) {
  const teUnit = getUnitThreeEngine(u.id);
  if (!teUnit) return '';
  return `
  <div class="te-socratic-box" id="te-lesson-socratic">
    <div class="row">
      <div>
        <span class="tag accent">🧠 M6 費曼直覺驗收 × 馬斯克測謊層層追問</span>
        <h3>檢驗你的筆記是否真正消滅「解釋深度錯覺」</h3>
      </div>
      <button type="button" class="button small ghost" id="te-lesson-copy-prompt" data-unit-id="${esc(u.id)}">🤖 複製本課蘇格拉底 AI Prompt</button>
    </div>
    <div class="te-feynman-probes-bar">
      ${teUnit.feynmanProbes.map((p, i) => `<div class="te-probe-pill"><strong>追問 ${i + 1} (${esc(p.dimension)})：</strong>${esc(p.question)}</div>`).join('')}
    </div>
    <div class="actions" style="margin-top:8px;">
      <button type="button" class="button small" id="te-lesson-socratic-run" data-unit-id="${esc(u.id)}">🔬 驗收上方費曼筆記（檢查實例／因果／邊界／術語跳躍）</button>
    </div>
    <div id="te-lesson-socratic-out" class="te-feynman-result" hidden></div>
  </div>`;
}

// ============================================================================
// 6. INTERACTIVE WIRING FOR HOME, COMMAND CENTER & LESSONS
// ============================================================================
let activeM2Timer = null;
let activeM2Sec = 0;
let activeM2Running = false;
let activeSliceTimer = null;

export function ensureThreeEngineState(state) {
  if (!state.threeEngine || typeof state.threeEngine !== 'object') {
    state.threeEngine = {};
  }
  const te = state.threeEngine;
  if (!EDUCATION_STAGES.some(s => s.id === te.stage)) te.stage = 'junior';
  if (!BARTLE_TYPES.some(b => b.id === te.playerType)) te.playerType = 'explorer';
  if (!Array.isArray(te.prunedUnits)) te.prunedUnits = [];
  if (!Array.isArray(te.addedBackUnits)) te.addedBackUnits = [];
  if (!te.forwardTests || typeof te.forwardTests !== 'object') te.forwardTests = {};
  if (!Array.isArray(te.abExperiments)) te.abExperiments = [];
  if (!Array.isArray(te.parallelSprints)) te.parallelSprints = [];
  if (!Array.isArray(te.easterEggs)) te.easterEggs = [];
  if (typeof te.mission !== 'string') te.mission = '';
  return te;
}

export function applyStageAttributes(state) {
  if (typeof document === 'undefined') return;
  const te = ensureThreeEngineState(state);
  const stage = getStageProfile(te.stage);
  document.documentElement.setAttribute('data-edu-stage', stage.id);
  document.documentElement.setAttribute('data-gamification-mode', stage.gamificationMode);
  const sel = document.getElementById('edu-stage-select');
  if (sel && sel.value !== stage.id) sel.value = stage.id;
}

export function wireHomeDesertOasis(root, state, callbacks = {}) {
  const { save, toast, rerender, openFiveMinLaunch } = callbacks;
  root.querySelectorAll('[data-te-stage]').forEach(btn => {
    btn.onclick = () => {
      const te = ensureThreeEngineState(state);
      te.stage = btn.dataset.teStage;
      applyStageAttributes(state);
      if (save) save();
      const sp = getStageProfile(te.stage);
      if (toast) toast(`${sp.icon} 已切換為「${sp.name}」模式（${sp.gamificationLabel}）`);
      if (rerender) rerender();
    };
  });
  const launch5 = root.querySelector('#te-oasis-5min-launch');
  if (launch5) {
    launch5.onclick = () => {
      if (openFiveMinLaunch) openFiveMinLaunch();
      else location.hash = '#/three-engine?tab=m2';
    };
  }
  const dateInp = root.querySelector('#te-exam-date-input');
  if (dateInp) {
    dateInp.onchange = () => {
      const te = ensureThreeEngineState(state);
      te.examDate = dateInp.value;
      if (save) save();
      if (toast) toast('🎯 考期倒數已設定！反帕金森衝刺模式已就緒。');
      if (rerender) rerender();
    };
  }
  const autoPruneBtn = root.querySelector('#te-cert-autoprune');
  if (autoPruneBtn) {
    autoPruneBtn.onclick = () => {
      const te = ensureThreeEngineState(state);
      const prunableIds = Object.values(unitThreeEngineData)
        .filter(d => d.idiotIndex?.tier === 'prunable')
        .map(d => d.unitId);
      te.prunedUnits = [...new Set([...(te.prunedUnits || []), ...prunableIds])];
      if (save) save();
      if (toast) toast(`✂️ 已一鍵裁剪 ${prunableIds.length} 個高白痴指數冷門單元！系統將集中火力護衛 79 個核心公理安全盤。`);
      if (rerender) rerender();
    };
  }
}

export function wireLessonThreeEngine(root, u, state, units, allQuestions, callbacks = {}) {
  const { save, activity, toast, playChimeTone } = callbacks;
  const te = ensureThreeEngineState(state);
  const teUnit = getUnitThreeEngine(u.id);
  if (!teUnit) return;

  // 1. Prune / Add-Back toggle
  const pruneBtn = root.querySelector('#te-lesson-prune-btn');
  if (pruneBtn) {
    pruneBtn.onclick = () => {
      const idx = te.prunedUnits.indexOf(u.id);
      if (idx === -1) {
        te.prunedUnits.push(u.id);
        pruneBtn.textContent = '↩️ 補回核心清單';
        if (toast) toast(`✂️ 已將「${u.title}」加入延後裁剪清單（馬斯克五步減法）；若實戰需要可隨時補回！`);
      } else {
        te.prunedUnits.splice(idx, 1);
        if (!te.addedBackUnits.includes(u.id)) te.addedBackUnits.push(u.id);
        pruneBtn.textContent = '✂️ 標記延後裁剪';
        if (toast) toast(`↩️ 已將「${u.title}」補回核心清單！已計入馬斯克 10% 補回校準！`);
      }
      if (save) save();
    };
  }

  // 2. Forward-Testing interaction
  const ftFb = root.querySelector(`#te-ft-fb-${u.id}`);
  root.querySelectorAll('.te-ft-opt').forEach(btn => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.ftIdx);
      const isOk = idx === teUnit.forwardTest.answer;
      te.forwardTests[u.id] = idx;
      root.querySelectorAll('.te-ft-opt').forEach(b => {
        b.disabled = true;
        const bIdx = Number(b.dataset.ftIdx);
        if (bIdx === teUnit.forwardTest.answer) b.classList.add('correct');
        else if (bIdx === idx && !isOk) b.classList.add('wrong');
      });
      if (ftFb) {
        ftFb.hidden = false;
        ftFb.innerHTML = `<strong>${isOk ? '🎯 漂亮！你的直覺命中核心！' : '🧠 預測落差正是最佳記憶錨點！'}</strong><p>${esc(teUnit.forwardTest.primeInsight)}</p>`;
      }
      if (isOk && playChimeTone) playChimeTone('success');
      if (activity) activity();
      if (save) save();
    };
  });

  // 3. 5-Tool Drill Tabs & 10s Time-Slicing Timer
  wireFiveDrillTools(root, u, toast, playChimeTone);

  // 4. Real Stage-Adaptive Struggle Lock on Worked Examples (#step-solve .case-solution)
  // Enforces Ultralearning P8 & Report Section 5.1 Dim 3 in Senior High / University / Certification:
  // Learners submit a brief first-principles attempt (or finish countdown / request axiom-only clue) before full solution opens.
  const guard = enforceStageGuardrails(te.stage);
  if (guard.enableStruggleLock) {
    const sol = root.querySelector('#step-solve .case-solution');
    if (sol && !sol.dataset.struggleWired) {
      sol.dataset.struggleWired = '1';
      sol.open = false;
      const summary = sol.querySelector('summary');
      const mins = Math.max(1, Math.round(guard.struggleLockSeconds / 60));
      if (summary) {
        const lockNote = document.createElement('span');
        lockNote.className = 'te-struggle-lock-tag';
        lockNote.textContent = `🔒 ${mins} 分鐘第一性原理掙扎鎖（先提出推導假說即解鎖）`;
        summary.appendChild(lockNote);
      }
      const gateBox = document.createElement('div');
      gateBox.className = 'te-struggle-gate';
      gateBox.innerHTML = `
        <div class="te-sg-head">
          <strong>🔒 抗解釋深度錯覺保護已啟動（${esc(getStageProfile(te.stage).name)}）</strong>
          <span class="te-sg-clock" id="te-sg-clock-${esc(u.id)}">${String(mins).padStart(2, '0')}:00</span>
        </div>
        <p class="subtle">在展開完整詳解前，請先寫下你的<strong>第一步底層公理或推導假說（滿 15 字立即解鎖）</strong>，或啟動掙扎倒數逼出真正直覺：</p>
        <textarea class="ultra-textarea te-sg-input" rows="2" placeholder="例：這題的底層公理是…我第一步會先確認…"></textarea>
        <div class="actions" style="margin-top:8px;">
          <button type="button" class="button small te-sg-unlock-attempt">🔓 提交自身推導並解鎖詳解</button>
          <button type="button" class="button small secondary te-sg-clue-btn">🧲 只看底層公理線索（不劇透步驟）</button>
          <button type="button" class="button small ghost te-sg-timer-btn">⏳ 開始 ${mins} 分鐘倒數</button>
          <button type="button" class="button small ghost te-sg-override">直接解鎖</button>
        </div>
        <div class="te-sg-clue-out" hidden></div>`;
      sol.parentNode?.insertBefore(gateBox, sol);

      let unlocked = Boolean(te.struggleUnlocked?.[u.id]);
      let sgTimer = null;
      const unlockNow = (reason) => {
        unlocked = true;
        clearInterval(sgTimer);
        if (!te.struggleUnlocked) te.struggleUnlocked = {};
        te.struggleUnlocked[u.id] = true;
        gateBox.remove();
        const tag = sol.querySelector('.te-struggle-lock-tag');
        if (tag) tag.textContent = '🔓 已通過自主推導解鎖';
        sol.open = true;
        if (save) save();
        if (toast && reason) toast(reason);
      };
      if (unlocked) {
        gateBox.remove();
        const tag = sol.querySelector('.te-struggle-lock-tag');
        if (tag) tag.textContent = '🔓 已通過自主推導解鎖';
      } else {
        summary?.addEventListener('click', (ev) => {
          if (!unlocked) {
            ev.preventDefault();
            gateBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
            gateBox.querySelector('.te-sg-input')?.focus();
            toast?.('🔒 先寫下 15 字自主推導假說或點「只看底層公理線索」，拒絕秒看詳解錯覺！');
          }
        });
        gateBox.querySelector('.te-sg-unlock-attempt').onclick = () => {
          const val = gateBox.querySelector('.te-sg-input')?.value?.trim() || '';
          if (val.replace(/\s+/g, '').length < 15) {
            toast?.('請至少寫出 15 字你自己的破題想法或公理假說，才能真正激活大腦！');
            return;
          }
          if (playChimeTone) playChimeTone('success');
          if (activity) activity();
          unlockNow('🔓 自主推導已記錄！現在對照完整思維鏈，吸收效果將提升 3 倍！');
        };
        gateBox.querySelector('.te-sg-clue-btn').onclick = () => {
          const clueEl = gateBox.querySelector('.te-sg-clue-out');
          if (clueEl) {
            clueEl.hidden = false;
            clueEl.innerHTML = `<strong>🧲 第一性原理線索（不劇透解法）：</strong>${esc(teUnit.axioms[0] || u.concept.split('。')[0])}`;
          }
        };
        gateBox.querySelector('.te-sg-timer-btn').onclick = () => {
          clearInterval(sgTimer);
          let left = guard.struggleLockSeconds;
          const clk = gateBox.querySelector(`#te-sg-clock-${u.id}`);
          sgTimer = setInterval(() => {
            if (!document.body.contains(gateBox)) { clearInterval(sgTimer); return; }
            left--;
            if (clk) clk.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
            if (left <= 0) unlockNow('⏳ 掙扎倒數完成！現在展開完整詳解比對你的推演！');
          }, 1000);
          toast?.(`⏳ ${mins} 分鐘第一性原理掙扎倒數已開始！`);
        };
        gateBox.querySelector('.te-sg-override').onclick = () => unlockNow('已解鎖詳解；建議讀完後立刻用下方「挖空補全」驗證是否真的會做！');
      }
    }
  }

  // 5. Lesson Socratic / Musk-Polygraph Feynman Verifier
  const socBtn = root.querySelector('#te-lesson-socratic-run');
  const socOut = root.querySelector('#te-lesson-socratic-out');
  if (socBtn && socOut) {
    socBtn.onclick = () => {
      const noteVal = document.getElementById('lesson-note')?.value || state.notes?.[u.id] || '';
      const res = evaluateFeynmanExplanation(noteVal, u, unitUltraData[u.id], teUnit);
      socOut.hidden = false;
      socOut.innerHTML = renderFeynmanResultHtml(res);
      if (res.passed) {
        if (playChimeTone) playChimeTone('success');
        if (!te.easterEggs.includes(`feynman-${u.id}`)) {
          te.easterEggs.push(`feynman-${u.id}`);
          if (toast) toast('🥚 復活節彩蛋解鎖（CD7）：你的費曼白話已達專家清晰度，已存入知識資產！');
        }
        if (activity) activity();
        if (save) save();
      }
    };
  }

  // 6. Copy Unit Socratic AI Prompt
  const copyPromptBtn = root.querySelector('#te-lesson-copy-prompt');
  if (copyPromptBtn) {
    copyPromptBtn.onclick = () => {
      const txt = generateContextualPrompt('m6_socratic', { state, unit: u, units, allQuestions, stageId: te.stage });
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(txt).then(() => toast?.('🤖 已複製本課「蘇格拉底／馬斯克追問 Prompt」，直接貼給 AI 即可展開一對一深度驗收！')).catch(() => toast?.('複製失敗，請前往三引擎總部 AI Prompt 工坊檢視。'));
      } else {
        location.hash = '#/three-engine?tab=prompts';
      }
    };
  }
}

function renderFeynmanResultHtml(res) {
  return `
    <div class="row" style="margin-bottom:6px;">
      <strong>費曼直覺驗收得分：${res.score} / 100</strong>
      <span class="tag ${res.passed ? 'success' : 'warn-chip'}">${res.passed ? '✓ 通過直覺檢驗' : '🔍 需補充追問細節'}</span>
    </div>
    <p style="margin:0 0 8px;">${esc(res.verdict)}</p>
    <div class="te-feynman-dims">
      <span class="tag ${res.dimensions.plain ? 'success' : ''}">${res.dimensions.plain ? '✓' : '○'} 白話無跳躍</span>
      <span class="tag ${res.dimensions.example ? 'success' : ''}">${res.dimensions.example ? '✓' : '○'} 具體生活例</span>
      <span class="tag ${res.dimensions.causal ? 'success' : ''}">${res.dimensions.causal ? '✓' : '○'} 因果為什麼</span>
      <span class="tag ${res.dimensions.boundary ? 'success' : ''}">${res.dimensions.boundary ? '✓' : '○'} 適用邊界/陷阱</span>
    </div>
    <div class="te-next-probe"><strong>🗣️ 下一輪蘇格拉底追問：</strong>${esc(res.nextProbe)}</div>`;
}

function wireFiveDrillTools(root, u, toast, playChimeTone) {
  root.querySelectorAll('.te-drill-tabs').forEach(container => {
    container.querySelectorAll('.te-drill-pill').forEach(pill => {
      pill.onclick = () => {
        const pane = pill.dataset.drillPane;
        container.querySelectorAll('.te-drill-pill').forEach(p => {
          const act = p === pill;
          p.classList.toggle('active', act);
          p.setAttribute('aria-selected', String(act));
        });
        container.querySelectorAll('.te-drill-pane').forEach(el => {
          el.hidden = el.dataset.paneId !== pane;
          el.classList.toggle('active', el.dataset.paneId === pane);
        });
      };
    });
  });

  root.querySelectorAll('[data-slice-start]').forEach(btn => {
    btn.onclick = () => {
      const uid = btn.dataset.sliceStart;
      const clock = root.querySelector(`#te-slice-clock-${uid}`);
      clearInterval(activeSliceTimer);
      let left = 10;
      if (clock) clock.textContent = `${left}s`;
      activeSliceTimer = setInterval(() => {
        left--;
        if (clock) clock.textContent = `${Math.max(0, left)}s`;
        if (left <= 0) {
          clearInterval(activeSliceTimer);
          if (playChimeTone) playChimeTone('success');
          if (toast) toast('⏱️ 10 秒時間切片完成！檢核自己是否瞬間說出「首步動作」？');
        }
      }, 1000);
    };
  });
}

export function wireThreeEngineCommandCenter(root, state, units, subjects, allQuestions, callbacks = {}) {
  const { save, activity, toast, playChimeTone, startFn, rerender } = callbacks;
  const te = ensureThreeEngineState(state);

  // Tab switcher
  root.querySelectorAll('[data-te-tab]').forEach(btn => {
    btn.onclick = () => {
      const tab = btn.dataset.teTab;
      location.hash = `#/three-engine?tab=${tab}`;
    };
  });

  // Education Stage switcher
  root.querySelectorAll('[data-te-stage]').forEach(btn => {
    btn.onclick = () => {
      te.stage = btn.dataset.teStage;
      applyStageAttributes(state);
      if (save) save();
      const sp = getStageProfile(te.stage);
      if (toast) toast(`${sp.icon} 已切換跨階段模式：${sp.name}（${sp.gamificationLabel}）`);
      if (rerender) rerender();
    };
  });

  // Journey Stage selector
  root.querySelectorAll('[data-te-journey]').forEach(btn => {
    btn.onclick = () => {
      te.journeyOverride = btn.dataset.teJourney;
      if (save) save();
      const js = JOURNEY_STAGES.find(x => x.id === te.journeyOverride);
      if (toast && js) toast(`📍 已切換動機旅程階段：${js.name}（${js.ultraStep}）`);
      if (rerender) rerender();
    };
  });

  // Mission save
  const saveMission = root.querySelector('#te-save-mission');
  if (saveMission) {
    saveMission.onclick = () => {
      const val = root.querySelector('#te-mission-input')?.value?.trim() || '';
      te.mission = val;
      if (activity) activity();
      if (save) save();
      if (playChimeTone) playChimeTone('success');
      if (toast) toast('🌟 重大使命已鎖定（CD1）！系統已更新你的動機雷達。');
      if (rerender) rerender();
    };
  }

  // White Hat return confirmation
  const wrBtn = root.querySelector('#te-confirm-white-return');
  if (wrBtn) {
    wrBtn.onclick = () => {
      te.lastWhiteHatReturnAt = Date.now();
      if (save) save();
      if (playChimeTone) playChimeTone('success');
      if (toast) toast('🌅 已完成白帽回歸儀式：你掌控自己的進度，不落入沉沒成本監獄！');
      if (rerender) rerender();
    };
  }

  // Bartle Player Type switcher
  root.querySelectorAll('[data-te-bartle]').forEach(btn => {
    btn.onclick = () => {
      te.playerType = btn.dataset.teBartle;
      if (save) save();
      const bp = getBartleProfile(te.playerType);
      if (toast) toast(`${bp.icon} 已切換為「${bp.name}」互動路徑！`);
      if (rerender) rerender();
    };
  });

  // M1 Pruning filters, prune & add-back
  root.querySelectorAll('[data-m1-filter]').forEach(btn => {
    btn.onclick = () => { te.m1Filter = btn.dataset.m1Filter; if (save) save(); if (rerender) rerender(); };
  });
  root.querySelectorAll('[data-m1-prune]').forEach(btn => {
    btn.onclick = () => {
      const uid = btn.dataset.m1Prune;
      if (!te.prunedUnits.includes(uid)) te.prunedUnits.push(uid);
      if (save) save();
      if (toast) toast('✂️ 已執行馬斯克第二步減法：將低投報單元暫時延後裁剪！');
      if (rerender) rerender();
    };
  });
  root.querySelectorAll('[data-m1-addback]').forEach(btn => {
    btn.onclick = () => {
      const uid = btn.dataset.m1Addback;
      te.prunedUnits = te.prunedUnits.filter(x => x !== uid);
      if (!te.addedBackUnits.includes(uid)) te.addedBackUnits.push(uid);
      if (save) save();
      if (playChimeTone) playChimeTone('success');
      if (toast) toast('↩️ 已因實戰需求補回此單元！已納入 10% 黃金減法校準。');
      if (rerender) rerender();
    };
  });

  // M1 Pilot Week checkboxes
  root.querySelectorAll('[data-pilot-idx]').forEach(cb => {
    cb.onchange = () => {
      const idx = Number(cb.dataset.pilotIdx);
      if (!Array.isArray(te.pilotWeek) || te.pilotWeek.length !== 7) {
        te.pilotWeek = [
          { day: 'Day 1', task: '10% 課前地圖＋裁剪高白痴指數單元（15m）', done: false },
          { day: 'Day 2', task: '5 分鐘微啟動：攻克 1 個核心公理單元', done: false },
          { day: 'Day 3', task: '首次無提示交錯盲測（10 題）定位瓶頸', done: false },
          { day: 'Day 4', task: 'M4 瓶頸時間切片＋挖空補全修復', done: false },
          { day: 'Day 5', task: '閉卷白紙自由回想＋建立 3 題問題本', done: false },
          { day: 'Day 6', task: '費曼口語驗收＋檢查 10% 補回需求', done: false },
          { day: 'Day 7', task: '負荷復盤：依心流區間微調下週排程', done: false }
        ];
      }
      te.pilotWeek[idx].done = cb.checked;
      if (activity) activity();
      if (save) save();
      if (cb.checked && playChimeTone) playChimeTone('success');
    };
  });

  // M2 Focus Timer (5m / 25m / 50m)
  const clockEl = root.querySelector('#te-m2-clock');
  const modeLbl = root.querySelector('#te-m2-mode-label');
  const toggleBtn = root.querySelector('#te-m2-toggle');
  const resetBtn = root.querySelector('#te-m2-reset');
  if (clockEl) {
    const stage = getStageProfile(te.stage);
    if (!activeM2Running && activeM2Sec <= 0) activeM2Sec = stage.focusBlockMinutes * 60;
    const drawM2 = () => {
      const m = String(Math.floor(activeM2Sec / 60)).padStart(2, '0');
      const s = String(activeM2Sec % 60).padStart(2, '0');
      if (clockEl) clockEl.textContent = `${m}:${s}`;
    };
    drawM2();
    root.querySelectorAll('[data-m2-preset]').forEach(btn => {
      btn.onclick = () => {
        clearInterval(activeM2Timer);
        activeM2Running = false;
        const mins = Number(btn.dataset.m2Preset);
        activeM2Sec = mins * 60;
        drawM2();
        if (toggleBtn) toggleBtn.textContent = '▶ 開始計時衝刺';
        if (modeLbl) modeLbl.textContent = mins === 5 ? '⚡ 5 分鐘微啟動法則（零壓力克服拖延）' : (mins === 25 ? '🍅 25 分鐘專注番茄鐘' : '🔥 50 分鐘深度塊＋跨科交錯切換');
      };
    });
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        if (activeM2Running) {
          clearInterval(activeM2Timer);
          activeM2Running = false;
          toggleBtn.textContent = '▶ 繼續衝刺';
          return;
        }
        activeM2Running = true;
        toggleBtn.textContent = '⏸ 暫停計時';
        const startedMins = Math.max(1, Math.round(activeM2Sec / 60));
        activeM2Timer = setInterval(() => {
          if (!document.body.contains(clockEl)) { clearInterval(activeM2Timer); activeM2Running = false; return; }
          if (activeM2Sec > 0) {
            activeM2Sec--;
            drawM2();
          } else {
            clearInterval(activeM2Timer);
            activeM2Running = false;
            state.focusMinutes = (state.focusMinutes || 0) + startedMins;
            if (activity) activity();
            if (save) save();
            if (playChimeTone) playChimeTone('pomodoro');
            if (toast) toast(`🎉 ${startedMins} 分鐘專注達成！建議執行「交錯學習」切換至另一科目或休息 5 分鐘！`);
            toggleBtn.textContent = '▶ 開始計時衝刺';
          }
        }, 1000);
      };
    }
    if (resetBtn) {
      resetBtn.onclick = () => {
        clearInterval(activeM2Timer);
        activeM2Running = false;
        activeM2Sec = stage.focusBlockMinutes * 60;
        drawM2();
        if (toggleBtn) toggleBtn.textContent = '▶ 開始計時衝刺';
      };
    }
  }

  // M2 Parallel Sprint Board
  const sprintAdd = root.querySelector('#te-sprint-add');
  if (sprintAdd) {
    sprintAdd.onclick = () => {
      const track = root.querySelector('#te-sprint-track')?.value || '軌道 A · 公理推導';
      const title = root.querySelector('#te-sprint-input')?.value?.trim();
      if (!title) { toast?.('請輸入具體的微衝刺產出任務！'); return; }
      if (!te.parallelSprints.length) {
        te.parallelSprints.push(
          { id: 'sp-1', track: '軌道 A · 公理推導', title: '5 分鐘啟動核心公理與挖空補全', minutes: 15, done: false },
          { id: 'sp-2', track: '軌道 B · 記憶提取', title: '並行快刷 5 張問題本記憶卡', minutes: 10, done: false }
        );
      }
      te.parallelSprints.unshift({ id: 'sp-' + Date.now(), track, title, minutes: 15, done: false });
      if (save) save();
      if (toast) toast('⚡ 已加入並行衝刺軌道！');
      if (rerender) rerender();
    };
  }
  root.querySelectorAll('[data-sprint-toggle]').forEach(cb => {
    cb.onchange = () => {
      const id = cb.dataset.sprintToggle;
      if (!te.parallelSprints.length) {
        te.parallelSprints = [
          { id: 'sp-1', track: '軌道 A · 公理推導', title: '5 分鐘啟動核心公理與挖空補全', minutes: 15, done: false },
          { id: 'sp-2', track: '軌道 B · 記憶提取', title: '並行快刷 5 張問題本記憶卡', minutes: 10, done: false },
          { id: 'sp-3', track: '軌道 C · 直接遷移', title: '10 題無提示跨科交錯盲測', minutes: 15, done: false }
        ];
      }
      const item = te.parallelSprints.find(x => x.id === id);
      if (item) item.done = cb.checked;
      if (activity) activity();
      if (save) save();
      if (cb.checked && playChimeTone) playChimeTone('success');
      if (rerender) rerender();
    };
  });
  root.querySelectorAll('[data-sprint-del]').forEach(btn => {
    btn.onclick = () => {
      te.parallelSprints = te.parallelSprints.filter(x => x.id !== btn.dataset.sprintDel);
      if (save) save();
      if (rerender) rerender();
    };
  });

  // M3 Launchers
  const m3Blind = root.querySelector('#te-m3-blind-overkill');
  if (m3Blind && startFn) {
    m3Blind.onclick = () => {
      const core = new Set(['math', 'chinese', 'english', 'physics', 'chemistry', 'biology', 'earth', 'history', 'geography', 'civics']);
      startFn(allQuestions.filter(q => core.has(q.subject)), {
        title: '🚀 M3 Overkill · 無提示跨科交錯盲測',
        mode: 'practice',
        count: 15,
        blindTopic: true
      });
    };
  }
  const m3Core = root.querySelector('#te-m3-core-shield-drill');
  if (m3Core && startFn) {
    m3Core.onclick = () => {
      const coreUnitIds = new Set(units.filter(u => unitThreeEngineData[u.id]?.idiotIndex?.tier === 'core').map(u => u.id));
      const pool = allQuestions.filter(q => coreUnitIds.has(q.unitId));
      startFn(pool, { title: '🛡️ 核心物理公理安全邊際特訓', mode: 'practice', count: 10, blindTopic: false });
    };
  }

  // M4 Bottleneck Launcher & Unit Selector & 5-Tool Drill wiring
  const m4Btn = root.querySelector('#te-m4-launch-bottleneck');
  if (m4Btn && startFn) {
    m4Btn.onclick = () => {
      const weak = findBottleneckUnits(state, units, allQuestions, 6).flatMap(w => w.questions);
      startFn(weak.length ? weak : allQuestions, { title: '🔬 M4 瓶頸微技能單點狙擊', mode: 'practice', count: Math.min(10, Math.max(4, weak.length)) });
    };
  }
  const m4Sel = root.querySelector('#te-m4-unit-select');
  if (m4Sel) {
    m4Sel.onchange = () => { location.hash = `#/three-engine?tab=m4&unit=${m4Sel.value}`; };
  }
  const drillContainer = root.querySelector('.te-drill-tabs');
  if (drillContainer) {
    const du = units.find(x => x.id === drillContainer.dataset.drillUnit) || units[0];
    wireFiveDrillTools(root, du, toast, playChimeTone);
  }

  // M6 Socratic Feynman Evaluator & A/B Experiment Tracker
  const m6Eval = root.querySelector('#te-m6-feynman-eval');
  if (m6Eval) {
    m6Eval.onclick = () => {
      const uid = m6Eval.dataset.unitId;
      const u = units.find(x => x.id === uid) || units[0];
      const txt = root.querySelector('#te-m6-feynman-input')?.value || '';
      const res = evaluateFeynmanExplanation(txt, u, unitUltraData[u.id], getUnitThreeEngine(u.id));
      const out = root.querySelector('#te-m6-feynman-result');
      if (out) { out.hidden = false; out.innerHTML = renderFeynmanResultHtml(res); }
      if (res.passed) {
        if (txt.trim().length >= 20) state.notes[u.id] = txt.trim();
        if (activity) activity();
        if (save) save();
        if (playChimeTone) playChimeTone('success');
        if (toast) toast('🏆 費曼直覺驗收通過！已同步存入你的單元筆記並強化 CD3 黃金角落！');
      }
    };
  }
  const abAdd = root.querySelector('#te-ab-add');
  if (abAdd) {
    abAdd.onclick = () => {
      const hyp = root.querySelector('#te-ab-hyp')?.value?.trim();
      const a = root.querySelector('#te-ab-a')?.value?.trim();
      const b = root.querySelector('#te-ab-b')?.value?.trim();
      const sa = Number(root.querySelector('#te-ab-sa')?.value);
      const sb = Number(root.querySelector('#te-ab-sb')?.value);
      if (!hyp || !a || !b || Number.isNaN(sa) || Number.isNaN(sb)) {
        toast?.('請填寫完整假設、策略 A/B 名稱與 0–100 正確率！');
        return;
      }
      te.abExperiments.unshift({ id: 'ab-' + Date.now(), hypothesis: hyp, variantA: a, variantB: b, scoreA: Math.max(0, Math.min(100, sa)), scoreB: Math.max(0, Math.min(100, sb)) });
      if (activity) activity();
      if (save) save();
      if (playChimeTone) playChimeTone('success');
      if (toast) toast('🧪 已記錄 A/B 學習實驗並計算勝出策略！');
      if (rerender) rerender();
    };
  }

  // AI Prompt Pattern Switcher & Copy
  root.querySelectorAll('[data-te-prompt]').forEach(btn => {
    btn.onclick = () => { te.activePromptId = btn.dataset.tePrompt; if (save) save(); if (rerender) rerender(); };
  });
  const copyP = root.querySelector('#te-copy-prompt');
  if (copyP) {
    copyP.onclick = () => {
      const pre = root.querySelector('#te-prompt-output')?.textContent || '';
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(pre).then(() => toast?.('📋 已複製專屬三引擎 AI Prompt 到剪貼簿！')).catch(() => toast?.('複製失敗，請手動全選複製。'));
      }
    };
  }
}
