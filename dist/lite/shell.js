// 會考備戰站共用：頂部導覽、小工具
const NAV = [
  ['home', '../#/home', '學習首頁'],
  ['syllabus', '../syllabus/', '課綱單元'],
  ['papers', '../papers/', '歷屆考古題'],
  ['practice', '../practice/', '依單元練會考'],
  ['review', '../practice/?mode=wrong', '錯題本']
];

export function mountShell(active) {
  const head = document.createElement('header');
  head.className = 'site-head';
  head.innerHTML = `<div class="in"><a class="logo" href="../#/home"><b>知</b><span>知行學院・會考備戰</span></a>
  <nav class="site-nav" aria-label="主要導覽">${NAV.map(([k, h, t]) => `<a href="${h}"${k === active ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></div>`;
  document.body.prepend(head);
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
