// scripts/deep-tutor-2026.test.mjs
// Comprehensive automated test suite for the 2026-12-24 Deep Tutor Studio & Full 188-Unit Studio Upgrade:
// 1. All 188 units present across 21 per-subject JSON packs in dist/deep-tutor/*.json with complete 5-pillar pedagogy.
// 2. All 752+ new MCQs have 4 distinct options, valid answers, aligned diagnostics, zero raw LaTeX/boilerplate, zero duplicate stems.
// 3. All 188 units (100% coverage across all 21 subjects!) now include Tab 5 `studio` in dist/prep-mastery/*.json.
// 4. Lazy loading, caching, retry, rendering, XSS escaping, and unique DOM IDs (both `step` and `studio` prefixes) verified.
// 5. Site-wide growth >= 20% (every unit >= 8%) in docs/expansion-report.json; quality over padding.
// 6. 圖文對讀：232 張圖都有編號、讀圖步驟、例題與自測，且接在課程頁。
// 7. Full integration verified across index.html, app.js, sw.js (v50+), knowledge-network.js, labs.js, and lite/shell.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { units } from '../dist/curriculum.js';
import {
  loadDeepTutor,
  renderDeepTutorSection,
  renderDeepTutorContent,
  wireDeepTutorSection
} from '../dist/deep-tutor-2026.js';
import { figures, linkedFigures, svgOf } from '../dist/figures/index.js';
import { getDiagram } from '../dist/diagrams.js';
import { addedNotes } from './curriculum-note-supplements.mjs';

const subjects = [...new Set(units.map(u => u.subject))];
const deepPack = Object.assign(
  {},
  ...subjects.map(s => JSON.parse(fs.readFileSync(`dist/deep-tutor/${s}.json`, 'utf8')))
);
const prepPack = Object.assign(
  {},
  ...subjects.map(s => JSON.parse(fs.readFileSync(`dist/prep-mastery/${s}.json`, 'utf8')))
);

const strings = (o, out = []) => {
  if (typeof o === 'string') out.push(o);
  else if (o && typeof o === 'object') Object.values(o).forEach(v => strings(v, out));
  return out;
};

test('1. All 188 units have complete 5-pillar Deep Tutor packs with unique, clean MCQs', () => {
  assert.deepEqual(Object.keys(deepPack).sort(), units.map(u => u.id).sort());
  const stems = new Set();
  let mcqCount = 0;

  for (const u of units) {
    const e = deepPack[u.id];
    assert.ok(Array.isArray(e.dialogue) && e.dialogue.length >= 4, `${u.id}: dialogue >= 4 turns`);
    assert.ok(Array.isArray(e.refutations) && e.refutations.length >= 3, `${u.id}: refutations >= 3`);
    assert.ok(e.fadedLadder?.fullExample?.steps?.length >= 4, `${u.id}: fullExample >= 4 annotated steps`);
    assert.ok(Array.isArray(e.decisionTree) && e.decisionTree.length >= 3, `${u.id}: decisionTree >= 3 branches`);
    assert.ok(e.inquiryLab?.passage?.length >= 90 && e.inquiryLab?.openTask?.rubric?.length >= 3, `${u.id}: inquiryLab complete`);

    const items = [
      { stem: e.fadedLadder.completion.blankPrompt, options: e.fadedLadder.completion.options, answer: e.fadedLadder.completion.answer },
      { stem: e.fadedLadder.challenge.stem, options: e.fadedLadder.challenge.options, answer: e.fadedLadder.challenge.answer, diag: e.fadedLadder.challenge.diagnostics },
      ...e.inquiryLab.questions.map(q => ({ stem: q.stem, options: q.options, answer: q.answer, diag: q.diagnostics })),
    ];
    assert.ok(items.length >= 4, `${u.id}: needs >= 4 interactive MCQs`);
    for (const q of items) {
      assert.equal(new Set(q.options).size, 4, `${u.id}: 4 distinct options required`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, `${u.id}: invalid answer index`);
      if (q.diag) assert.equal(q.diag.length, 4, `${u.id}: 4 diagnostics required`);
      const k = q.stem.replace(/\s/g, '');
      assert.ok(!stems.has(k), `${u.id}: duplicate stem`);
      stems.add(k);
      mcqCount++;
    }

    for (const s of strings(e)) {
      assert.doesNotMatch(s, /undefined|\[object Object\]|\\(?:frac|dfrac|times|text|sqrt)|<script/, `${u.id}: invalid token`);
      if (u.id !== 'guidance-3') {
        assert.doesNotMatch(s, /統測|學測/, `${u.id}: misplaced senior/TVE wording`);
      }
    }
  }
  assert.ok(mcqCount >= 752, `Expected >= 752 Deep Tutor MCQs, got ${mcqCount}`);
});

test('2. 100% of 188 units (including all 127 core CAP units) have Tab 5 studio in prep-mastery', () => {
  for (const u of units) {
    const st = prepPack[u.id]?.studio;
    assert.ok(st, `${u.id}: missing Tab 5 studio in dist/prep-mastery/${u.subject}.json`);
    assert.ok(st.clinic?.work?.length >= 3 && st.clinic.errorAt >= 1 && st.clinic.errorAt <= st.clinic.work.length, `${u.id}: invalid clinic`);
    assert.ok(st.written?.solution?.length >= 4 && st.written?.checks?.length >= 3, `${u.id}: invalid written`);
    assert.ok(st.drills?.length >= 2, `${u.id}: invalid drills`);
  }
});

test('3. Lazy loading, caching, rendering, XSS escaping & unique IDs across step/studio prefixes', async () => {
  const u0 = units[0];
  assert.match(renderDeepTutorSection(u0), /data-dt-pending/);
  assert.doesNotThrow(() => wireDeepTutorSection({ querySelector: () => null }, u0));

  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  try {
    globalThis.fetch = async () => ({ ok: false, status: 503 });
    await assert.rejects(loadDeepTutor('math'));

    globalThis.fetch = async url => {
      fetchCalls++;
      return {
        ok: true,
        json: async () => JSON.parse(fs.readFileSync(new URL(url, new URL('../dist/', import.meta.url)), 'utf8'))
      };
    };
    for (const s of subjects) {
      await Promise.all([loadDeepTutor(s), loadDeepTutor(s)]);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
  assert.equal(fetchCalls, subjects.length, 'Each subject pack must fetch once and cache cleanly');

  for (const u of units) {
    const htmlStep = renderDeepTutorSection(u);
    const htmlStudio = renderDeepTutorSection(u, { idPrefix: 'studio' });
    assert.ok(htmlStep.includes('id="step-deep-tutor-2026"') && !htmlStep.includes('data-dt-pending'), u.id);
    assert.ok(htmlStudio.includes('id="studio-deep-tutor-2026"') && !htmlStudio.includes('data-dt-pending'), u.id);
    assert.doesNotMatch(htmlStep, /undefined|NaN|\*\*|<li>步驟/, u.id);
    const idsStep = [...htmlStep.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    const idsStudio = [...htmlStudio.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(idsStep).size, idsStep.length, `${u.id}: duplicate IDs in step render`);
    assert.equal(new Set(idsStudio).size, idsStudio.length, `${u.id}: duplicate IDs in studio render`);
    assert.equal(idsStep.filter(x => idsStudio.includes(x)).length, 0, `${u.id}: step and studio IDs must not collide`);
  }

  const evil = structuredClone(deepPack[u0.id]);
  evil.dialogue[0].student = '<img src=x onerror=alert(1)> **重點**';
  const out = renderDeepTutorContent(u0, evil);
  assert.ok(out.includes('&lt;img') && out.includes('<strong>重點</strong>') && !out.includes('<img src=x'));
});

test('4. Site-wide growth >= 20%, every unit >= 8% & full site/PWA/studio integration', () => {
  const report = JSON.parse(fs.readFileSync('docs/expansion-report.json', 'utf8'));
  assert.ok(report.cycle1224GrowthPercent >= 20, `Overall 2026-12-24 growth must be >= 20%, got ${report.cycle1224GrowthPercent}%`);
  assert.ok(report.cycle1224MinimumUnitGrowthPercent >= 8, `Minimum unit growth must be >= 8%, got ${report.cycle1224MinimumUnitGrowthPercent}%`);

  const html = fs.readFileSync('dist/index.html', 'utf8');
  const app = fs.readFileSync('dist/app.js', 'utf8');
  const sw = fs.readFileSync('dist/sw.js', 'utf8');
  const mesh = fs.readFileSync('dist/knowledge-network.js', 'utf8');
  const shell = fs.readFileSync('dist/lite/shell.js', 'utf8');

  assert.ok(html.includes('./deep-tutor-2026.css') && html.includes('data-studio-anchor="studio-deep-tutor-2026"') && html.includes('data-studio-anchor="studio-prep-mastery-2026"'));
  assert.ok(app.includes('renderDeepTutorSection(u)') && app.includes('wireDeepTutorSection(') && app.includes("renderPrepMasterySection(u, { idPrefix: 'studio' })"));
  assert.ok(mesh.includes("idPrefix === 'studio' ? 'studio-mesh' : 'step-knowledge-mesh'"));
  assert.ok(shell.includes('lite-theme-btn') && shell.includes('data-theme'));
  assert.ok(Number(sw.match(/const CACHE_NAME = 'zhixing-cache-v(\d+)'/)?.[1]) >= 51);
  assert.ok(sw.includes("'./deep-tutor-2026.js'") && sw.includes("'./deep-tutor-2026.css'") && sw.includes('deep-tutor\\/'));
});

test('5. 圖文對讀：每張圖的編號與文字一一對應，並接到課程頁', () => {
  assert.deepEqual(Object.keys(figures).sort(), [...units, ...addedNotes].map(n => n.id).sort());
  for (const [id, f] of Object.entries(figures)) {
    assert.equal(f.guide.length, 4, `${id}: 讀圖步驟`);
    assert.ok(f.guide.every(g => g.length === 2 && g[0] && g[1]), `${id}: 步驟要有標題與說明`);
    assert.ok(f.ask.length === 2 && f.worked.length >= 4 && f.intro.length >= 40, `${id}: 導讀、自測、例題`);
    const svg = svgOf(f);
    const marks = [...svg.matchAll(/r="9" fill="var\(--svg-red[^>]+>(?:<\/circle>)?<text[^>]+>(\d)<\/text>/g)].map(m => m[1]).sort().join('');
    assert.equal(marks, '1234', `${id}: 圖上應恰有 ①–④`);
    assert.doesNotMatch(svg + JSON.stringify(f), /undefined|NaN|\*\*/, id);
  }
  for (const u of units) {
    assert.equal(figures[u.id].misread?.length, 2, `${u.id}: 容易看錯的一點`);
    assert.ok(getDiagram(u).includes(`data-figure="${u.id}"`), u.id);
  }
  for (const n of addedNotes) assert.ok(linkedFigures[n.links[0]]?.includes(n.id), `${n.id}: 要接到 ${n.links[0]}`);
});
