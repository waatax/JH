// dist/tve-periodic-mastery.js
// Interactive UI, Infographics, Responsive Tables, Charts & Gamified Assessment Arena for:
// 1. #/cap-hub (and legacy alias #/tve) — 會考頂標（國中教育會考 5A++）× 國中每次段考・期中・期末全制霸總部
// 2. Per-Lesson (#/lesson/:id & Landscape Studio) 全版本教材對照 × 段考配分圖表 × 會考 A++ 頂標雙棲挑戰
// 3. Home Quick-Launch Banner

import { units, subjects, unitById, subjectById } from './curriculum.js';
import { TVE_CLUSTERS, CAP_MASTERY_ZONES, tvePeriodicUnitData, capPeriodicUnitData } from './tve-periodic-data.js';
import { examDrills } from './exam-drills-data.js';
import { launchConfetti } from './mastery-2026.js';

export { TVE_CLUSTERS, CAP_MASTERY_ZONES, tvePeriodicUnitData, capPeriodicUnitData };

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const STORAGE_KEY = 'zhixing_tve_periodic_v1';

const CAP_LEVEL_LABELS = {
  1: 'C（待加強 · 1 分）',
  2: 'B（基礎 · 2 分）',
  3: 'B+（基礎 · 3 分）',
  4: 'B++（基礎 · 4 分）',
  5: 'A（精熟 · 5 分）',
  6: 'A+（精熟 · 6 分）',
  7: 'A++（精熟頂標 · 7 分）'
};

const CAP_WRITING_POINTS = {
  1: 0.1,
  2: 0.2,
  3: 0.4,
  4: 0.6,
  5: 0.8,
  6: 1.0
};

function sanitizeCapSimScores(raw) {
  const isValidSubj = v => Number.isInteger(v) && v >= 1 && v <= 7;
  const isValidWr = v => Number.isInteger(v) && v >= 1 && v <= 6;
  if (
    raw &&
    isValidSubj(raw.ch) &&
    isValidSubj(raw.en) &&
    isValidSubj(raw.ma) &&
    isValidSubj(raw.so) &&
    isValidSubj(raw.sc) &&
    isValidWr(raw.wr)
  ) {
    return { ch: raw.ch, en: raw.en, ma: raw.ma, so: raw.so, sc: raw.sc, wr: raw.wr };
  }
  return { ch: 6, en: 6, ma: 7, so: 6, sc: 6, wr: 5 };
}

export function computeCapSimSummary(rawScores) {
  const s = sanitizeCapSimScores(rawScores);
  const subjScores = [s.ch, s.en, s.ma, s.so, s.sc];
  const aCount = subjScores.filter(v => v >= 5).length;
  const bCount = subjScores.filter(v => v >= 2 && v <= 4).length;
  const cCount = subjScores.filter(v => v === 1).length;
  const plusCount = subjScores.reduce((acc, v) => {
    if (v === 7 || v === 4) return acc + 2;
    if (v === 6 || v === 3) return acc + 1;
    return acc;
  }, 0);
  const writingPt = CAP_WRITING_POINTS[s.wr] ?? 0.8;
  const total = Number((subjScores.reduce((a, b) => a + b, 0) + writingPt).toFixed(1));
  const pct = Math.round((total / 36) * 100);
  const gradeParts = [];
  if (aCount) gradeParts.push(`${aCount}A`);
  if (bCount) gradeParts.push(`${bCount}B`);
  if (cCount) gradeParts.push(`${cCount}C`);
  const levelBadge = aCount === 5 && plusCount === 10
    ? `5A++ 滿貫（5A10+）· 寫作 ${s.wr} 級分`
    : `${gradeParts.join('')}${plusCount ? ` ${plusCount}+` : ''} · 寫作 ${s.wr} 級分`;

  const tier = total >= 33.6
    ? '🏆 頂尖指標高中精熟頂標區間（5A++／5A 高標強勢衝刺第一志願高中！）'
    : total >= 27.6
    ? '🌟 公立優質高中／熱門指標校穩健區間（鎖定弱科跨過 A 門檻＋非選英聽衝 A++！）'
    : '🚀 基礎扎根翻身期：優先消滅 C 級並把 B++ 推進至 A（精熟），段考同步拉抬總積分大躍進！';

  return { scores: s, total, pct, levelBadge, tier, writingPt };
}

export function loadTveState(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem?.(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (_) {}
  return {
    checks: {},          // { 'math-1:0': true }
    solvedChallenges: {},// { 'math-1': true }
    arenaBestStreak: 0,
    arenaCompleted: 0,
    arenaXP: 0,
    selectedGrade: 7,
    selectedTerm: 1,
    selectedExam: 1,
    selectedCluster: 'chinese-lit'
  };
}

export function saveTveState(tveState, storage = globalThis.localStorage) {
  try {
    storage?.setItem?.(STORAGE_KEY, JSON.stringify(tveState));
    return true;
  } catch (_) {
    return false;
  }
}

// Vector SVG Icon Generator for CAP Mastery Zones & Periodic Exam Badges
export function renderTveVectorIcon(kind = 'trophy', size = 40) {
  const icons = {
    trophy: `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="tve-vec-icon" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--svg-tint-amber, #fff7ea)" stroke="var(--svg-amber, #b45309)" stroke-width="1.5"/><path d="M16 12h16v9a8 8 0 0 1-16 0v-9Z" fill="var(--svg-amber, #d97706)" fill-opacity=".22" stroke="var(--svg-amber, #b45309)" stroke-width="2"/><path d="M16 15h-4a3 3 0 0 0 0 6h4M32 15h4a3 3 0 0 1 0 6h-4M24 29v6M18 35h12" fill="none" stroke="var(--svg-amber, #b45309)" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="19" r="2.5" fill="var(--svg-amber, #b45309)"/></svg>`,
    calendar: `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="tve-vec-icon" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--svg-tint-teal, #e6f7f5)" stroke="var(--svg-teal, #0f766e)" stroke-width="1.5"/><rect x="11" y="13" width="26" height="24" rx="4" fill="var(--svg-card, #fff)" stroke="var(--svg-teal, #0f766e)" stroke-width="2"/><path d="M11 20h26M17 10v6M31 10v6" stroke="var(--svg-teal, #0f766e)" stroke-width="2" stroke-linecap="round"/><path d="M18 28l4 4 8-8" fill="none" stroke="var(--svg-green, #15803d)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    books: `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="tve-vec-icon" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--svg-tint-blue, #edf5fc)" stroke="var(--svg-blue, #0369a1)" stroke-width="1.5"/><path d="M12 14h10a3 3 0 0 1 3 3v18a3 3 0 0 0-3-3H12V14ZM36 14H26a3 3 0 0 0-3 3v18a3 3 0 0 1 3-3h10V14Z" fill="var(--svg-card, #fff)" stroke="var(--svg-blue, #0369a1)" stroke-width="2" stroke-linejoin="round"/></svg>`,
    gamepad: `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="tve-vec-icon" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--svg-tint-green, #eef8f2)" stroke="var(--svg-green, #15803d)" stroke-width="1.5"/><rect x="10" y="16" width="28" height="17" rx="8.5" fill="var(--svg-card, #fff)" stroke="var(--svg-green, #15803d)" stroke-width="2"/><path d="M16 24.5h6M19 21.5v6" stroke="var(--svg-green, #15803d)" stroke-width="2.2" stroke-linecap="round"/><circle cx="30" cy="23" r="1.8" fill="var(--svg-amber, #d97706)"/><circle cx="33.5" cy="26" r="1.8" fill="var(--svg-blue, #0369a1)"/></svg>`
  };
  return icons[kind] || icons.trophy;
}

// Panoramic SVG Infographic for #/cap-hub Hero
export function renderTvePanoramaInfograph() {
  return `<figure class="tve-panorama-infograph" aria-label="國中段考、188 課精熟與國中教育會考 5A++ 頂標升維資訊圖表">
    <svg viewBox="0 0 760 220" width="100%" role="img" aria-label="從國中段考期中期末滿分，走向 108 課綱精熟與國中教育會考 5A++ 頂標全景圖">
      <rect x="2" y="2" width="756" height="216" rx="16" fill="var(--svg-bg, #f8fbf9)" stroke="var(--svg-border, #d6dfd9)" stroke-width="1.5"/>
      <!-- Stage 1 -->
      <g transform="translate(20, 22)">
        <rect width="216" height="176" rx="14" fill="var(--svg-card, #ffffff)" stroke="var(--svg-teal, #0f766e)" stroke-width="2"/>
        <rect x="14" y="14" width="188" height="28" rx="8" fill="var(--svg-tint-teal, #e6f7f5)"/>
        <text x="108" y="33" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-teal, #0f766e)">STEP 1｜每次段考・期中・期末</text>
        <text x="16" y="64" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 康軒・翰林・南一・部編全對照</text>
        <text x="16" y="88" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 17 次段考（7上～9下）全覆蓋</text>
        <text x="16" y="112" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 考前 3 分鐘檢核＋連擊闖關</text>
        <rect x="16" y="132" width="184" height="30" rx="8" fill="var(--svg-tint-green, #eef8f2)"/>
        <text x="108" y="152" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-green, #15803d)">目標：在校段考穩居班排頂尖</text>
      </g>
      <!-- Connector 1 -->
      <path d="M242 110 H266" stroke="var(--svg-teal, #0f766e)" stroke-width="3" stroke-linecap="round"/>
      <polygon points="272,110 262,104 262,116" fill="var(--svg-teal, #0f766e)"/>
      <!-- Stage 2 -->
      <g transform="translate(276, 22)">
        <rect width="208" height="176" rx="14" fill="var(--svg-card, #ffffff)" stroke="var(--svg-blue, #0369a1)" stroke-width="2"/>
        <rect x="14" y="14" width="180" height="28" rx="8" fill="var(--svg-tint-blue, #edf5fc)"/>
        <text x="104" y="33" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-blue, #0369a1)">STEP 2｜108 課綱 188 課精熟</text>
        <text x="16" y="64" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 564 張知識點視覺圖解卡</text>
        <text x="16" y="88" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 近七年會考 1,674 題真題回推</text>
        <text x="16" y="112" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 85% 甜蜜點 × 交錯盲測除錯</text>
        <rect x="16" y="132" width="176" height="30" rx="8" fill="var(--svg-tint-blue, #edf5fc)"/>
        <text x="104" y="152" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-blue, #0369a1)">目標：五科觀念零死角自動化</text>
      </g>
      <!-- Connector 2 -->
      <path d="M490 110 H514" stroke="var(--svg-amber, #b45309)" stroke-width="3" stroke-linecap="round"/>
      <polygon points="520,110 510,104 510,116" fill="var(--svg-amber, #b45309)"/>
      <!-- Stage 3 -->
      <g transform="translate(524, 22)">
        <rect width="216" height="176" rx="14" fill="var(--svg-card, #ffffff)" stroke="var(--svg-amber, #b45309)" stroke-width="2.2"/>
        <rect x="14" y="14" width="188" height="28" rx="8" fill="var(--svg-tint-amber, #fff7ea)"/>
        <text x="108" y="33" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-amber, #b45309)">STEP 3｜國中教育會考 5A++</text>
        <text x="16" y="64" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 五科精熟 A++ ＋寫作 5–6 級分</text>
        <text x="16" y="88" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 英聽 20%・數非選 15% 護城河</text>
        <text x="16" y="112" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 穩健衝刺理想高中職第一志願</text>
        <rect x="16" y="132" width="184" height="30" rx="8" fill="var(--svg-tint-amber, #fff7ea)"/>
        <text x="108" y="152" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-amber, #b45309)">目標：會考 5A++ 錄取理想高中</text>
      </g>
    </svg>
  </figure>`;
}

// Home Quick-Launch Banner
export function renderHomeTvePeriodicBanner() {
  const ts = loadTveState();
  const solvedCount = Object.values(ts.solvedChallenges || {}).filter(Boolean).length;
  return `<section class="tve-home-banner" aria-label="會考頂標與段考期中期末全制霸捷徑">
    <div class="tve-home-banner-left">
      <div class="tve-home-pills">
        <span class="tve-pill gold">🏆 國中教育會考 5A++ 頂標領航</span>
        <span class="tve-pill teal">📅 段考・期中・期末 17 次全制霸</span>
        <span class="tve-pill blue">📚 康軒・翰林・南一・部編全版本</span>
      </div>
      <h2>快樂學好國中 188 課 ➔ 段考穩拿高分・會考直衝 5A++ 頂標！</h2>
      <p>國中升高中（普通高中、技術型高中、綜合高中與五專）的核心大考就是<strong>國中教育會考</strong>。把 108 課綱 21 科 188 單元練成自動化直覺，每次段考輕鬆高分、會考五科精熟 A++ 與寫作 6 級分一次到位！</p>
      <div class="tve-home-actions">
        <a class="button" href="#/cap-hub">🏆 開啟會考頂標 × 段考衝刺總部 →</a>
        <a class="button secondary" href="#/periodic-exams">📝 段考期中期末講義 →</a>
        <a class="button ghost" href="#/pastpapers">▤ 近七年會考歷屆題庫 →</a>
      </div>
    </div>
    <div class="tve-home-stats-card">
      <div class="tve-stat-ring">
        <strong>${solvedCount}<small>/${units.length}</small></strong>
        <span>雙棲挑戰制霸</span>
      </div>
      <div class="tve-mini-metrics">
        <div><span>🔥 最高連擊</span><strong>${ts.arenaBestStreak || 0} Combo</strong></div>
        <div><span>⚡ 競技場能量</span><strong>${ts.arenaXP || 0} XP</strong></div>
      </div>
    </div>
  </section>`;
}

// Lesson-level Section (#/lesson/:id & Landscape Studio)
export function renderLessonTvePeriodicSection(u, { idPrefix = 'step' } = {}) {
  const data = tvePeriodicUnitData[u.id];
  if (!data) return '';
  const ts = loadTveState();
  const isSolved = Boolean(ts.solvedChallenges?.[u.id]);
  const ch = data.challenge;
  const bars = data.allocationChart.bars;

  const checkDoneCount = data.preExamChecklist.filter((_, i) => ts.checks?.[`${u.id}:${i}`]).length;

  return `<section class="lesson-step tve-lesson-mastery" id="${esc(idPrefix)}-tve-periodic" aria-label="本課全版本教材對照、段考期中期末預備與國中會考 A++ 頂標升維">
    <div class="step-label">ALL-PUBLISHER × PERIODIC EXAM × CAP A++ TOP-TIER</div>
    <div class="tve-lesson-head">
      <div class="tve-lesson-title-wrap">
        ${renderTveVectorIcon('trophy', 46)}
        <div>
          <div class="tve-badge-strip">
            <span class="tve-pill teal">📅 ${esc(data.periodicWindow.label)}</span>
            <span class="tve-pill gold">🏆 會考 A++ 頂標對接</span>
            <span class="tve-pill blue">📚 108 課綱全版本精析</span>
          </div>
          <h2>段考期中期末預備 × 全版本對照 × 會考 A++ 升維：${esc(u.title)}</h2>
        </div>
      </div>
      <div class="tve-lesson-quick-links">
        <a class="button small secondary" href="${esc(data.periodicWindow.periodicRoute)}">📝 本回段考講義 →</a>
        <a class="button small ghost" href="#/cap-hub">🏆 會考頂標總部 →</a>
      </div>
    </div>

    <!-- Visual Chart + CAP Bridge Split Grid -->
    <div class="tve-visual-split">
      <!-- Quantitative Allocation SVG Chart Card -->
      <figure class="tve-chart-card" aria-label="${esc(data.allocationChart.caption)}">
        <figcaption class="tve-card-kicker">
          <span>📊 段考・期中・期末溫書配置圖表</span>
          <small>合計 100% 黃金比例</small>
        </figcaption>
        <div class="tve-bars-stack">
          ${bars.map(b => `
            <div class="tve-bar-row">
              <div class="tve-bar-label-line">
                <span>${esc(b.label)}</span>
                <strong>${b.pct}%</strong>
              </div>
              <div class="tve-bar-track" aria-hidden="true">
                <div class="tve-bar-fill tve-bar-${esc(b.color)}" style="width:${b.pct}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
        <p class="tve-chart-note">${esc(data.allocationChart.note)}</p>
      </figure>

      <!-- CAP A++ Top-Tier Bridge Infographic Card -->
      <div class="tve-bridge-card">
        <div class="tve-card-kicker">
          <span>🚀 段考基石 ➔ 國中教育會考 A++ 頂標直通車</span>
          <span class="tve-mini-tag">5A++ 精熟衝刺</span>
        </div>
        <dl class="tve-bridge-dl">
          <div>
            <dt>🎯 對應會考考科與評量核心</dt>
            <dd>${esc(data.tveBridge.tveSubject)}</dd>
          </div>
          <div>
            <dt>📘 108 課綱深化與升高中先備銜接</dt>
            <dd>${esc(data.tveBridge.vhsBridge)}</dd>
          </div>
          <div>
            <dt>💡 考取會考 A++ 頂標（前 5%）關鍵心法</dt>
            <dd>${esc(data.tveBridge.topTierKey)}</dd>
          </div>
        </dl>
      </div>
    </div>

    <!-- All-Publisher Comparative Table (Mobile Card-Ready + Table View Switcher) -->
    <div class="table-view-toolbar" role="group" aria-label="全版本對照表顯示切換">
      <span class="table-view-hint">📚 108 課綱四維對照（康軒・翰林・南一・部編領綱與會考素養）考點差異矩陣</span>
      <div class="table-view-btns">
        <button type="button" class="table-view-btn active" data-table-mode="auto">📱 自動適配</button>
        <button type="button" class="table-view-btn" data-table-mode="cards">🗂️ 直式圖卡</button>
        <button type="button" class="table-view-btn" data-table-mode="table">📊 完整表格</button>
      </div>
    </div>
    <div class="table-wrap responsive-teaching-wrap" data-table-mode="auto">
      <table class="teaching-table tve-pub-table">
        <caption>${esc(u.title)}｜全版本教材切入脈絡與段考・會考實戰提醒</caption>
        <thead>
          <tr>
            <th scope="col">教材版本與評量對接</th>
            <th scope="col">單元切入脈絡與核心知識重點</th>
            <th scope="col">段考・期中期末・會考得分要訣</th>
          </tr>
        </thead>
        <tbody>
          ${data.publisherDeepMatrix.map(row => `
            <tr>
              <th scope="row" data-label="教材版本">${esc(row.edition)}</th>
              <td data-label="核心知識重點">${esc(row.focus)}</td>
              <td data-label="得分要訣">${esc(row.examTip)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <!-- Pre-Exam 3-Minute Self-Check Interactive Checklist -->
    <div class="tve-preexam-box">
      <div class="tve-preexam-head">
        <div>
          <strong>✅ 段考・期中・期末考前 3 分鐘滿分自檢表</strong>
          <span class="subtle">（已完成 <b data-tve-check-count="${esc(u.id)}">${checkDoneCount}</b> / ${data.preExamChecklist.length} 項 · 每勾選一項 +5 XP）</span>
        </div>
        <span class="tve-pill teal">${esc(data.periodicWindow.shortTag)}必備</span>
      </div>
      <div class="tve-check-list">
        ${data.preExamChecklist.map((item, idx) => {
          const cKey = `${u.id}:${idx}`;
          const checked = Boolean(ts.checks?.[cKey]);
          return `<label class="tve-check-item ${checked ? 'is-checked' : ''}">
            <input type="checkbox" data-tve-check="${esc(cKey)}" ${checked ? 'checked' : ''}>
            <span>${esc(item)}</span>
          </label>`;
        }).join('')}
      </div>
    </div>

    <!-- Gamified Dual-Track Boss Challenge -->
    <div class="tve-challenge-arena ${isSolved ? 'is-solved' : ''}" data-tve-challenge-card="${esc(u.id)}">
      <div class="tve-challenge-header">
        <div class="tve-challenge-badges">
          <span class="tve-pill gold">🎮 遊戲化雙棲評量</span>
          <span class="tve-pill blue">${esc(ch.badge)}</span>
          <span class="tve-xp-chip" data-tve-status="${esc(u.id)}">${isSolved ? '🏅 已制霸（+25 XP 已入袋）' : `⚡ 答對獎勵 +${ch.xpReward} XP`}</span>
        </div>
        <button type="button" class="button small ghost" data-tve-5050="${esc(u.id)}" title="排除兩個錯誤誘答選項">🎯 50/50 破題雷達</button>
      </div>
      <p class="tve-challenge-stem">${esc(ch.stem)}</p>
      <div class="tve-challenge-opts" role="group" aria-label="會考與段考雙棲挑戰選項">
        ${ch.options.map((opt, idx) => `
          <button type="button" class="tve-opt-btn" data-tve-opt="${idx}" data-unit="${esc(u.id)}">
            <span class="tve-opt-letter">${'ABCD'[idx]}</span>
            <span class="tve-opt-text">${esc(opt)}</span>
          </button>
        `).join('')}
      </div>
      <div class="tve-challenge-feedback" data-tve-fb="${esc(u.id)}" hidden>
        <div class="tve-fb-banner" data-tve-fb-banner="${esc(u.id)}"></div>
        <div class="tve-fb-steps">
          <strong>🪜 四步標準破題推演：</strong>
          <ol>${ch.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
        </div>
        <div class="tve-fb-diags">
          <strong>🔬 四選項逐一病理診斷：</strong>
          <ul>
            ${ch.diagnostics.map((d, idx) => `<li class="${idx === ch.answer ? 'is-ans' : ''}"><strong>(${'ABCD'[idx]})</strong> ${esc(d)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </div>
  </section>`;
}

export function wireLessonTvePeriodicSection(root, u, hooks = {}) {
  if (!root || !u) return;
  const data = tvePeriodicUnitData[u.id];
  if (!data) return;

  // Wire Pre-exam Checklist
  root.querySelectorAll(`[data-tve-check^="${u.id}:"]`).forEach(cb => {
    cb.onchange = () => {
      const ts = loadTveState();
      if (!ts.checks) ts.checks = {};
      ts.checks[cb.dataset.tveCheck] = cb.checked;
      cb.closest('.tve-check-item')?.classList.toggle('is-checked', cb.checked);
      saveTveState(ts);
      const countEl = root.querySelector(`[data-tve-check-count="${u.id}"]`);
      if (countEl) {
        const done = data.preExamChecklist.filter((_, i) => ts.checks[`${u.id}:${i}`]).length;
        countEl.textContent = String(done);
      }
      if (cb.checked) {
        hooks.playChimeTone?.('success');
        hooks.activity?.();
        hooks.toast?.('✅ 段考考前檢核 +1！獲得 +5 XP 準備能量！');
        window.dispatchEvent(new CustomEvent('zhixing:joyful-update'));
      }
    };
  });

  // Wire 50/50 Hint Eliminator
  const btn5050 = root.querySelector(`[data-tve-5050="${u.id}"]`);
  if (btn5050) {
    btn5050.onclick = () => {
      const card = root.querySelector(`[data-tve-challenge-card="${u.id}"]`);
      if (!card) return;
      const wrongBtns = [...card.querySelectorAll('.tve-opt-btn')].filter(b => Number(b.dataset.tveOpt) !== data.challenge.answer && !b.disabled);
      wrongBtns.slice(0, 2).forEach(b => {
        b.disabled = true;
        b.classList.add('is-eliminated');
      });
      btn5050.disabled = true;
      btn5050.textContent = '🎯 已排除 2 個誘答';
      hooks.toast?.('🎯 破題雷達啟動！已幫你排除 2 個跨章混淆選項，請鎖定正解！');
    };
  }

  // Wire Challenge Options
  const card = root.querySelector(`[data-tve-challenge-card="${u.id}"]`);
  if (card) {
    const optBtns = [...card.querySelectorAll('.tve-opt-btn')];
    const fb = card.querySelector(`[data-tve-fb="${u.id}"]`);
    const fbBanner = card.querySelector(`[data-tve-fb-banner="${u.id}"]`);
    const statusChip = card.querySelector(`[data-tve-status="${u.id}"]`);

    optBtns.forEach(btn => {
      btn.onclick = () => {
        const pick = Number(btn.dataset.tveOpt);
        const ans = data.challenge.answer;
        const isRight = pick === ans;

        optBtns.forEach((b, idx) => {
          b.classList.remove('is-picked-wrong', 'is-picked-right');
          if (idx === ans) b.classList.add('is-picked-right');
          else if (idx === pick && !isRight) b.classList.add('is-picked-wrong');
        });

        if (fb && fbBanner) {
          fb.hidden = false;
          fbBanner.className = 'tve-fb-banner ' + (isRight ? 'ok' : 'ng');
          fbBanner.innerHTML = isRight
            ? `<strong>🎉 太神啦！一舉攻克「${esc(u.title)}」段考×會考 A++ 雙棲挑戰！獲得 +25 XP！</strong>`
            : `<strong>💡 差一點點！你選了 (${'ABCD'[pick]})，正確答案是 (${'ABCD'[ans]})。先看下方四步推演秒懂關鍵：</strong>`;
        }

        if (isRight) {
          const ts = loadTveState();
          if (!ts.solvedChallenges) ts.solvedChallenges = {};
          if (!ts.solvedChallenges[u.id]) {
            ts.solvedChallenges[u.id] = true;
            ts.arenaXP = (ts.arenaXP || 0) + 25;
            saveTveState(ts);
          }
          card.classList.add('is-solved');
          if (statusChip) statusChip.textContent = '🏅 已制霸（+25 XP 已入袋）';
          hooks.playChimeTone?.('success');
          hooks.activity?.();
          hooks.toast?.(`🏆 恭喜制霸「${u.title}」會考×段考挑戰！+25 XP！`);
          window.dispatchEvent(new CustomEvent('zhixing:joyful-update'));
        }
      };
    });
  }
}

// Build Gamified Quiz Pool for either a Periodic Exam window OR a CAP Mastery Zone
export function buildGamifiedSprintPool({ mode = 'periodic', examId = '7-1-1', clusterId = 'chinese-lit', count = 8 } = {}) {
  let targetUnits = [];
  if (mode === 'periodic') {
    targetUnits = units.filter(u => tvePeriodicUnitData[u.id]?.periodicWindow?.examId === examId);
  } else {
    const cluster = TVE_CLUSTERS.find(c => c.id === clusterId) || TVE_CLUSTERS[0];
    targetUnits = units.filter(u =>
      tvePeriodicUnitData[u.id]?.tveBridge?.clusterId === cluster.id ||
      cluster.coreSubjects.includes(u.subject)
    );
  }
  if (!targetUnits.length) targetUnits = units.slice(0, 12);

  const pool = [];
  for (const u of targetUnits) {
    const td = tvePeriodicUnitData[u.id];
    if (td?.challenge) {
      pool.push({
        id: `cap-top-${u.id}`,
        unitId: u.id,
        unitTitle: u.title,
        subjectName: subjectById[u.subject]?.name || u.subject,
        badge: td.challenge.badge,
        stem: td.challenge.stem,
        options: td.challenge.options,
        answer: td.challenge.answer,
        explanation: td.challenge.steps.join('\n')
      });
    }
    const ed = examDrills[u.id];
    if (ed?.qs?.length) {
      const preferred = mode === 'cluster'
        ? (ed.qs.filter(q => q.s === '會考頂標')[0] || ed.qs.filter(q => q.s === '會考')[0] || ed.qs[0])
        : (ed.qs.filter(q => q.s === '段考')[0] || ed.qs[0]);
      if (preferred) {
        pool.push({
          id: `drill-${u.id}-${preferred.s}`,
          unitId: u.id,
          unitTitle: u.title,
          subjectName: subjectById[u.subject]?.name || u.subject,
          badge: `${preferred.s}實戰 · ${preferred.t}`,
          stem: preferred.q,
          options: preferred.o,
          answer: preferred.a,
          explanation: preferred.x.join('\n')
        });
      }
      const second = ed.qs.find(q => q !== preferred && (q.s === '會考頂標' || q.s === '會考' || q.s === '段考'));
      if (second) {
        pool.push({
          id: `drill-${u.id}-2`,
          unitId: u.id,
          unitTitle: u.title,
          subjectName: subjectById[u.subject]?.name || u.subject,
          badge: `${second.s}進階 · ${second.t}`,
          stem: second.q,
          options: second.o,
          answer: second.a,
          explanation: second.x.join('\n')
        });
      }
    }
  }

  // Deterministic variety + shuffle on launch
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

// Standalone #/cap-hub (and #/tve alias) Command Hub Page
export function renderTveCommandHub(state = {}) {
  const ts = loadTveState();
  if (typeof location !== 'undefined' && location.hash?.includes('exam=')) {
    const qp = new URLSearchParams(location.hash.split('?')[1] || '');
    const ex = qp.get('exam');
    if (ex) {
      const [g, t, n] = ex.split('-').map(Number);
      if ([7, 8, 9].includes(g)) ts.selectedGrade = g;
      if ([1, 2].includes(t)) ts.selectedTerm = t;
      if ([1, 2, 3].includes(n)) ts.selectedExam = n;
    }
  }
  const maxExam = (ts.selectedGrade === 9 && ts.selectedTerm === 2) ? 2 : 3;
  const activeExamNum = Math.min(ts.selectedExam || 1, maxExam);
  const activeExamId = `${ts.selectedGrade || 7}-${ts.selectedTerm || 1}-${activeExamNum}`;
  const activeCluster = TVE_CLUSTERS.find(c => c.id === ts.selectedCluster) || TVE_CLUSTERS[0];

  const periodicUnits = units.filter(u => tvePeriodicUnitData[u.id]?.periodicWindow?.examId === activeExamId);
  const clusterUnits = units.filter(u =>
    tvePeriodicUnitData[u.id]?.tveBridge?.clusterId === activeCluster.id ||
    activeCluster.coreSubjects.includes(u.subject)
  );
  const solvedTotal = Object.values(ts.solvedChallenges || {}).filter(Boolean).length;
  const simInfo = computeCapSimSummary(ts.capSimScores || ts.simScores);
  const sim = simInfo.scores;

  return `<div class="tve-hub-page">
    <header class="tve-hero-card">
      <div class="tve-hero-top">
        <div>
          <div class="tve-home-pills">
            <span class="tve-pill gold">🏆 國中教育會考 5A++ 頂標領航</span>
            <span class="tve-pill teal">📅 國中 17 次段考・期中・期末全制霸</span>
            <span class="tve-pill blue">📚 108 課綱康軒・翰林・南一・部編全版本</span>
          </div>
          <h1>快樂學好國中全科，段考滿分、會考直衝 5A++ 頂標！</h1>
          <p class="tve-hero-lead">專為國中生打造的<strong>「在校 17 次段考 ➔ 108 課綱 188 課精熟 ➔ 國中教育會考 5A++（寫作 6 級分）」</strong>全攻略指揮中心。把枯燥死背變成<strong>連擊闖關、視覺圖解與跨版本精準對照</strong>，每次期中期末考與升高中會考都胸有成竹！</p>
        </div>
        <div class="tve-hero-kpis">
          <div class="tve-kpi-box"><strong>${solvedTotal}/${units.length}</strong><span>單元雙棲制霸</span></div>
          <div class="tve-kpi-box"><strong>${ts.arenaBestStreak || 0} 🔥</strong><span>最高連擊紀錄</span></div>
          <div class="tve-kpi-box"><strong>${ts.arenaXP || 0} XP</strong><span>累積頂標能量</span></div>
        </div>
      </div>
      ${renderTvePanoramaInfograph()}
    </header>

    <!-- Interactive Gamified Sprint Arena Stage (Hidden until launched, or active inline) -->
    <section id="tve-live-arena" class="tve-live-arena" hidden aria-live="polite"></section>

    <!-- SECTION 1: Periodic Exam (Midterm / Final) Preparation & Gamified Sprint -->
    <section class="panel tve-section-card" id="tve-periodic-planner">
      <div class="tve-sec-head">
        <div class="tve-sec-title-row">
          ${renderTveVectorIcon('calendar', 44)}
          <div>
            <span class="tag accent">📅 每次段考・期中考・期末考順利預備</span>
            <h2>國中三年 17 次段考範圍導航 × 考前連擊闖關評量</h2>
          </div>
        </div>
        <div class="tve-sec-actions">
          <label class="tve-timer-toggle" title="開啟 25 秒限時答題，答對 XP ×1.5 倍！">
            <input type="checkbox" id="tve-arena-timed-toggle">
            <span>⏱️ 限時衝刺 (XP ×1.5)</span>
          </label>
          <button type="button" class="button" id="launch-periodic-arena-btn" data-exam-id="${esc(activeExamId)}">🎮 啟動「${esc(activeExamId)} 段考」8 題連擊闖關賽 →</button>
          <a class="button secondary" href="#/periodic-exams?target=${esc(activeExamId)}-math">🖨️ 開啟本回段考重點講義</a>
        </div>
      </div>

      <div class="tve-selector-strip" role="group" aria-label="選擇年級學期與段考別">
        <div class="tve-sel-group">
          <span class="tve-sel-label">年級：</span>
          ${[7, 8, 9].map(g => `<button type="button" class="tve-chip-btn ${(ts.selectedGrade || 7) === g ? 'active' : ''}" data-tve-grade="${g}">國${['一', '二', '三'][g - 7]} (${g}年級)</button>`).join('')}
        </div>
        <div class="tve-sel-group">
          <span class="tve-sel-label">學期：</span>
          ${[1, 2].map(t => `<button type="button" class="tve-chip-btn ${(ts.selectedTerm || 1) === t ? 'active' : ''}" data-tve-term="${t}">${t === 1 ? '上學期' : '下學期'}</button>`).join('')}
        </div>
        <div class="tve-sel-group">
          <span class="tve-sel-label">考別：</span>
          ${Array.from({ length: maxExam }, (_, i) => i + 1).map(n => `<button type="button" class="tve-chip-btn ${activeExamNum === n ? 'active' : ''}" data-tve-exam="${n}">第 ${n} 次段考${n === 1 ? '（期中前段）' : (n === maxExam ? '（期末／畢業考）' : '（期中核心）')}</button>`).join('')}
        </div>
      </div>

      <p class="muted" style="margin:10px 0 14px;">📌 目前顯示 <strong>${esc(activeExamId)}</strong> 建議複習單元（共 <strong>${periodicUnits.length}</strong> 課，涵蓋國英數自社與藝能科技綜合領域；各校實際段考進度請配合學校公布範圍微調）：</p>
      <div class="tve-unit-cards-grid">
        ${periodicUnits.map(u => {
          const s = subjectById[u.subject];
          const isRead = (state.read || []).includes(u.id);
          const isChal = Boolean(ts.solvedChallenges?.[u.id]);
          const drillCount = examDrills[u.id]?.qs?.length || 0;
          return `<article class="tve-unit-mini-card">
            <div class="row">
              <span class="tag">${esc(s?.name || u.subject)}</span>
              <span class="subtle">${isChal ? '🏅 雙棲已制霸' : (isRead ? '✓ 已讀' : `✎ ${drillCount} 題實戰`)}</span>
            </div>
            <h3><a href="#/lesson/${esc(u.id)}">${esc(u.title)}</a></h3>
            <p class="muted">${esc(u.concept.split('。')[0])}。</p>
            <div class="tve-mini-card-links">
              <a class="button small secondary" href="#/lesson/${esc(u.id)}">📖 完整教學頁</a>
              <a class="button small ghost" href="./quest/#unit/${esc(u.id)}">🎮 五關闖關</a>
            </div>
          </article>`;
        }).join('')}
      </div>
    </section>

    <!-- SECTION 2: CAP 5 Subjects + Writing Strategic Table -->
    <section class="panel tve-section-card">
      <div class="tve-sec-title-row">
        ${renderTveVectorIcon('books', 44)}
        <div>
          <span class="tag accent">📊 國中教育會考 A++ 關鍵決策表</span>
          <h2>國中教育會考「五大考科＋寫作測驗」規格配分 × 108 課綱必勝策略總覽</h2>
        </div>
      </div>
      <div class="table-wrap responsive-teaching-wrap" data-table-mode="auto" style="margin-top:14px;">
        <table class="teaching-table tve-strategy-table">
          <caption>國中教育會考（CAP）五科與寫作測驗架構、高頻核心與衝刺 5A++ 策略一覽表</caption>
          <thead>
            <tr>
              <th scope="col">會考測驗科目</th>
              <th scope="col">考試時間・題數與加權規格</th>
              <th scope="col">國中 108 課綱決勝基礎（現在必學好！）</th>
              <th scope="col">衝刺精熟 A++ 頂標策略</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" data-label="會考科目">📜 會考國文</th>
              <td data-label="時間與規格">70 分鐘・42 題選擇題（白話閱讀、文言閱讀與圖表題組）</td>
              <td data-label="國中決勝基礎">白話長文語意推論、古文實虛字與省略主語還原、書信題辭對聯應用文、跨領域圖表資訊轉譯</td>
              <td data-label="頂標策略">A++ 容錯約 2–3 題；養成「先讀題幹鎖關鍵 ➔ 回原文找證據 ➔ 刪過度推論」三步 SOP</td>
            </tr>
            <tr>
              <th scope="row" data-label="會考科目">🔤 會考英語</th>
              <td data-label="時間與規格">閱讀 60 分鐘 43 題（占 80%）＋ 聽力 25 分鐘 21 題（占 20%）</td>
              <td data-label="國中決勝基礎">教育部 1,200 基礎單字、五大句型、時態語態、關係子句、克漏字上下文線索與生活對話辨識</td>
              <td data-label="頂標策略">英聽 21 題力拚全對守住 20% 滿分底盤，長文題組先看問題再回文掃描定位，輕鬆鎖定 A++</td>
            </tr>
            <tr>
              <th scope="row" data-label="會考科目">📐 會考數學</th>
              <td data-label="時間與規格">80 分鐘・選擇 25 題（占 85%）＋ 非選擇 2 題（占 15%，每題 0–3 級分）</td>
              <td data-label="國中決勝基礎">數與量計算、方程式與不等式、函數圖形極值、全等相似圓形幾何證明、統計盒狀圖與古典機率</td>
              <td data-label="頂標策略">非選 2 題寫清假設、定理與推導步驟穩拿 5–6 分，選擇基本題速清、保留 30 分鐘攻克第 20–25 壓軸題</td>
            </tr>
            <tr>
              <th scope="row" data-label="會考科目">🌏 會考社會</th>
              <td data-label="時間與規格">70 分鐘・54 題選擇題（歷史・地理・公民跨科素養題組）</td>
              <td data-label="國中決勝基礎">歷史時空因果與一手史料、地理氣候圖／等高線／區域產業、公民現行法制（18 歲成年／國民法官）與經濟供需</td>
              <td data-label="頂標策略">跨科與圖表題占比過半，讀圖先查指北針、圖例、7 月均溫與時代關鍵詞，切忌死背零碎年份</td>
            </tr>
            <tr>
              <th scope="row" data-label="會考科目">🔬 會考自然</th>
              <td data-label="時間與規格">70 分鐘・50 題選擇題（生物・理化・地科實驗探究與圖表分析）</td>
              <td data-label="國中決勝基礎">對照實驗單一操縱變因、生理恆定與遺傳、力學受力圖與串並聯電路、莫耳係數比與酸鹼、月相板塊氣象</td>
              <td data-label="頂標策略">重觀念重圖表不重繁算，動筆前先畫受力／電路／太陽俯視簡圖，確實檢核控制變因與單位</td>
            </tr>
            <tr>
              <th scope="row" data-label="會考科目">✍️ 會考寫作測驗</th>
              <td data-label="時間與規格">50 分鐘・1 題（評定 1～6 級分，常作為免試入學關鍵積分與同分比序）</td>
              <td data-label="國中決勝基礎">精準審題立意、起承轉合篇章架構、具體生活觀察與深度個人反思、精煉詞彙與正確標點符號</td>
              <td data-label="頂標策略">先花 5 分鐘列大綱鎖定主旨，用具體細節代替空泛口號，穩定拿下 5～6 級分成為升高中關鍵加分武器</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- SECTION 2.5: Interactive CAP 5A++ (36-Point Reference) Goal Simulator -->
    <section class="panel tve-section-card" id="tve-score-simulator" aria-label="國中教育會考 5A++（36 分制）目標積分試算器">
      <div class="tve-sec-title-row">
        ${renderTveVectorIcon('trophy', 44)}
        <div>
          <span class="tag accent">🎯 互動式國中教育會考頂標策略儀表板</span>
          <h2>國中教育會考「5A++ 精熟（基北區 36 分制參考）」目標積分試算器</h2>
        </div>
      </div>
      <p class="muted" style="margin:8px 0 14px;">拖動下方五科等級（C ～ A++）與寫作級分（1 ～ 6 級）滑桿，立刻試算你的會考等級組合與總積分，鎖定最值得優先拉抬的關鍵科目！</p>
      <div class="tve-sim-grid">
        <div class="tve-sim-sliders">
          ${[
            ['ch', '📜 會考國文（42 題）', sim.ch, 1, 7, CAP_LEVEL_LABELS[sim.ch]],
            ['en', '🔤 會考英語（讀 80%＋聽 20%）', sim.en, 1, 7, CAP_LEVEL_LABELS[sim.en]],
            ['ma', '📐 會考數學（選 85%＋非選 15%）', sim.ma, 1, 7, CAP_LEVEL_LABELS[sim.ma]],
            ['so', '🌏 會考社會（54 題跨科）', sim.so, 1, 7, CAP_LEVEL_LABELS[sim.so]],
            ['sc', '🔬 會考自然（50 題探究）', sim.sc, 1, 7, CAP_LEVEL_LABELS[sim.sc]],
            ['wr', '✍️ 會考寫作測驗（1–6 級分）', sim.wr, 1, 6, `${sim.wr} 級分（${simInfo.writingPt.toFixed(1)} 分）`]
          ].map(([key, lbl, val, minV, maxV, txt]) => `
            <label class="tve-sim-row">
              <div class="tve-sim-row-head"><span>${lbl}</span><strong data-sim-val="${key}">${txt}</strong></div>
              <input type="range" min="${minV}" max="${maxV}" step="1" value="${val}" data-sim-key="${key}">
            </label>
          `).join('')}
        </div>
        <div class="tve-sim-output">
          <div style="margin-bottom:8px;"><span class="tve-pill gold" id="cap-sim-level-badge">${esc(simInfo.levelBadge)}</span></div>
          <div class="tve-sim-score-big"><strong id="tve-sim-total">${simInfo.total.toFixed(1)}</strong><small> / 36.0 分（<span id="tve-sim-pct">${simInfo.pct}</span>%）</small></div>
          <div class="tve-bar-track" style="height:12px;margin:10px 0;"><div id="tve-sim-bar" class="tve-bar-fill tve-bar-amber" style="width:${simInfo.pct}%"></div></div>
          <p id="tve-sim-tier" class="tve-sim-tier">${esc(simInfo.tier)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 8px;">
            <a class="button small" href="#/pastpapers">▤ 寫近七年會考官方真題 →</a>
            <a class="button small secondary" href="#/exam">⏱ 進入五科會考模擬考場</a>
            <a class="button small ghost" href="#/writing">✍️ 練 50 分鐘寫作測驗</a>
          </div>
          <p class="subtle" style="margin:6px 0 0;">※ 說明：國中教育會考五科採「三等級七標示（A++、A+、A、B++、B+、B、C）」與寫作 1–6 級分；本試算器以基北區 36 分制（每科 1–7 分＋寫作 0.1–1.0 分）為參考範例，各就學區實際超額比序積分／積點規定請依當年度免試入學簡章為準。</p>
        </div>
      </div>
    </section>

    <!-- SECTION 3: 8 CAP Core Subjects & 108-Curriculum Domains Explorer -->
    <section class="panel tve-section-card" id="tve-cluster-explorer">
      <div class="tve-sec-head">
        <div class="tve-sec-title-row">
          ${renderTveVectorIcon('gamepad', 44)}
          <div>
            <span class="tag accent">🚀 國中教育會考五大考科 × 八大領域精熟藍圖</span>
            <h2>選擇你的主攻戰區：188 課逐點擊破直衝 5A++</h2>
          </div>
        </div>
        <button type="button" class="button" id="launch-cluster-arena-btn" data-cluster-id="${esc(activeCluster.id)}">🔥 挑戰「${esc(activeCluster.name.split('（')[0])}」頂標闖關賽 →</button>
      </div>

      <div class="tve-cluster-tabs" role="tablist" aria-label="會考與 108 課綱八大精熟戰區">
        ${TVE_CLUSTERS.map(c => `
          <button type="button" class="tve-cluster-tab ${c.id === activeCluster.id ? 'active' : ''}" data-tve-cluster="${esc(c.id)}" role="tab" aria-selected="${c.id === activeCluster.id}">
            <span>${c.icon}</span>
            <span>${esc(c.name.split('（')[0])}</span>
          </button>
        `).join('')}
      </div>

      <div class="tve-cluster-detail-box">
        <div class="tve-cluster-meta-grid">
          <div>
            <small class="subtle">對應會考與評量範圍</small>
            <strong>${esc(activeCluster.groups)}</strong>
          </div>
          <div>
            <small class="subtle">108 課綱版本與對齊依據</small>
            <strong>${esc(activeCluster.vhsPublishers)}</strong>
          </div>
          <div>
            <small class="subtle">精熟 A++ 頂標目標</small>
            <strong>${esc(activeCluster.targetScore)}</strong>
          </div>
        </div>
        <p class="tve-cluster-summary">${esc(activeCluster.summary)}</p>

        <h3>📌 本戰區最關鍵的 108 課綱單元（共 ${clusterUnits.length} 課，點擊即可進入深度學習）：</h3>
        <div class="tve-unit-cards-grid">
          ${clusterUnits.slice(0, 18).map(u => {
            const s = subjectById[u.subject];
            const td = tvePeriodicUnitData[u.id];
            const solved = Boolean(ts.solvedChallenges?.[u.id]);
            return `<article class="tve-unit-mini-card">
              <div class="row">
                <span class="tag">${esc(s?.name || '')} · ${u.grade}${u.term === 1 ? '上' : '下'}</span>
                <span class="subtle">${solved ? '🏅 已制霸' : '⚡ 待挑戰'}</span>
              </div>
              <h4><a href="#/lesson/${esc(u.id)}">${esc(u.title)}</a></h4>
              <p class="muted">${esc(td?.tveBridge?.tveSubject || '')}</p>
              <div class="tve-mini-card-links">
                <a class="button small secondary" href="#/lesson/${esc(u.id)}">進入單元＋雙棲題 →</a>
              </div>
            </article>`;
          }).join('')}
        </div>
      </div>
    </section>
  </div>`;
}

export function wireTveCommandHub(root, state = {}, hooks = {}) {
  if (!root) return;

  // Grade / Term / Exam selectors
  root.querySelectorAll('[data-tve-grade]').forEach(btn => {
    btn.onclick = () => {
      const ts = loadTveState();
      ts.selectedGrade = Number(btn.dataset.tveGrade);
      saveTveState(ts);
      hooks.rerender?.();
    };
  });
  root.querySelectorAll('[data-tve-term]').forEach(btn => {
    btn.onclick = () => {
      const ts = loadTveState();
      ts.selectedTerm = Number(btn.dataset.tveTerm);
      saveTveState(ts);
      hooks.rerender?.();
    };
  });
  root.querySelectorAll('[data-tve-exam]').forEach(btn => {
    btn.onclick = () => {
      const ts = loadTveState();
      ts.selectedExam = Number(btn.dataset.tveExam);
      saveTveState(ts);
      hooks.rerender?.();
    };
  });
  root.querySelectorAll('[data-tve-cluster]').forEach(btn => {
    btn.onclick = () => {
      const ts = loadTveState();
      ts.selectedCluster = btn.dataset.tveCluster;
      saveTveState(ts);
      hooks.rerender?.();
    };
  });

  // Interactive CAP 5A++ (36-Point Reference) Score Simulator
  const simInputs = [...root.querySelectorAll('[data-sim-key]')];
  if (simInputs.length) {
    const recalcSim = () => {
      const vals = {};
      simInputs.forEach(inp => {
        const k = inp.dataset.simKey;
        vals[k] = Number(inp.value) || (k === 'wr' ? 4 : 5);
      });
      const summary = computeCapSimSummary(vals);
      const s = summary.scores;
      for (const k of ['ch', 'en', 'ma', 'so', 'sc']) {
        const lbl = root.querySelector(`[data-sim-val="${k}"]`);
        if (lbl) lbl.textContent = CAP_LEVEL_LABELS[s[k]];
      }
      const wrLbl = root.querySelector('[data-sim-val="wr"]');
      if (wrLbl) wrLbl.textContent = `${s.wr} 級分（${summary.writingPt.toFixed(1)} 分）`;

      const badgeEl = root.querySelector('#cap-sim-level-badge');
      const totalEl = root.querySelector('#tve-sim-total');
      const pctEl = root.querySelector('#tve-sim-pct');
      const barEl = root.querySelector('#tve-sim-bar');
      const tierEl = root.querySelector('#tve-sim-tier');
      if (badgeEl) badgeEl.textContent = summary.levelBadge;
      if (totalEl) totalEl.textContent = summary.total.toFixed(1);
      if (pctEl) pctEl.textContent = String(summary.pct);
      if (barEl) barEl.style.width = `${summary.pct}%`;
      if (tierEl) tierEl.textContent = summary.tier;

      const ts = loadTveState();
      ts.capSimScores = s;
      saveTveState(ts);
    };
    simInputs.forEach(inp => { inp.oninput = recalcSim; });
  }

  // Launch Gamified Sprint Arena (with optional 25s Timed Sprint Mode + Fever Combo + Confetti)
  const arenaEl = root.querySelector('#tve-live-arena');
  let qTimer = null;
  function clearArenaTimer() {
    if (qTimer) { clearInterval(qTimer); qTimer = null; }
  }
  function launchArena(config) {
    if (!arenaEl) return;
    clearArenaTimer();
    const questions = buildGamifiedSprintPool(config);
    if (!questions.length) {
      hooks.toast?.('目前此範圍暫無題目，請切換其他範圍！');
      return;
    }
    const timedMode = Boolean(config.timed);
    let idx = 0;
    let score = 0;
    let combo = 0;
    let maxCombo = 0;
    let shields = 3;
    let answered = false;
    let used5050 = false;

    arenaEl.hidden = false;
    arenaEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

    function drawArena() {
      clearArenaTimer();
      if (idx >= questions.length || shields <= 0) {
        const pct = Math.round((score / questions.length) * 100);
        const mult = timedMode ? 1.5 : 1;
        const bonusXP = Math.round((score * 15 + maxCombo * 5) * mult);
        const ts = loadTveState();
        ts.arenaBestStreak = Math.max(ts.arenaBestStreak || 0, maxCombo);
        ts.arenaCompleted = (ts.arenaCompleted || 0) + 1;
        ts.arenaXP = (ts.arenaXP || 0) + bonusXP;
        saveTveState(ts);
        hooks.activity?.();
        hooks.playChimeTone?.('success');
        if (shields > 0 && pct >= 80) launchConfetti(2200);
        window.dispatchEvent(new CustomEvent('zhixing:joyful-update'));

        arenaEl.innerHTML = `<div class="tve-arena-finish">
          <span class="tve-pill gold">🏆 闖關結算報告${timedMode ? ' · ⏱️ 限時衝刺加成 ×1.5' : ''}</span>
          <h2>${shields <= 0 ? '🛡️ 護盾耗盡！雖敗猶榮，觀念補起來下次必勝！' : (pct >= 85 ? '🌟 5A++ 頂標大滿貫！你的觀念已經具備考場壓制力！' : '🎉 闖關完成！繼續累積連擊直衝會考 5A++！')}</h2>
          <div class="tve-finish-stats">
            <div><strong>${score} / ${questions.length}</strong><span>答對題數 (${pct}%)</span></div>
            <div><strong>🔥 ${maxCombo}</strong><span>本局最高連擊</span></div>
            <div><strong>+${bonusXP} XP</strong><span>獲得頂標能量</span></div>
          </div>
          <div class="actions" style="justify-content:center;margin-top:16px;">
            <button type="button" class="button" id="tve-arena-replay">🔄 再戰一局（隨機抽題）</button>
            <button type="button" class="button secondary" id="tve-arena-close">✕ 收起競技場</button>
          </div>
        </div>`;
        arenaEl.querySelector('#tve-arena-replay')?.addEventListener('click', () => launchArena(config));
        arenaEl.querySelector('#tve-arena-close')?.addEventListener('click', () => {
          arenaEl.hidden = true;
          hooks.rerender?.();
        });
        return;
      }

      const q = questions[idx];
      let secsLeft = 25;
      arenaEl.innerHTML = `<div class="tve-arena-box">
        <div class="tve-arena-topbar">
          <div>
            <span class="tve-pill gold">${esc(config.title)}</span>
            <span class="tve-pill blue">${esc(q.subjectName)} · ${esc(q.unitTitle)}</span>
          </div>
          <div class="tve-arena-hud">
            ${timedMode ? `<span class="tve-hud-pill" data-arena-timer>⏱️ ${secsLeft}s</span>` : ''}
            <span class="tve-hud-pill" data-arena-shields title="護盾生命值">${'🛡️'.repeat(shields)}${'⚪'.repeat(Math.max(0, 3 - shields))}</span>
            <span class="tve-hud-pill combo" data-arena-combo>${combo >= 3 ? `🔥 狂熱 x${combo}` : `🔥 連擊 x${combo}`}</span>
            <span class="tve-hud-pill">第 ${idx + 1} / ${questions.length} 題</span>
            <button type="button" class="button small ghost" id="tve-arena-exit">✕ 結束</button>
          </div>
        </div>
        <progress value="${idx}" max="${questions.length}" class="drill-progress"></progress>
        <p class="tve-arena-stem">${esc(q.stem)}</p>
        <div class="tve-challenge-opts">
          ${q.options.map((opt, oIdx) => `
            <button type="button" class="tve-opt-btn" data-arena-opt="${oIdx}">
              <span class="tve-opt-letter">${'ABCD'[oIdx]}</span>
              <span class="tve-opt-text">${esc(opt)}</span>
            </button>
          `).join('')}
        </div>
        <div class="tve-arena-actions">
          <button type="button" class="button small secondary" id="tve-arena-5050" ${used5050 ? 'disabled' : ''}>🎯 50/50 破題雷達（本局 1 次）</button>
          <a class="button small ghost" href="#/lesson/${esc(q.unitId)}">📖 查看「${esc(q.unitTitle)}」講義 ↗</a>
        </div>
        <div id="tve-arena-fb" class="tve-challenge-feedback" hidden></div>
      </div>`;

      function resolveAnswer(pick, timedOut = false) {
        if (answered) return;
        answered = true;
        clearArenaTimer();
        const right = !timedOut && pick === q.answer;
        if (right) {
          score++;
          combo++;
          maxCombo = Math.max(maxCombo, combo);
          hooks.playChimeTone?.('success');
        } else {
          combo = 0;
          shields--;
        }
        const shieldsPill = arenaEl.querySelector('[data-arena-shields]');
        if (shieldsPill) shieldsPill.textContent = `${'🛡️'.repeat(Math.max(0, shields))}${'⚪'.repeat(Math.max(0, 3 - shields))}`;
        const comboPill = arenaEl.querySelector('[data-arena-combo]');
        if (comboPill) comboPill.textContent = combo >= 3 ? `🔥 狂熱 x${combo}` : `🔥 連擊 x${combo}`;
        arenaEl.querySelectorAll('[data-arena-opt]').forEach((b, i) => {
          b.disabled = true;
          if (i === q.answer) b.classList.add('is-picked-right');
          else if (!timedOut && i === pick && !right) b.classList.add('is-picked-wrong');
        });
        const fb = arenaEl.querySelector('#tve-arena-fb');
        if (fb) {
          fb.hidden = false;
          const xpGain = timedMode ? 22 : 15;
          fb.innerHTML = `<div class="tve-fb-banner ${right ? 'ok' : 'ng'}">
            <strong>${right ? `✓ 答對了！${combo >= 3 ? '🔥 狂熱連擊' : '🔥 連擊'} x${combo}（+${xpGain} XP）` : (timedOut ? `⏱️ 時間到！正解為 (${'ABCD'[q.answer]}) · 護盾 -1` : `○ 這題選了 (${'ABCD'[pick]})，正解為 (${'ABCD'[q.answer]}) · 護盾 -1`)}</strong>
          </div>
          <p style="white-space:pre-line;margin:8px 0 12px;line-height:1.7;">${esc(q.explanation)}</p>
          <button type="button" class="button" id="tve-arena-next">${idx + 1 < questions.length && shields > 0 ? '下一題挑戰 →' : '查看闖關結算 🏆'}</button>`;
          fb.querySelector('#tve-arena-next')?.addEventListener('click', () => {
            idx++;
            answered = false;
            drawArena();
          });
        }
      }

      if (timedMode) {
        qTimer = setInterval(() => {
          secsLeft--;
          const tEl = arenaEl.querySelector('[data-arena-timer]');
          if (tEl) tEl.textContent = `⏱️ ${Math.max(0, secsLeft)}s`;
          if (secsLeft <= 0) resolveAnswer(-1, true);
        }, 1000);
      }

      arenaEl.querySelector('#tve-arena-exit')?.addEventListener('click', () => { clearArenaTimer(); arenaEl.hidden = true; });
      arenaEl.querySelector('#tve-arena-5050')?.addEventListener('click', (e) => {
        if (used5050 || answered) return;
        used5050 = true;
        e.currentTarget.disabled = true;
        const wrongs = [...arenaEl.querySelectorAll('[data-arena-opt]')].filter(b => Number(b.dataset.arenaOpt) !== q.answer);
        wrongs.slice(0, 2).forEach(b => { b.disabled = true; b.classList.add('is-eliminated'); });
      });

      arenaEl.querySelectorAll('[data-arena-opt]').forEach(btn => {
        btn.onclick = () => resolveAnswer(Number(btn.dataset.arenaOpt), false);
      });
    }

    drawArena();
  }

  const isTimedChecked = () => Boolean(root.querySelector('#tve-arena-timed-toggle')?.checked);

  const pBtn = root.querySelector('#launch-periodic-arena-btn');
  if (pBtn) {
    pBtn.onclick = () => launchArena({
      mode: 'periodic',
      examId: pBtn.dataset.examId,
      count: 8,
      timed: isTimedChecked(),
      title: `📅 ${pBtn.dataset.examId} 段考連擊闖關`
    });
  }

  const cBtn = root.querySelector('#launch-cluster-arena-btn');
  if (cBtn) {
    cBtn.onclick = () => {
      const cl = TVE_CLUSTERS.find(c => c.id === cBtn.dataset.clusterId) || TVE_CLUSTERS[0];
      launchArena({
        mode: 'cluster',
        clusterId: cl.id,
        count: 8,
        timed: isTimedChecked(),
        title: `🏆 ${cl.name.split('（')[0]}・會考頂標闖關`
      });
    };
  }
}

export const renderCapCommandHub = renderTveCommandHub;
export const wireCapCommandHub = wireTveCommandHub;
export const renderHomeCapPeriodicBanner = renderHomeTvePeriodicBanner;
export const renderLessonCapPeriodicSection = renderLessonTvePeriodicSection;
export const wireLessonCapPeriodicSection = wireLessonTvePeriodicSection;
export const renderCapPanoramaInfograph = renderTvePanoramaInfograph;
