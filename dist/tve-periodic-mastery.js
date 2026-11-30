// dist/tve-periodic-mastery.js
// Interactive UI, Infographics, Responsive Tables, Charts & Gamified Assessment Arena for:
// 1. #/tve — 統測頂標（四技二專統一入學測驗）× 國中每次段考・期中・期末全制霸總部
// 2. Per-Lesson (#/lesson/:id & Landscape Studio) 全版本教材對照 × 段考配分圖表 × 統測頂標雙棲挑戰
// 3. Home Quick-Launch Banner

import { units, subjects, unitById, subjectById } from './curriculum.js';
import { TVE_CLUSTERS, tvePeriodicUnitData } from './tve-periodic-data.js';
import { examDrills } from './exam-drills-data.js';

export { TVE_CLUSTERS, tvePeriodicUnitData };

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const STORAGE_KEY = 'zhixing_tve_periodic_v1';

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
    selectedCluster: 'common'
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

// Vector SVG Icon Generator for TVE Clusters & Periodic Exam Badges
export function renderTveVectorIcon(kind = 'trophy', size = 40) {
  const icons = {
    trophy: `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="tve-vec-icon" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--svg-tint-amber, #fff7ea)" stroke="var(--svg-amber, #b45309)" stroke-width="1.5"/><path d="M16 12h16v9a8 8 0 0 1-16 0v-9Z" fill="var(--svg-amber, #d97706)" fill-opacity=".22" stroke="var(--svg-amber, #b45309)" stroke-width="2"/><path d="M16 15h-4a3 3 0 0 0 0 6h4M32 15h4a3 3 0 0 1 0 6h-4M24 29v6M18 35h12" fill="none" stroke="var(--svg-amber, #b45309)" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="19" r="2.5" fill="var(--svg-amber, #b45309)"/></svg>`,
    calendar: `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="tve-vec-icon" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--svg-tint-teal, #e6f7f5)" stroke="var(--svg-teal, #0f766e)" stroke-width="1.5"/><rect x="11" y="13" width="26" height="24" rx="4" fill="var(--svg-card, #fff)" stroke="var(--svg-teal, #0f766e)" stroke-width="2"/><path d="M11 20h26M17 10v6M31 10v6" stroke="var(--svg-teal, #0f766e)" stroke-width="2" stroke-linecap="round"/><path d="M18 28l4 4 8-8" fill="none" stroke="var(--svg-green, #15803d)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    books: `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="tve-vec-icon" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--svg-tint-blue, #edf5fc)" stroke="var(--svg-blue, #0369a1)" stroke-width="1.5"/><path d="M12 14h10a3 3 0 0 1 3 3v18a3 3 0 0 0-3-3H12V14ZM36 14H26a3 3 0 0 0-3 3v18a3 3 0 0 1 3-3h10V14Z" fill="var(--svg-card, #fff)" stroke="var(--svg-blue, #0369a1)" stroke-width="2" stroke-linejoin="round"/></svg>`,
    gamepad: `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="tve-vec-icon" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--svg-tint-green, #eef8f2)" stroke="var(--svg-green, #15803d)" stroke-width="1.5"/><rect x="10" y="16" width="28" height="17" rx="8.5" fill="var(--svg-card, #fff)" stroke="var(--svg-green, #15803d)" stroke-width="2"/><path d="M16 24.5h6M19 21.5v6" stroke="var(--svg-green, #15803d)" stroke-width="2.2" stroke-linecap="round"/><circle cx="30" cy="23" r="1.8" fill="var(--svg-amber, #d97706)"/><circle cx="33.5" cy="26" r="1.8" fill="var(--svg-blue, #0369a1)"/></svg>`
  };
  return icons[kind] || icons.trophy;
}

// Panoramic SVG Infographic for #/tve Hero
export function renderTvePanoramaInfograph() {
  return `<figure class="tve-panorama-infograph" aria-label="國中段考、會考與四技二專統測頂標雙軌升維資訊圖表">
    <svg viewBox="0 0 760 220" width="100%" role="img" aria-label="從國中段考期中期末滿分，走向會考 5A++ 與四技二專統測頂標／學測頂標全景圖">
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
        <text x="104" y="152" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-blue, #0369a1)">目標：國中教育會考 5A++</text>
      </g>
      <!-- Connector 2 -->
      <path d="M490 110 H514" stroke="var(--svg-amber, #b45309)" stroke-width="3" stroke-linecap="round"/>
      <polygon points="520,110 510,104 510,116" fill="var(--svg-amber, #b45309)"/>
      <!-- Stage 3 -->
      <g transform="translate(524, 22)">
        <rect width="216" height="176" rx="14" fill="var(--svg-card, #ffffff)" stroke="var(--svg-amber, #b45309)" stroke-width="2.2"/>
        <rect x="14" y="14" width="188" height="28" rx="8" fill="var(--svg-tint-amber, #fff7ea)"/>
        <text x="108" y="33" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-amber, #b45309)">STEP 3｜統測頂標 ＆ 學測頂標</text>
        <text x="16" y="64" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 統測國英數 A/B/C 滿分底盤</text>
        <text x="16" y="88" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 20 大群類專一專二先備直通</text>
        <text x="16" y="112" font-size="12.5" font-weight="700" fill="var(--svg-ink, #19332a)">• 台科大/全華/龍騰教材無縫接軌</text>
        <rect x="16" y="132" width="184" height="30" rx="8" fill="var(--svg-tint-amber, #fff7ea)"/>
        <text x="108" y="152" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-amber, #b45309)">目標：臺科・北科・頂大第一志願</text>
      </g>
    </svg>
  </figure>`;
}

// Home Quick-Launch Banner
export function renderHomeTvePeriodicBanner() {
  const ts = loadTveState();
  const solvedCount = Object.values(ts.solvedChallenges || {}).filter(Boolean).length;
  return `<section class="tve-home-banner" aria-label="統測頂標與段考期中期末全制霸捷徑">
    <div class="tve-home-banner-left">
      <div class="tve-home-pills">
        <span class="tve-pill gold">🏆 統測頂標領航（20 群類＋數A/B/C）</span>
        <span class="tve-pill teal">📅 段考・期中・期末三段制霸</span>
        <span class="tve-pill blue">📚 康軒・翰林・南一・技高全版本</span>
      </div>
      <h2>快樂學好國中 188 課 ➔ 段考穩拿高分・統測＆學測直衝頂標！</h2>
      <p>無論未來選擇<strong>技術型高中／五專衝刺四技二專統測頂標（臺科大、北科大、北商大、國北護）</strong>，或<strong>普通高中衝刺學測頂標</strong>，國中 108 課綱都是決定勝負的 80% 黃金根基。立即選擇你的段考範圍或目標群科開啟遊戲化闖關！</p>
      <div class="tve-home-actions">
        <a class="button" href="#/tve">🏆 開啟統測頂標 × 段考衝刺總部 →</a>
        <a class="button secondary" href="#/periodic-exams">📝 段考期中期末講義 →</a>
        <a class="button ghost" href="./notes/">▤ A4/A3 全景重點筆記 →</a>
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

  return `<section class="lesson-step tve-lesson-mastery" id="${esc(idPrefix)}-tve-periodic" aria-label="本課全版本教材對照、段考期中期末預備與統測頂標銜接">
    <div class="step-label">ALL-PUBLISHER × PERIODIC EXAM × TVE TOP-TIER</div>
    <div class="tve-lesson-head">
      <div class="tve-lesson-title-wrap">
        ${renderTveVectorIcon('trophy', 46)}
        <div>
          <div class="tve-badge-strip">
            <span class="tve-pill teal">📅 ${esc(data.periodicWindow.label)}</span>
            <span class="tve-pill gold">🏆 統測頂標對接</span>
            <span class="tve-pill blue">📚 108 課綱全版本精析</span>
          </div>
          <h2>段考期中期末預備 × 全版本對照 × 統測頂標升維：${esc(u.title)}</h2>
        </div>
      </div>
      <div class="tve-lesson-quick-links">
        <a class="button small secondary" href="${esc(data.periodicWindow.periodicRoute)}">📝 本回段考講義 →</a>
        <a class="button small ghost" href="#/tve">🏆 統測頂標總部 →</a>
      </div>
    </div>

    <!-- Visual Chart + TVE Bridge Split Grid -->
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

      <!-- TVE Top-Tier Bridge Infographic Card -->
      <div class="tve-bridge-card">
        <div class="tve-card-kicker">
          <span>🚀 國中基石 ➔ 四技二專統測頂標直通車</span>
          <span class="tve-mini-tag">臺科・北科・第一志願</span>
        </div>
        <dl class="tve-bridge-dl">
          <div>
            <dt>🎯 對應統測考科與群類</dt>
            <dd>${esc(data.tveBridge.tveSubject)}</dd>
          </div>
          <div>
            <dt>📘 技高主流教材版本銜接</dt>
            <dd>${esc(data.tveBridge.vhsBridge)}</dd>
          </div>
          <div>
            <dt>💡 考取頂標（前 3%）關鍵心法</dt>
            <dd>${esc(data.tveBridge.topTierKey)}</dd>
          </div>
        </dl>
      </div>
    </div>

    <!-- All-Publisher Comparative Table (Mobile Card-Ready + Table View Switcher) -->
    <div class="table-view-toolbar" role="group" aria-label="全版本對照表顯示切換">
      <span class="table-view-hint">📚 108 課綱全版本（康軒・翰林・南一・部編＆技高版本）考點差異矩陣</span>
      <div class="table-view-btns">
        <button type="button" class="table-view-btn active" data-table-mode="auto">📱 自動適配</button>
        <button type="button" class="table-view-btn" data-table-mode="cards">🗂️ 直式圖卡</button>
        <button type="button" class="table-view-btn" data-table-mode="table">📊 完整表格</button>
      </div>
    </div>
    <div class="table-wrap responsive-teaching-wrap" data-table-mode="auto">
      <table class="teaching-table tve-pub-table">
        <caption>${esc(u.title)}｜全版本教材切入脈絡與段考・統測實戰提醒</caption>
        <thead>
          <tr>
            <th scope="col">教材版本與銜接體系</th>
            <th scope="col">單元切入脈絡與核心知識重點</th>
            <th scope="col">段考・期中期末・統測得分要訣</th>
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
      <div class="tve-challenge-opts" role="group" aria-label="統測與段考雙棲挑戰選項">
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
            ? `<strong>🎉 太神啦！一舉攻克「${esc(u.title)}」段考×統測雙棲挑戰！獲得 +25 XP！</strong>`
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
          hooks.toast?.(`🏆 恭喜制霸「${u.title}」統測×段考挑戰！+25 XP！`);
          window.dispatchEvent(new CustomEvent('zhixing:joyful-update'));
        }
      };
    });
  }
}

// Build Gamified Quiz Pool for either a Periodic Exam window OR a TVE Cluster
export function buildGamifiedSprintPool({ mode = 'periodic', examId = '7-1-1', clusterId = 'common', count = 8 } = {}) {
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
        id: `tve-${u.id}`,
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
      const q0 = ed.qs[0];
      pool.push({
        id: `drill-${u.id}-0`,
        unitId: u.id,
        unitTitle: u.title,
        subjectName: subjectById[u.subject]?.name || u.subject,
        badge: `${q0.s}實戰 · ${q0.t}`,
        stem: q0.q,
        options: q0.o,
        answer: q0.a,
        explanation: q0.x.join('\n')
      });
    }
  }

  // Deterministic variety + shuffle on launch
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

// Standalone #/tve Command Hub Page
export function renderTveCommandHub(state = {}) {
  const ts = loadTveState();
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

  return `<div class="tve-hub-page">
    <header class="tve-hero-card">
      <div class="tve-hero-top">
        <div>
          <div class="tve-home-pills">
            <span class="tve-pill gold">🏆 四技二專統測頂標 × 大學學測雙軌領航</span>
            <span class="tve-pill teal">📅 國中 17 次段考・期中・期末全制霸</span>
            <span class="tve-pill blue">📚 108 課綱康軒・翰林・南一・技高全版本</span>
          </div>
          <h1>快樂學好國中全科，段考滿分、統測考到頂標！</h1>
          <p class="tve-hero-lead">專為國中生打造的<strong>「在校段考 ➔ 會考 5A++ ➔ 統測頂標（臺科大／北科大／雲科大／北商大／國北護）」</strong>全攻略指揮中心。把枯燥死背變成<strong>連擊闖關、視覺圖解與全版本精準對照</strong>，每次期中期末考都胸有成竹！</p>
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

    <!-- SECTION 2: TVE Math A / B / C & Common Subject Strategic Table -->
    <section class="panel tve-section-card">
      <div class="tve-sec-title-row">
        ${renderTveVectorIcon('books', 44)}
        <div>
          <span class="tag accent">📊 統測頂標關鍵決策表</span>
          <h2>四技二專統測「數學 A / B / C」與共同科目 × 國中 108 課綱必備基石對照</h2>
        </div>
      </div>
      <div class="table-wrap responsive-teaching-wrap" data-table-mode="auto" style="margin-top:14px;">
        <table class="teaching-table tve-strategy-table">
          <caption>統測共同科目分流架構與國中三年必精熟核心單元一覽表</caption>
          <thead>
            <tr>
              <th scope="col">統測考科類別</th>
              <th scope="col">適用技高招生群類</th>
              <th scope="col">國中 108 課綱決勝基礎（現在必學好！）</th>
              <th scope="col">衝刺全國頂標策略</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" data-label="統測考科">📐 統測數學 A</th>
              <td data-label="適用群類">機械群、動力機械群、土木與建築群、化工群、衛生與護理類</td>
              <td data-label="國中決勝基礎">一元二次方程式、相似形與畢氏定理（三角函數前身）、圓與切線、坐標直線與二次函數極值</td>
              <td data-label="頂標策略">幾何圖形先標邊長比例與直角，函數題配方法求頂點零失誤，穩拿 92+ 分</td>
            </tr>
            <tr>
              <th scope="row" data-label="統測考科">📊 統測數學 B</th>
              <td data-label="適用群類">商業與管理群、設計群、餐旅群、家政群、外語群、農業／食品／海事水產／藝術群</td>
              <td data-label="國中決勝基礎">比例與百分比、二元一次聯立方程式（線性規劃前身）、等差數列、統計圖表四分位數與古典機率</td>
              <td data-label="頂標策略">讀懂商管與生活情境文字轉為不等式／表格，統計與機率題占分極高必拿滿分</td>
            </tr>
            <tr>
              <th scope="row" data-label="統測考科">⚡ 統測數學 C</th>
              <td data-label="適用群類">電機與電子群（電機類、資電類）高階工程運算</td>
              <td data-label="國中決勝基礎">乘法公式與因式分解、根式與指數律、函數圖形斜率變化、幾何向量空間感</td>
              <td data-label="頂標策略">代數化簡速度決定微積分與交流電相量運算流暢度，國中代數務必練到反射直覺</td>
            </tr>
            <tr>
              <th scope="row" data-label="統測考科">📜 統測國文＆英文</th>
              <td data-label="適用群類">全 20 大招生群類共同必考（占總分極高加權比重）</td>
              <td data-label="國中決勝基礎">國文：白話長文推論、核心文言虛字、書信題辭對聯應用文；英文：1,200 單字、五大句型、時態與關代非選造句</td>
              <td data-label="頂標策略">電資與工科考生只要國英穩居 85+ 分，總分直接拉開對手 30–50 分輕鬆錄取臺科／北科！</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- SECTION 3: TVE 8 Flagship Cluster Explorer & Gamified Boss Raid -->
    <section class="panel tve-section-card" id="tve-cluster-explorer">
      <div class="tve-sec-head">
        <div class="tve-sec-title-row">
          ${renderTveVectorIcon('gamepad', 44)}
          <div>
            <span class="tag accent">🚀 統測 20 群類頂標藍圖 × 技高版本對接</span>
            <h2>選擇你的興趣群科：從國中單元直通國立科大頂標</h2>
          </div>
        </div>
        <button type="button" class="button" id="launch-cluster-arena-btn" data-cluster-id="${esc(activeCluster.id)}">🔥 挑戰「${esc(activeCluster.name.split('（')[0])}」頂標闖關賽 →</button>
      </div>

      <div class="tve-cluster-tabs" role="tablist" aria-label="統測八大核心群類">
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
            <small class="subtle">涵蓋統測招生群類</small>
            <strong>${esc(activeCluster.groups)}</strong>
          </div>
          <div>
            <small class="subtle">技高主流教材版本銜接</small>
            <strong>${esc(activeCluster.vhsPublishers)}</strong>
          </div>
          <div>
            <small class="subtle">國立前段科大頂標目標</small>
            <strong>${esc(activeCluster.targetScore)}</strong>
          </div>
        </div>
        <p class="tve-cluster-summary">${esc(activeCluster.summary)}</p>

        <h3>📌 本群類最關鍵的國中先備基石單元（共 ${clusterUnits.length} 課，點擊即可進入深度學習）：</h3>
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

  // Launch Gamified Sprint Arena
  const arenaEl = root.querySelector('#tve-live-arena');
  function launchArena(config) {
    if (!arenaEl) return;
    const questions = buildGamifiedSprintPool(config);
    if (!questions.length) {
      hooks.toast?.('目前此範圍暫無題目，請切換其他範圍！');
      return;
    }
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
      if (idx >= questions.length || shields <= 0) {
        const pct = Math.round((score / questions.length) * 100);
        const bonusXP = score * 15 + maxCombo * 5;
        const ts = loadTveState();
        ts.arenaBestStreak = Math.max(ts.arenaBestStreak || 0, maxCombo);
        ts.arenaCompleted = (ts.arenaCompleted || 0) + 1;
        ts.arenaXP = (ts.arenaXP || 0) + bonusXP;
        saveTveState(ts);
        hooks.activity?.();
        hooks.playChimeTone?.('success');
        window.dispatchEvent(new CustomEvent('zhixing:joyful-update'));

        arenaEl.innerHTML = `<div class="tve-arena-finish">
          <span class="tve-pill gold">🏆 闖關結算報告</span>
          <h2>${shields <= 0 ? '🛡️ 護盾耗盡！雖敗猶榮，觀念補起來下次必勝！' : (pct >= 85 ? '🌟 頂標大滿貫！你的觀念已經具備考場壓制力！' : '🎉 闖關完成！繼續累積連擊直衝頂標！')}</h2>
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
      arenaEl.innerHTML = `<div class="tve-arena-box">
        <div class="tve-arena-topbar">
          <div>
            <span class="tve-pill gold">${esc(config.title)}</span>
            <span class="tve-pill blue">${esc(q.subjectName)} · ${esc(q.unitTitle)}</span>
          </div>
          <div class="tve-arena-hud">
            <span class="tve-hud-pill" data-arena-shields title="護盾生命值">${'🛡️'.repeat(shields)}${'⚪'.repeat(Math.max(0, 3 - shields))}</span>
            <span class="tve-hud-pill combo" data-arena-combo>🔥 連擊 x${combo}</span>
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

      arenaEl.querySelector('#tve-arena-exit')?.addEventListener('click', () => { arenaEl.hidden = true; });
      arenaEl.querySelector('#tve-arena-5050')?.addEventListener('click', (e) => {
        if (used5050 || answered) return;
        used5050 = true;
        e.currentTarget.disabled = true;
        const wrongs = [...arenaEl.querySelectorAll('[data-arena-opt]')].filter(b => Number(b.dataset.arenaOpt) !== q.answer);
        wrongs.slice(0, 2).forEach(b => { b.disabled = true; b.classList.add('is-eliminated'); });
      });

      arenaEl.querySelectorAll('[data-arena-opt]').forEach(btn => {
        btn.onclick = () => {
          if (answered) return;
          answered = true;
          const pick = Number(btn.dataset.arenaOpt);
          const right = pick === q.answer;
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
          if (comboPill) comboPill.textContent = `🔥 連擊 x${combo}`;
          arenaEl.querySelectorAll('[data-arena-opt]').forEach((b, i) => {
            b.disabled = true;
            if (i === q.answer) b.classList.add('is-picked-right');
            else if (i === pick && !right) b.classList.add('is-picked-wrong');
          });
          const fb = arenaEl.querySelector('#tve-arena-fb');
          if (fb) {
            fb.hidden = false;
            fb.innerHTML = `<div class="tve-fb-banner ${right ? 'ok' : 'ng'}">
              <strong>${right ? `✓ 答對了！🔥 連擊 x${combo}（+15 XP）` : `○ 這題選了 (${'ABCD'[pick]})，正解為 (${'ABCD'[q.answer]}) · 護盾 -1`}</strong>
            </div>
            <p style="white-space:pre-line;margin:8px 0 12px;line-height:1.7;">${esc(q.explanation)}</p>
            <button type="button" class="button" id="tve-arena-next">${idx + 1 < questions.length && shields > 0 ? '下一題挑戰 →' : '查看闖關結算 🏆'}</button>`;
            fb.querySelector('#tve-arena-next')?.addEventListener('click', () => {
              idx++;
              answered = false;
              drawArena();
            });
          }
        };
      });
    }

    drawArena();
  }

  const pBtn = root.querySelector('#launch-periodic-arena-btn');
  if (pBtn) {
    pBtn.onclick = () => launchArena({
      mode: 'periodic',
      examId: pBtn.dataset.examId,
      count: 8,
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
        title: `🏆 ${cl.name.split('（')[0]}・統測頂標闖關`
      });
    };
  }
}
