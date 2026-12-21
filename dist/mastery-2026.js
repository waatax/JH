// dist/mastery-2026.js
// 2026-12-01 全站深度教學升級互動引擎：
// 1. 快樂開竅故事 × 黃金秒記口訣
// 2. 段考 ➔ 精熟 ➔ 會考 A++ 頂標 知識進化路徑 SVG Infographic
// 3. 108 課綱四維跨版本實戰術語差異矩陣（支援自動適配／直式圖卡／完整表格切換）
// 4. 每次段考・期中・期末 三階拿分攻略視覺表（70分保底 → 88分變形 → 98+壓軸）
// 5. 國中教育會考 A++ 頂標實戰範例逐階推導實驗室
// 6. 遊戲化評量：30秒段考真假雷區快篩（Combo/XP/Confetti）＋ 3D 跨版本秒懂翻翻卡

import { mastery2026Data } from './mastery-2026-data.js';
import { subjectById } from './curriculum.js';

export { mastery2026Data };

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const STORAGE_KEY = 'zhixing_mastery_2026_v1';

export function loadMastery2026State(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem?.(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (_) {}
  return {
    flippedMastered: {}, // { 'math-1:0': true }
    lightningBest: {},   // { 'math-1': 4 }
    xpTotal: 0
  };
}

export function saveMastery2026State(st, storage = globalThis.localStorage) {
  try {
    storage?.setItem?.(STORAGE_KEY, JSON.stringify(st));
    return true;
  } catch (_) {
    return false;
  }
}

// Lightweight zero-dependency Canvas Confetti celebration (respects prefers-reduced-motion)
export function launchConfetti(durationMs = 2000) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'm26-confetti-canvas';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.remove(); return; }

  const colors = ['#15803d', '#0f766e', '#d97706', '#0369a1', '#eab308', '#10b981', '#f97316'];
  const pieces = Array.from({ length: 68 }, () => ({
    x: Math.random() * canvas.width,
    y: -15 - Math.random() * 140,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 4.5,
    vy: 2.8 + Math.random() * 4.2,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.22,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  const start = performance.now();
  function frame(now) {
    const elapsed = now - start;
    if (elapsed > durationMs) {
      canvas.remove();
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const alpha = elapsed > durationMs * 0.72 ? Math.max(0, 1 - (elapsed - durationMs * 0.72) / (durationMs * 0.28)) : 1;
    ctx.globalAlpha = alpha;
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Per-unit adaptive SVG Infographic: 國中段考 ➔ 精熟變形 ➔ 會考 A++ 頂標 知識進化路徑
export function renderUnitUpgradeInfograph(u, m) {
  const subj = subjectById[u.subject]?.name || u.subject;
  const targetShort = String(m.tveTopTierDeepDive?.targetExam || '國中教育會考 A++ 頂標').slice(0, 18);
  const titleShort = String(u.title || '').slice(0, 14);
  return `<figure class="m26-infograph-card" aria-label="${esc(u.title)} 段考至會考 A++ 頂標三階知識升維圖解">
    <div class="m26-infograph-head">
      <span class="m26-kicker-pill">🗺️ 知識升維全景圖表 · ONE-GLANCE MASTERY PATH</span>
      <button type="button" class="button small ghost m26-svg-zoom-btn" title="放大高清檢視圖表">🔍 放大圖表</button>
    </div>
    <div class="m26-svg-wrap">
      <svg viewBox="0 0 740 212" width="100%" class="m26-svg" role="img" aria-label="${esc(u.title)}：段考基礎保底、素養跨版變形與國中會考 A++ 頂標升維路徑">
        <rect x="2" y="2" width="736" height="208" rx="16" fill="var(--svg-bg, #f8fbf9)" stroke="var(--svg-border, #d6dfd9)" stroke-width="1.5"/>
        <!-- Track line -->
        <line x1="80" y1="38" x2="660" y2="38" stroke="var(--svg-border, #cbd5e1)" stroke-width="4" stroke-linecap="round"/>
        <line x1="80" y1="38" x2="660" y2="38" stroke="var(--svg-teal, #0f766e)" stroke-width="4" stroke-dasharray="10,6" stroke-linecap="round" opacity=".55"/>

        <!-- Node 1: Periodic Exam Base -->
        <g transform="translate(20, 22)">
          <circle cx="108" cy="16" r="14" fill="var(--svg-green, #15803d)"/>
          <text x="108" y="21" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">1</text>
          <rect x="0" y="40" width="216" height="134" rx="12" fill="var(--svg-card, #ffffff)" stroke="var(--svg-green, #15803d)" stroke-width="1.8"/>
          <rect x="10" y="50" width="196" height="26" rx="7" fill="var(--svg-tint-green, #eef8f2)"/>
          <text x="108" y="67.5" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #15803d)">段考保底 70➔88 分</text>
          <text x="14" y="96" font-size="12" font-weight="700" fill="var(--svg-ink, #19332a)">📚 康軒・翰林・南一全譯</text>
          <text x="14" y="118" font-size="11.5" fill="var(--svg-muted, #475569)">主題：${esc(titleShort)}</text>
          <text x="14" y="140" font-size="11.5" fill="var(--svg-muted, #475569)">策略：口訣錨定＋3秒防呆</text>
          <rect x="14" y="150" width="188" height="16" rx="6" fill="var(--svg-tint-green, #eef8f2)"/>
          <rect x="14" y="150" width="132" height="16" rx="6" fill="var(--svg-green, #15803d)" opacity=".82"/>
          <text x="196" y="162" text-anchor="end" font-size="10" font-weight="800" fill="var(--svg-green, #15803d)">基礎盤</text>
        </g>

        <!-- Node 2: Midterm/Final Top & CAP -->
        <g transform="translate(262, 22)">
          <circle cx="108" cy="16" r="14" fill="var(--svg-blue, #0369a1)"/>
          <text x="108" y="21" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">2</text>
          <rect x="0" y="40" width="216" height="134" rx="12" fill="var(--svg-card, #ffffff)" stroke="var(--svg-blue, #0369a1)" stroke-width="1.8"/>
          <rect x="10" y="50" width="196" height="26" rx="7" fill="var(--svg-tint-blue, #edf5fc)"/>
          <text x="108" y="67.5" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0369a1)">段考 98+ ＆ 素養精熟</text>
          <text x="14" y="96" font-size="12" font-weight="700" fill="var(--svg-ink, #19332a)">⚡ 真假雷區快篩 × 翻翻卡</text>
          <text x="14" y="118" font-size="11.5" fill="var(--svg-muted, #475569)">科別：${esc(subj)} · ${u.grade}${u.term === 1 ? '上' : '下'}</text>
          <text x="14" y="140" font-size="11.5" fill="var(--svg-muted, #475569)">策略：拆解變形＋逐項排錯</text>
          <rect x="14" y="150" width="188" height="16" rx="6" fill="var(--svg-tint-blue, #edf5fc)"/>
          <rect x="14" y="150" width="160" height="16" rx="6" fill="var(--svg-blue, #0369a1)" opacity=".85"/>
          <text x="196" y="162" text-anchor="end" font-size="10" font-weight="800" fill="var(--svg-blue, #0369a1)">精熟盤</text>
        </g>

        <!-- Node 3: CAP A++ Top-Tier -->
        <g transform="translate(504, 22)">
          <circle cx="108" cy="16" r="14" fill="var(--svg-amber, #b45309)"/>
          <text x="108" y="21" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">3</text>
          <rect x="0" y="40" width="216" height="134" rx="12" fill="var(--svg-card, #ffffff)" stroke="var(--svg-amber, #b45309)" stroke-width="2"/>
          <rect x="10" y="50" width="196" height="26" rx="7" fill="var(--svg-tint-amber, #fff7ea)"/>
          <text x="108" y="67.5" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-amber, #b45309)">🏆 國中會考 A++ 頂標</text>
          <text x="14" y="96" font-size="12" font-weight="700" fill="var(--svg-ink, #19332a)">🚀 跨科素養與會考 A++ 精熟</text>
          <text x="14" y="118" font-size="11.5" fill="var(--svg-muted, #475569)">對接：${esc(targetShort)}</text>
          <text x="14" y="140" font-size="11.5" fill="var(--svg-muted, #475569)">策略：15秒速解＋壓軸題演練</text>
          <rect x="14" y="150" width="188" height="16" rx="6" fill="var(--svg-tint-amber, #fff7ea)"/>
          <rect x="14" y="150" width="188" height="16" rx="6" fill="var(--svg-amber, #b45309)" opacity=".88"/>
          <text x="108" y="162" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">A++ 頂標制霸 100%</text>
        </g>
      </svg>
    </div>
  </figure>`;
}

export function renderMasteryUpgradeSection(u, { idPrefix = 'step' } = {}) {
  const m = mastery2026Data[u?.id];
  if (!m) return '';
  const st = loadMastery2026State();
  const masteredCards = (m.flipCards || []).filter((_, i) => st.flippedMastered?.[`${u.id}:${i}`]).length;
  const bestLightning = st.lightningBest?.[u.id] || 0;
  const td = m.tveTopTierDeepDive || {};
  const tierColors = ['green', 'blue', 'amber'];
  const tierPcts = [70, 88, 100];

  return `<section class="lesson-step m26-mastery-section" id="${esc(idPrefix)}-mastery-2026" aria-label="${esc(u.title)} 快樂精熟、全版本翻譯、段考三階攻略與會考 A++ 頂標實戰">
    <div class="step-label">JOYFUL MASTERY × ALL-PUBLISHER × MIDTERM/FINAL × CAP A++ TOP-TIER</div>
    <header class="m26-header">
      <div>
        <div class="tve-badge-strip">
          <span class="tve-pill teal">✨ 快樂開竅故事＋記憶口訣</span>
          <span class="tve-pill blue">📚 跨版本考卷術語全譯</span>
          <span class="tve-pill gold">🏆 會考 A++ 頂標實戰精講</span>
        </div>
        <h2>段考滿分 × 會考頂標深度攻略艙：${esc(u.title)}</h2>
      </div>
      <div class="m26-mini-hud">
        <span class="m26-hud-pill" data-m26-lightning-best="${esc(u.id)}">⚡ 快篩最高 ${bestLightning}/${(m.lightningChecks || []).length}</span>
        <span class="m26-hud-pill" data-m26-flip-count="${esc(u.id)}">🃏 翻卡精熟 ${masteredCards}/${(m.flipCards || []).length}</span>
      </div>
    </header>

    <!-- 1. Joyful Story + Memory Hook Split Cards -->
    <div class="m26-story-grid">
      <article class="m26-story-card is-story">
        <div class="m26-card-tag">🌈 快樂開竅故事・生活秒懂超連結</div>
        <p>${esc(m.joyfulStory)}</p>
      </article>
      <article class="m26-story-card is-hook">
        <div class="m26-card-tag">🎵 黃金秒記口訣・腦內圖像鎖死</div>
        <p>${esc(m.memoryHook)}</p>
      </article>
    </div>

    <!-- 2. Adaptive SVG Upgrade Path Infographic -->
    ${renderUnitUpgradeInfograph(u, m)}

    <!-- 3. All-Publisher Terminology & Exam Translation Matrix -->
    <div class="m26-block">
      <div class="table-view-toolbar" role="group" aria-label="四版本實戰術語對照表切換">
        <span class="table-view-hint">📚 108 課綱四維版本實戰差異與考卷術語翻譯表（康軒／翰林／南一／部編會考）</span>
        <div class="table-view-btns">
          <button type="button" class="table-view-btn active" data-table-mode="auto">📱 自動適配</button>
          <button type="button" class="table-view-btn" data-table-mode="cards">🗂️ 直式圖卡</button>
          <button type="button" class="table-view-btn" data-table-mode="table">📊 完整表格</button>
        </div>
      </div>
      <div class="table-wrap responsive-teaching-wrap" data-table-mode="auto">
        <table class="teaching-table m26-pub-table">
          <caption>${esc(u.title)}｜各版本教材切入差異、考卷名詞翻譯與段考會考對接</caption>
          <thead>
            <tr>
              <th scope="col">教材版本</th>
              <th scope="col">章節切入特色與名詞／圖表差異</th>
              <th scope="col">段考・會考考卷翻譯與拿分提醒</th>
            </tr>
          </thead>
          <tbody>
            ${(m.publisherTranslation || []).map(([ed, focus, tip]) => `
              <tr>
                <th scope="row" data-label="教材版本">${esc(ed)}</th>
                <td data-label="版本切入與差異">${esc(focus)}</td>
                <td data-label="考卷翻譯與拿分提醒">${esc(tip)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- 4. Midterm & Final 3-Tier Score Ladder -->
    <div class="m26-block">
      <div class="m26-block-head">
        <h3>🪜 每次段考・期中・期末 三階拿分攻略（基礎保底 ➔ 進階變形 ➔ 壓軸頂尖）</h3>
        <span class="subtle">先鎖死基本盤，再逐階攻克班排前 5% 關鍵題</span>
      </div>
      <div class="m26-ladder-grid">
        ${(m.midtermFinalLadder || []).map((lv, idx) => `
          <article class="m26-ladder-card tier-${tierColors[idx % 3]}">
            <div class="m26-ladder-top">
              <span class="m26-tier-badge">STAGE 0${idx + 1}</span>
              <strong>${esc(lv.tier)}</strong>
            </div>
            <div class="m26-ladder-meter" aria-hidden="true">
              <div class="m26-ladder-fill" style="width:${tierPcts[idx % 3]}%"></div>
            </div>
            <dl class="m26-ladder-dl">
              <dt>👀 考卷出題長相</dt>
              <dd>${esc(lv.pattern)}</dd>
              <dt>🧭 三步穩拿分 SOP</dt>
              <dd>${esc(lv.sop)}</dd>
              <dt>⏱️ 考場 3 秒防呆檢核</dt>
              <dd>${esc(lv.check3s)}</dd>
            </dl>
          </article>
        `).join('')}
      </div>
    </div>

    <!-- 5. CAP A++ Top-Tier Worked Deep Dive Lab -->
    <div class="m26-block m26-tve-lab">
      <div class="m26-tve-lab-head">
        <div>
          <span class="tve-pill gold">🏆 國中教育會考 A++ 頂標實戰精講</span>
          <h3>對接考科：${esc(td.targetExam || '')}</h3>
        </div>
        <button type="button" class="button small secondary" data-m26-reveal-all="${esc(u.id)}">👁️ 展開全部 5 步推導</button>
      </div>
      <p class="m26-bridge-lead"><strong>🌉 段考基礎 ➔ 會考 A++ 升維橋梁：</strong>${esc(td.bridgeConcept || '')}</p>
      <div class="m26-worked-box">
        <div class="m26-worked-label">📝 會考 A++ 頂標實戰典範題</div>
        <p class="m26-worked-stem">${esc(td.workedProblem || '')}</p>
        <div class="m26-steps-wrap" data-m26-steps="${esc(u.id)}">
          ${(td.expertSteps || []).map((step, i) => `
            <details class="m26-step-item" ${i === 0 ? 'open' : ''}>
              <summary><span class="m26-step-num">STEP ${i + 1}</span> 點擊檢視第 ${i + 1} 步專家推演</summary>
              <p>${esc(step)}</p>
            </details>
          `).join('')}
        </div>
        <div class="m26-speed-hack">
          <strong>⚡ 考場 15 秒速解心法：</strong>
          <span>${esc(td.speedHack || '')}</span>
        </div>
      </div>
    </div>

    <!-- 6. Gamified Assessment 1: 30-Second True/False Lightning Check -->
    <div class="m26-block m26-lightning-arena" data-m26-lightning="${esc(u.id)}">
      <div class="m26-game-head">
        <div>
          <span class="tve-pill teal">🎮 遊戲化即時評量 #1</span>
          <h3>⚡ 30 秒段考真假雷區快篩（破除頭號易錯迷思）</h3>
        </div>
        <div class="m26-game-stats">
          <span class="m26-combo-badge" data-m26-l-combo>🔥 連擊 x0</span>
          <span class="m26-xp-badge" data-m26-l-xp>⭐ +0 XP</span>
          <button type="button" class="button small ghost" data-m26-l-reset>↺ 重玩</button>
        </div>
      </div>
      <div class="m26-lightning-list">
        ${(m.lightningChecks || []).map((lc, i) => `
          <article class="m26-lc-card" data-lc-idx="${i}" data-lc-truth="${lc.isTrue ? 'true' : 'false'}">
            <div class="m26-lc-top">
              <span class="m26-lc-num">快篩 0${i + 1}</span>
              <p class="m26-lc-stmt">${esc(lc.stmt)}</p>
            </div>
            <div class="m26-lc-btns" role="group" aria-label="第 ${i + 1} 題是非判斷">
              <button type="button" class="m26-tf-btn is-true" data-tf-pick="true">⭕ 正確（無誤）</button>
              <button type="button" class="m26-tf-btn is-false" data-tf-pick="false">❌ 有陷阱（錯誤）</button>
            </div>
            <div class="m26-lc-fb" hidden>
              <div class="m26-lc-verdict"></div>
              <p>${esc(lc.explain)}</p>
            </div>
          </article>
        `).join('')}
      </div>
      <div class="m26-lc-summary" data-m26-l-summary hidden></div>
    </div>

    <!-- 7. Gamified Assessment 2: 3D All-Publisher Interactive Flip Cards -->
    <div class="m26-block m26-flip-section" data-m26-flips="${esc(u.id)}">
      <div class="m26-game-head">
        <div>
          <span class="tve-pill blue">🎮 遊戲化主動回想 #2</span>
          <h3>🃏 跨版本秒懂 3D 翻翻卡（點擊翻面核對＋標記已記熟）</h3>
        </div>
        <div class="m26-game-stats">
          <button type="button" class="button small ghost" data-m26-flip-all>🔄 全部翻面</button>
        </div>
      </div>
      <div class="m26-flip-grid">
        ${(m.flipCards || []).map((fc, i) => {
          const fKey = `${u.id}:${i}`;
          const isM = Boolean(st.flippedMastered?.[fKey]);
          return `<article class="m26-flip-card ${isM ? 'is-mastered' : ''}" data-flip-idx="${i}" data-flip-key="${esc(fKey)}">
            <div class="m26-flip-face m26-flip-front">
              <div class="m26-flip-top">
                <span class="m26-flip-badge">CARD 0${i + 1}</span>
                <span class="m26-flip-state">${isM ? '✅ 已記熟' : '👆 點擊翻看正解'}</span>
              </div>
              <p class="m26-flip-q">${esc(fc.front)}</p>
              <button type="button" class="button small secondary m26-flip-toggle-btn">🔄 翻開秒懂解析</button>
            </div>
            <div class="m26-flip-face m26-flip-back" hidden>
              <div class="m26-flip-top">
                <span class="m26-flip-badge is-back">💡 秒懂法則</span>
                <button type="button" class="button small ghost m26-flip-toggle-btn">↩ 翻回題目</button>
              </div>
              <p class="m26-flip-rule"><strong>核心規則：</strong>${esc(fc.backRule)}</p>
              <p class="m26-flip-ex"><strong>實例對照：</strong>${esc(fc.backExample)}</p>
              <p class="m26-flip-alert"><strong>⚠️ 段考提醒：</strong>${esc(fc.examAlert)}</p>
              <button type="button" class="button small ${isM ? 'secondary' : ''} m26-flip-master-btn" data-master-key="${esc(fKey)}">${isM ? '✅ 已標記記熟（點擊取消）' : '⭐ 我已完全記熟 (+5 XP)'}</button>
            </div>
          </article>`;
        }).join('')}
      </div>
    </div>
  </section>`;
}

export function wireMasteryUpgradeSection(root, u, hooks = {}) {
  if (!root || !u) return;
  const sec = root.querySelector('.m26-mastery-section');
  if (!sec || sec.dataset.wired) return;
  sec.dataset.wired = 'true';

  // 1. Zoom SVG infographic modal integration
  sec.querySelectorAll('.m26-svg-zoom-btn').forEach(btn => {
    btn.onclick = () => {
      const svg = sec.querySelector('.m26-svg-wrap')?.innerHTML || '';
      const modal = document.getElementById('kp-zoom-modal');
      const mTitle = document.getElementById('kp-zoom-title');
      const mBody = document.getElementById('kp-zoom-content');
      if (modal && mTitle && mBody) {
        mTitle.textContent = `${u.title}｜段考 ➔ 精熟 ➔ 國中會考 A++ 頂標 知識進化全景圖`;
        mBody.innerHTML = svg;
        if (typeof modal.showModal === 'function') modal.showModal();
        else modal.setAttribute('open', 'true');
      }
    };
  });

  // 2. Reveal all TVE worked example steps toggle
  const revAllBtn = sec.querySelector(`[data-m26-reveal-all="${u.id}"]`);
  const stepsWrap = sec.querySelector(`[data-m26-steps="${u.id}"]`);
  if (revAllBtn && stepsWrap) {
    let allOpen = false;
    revAllBtn.onclick = () => {
      allOpen = !allOpen;
      stepsWrap.querySelectorAll('details').forEach((d, idx) => { d.open = allOpen || idx === 0; });
      revAllBtn.textContent = allOpen ? '🔼 收合後續步驟' : '👁️ 展開全部 5 步推導';
    };
  }

  // 3. Lightning True/False Check Game
  const arena = sec.querySelector(`[data-m26-lightning="${u.id}"]`);
  if (arena) {
    const cards = [...arena.querySelectorAll('.m26-lc-card')];
    const comboEl = arena.querySelector('[data-m26-l-combo]');
    const xpEl = arena.querySelector('[data-m26-l-xp]');
    const summaryEl = arena.querySelector('[data-m26-l-summary]');
    const resetBtn = arena.querySelector('[data-m26-l-reset]');
    let combo = 0, score = 0, answered = 0, xp = 0;

    function updateHud() {
      if (comboEl) comboEl.textContent = combo >= 3 ? `🔥 狂熱連擊 x${combo}` : `🔥 連擊 x${combo}`;
      if (xpEl) xpEl.textContent = `⭐ +${xp} XP`;
      if (answered === cards.length && cards.length > 0 && summaryEl) {
        const st = loadMastery2026State();
        const prevBest = st.lightningBest?.[u.id] || 0;
        if (score > prevBest) {
          if (!st.lightningBest) st.lightningBest = {};
          st.lightningBest[u.id] = score;
          st.xpTotal = (st.xpTotal || 0) + xp;
          saveMastery2026State(st);
          const bestPill = sec.querySelector(`[data-m26-lightning-best="${u.id}"]`);
          if (bestPill) bestPill.textContent = `⚡ 快篩最高 ${score}/${cards.length}`;
        }
        summaryEl.hidden = false;
        const perfect = score === cards.length;
        summaryEl.className = `m26-lc-summary ${perfect ? 'is-perfect' : ''}`;
        summaryEl.innerHTML = perfect
          ? `🏆 <strong>滿貫制霸 ${score}/${cards.length}！</strong>本課所有段考雷區都被你看穿啦！獲得 <strong>+${xp} XP</strong>！`
          : `✨ 完成快篩！答對 <strong>${score}/${cards.length}</strong> 題（+${xp} XP）。看懂紅色地雷後，按右上「↺ 重玩」衝刺 100% 吧！`;
        if (perfect) {
          launchConfetti(1900);
          hooks.playChimeTone?.('success');
        }
        hooks.activity?.();
        window.dispatchEvent(new CustomEvent('zhixing:joyful-update'));
      }
    }

    cards.forEach(card => {
      const truth = card.dataset.lcTruth;
      const btns = [...card.querySelectorAll('[data-tf-pick]')];
      const fb = card.querySelector('.m26-lc-fb');
      const verdict = card.querySelector('.m26-lc-verdict');

      btns.forEach(btn => {
        btn.onclick = () => {
          if (card.dataset.done) return;
          card.dataset.done = '1';
          answered++;
          const pick = btn.dataset.tfPick;
          const ok = pick === truth;
          card.classList.add(ok ? 'is-ok' : 'is-ng');
          btns.forEach(b => {
            b.disabled = true;
            if (b.dataset.tfPick === truth) b.classList.add('is-right-ans');
            else if (b === btn && !ok) b.classList.add('is-wrong-ans');
          });
          if (ok) {
            score++;
            combo++;
            const gain = 10 + (combo >= 3 ? 5 : 0);
            xp += gain;
            hooks.playChimeTone?.('success');
            if (verdict) verdict.innerHTML = `<strong class="ok">✓ 判斷精準！🔥 連擊 x${combo}（+${gain} XP）</strong>`;
          } else {
            combo = 0;
            if (verdict) verdict.innerHTML = `<strong class="ng">⚠️ 踩到段考陷阱啦！正確答案是「${truth === 'true' ? '⭕ 正確' : '❌ 有陷阱（錯誤）'}」</strong>`;
          }
          if (fb) fb.hidden = false;
          updateHud();
        };
      });
    });

    if (resetBtn) {
      resetBtn.onclick = () => {
        combo = 0; score = 0; answered = 0; xp = 0;
        cards.forEach(card => {
          delete card.dataset.done;
          card.classList.remove('is-ok', 'is-ng');
          card.querySelectorAll('[data-tf-pick]').forEach(b => {
            b.disabled = false;
            b.classList.remove('is-right-ans', 'is-wrong-ans');
          });
          const fb = card.querySelector('.m26-lc-fb');
          if (fb) fb.hidden = true;
        });
        if (summaryEl) summaryEl.hidden = true;
        updateHud();
      };
    }
  }

  // 4. Interactive 3D Flip Cards
  const flipSec = sec.querySelector(`[data-m26-flips="${u.id}"]`);
  if (flipSec) {
    const cards = [...flipSec.querySelectorAll('.m26-flip-card')];
    const flipAllBtn = flipSec.querySelector('[data-m26-flip-all]');
    let flippedAll = false;

    function toggleCard(card, forceBack) {
      const front = card.querySelector('.m26-flip-front');
      const back = card.querySelector('.m26-flip-back');
      if (!front || !back) return;
      const showBack = forceBack !== undefined ? forceBack : back.hidden;
      front.hidden = showBack;
      back.hidden = !showBack;
      card.classList.toggle('is-flipped', showBack);
    }

    cards.forEach(card => {
      card.querySelectorAll('.m26-flip-toggle-btn').forEach(btn => {
        btn.onclick = () => toggleCard(card);
      });
      const mBtn = card.querySelector('.m26-flip-master-btn');
      if (mBtn) {
        mBtn.onclick = () => {
          const key = mBtn.dataset.masterKey;
          const st = loadMastery2026State();
          if (!st.flippedMastered) st.flippedMastered = {};
          const nowMastered = !st.flippedMastered[key];
          st.flippedMastered[key] = nowMastered;
          if (nowMastered) st.xpTotal = (st.xpTotal || 0) + 5;
          saveMastery2026State(st);
          card.classList.toggle('is-mastered', nowMastered);
          const stateLbl = card.querySelector('.m26-flip-state');
          if (stateLbl) stateLbl.textContent = nowMastered ? '✅ 已記熟' : '👆 點擊翻看正解';
          mBtn.textContent = nowMastered ? '✅ 已標記記熟（點擊取消）' : '⭐ 我已完全記熟 (+5 XP)';
          mBtn.classList.toggle('secondary', nowMastered);
          const count = cards.filter(c => st.flippedMastered[c.dataset.flipKey]).length;
          const pill = sec.querySelector(`[data-m26-flip-count="${u.id}"]`);
          if (pill) pill.textContent = `🃏 翻卡精熟 ${count}/${cards.length}`;
          if (nowMastered) {
            hooks.playChimeTone?.('success');
            hooks.activity?.();
            hooks.toast?.(count === cards.length ? '🎉 恭喜本課 4 張翻翻卡全數記熟！' : '⭐ 翻翻卡精熟 +1！+5 XP！');
            if (count === cards.length) launchConfetti(1600);
          }
        };
      }
    });

    if (flipAllBtn) {
      flipAllBtn.onclick = () => {
        flippedAll = !flippedAll;
        cards.forEach(c => toggleCard(c, flippedAll));
        flipAllBtn.textContent = flippedAll ? '↩ 全部翻回題目' : '🔄 全部翻面';
      };
    }
  }
}
