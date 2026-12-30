// dist/deep-tutor-2026.js
// 2026-12-24 一對一深度精讀與思考家教艙（Deep Tutor Studio 2026）
// 整合 5 大認知科學互動模組（每科獨立 JSON 延遲載入，零首頁負擔）：
//   1. 蘇格拉底師生一對一對話精講（Vicarious Tutoring Dialogue）
//   2. 迷思反駁實驗室（Refutation Texts: 預測 ➔ 反例打臉 ➔ 正確機制 ➔ 10秒快測）
//   3. 漸進式鷹架解題階梯（Faded Worked-Example Ladder: 完整示範 ➔ 半挖空實戰 ➔ 獨立挑戰）
//   4. 考場審題決策樹與跨章辨識雷達（Conditional Knowledge Decision Tree）
//   5. 臺灣真實情境素養長題組與探究工作坊（Contextualized Multi-Part Inquiry Lab）

import { subjectById } from './curriculum.js';

const packs = new Map();

export function loadDeepTutor(subject) {
  const hit = packs.get(subject);
  if (hit) return hit.data ? Promise.resolve(hit.data) : hit.promise;
  const entry = {};
  entry.promise = fetch(`./deep-tutor/${subject}.json`)
    .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
    .then(data => (entry.data = data))
    .catch(err => { packs.delete(subject); throw err; });
  packs.set(subject, entry);
  return entry.promise;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const rich = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*\*/g, '');
const cleanStep = s => rich(String(s ?? '').replace(/^步驟\s*[\d一二三四五六]+\s*[：:.、]?\s*/, ''));

const LETTERS = ['A', 'B', 'C', 'D'];
const STORAGE_KEY = 'zhixing_deep_tutor_2026_v1';

export function loadDeepTutorState(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem?.(STORAGE_KEY);
    const st = raw && JSON.parse(raw);
    if (st && typeof st === 'object') {
      return {
        solved: st.solved || {},
        myths: st.myths || {},
        relatable: st.relatable || {},
        drafts: st.drafts || {},
        rubric: st.rubric || {},
      };
    }
  } catch {}
  return { solved: {}, myths: {}, relatable: {}, drafts: {}, rubric: {} };
}

function saveState(st, storage = globalThis.localStorage) {
  try { storage?.setItem?.(STORAGE_KEY, JSON.stringify(st)); } catch {}
}

function renderMcqCard({ key, badge, title, stem, givenBefore, options, answer, steps, diagnostics, explain, trapAlert }) {
  return `
    <div class="dt26-mcq" data-dt-qid="${esc(key)}" data-dt-ans="${answer}">
      <div class="dt26-mcq-head">
        <span class="dt26-badge">${esc(badge)}</span>
        <h4>${rich(title)}</h4>
      </div>
      ${givenBefore ? `<div class="dt26-given-box"><strong>📌 已知先導推理：</strong><p>${rich(givenBefore)}</p></div>` : ''}
      <p class="dt26-stem">${rich(stem)}</p>
      <div class="dt26-options" role="group" aria-label="${esc(title)}選項">
        ${(options || []).map((opt, idx) => `
          <button type="button" class="dt26-opt-btn" data-dt-opt="${idx}">
            <span class="dt26-opt-letter">${LETTERS[idx]}</span>
            <span class="dt26-opt-text">${rich(opt)}</span>
          </button>
        `).join('')}
      </div>
      <div class="dt26-mcq-controls">
        <button type="button" class="button small ghost dt26-reveal-btn">📖 展開解析與診斷</button>
      </div>
      <div class="dt26-solution" hidden>
        <div class="dt26-verdict" role="status"></div>
        ${explain ? `<div class="dt26-explain-box"><strong>💡 關鍵轉折解析：</strong><p>${rich(explain)}</p></div>` : ''}
        ${Array.isArray(steps) && steps.length ? `
          <div class="dt26-steps-box">
            <strong>📐 逐步推導：</strong>
            <ol>${steps.map(st => `<li>${cleanStep(st)}</li>`).join('')}</ol>
          </div>
        ` : ''}
        ${Array.isArray(diagnostics) && diagnostics.length ? `
          <div class="dt26-diag-box">
            <strong>🔍 A／B／C／D 逐項病理診斷：</strong>
            <div class="dt26-diag-grid">
              ${diagnostics.map((d, idx) => `
                <div class="dt26-diag-row ${idx === answer ? 'is-ans' : ''}">
                  <span class="dt26-diag-lbl">(${LETTERS[idx]})${idx === answer ? ' ✓ 正解' : ''}</span>
                  <span>${rich(d)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
        ${trapAlert ? `<div class="dt26-trap-box"><strong>🛡️ 考場避坑雷達：</strong>${rich(trapAlert)}</div>` : ''}
      </div>
    </div>
  `;
}

export function renderDeepTutorSection(u, { idPrefix = 'step' } = {}) {
  const secId = `${idPrefix}-deep-tutor-2026`;
  const data = packs.get(u.subject)?.data?.[u.id];
  if (data) return renderDeepTutorContent(u, data, { idPrefix });
  return `
  <section class="lesson-step dt26-section" id="${esc(secId)}" data-unit="${esc(u.id)}" data-dt-prefix="${esc(idPrefix)}" data-dt-pending="1">
    <div class="step-label">DEEP TUTOR STUDIO 2026</div>
    <h2>🧑‍🏫 ${esc(u.title)}：一對一深度精讀與思考家教艙</h2>
    <p class="dt26-loading muted" role="status">深度家教內容載入中…</p>
  </section>`;
}

export function renderDeepTutorContent(u, m, { idPrefix = 'step' } = {}) {
  const secId = `${idPrefix}-deep-tutor-2026`;
  const pfx = `${idPrefix}-dt26`;
  const subj = subjectById[u.subject]?.name || u.subject;
  const termTxt = `${u.grade}年級${u.term === 1 ? '上' : '下'}學期`;
  const st = loadDeepTutorState();

  const dialogue = m.dialogue || [];
  const refutations = m.refutations || [];
  const fl = m.fadedLadder || {};
  const dtree = m.decisionTree || [];
  const lab = m.inquiryLab || {};

  const mcqKeys = [
    `${u.id}:comp`,
    `${u.id}:chal`,
    ...(lab.questions || []).map((_, i) => `${u.id}:lab-${i}`)
  ];
  const solvedCount = mcqKeys.filter(k => st.solved[k]?.ok).length;
  const mythDone = refutations.filter((_, i) => st.myths[`${u.id}:m${i}`]).length;
  const totalTasks = mcqKeys.length + refutations.length;
  const doneTasks = solvedCount + mythDone;

  return `
  <section class="lesson-step dt26-section" id="${esc(secId)}" data-unit="${esc(u.id)}" data-dt-prefix="${esc(idPrefix)}">
    <div class="step-label">DEEP TUTOR STUDIO · 一對一精讀家教艙</div>
    <header class="dt26-hero">
      <div class="dt26-hero-copy">
        <span class="dt26-eyebrow">蘇格拉底對話・迷思反駁・鷹架階梯・決策樹・素養長題組</span>
        <h2>🧑‍🏫 ${esc(u.title)}：一對一深度思考家教艙</h2>
        <p class="dt26-lead">${esc(subj)}（${termTxt}）｜不只看懂結論，更看清「為什麼容易想錯」「看到題目怎麼選對方法」「如何遷移到臺灣真實素養長題組」。</p>
      </div>
      <div class="dt26-progress-pill" aria-live="polite">
        <span class="dt26-prog-label">本艙互動進度</span>
        <strong class="dt26-prog-val">${doneTasks} / ${totalTasks}</strong>
        <div class="dt26-prog-bar"><i style="width:${totalTasks ? Math.round(doneTasks / totalTasks * 100) : 0}%"></i></div>
      </div>
    </header>

    <div class="dt26-review">
      <strong>先判斷，再驗證</strong>
      <p>逐一讀下面的線索，先說出解法與理由，再展開核對。答錯時，找出哪個條件會改變你的選擇。</p>
      ${dtree.map((d,i) => `<details>
        <summary>${i+1}　${esc(d.trigger)}</summary>
        <p><b>${esc(d.model)}</b>　${esc(d.steps)}</p>
        <p><b>辨別關鍵</b>　${esc(d.distinguish)}</p>
      </details>`).join('')}
      <nav aria-label="本章複習">
        <a href="notes/chapters/${encodeURIComponent(u.id)}.html">讀圖與例題</a>
        <a href="notes/chapters/${encodeURIComponent(u.id)}.html#cap-prep">直接自測</a>
        <a href="notes/pdf/${encodeURIComponent(u.id)}.pdf">A4 講義</a>
        <a href="notes/pdf-a3/${encodeURIComponent(u.id)}.pdf">A3 放大版</a>
      </nav>
    </div>
    <div class="dt26-tabs" role="tablist" aria-label="深度家教艙五大模組切換">
      <button type="button" class="dt26-tab active" role="tab" aria-selected="true" id="${pfx}-tab-dialogue" aria-controls="${pfx}-panel-dialogue" data-dt-tab="dialogue">🗣️ 1. 師生精講對話（${dialogue.length}輪）</button>
      <button type="button" class="dt26-tab" role="tab" aria-selected="false" id="${pfx}-tab-refute" aria-controls="${pfx}-panel-refute" data-dt-tab="refute">🧪 2. 迷思反駁診所（${mythDone}/${refutations.length}）</button>
      <button type="button" class="dt26-tab" role="tab" aria-selected="false" id="${pfx}-tab-faded" aria-controls="${pfx}-panel-faded" data-dt-tab="faded">🪜 3. 鷹架階梯實戰（3階）</button>
      <button type="button" class="dt26-tab" role="tab" aria-selected="false" id="${pfx}-tab-decision" aria-controls="${pfx}-panel-decision" data-dt-tab="decision">🌳 4. 考場決策樹（${dtree.length}徑）</button>
      <button type="button" class="dt26-tab" role="tab" aria-selected="false" id="${pfx}-tab-inquiry" aria-controls="${pfx}-panel-inquiry" data-dt-tab="inquiry">🔬 5. 臺灣素養長題組</button>
    </div>

    <!-- Tab 1: Socratic Dialogue -->
    <div class="dt26-panel active" data-dt-panel="dialogue" id="${pfx}-panel-dialogue" role="tabpanel" aria-labelledby="${pfx}-tab-dialogue">
      <div class="dt26-panel-bar">
        <p class="muted">先看同學的真實疑惑，想一下你會怎麼答，再一步步展開老師的引導解析。</p>
        <div class="dt26-bar-btns">
          <button type="button" class="button small secondary dt26-dlg-next">▶ 揭曉下一輪對話</button>
          <button type="button" class="button small ghost dt26-dlg-all">📖 全部展開</button>
        </div>
      </div>
      <div class="dt26-dialogue-list">
        ${dialogue.map((turn, idx) => {
          const relKey = `${u.id}:rel-${idx}`;
          const isRel = Boolean(st.relatable[relKey]);
          return `
            <article class="dt26-turn ${idx > 1 ? 'is-collapsed' : ''}" data-dt-turn="${idx}" ${idx > 1 ? 'hidden' : ''}>
              <div class="dt26-turn-head">
                <span class="dt26-turn-num">第 ${idx + 1} 輪思辨</span>
                <button type="button" class="dt26-rel-btn ${isRel ? 'active' : ''}" data-dt-rel="${esc(relKey)}" aria-pressed="${isRel}">${isRel ? '🙋 我也曾這樣想過 ✓' : '🙋 我也有這個疑問'}</button>
              </div>
              <div class="dt26-bubble is-student">
                <span class="dt26-avatar" aria-hidden="true">🧑‍🎓</span>
                <div class="dt26-bubble-body">
                  <strong>同學提問</strong>
                  <p>${rich(turn.student)}</p>
                </div>
              </div>
              <div class="dt26-bubble is-teacher">
                <span class="dt26-avatar" aria-hidden="true">🧑‍🏫</span>
                <div class="dt26-bubble-body">
                  <strong>老師引導</strong>
                  <p>${rich(turn.teacher)}</p>
                </div>
              </div>
              <div class="dt26-insight-strip">
                <strong>💡 帶走頓悟：</strong><span>${rich(turn.insight)}</span>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Tab 2: Refutation Clinics -->
    <div class="dt26-panel" data-dt-panel="refute" id="${pfx}-panel-refute" role="tabpanel" aria-labelledby="${pfx}-tab-refute" hidden>
      <p class="muted" style="margin-top:0;">先憑直覺判斷下列常見說法對不對，點擊後立即用具體反例驗證並重建正確機制。</p>
      <div class="dt26-refute-stack">
        ${refutations.map((r, idx) => {
          const mKey = `${u.id}:m${idx}`;
          const picked = st.myths[mKey] || '';
          return `
            <article class="dt26-refute-card ${picked ? 'is-revealed' : ''}" data-dt-myth-key="${esc(mKey)}">
              <div class="dt26-refute-top">
                <span class="dt26-badge warn">迷思檢驗 #${idx + 1}</span>
                <p class="dt26-myth-quote">「${rich(r.myth)}」</p>
              </div>
              <div class="dt26-myth-actions" role="group" aria-label="判斷迷思 #${idx + 1}">
                <button type="button" class="dt26-judge-btn ${picked === 'believe' ? 'picked' : ''}" data-dt-judge="believe">🤔 我原本覺得這是對的</button>
                <button type="button" class="dt26-judge-btn ${picked === 'doubt' ? 'picked' : ''}" data-dt-judge="doubt">🛡️ 我覺得這句有破綻</button>
              </div>
              <div class="dt26-refute-reveal" ${picked ? '' : 'hidden'}>
                <div class="dt26-verdict-tag">${esc(r.verdict)}</div>
                <div class="dt26-refute-grid">
                  <div class="dt26-refute-box is-counter">
                    <strong>⚡ 具體反例實證</strong>
                    <p>${rich(r.counterexample)}</p>
                  </div>
                  <div class="dt26-refute-box is-mech">
                    <strong>🔬 正確底層機制</strong>
                    <p>${rich(r.mechanism)}</p>
                  </div>
                </div>
                <details class="dt26-quickcheck">
                  <summary>✅ 10 秒快問快答：${rich(r.quickCheck?.q)}</summary>
                  <p>${rich(r.quickCheck?.a)}</p>
                </details>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Tab 3: Faded Worked-Example Ladder -->
    <div class="dt26-panel" data-dt-panel="faded" id="${pfx}-panel-faded" role="tabpanel" aria-labelledby="${pfx}-tab-faded" hidden>
      <div class="dt26-ladder-ribbon" aria-hidden="true">
        <span>① 完整拆解示範</span>
        <span>➔</span>
        <span>② 關鍵步驟半挖空</span>
        <span>➔</span>
        <span>③ 獨立變形實戰</span>
      </div>

      ${fl.fullExample ? `
        <article class="dt26-card dt26-full-example">
          <div class="dt26-panel-bar" style="margin-bottom:8px;">
            <div>
              <span class="dt26-badge">第 1 階・完整拆解示範（雙欄標註「做法 × 理由」）</span>
              <h3 style="margin:6px 0 0;">${rich(fl.fullExample.title)}</h3>
            </div>
            <button type="button" class="button small ghost dt26-hide-why-btn" aria-pressed="false">🙈 遮蔽「為什麼」自我口述</button>
          </div>
          <p class="dt26-stem">${rich(fl.fullExample.problem)}</p>
          <ol class="dt26-annotated-steps">
            ${(fl.fullExample.steps || []).map(stItem => `
              <li>
                <div class="dt26-as-step">${cleanStep(stItem.step)}</div>
                <div class="dt26-as-why"><strong>為什麼這樣做：</strong>${rich(stItem.why)}</div>
              </li>
            `).join('')}
          </ol>
          <div class="dt26-insight-strip"><strong>🎯 本階帶走方法：</strong><span>${rich(fl.fullExample.takeaway)}</span></div>
        </article>
      ` : ''}

      ${fl.completion ? `
        <div class="dt26-gap">
          ${renderMcqCard({
            key: `${u.id}:comp`,
            badge: '第 2 階・半挖空實戰（補上關鍵下一步）',
            title: fl.completion.title,
            stem: `${fl.completion.problem}\n\n❓ 關鍵下一步：${fl.completion.blankPrompt}`,
            givenBefore: fl.completion.givenBefore,
            options: fl.completion.options,
            answer: fl.completion.answer,
            explain: fl.completion.explain,
          })}
        </div>
      ` : ''}

      ${fl.challenge ? `
        <div class="dt26-gap">
          ${renderMcqCard({
            key: `${u.id}:chal`,
            badge: '第 3 階・獨立變形實戰挑戰',
            title: fl.challenge.title,
            stem: fl.challenge.stem,
            options: fl.challenge.options,
            answer: fl.challenge.answer,
            steps: fl.challenge.steps,
            diagnostics: fl.challenge.diagnostics,
            trapAlert: fl.challenge.trapAlert,
          })}
        </div>
      ` : ''}
    </div>

    <!-- Tab 4: Exam Decision Tree -->
    <div class="dt26-panel" data-dt-panel="decision" id="${pfx}-panel-decision" role="tabpanel" aria-labelledby="${pfx}-tab-decision" hidden>
      <p class="muted" style="margin-top:0;">考場看到題幹先別急著動筆！點選最接近的題幹線索，對照標準破題模型、相鄰單元切分線與 5 秒驗算防線。</p>
      <div class="dt26-tree-selector" role="tablist" aria-label="題幹線索選擇">
        ${dtree.map((br, idx) => `
          <button type="button" class="dt26-tree-chip ${idx === 0 ? 'active' : ''}" role="tab" aria-selected="${idx === 0}" data-dt-branch="${idx}">
            <span class="dt26-tree-idx">情境 ${idx + 1}</span>
            <span>${rich(br.trigger)}</span>
          </button>
        `).join('')}
      </div>
      <div class="dt26-tree-panes">
        ${dtree.map((br, idx) => `
          <article class="dt26-card dt26-tree-pane" data-dt-branch-pane="${idx}" ${idx === 0 ? '' : 'hidden'}>
            <div class="dt26-tree-row">
              <span class="dt26-tree-lbl">🔍 審題觸發線索</span>
              <p>${rich(br.trigger)}</p>
            </div>
            <div class="dt26-tree-row is-model">
              <span class="dt26-tree-lbl">🎯 啟動核心模型</span>
              <p><strong>${rich(br.model)}</strong></p>
            </div>
            <div class="dt26-tree-row">
              <span class="dt26-tree-lbl">📐 標準解題路徑</span>
              <p>${rich(br.steps)}</p>
            </div>
            <div class="dt26-tree-row is-diff">
              <span class="dt26-tree-lbl">⚖️ 跨章／相鄰概念切分線</span>
              <p>${rich(br.distinguish)}</p>
            </div>
            <div class="dt26-tree-row is-verify">
              <span class="dt26-tree-lbl">⏱️ 交卷前 5 秒驗算防線</span>
              <p>${rich(br.verify5s)}</p>
            </div>
          </article>
        `).join('')}
      </div>
    </div>

    <!-- Tab 5: Taiwan Literacy / Multi-Part Inquiry Lab -->
    <div class="dt26-panel" data-dt-panel="inquiry" id="${pfx}-panel-inquiry" role="tabpanel" aria-labelledby="${pfx}-tab-inquiry" hidden>
      <article class="dt26-card dt26-passage-card">
        <span class="dt26-badge">🇹🇼 108 課綱素養長題組・臺灣真實情境探究</span>
        <h3 style="margin:8px 0 6px;">${rich(lab.title)}</h3>
        <p class="dt26-context">${rich(lab.context)}</p>
        <div class="dt26-passage-box">${rich(lab.passage)}</div>
      </article>

      <div class="dt26-gap dt26-stack">
        ${(lab.questions || []).map((q, idx) => renderMcqCard({
          key: `${u.id}:lab-${idx}`,
          badge: `素養題組第 ${idx + 1} 題`,
          title: `依上文與數據作答（第 ${idx + 1} / ${(lab.questions || []).length} 題）`,
          stem: q.stem,
          options: q.options,
          answer: q.answer,
          steps: q.steps,
          diagnostics: q.diagnostics,
        })).join('')}
      </div>

      ${lab.openTask ? `
        <article class="dt26-card dt26-gap">
          <span class="dt26-badge">✍️ 開放探究與完整論述練習</span>
          <p class="dt26-stem" style="margin-top:8px;">${rich(lab.openTask.prompt)}</p>
          <label class="dt26-draft-label">
            <span>我的思考與回答草稿（自動儲存於本機）</span>
            <textarea class="dt26-draft-area" rows="4" data-dt-draft="${esc(u.id)}" placeholder="先試著用自己的話寫下推論步驟、證據或設計理由，再展開示範回答自我檢核…">${esc(st.drafts[u.id] || '')}</textarea>
          </label>
          <details class="dt26-sample-details">
            <summary>📖 展開完整示範回答與推論參考</summary>
            <div class="dt26-sample-body">${rich(lab.openTask.sampleResponse)}</div>
          </details>
          <div class="dt26-rubric-box">
            <h4>✅ 三點素養自評規準</h4>
            <div class="dt26-rubric-list">
              ${(lab.openTask.rubric || []).map((rb, idx) => {
                const rKey = `${u.id}:r${idx}`;
                return `
                  <label class="dt26-rubric-row">
                    <input type="checkbox" data-dt-rubric="${esc(rKey)}" ${st.rubric[rKey] ? 'checked' : ''}>
                    <span>${rich(rb)}</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        </article>
      ` : ''}
    </div>
  </section>`;
}

export function wireDeepTutorSection(root, u, helpers = {}, { idPrefix = 'step' } = {}) {
  const secId = `${idPrefix}-deep-tutor-2026`;
  const sec = root?.querySelector?.(`#${secId}`);
  if (!sec) return;
  if (sec.dataset?.dtPending) {
    if (typeof fetch !== 'function') return;
    const status = sec.querySelector('.dt26-loading');
    return loadDeepTutor(u.subject).then(data => {
      if (!sec.isConnected) return;
      if (!data[u.id]) throw new Error('missing unit');
      const box = document.createElement('div');
      box.innerHTML = renderDeepTutorContent(u, data[u.id], { idPrefix });
      const next = box.querySelector(`#${secId}`);
      sec.replaceChildren(...next.childNodes);
      delete sec.dataset.dtPending;
      wireDeepTutorSection(root, u, helpers, { idPrefix });
    }).catch(() => {
      if (!status || !sec.isConnected) return;
      status.textContent = '深度家教艙尚未載入成功，請確認連線後重試。 ';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'button small secondary';
      retry.textContent = '重新載入';
      retry.onclick = () => {
        status.textContent = '深度家教內容載入中…';
        wireDeepTutorSection(root, u, helpers, { idPrefix });
      };
      status.append(retry);
    });
  }

  const st = loadDeepTutorState();

  function refreshProgress() {
    const mcqs = [...sec.querySelectorAll('.dt26-mcq')];
    const myths = [...sec.querySelectorAll('.dt26-refute-card')];
    const solvedOk = mcqs.filter(c => st.solved[c.dataset.dtQid]?.ok).length;
    const mythsDone = myths.filter(c => st.myths[c.dataset.dtMythKey]).length;
    const total = mcqs.length + myths.length;
    const done = solvedOk + mythsDone;
    const valEl = sec.querySelector('.dt26-prog-val');
    const barEl = sec.querySelector('.dt26-prog-bar i');
    if (valEl) valEl.textContent = `${done} / ${total}`;
    if (barEl) barEl.style.width = `${total ? Math.round(done / total * 100) : 0}%`;
    const refTab = sec.querySelector('[data-dt-tab="refute"]');
    if (refTab) refTab.textContent = `🧪 2. 迷思反駁診所（${mythsDone}/${myths.length}）`;
  }

  // Main 5 Tabs + Arrow keys
  const tabs = [...sec.querySelectorAll('.dt26-tab')];
  const panels = [...sec.querySelectorAll('.dt26-panel')];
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
      const target = btn.dataset.dtTab;
      tabs.forEach(t => {
        const active = t.dataset.dtTab === target;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
      });
      panels.forEach(p => {
        const active = p.dataset.dtPanel === target;
        p.classList.toggle('active', active);
        p.hidden = !active;
      });
    };
  });

  // Tab 1: Progressive Dialogue Reveal & Relatable toggle
  const turns = [...sec.querySelectorAll('.dt26-turn')];
  const nextDlgBtn = sec.querySelector('.dt26-dlg-next');
  const allDlgBtn = sec.querySelector('.dt26-dlg-all');
  const updateDlgButtons = () => {
    const hiddenTurns = turns.filter(t => t.hidden);
    if (nextDlgBtn) nextDlgBtn.disabled = hiddenTurns.length === 0;
    if (allDlgBtn) allDlgBtn.textContent = hiddenTurns.length === 0 ? '✓ 已全部展開' : '📖 全部展開';
  };
  if (nextDlgBtn) {
    nextDlgBtn.onclick = () => {
      const firstHidden = turns.find(t => t.hidden);
      if (firstHidden) {
        firstHidden.hidden = false;
        firstHidden.classList.remove('is-collapsed');
        firstHidden.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
      }
      updateDlgButtons();
    };
  }
  if (allDlgBtn) {
    allDlgBtn.onclick = () => {
      turns.forEach(t => { t.hidden = false; t.classList.remove('is-collapsed'); });
      updateDlgButtons();
    };
  }
  updateDlgButtons();

  sec.querySelectorAll('.dt26-rel-btn').forEach(btn => {
    btn.onclick = () => {
      const k = btn.dataset.dtRel;
      st.relatable[k] = !st.relatable[k];
      saveState(st);
      btn.classList.toggle('active', st.relatable[k]);
      btn.setAttribute('aria-pressed', String(st.relatable[k]));
      btn.textContent = st.relatable[k] ? '🙋 我也曾這樣想過 ✓' : '🙋 我也有這個疑問';
      helpers.activity?.();
    };
  });

  // Tab 2: Myth Refutation Prediction & Reveal
  sec.querySelectorAll('.dt26-refute-card').forEach(card => {
    const mKey = card.dataset.dtMythKey;
    const rev = card.querySelector('.dt26-refute-reveal');
    const btns = [...card.querySelectorAll('.dt26-judge-btn')];
    btns.forEach(btn => {
      btn.onclick = () => {
        const val = btn.dataset.dtJudge;
        st.myths[mKey] = val;
        saveState(st);
        btns.forEach(b => b.classList.toggle('picked', b === btn));
        card.classList.add('is-revealed');
        if (rev) rev.hidden = false;
        refreshProgress();
        helpers.activity?.();
        if (val === 'doubt') helpers.playChimeTone?.('success');
      };
    });
  });

  // Tab 3: Hide "Why" Active Recall Toggle
  const hideWhyBtn = sec.querySelector('.dt26-hide-why-btn');
  const fullEx = sec.querySelector('.dt26-full-example');
  if (hideWhyBtn && fullEx) {
    hideWhyBtn.onclick = () => {
      const blind = fullEx.classList.toggle('hide-why');
      hideWhyBtn.setAttribute('aria-pressed', String(blind));
      hideWhyBtn.textContent = blind ? '👁️ 顯示「為什麼這樣做」' : '🙈 遮蔽「為什麼」自我口述';
    };
  }

  // Tab 4: Interactive Decision Tree Selector
  const treeChips = [...sec.querySelectorAll('.dt26-tree-chip')];
  const treePanes = [...sec.querySelectorAll('.dt26-tree-pane')];
  treeChips.forEach(chip => {
    chip.onclick = () => {
      const idx = chip.dataset.dtBranch;
      treeChips.forEach(c => {
        const act = c.dataset.dtBranch === idx;
        c.classList.toggle('active', act);
        c.setAttribute('aria-selected', String(act));
      });
      treePanes.forEach(p => { p.hidden = p.dataset.dtBranchPane !== idx; });
    };
  });

  // Interactive MCQs (Completion, Challenge, Inquiry Lab Q1 & Q2)
  sec.querySelectorAll('.dt26-mcq').forEach(card => {
    const qid = card.dataset.dtQid;
    const ans = Number(card.dataset.dtAns);
    const sol = card.querySelector('.dt26-solution');
    const verdict = card.querySelector('.dt26-verdict');
    const optBtns = [...card.querySelectorAll('.dt26-opt-btn')];
    const revBtn = card.querySelector('.dt26-reveal-btn');

    const applyChoice = (chosen, silent = false) => {
      const ok = chosen === ans;
      optBtns.forEach(b => {
        const i = Number(b.dataset.dtOpt);
        b.classList.remove('is-correct', 'is-wrong');
        if (i === ans) b.classList.add('is-correct');
        else if (i === chosen && !ok) b.classList.add('is-wrong');
      });
      if (sol) sol.hidden = false;
      if (revBtn) revBtn.textContent = '🔼 收合解析';
      if (verdict) {
        verdict.className = `dt26-verdict ${ok ? 'ok' : 'no'}`;
        verdict.textContent = ok
          ? `✅ 答對了！正解為 (${LETTERS[ans]})，可檢視下方逐步推導驗證思路。`
          : `❌ 你選了 (${LETTERS[chosen]})，正確答案是 (${LETTERS[ans]})。先對照逐項診斷找出卡點再重想一次！`;
      }
      if (!silent) {
        st.solved[qid] = { chosen, ok, at: Date.now() };
        saveState(st);
        refreshProgress();
        helpers.activity?.();
        if (ok) helpers.playChimeTone?.('success');
      }
    };

    if (st.solved[qid]) applyChoice(st.solved[qid].chosen, true);

    optBtns.forEach(btn => {
      btn.onclick = () => applyChoice(Number(btn.dataset.dtOpt));
    });
    if (revBtn && sol) {
      revBtn.onclick = () => {
        sol.hidden = !sol.hidden;
        revBtn.textContent = sol.hidden ? '📖 展開解析與診斷' : '🔼 收合解析';
      };
    }
  });

  // Tab 5: Draft & Rubric persistence
  const draftEl = sec.querySelector('.dt26-draft-area');
  if (draftEl) {
    draftEl.oninput = () => {
      st.drafts[draftEl.dataset.dtDraft] = draftEl.value;
      saveState(st);
      helpers.activity?.();
    };
  }
  sec.querySelectorAll('input[data-dt-rubric]').forEach(cb => {
    cb.onchange = () => {
      st.rubric[cb.dataset.dtRubric] = cb.checked;
      saveState(st);
      helpers.activity?.();
    };
  });
}
