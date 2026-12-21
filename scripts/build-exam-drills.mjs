// scripts/build-exam-drills.mjs
// 段考×會考題型實戰補強（2026-11-27 cycle）
// 1. 讀取 scripts/exam-drill-sources/*.mjs 的原創題目與題型分析
// 2. 嚴格驗證結構（4 選項、答案索引、≥4 步詳解、逐項剖析、段考/會考雙軌）
// 3. 「知識點回推」：每題標註的必備知識點 k[]，必須能在該單元頁面既有內容
//    （觀念精講／補充講義／典範例題／會考題型）或本節補強 patch 中找到，否則建置失敗。
// 4. 輸出 dist/exam-drills-data.js（含每個知識點在頁面中的位置）

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { units } from '../dist/curriculum.js';
import { teachingFor } from '../dist/teaching.js';
import { workedCases } from '../dist/worked-cases.js';
import { examTypesData } from '../dist/exam-types-data.js';
import { supplements } from '../dist/supplements.js';

const SRC_DIR = 'scripts/exam-drill-sources';
const MASTERY_DIR = 'scripts/mastery-2026-sources';
const files = fs.readdirSync(SRC_DIR).filter(f => f.endsWith('.mjs')).sort();
const all = {};
for (const f of files) {
  const mod = await import(pathToFileURL(path.resolve(SRC_DIR, f)).href);
  for (const [id, v] of Object.entries(mod.default)) {
    if (all[id]) {
      // 同一單元可分檔補充（top-up）：合併題型、補強與題目
      all[id] = { focus: all[id].focus || v.focus, types: [...(all[id].types || []), ...(v.types || [])], patch: [...(all[id].patch || []), ...(v.patch || [])], qs: [...(all[id].qs || []), ...(v.qs || [])] };
    } else all[id] = { ...v, types: [...(v.types || [])], patch: [...(v.patch || [])], qs: [...(v.qs || [])] };
  }
}
if (fs.existsSync(MASTERY_DIR)) {
  const mFiles = fs.readdirSync(MASTERY_DIR).filter(f => f.endsWith('.json')).sort();
  for (const mf of mFiles) {
    const parsed = JSON.parse(fs.readFileSync(path.join(MASTERY_DIR, mf), 'utf8'));
    for (const [id, mv] of Object.entries(parsed)) {
      if (!all[id]) continue;
      if (Array.isArray(mv.extraPatch)) all[id].patch.push(...mv.extraPatch);
      if (Array.isArray(mv.drills)) {
        all[id].qs.push(...mv.drills.map(q => ({ ...q, _source: 'mastery-2026' })));
      }
    }
  }
}

const norm = s => String(s).replace(/\s/g, '');
const errors = [];
const stems = new Map();
const out = {};

for (const u of units) {
  const d = all[u.id];
  if (!d) { errors.push(`${u.id}: missing drill data`); continue; }
  const sections = [
    ['觀念精講（STAGE 01）', [u.concept, u.example, u.pitfall, u.task, ...teachingFor(u).rows.flat(), ...u.questions.flatMap(q => [q.prompt, ...q.options, q.explanation, q.hint])].join('｜')],
    ['深度補充講義（STAGE 02）', supplements[u.id] ? JSON.stringify(supplements[u.id]) : ''],
    ['典範例題（STAGE 03）', workedCases[u.id] ? JSON.stringify(workedCases[u.id]) : ''],
    ['會考題型與演練（🎯）', examTypesData[u.id] ? JSON.stringify(examTypesData[u.id]) : ''],
    ['本節知識點補強', (d.patch || []).flat().join('｜')]
  ].map(([n, t]) => [n, norm(t)]);

  if (!d.focus || d.focus.length < 20) errors.push(`${u.id}: focus too short`);
  if (!Array.isArray(d.types) || d.types.length < 4) errors.push(`${u.id}: need ≥4 analysed question types`);
  (d.types || []).forEach((t, i) => { if (!Array.isArray(t) || t.length !== 5 || t.some(x => !x || x.length < 2)) errors.push(`${u.id}: type ${i} malformed`); });
  if (!Array.isArray(d.patch) || d.patch.length < 2) errors.push(`${u.id}: need ≥2 knowledge patches`);
  if (!Array.isArray(d.qs) || d.qs.length < 5) errors.push(`${u.id}: need ≥5 drills`);
  const srcs = new Set((d.qs || []).map(q => q.s));
  if (!srcs.has('段考') || !srcs.has('會考')) errors.push(`${u.id}: drills must cover both 段考 and 會考 styles`);

  const qs = (d.qs || []).map((q, i) => {
    const tag = `${u.id} q${i + 1}`;
    if (!['段考', '會考', '會考頂標'].includes(q.s)) errors.push(`${tag}: s must be 段考/會考/會考頂標`);
    if (!q.t || !q.q || q.q.length < 8) errors.push(`${tag}: stem/type missing`);
    if (!Array.isArray(q.o) || q.o.length !== 4 || new Set(q.o).size !== 4) errors.push(`${tag}: need 4 distinct options`);
    if (!Number.isInteger(q.a) || q.a < 0 || q.a > 3) errors.push(`${tag}: bad answer index`);
    if (!Array.isArray(q.x) || q.x.length < 4 || q.x.some(s => norm(s).length < 3)) errors.push(`${tag}: need ≥4 meaningful solution steps`);
    if (!Array.isArray(q.d) || q.d.length !== 4 || q.d.some(s => norm(s).length < 2)) errors.push(`${tag}: need 4 option analyses`);
    if (!Array.isArray(q.k) || q.k.length < 1) errors.push(`${tag}: need knowledge keywords`);
    if (q.v && (!Array.isArray(q.v) || q.v.length !== 2 || q.v.some(s => !s || norm(s).length < 2))) errors.push(`${tag}: variant must be [prompt, answer]`);
    // 一致性：詳解中「選 (X)」與逐項剖析中的「正確」必須指向同一個答案
    if (Array.isArray(q.x) && Number.isInteger(q.a)) {
      const picks = [...q.x.join('').matchAll(/選\s*\(([A-D])\)/g)].map(m => m[1]);
      if (picks.length && picks[picks.length - 1] !== 'ABCD'[q.a]) errors.push(`${tag}: steps say 選 (${picks[picks.length - 1]}) but answer is ${'ABCD'[q.a]}`);
    }
    if (Array.isArray(q.d)) {
      q.d.forEach((s, j) => { if (/^正確/.test(s) && j !== q.a) errors.push(`${tag}: analysis marks option ${'ABCD'[j]} 正確 but answer is ${'ABCD'[q.a]}`); });
      if (Number.isInteger(q.a) && q.d[q.a] && !/^正確/.test(q.d[q.a])) errors.push(`${tag}: analysis of the right option must start with 正確`);
    }
    const key = norm(q.q + (q.o || []).join('|'));
    if (stems.has(key)) errors.push(`${tag}: duplicate stem with ${stems.get(key)}`);
    stems.set(key, tag);
    const loc = (q.k || []).map(k => {
      const nk = norm(k);
      const hit = sections.find(([, t]) => t.includes(nk));
      if (!hit) errors.push(`${tag}: knowledge point「${k}」not found in lesson page → add to patch`);
      return [k, hit ? hit[0] : ''];
    });
    return { ...q, loc };
  });
  out[u.id] = { focus: d.focus, types: d.types, patch: d.patch, qs };
}
for (const id of Object.keys(all)) if (!units.find(u => u.id === id)) errors.push(`Unknown unit id ${id}`);

const partial = process.argv.includes('--partial');
if (partial) {
  const real = errors.filter(e => !e.endsWith('missing drill data'));
  if (real.length) { console.error(real.join('\n')); process.exit(1); }
  for (const id of Object.keys(out)) if (!all[id]) delete out[id];
} else if (errors.length) {
  console.error(errors.slice(0, 80).join('\n'));
  console.error(`\n${errors.length} error(s).`);
  process.exit(1);
}

const total = Object.values(out).reduce((n, d) => n + d.qs.length, 0);
const banner = `// AUTO-GENERATED by scripts/build-exam-drills.mjs — do not edit by hand.\n// 段考×會考題型實戰補強：${Object.keys(out).length} 單元、${total} 道原創題（附逐步詳解、逐項剖析與知識點回推位置）。\n`;
fs.writeFileSync('dist/exam-drills-data.js', `${banner}export const examDrills = ${JSON.stringify(out)};\n`);
console.log(`exam drills built: ${Object.keys(out).length} units, ${total} questions`);
