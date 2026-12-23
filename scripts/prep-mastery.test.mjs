// 分級例題（dist/prep-mastery/*.json）與課程頁區塊的測試
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { units } from '../dist/curriculum.js';
import { loadPrepMastery, renderPrepMasterySection, renderPrepMasteryContent, wirePrepMasterySection } from '../dist/prep-mastery-2026.js';

const subjects = [...new Set(units.map(u => u.subject))];
const pack = Object.assign({}, ...subjects.map(s => JSON.parse(fs.readFileSync(`dist/prep-mastery/${s}.json`, 'utf8'))));
const strings = (o, out = []) => {
  if (typeof o === 'string') out.push(o);
  else if (o && typeof o === 'object') Object.values(o).forEach(v => strings(v, out));
  return out;
};

test('188 課都有資料，題目選項、答案與診斷完整', () => {
  assert.deepEqual(Object.keys(pack).sort(), units.map(u => u.id).sort());
  const stems = new Set();
  let n = 0;
  for (const u of units) {
    const e = pack[u.id];
    const items = [
      { stem: e.prepBridge.preCheck.q, options: e.prepBridge.preCheck.options, answer: e.prepBridge.preCheck.answer, diag: e.prepBridge.preCheck.optionNotes },
      ...e.workedExamples.map(x => ({ stem: x.stem, options: x.options, answer: x.answer, diag: x.optionDiagnostics })),
    ];
    assert.ok(items.length >= 4, u.id);
    for (const q of items) {
      assert.equal(new Set(q.options).size, 4, u.id);
      assert.ok(q.answer >= 0 && q.answer < 4 && Number.isInteger(q.answer), u.id);
      assert.equal(q.diag.length, 4, u.id);
      assert.ok(!stems.has(q.stem), `${u.id} 題幹重複`);
      stems.add(q.stem);
      n++;
    }
    for (const s of strings(e)) assert.doesNotMatch(s, /undefined|capCount|\d{4,}(?:\.\d+)?%|\[object|\\(?:frac|times|text|sqrt)|<script/, u.id);
  }
  assert.ok(n >= 750, `題數 ${n}`);
});

test('數學與非會考科目有找錯與完整示範', () => {
  const cap = new Set(['chinese', 'english', 'biology', 'physics', 'chemistry', 'earth', 'history', 'geography', 'civics']);
  for (const u of units) {
    const st = pack[u.id].studio;
    if (cap.has(u.subject)) continue;
    assert.ok(st, u.id);
    assert.ok(st.clinic.errorAt >= 1 && st.clinic.errorAt <= st.clinic.work.length, u.id);
    assert.ok(st.written.solution.length >= 4 && st.written.checks.length >= 3 && st.drills.length >= 2, u.id);
  }
});

test('未下載時顯示外框，下載後 188 課都能輸出且已跳脫', async () => {
  const u0 = units[0];
  assert.match(renderPrepMasterySection(u0), /data-pm-pending/);
  assert.doesNotThrow(() => wirePrepMasterySection({ querySelector: () => null }, u0));
  const original = globalThis.fetch;
  let calls = 0;
  try {
    globalThis.fetch = async () => ({ ok: false, status: 503 });
    await assert.rejects(loadPrepMastery('math'));
    globalThis.fetch = async url => { calls++; return { ok: true, json: async () => JSON.parse(fs.readFileSync(new URL(url, new URL('../dist/', import.meta.url)), 'utf8')) }; };
    for (const s of subjects) await Promise.all([loadPrepMastery(s), loadPrepMastery(s)]);
  } finally { globalThis.fetch = original; }
  assert.equal(calls, subjects.length, '同科只下載一次，失敗後可重試');
  for (const u of units) {
    const html = renderPrepMasterySection(u);
    assert.ok(html.includes('id="step-prep-mastery-2026"') && !html.includes('data-pm-pending'), u.id);
    assert.doesNotMatch(html, /undefined|capCount|\d{4,}(?:\.\d+)?%|NaN|\*\*|<li>步驟/, u.id);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, u.id);
  }
  const evil = structuredClone(pack[u0.id]);
  evil.workedExamples[0].stem = '<img src=x onerror=1> **粗**';
  const out = renderPrepMasteryContent(u0, evil);
  assert.ok(out.includes('&lt;img') && out.includes('<strong>粗</strong>') && !out.includes('<img src=x'));
});

test('頁面、離線快取與增量報告已納入', () => {
  assert.match(fs.readFileSync('dist/index.html', 'utf8'), /prep-mastery-2026\.css/);
  const sw = fs.readFileSync('dist/sw.js', 'utf8');
  assert.ok(sw.includes("'./prep-mastery-2026.js'") && sw.includes('prep-mastery\\/'));
  const app = fs.readFileSync('dist/app.js', 'utf8');
  assert.ok(app.includes('renderPrepMasterySection(u)') && app.includes('wirePrepMasterySection('));
  assert.ok(JSON.parse(fs.readFileSync('docs/expansion-report.json', 'utf8')).cycle1223GrowthPercent >= 20);
});

test('短答挑戰涵蓋每課，題幹獨立且分級教學題數增加至少兩成', async () => {
  const { cases } = await import('../dist/short-answers.js');
  assert.deepEqual(Object.keys(cases).sort(), units.map(u => u.id).sort());
  const existing = Object.values(pack).flatMap(m => [m.prepBridge.preCheck.q, ...m.workedExamples.map(e => e.stem)]);
  const questions = new Set(existing.map(q => q.replace(/\s/g, '')));
  for (const u of units) {
    const parts = cases[u.id];
    assert.equal(parts.length, 3, u.id);
    const [q,h,a] = parts;
    assert.ok(q.length >= 10 && h.length >= 8 && a.length >= 25, u.id);
    const stem = q.replace(/\s/g, '');
    assert.ok(!questions.has(stem), u.id);
    questions.add(stem);
    assert.ok(renderPrepMasteryContent(u, pack[u.id]).includes('<jh-short unit="' + u.id + '">'));
  }
  assert.ok(Object.keys(cases).length >= existing.length * 0.2);
  console.log('分級教學', existing.length, '新增', units.length);
});
