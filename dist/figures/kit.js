// dist/figures/kit.js — 圖文對讀圖解的小型繪圖工具
// 每張圖以 ①②③④ 標出重點，圖旁文字用相同編號逐一說明。
const COLOR = {
  g: ['var(--svg-teal, #2d5c48)', 'var(--svg-tint-green, #e6f3eb)'],
  b: ['var(--svg-blue, #2f6c93)', 'var(--svg-tint-blue, #e8f3fa)'],
  o: ['var(--svg-amber, #a8690c)', 'var(--svg-tint-amber, #fdf4e3)'],
  r: ['var(--svg-red, #b03f2e)', 'var(--svg-tint-red, #faece8)'],
  p: ['var(--svg-purple, #6d528f)', 'var(--svg-tint-purple, #f0ebf7)'],
  k: ['var(--svg-ink, #1e3831)', 'var(--svg-card, #ffffff)'],
  m: ['var(--svg-muted, #586b64)', 'var(--svg-bg, #f3f6f4)'],
  n: ['var(--svg-border, #b9c7c0)', 'var(--svg-card, #ffffff)'],
  w: ['var(--svg-card, #ffffff)', 'var(--svg-card, #ffffff)'],
};
export const figures = {};
const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/(?<=[a-z])’/g, "'");
const r1 = v => Math.round(v * 10) / 10;
const sty = (s, w) => { const m = /^([a-z])(\d*\.?\d*)(.*)$/.exec(s || 'k'); return { c: COLOR[m[1]][0], t: COLOR[m[1]][1], n: m[2] ? Number(m[2]) : w, f: m[3] }; };
export const textWidth = (s, size) => [...String(s)].reduce((n, ch) => n + (/[\u2e80-\uffef①-⑳]/.test(ch) ? 1 : /[ilI.,:;|'’ ]/.test(ch) ? 0.32 : /[mwMW→←＋＝]/.test(ch) ? 0.9 : 0.57), 0) * size;

/** 文字：樣式 'r13bs' = 紅、13 級、粗體、靠左；e 靠右 */
export const T = (px, py, s, st = 'k12') => {
  const { c, n, f } = sty(st, 12);
  const a = f.includes('s') ? 'start' : f.includes('e') ? 'end' : 'middle';
  return String(s).split('\n').map((ln, i) => `<text x="${r1(px)}" y="${r1(py + i * n * 1.4)}" font-size="${n}"${f.includes('b') ? ' font-weight="700"' : ''} fill="${c}" text-anchor="${a}">${x(ln)}</text>`).join('');
};
const head = (x1, y1, x2, y2, c, w) => {
  const d = Math.hypot(x2 - x1, y2 - y1) || 1, u = (x2 - x1) / d, v = (y2 - y1) / d, l = 6 + w * 1.6, h = 3 + w * 0.9;
  return `<polygon points="${r1(x2)},${r1(y2)} ${r1(x2 - u * l - v * h)},${r1(y2 - v * l + u * h)} ${r1(x2 - u * l + v * h)},${r1(y2 - v * l - u * h)}" fill="${c}"/>`;
};
/** 線：d 虛線、a 箭頭、A 雙向箭頭 */
export const L = (x1, y1, x2, y2, st = 'k2') => {
  const { c, n, f } = sty(st, 2);
  return `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${c}" stroke-width="${n}"${f.includes('d') ? ' stroke-dasharray="5,4"' : ''}/>` +
    (/[aA]/.test(f) ? head(x1, y1, x2, y2, c, n) : '') + (f.includes('A') ? head(x2, y2, x1, y1, c, n) : '');
};
/** 路徑或多邊形；fill 為顏色代號時填入淡色，'!' 開頭填實色 */
export const P = (d, st = 'k2', fill = '') => {
  const { c, n, f } = sty(st, 2);
  const fc = !fill ? 'none' : fill[0] === '!' ? COLOR[fill[1]][0] : COLOR[fill[0]][1];
  const a = `fill="${fc}" stroke="${n ? c : 'none'}" stroke-width="${n}" stroke-linejoin="round"${f.includes('d') ? ' stroke-dasharray="5,4"' : ''}`;
  let h = '';
  if (f.includes('a')) { const q = d.match(/-?\d+\.?\d*/g).map(Number).slice(-4); h = head(q[0], q[1], q[2], q[3], c, n); }
  return (/^M/.test(d) ? `<path d="${d}" ${a}/>` : `<polygon points="${d}" ${a}/>`) + h;
};
/** 方框＋置中文字；多行時第一行為粗體標題 */
export const R = (px, py, w, h, st = 'g', s = '', size = 12.5) => {
  const { c, t, f } = sty(st);
  const lines = s ? String(s).split('\n') : [], hc = /^n/.test(st || '') ? COLOR.k[0] : c;
  const fit = Math.max(9.5, Math.min(size, ...lines.map(l => size * (w - 8) / textWidth(l, size)), h / (lines.length || 1) / 1.22));
  const lh = Math.min(fit * 1.45, (h - 4) / (lines.length || 1)), y0 = py + h / 2 - (lines.length - 1) * lh / 2 + fit * 0.36;
  const solid = f.includes('!');
  return `<rect x="${r1(px)}" y="${r1(py)}" width="${r1(w)}" height="${r1(h)}" rx="${f.includes('q') ? 0 : 7}" fill="${solid ? c : t}" stroke="${c}" stroke-width="1.6"${f.includes('d') ? ' stroke-dasharray="5,4"' : ''}/>` +
    lines.map((l, i) => `<text x="${r1(px + w / 2)}" y="${r1(y0 + i * lh)}" font-size="${r1(fit)}"${i === 0 ? ' font-weight="700"' : ''} fill="${solid ? COLOR.w[0] : i === 0 ? hc : COLOR.k[0]}" text-anchor="middle">${x(l)}</text>`).join('');
};
export const C = (px, py, r, st = 'g', s = '', size = 12) => {
  const { c, t, f } = sty(st); const solid = f.includes('!'), lines = s ? String(s).split('\n') : [];
  const fit = Math.max(9, Math.min(size, ...lines.map(l => size * (r * 1.8) / textWidth(l, size))));
  return `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(r)}" fill="${solid ? c : f.includes('o') ? 'none' : t}" stroke="${c}" stroke-width="1.8"${f.includes('d') ? ' stroke-dasharray="5,4"' : ''}/>` +
    lines.map((l, i) => `<text x="${r1(px)}" y="${r1(py + fit * 0.36 + (i - (lines.length - 1) / 2) * fit * 1.3)}" font-size="${r1(fit)}" font-weight="700" fill="${solid ? COLOR.w[0] : c}" text-anchor="middle">${x(l)}</text>`).join('');
};
export const D = (px, py, k = 'r', r = 4.5) => `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r}" fill="${COLOR[k][0]}"/>`;
export const E = (cx, cy, rx, ry, st = 'b', fill = '') => { const { c, n, f } = sty(st, 2); return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill ? (fill[0] === '!' ? COLOR[fill[1]][0] : COLOR[fill][1]) : 'none'}" stroke="${c}" stroke-width="${n}"${f.includes('d') ? ' stroke-dasharray="5,4"' : ''}/>`; };
/** 編號標記 */
export const M = (n, px, py) => `<circle cx="${r1(px)}" cy="${r1(py)}" r="9" fill="${COLOR.r[0]}" stroke="${COLOR.w[0]}" stroke-width="1.5"/><text x="${r1(px)}" y="${r1(py + 4.2)}" font-size="12" font-weight="700" fill="${COLOR.w[0]}" text-anchor="middle">${n}</text>`;
/** 坐標軸：左下角、寬、高 */
export const AX = (px, py, w, h, xl = '', yl = '') => L(px, py, px + w, py, 'm1.6a') + L(px, py, px, py - h, 'm1.6a') + (xl ? T(px + w, py + 16, xl, 'm12e') : '') + (yl ? T(px + 2, py - h - 6, yl, 'm12') : '');
/** 函數曲線 */
export const V = (fn, a, b, st = 'b2.5', n = 48) => P('M' + Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n, q = fn(t); return `${r1(q[0])} ${r1(q[1])}`; }).join(' L'), st);
/** 由左到右的流程框 */
export const FLOW = (items, py, h, { x0 = 16, w = 508, gap = 22, keys = 'gbopr', size = 12.5 } = {}) => {
  const bw = (w - gap * (items.length - 1)) / items.length;
  return items.map((s, i) => R(x0 + i * (bw + gap), py, bw, h, keys[i % keys.length], s, size) + (i < items.length - 1 ? L(x0 + i * (bw + gap) + bw + 3, py + h / 2, x0 + (i + 1) * (bw + gap) - 3, py + h / 2, 'k1.8a') : '')).join('');
};
/** 表格 */
export const TB = (px, py, cols, rh, rows, hk = 'g', size = 12) => {
  const W = cols.reduce((a, b) => a + b, 0); let o = `<rect x="${px}" y="${py}" width="${W}" height="${rh * rows.length}" rx="6" fill="${COLOR.w[0]}" stroke="${COLOR[hk][0]}" stroke-width="1.4"/><rect x="${px}" y="${py}" width="${W}" height="${rh}" rx="6" fill="${COLOR[hk][1]}"/>`;
  rows.forEach((r, i) => { let cx = px; if (i) o += L(px, py + i * rh, px + W, py + i * rh, 'n1'); r.forEach((s, j) => { const fs = Math.max(9.5, Math.min(size, size * (cols[j] - 8) / textWidth(s, size))); o += T(cx + cols[j] / 2, py + i * rh + rh / 2 + fs * 0.36, s, `${i === 0 || j === 0 ? hk : 'k'}${r1(fs)}${i === 0 || j === 0 ? 'b' : ''}`); cx += cols[j]; }); });
  return o;
};
/** 註冊：編號、圖名、高度、繪圖、導讀、[標題|說明]、[問|答] */
export const U = (id, title, h, draw, intro, guide, ask, worked) => {
  if (figures[id]) throw new Error(`duplicate figure ${id}`);
  figures[id] = { title, h, svg: draw.join(''), intro, guide: guide.map(s => s.split('|')), ask: ask.split('|') };
  if (worked) K(id, worked);
};
/** 看圖解題：題目|步驟…|檢查 */
export const K = (id, text) => {
  if (!figures[id] || figures[id].worked) throw new Error(`worked example mismatch ${id}`);
  figures[id].worked = text.split('|');
};
export const svgOf = f => `<svg class="concept-svg" viewBox="0 0 540 ${f.h}" width="100%" style="height:auto" role="img" aria-label="${x(f.title)}" xmlns="http://www.w3.org/2000/svg"><rect x=".6" y=".6" width="538.8" height="${f.h - 1.2}" rx="10" fill="var(--svg-bg, #fbfcfb)" stroke="var(--svg-border, #d6dfd9)" stroke-width="1.2"/>${f.svg}</svg>`;
