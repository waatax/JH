import { examDrills } from './exam-drills-data.js';
import { assessmentCases, assessmentPaper } from './assessment-evidence.js';
import { transferPractice } from './transfer-practice.js';
import { renderWorkshop, renderWorkshopSources } from './lesson-workshop.js';
import { renderOfficialAlignment } from './lesson-deepening.js';
import { launchConfetti } from './mastery-2026.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const letters = ['A', 'B', 'C', 'D'];
const targets = {
  '觀念精講（STAGE 01）': 'step-understand',
  '深度補充講義（STAGE 02）': 'step-diagram',
  '典範例題（STAGE 03）': 'step-solve',
  '會考題型與演練（🎯）': 'step-exam-types',
  '本節知識點補強': 'drill-knowledge'
};

function renderWrittenPractice(prompt, steps) {
  return `<form data-assessed-case>
    <label><span>${esc(prompt)}</span><textarea name="response" rows="2" required placeholder="寫下解法與理由"></textarea></label>
    <button type="submit" class="button small secondary">核對解題步驟</button>
    <div class="assessed-solution" hidden><strong>參考解法</strong><ol>${steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol></div>
  </form>`;
}

function renderSourceCases(id) {
  return (assessmentCases[id] || []).map(([paper, number, type, clue, prompt, steps, page]) => {
    const [label, url] = assessmentPaper(paper);
    return `<article class="assessed-case">
      <h4>${esc(type)}</h4>
      <p>${esc(clue)}</p>
      <p><a href="${esc(url)}${page ? '#page=' + page : ''}" target="_blank" rel="noopener">${esc(label)} 第 ${esc(number)} 題</a></p>
      <h5>變式練習</h5>
      ${renderWrittenPractice(prompt, steps)}
    </article>`;
  }).join('');
}

function renderQuestion(q, index, studio) {
  const srcCls = q.s === '會考' ? 'drill-src-cap' : (q.s === '會考頂標' ? 'drill-src-tve' : '');
  const srcLabel = q.s === '會考頂標' ? '🏆 會考頂標型' : `${q.s}型`;
  return `<article class="drill-card" data-drill data-drill-idx="${index}" data-kind="${esc(q.s)}" data-answer="${q.a}" hidden>
    <div class="drill-head">
      <div class="drill-head-left">
        <span class="drill-src ${srcCls}">${esc(srcLabel)}</span>
        <h4>${esc(q.t)}</h4>
      </div>
      <button type="button" class="drill-hint-5050" data-drill-5050 title="排除兩個錯誤誘答選項">🎯 50/50 排除誘答</button>
    </div>
    <p class="drill-stem" tabindex="-1">${esc(q.q)}</p>
    <div class="drill-opts" role="group" aria-label="第 ${index + 1} 題選項">
      ${q.o.map((option, i) => `<button type="button" class="drill-opt" data-opt="${i}"><span class="drill-letter">${letters[i]}</span><span>${esc(option)}</span></button>`).join('')}
    </div>
    <p class="drill-feedback" role="status"></p>
    <details class="drill-solution">
      <summary>解題步驟與選項解析</summary>
      <p class="drill-answer">正解 ${letters[q.a]}　${esc(q.o[q.a])}</p>
      <ol class="drill-steps">${q.x.map(step => `<li>${esc(step)}</li>`).join('')}</ol>
      <h5>逐項辨析</h5>
      <ul class="drill-analysis">${q.d.map((option, i) => `<li${i === q.a ? ' class="is-right"' : ''}>${letters[i]}　${esc(option)}</li>`).join('')}</ul>
      ${q.v ? `<div class="drill-variant"><p><strong>變式再練</strong>　${esc(q.v[0])}</p><details><summary>核對答案</summary><p>${esc(q.v[1])}</p></details></div>` : ''}
      <h5>回查解題觀念</h5>
      <ul class="drill-loc">${q.loc.map(([keyword, location]) => `<li><strong>${esc(keyword)}</strong>　${!studio && targets[location] ? `<a href="#${targets[location]}" data-lesson-target="${targets[location]}">${esc(location)}</a>` : esc(location)}</li>`).join('')}</ul>
      <button type="button" class="button small ghost" data-drill-reset>重做本題</button>
    </details>
  </article>`;
}

export function renderExamDrills(u, { studio = false, practical = false } = {}) {
  const data = examDrills[u.id];
  const sourceCases = studio ? '' : renderSourceCases(u.id);
  const companion = studio ? null : transferPractice[u.id];
  const types = data?.types.map(([name, kind, clue, knowledge, method]) => `<article class="drill-type-card">
    <h4>${esc(name)}</h4><span class="drill-src">${esc(kind)}</span>
    <dl><dt>識別線索</dt><dd>${esc(clue)}</dd><dt>必備觀念</dt><dd>${esc(knowledge)}</dd><dt>解題方法</dt><dd>${esc(method)}</dd></dl>
  </article>`).join('');
  const topTierCount = data?.qs?.filter(q => q.s === '會考頂標').length || 0;
  const exercise = data ? `<details class="drill-disclosure"><summary>題型索引與必備觀念（${data.types.length} 類高頻題型＋微觀補強）</summary>
    <p>${esc(data.focus)}</p>
    <div class="drill-type-grid">${types}</div>
    <div class="drill-patch" ${studio ? '' : 'id="drill-knowledge"'}><h4>知識點補強</h4>
      <dl>${data.patch.map(([name, content]) => `<dt>${esc(name)}</dt><dd>${esc(content)}</dd>`).join('')}</dl>
    </div>
  </details>
  <section class="drill-session" aria-label="選擇題練習">
    <div class="drill-session-bar">
      <label>題型 <select data-drill-filter><option value="">全部題型 (${data.qs.length})</option><option value="段考">段考期中期末</option>${topTierCount ? `<option value="會考頂標">🏆 會考 A++ 頂標進階 (${topTierCount})</option>` : ''}<option value="會考">會考素養大考</option></select></label>
      <div class="drill-gamify-hud">
        <span class="drill-hud-chip combo" data-drill-combo>🔥 連擊 x0</span>
        <span class="drill-hud-chip xp" data-drill-xp>⭐ +0 XP</span>
      </div>
      <span data-drill-position role="status"></span>
    </div>
    <progress class="drill-progress" data-drill-progress aria-label="已作答進度" max="${data.qs.length}" value="0"></progress>
    <div class="drill-jump-dots" data-drill-dots aria-label="題號快速切換"></div>
    <div class="drill-celebrate-banner" data-drill-celebrate hidden></div>
    ${data.qs.map((q, i) => renderQuestion(q, i, studio)).join('')}
    <div class="drill-controls">
      <button class="button small secondary" type="button" data-drill-prev>← 上一題</button>
      <button class="button small" type="button" data-drill-next>下一題 →</button>
    </div>
  </section>` : '';
  if (studio && !data) return '';
  return `<section class="lesson-step exam-drills" id="${studio ? 'studio-exam-drills' : 'step-exam-drills'}" aria-label="章末練習">
    <header class="drill-heading">
      <div><h2>${studio ? '🎮 段考與會考題型連擊練習' : '🎮 章末段考・會考題型實戰闖關'}</h2>
      <p>${data ? '依段考（期中／期末）與會考常見評量形式設計，支援連擊計分、50/50 破題輔助與逐步回查觀念。' : practical ? '完成實作題後，依參考解法檢查你的過程與證據。' : '寫下你的解題理由，對照參考解法找出需要補強的步驟。'}</p></div>
      ${data ? `<span class="drill-total">⚡ ${data.qs.length} 題原創闖關</span>` : ''}
    </header>
    ${studio ? '' : `<details class="drill-disclosure drill-evidence"${sourceCases && !data && !companion ? ' open' : ''}>
      <summary>原卷、教材版本與官方課綱</summary>
      ${renderOfficialAlignment(u)}
      ${sourceCases ? `<h3>原卷題型與變式練習</h3>${sourceCases}` : ''}
      ${renderWorkshopSources(u.id, './', { wrapped: false })}
    </details>`}
    ${exercise}
    ${companion ? `<article class="drill-session assessed-case">
      <h3>${esc(companion[0])}</h3>${renderWrittenPractice(companion[1], companion.slice(2))}
    </article>` : ''}
    ${studio ? '' : renderWorkshop(u.id, './', { showSources: false })}
  </section>`;
}

export function wireExamDrills(container) {
  const section = container?.querySelector('.exam-drills');
  if (!section || section.dataset.wired) return;
  section.dataset.wired = 'true';

  section.querySelectorAll('[data-assessed-case]').forEach(form => {
    const response = form.elements.response;
    const solution = form.querySelector('.assessed-solution');
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (response.value.trim()) solution.hidden = false;
    });
    response.addEventListener('input', () => { solution.hidden = true; });
  });

  const filter = section.querySelector('[data-drill-filter]');
  if (!filter) return;
  const all = [...section.querySelectorAll('[data-drill]')];
  const previous = section.querySelector('[data-drill-prev]');
  const next = section.querySelector('[data-drill-next]');
  const position = section.querySelector('[data-drill-position]');
  const progress = section.querySelector('[data-drill-progress]');
  const comboEl = section.querySelector('[data-drill-combo]');
  const xpEl = section.querySelector('[data-drill-xp]');
  const dotsWrap = section.querySelector('[data-drill-dots]');
  const celebrateEl = section.querySelector('[data-drill-celebrate]');

  let current = 0;
  let visible = all;
  let combo = 0;
  let sessionXP = 0;

  function renderDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = visible.map((card, i) => {
      const stateCls = card.dataset.result === 'ok' ? 'is-ok' : (card.dataset.result === 'ng' ? 'is-ng' : '');
      const curCls = i === current ? 'is-cur' : '';
      return `<button type="button" class="drill-dot-btn ${stateCls} ${curCls}" data-dot-idx="${i}" aria-label="前往第 ${i + 1} 題">${i + 1}</button>`;
    }).join('');
    dotsWrap.querySelectorAll('[data-dot-idx]').forEach(btn => {
      btn.onclick = () => {
        current = Number(btn.dataset.dotIdx);
        update(true);
      };
    });
  }

  function update(focus = false) {
    if (!visible.length) return;
    if (current >= visible.length) current = visible.length - 1;
    const active = visible[current];
    const answered = visible.filter(card => card.dataset.answered).length;
    const correctCount = visible.filter(card => card.dataset.result === 'ok').length;
    all.forEach(card => { card.hidden = card !== active; });
    previous.disabled = current === 0;
    next.disabled = current === visible.length - 1;
    progress.max = visible.length;
    progress.value = answered;
    position.textContent = `第 ${current + 1} / ${visible.length} 題・已答對 ${correctCount} / ${answered} 題`;
    if (comboEl) comboEl.textContent = combo >= 3 ? `🔥 狂熱連擊 x${combo}` : `🔥 連擊 x${combo}`;
    if (xpEl) xpEl.textContent = `⭐ +${sessionXP} XP`;
    if (celebrateEl) {
      if (answered === visible.length && visible.length > 0) {
        const pct = Math.round((correctCount / visible.length) * 100);
        celebrateEl.hidden = false;
        celebrateEl.innerHTML = `🏆 <strong>本回 ${visible.length} 題全數作答完成！</strong> 答對率 <strong>${pct}%</strong>（${correctCount}/${visible.length}）· 累積獲得 <strong>+${sessionXP} XP</strong>！${pct === 100 ? ' 🌟 滿貫全對制霸！' : ' 點擊紅點題號可重做錯題衝刺 100%！'}`;
        if (pct === 100 && !celebrateEl.dataset.confettiFired) {
          celebrateEl.dataset.confettiFired = '1';
          launchConfetti(2000);
        }
      } else {
        celebrateEl.hidden = true;
      }
    }
    renderDots();
    if (focus) {
      const stem = active.querySelector('.drill-stem');
      stem?.focus({ preventScroll: true });
      stem?.scrollIntoView({ block: 'nearest' });
    }
  }

  filter.addEventListener('change', () => {
    visible = filter.value ? all.filter(card => card.dataset.kind === filter.value) : all;
    current = 0;
    update();
  });
  for (const [button, step] of [[previous, -1], [next, 1]]) {
    button.addEventListener('click', () => { current += step; update(true); });
  }

  all.forEach(card => {
    const answer = Number(card.dataset.answer);
    const options = [...card.querySelectorAll('[data-opt]')];
    const feedback = card.querySelector('.drill-feedback');
    const solution = card.querySelector('.drill-solution');
    const btn5050 = card.querySelector('[data-drill-5050]');

    if (btn5050) {
      btn5050.addEventListener('click', () => {
        if (card.dataset.answered) return;
        const wrongs = options.filter((_, i) => i !== answer && !_.disabled);
        wrongs.slice(0, 2).forEach(b => {
          b.disabled = true;
          b.setAttribute('aria-disabled', 'true');
          b.classList.add('is-eliminated');
        });
        btn5050.disabled = true;
        btn5050.textContent = '🎯 已排除 2 誘答';
        card.dataset.usedHint = 'true';
      });
    }

    options.forEach(option => option.addEventListener('click', () => {
      if (card.dataset.answered) return;
      card.dataset.answered = 'true';
      const pick = Number(option.dataset.opt);
      const right = pick === answer;
      card.dataset.result = right ? 'ok' : 'ng';
      if (right) {
        combo += 1;
        const gain = card.dataset.usedHint ? 8 : (12 + Math.min(combo, 5) * 2);
        sessionXP += gain;
        feedback.textContent = `✓ 答對了！（🔥 連擊 x${combo} · +${gain} XP）請核對解題理由。`;
      } else {
        combo = 0;
        feedback.textContent = `○ 這次選了 ${letters[pick]}，正解是 ${letters[answer]}。請核對解題步驟，弄懂後可按下方「重做本題」！`;
      }
      options.forEach((button, i) => {
        button.setAttribute('aria-disabled', 'true');
        button.classList.toggle('is-right', i === answer);
        button.classList.toggle('is-wrong', i === pick && !right);
      });
      feedback.className = 'drill-feedback ' + (right ? 'ok' : 'ng');
      solution.open = true;
      update();
    }));

    card.querySelector('[data-drill-reset]').addEventListener('click', () => {
      delete card.dataset.answered;
      delete card.dataset.result;
      delete card.dataset.usedHint;
      if (btn5050) {
        btn5050.disabled = false;
        btn5050.textContent = '🎯 50/50 排除誘答';
      }
      options.forEach(button => {
        button.disabled = false;
        button.removeAttribute('aria-disabled');
        button.classList.remove('is-right', 'is-wrong', 'is-eliminated');
      });
      feedback.className = 'drill-feedback';
      feedback.textContent = '';
      solution.open = false;
      update(true);
    });

    card.querySelectorAll('[data-lesson-target]').forEach(link => link.addEventListener('click', event => {
      event.preventDefault();
      const target = document.getElementById(link.dataset.lessonTarget);
      if (!target) return;
      if (target.id === 'drill-knowledge') target.closest('details').open = true;
      if (!target.getClientRects().length) container.querySelector('[data-ultra-mode="full"]')?.click();
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    }));
  });
  update();
}
