// scripts/build-mastery-2026.mjs
// Validates and compiles scripts/mastery-2026-sources/*.json into dist/mastery-2026-data.js.
// Supports `--batch <path>` for per-batch validation during parallel authoring.
// Enforces:
// 1. Complete schema (joyfulStory, memoryHook, 4-row publisherTranslation, 3-tier midtermFinalLadder,
//    tveTopTierDeepDive (會考 A++ 頂標精講), 4 lightningChecks, 4 flipCards, >=7 drills covering 段考/會考頂標/會考, >=2 extraPatch)
// 2. Answer consistency (steps ending 選(X) matches a, diagnostics[a] starts with 正確, 4 distinct options)
// 3. Zero duplicate stems across existing examDrills + new drills
// 4. Knowledge-point traceability against lesson page or extraPatch
// 5. Strict >= +25.00% unique non-duplicate teaching character growth per unit over 2026-12-01 baseline!

import fs from 'node:fs';
import path from 'node:path';
import { units, unitById } from '../dist/curriculum.js';
import { teachingFor } from '../dist/teaching.js';
import { workedCases } from '../dist/worked-cases.js';
import { examTypesData } from '../dist/exam-types-data.js';
import { supplements } from '../dist/supplements.js';
import { examDrills } from '../dist/exam-drills-data.js';

const SRC_DIR = 'scripts/mastery-2026-sources';
const BASELINE_PATH = 'docs/expansion-pre-2026-12-01-baseline.json';

const norm = s => String(s ?? '').replace(/\s/g, '');
const countChars = s => [...norm(s)].length;

const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
const baselineById = Object.fromEntries(baseline.units.map(u => [u.id, u.after]));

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
    merged[uid] = entry;
  }
}

const FORBIDDEN_PHRASES = [
  '在準備學校段考與未來技高',
  '【進階遷移情境】',
  '此情境純屬偶然突發事件',
  '為了追求速度，可以省略前置安全檢查',
  '以上皆是',
  '以上皆非',
  'TBD',
  'TODO'
];

// Collect existing stems from original exam-drill-sources (excluding mastery-2026)
const existingStems = new Map();
for (const [uid, d] of Object.entries(examDrills)) {
  for (const q of (d.qs || [])) {
    if (q._source !== 'mastery-2026') {
      existingStems.set(norm(q.q + (q.o || []).join('|')), `existing:${uid}`);
    }
  }
}

const newStems = new Map();
const unitReports = [];
const outData = {};

const targetUnits = singleBatchPath
  ? Object.keys(merged).map(id => unitById[id]).filter(Boolean)
  : units;

for (const u of targetUnits) {
  const m = merged[u.id];
  if (!m) {
    if (!allowPartial) errors.push(`${u.id}: missing mastery-2026 entry`);
    continue;
  }

  const tag = u.id;
  if (typeof m.joyfulStory !== 'string' || countChars(m.joyfulStory) < 100) {
    errors.push(`${tag}: joyfulStory missing or < 100 chars`);
  }
  if (typeof m.memoryHook !== 'string' || countChars(m.memoryHook) < 70) {
    errors.push(`${tag}: memoryHook missing or < 70 chars`);
  }

  if (!Array.isArray(m.publisherTranslation) || m.publisherTranslation.length !== 4) {
    errors.push(`${tag}: publisherTranslation must have exactly 4 rows [edition, focus, examTip]`);
  } else {
    m.publisherTranslation.forEach((row, i) => {
      if (!Array.isArray(row) || row.length !== 3 || row.some(c => typeof c !== 'string' || countChars(c) < 3)) {
        errors.push(`${tag}: publisherTranslation[${i}] malformed`);
      } else if (countChars(row[1]) < 35 || countChars(row[2]) < 30) {
        errors.push(`${tag}: publisherTranslation[${i}] too brief`);
      }
    });
  }

  if (!Array.isArray(m.midtermFinalLadder) || m.midtermFinalLadder.length !== 3) {
    errors.push(`${tag}: midtermFinalLadder must have exactly 3 tiers`);
  } else {
    m.midtermFinalLadder.forEach((lv, i) => {
      if (!lv || !lv.tier || countChars(lv.pattern) < 30 || countChars(lv.sop) < 35 || countChars(lv.check3s) < 25) {
        errors.push(`${tag}: midtermFinalLadder[${i}] incomplete or too brief`);
      }
    });
  }

  const td = m.tveTopTierDeepDive;
  if (!td || !td.targetExam || countChars(td.bridgeConcept) < 60 || countChars(td.workedProblem) < 55 ||
      !Array.isArray(td.expertSteps) || td.expertSteps.length < 4 || td.expertSteps.some(s => countChars(s) < 15) ||
      countChars(td.speedHack) < 40) {
    errors.push(`${tag}: tveTopTierDeepDive incomplete or too brief`);
  }

  if (!Array.isArray(m.lightningChecks) || m.lightningChecks.length < 4) {
    errors.push(`${tag}: lightningChecks must have >= 4 items`);
  } else {
    const trues = m.lightningChecks.filter(x => x?.isTrue === true).length;
    const falses = m.lightningChecks.filter(x => x?.isTrue === false).length;
    if (trues === 0 || falses === 0) errors.push(`${tag}: lightningChecks must mix true and false statements`);
    m.lightningChecks.forEach((lc, i) => {
      if (!lc || typeof lc.isTrue !== 'boolean' || countChars(lc.stmt) < 20 || countChars(lc.explain) < 40) {
        errors.push(`${tag}: lightningChecks[${i}] malformed or too brief`);
      }
    });
  }

  if (!Array.isArray(m.flipCards) || m.flipCards.length < 4) {
    errors.push(`${tag}: flipCards must have >= 4 cards`);
  } else {
    m.flipCards.forEach((fc, i) => {
      if (!fc || countChars(fc.front) < 15 || countChars(fc.backRule) < 25 || countChars(fc.backExample) < 20 || countChars(fc.examAlert) < 20) {
        errors.push(`${tag}: flipCards[${i}] incomplete or too brief`);
      }
    });
  }

  if (!Array.isArray(m.extraPatch) || m.extraPatch.length < 2) {
    errors.push(`${tag}: extraPatch must have >= 2 [title, content] pairs`);
  } else {
    m.extraPatch.forEach((p, i) => {
      if (!Array.isArray(p) || p.length !== 2 || countChars(p[0]) < 2 || countChars(p[1]) < 30) {
        errors.push(`${tag}: extraPatch[${i}] malformed or too brief`);
      }
    });
  }

  // Build searchable lesson corpus for k[] traceability
  const existingDrillPatch = (examDrills[u.id]?.patch || []).flat().join('｜');
  const sections = [
    ['觀念精講（STAGE 01）', [u.concept, u.example, u.pitfall, u.task, ...teachingFor(u).rows.flat(), ...u.questions.flatMap(q => [q.prompt, ...q.options, q.explanation, q.hint])].join('｜')],
    ['深度補充講義（STAGE 02）', supplements[u.id] ? JSON.stringify(supplements[u.id]) : ''],
    ['典範例題（STAGE 03）', workedCases[u.id] ? JSON.stringify(workedCases[u.id]) : ''],
    ['會考題型與演練（🎯）', examTypesData[u.id] ? JSON.stringify(examTypesData[u.id]) : ''],
    ['本節知識點補強', [existingDrillPatch, ...(m.extraPatch || []).flat()].join('｜')]
  ].map(([n, t]) => [n, norm(t)]);

  if (!Array.isArray(m.drills) || m.drills.length < 7) {
    errors.push(`${tag}: drills must have >= 7 original questions (got ${m.drills?.length || 0})`);
  } else {
    const srcCounts = { 段考: 0, 會考頂標: 0, 會考: 0 };
    m.drills.forEach((q, qi) => {
      const qtag = `${tag} drill#${qi + 1}`;
      if (!['段考', '會考頂標', '會考'].includes(q.s)) errors.push(`${qtag}: s must be 段考/會考頂標/會考`);
      else srcCounts[q.s]++;
      if (!q.t || !q.q || countChars(q.q) < 25) errors.push(`${qtag}: stem/title missing or too short`);
      if (!Array.isArray(q.o) || q.o.length !== 4 || new Set(q.o.map(norm)).size !== 4) {
        errors.push(`${qtag}: need 4 distinct options`);
      }
      if (!Number.isInteger(q.a) || q.a < 0 || q.a > 3) errors.push(`${qtag}: bad answer index`);
      if (!Array.isArray(q.x) || q.x.length < 4 || q.x.some(s => countChars(s) < 8)) {
        errors.push(`${qtag}: need >= 4 substantive steps`);
      }
      if (!Array.isArray(q.d) || q.d.length !== 4 || q.d.some(s => countChars(s) < 6)) {
        errors.push(`${qtag}: need 4 option diagnostics`);
      }
      if (!Array.isArray(q.v) || q.v.length !== 2 || countChars(q.v[0]) < 15 || countChars(q.v[1]) < 15) {
        errors.push(`${qtag}: need variant [prompt, answer]`);
      }
      if (!Array.isArray(q.k) || q.k.length < 1) {
        errors.push(`${qtag}: need knowledge keywords k[]`);
      } else {
        for (const kw of q.k) {
          const nkw = norm(kw);
          if (!sections.some(([, txt]) => txt.includes(nkw))) {
            errors.push(`${qtag}: keyword "${kw}" not found in lesson page or extraPatch`);
          }
        }
      }
      // Answer consistency check
      if (Array.isArray(q.x) && Number.isInteger(q.a)) {
        const picks = [...q.x.join('').matchAll(/選\s*\(([A-D])\)/g)].map(mm => mm[1]);
        if (picks.length && picks[picks.length - 1] !== 'ABCD'[q.a]) {
          errors.push(`${qtag}: steps say 選(${picks[picks.length - 1]}) but a=${q.a} (${'ABCD'[q.a]})`);
        }
      }
      if (Array.isArray(q.d) && Number.isInteger(q.a)) {
        q.d.forEach((s, j) => {
          if (/^正確/.test(String(s).trim()) && j !== q.a) {
            errors.push(`${qtag}: d[${j}] starts with 正確 but a=${q.a}`);
          }
        });
        if (q.d[q.a] && !/^正確/.test(String(q.d[q.a]).trim())) {
          errors.push(`${qtag}: d[${q.a}] must start with 正確`);
        }
      }
      const skey = norm(q.q + (q.o || []).join('|'));
      if (existingStems.has(skey)) errors.push(`${qtag}: duplicate stem with ${existingStems.get(skey)}`);
      if (newStems.has(skey)) errors.push(`${qtag}: duplicate stem with ${newStems.get(skey)}`);
      newStems.set(skey, qtag);
    });
    if (srcCounts['段考'] < 2) errors.push(`${tag}: need >= 2 段考 drills (got ${srcCounts['段考']})`);
    if (srcCounts['會考頂標'] < 2) errors.push(`${tag}: need >= 2 會考頂標 drills (got ${srcCounts['會考頂標']})`);
    if (srcCounts['會考'] < 1) errors.push(`${tag}: need >= 1 會考 drill (got ${srcCounts['會考']})`);
  }

  // Forbidden boilerplate check
  const rawBlob = JSON.stringify(m);
  for (const bad of FORBIDDEN_PHRASES) {
    if (rawBlob.includes(bad)) {
      errors.push(`${tag}: contains forbidden boilerplate phrase "${bad}"`);
    }
  }

  // Exact unique new teaching char check against 2026-12-01 baseline
  const newTextItems = [
    m.joyfulStory,
    m.memoryHook,
    ...(m.publisherTranslation || []).flatMap(r => [r[1], r[2]]),
    ...(m.midtermFinalLadder || []).flatMap(lv => [lv.pattern, lv.sop, lv.check3s]),
    ...(td ? [td.targetExam, td.bridgeConcept, td.workedProblem, ...(td.expertSteps || []), td.speedHack] : []),
    ...(m.lightningChecks || []).flatMap(lc => [lc.stmt, lc.explain]),
    ...(m.flipCards || []).flatMap(fc => [fc.front, fc.backRule, fc.backExample, fc.examAlert]),
    ...(m.extraPatch || []).flat(),
    ...(m.drills || []).flatMap(q => [q.q, ...(q.o || []), ...(q.x || []), ...(q.d || []), ...(q.v || [])])
  ].filter(Boolean);

  const uniqueNewItems = [...new Set(newTextItems.map(norm))];
  const addedChars = countChars(uniqueNewItems.join(''));
  const baseChars = baselineById[u.id] || 25000;
  const pct = Number((addedChars / baseChars * 100).toFixed(2));
  const minNeeded = Math.ceil(baseChars * 0.25);

  if (addedChars < minNeeded) {
    errors.push(`${tag}: unique new teaching chars ${addedChars} < 25% target ${minNeeded} (${pct}% of ${baseChars}, short by ${minNeeded - addedChars} chars)`);
  }

  unitReports.push({ id: u.id, baseChars, addedChars, pct, drills: m.drills?.length || 0 });

  // Store clean UI payload (drills themselves are compiled into dist/exam-drills-data.js to avoid duplicating data across bundles!)
  outData[u.id] = {
    joyfulStory: m.joyfulStory,
    memoryHook: m.memoryHook,
    publisherTranslation: m.publisherTranslation,
    midtermFinalLadder: m.midtermFinalLadder,
    tveTopTierDeepDive: m.tveTopTierDeepDive,
    lightningChecks: m.lightningChecks,
    flipCards: m.flipCards
  };
}

if (errors.length) {
  console.error(`❌ Validation failed (${errors.length} errors):`);
  console.error(errors.slice(0, 60).join('\n'));
  process.exit(1);
}

const totalBase = unitReports.reduce((s, r) => s + r.baseChars, 0);
const totalAdded = unitReports.reduce((s, r) => s + r.addedChars, 0);
const totalDrills = unitReports.reduce((s, r) => s + r.drills, 0);
const minPct = unitReports.length ? Math.min(...unitReports.map(r => r.pct)) : 0;
const avgPct = totalBase ? Number((totalAdded / totalBase * 100).toFixed(2)) : 0;

if (!singleBatchPath && !allowPartial) {
  const banner = `// AUTO-GENERATED by scripts/build-mastery-2026.mjs — do not edit by hand.\n// 全站深度教學升級：188 單元快樂故事口訣、四維跨版本術語差異矩陣、段考三階拿分攻略、國中教育會考 A++ 頂標精講案例、30秒真假雷區快篩與翻翻卡。\n`;
  fs.writeFileSync('dist/mastery-2026-data.js', `${banner}export const mastery2026Data = ${JSON.stringify(outData)};\n`);
}

console.log(`✅ Mastery-2026 validated ${unitReports.length} unit(s): +${totalAdded.toLocaleString()} unique chars (+${avgPct}% avg, min unit +${minPct}%), +${totalDrills} new drills.`);
