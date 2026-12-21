// 會考備戰站（課綱單元總表／考古題下載／隨機練習）資料完整性測試
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dist = path.resolve('dist');
const { DATA } = await import(pathToFileURL(path.join(dist, 'lite', 'data.js')).href);
const bank = JSON.parse(fs.readFileSync(path.join(dist, 'practice', 'bank.json'), 'utf8'));
const has = (p) => fs.existsSync(path.join(dist, p));

test('1. 歷屆考古題：至少近七年（109–115）五科＋答案皆有 PDF，且所有檔案存在', () => {
  for (let y = 109; y <= 115; y++) {
    const p = DATA.papers.find((x) => x.year === y && !x.retest);
    assert.ok(p, `${y} 年缺少題本`);
    for (const s of ['chinese', 'english', 'math', 'social', 'science', 'writing', 'answers']) {
      assert.ok(p.items.some((f) => f.s === s && f.ext === 'pdf'), `${y} 年缺少 ${s} PDF`);
    }
  }
  assert.ok(new Set(DATA.papers.map((p) => p.year)).size >= 7);
  for (const f of DATA.papers.flatMap((p) => p.items)) assert.ok(has(f.path), `檔案不存在：${f.path}`);
  for (const a of DATA.analysis) assert.ok(has(a.path), `試題分析不存在：${a.path}`);
});

test('2. 隨機練習題庫：題目都有答案、選項與題圖，題圖與音檔存在', () => {
  assert.ok(bank.questions.length >= 1500);
  for (const q of bank.questions) {
    assert.ok(q.a && q.opt.includes(q.a), `${q.id} 答案無效`);
    assert.ok(q.img.length, `${q.id} 缺題圖`);
    for (const i of q.img) assert.ok(has(i), `${q.id} 題圖不存在：${i}`);
    if (q.au) assert.ok(has(q.au), `${q.id} 音檔不存在：${q.au}`);
    if (q.g) assert.ok(bank.groups[q.g], `${q.id} 題組不存在：${q.g}`);
    assert.ok(has(`downloads/cap/${q.y}-${q.s}.pdf`), `${q.id} 缺原卷 PDF`);
  }
  const subjects = new Set(bank.questions.map((q) => q.s));
  for (const s of ['chinese', 'english', 'listening', 'math', 'social', 'science']) assert.ok(subjects.has(s), `題庫缺少 ${s}`);
});

test('3. 課綱單元總表：188 單元皆有講義 PDF 與重點筆記', () => {
  assert.equal(DATA.units.length, 188);
  for (const u of DATA.units) {
    assert.ok(u.h && has(`downloads/handouts/${u.id}.pdf`), `${u.id} 缺講義`);
    assert.ok(u.ch && has(`notes/chapters/${u.id}.html`), `${u.id} 缺重點筆記`);
  }
  for (const s of DATA.semesters) assert.ok(has(s.path));
});

test('4. 頁面與導覽整合', () => {
  for (const p of ['syllabus/index.html', 'papers/index.html', 'practice/index.html', 'lite/lite.css', 'lite/shell.js']) assert.ok(has(p), `缺少 ${p}`);
  const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  for (const href of ['./syllabus/', './papers/', './practice/']) assert.ok(html.includes(`href="${href}"`), `首頁導覽缺少 ${href}`);
  const sw = fs.readFileSync(path.join(dist, 'sw.js'), 'utf8');
  assert.ok(sw.includes("'./practice/bank.json'") && sw.includes("'./lite/data.js'"));
});
