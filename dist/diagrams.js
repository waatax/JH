// dist/diagrams.js — 單元頁與講義共用的圖解入口
// 圖與讀圖說明的內容在 dist/figures/；這裡只負責排列。
import { figures, linkedFigures, renderFigure } from './figures/index.js';

/** 單元主圖；有相關的補強圖解時，收在主圖下方，需要時再展開。 */
export function getDiagram(u) {
  if (!u || !figures[u.id]) return '';
  const extra = (linkedFigures[u.id] || []).map(id => `<details class="figure-extra"><summary><span>延伸圖解</span>${figures[id].title}</summary>${renderFigure(id)}</details>`).join('');
  return renderFigure(u.id) + extra;
}
