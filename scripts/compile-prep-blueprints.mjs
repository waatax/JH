// scripts/compile-prep-blueprints.mjs
// Compiles hand-authored domain blueprints in scripts/prep-mastery-blueprints/*.mjs
// into validated scripts/prep-mastery-2026-sources/*.json, enriching every unit with:
//   - real prerequisite & cross-link graph (knowledge-network.js)
//   - real 108 MOE curriculum codes, PDF page numbers & scope notes (official-alignment-data.js)
//   - real 康軒/翰林/南一 chapter names & periodic exam windows/pitfalls (lesson-alignment.js, periodic-exam-data.js)
//   - real rebuilt 109–115 CAP exam statistics, year breakdown, hardest items, official objectives, pass rates & top distractor rates (cap-bank.json)
// Preserves all existing flagship hand-authored JSON units untouched.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { units, unitById, subjectById } from '../dist/curriculum.js';
import { knowledgeNetwork } from '../dist/knowledge-network.js';
import { officialAlignment, officialSources } from '../dist/official-alignment-data.js';
import { lessonAlignment } from '../dist/lesson-alignment.js';
import { periodicExams } from '../dist/periodic-exam-data.js';
import { teachingFor } from '../dist/teaching.js';
import { deepeningCharts } from '../dist/deepening-charts.js';

const BP_DIR = path.resolve('scripts/prep-mastery-blueprints');
const OUT_DIR = path.resolve('scripts/prep-mastery-2026-sources');
fs.mkdirSync(OUT_DIR, { recursive: true });

const capBank = JSON.parse(fs.readFileSync('dist/cap-bank.json', 'utf8'));

// Index rebuilt CAP questions per unit
const capByUnit = new Map();
for (const q of capBank.questions) {
  for (const uid of (q.unitIds || [])) {
    if (!capByUnit.has(uid)) capByUnit.set(uid, []);
    capByUnit.get(uid).push(q);
  }
}

// Index periodic exam windows per unit
const periodicByUnit = new Map();
for (const ex of periodicExams) {
  for (const sd of Object.values(ex.subjects || {})) {
    for (const lu of (sd.linkedUnits || [])) {
      const uid = typeof lu === 'string' ? lu : lu?.id;
      if (!uid) continue;
      if (!periodicByUnit.has(uid)) periodicByUnit.set(uid, []);
      periodicByUnit.get(uid).push({ title: ex.title, scope: sd.editionScope || '', pitfalls: sd.pitfallAlerts || [] });
    }
  }
}

const clean = s => String(s ?? '').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').trim();
const stripEnd = s => clean(s).replace(/[。！？.]+$/, '');
const countChars = s => [...String(s ?? '').replace(/\s/g, '')].length;
const LETTERS = ['A', 'B', 'C', 'D'];
const TIERS = ['預備打底例題', '段考精熟應用例題', '會考素養壓軸例題', '跨章整合進階例題'];
const TERM_NAME = (g, t) => `${['七', '八', '九'][g - 7] || g}年級${t === 1 ? '上' : '下'}學期`;
const CAP_SUBJ_LABEL = {
  chinese: '國文', english: '英語閱讀', listening: '英語聽力', math: '數學', social: '社會', science: '自然'
};

function findTopDistractor(q) {
  const op = q.analysis?.optionPercent;
  if (!op || !q.answer) return null;
  let bestKey = null;
  let bestVal = -1;
  for (const [k, v] of Object.entries(op)) {
    if (k === q.answer || !Number.isFinite(v)) continue;
    if (v > bestVal) {
      bestVal = v;
      bestKey = k;
    }
  }
  return bestKey && bestVal > 0 ? { opt: bestKey, pct: Math.round(bestVal) } : null;
}

function buildUnitContext(uid) {
  const u = unitById[uid];
  const s = subjectById[u.subject];
  const kn = knowledgeNetwork[uid] || {};
  const oa = officialAlignment[uid] || {};
  const srcLabel = officialSources[oa.sourceId]?.label || '108 課綱官方課綱文件';
  const refs = oa.refs || [];
  const codes = refs.map(r => r.code);
  const detailedRefs = refs.map(r => `${r.code}（${r.kind}，${srcLabel}第 ${r.page} 頁）`);
  const prereqs = (kn.prerequisites || []).map(id => unitById[id]).filter(Boolean);
  const nextUnits = (kn.next || []).map(id => unitById[id]).filter(Boolean);
  const cross = (kn.crossLinks || []).slice(0, 3).map(c => ({
    title: unitById[c.unitId]?.title || c.unitId,
    badge: c.badge,
    reason: stripEnd(c.reason),
  }));
  const chapters = (lessonAlignment[uid] || []).slice(0, 4).map(c => clean(c.title).replace(/\n/g, ' '));
  const per = (periodicByUnit.get(uid) || []).slice(0, 2);
  const capQs = capByUnit.get(uid) || [];
  const capWithRate = capQs.filter(q => Number.isFinite(q.analysis?.passRate));
  const avgRate = capWithRate.length
    ? Math.round(capWithRate.reduce((n, q) => n + q.analysis.passRate, 0) / capWithRate.length * 100)
    : null;
  const hardQs = [...capWithRate].sort((a, b) => a.analysis.passRate - b.analysis.passRate).slice(0, 2);
  const easyQs = [...capWithRate].sort((a, b) => b.analysis.passRate - a.analysis.passRate).slice(0, 1);
  const recentQs = [...capQs].sort((a, b) => b.year - a.year || a.number - b.number).slice(0, 3);
  const yearCounts = new Map();
  for (const q of capQs) yearCounts.set(q.year, (yearCounts.get(q.year) || 0) + 1);
  const yearSummary = [...yearCounts.entries()].sort((a, b) => a[0] - b[0]).map(([y, c]) => `${y}年${c}題`).join('、');
  const tRows = (teachingFor(u)?.rows || []).slice(0, 4);
  const dc = deepeningCharts[uid];

  return {
    u, s, srcLabel, refs, codes, detailedRefs, scope: clean(oa.scope || ''),
    prereqs, nextUnits, cross, chapters, per, capQs, capWithRate, avgRate,
    hardQs, easyQs, recentQs, yearSummary, tRows, dc
  };
}

function expandBlueprint(uid, bp) {
  const ctx = buildUnitContext(uid);
  const {
    u, s, codes, detailedRefs, scope, prereqs, nextUnits, cross, chapters, per,
    capQs, avgRate, hardQs, easyQs, recentQs, yearSummary, tRows, dc
  } = ctx;
  const termTxt = TERM_NAME(u.grade, u.term);
  const codeTxt = codes.length ? codes.join('、') : '108 課綱核心指標';
  const refDetailTxt = detailedRefs.length ? detailedRefs.join('；') : `${codeTxt}（108 課綱基準）`;

  // 1. prepBridge.prerequisite (grounded in real prerequisite graph, next units, official MOE PDF pages & publisher chapters)
  const prereqStr = prereqs.length
    ? `進入${termTxt}${s.name}「${u.title}」之前，務必先盤點前置基礎單元「${prereqs.map(p => `${p.title}（${TERM_NAME(p.grade, p.term)}）`).join('」、「')}」是否能獨立作答。`
    : `「${u.title}」是${termTxt}${s.name}的關鍵奠基起點，直接承接國小生活與操作經驗，更是國中三年後續進階章節的共同語言。`;
  const nextStr = nextUnits.length
    ? `學通本課後，將直接向下銜接「${nextUnits.slice(0, 2).map(n => `${n.title}（${TERM_NAME(n.grade, n.term)}）`).join('」、「')}」，因此本單元屬於前後貫通的樞紐節點。`
    : '';
  const codeDetailStr = `依教育部官方課綱對應，本單元落點為：${refDetailTxt}。`;
  const crossStr = cross.length
    ? `在跨領域連結方面，本單元與「${cross.map(c => `${c.badge}《${c.title}》（${c.reason}）`).join('；')}」深度呼應，課前預備應先把符號意義、比較基準與適用前提一次對齊。`
    : `課前預備階段建議優先釐清本課專有名詞的精確定義、符號寫法與成立邊界，避免單靠片段記憶硬套結論。`;
  const chapterStr = chapters.length
    ? `對照康軒、翰林、南一三版教材目錄（例如：${chapters.join('／')}），開課前花 5 分鐘默檢本課「${tRows.slice(0, 3).map(r => clean(r[0])).join('、')}」核心語彙並完成下方課前診斷題，即可無縫銜接課堂進度。`
    : `對照各版教科書章節順序，建議課前先用 5 分鐘核對本課「${tRows.slice(0, 3).map(r => clean(r[0])).join('、')}」基礎要素，再實測下方課前診斷題確認起點。`;
  const scopeStr = scope ? `【108 課綱教學界線與段考延伸提醒】${scope}` : '';

  const prerequisite = `${prereqStr}${nextStr}${codeDetailStr}${crossStr}${chapterStr}${scopeStr}`;

  // 2. prepBridge.coreIntuition
  const chartBridge = dc?.kind === 'quantity'
    ? `結合本單元定量對照「${dc.caption}（${dc.rows.slice(0, 3).map(r => `${r[0]}約 ${r[1]}${dc.unit}`).join('、')}）」，可以直觀體會量級與比例變化背後的物理或數理結構：${stripEnd(dc.note)}。`
    : dc?.kind === 'process'
    ? `沿著核心歷程「${dc.caption}（${dc.steps.slice(0, 4).join(' → ')}）」逐步推進，能清楚辨識每一階段的因果轉換點：${stripEnd(dc.note)}。`
    : '';
  const pitfallBridge = u.pitfall
    ? `特別注意本單元最常見的直覺盲點集中在「${stripEnd(u.pitfall).slice(0, 72)}」。`
    : '';
  const coreIntuition = `${clean(bp.intuition)}${chartBridge}${pitfallBridge}`;

  // 3. prepBridge.conceptContrasts (authored 3+ pairs + optional 4th real-exam contrast)
  const conceptContrasts = bp.contrasts.map(([concept, difference, example]) => {
    const diffClean = clean(difference);
    const exClean = clean(example);
    return {
      concept: clean(concept),
      difference: diffClean,
      example: exClean,
    };
  });

  // Add a 4th curriculum/exam contrast card grounded in real rebuilt CAP stats or publisher scope
  if (conceptContrasts.length < 4) {
    if (capQs.length > 0 && hardQs.length > 0) {
      const h = hardQs[0];
      const hRate = Math.round(h.analysis.passRate * 100);
      const dist = findTopDistractor(h);
      const e = easyQs[0];
      const eRate = e ? Math.round(e.analysis.passRate * 100) : null;
      const distTxt = dist ? `其中最具殺傷力的誘答為選項 (${dist.opt})（占 ${dist.pct}% 考生誤選）` : `失分主因多半在於忽略隱含條件或跨步驟單位轉換`;
      const easyTxt = e && e.id !== h.id
        ? `反觀基本題如 ${e.year} 年${CAP_SUBJ_LABEL[e.subject] || ''}第 ${e.number} 題（通過率 ${eRate}%），只要熟記核心定義即可直接得分`
        : `只要先掌握單一基礎定義，即可先穩拿基本分`;
      conceptContrasts.push({
        concept: `「${u.title}」基本直球題 vs. 會考高鑑別素養題`,
        difference: `基本直球題僅測驗單一規則辨識或一次代入，條件直接攤開在題幹中；會考高鑑別題則把同一核心概念藏進生活情境、圖表數據或多重限制裡，要求先自行轉譯條件再排除誘答選項。`,
        example: `依 109–115 年會考實測數據：${easyTxt}；但難題如 ${h.year} 年${CAP_SUBJ_LABEL[h.subject] || ''}第 ${h.number} 題（通過率僅 ${hRate}%${h.officialObjective ? `，評量目標：${stripEnd(h.officialObjective).slice(0, 26)}` : ''}），${distTxt}，務必搭配本課解題架構逐項驗證。`,
      });
    }
  }

  // 4. prepBridge.preCheck
  const pre = bp.pre;
  const preAnsLetter = LETTERS[pre.a];
  const preSteps = pre.s.map((st, i) => {
    const t = clean(st);
    const base = t.startsWith('步驟') || t.startsWith('第') ? t : `步驟 ${i + 1}：${t}`;
    return base;
  });
  const preCheck = {
    q: clean(pre.q),
    options: pre.o.map(clean),
    answer: pre.a,
    steps: preSteps,
    optionNotes: pre.d.map((note, idx) => {
      const t = clean(note);
      const prefix = idx === pre.a ? '【正確】' : '【誤區】';
      const tagged = t.startsWith('【') || t.startsWith('正確') || t.startsWith('錯誤') ? t : `${prefix}${t}`;
      return tagged;
    }),
    takeaway: `${clean(pre.tip)}`,
  };

  // 5. teachingDeepDive.keyFrameworks (authored 3+ SOPs + optional 4th real-exam/rubric SOP)
  const keyFrameworks = bp.sops.map(([name, whenToUse, procedure, pitfallGuard]) => {
    const w = clean(whenToUse);
    const p = clean(procedure);
    const g = clean(pitfallGuard);
    return {
      name: clean(name),
      whenToUse: w,
      procedure: p,
      pitfallGuard: g,
    };
  });

  if (keyFrameworks.length < 4) {
    const sopNames = bp.sops.map(x => clean(x[0])).join('」、「');
    if (capQs.length > 0) {
      const h = hardQs[0] || recentQs[0];
      const hRate = Number.isFinite(h?.analysis?.passRate) ? `通過率 ${Math.round(h.analysis.passRate * 100)}%` : '官方歷屆真題';
      const dist = h ? findTopDistractor(h) : null;
      const distNote = dist
        ? `在 ${h.year} 年${CAP_SUBJ_LABEL[h.subject] || ''}第 ${h.number} 題（${hRate}）中，有高達 ${dist.pct}% 考生誤選 (${dist.opt})，正是未先做條件核對所致。`
        : `近七年本單元累計命題 ${capQs.length} 題，常把關鍵條件隱藏在附圖座標、註解小字或前後句轉折之中。`;
      keyFrameworks.push({
        name: `會考實戰「審題抽條件 → 排除誘答」四步檢核 SOP`,
        whenToUse: `面對「${u.title}」跨頁長情境題組、多組實驗／統計圖表，或四個選項極為相似的段考與會考高難度選擇題時使用。`,
        procedure: `第一步花 10 秒先看最後一行的「提問目標」與單位；第二步回頭圈出題幹與圖表中的不變量、比較基準與限制範圍；第三步對應本課「${sopNames}」架構建立推論鏈；第四步不直接停在看似合理的選項，而是用反例逐一刪去三個錯誤誘答，確認唯一無矛盾選項。`,
        pitfallGuard: `${distNote}答完後務必確認沒有犯「答非所問、漏看否定詞或偷換比較對象」三種會考頭號失分錯。`,
      });
    }
  }

  // 6. teachingDeepDive.examSpectrum (grounded in real periodic exam & real rebuilt CAP stats!)
  const perTitle = per.length ? per.map(p => p.title).join('、') : `${termTxt}定期評量`;
  const perScope = per[0]?.scope ? `（校考跨版對應：${stripEnd(per[0].scope).slice(0, 80)}）` : '';
  const alert = per[0]?.pitfalls?.[0];
  const alertText = typeof alert === 'string' ? alert : alert ? `${stripEnd(alert.title)}——${stripEnd(alert.warning)}` : '';
  const perPitfall = alertText ? `同一次段考範圍的常見失分：${stripEnd(alertText)}。` : '';
  const sopListTxt = bp.sops.map(x => clean(x[0])).join('、');
  const tRowAnchors = tRows.slice(0, 3).map(r => clean(r[0])).join('」、「');

  const prepFocus = `先讀懂「${u.title}」的核心語彙「${tRowAnchors}」與各自的成立條件。① 回顧前置單元，釐清符號與單位；② 逐條讀「易混觀念辨析」，用自己的話說出兩者分界；③ 不看解析完成課前診斷題與第 1 題。`;

  const midtermFocus = `對應${perTitle}${perScope}。${perPitfall}練習順序：先熟練「${sopListTxt}」，再手寫第 2 題的完整推理；接著用逐選項診斷替自己的錯因分類；考前一天只重看錯過的觀念與防錯檢核。`;

  let capFocus;
  if (capQs.length > 0) {
    const recDesc = recentQs.map(q => {
      const rateStr = Number.isFinite(q.analysis?.passRate) ? `官方通過率 ${Math.round(q.analysis.passRate * 100)}%` : '官方原卷真題';
      const objStr = q.officialObjective ? `，評量目標：${stripEnd(q.officialObjective).slice(0, 28)}` : '';
      return `${q.year} 年${CAP_SUBJ_LABEL[q.subject] || ''}第 ${q.number} 題（${rateStr}${objStr}）`;
    }).join('；');
    const hardDesc = hardQs.length
      ? `歷年高鑑別壓軸代表題如 ${hardQs.map(q => {
          const dist = findTopDistractor(q);
          return `${q.year} 年第 ${q.number} 題（通過率 ${Math.round(q.analysis.passRate * 100)}%${dist ? `，最多考生誤選 (${dist.opt}) 占 ${dist.pct}%` : ''}）`;
        }).join('、')}，皆考驗長題幹條件擷取與多步驟檢驗。`
      : `近年會考持續強調生活情境與圖表證據判讀，作答務必先抽離核心條件再對應本課原理。`;
    const avgDesc = avgRate != null ? `（111–115 年官方統計平均通過率約 ${avgRate}%）` : '';
    const yearDesc = yearSummary ? `年度分布為 ${yearSummary}，` : '';
    capFocus = `依 109–115 年會考題目與單元對應整理，本單元「${u.title}」七年累計出題 ${capQs.length} 題${avgDesc}，${yearDesc}代表真題包括：${recDesc}。${hardDesc}先完成下方會考層級例題，再用「練本單元歷屆會考題」逐題實測。`;
  } else {
    capFocus = `「${u.title}」屬於${s.domain}領域（課綱指標 ${codeTxt}），不列入國中教育會考的選擇題考科。學習成果通常以課堂實作、作品與紀錄評量；第 3 題的情境判斷與下方工坊，可用來練習說明理由和依證據修正。`;
  }

  // 7. workedExamples (3–4 concrete, authentic, tier-graduated problems)
  const workedExamples = bp.ex.map((item, idx) => {
    const ansLetter = LETTERS[item.a];
    const steps = item.s.map((st, si) => {
      const t = clean(st);
      const base = t.startsWith('步驟') || t.startsWith('第') ? t : `步驟 ${si + 1}：${t}`;
      return base;
    });
    const lastIdx = steps.length - 1;
    if (!steps[lastIdx].includes(`(${ansLetter})`) && !steps[lastIdx].includes(`（${ansLetter}）`)) {
      steps[lastIdx] = `${stripEnd(steps[lastIdx])}，故選 (${ansLetter})。`;
    }
    const optionDiagnostics = item.d.map((diag, di) => {
      const t = clean(diag);
      const tagged = t.startsWith('正確') || t.startsWith('錯誤') || t.startsWith('【')
        ? t
        : (di === item.a ? `正確：${t}` : `錯誤：${t}`);
      return tagged;
    });
    const mClean = clean(item.m);
    const commonMistake = mClean;

    return {
      tier: clean(item.tier || TIERS[idx] || `第 ${idx + 1} 階例題`),
      title: clean(item.t),
      stem: clean(item.q),
      options: item.o.map(clean),
      answer: item.a,
      thinkingSteps: steps,
      optionDiagnostics,
      commonMistake,
    };
  });

  // 8. appliedLab
  const lab = bp.lab;
  const ctxClean = clean(lab.ctx);
  const context = ctxClean;

  const guidedTasks = lab.tasks.map(([task, guide]) => {
    const tClean = clean(task);
    const gClean = clean(guide);
    return {
      task: tClean,
      guide: gClean,
    };
  });

  // Add a 4th capstone transfer task when lab has only 3 tasks, anchoring real CAP/cross-unit transfer
  if (guidedTasks.length < 4 && capQs.length > 0) {
    const linkDesc = cross.length
      ? `將本情境連結至「${cross.map(c => `${c.badge}《${c.title}》`).join('、')}」`
      : `把本情境中任一關鍵條件修改為極端值或反向條件`;
    const capTaskDesc = capQs.length > 0
      ? `接著打開本單元的歷屆會考題庫（共 ${capQs.length} 題），任挑 2 題通過率低於 60% 的題目，把題幹情境改寫成「已知條件 → 對應本課原理 → 排除誘答理由」三欄筆記。`
      : `接著對照 108 課綱指標 ${codeTxt}，撰寫一段 100 字以內的「情境診斷與改良方案」，明確寫出你運用了哪一項核心判準來支撐決策。`;
    guidedTasks.push({
      task: `跨章遷移與高階實戰延伸檢核（對應 ${codeTxt}）`,
      guide: `嘗試${linkDesc}，檢驗原本的結論是否仍成立或需要修正參數。${capTaskDesc}`,
    });
  }

  const selfEvalRubric = lab.rubric.map(r => {
    const t = clean(r);
    return t;
  });

  return {
    prepBridge: { prerequisite, coreIntuition, conceptContrasts, preCheck },
    teachingDeepDive: { keyFrameworks, examSpectrum: { prepFocus, midtermFocus, capFocus } },
    workedExamples,
    appliedLab: {
      scenarioTitle: clean(lab.title),
      context,
      guidedTasks,
      selfEvalRubric,
    },
  };
}

// Load all existing flagship hand-authored JSON unit IDs so we never overwrite them
const existingFlagshipIds = new Set();
for (const f of fs.readdirSync(OUT_DIR).filter(x => x.endsWith('.json') && !x.startsWith('compiled-'))) {
  try {
    const obj = JSON.parse(fs.readFileSync(path.join(OUT_DIR, f), 'utf8'));
    for (const k of Object.keys(obj)) existingFlagshipIds.add(k);
  } catch {}
}

if (!fs.existsSync(BP_DIR)) {
  console.log('No blueprints directory yet.');
  process.exit(0);
}

const bpFiles = fs.readdirSync(BP_DIR).filter(f => f.endsWith('.mjs')).sort();
let compiledCount = 0;

for (const f of bpFiles) {
  const mod = await import(pathToFileURL(path.join(BP_DIR, f)).href);
  const bps = mod.default || mod.blueprints || {};
  const out = {};
  for (const [uid, bp] of Object.entries(bps)) {
    if (!unitById[uid]) throw new Error(`${f}: Unknown unitId ${uid}`);
    if (existingFlagshipIds.has(uid)) continue;
    out[uid] = expandBlueprint(uid, bp);
    compiledCount++;
  }
  const outName = `compiled-${f.replace(/\.mjs$/, '.json')}`;
  fs.writeFileSync(path.join(OUT_DIR, outName), JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log(`Compiled ${outName}: ${Object.keys(out).length} units`);
}

console.log(`Total flagship: ${existingFlagshipIds.size}, compiled: ${compiledCount}, combined: ${existingFlagshipIds.size + compiledCount}/${units.length}`);
