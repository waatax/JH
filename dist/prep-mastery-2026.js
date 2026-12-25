// dist/prep-mastery-2026.js
// 2026-12-21 課綱貫通 × 「預備・段考・會考」充分教學、三階例題解析與真實生活應用互動艙
import './short-card.js';
import { subjectById } from './curriculum.js';

// 每科一個 JSON，進入課程時才下載；同一科只下載一次。
const packs = new Map();

export function loadPrepMastery(subject) {
  const hit = packs.get(subject);
  if (hit) return hit.data ? Promise.resolve(hit.data) : hit.promise;
  const entry = {};
  entry.promise = fetch(`./prep-mastery/${subject}.json`)
    .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
    .then(data => (entry.data = data))
    .catch(err => { packs.delete(subject); throw err; });
  packs.set(subject, entry);
  return entry.promise;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// 先跳脫 HTML，再把 **粗體** 轉成 <strong>
const rich = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*\*/g, '');
// 清單本身已有編號，移除文字開頭重複的「步驟 1」
const step = s => rich(String(s ?? '').replace(/^步驟\s*[\d一二三四五六]+\s*[：:.、]?\s*/, ''));

const LETTERS = ['A', 'B', 'C', 'D'];
const STORAGE_KEY = 'zhixing_prep_mastery_2026_v1';

function loadState() {
  try {
    const raw = globalThis.localStorage?.getItem?.(STORAGE_KEY);
    const st = raw && JSON.parse(raw);
    if (st && typeof st === 'object') return { solved: st.solved || {}, labChecked: st.labChecked || {} };
  } catch {}
  return { solved: {}, labChecked: {} };
}

function saveState(st) {
  try { globalThis.localStorage?.setItem?.(STORAGE_KEY, JSON.stringify(st)); } catch {}
}

function renderInteractiveProblem({ uid, key, badge, title, stem, options, answer, steps, diagnostics, extraLabel, extraText }) {
  return `
    <div class="pm26-problem-card" data-pm-qid="${esc(key)}" data-pm-ans="${answer}">
      <div class="pm26-problem-head">
        <span class="pm26-tier-badge">${esc(badge)}</span>
        <h4>${rich(title)}</h4>
      </div>
      <p class="pm26-stem">${rich(stem)}</p>
      <div class="pm26-options" role="group" aria-label="${esc(title)}選項">
        ${(options || []).map((opt, idx) => `
          <button type="button" class="pm26-opt-btn" data-pm-opt="${idx}">
            <span class="pm26-opt-letter">${LETTERS[idx]}</span>
            <span class="pm26-opt-text">${rich(opt)}</span>
          </button>
        `).join('')}
      </div>
      <div class="pm26-controls">
        <button type="button" class="button small ghost pm26-reveal-btn">📖 看解析與逐選項診斷</button>
      </div>
      <div class="pm26-solution" hidden>
        <div class="pm26-verdict" role="status"></div>
        <div class="pm26-steps-box">
          <strong>📐 解題步驟：</strong>
          <ol>${(steps || []).map(st => `<li>${step(st)}</li>`).join('')}</ol>
        </div>
        <div class="pm26-diag-box">
          <strong>🔍 A／B／C／D 逐選項診斷：</strong>
          <div class="pm26-diag-grid">
            ${(diagnostics || []).map((d, idx) => `
              <div class="pm26-diag-row ${idx === answer ? 'is-ans' : ''}">
                <span class="pm26-diag-lbl">(${LETTERS[idx]})${idx === answer ? ' ✓ 正解' : ''}</span>
                <span>${rich(d)}</span>
              </div>
            `).join('')}
          </div>
        </div>
        ${extraText ? `<div class="pm26-mistake-box"><strong>${esc(extraLabel || '🛡️ 易錯避坑')}：</strong>${rich(extraText)}</div>` : ''}
      </div>
    </div>
  `;
}

const SECTION_ID = 'step-prep-mastery-2026';

function studioLabelsFor(subject) {
  if (subject === 'math') return { clinic: '錯解診所', item: '題目', written: '完整書寫示範（非選擇題）', summary: '先在紙上寫完，再對照完整解答', drill: '變式快練' };
  if (subject === 'chinese' || subject === 'english') return { clinic: '閱讀與語法診所', item: '文本／句型情境', written: '完整申論與書寫示範', summary: '先寫下自己的分析或改寫，再對照示範', drill: '變式快練' };
  if (['biology', 'physics', 'chemistry', 'earth'].includes(subject)) return { clinic: '實驗與推導診所', item: '探究／計算題目', written: '完整探究與推導書寫示範', summary: '先在紙上寫出變因或推導，再對照示範', drill: '變式快練' };
  if (['history', 'geography', 'civics'].includes(subject)) return { clinic: '史料與圖表診所', item: '素養分析情境', written: '跨文本／圖表完整論述示範', summary: '先整理自己的推論與依據，再對照示範', drill: '變式快練' };
  return { clinic: '做法診所', item: '情境', written: '任務完整示範', summary: '先寫下自己的作法，再對照示範', drill: '想一想' };
}

function renderStudio(u, st, pfx = 'pm26') {
  const { clinic, written, drills } = st;
  const lbl = studioLabelsFor(u.subject);
  return `
    <div class="pm26-panel" data-pm-panel="studio" id="${pfx}-panel-studio" role="tabpanel" aria-labelledby="${pfx}-tab-studio" hidden>
      <article class="pm26-card">
        <h3>🩺 ${lbl.clinic}：找出從哪一步開始出錯</h3>
        <p class="pm26-stem"><strong>${lbl.item}：</strong>${rich(clinic.problem)}</p>
        <p><strong>某位同學的作法：</strong></p>
        <ol class="pm26-list">${clinic.work.map(w => `<li>${rich(w)}</li>`).join('')}</ol>
        <details class="pm26-task-item"><summary>想好是哪一步之後，再看診斷</summary>
          <div class="pm26-task-guide"><p><strong>第 ${clinic.errorAt} 步開始出錯。</strong>${rich(clinic.why)}</p><p><strong>正確作法：</strong>${rich(clinic.fix)}</p></div>
        </details>
      </article>
      <article class="pm26-card pm26-gap">
        <h3>✍️ ${lbl.written}</h3>
        <p class="pm26-stem">${rich(written.stem)}</p>
        <details class="pm26-task-item"><summary>${lbl.summary}</summary>
          <div class="pm26-task-guide"><ol class="pm26-list">${written.solution.map(s => `<li>${rich(s)}</li>`).join('')}</ol></div>
        </details>
        <div class="pm26-rubric-box"><h4>對照自己的寫法</h4>
          <div class="pm26-rubric-list">${written.checks.map((c, i) => `
            <label class="pm26-rubric-row"><input type="checkbox" data-pm-rubric="${esc(u.id)}:w${i}"><span>${rich(c)}</span></label>`).join('')}
          </div>
        </div>
      </article>
      <article class="pm26-card pm26-gap">
        <h3>🔁 ${lbl.drill}（${drills.length} 題）</h3>
        <div class="pm26-tasks-stack">${drills.map((d, i) => `
          <details class="pm26-task-item"><summary>${i + 1}. ${rich(d.q)}</summary>
            <div class="pm26-task-guide"><p><strong>答案：</strong>${rich(d.a)}</p><p>${rich(d.why)}</p></div>
          </details>`).join('')}
        </div>
      </article>
    </div>`;
}

// 資料尚未下載時先輸出外框，由 wirePrepMasterySection 下載後補上內容
export function renderPrepMasterySection(u, { idPrefix = 'step' } = {}) {
  const secId = `${idPrefix}-prep-mastery-2026`;
  const m = packs.get(u.subject)?.data?.[u.id];
  if (m) return renderPrepMasteryContent(u, m, { idPrefix });
  return `
  <section class="lesson-step pm26-section" id="${esc(secId)}" data-unit="${esc(u.id)}" data-pm-prefix="${esc(idPrefix)}" data-pm-pending="1">
    <div class="step-label">預備 × 段考 × 會考</div>
    <h2>🎓 ${esc(u.title)}：預備、段考、會考完整教學</h2>
    <p class="pm26-loading muted" role="status">教學內容載入中…</p>
  </section>`;
}

export function renderPrepMasteryContent(u, m, { idPrefix = 'step' } = {}) {
  const secId = `${idPrefix}-prep-mastery-2026`;
  const pfx = idPrefix === 'step' ? 'pm26' : `${idPrefix}-pm26`;
  const subj = subjectById[u.subject]?.name || u.subject;
  const pb = m.prepBridge;
  const td = m.teachingDeepDive;
  const exs = m.workedExamples || [];
  const lab = m.appliedLab;
  const termTxt = `${u.grade}年級${u.term === 1 ? '上' : '下'}學期`;

  return `
  <section class="lesson-step pm26-section" id="${esc(secId)}" data-unit="${esc(u.id)}" data-pm-prefix="${esc(idPrefix)}">
    <div class="step-label">預備 × 段考 × 會考</div>
    <div class="pm26-hero">
      <div>
        <span class="pm26-eyebrow">觀念辨析・分級例題・生活應用</span>
        <h2>🎓 ${esc(u.title)}：預備、段考、會考完整教學</h2>
        <p class="pm26-lead">${esc(subj)}（${termTxt}）：先釐清易混觀念，再學解題方法，接著做分級例題，最後用在生活情境。題目皆為原創，非會考原題。</p>
      </div>
      <div class="pm26-hero-actions">
        ${m.capCount ? `<a class="button small" href="./practice/?unit=${esc(u.id)}">🎯 練本單元歷屆會考題（${m.capCount} 題）</a>` : ''}
        <a class="button small secondary" href="./syllabus/">📚 回 108 課綱總表</a>
      </div>
    </div>

    <div class="pm26-tabs" role="tablist" aria-label="預備、教學、例題、應用切換">
      <button type="button" class="pm26-tab active" role="tab" aria-selected="true" id="${pfx}-tab-prep" aria-controls="${pfx}-panel-prep" data-pm-tab="prep">🌱 1. 課前預備與觀念辨析</button>
      <button type="button" class="pm26-tab" role="tab" aria-selected="false" id="${pfx}-tab-teach" aria-controls="${pfx}-panel-teach" data-pm-tab="teach">📐 2. 解題方法與考點</button>
      <button type="button" class="pm26-tab" role="tab" aria-selected="false" id="${pfx}-tab-examples" aria-controls="${pfx}-panel-examples" data-pm-tab="examples">✍️ 3. 分級例題（${exs.length}題）</button>
      <button type="button" class="pm26-tab" role="tab" aria-selected="false" id="${pfx}-tab-apply" aria-controls="${pfx}-panel-apply" data-pm-tab="apply">🌍 4. 生活應用</button>
      ${m.studio ? `<button type="button" class="pm26-tab" role="tab" aria-selected="false" id="${pfx}-tab-studio" aria-controls="${pfx}-panel-studio" data-pm-tab="studio">🩺 5. 找錯與完整示範</button>` : ''}
    </div>

    <!-- Panel 1: Prep Bridge -->
    <div class="pm26-panel active" data-pm-panel="prep" id="${pfx}-panel-prep" role="tabpanel" aria-labelledby="${pfx}-tab-prep">
      <div class="pm26-two-col">
        <article class="pm26-card">
          <h3>🔗 先備知識銜接橋樑</h3>
          <p>${rich(pb.prerequisite)}</p>
        </article>
        <article class="pm26-card">
          <h3>💡 白話說觀念</h3>
          <p>${rich(pb.coreIntuition)}</p>
        </article>
      </div>

      <article class="pm26-card pm26-gap">
        <h3>⚖️ 易混觀念精準辨析表</h3>
        <div class="pm26-contrast-grid">
          ${(pb.conceptContrasts || []).map(c => `
            <div class="pm26-contrast-item">
              <h4>${rich(c.concept)}</h4>
              <p><strong>核心差異：</strong>${rich(c.difference)}</p>
              <p class="pm26-contrast-ex"><strong>對照實例：</strong>${rich(c.example)}</p>
            </div>
          `).join('')}
        </div>
      </article>

      <div class="pm26-gap">
        ${renderInteractiveProblem({
          uid: u.id,
          key: `${u.id}:precheck`,
          badge: '🌱 課前診斷題',
          title: '先做一題確認起點觀念',
          stem: pb.preCheck.q,
          options: pb.preCheck.options,
          answer: pb.preCheck.answer,
          steps: pb.preCheck.steps,
          diagnostics: pb.preCheck.optionNotes,
          extraLabel: '🎯 預備階帶走核心',
          extraText: pb.preCheck.takeaway,
        })}
      </div>
    </div>

    <!-- Panel 2: Teaching Deep Dive & Exam Spectrum -->
    <div class="pm26-panel" data-pm-panel="teach" id="${pfx}-panel-teach" role="tabpanel" aria-labelledby="${pfx}-tab-teach" hidden>
      <article class="pm26-card">
        <h3>🧭 本單元的 ${(td.keyFrameworks || []).length} 個解題方法</h3>
        <div class="pm26-framework-grid">
          ${(td.keyFrameworks || []).map((f, i) => `
            <div class="pm26-fw-card">
              <div class="pm26-fw-num">方法 ${i + 1}</div>
              <h4>${rich(f.name)}</h4>
              <p class="pm26-fw-when"><strong>📌 何時使用：</strong>${rich(f.whenToUse)}</p>
              <p><strong>⚙️ 操作步驟：</strong>${rich(f.procedure)}</p>
              <p class="pm26-fw-guard"><strong>🛡️ 防錯檢核：</strong>${rich(f.pitfallGuard)}</p>
            </div>
          `).join('')}
        </div>
      </article>

      <article class="pm26-card pm26-gap">
        <h3>🎯 預備 ➔ 段考 ➔ 會考 各階段的學習重點</h3>
        <div class="pm26-spectrum-grid">
          <div class="pm26-spec-card spec-prep">
            <span class="pm26-spec-tag">第一階・課前預備</span>
            <p>${rich(td.examSpectrum.prepFocus)}</p>
          </div>
          <div class="pm26-spec-card spec-mid">
            <span class="pm26-spec-tag">第二階・學校段考</span>
            <p>${rich(td.examSpectrum.midtermFocus)}</p>
          </div>
          <div class="pm26-spec-card spec-cap">
            <span class="pm26-spec-tag">第三階・國中教育會考</span>
            <p>${rich(td.examSpectrum.capFocus)}</p>
          </div>
        </div>
      </article>
    </div>

    <!-- Panel 3: 3-Tier Worked Examples -->
    <div class="pm26-panel" data-pm-panel="examples" id="${pfx}-panel-examples" role="tabpanel" aria-labelledby="${pfx}-tab-examples" hidden>
      <p class="muted" style="margin-top:0;">${exs.length} 道原創例題由淺到深。先自己作答，再看解題步驟與每個選項的診斷。</p>
      <jh-short unit="${u.id}"></jh-short>
      <div class="pm26-examples-stack">
        ${exs.map((ex, i) => renderInteractiveProblem({
          uid: u.id,
          key: `${u.id}:ex-${i}`,
          badge: `${i === 0 ? '🌱' : i === 1 ? '📝' : '🏆'} ${ex.tier}`,
          title: `例題 ${i + 1}：${ex.title}`,
          stem: ex.stem,
          options: ex.options,
          answer: ex.answer,
          steps: ex.thinkingSteps,
          diagnostics: ex.optionDiagnostics,
          extraLabel: '🛡️ 常見迷思與避坑修正',
          extraText: ex.commonMistake,
        })).join('')}
      </div>
    </div>

    <!-- Panel 4: Real-World Applied Lab -->
    <div class="pm26-panel" data-pm-panel="apply" id="${pfx}-panel-apply" role="tabpanel" aria-labelledby="${pfx}-tab-apply" hidden>
      <article class="pm26-card pm26-lab-card">
        <span class="pm26-tier-badge">🌍 學以致用・真實情境應用工坊</span>
        <h3 style="margin-top:8px;">${esc(lab.scenarioTitle)}</h3>
        <p class="pm26-lab-context">${rich(lab.context)}</p>

        <div class="pm26-tasks-stack">
          ${(lab.guidedTasks || []).map((t, idx) => `
            <details class="pm26-task-item" ${idx === 0 ? 'open' : ''}>
              <summary><strong>任務 ${idx + 1}：</strong>${rich(t.task)}</summary>
              <div class="pm26-task-guide">${rich(t.guide)}</div>
            </details>
          `).join('')}
        </div>

        <div class="pm26-rubric-box">
          <h4>✅ 自我檢核規準（打勾確認已內化遷移能力）</h4>
          <div class="pm26-rubric-list">
            ${(lab.selfEvalRubric || []).map((r, idx) => `
              <label class="pm26-rubric-row">
                <input type="checkbox" data-pm-rubric="${esc(u.id)}:${idx}">
                <span>${rich(r)}</span>
              </label>
            `).join('')}
          </div>
        </div>
      </article>
    </div>
    ${m.studio ? renderStudio(u, m.studio, pfx) : ''}
  </section>`;
}

export function wirePrepMasterySection(root, u, helpers = {}, { idPrefix = 'step' } = {}) {
  const secId = `${idPrefix}-prep-mastery-2026`;
  const sec = root?.querySelector?.(`#${secId}`);
  if (!sec) return;
  if (sec.dataset?.pmPending) {
    if (typeof fetch !== 'function') return;
    const status = sec.querySelector('.pm26-loading');
    return loadPrepMastery(u.subject).then(data => {
      if (!sec.isConnected) return; // 已切換到別的頁面
      if (!data[u.id]) throw new Error('missing unit');
      const box = document.createElement('div');
      box.innerHTML = renderPrepMasteryContent(u, data[u.id], { idPrefix });
      const next = box.querySelector(`#${secId}`);
      sec.replaceChildren(...next.childNodes);
      delete sec.dataset.pmPending;
      wirePrepMasterySection(root, u, helpers, { idPrefix });
    }).catch(() => {
      if (!status || !sec.isConnected) return;
      status.textContent = '這一區的內容沒有載入成功，請確認網路後再試一次。 ';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'button small secondary';
      retry.textContent = '重新載入';
      retry.onclick = () => { status.textContent = '教學內容載入中…'; wirePrepMasterySection(root, u, helpers, { idPrefix }); };
      status.append(retry);
    });
  }
  const st = loadState();

  // Tabs
  const tabs = [...sec.querySelectorAll('.pm26-tab')];
  const panels = [...sec.querySelectorAll('.pm26-panel')];
  tabs.forEach((btn, i) => {
    btn.onkeydown = e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const to = tabs[(i + d + tabs.length) % tabs.length];
      to.focus();
      to.click();
    };
    btn.onclick = () => {
      const target = btn.dataset.pmTab;
      tabs.forEach(t => {
        const active = t.dataset.pmTab === target;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
      });
      panels.forEach(p => {
        const active = p.dataset.pmPanel === target;
        p.classList.toggle('active', active);
        p.hidden = !active;
      });
    };
  });

  // Interactive worked examples & preCheck
  sec.querySelectorAll('.pm26-problem-card').forEach(card => {
    const qid = card.dataset.pmQid;
    const ans = Number(card.dataset.pmAns);
    const sol = card.querySelector('.pm26-solution');
    const verdict = card.querySelector('.pm26-verdict');
    const optBtns = [...card.querySelectorAll('.pm26-opt-btn')];
    const revBtn = card.querySelector('.pm26-reveal-btn');

    const applyChoice = (chosen, silent = false) => {
      const ok = chosen === ans;
      optBtns.forEach(b => {
        const i = Number(b.dataset.pmOpt);
        b.classList.remove('is-correct', 'is-wrong', 'is-picked');
        if (i === ans) b.classList.add('is-correct');
        else if (i === chosen && !ok) b.classList.add('is-wrong');
      });
      sol.hidden = false;
      verdict.className = `pm26-verdict ${ok ? 'ok' : 'no'}`;
      verdict.textContent = ok
        ? `✅ 答對了！正確答案是 (${LETTERS[ans]})，可對照下方步驟確認自己的想法。`
        : `❌ 選了 (${LETTERS[chosen]})，正確答案是 (${LETTERS[ans]})。先看自己選的那一項為什麼不對，再讀解題步驟。`;
      if (!silent) {
        st.solved[qid] = { chosen, ok, at: Date.now() };
        saveState(st);
        helpers.activity?.();
        if (ok) helpers.playChimeTone?.('success');
      }
    };

    if (st.solved[qid]) applyChoice(st.solved[qid].chosen, true);

    optBtns.forEach(btn => {
      btn.onclick = () => applyChoice(Number(btn.dataset.pmOpt));
    });
    if (revBtn) {
      revBtn.onclick = () => {
        sol.hidden = !sol.hidden;
        revBtn.textContent = sol.hidden ? '📖 看解析與逐選項診斷' : '🔼 收合解析';
      };
    }
  });

  // Rubric checkboxes
  sec.querySelectorAll('input[data-pm-rubric]').forEach(cb => {
    const key = cb.dataset.pmRubric;
    cb.checked = Boolean(st.labChecked[key]);
    cb.onchange = () => {
      st.labChecked[key] = cb.checked;
      saveState(st);
      helpers.activity?.();
    };
  });
}
