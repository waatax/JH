import './math.js';
import './language.js';
import './bio-earth.js';
import './phys-chem.js';
import './social.js';
import './life.js';
import './supplements.js';
import './misreadings.js';
import { figures, svgOf } from './kit.js';
export { figures, svgOf };

/** 補強圖解顯示在哪一個單元（取補強講義連結的第一個單元）。 */
export const linkedFigures = {
  'math-1': ['math-operations'], 'math-3': ['math-powers'], 'math-15': ['math-mirror'], 'math-8': ['math-data-summary'],
  'math-10': ['math-root-distance'], 'math-9': ['math-polynomial'], 'math-13': ['math-sequences'], 'math-14': ['math-triangle-angles', 'math-proof-space'],
  'math-6': ['math-linear-graphs'], 'math-16': ['math-similar-triangles'], 'math-17': ['math-arcs'], 'math-19': ['math-chance'],
  'english-6': ['english-listening', 'english-reading-inference'], 'english-1': ['english-vocab-roots'],
  'chinese-1': ['chinese-logic-clauses'], 'chinese-4': ['chinese-practical-media'],
  'biology-6': ['biology-foodweb'], 'biology-1': ['biology-plant-repro'], 'biology-3': ['biology-immunity'], 'biology-5': ['biology-abo-blood'],
  'physics-5': ['physics-torque-lever', 'physics-circular-power'], 'chemistry-1': ['chemistry-symbols-endo-exo'], 'chemistry-2': ['chemistry-allotropes-isomers'],
  'earth-2': ['earth-atmosphere-spheres'], 'earth-5': ['earth-galaxy-universe'], 'history-1': ['history-chronology-sources'], 'geography-1': ['geography-climate-gis'],
  'civics-2': ['civics-deliberation'], 'civics-5': ['civics-labor-rights'], 'civics-4': ['civics-admin-criminal-law'],
  'computing-1': ['computing-data'], 'computing-2': ['computing-modular-ai-ethics'], 'technology-1': ['technology-control-semiconductor'],
  'health-3': ['health-safety'], 'health-1': ['health-firstaid-mental'], 'pe-1': ['pe-sports-safety-tactics'], 'music-1': ['music-performing-appreciation'],
  'visual-1': ['visual-evidence'], 'scout-1': ['scout-service'], 'local-1': ['local-language-path'], 'guidance-2': ['guidance-home-career-living']
};

/** 一個單元頁上看得到的圖解文字（不含圖中標籤），供字數統計與檢查使用。 */
export const figureStrings = id => [id, ...(linkedFigures[id] || [])].flatMap(key => {
  const f = figures[key];
  return f ? [f.title, f.intro, ...f.guide.flat(), ...f.ask, ...f.worked, ...(f.misread || [])] : [];
});

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** 圖＋讀圖步驟＋看圖解題＋常見誤讀＋自測。 */
export function renderFigure(id, { label = '' } = {}) {
  const f = figures[id];
  if (!f) return '';
  const [problem, ...rest] = f.worked, check = rest.pop();
  return `<figure class="diagram-box figure-study" data-figure="${id}">
    <div class="diagram-header"><div class="diagram-title-group">${label ? `<span class="subtle">${label}</span>` : ''}<strong>${esc(f.title)}</strong></div></div>
    <p class="figure-intro">${esc(f.intro)}</p>
    <div class="diagram-svg-wrap">${svgOf(f)}</div>
    <ol class="figure-guide" aria-label="讀圖步驟">${f.guide.map(([t, d], i) => `<li><span class="figure-no" aria-hidden="true">${i + 1}</span><div><strong>${esc(t)}</strong><p>${esc(d)}</p></div></li>`).join('')}</ol>
    <div class="figure-worked"><strong>看著圖，解一題</strong><p class="figure-problem">${esc(problem)}</p><ol>${rest.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="figure-check"><b>回頭檢查</b>${esc(check)}</p></div>
    ${f.misread ? `<p class="figure-misread"><b>容易看成</b>${esc(f.misread[0])}<br><b>其實是</b>${esc(f.misread[1])}</p>` : ''}
    <details class="figure-ask"><summary>先遮住圖，想一想：${esc(f.ask[0])}</summary><p>${esc(f.ask[1])}</p></details>
  </figure>`;
}
