// dist/notes/notes.js
// Scientific Study Notes Controller: Filtering, Active-Recall Mask, 1/3/7/14-Day Spaced Repetition & Themes.

const SR_KEY = 'zhixing-notes-sr-v1';

// Use the same numbered key as the print edition. Keep the original lists printable.
for (const article of document.querySelectorAll('article.note')) {
  const questions = [...article.querySelectorAll('.questions > li')];
  const answers = [...article.querySelectorAll('.answer-body > li')];
  const graded = new Map();
  const progress = document.createElement('p');
  progress.className = 'screen-only practice-count';
  progress.setAttribute('role', 'status');
  const refresh = () => {
    const results = [...graded.values()];
    progress.textContent = '選擇題　已答 ' + results.filter(x => x !== null).length + ' / ' + results.length +
      '　答對 ' + results.filter(Boolean).length + '　待訂正 ' + results.filter(x => x === false).length;
  };
  questions.forEach((q, i) => {
    const answer = answers[i];
    if (!q.querySelector('.options')) {
      const draft = document.createElement('textarea');
      draft.className = 'screen-only practice-draft';
      draft.setAttribute('aria-label', '第 ' + (i + 1) + ' 題作答區');
      draft.placeholder = '先寫答案，再指出支持它的線索（離開本頁後不保留）';
      draft.rows = 3;
      q.append(draft);
    }
    if (!answer) return;
    const key = answer.textContent.trim().match(/^\(([A-D])\)/)?.[1];
    const choices = [...q.querySelectorAll('.options > li')];
    const feedback = document.createElement('div');
    feedback.className = 'screen-only practice-feedback';
    feedback.setAttribute('aria-live', 'polite');
    const reveal = document.createElement('button');
    reveal.type = 'button';
    reveal.className = 'screen-only practice-reveal';
    const show = (open, prefix = '') => {
      reveal.textContent = open ? '收起解析' : '查看本題解析';
      reveal.setAttribute('aria-expanded', String(open));
      feedback.replaceChildren();
      if (open) feedback.append(prefix, ...[...answer.childNodes].map(n => n.cloneNode(true)));
    };
    show(false);
    reveal.onclick = () => show(!feedback.hasChildNodes());
    if (key && choices.length === 4) {
      graded.set(i, null);
      choices.forEach((li, j) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'practice-choice';
        button.setAttribute('aria-pressed', 'false');
        button.append(...li.childNodes);
        li.append(button);
        button.onclick = () => {
          const ok = 'ABCD'[j] === key;
          graded.set(i, ok);
          q.querySelectorAll('.practice-choice').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
          show(true, ok ? '答對了。' : '再試一次。對照以下理由，找出漏看的條件。');
          refresh();
        };
      });
    }
    q.append(reveal, feedback);
  });
  if (graded.size) {
    article.querySelector('.questions').before(progress);
    refresh();
  }
  const plate = article.querySelector('.hn-plate');
  if (plate) {
    const zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'screen-only practice-reveal';
    zoom.textContent = '放大圖解';
    zoom.setAttribute('aria-expanded', 'false');
    zoom.onclick = () => {
      const on = plate.classList.toggle('zoomed');
      zoom.textContent = on ? '還原圖解' : '放大圖解';
      zoom.setAttribute('aria-expanded', String(on));
      plate.tabIndex = on ? 0 : -1;
    };
    plate.after(zoom);
  }
}
const THEME_KEY = 'zhixing-notes-theme-v1';
const THEMES = [
  { id: 'sage', label: '柔綠' },
  { id: 'paper', label: '米紙' },
  { id: 'dark', label: '夜讀' }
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
          badge.textContent = '已完成';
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
      progressPill.textContent = `已複習 ${started} 章，完成四次複習 ${mastered} 章`;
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
    recallBtn.textContent = on ? '顯示全部' : '遮住重點';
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
  const nextLabelMap = { 0: '今天先試一次', 1: '第 3 天再想一次', 2: '第 7 天再想一次', 3: '第 14 天做最後一次', 4: '四次都完成了' };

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
