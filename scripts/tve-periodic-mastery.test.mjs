import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { units } from '../dist/curriculum.js';
import { TVE_CLUSTERS, tvePeriodicUnitData } from '../dist/tve-periodic-data.js';
import {
  renderTveCommandHub,
  renderHomeTvePeriodicBanner,
  renderLessonTvePeriodicSection,
  renderTvePanoramaInfograph,
  buildGamifiedSprintPool,
  computeCapSimSummary
} from '../dist/tve-periodic-mastery.js';
import { examDrills } from '../dist/exam-drills-data.js';
import { renderExamDrills } from '../dist/exam-drills.js';
import { explicitKnowledgePoints } from '../dist/explicit-knowledge-points.js';

const VALID_PERIODIC_WINDOWS = new Set([
  '7-1-1', '7-1-2', '7-1-3', '7-2-1', '7-2-2', '7-2-3',
  '8-1-1', '8-1-2', '8-1-3', '8-2-1', '8-2-2', '8-2-3',
  '9-1-1', '9-1-2', '9-1-3', '9-2-1', '9-2-2'
]);

test('CAP_MASTERY_ZONES (TVE_CLUSTERS) and capPeriodicUnitData cover all 188 units with complete dual-track schema', () => {
  assert.equal(TVE_CLUSTERS.length, 8, 'Must define 8 flagship CAP & 108-curriculum mastery zones');
  const clusterIds = new Set(TVE_CLUSTERS.map(c => c.id));
  assert.equal(clusterIds.size, 8);

  assert.equal(Object.keys(tvePeriodicUnitData).length, 188, 'All 188 units must exist in tvePeriodicUnitData');

  const challengeStems = new Set();
  for (const u of units) {
    const d = tvePeriodicUnitData[u.id];
    assert.ok(d, `Missing tvePeriodicUnitData for ${u.id}`);
    assert.ok(d.periodicWindow && VALID_PERIODIC_WINDOWS.has(d.periodicWindow.examId), `Invalid periodicWindow for ${u.id}`);
    assert.ok(d.tveBridge && clusterIds.has(d.tveBridge.clusterId), `Unknown clusterId for ${u.id}`);
    assert.ok(d.tveBridge.tveSubject && d.tveBridge.tveSubject.length >= 4, `${u.id}: missing tveSubject`);
    assert.ok(d.tveBridge.vhsBridge && d.tveBridge.vhsBridge.length >= 15, `${u.id}: vhsBridge too short`);
    assert.ok(d.tveBridge.topTierKey && d.tveBridge.topTierKey.length >= 15, `${u.id}: topTierKey too short`);

    assert.equal(d.publisherDeepMatrix.length, 4, `${u.id}: must compare all 4 textbook edition groups`);
    for (const row of d.publisherDeepMatrix) {
      assert.ok(row.edition && row.focus && row.examTip, `${u.id}: empty field in publisherDeepMatrix`);
    }

    assert.equal(d.allocationChart.bars.length, 3, `${u.id}: must include 3 study allocation bars`);
    const sumPct = d.allocationChart.bars.reduce((acc, item) => acc + item.pct, 0);
    assert.equal(sumPct, 100, `${u.id}: allocationChart percentages must sum to 100, got ${sumPct}`);

    assert.equal(d.preExamChecklist.length, 4, `${u.id}: must include 4-item pre-exam checklist`);

    const ch = d.challenge;
    assert.ok(ch && ch.stem && ch.stem.length >= 20, `${u.id}: challenge stem missing or too short`);
    assert.ok(!challengeStems.has(ch.stem), `${u.id}: duplicate TVE challenge stem`);
    challengeStems.add(ch.stem);
    assert.equal(ch.options.length, 4, `${u.id}: challenge must have 4 options`);
    assert.ok(Number.isInteger(ch.answer) && ch.answer >= 0 && ch.answer < 4, `${u.id}: invalid answer index`);
    assert.ok(ch.steps.length >= 4, `${u.id}: challenge must have >= 4 solution steps`);
    assert.equal(ch.diagnostics.length, 4, `${u.id}: challenge must have 4 option diagnostics`);
  }
});

test('CAP Command Hub, 36-pt Simulator, Sprint Pool, Home Banner, and all 188 Lesson Sections render cleanly without 統測誤植', () => {
  const infoSvg = renderTvePanoramaInfograph();
  assert.ok(infoSvg.includes('<svg') && infoSvg.includes('viewBox='), 'Panoramic SVG infographic must render');
  assert.ok(infoSvg.includes('國中教育會考 5A++') && !infoSvg.includes('統測'), 'Panoramic SVG must target 國中教育會考 5A++');

  const bannerHtml = renderHomeTvePeriodicBanner();
  assert.ok(bannerHtml.includes('#/cap-hub') && bannerHtml.includes('#/periodic-exams'));
  assert.ok(!bannerHtml.includes('統測') && !bannerHtml.includes('undefined') && !bannerHtml.includes('NaN'));

  const hubHtml = renderTveCommandHub();
  assert.ok(hubHtml.includes('class="tve-hub-page"'));
  assert.ok(hubHtml.includes('id="tve-live-arena"'));
  assert.ok(hubHtml.includes('會考') && hubHtml.includes('36.0 分') && !hubHtml.includes('統測') && !hubHtml.includes('700 分'));
  assert.ok(!hubHtml.includes('undefined') && !hubHtml.includes('NaN') && !hubHtml.includes('[object Object]'));

  const simPerfect = computeCapSimSummary({ ch: 7, en: 7, ma: 7, so: 7, sc: 7, wr: 6 });
  assert.equal(simPerfect.total, 36);
  assert.ok(simPerfect.levelBadge.includes('5A++'));
  const simFallback = computeCapSimSummary({ ch: 86, en: 88, ma: 92, p1: 90, p2: 92 });
  assert.ok(simFallback.total > 0 && simFallback.total <= 36, 'Legacy 700-pt scores must sanitize safely to 36-pt CAP scores');

  const periodicPool = buildGamifiedSprintPool({ mode: 'periodic', examId: '8-1-2', count: 6 });
  assert.equal(periodicPool.length, 6);
  const clusterPool = buildGamifiedSprintPool({ mode: 'cluster', clusterId: 'sci-phy-chem', count: 8 });
  assert.equal(clusterPool.length, 8);

  for (const u of units) {
    const html = renderLessonTvePeriodicSection(u);
    assert.ok(html.includes('id="step-tve-periodic"'), `${u.id}: missing #step-tve-periodic`);
    assert.ok(html.includes('tve-pub-table'), `${u.id}: missing publisher matrix table`);
    assert.ok(html.includes('tve-bar-row'), `${u.id}: missing study allocation chart`);
    assert.ok(html.includes('data-tve-opt='), `${u.id}: missing interactive dual-track challenge`);
    assert.ok(!html.includes('統測'), `${u.id}: lesson CAP/periodic section must not contain 統測`);
    assert.ok(!html.includes('undefined') && !html.includes('NaN') && !html.includes('[object Object]'), `${u.id}: unexpected render token`);
  }
});

test('Exam Drills cover all 188 units with >= 2,290 questions and gamified HUD controls', () => {
  const unitKeys = Object.keys(examDrills);
  assert.equal(unitKeys.length, 188, 'All 188 units must have examDrills');

  let totalQuestions = 0;
  for (const u of units) {
    const d = examDrills[u.id];
    assert.ok(d && Array.isArray(d.qs) && d.qs.length >= 5, `${u.id}: must have >= 5 drill questions`);
    totalQuestions += d.qs.length;
    const html = renderExamDrills(u, new Map());
    assert.ok(html.includes('data-drill-combo'), `${u.id}: missing gamified combo HUD`);
    assert.ok(html.includes('data-drill-xp'), `${u.id}: missing gamified XP HUD`);
    assert.ok(html.includes('data-drill-dots'), `${u.id}: missing question jump dots`);
    assert.ok(html.includes('data-drill-5050'), `${u.id}: missing 50/50 hint elimination button`);
    assert.ok(!html.includes('undefined'), `${u.id}: renderExamDrills emitted undefined`);
  }
  assert.ok(totalQuestions >= 2290, `Expected >= 2,290 exam drill questions, got ${totalQuestions}`);
});

test('564 Explicit Knowledge Points feature dark-mode-adaptive multi-schema SVG infographs', () => {
  let count = 0;
  const badges = new Set();
  for (const u of units) {
    const kps = explicitKnowledgePoints[u.id];
    assert.ok(Array.isArray(kps) && kps.length === 3, `${u.id}: expected 3 explicit KPs`);
    for (const kp of kps) {
      count++;
      const svg = kp.infograph?.svg || '';
      assert.ok(svg.includes('var(--svg-'), `${kp.id}: SVG must use theme-adaptive CSS variables`);
      assert.ok(svg.includes('class="kp-svg-infograph"'), `${kp.id}: SVG must have kp-svg-infograph class`);
      if (svg.includes('KP #1')) badges.add('1');
      if (svg.includes('KP #2')) badges.add('2');
      if (svg.includes('KP #3')) badges.add('3');
    }
  }
  assert.equal(count, 564);
  assert.deepEqual([...badges].sort(), ['1', '2', '3'], 'Must provide 3 distinct visual infographic schemas across KP #1/#2/#3');
});

test('Per-unit >= 20% content expansion, 4-theme CSS palette, RWD breakpoints, and SW v41 are wired', () => {
  const report = JSON.parse(fs.readFileSync('docs/expansion-report.json', 'utf8'));
  assert.equal(report.cycle1127UnitsAtTarget, 188, 'All 188 units must individually meet >= 20% expansion');
  assert.ok(report.cycle1127MinimumUnitGrowthPercent >= 20, `Minimum unit growth must be >= 20%, got ${report.cycle1127MinimumUnitGrowthPercent}%`);
  assert.ok(report.cycle1127GrowthPercent >= 30, `Overall cycle growth expected >= 30%, got ${report.cycle1127GrowthPercent}%`);

  const css = fs.readFileSync('dist/tve-mastery.css', 'utf8');
  for (const theme of ['[data-theme="paper"]', '[data-theme="dark"]', '[data-theme="day"]']) {
    assert.ok(css.includes(theme), `tve-mastery.css must define tokens for ${theme}`);
  }
  for (const mq of ['max-width: 640px', 'min-width: 641px', 'orientation: landscape', 'min-width: 1440px']) {
    assert.ok(css.includes(mq), `tve-mastery.css must include responsive breakpoint ${mq}`);
  }

  const indexHtml = fs.readFileSync('dist/index.html', 'utf8');
  assert.ok(indexHtml.includes('./tve-mastery.css'), 'index.html must load ./tve-mastery.css');
  assert.ok(indexHtml.includes('href="#/cap-hub"') && indexHtml.includes('會考頂標·段考總部'), 'index.html must expose #/cap-hub 會考頂標·段考總部 navigation');
  assert.ok(!indexHtml.includes('統測'), 'index.html must not contain 統測');

  const sw = fs.readFileSync('dist/sw.js', 'utf8');
  assert.ok(sw.includes('./tve-mastery.css') && sw.includes('./tve-periodic-mastery.js') && sw.includes('./tve-periodic-data.js'));
});
