// Build diagrams from the SAME authored table row as their knowledge card.
// No scientific causality, numeric scale or textbook frequency is inferred from subject names.
// Upgraded with 3 distinct domain-themed, dark-mode-adaptive vector infographic layouts (KP#1 Anchor, KP#2 Stepper, KP#3 Shield Boundary).
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function wrapDiagramText(text, maxWidth = 496, size = 15.5) {
  const lines = [];
  let line = '', width = 0;
  for (const char of String(text)) {
    const advance = /[\u0000-\u00ff]/.test(char) ? size * 0.58 : size;
    if (width + advance > maxWidth && line) {
      lines.push(line);
      line = '';
      width = 0;
    }
    line += char;
    width += advance;
  }
  if (line) lines.push(line);
  return lines;
}

export function rowDiagram(row, theme, index) {
  const modeMeta = [
    { badge: 'KP #1 · 核心概念錨定圖卡', tag0: '01 概念核心', tag1: '02 規則與特徵', tag2: '03 實例與界線', glyph: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z' },
    { badge: 'KP #2 · 判準檢驗階梯圖解', tag0: 'STEP 1 辨識重點', tag1: 'STEP 2 規則與特徵', tag2: 'STEP 3 實例與界線', glyph: 'M13 2L4 14h7l-1 8 9-12h-7l1-8Z' },
    { badge: 'KP #3 · 實證界線防禦圖表', tag0: '防線核心概念', tag1: '成立規則與特徵', tag2: '實例與界線檢核', glyph: 'M12 3l8 3.5v5.5c0 5-3.4 9.3-8 10.5-4.6-1.2-8-5.5-8-10.5V6.5L12 3Z' }
  ][index % 3];

  const sections = [
    [modeMeta.tag0, row[0], 'var(--svg-tint-green, #eef8f2)', theme.accent],
    [modeMeta.tag1, row[1], 'var(--svg-card, #ffffff)', theme.primary],
    [modeMeta.tag2, row[2], 'var(--svg-tint-amber, #fff7ea)', '#b45309']
  ];

  let y = 66;
  const blocks = sections.map(([label, text, boxFill, barColor], i) => {
    const lines = wrapDiagramText(text, 480, 16.5);
    const height = 54 + lines.length * 26;
    const connector = i > 0
      ? `<path d="M46 ${y - 16} V${y - 2}" stroke="${theme.accent}" stroke-width="2.2" stroke-dasharray="3,2"/><circle cx="46" cy="${y - 2}" r="3.5" fill="${theme.accent}"/>`
      : '';
    const block = `${connector}<g>
      <rect x="20" y="${y}" width="560" height="${height}" rx="13" fill="${boxFill}" stroke="var(--svg-border, ${theme.primary})" stroke-opacity=".5" stroke-width="1.3"/>
      <rect x="20" y="${y}" width="7" height="${height}" rx="3.5" fill="${barColor}"/>
      <rect x="36" y="${y + 10}" width="${Math.min(235, label.length * 12 + 26)}" height="24" rx="7" fill="var(--svg-card, #ffffff)" fill-opacity=".92" stroke="${barColor}" stroke-opacity=".4"/>
      <text x="46" y="${y + 26.5}" font-size="12.5" font-weight="800" fill="var(--svg-ink, ${theme.accent})">${esc(label)}</text>
      <text x="38" y="${y + 56}" font-size="16.5" font-weight="${i === 0 ? '700' : '500'}" fill="var(--svg-ink, ${theme.text})">${lines.map((line, n) => `<tspan x="38" dy="${n ? 26 : 0}">${esc(line)}</tspan>`).join('')}</text>
    </g>`;
    y += height + 16;
    return block;
  }).join('');

  const height = y + 30;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${height}" class="kp-svg-infograph" role="img" aria-label="${esc(row[0])}：概念、規則與實例"><title>${esc(row[0])}</title><desc>依同一筆原創比較表整理。依序閱讀，不表示因果循環或數值比例。</desc><rect x="1" y="1" width="598" height="${height - 2}" rx="16" fill="var(--svg-bg, ${theme.bg})" stroke="var(--svg-border, ${theme.primary})" stroke-opacity=".5" stroke-width="1.5"/><rect x="20" y="14" width="560" height="40" rx="11" fill="var(--svg-card, #ffffff)" stroke="var(--svg-border, ${theme.primary})" stroke-opacity=".35"/><g transform="translate(30, 22) scale(1)"><path d="${modeMeta.glyph}" fill="${theme.primary}" fill-opacity=".22" stroke="${theme.accent}" stroke-width="1.9"/></g><text x="62" y="39" font-size="15" font-weight="800" fill="var(--svg-ink, ${theme.accent})">${esc(theme.label || '核心圖解')}｜${esc(modeMeta.badge)}</text>${blocks}<text x="24" y="${height - 12}" font-size="11.5" fill="var(--svg-muted, ${theme.text})">108 課綱結構化閱讀圖卡 · 段考／會考／統測檢核對照（閱讀順序示意，不代表數值比例）</text></svg>`;
}

function numberLine(theme) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 236" class="kp-svg-infograph" role="img" aria-label="數線上負三與正三到零的距離相同，互為相反數"><title>−3 與 3 互為相反數</title><rect x="1" y="1" width="598" height="234" rx="16" fill="var(--svg-bg, ${theme.bg})" stroke="var(--svg-border, ${theme.primary})" stroke-opacity=".45" stroke-width="1.4"/><text x="24" y="36" fill="var(--svg-ink, ${theme.text})" font-size="17" font-weight="800">📐 相反數：以基準原點 0 為中心左右對稱</text><line x1="50" x2="550" y1="128" y2="128" stroke="${theme.accent}" stroke-width="2.4"/>${[-4, -3, -2, -1, 0, 1, 2, 3, 4].map(n => `<line x1="${300 + n * 55}" x2="${300 + n * 55}" y1="120" y2="136" stroke="${theme.accent}" stroke-width="${n === 0 ? 2.5 : 1.5}"/><text x="${300 + n * 55}" y="158" text-anchor="middle" font-size="15.5" font-weight="${n === 0 ? '800' : '600'}" fill="var(--svg-ink, ${theme.text})">${n}</text>`).join('')}<circle cx="135" cy="128" r="7.5" fill="#d97706"/><circle cx="300" cy="128" r="6" fill="${theme.accent}"/><circle cx="465" cy="128" r="7.5" fill="${theme.primary}"/><path d="M135 108V82H300V108M300 82H465V108" fill="none" stroke="${theme.accent}" stroke-width="2" stroke-dasharray="4,2"/><text x="218" y="70" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--svg-ink, ${theme.text})">到 0 距離 3 格</text><text x="382" y="70" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--svg-ink, ${theme.text})">到 0 距離 3 格</text><rect x="70" y="182" width="460" height="34" rx="8" fill="var(--svg-card, #ffffff)" stroke="var(--svg-border, ${theme.primary})" stroke-opacity=".35"/><text x="300" y="204" text-anchor="middle" font-size="15" font-weight="700" fill="var(--svg-ink, ${theme.text})">−3 的相反數是 3；0 的相反數仍是 0。</text></svg>`;
}

export function groundedKnowledge(u, table, theme, knowledgeNode, unitById) {
  const rows = table.rows.slice(0, 3);
  if (rows.length !== 3) throw Error(`${u.id}: needs three authored concept rows`);
  return rows.map((row, index) => {
    const [label, rule, example] = row;
    const cross = knowledgeNode.crossLinks?.[index] || knowledgeNode.crossLinks?.[0];
    const crossUnit = unitById[cross?.unitId];
    const next = rows[(index + 1) % rows.length];
    return {
      id: `${u.id}-kp-${index + 1}`,
      unitId: u.id,
      order: index + 1,
      title: `【知識點 ${index + 1}】${label}`,
      core: `${label}：${rule}。`,
      mechanism: `對照判準與實例：${rule}。${example}。`,
      explanation: `辨認「${label}」時，先說出「${rule}」，再核對「${example}」。段考與大考複習時，請用自己的話說明例子如何對應判準，並指出使用時需要注意的限制條件，避免與「${next[0]}」混淆。`,
      formula: `${rule}｜實例與界線：${example}`,
      examIntel: `段考・會考・統測自測：遮住說明，試著解釋「${example}」與「${rule}」的關係，並檢查若條件改變是否仍能套用。`,
      practicalTip: `核對本點實例與界線：${example}（考前務必與「${next[0]}」並排比對一次）`,
      bloom: ['理解', '應用', '分析'][index],
      examWeight: index === 0 ? 3 : (index === 1 ? 2 : 3),
      source: { module: 'teaching.js', unitId: u.id, row: index, kind: '本站原創比較表' },
      infograph: {
        type: u.id === 'math-1' && index === 0 ? 'coordinate' : index === 1 ? 'process' : index === 2 ? 'contrast' : 'concept-card',
        title: `${label}｜規則與實例`,
        caption: u.id === 'math-1' && index === 0
          ? '數線每格表示 1；−3 與 3 分別在 0 的兩側，到 0 的距離都是 3。'
          : '依同一筆比較表整理概念、規則與實例。卡片排列是閱讀順序，不表示科學因果、循環或數值比例。',
        svg: u.id === 'math-1' && index === 0 ? numberLine(theme) : rowDiagram(row, theme, index)
      },
      relatedKnowledge: {
        prerequisite: { title: '回到本課核心觀念', unitId: u.id, icon: '🔗', desc: u.concept },
        extension: { title: next[0], unitId: u.id, icon: '🚀', desc: `同課比較：${next[1]}。請說明與「${label}」的差別。` },
        crossDisciplinary: {
          title: crossUnit?.title || '把概念帶進生活',
          unitId: crossUnit?.id || null,
          badge: '探索提問',
          icon: '🌐',
          desc: crossUnit ? '比較兩課使用的對象與條件，找出相同與不同處。關聯僅供探索，不表示規則可以直接互用。' : u.task
        },
        synapseNote: `回想練習：遮住「${label}」的說明，先說出規則，再用「${example}」核對自己的理解。`
      }
    };
  });
}
