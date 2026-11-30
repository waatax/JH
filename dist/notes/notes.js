// dist/notes/notes.js
// Scientific Study Notes Controller: Filtering, Active-Recall Mask, 1/3/7/14-Day Spaced Repetition & Themes.

const SR_KEY = 'zhixing-notes-sr-v1';
const THEME_KEY = 'zhixing-notes-theme-v1';
const THEMES = [
  { id: 'sage', label: '🌿 柔綠' },
  { id: 'paper', label: '📜 米紙' },
  { id: 'dark', label: '🌙 夜讀' }
];

function loadSr() {
  try {
    return JSON.parse(localStorage.getItem(SR_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveSr(data) {
  try {
    localStorage.setItem(SR_KEY, JSON.stringify(data));
  } catch {}
}

// 1. Reading Theme Persistence (sage / paper / dark)
const themeBtn = document.querySelector('#toggle-theme');
function applyTheme(id) {
  const chosen = THEMES.find(t => t.id === id) || THEMES[0];
  document.documentElement.setAttribute('data-theme', chosen.id);
  if (themeBtn) themeBtn.textContent = chosen.label;
  try { localStorage.setItem(THEME_KEY, chosen.id); } catch {}
}
try {
  applyTheme(localStorage.getItem(THEME_KEY) || 'sage');
} catch {
  applyTheme('sage');
}
if (themeBtn) {
  themeBtn.hidden = false;
  themeBtn.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'sage';
    const idx = THEMES.findIndex(t => t.id === cur);
    applyTheme(THEMES[(idx + 1) % THEMES.length].id);
  });
}

// 2. Index Catalog Filters & Local Spaced-Repetition Progress Badges
const filters = document.querySelector('#note-filters');
if (filters) {
  const query = filters.elements.query;
  const subject = filters.elements.subject;
  const term = filters.elements.term;
  const kind = filters.elements.kind;
  const unreviewedOnly = document.querySelector('#filter-unreviewed');
  const groups = Array.from(document.querySelectorAll('.group'));
  const rows = Array.from(document.querySelectorAll('.list-row'));
  const count = document.querySelector('#note-count');
  const empty = document.querySelector('#no-notes');
  const progressPill = document.querySelector('#notes-progress-pill');
  const fields = [query, subject, term, kind];
  const params = new URLSearchParams(location.search);

  for (const field of fields) {
    const value = params.get(field.name);
    if (value && (field === query || Array.from(field.options).some(option => option.value === value))) {
      field.value = value;
    }
  }

  function hydrateProgress() {
    const sr = loadSr();
    let started = 0;
    let mastered = 0;
    for (const row of rows) {
      const id = row.dataset.id;
      const entry = sr[id] || {};
      const checks = ['d1', 'd3', 'd7', 'd14'].filter(k => entry[k]).length;
      if (checks > 0) started++;
      if (checks === 4) mastered++;
      row.dataset.reviewed = String(checks);
      const badge = row.querySelector('.row-sr-badge');
      if (badge) {
        if (checks === 4) {
          badge.textContent = '✓ 精熟 4/4';
          badge.classList.add('done');
        } else if (checks > 0) {
          badge.textContent = `複習 ${checks}/4`;
          badge.classList.remove('done');
        } else {
          badge.textContent = '未開始';
          badge.classList.remove('done');
        }
      }
    }
    if (progressPill) {
      progressPill.textContent = `📊 本機複習進度：已複習 ${started} 章 · 四階精熟 ${mastered} / ${rows.length} 章`;
      progressPill.hidden = false;
    }
  }

  function filterNotes() {
    const words = query.value.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const hideMastered = Boolean(unreviewedOnly?.checked);
    let matched = 0;
    for (const row of rows) {
      const data = row.dataset;
      const matches = (!subject.value || data.subject === subject.value)
        && (!term.value || data.term === term.value)
        && (!kind.value || data.kind === kind.value)
        && (!hideMastered || Number(data.reviewed || 0) < 4)
        && words.every(word => data.search.includes(word));
      row.hidden = !matches;
      matched += Number(matches);
    }
    for (const group of groups) {
      group.hidden = !group.querySelector('.list-row:not([hidden])');
      group.open = Boolean(words.length || subject.value || term.value || kind.value || hideMastered) || group === groups[0];
    }
    count.textContent = `顯示 ${matched} / ${rows.length} 章`;
    empty.hidden = matched !== 0;
    const next = new URLSearchParams(location.search);
    for (const field of fields) {
      if (field.value.trim()) next.set(field.name, field.value.trim());
      else next.delete(field.name);
    }
    const search = next.toString();
    const url = `${location.pathname}${search ? `?${search}` : ''}${location.hash}`;
    if (url !== `${location.pathname}${location.search}${location.hash}` && location.protocol !== 'file:') {
      history.replaceState(history.state, '', url);
    }
  }

  hydrateProgress();
  filters.addEventListener('submit', event => event.preventDefault());
  filters.addEventListener('input', filterNotes);
  if (unreviewedOnly) unreviewedOnly.addEventListener('change', filterNotes);
  filters.addEventListener('reset', () => {
    setTimeout(() => {
      if (unreviewedOnly) unreviewedOnly.checked = false;
      filterNotes();
      query.focus();
    });
  });
  filters.hidden = false;
  filterNotes();
}

// 3. Chapter & A3 Page: Active-Recall Blur Mask, 1/3/7/14-Day Spaced Repetition & Clean Print
const article = document.querySelector('article[data-note-id]');
const recallBtn = document.querySelector('#toggle-recall');
const printBtn = document.querySelector('#print-note');
const answerPanels = Array.from(document.querySelectorAll('.answer-panel'));

if (recallBtn) {
  recallBtn.hidden = false;
  recallBtn.addEventListener('click', () => {
    const on = document.body.classList.toggle('recall-mode');
    recallBtn.classList.toggle('active-recall-on', on);
    recallBtn.setAttribute('aria-pressed', String(on));
    recallBtn.textContent = on ? '👁 結束遮蔽 · 顯示全部' : '🙈 遮蔽重點自我提取';
    if (!on) {
      document.querySelectorAll('.recall-target.is-revealed').forEach(el => el.classList.remove('is-revealed'));
    }
  });
  document.addEventListener('click', ev => {
    if (!document.body.classList.contains('recall-mode')) return;
    const target = ev.target.closest('.recall-target');
    if (target) target.classList.toggle('is-revealed');
  });
}

if (article) {
  const noteId = article.dataset.noteId;
  const boxes = Array.from(article.querySelectorAll('.sr-check'));
  const statusEl = article.querySelector('#sr-status');
  const nextLabelMap = { 0: '建議今天完成第 1 次主動回想', 1: '3 天後再遮蔽複習一次', 2: '7 天後抽測易錯陷阱', 3: '14 天後最後提取即達精熟', 4: '✓ 已完成 1/3/7/14 天四階長期記憶鞏固！' };

  function syncSrUi() {
    const sr = loadSr();
    const cur = sr[noteId] || {};
    let done = 0;
    for (const cb of boxes) {
      cb.checked = Boolean(cur[cb.dataset.stage]);
      if (cb.checked) done++;
    }
    if (statusEl) statusEl.textContent = nextLabelMap[done] || '';
  }

  for (const cb of boxes) {
    cb.addEventListener('change', () => {
      const sr = loadSr();
      const cur = sr[noteId] || {};
      cur[cb.dataset.stage] = cb.checked;
      cur.updatedAt = Date.now();
      sr[noteId] = cur;
      saveSr(sr);
      syncSrUi();
    });
  }
  syncSrUi();
}

if (printBtn) {
  let prevOpenStates = [];
  let wasRecall = false;
  printBtn.hidden = false;
  printBtn.addEventListener('click', () => window.print());
  window.addEventListener('beforeprint', () => {
    prevOpenStates = answerPanels.map(p => p.open);
    wasRecall = document.body.classList.contains('recall-mode');
    for (const p of answerPanels) p.open = true;
    document.body.classList.remove('recall-mode');
  });
  window.addEventListener('afterprint', () => {
    answerPanels.forEach((p, idx) => { p.open = Boolean(prevOpenStates[idx]); });
    if (wasRecall) document.body.classList.add('recall-mode');
  });
}
