// 會考備戰站共用：頂部導覽、小工具
const NAV = [
  ['home', '../#/home', '學習首頁'],
  ['syllabus', '../syllabus/', '課綱單元'],
  ['papers', '../papers/', '歷屆考古題'],
  ['practice', '../practice/', '依單元練會考'],
  ['review', '../practice/?mode=wrong', '錯題本']
];

const LITE_THEMES = [
  { id: 'sage', label: '🌿 柔綠' },
  { id: 'paper', label: '📜 米紙' },
  { id: 'dark', label: '🌙 夜讀' }
];

function readSyncedTheme() {
  try {
    const saved = localStorage.getItem('jh-lite:theme');
    if (saved && LITE_THEMES.some(t => t.id === saved)) return saved;
    const mainRaw = localStorage.getItem('zhixing-academy-v1');
    const mainTheme = mainRaw && JSON.parse(mainRaw)?.settings?.theme;
    if (mainTheme === 'paper' || mainTheme === 'dark' || mainTheme === 'sage') return mainTheme;
  } catch {}
  return 'sage';
}

function applyLiteTheme(id, btn) {
  const chosen = LITE_THEMES.find(t => t.id === id) || LITE_THEMES[0];
  document.documentElement.setAttribute('data-theme', chosen.id);
  if (btn) btn.textContent = chosen.label;
  try { localStorage.setItem('jh-lite:theme', chosen.id); } catch {}
}

export function mountShell(active) {
  const head = document.createElement('header');
  head.className = 'site-head';
  head.innerHTML = `<div class="in"><a class="logo" href="../#/home"><b>知</b><span>知行學院・會考備戰</span></a>
  <nav class="site-nav" aria-label="主要導覽">${NAV.map(([k, h, t]) => `<a href="${h}"${k === active ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <button type="button" class="lite-theme-btn" id="lite-theme-btn" aria-label="切換閱讀主題">🌿 柔綠</button></div>`;
  document.body.prepend(head);
  const btn = head.querySelector('#lite-theme-btn');
  applyLiteTheme(readSyncedTheme(), btn);
  if (btn) {
    btn.onclick = () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'sage';
      const idx = LITE_THEMES.findIndex(t => t.id === cur);
      applyLiteTheme(LITE_THEMES[(idx + 1) % LITE_THEMES.length].id, btn);
    };
  }
  const skip = document.createElement('a');
  skip.className = 'skip'; skip.href = '#main'; skip.textContent = '跳至主要內容';
  document.body.prepend(skip);
}

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmtSize = (b) => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';

export const store = {
  get(k, d) { try { const v = localStorage.getItem('jh-lite:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('jh-lite:' + k, JSON.stringify(v)); } catch { /* 隱私模式 */ } }
};

let toastTimer;
export function toast(msg) {
  let el = $('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 2600);
}

export function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

// 會考五科分組（課綱單元 → 會考科目）
export const CAP_SUBJECT_OF = {
  chinese: 'chinese', english: 'english', math: 'math',
  biology: 'science', physics: 'science', chemistry: 'science', earth: 'science',
  history: 'social', geography: 'social', civics: 'social'
};
