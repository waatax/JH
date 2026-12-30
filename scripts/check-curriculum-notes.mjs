// scripts/check-curriculum-notes.mjs
// Quality gate for figure-led A4 & √2-Enlarged A3 Portrait Curriculum Notes (Web + PDF).

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { units, subjects, subjectById } from '../dist/curriculum.js';
import { officialAlignment, officialSources } from '../dist/official-alignment-data.js';
import { lessonResources } from '../dist/study-library.js';
import { addedNotes } from './curriculum-note-supplements.mjs';

const root = new URL('../dist/notes/', import.meta.url);
const read = (relative, encoding) => fs.readFileSync(new URL(relative, root), encoding);
const stat = relative => fs.statSync(new URL(relative, root));
const catalog = read('index.html', 'utf8');
const notes = [...units, ...addedNotes];
for (const note of notes) {
  const labels = units.includes(note) ? ['接續推理', '獨立挑戰'] : ['概念比較'];
  for (const edition of ['chapters', 'a3']) {
    const page = read(`${edition}/${note.id}.html`, 'utf8');
    for (const label of labels) {
      assert.ok(page.includes(`class="task-kind">${label}</b>`), `${edition}/${note.id} 缺少${label}`);
    }
    const keys = [...page.matchAll(/<li value="(\d+)">/g)];
    assert.ok(keys.length >= 3 && keys.every((m, i) => Number(m[1]) === i + 1), `${edition}/${note.id} 解答編號`);
  }
}

// 1. Structural completeness across all 8 domains & 21 subjects
assert.equal(new Set(notes.map(note => note.id)).size, notes.length, 'duplicate note ID');
assert.equal(units.length, 188, 'expected 188 core units');
assert.ok(addedNotes.length >= 44, `expected >= 44 MOE/Junyi completeness supplements, got ${addedNotes.length}`);
assert.equal(new Set(notes.map(note => subjectById[note.subject].domain)).size, 8, 'must cover all 8 domains');
assert.equal(new Set(notes.map(note => note.subject)).size, subjects.length, 'must cover all 21 subjects');
assert.equal(new Set(addedNotes.map(note => subjectById[note.subject].domain)).size, 8, 'supplements must cover all 8 domains');

let totalA4Pages = 0;
let totalA3Pages = 0;
let maxPdfBytes = 0;

function checkPdf(relPath, { minPages = 1, paper = 'a4-portrait' } = {}) {
  const bytes = stat(relPath).size;
  assert.ok(bytes > 5_000, `${relPath} unexpectedly tiny (${bytes} bytes)`);
  assert.ok(bytes < 50 * 1024 * 1024, `${relPath} exceeds 50 MB safety threshold (${bytes} bytes)`);
  if (bytes > maxPdfBytes) maxPdfBytes = bytes;

  const pdf = read(relPath, 'latin1');
  assert.ok(pdf.startsWith('%PDF-'), `${relPath} PDF signature`);
  const pages = [...pdf.matchAll(/\/Type\s+\/Page\b/g)].length;
  assert.ok(pages >= minPages, `${relPath} expected >= ${minPages} pages, got ${pages}`);

  const mb = pdf.match(/\/MediaBox\s*\[\s*([\d.+-]+)\s+([\d.+-]+)\s+([\d.+-]+)\s+([\d.+-]+)\s*\]/);
  assert.ok(mb, `${relPath} missing MediaBox`);
  const w = Number(mb[3]) - Number(mb[1]);
  const h = Number(mb[4]) - Number(mb[2]);
  if (paper === 'a4-portrait') {
    assert.ok(h > w && Math.abs(w - 595) < 10 && Math.abs(h - 842) < 10, `${relPath} expected A4 portrait (~595x842), got ${w.toFixed(1)}x${h.toFixed(1)}`);
  } else {
    assert.ok(h > w && Math.abs(w - 842) < 10 && Math.abs(h - 1191) < 10, `${relPath} expected A3 portrait (~842x1191, direct √2 enlargement of A4), got ${w.toFixed(1)}x${h.toFixed(1)}`);
  }
  return pages;
}

const requiredHeadings = [
  '先看圖，再照編號讀',
  '看著圖，解一題',
  '重點整理',
  '示範與推理',
  '本章提醒',
  '闔上筆記，試著回想',
  '參考解答',
  '課綱依據',
];

// 2. Verify all 232 chapters across A4 Web, A3 Enlarged Web, A4 Portrait PDF, and A3 Portrait PDF (1:1 page parity, >=2 pages, figure + matching reading steps)
for (const note of notes) {
  assert.ok(catalog.includes(`href="./chapters/${note.id}.html"`), `${note.id} A4 reading link in catalog`);
  assert.ok(catalog.includes(`href="./a3/${note.id}.html"`), `${note.id} A3 enlarged link in catalog`);
  assert.ok(catalog.includes(`href="./pdf/${note.id}.pdf"`), `${note.id} A4 PDF link in catalog`);
  assert.ok(catalog.includes(`href="./pdf-a3/${note.id}.pdf"`), `${note.id} A3 PDF link in catalog`);

  const a4Html = read(`chapters/${note.id}.html`, 'utf8');
  for (const heading of requiredHeadings) {
    assert.ok(a4Html.includes(heading), `${note.id} A4 web missing section: ${heading}`);
  }
  const a4SvgCount = (a4Html.match(/<svg\b/g) || []).length;
  assert.equal(a4SvgCount, 2, `${note.id} A4 web expected subject icon + one main figure, got ${a4SvgCount}`);
  assert.equal((a4Html.match(/class="hn-no"/g) || []).length, 4, `${note.id} A4 web: 讀圖步驟應與圖上 ①–④ 對應`);
  assert.doesNotMatch(a4Html, /undefined|NaN|\[object|學霸|秒殺|➔/, `${note.id} A4 web: 殘字或口號`);
  assert.ok(a4Html.includes(`href="../pdf/${note.id}.pdf"`), `${note.id} A4 download link`);
  assert.ok(a4Html.includes(`href="../a3/${note.id}.html"`), `${note.id} A3 switch link`);
  assert.ok(a4Html.includes(`href="../pdf-a3/${note.id}.pdf"`), `${note.id} A3 download link`);
  assert.ok(!a4Html.includes('<details class="answer-panel" open>'), `${note.id} A4 answer panel should start collapsed on web`);
  assert.ok(!a4Html.includes('**'), `${note.id} A4 web contains raw Markdown **`);

  const a3Html = read(`a3/${note.id}.html`, 'utf8');
  for (const heading of requiredHeadings) {
    assert.ok(a3Html.includes(heading), `${note.id} A3 web missing section: ${heading}`);
  }
  const a3SvgCount = (a3Html.match(/<svg\b/g) || []).length;
  assert.equal(a3SvgCount, 2, `${note.id} A3 web expected subject icon + one main figure, got ${a3SvgCount}`);
  assert.equal((a3Html.match(/class="hn-no"/g) || []).length, 4, `${note.id} A3 web: 讀圖步驟應與圖上 ①–④ 對應`);
  assert.doesNotMatch(a3Html, /undefined|NaN|\[object|學霸|秒殺|➔/, `${note.id} A3 web: 殘字或口號`);
  assert.ok(a3Html.includes(`href="../pdf-a3/${note.id}.pdf"`), `${note.id} A3 PDF download link`);
  assert.ok(a3Html.includes(`href="../chapters/${note.id}.html"`), `${note.id} A4 switch link`);
  assert.ok(!a3Html.includes('<details class="answer-panel" open>'), `${note.id} A3 answer panel should start collapsed on web`);
  assert.ok(!a3Html.includes('**'), `${note.id} A3 web contains raw Markdown **`);

  const a4p = checkPdf(`pdf/${note.id}.pdf`, { minPages: 2, paper: 'a4-portrait' });
  const a3p = checkPdf(`pdf-a3/${note.id}.pdf`, { minPages: 2, paper: 'a3-portrait' });
  assert.equal(a3p, a4p, `${note.id} A3 page count (${a3p}) must equal A4 page count (${a4p}) for exact √2 enlargement`);
  totalA4Pages += a4p;
  totalA3Pages += a3p;
}

// 3. Verify all 6 semester packs (A4 + A3 with exact page parity)
for (const grade of [7, 8, 9]) for (const term of [1, 2]) {
  const id = `semester-${grade}-${term}`;
  const count = notes.filter(note => note.grade === grade && note.term === term).length;
  assert.ok(catalog.includes(`href="./pdf/${id}.pdf"`), `${id} A4 pack download link`);
  assert.ok(catalog.includes(`href="./pdf-a3/${id}.pdf"`), `${id} A3 pack download link`);
  const a4p = checkPdf(`pdf/${id}.pdf`, { minPages: count * 2, paper: 'a4-portrait' });
  const a3p = checkPdf(`pdf-a3/${id}.pdf`, { minPages: count * 2, paper: 'a3-portrait' });
  assert.equal(a3p, a4p, `${id} A3 page count (${a3p}) must equal A4 page count (${a4p})`);
}

// 4. Verify all 21 subject full-3-year review packs (A4 + A3 with exact page parity)
for (const subject of subjects) {
  const id = `subject-${subject.id}`;
  const count = notes.filter(note => note.subject === subject.id).length;
  assert.ok(catalog.includes(`href="./pdf/${id}.pdf"`), `${id} A4 subject pack download link`);
  assert.ok(catalog.includes(`href="./pdf-a3/${id}.pdf"`), `${id} A3 subject pack download link`);
  const a4p = checkPdf(`pdf/${id}.pdf`, { minPages: count * 2, paper: 'a4-portrait' });
  const a3p = checkPdf(`pdf-a3/${id}.pdf`, { minPages: count * 2, paper: 'a3-portrait' });
  assert.equal(a3p, a4p, `${id} A3 page count (${a3p}) must equal A4 page count (${a4p})`);
}

// 4.5. Verify CAP Question Patterns Guide (cap.html + A4 & A3 PDF with exact page parity)
const capHtml = read('cap.html', 'utf8');
assert.ok(capHtml.includes('歷屆會考題型與變式演練'), 'cap.html title');
assert.ok(capHtml.includes('href="./pdf/cap-guide.pdf"'), 'cap.html A4 PDF link');
assert.ok(capHtml.includes('href="./pdf-a3/cap-guide.pdf"'), 'cap.html A3 PDF link');
const capA4p = checkPdf('pdf/cap-guide.pdf', { minPages: 20, paper: 'a4-portrait' });
const capA3p = checkPdf('pdf-a3/cap-guide.pdf', { minPages: 20, paper: 'a3-portrait' });
assert.equal(capA3p, capA4p, `cap-guide A3 page count (${capA3p}) must equal A4 page count (${capA4p})`);

// 5. Verify study-library.js main SPA integration for all 188 units
for (const unit of units) {
  const resHtml = lessonResources(unit);
  assert.ok(resHtml.includes(`./notes/chapters/${unit.id}.html`), `${unit.id} A4 web integration`);
  assert.ok(resHtml.includes(`./notes/a3/${unit.id}.html`), `${unit.id} A3 web integration`);
  assert.ok(resHtml.includes(`./notes/pdf/${unit.id}.pdf`), `${unit.id} A4 PDF integration`);
  assert.ok(resHtml.includes(`./notes/pdf-a3/${unit.id}.pdf`), `${unit.id} A3 PDF integration`);
}

// 6. Verify MOE official PDF physical page citations for all 44 supplements
for (const note of addedNotes) {
  const source = officialSources[note.sourceId ?? officialAlignment[note.links[0]].sourceId];
  const a4Html = read(`chapters/${note.id}.html`, 'utf8');
  for (const [code, page] of note.refs) {
    assert.ok(source && page > 0 && page <= source.pages, `${note.id}: invalid source page ${page} for ${code}`);
    assert.ok(a4Html.includes(`#page=${page}`), `${note.id}: source page link #page=${page} missing`);
  }
}

// 7. Verify 100% coverage of all 73 MOE Stage-4 Mathematics official learning-content codes
const ranges = {
  7: { N: 9, S: 5, G: 1, A: 8, D: 2 },
  8: { N: 6, S: 12, G: 1, A: 7, F: 2, D: 1 },
  9: { N: 1, S: 13, F: 2, D: 3 },
};
const mapped = new Set();
for (const unit of units.filter(unit => unit.subject === 'math')) {
  for (const ref of officialAlignment[unit.id].refs) if (ref.kind === '學習內容') mapped.add(ref.code);
}
for (const note of addedNotes.filter(note => note.subject === 'math')) {
  for (const [code] of note.refs) mapped.add(code);
}
const expected = Object.entries(ranges).flatMap(([grade, strands]) => Object.entries(strands).flatMap(([strand, count]) =>
  Array.from({ length: count }, (_, i) => `${strand}-${grade}-${i + 1}`)));
assert.equal(expected.length, 73);
assert.deepEqual([...mapped].sort(), expected.sort(), 'mathematics official learning-content index');

console.log(`✔ Curriculum notes verified: ${notes.length} chapters (${units.length} core + ${addedNotes.length} supplements), ${notes.length * 2 + 2} HTML pages, 260 A4 Portrait PDFs (${totalA4Pages} chapter pages) + 260 A3 Portrait 141% Enlarged PDFs (${totalA3Pages} chapter pages, 100% 1:1 page parity), max PDF ${(maxPdfBytes / 1024 / 1024).toFixed(2)} MB, 73/73 math codes covered.`);
