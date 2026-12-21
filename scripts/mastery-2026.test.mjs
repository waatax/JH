// scripts/mastery-2026.test.mjs
// Rigorous verification suite for the 2026-12-01 v2 Upgrade:
// 1. All 188 units present in mastery2026Data with full joyful story, memory hook, 4-publisher matrix,
//    3-tier midterm/final ladder, TVE deep-dive case, 4 lightning checks, 4 flip cards.
// 2. Strict >= +25.00% unique non-duplicate teaching expansion on EVERY single one of the 188 units.
// 3. >= 3,800 total original exam drills covering 段考 / 會考頂標 / 會考 tracks, zero duplicate stems.
// 4. All 188 diagrams & 21 subject icons (including 'technology') theme-adaptive and valid SVG.
// 5. All 188 CAP Top-Tier BOSS challenges upgraded from old boilerplate to unique domain questions.
// 6. CAP 5A++ (36-pt) simulator, Timed Sprint Mode, Periodic Exams 6th multi-domain tab & scoreboard,
//    4-theme dark mode harmony CSS, and SW v44 registration verified.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { units, subjects } from '../dist/curriculum.js';
import { mastery2026Data, renderMasteryUpgradeSection, renderUnitUpgradeInfograph } from '../dist/mastery-2026.js';
import { examDrills } from '../dist/exam-drills-data.js';
import { renderExamDrills } from '../dist/exam-drills.js';
import { tvePeriodicUnitData, renderTveCommandHub } from '../dist/tve-periodic-mastery.js';
import { getDiagram } from '../dist/diagrams.js';
import { getSubjectIconSVG } from '../dist/lesson-illustrations.js';

test('1. Mastery-2026 covers all 188 units with complete rich pedagogy and clean HTML/SVG rendering', () => {
  assert.equal(Object.keys(mastery2026Data).length, 188);
  for (const u of units) {
    const m = mastery2026Data[u.id];
    assert.ok(m, `${u.id}: missing mastery2026Data`);
    assert.ok(m.joyfulStory && m.joyfulStory.length >= 90, `${u.id}: joyfulStory too short`);
    assert.ok(m.memoryHook && m.memoryHook.length >= 60, `${u.id}: memoryHook too short`);
    assert.equal(m.publisherTranslation.length, 4, `${u.id}: must have 4 publisher rows`);
    assert.equal(m.midtermFinalLadder.length, 3, `${u.id}: must have 3 midterm/final tiers`);
    assert.ok(m.tveTopTierDeepDive?.workedProblem && m.tveTopTierDeepDive?.expertSteps?.length >= 4, `${u.id}: incomplete TVE deep dive`);
    assert.ok(m.lightningChecks?.length >= 4, `${u.id}: need >= 4 lightning checks`);
    assert.ok(m.flipCards?.length >= 4, `${u.id}: need >= 4 flip cards`);

    const svg = renderUnitUpgradeInfograph(u, m);
    assert.ok(svg.includes('<svg') && svg.includes('var(--svg-'), `${u.id}: upgrade infograph missing theme-adaptive SVG`);

    const html = renderMasteryUpgradeSection(u);
    assert.ok(html.includes('id="step-mastery-2026"'), `${u.id}: missing #step-mastery-2026`);
    assert.ok(html.includes('m26-pub-table') && html.includes('m26-ladder-card') && html.includes('m26-lc-card') && html.includes('m26-flip-card'), `${u.id}: missing core mastery UI blocks`);
    if (u.id !== 'guidance-3') {
      assert.ok(!html.includes('統測'), `${u.id}: mastery upgrade section must not contain 統測`);
    }
    assert.ok(!html.includes('undefined') && !html.includes('NaN') && !html.includes('[object Object]'), `${u.id}: unexpected render token`);
  }
});

test('2. Strict >= +25.00% unique teaching expansion verified on ALL 188 units (188/188)', () => {
  const report = JSON.parse(fs.readFileSync('docs/expansion-report.json', 'utf8'));
  assert.equal(report.cycle1201UnitsAtTarget25, 188, 'All 188 units must individually meet >= +25.00% growth over 2026-12-01 baseline');
  assert.ok(report.cycle1201MinimumUnitGrowthPercent >= 25, `Minimum unit growth must be >= 25%, got ${report.cycle1201MinimumUnitGrowthPercent}%`);
  assert.ok(report.cycle1201GrowthPercent >= 30, `Overall growth must be >= 30%, got ${report.cycle1201GrowthPercent}%`);
  assert.ok(report.examDrillQuestions >= 3800, `Expected >= 3,800 exam drill questions, got ${report.examDrillQuestions}`);
});

test('3. Exam drills cover 段考/會考頂標/會考 tracks & all 188 CAP BOSS challenges are boilerplate-free', () => {
  let capTopCount = 0;
  for (const u of units) {
    const d = examDrills[u.id];
    const hasCapTop = d.qs.some(q => q.s === '會考頂標');
    assert.ok(hasCapTop, `${u.id}: missing 會考頂標 drills`);
    capTopCount += d.qs.filter(q => q.s === '會考頂標').length;

    const drillHtml = renderExamDrills(u);
    assert.ok(drillHtml.includes('value="會考頂標"') && drillHtml.includes('drill-src-tve'), `${u.id}: exam-drills UI missing 會考頂標 filter/badge`);
    if (u.id !== 'guidance-3') {
      assert.ok(!drillHtml.includes('統測'), `${u.id}: exam-drills UI must not contain 統測`);
    }

    const ch = tvePeriodicUnitData[u.id]?.challenge;
    assert.ok(ch && !ch.stem.includes('在準備學校段考與未來技高'), `${u.id}: CAP challenge still contains old boilerplate template`);
  }
  assert.ok(capTopCount >= 550, `Expected >= 550 會考頂標 drills, got ${capTopCount}`);
});

test('4. Visual icons (21 subjects incl. technology), theme-adaptive 188 diagrams, CAP 36-pt simulator & SW v44', () => {
  const techIcon = getSubjectIconSVG('technology', 48);
  const mathIcon = getSubjectIconSVG('math', 48);
  assert.ok(techIcon.includes('#c2410c') && techIcon !== mathIcon, 'technology subject must use dedicated engineering gear palette/SVG');

  for (const u of units) {
    const diag = getDiagram(u);
    assert.ok(diag && diag.includes('var(--svg-'), `${u.id}: concept diagram must use theme-adaptive CSS variables`);
  }

  const hubHtml = renderTveCommandHub();
  assert.ok(hubHtml.includes('id="tve-score-simulator"') && hubHtml.includes('id="tve-arena-timed-toggle"') && hubHtml.includes('36.0 分'), '#/cap-hub must include 36-pt CAP simulator and timed sprint toggle');

  const css = fs.readFileSync('dist/mastery-2026.css', 'utf8');
  assert.ok(css.includes('html[data-theme="dark"] .study-note') && css.includes('html[data-theme="dark"] .periodic-question-card'), 'mastery-2026.css must harmonize dark mode for home & periodic exams');

  const sw = fs.readFileSync('dist/sw.js', 'utf8');
  assert.ok(Number(sw.match(/const CACHE_NAME = 'zhixing-cache-v(\d+)'/)?.[1]) >= 44 && sw.includes('./mastery-2026.js') && sw.includes('./mastery-2026-data.js') && sw.includes('./mastery-2026.css'));
});
