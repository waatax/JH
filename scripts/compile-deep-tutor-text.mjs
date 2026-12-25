// 將 scripts/deep-tutor-2026-text/*.txt(人工撰寫的精簡格式)轉成 scripts/deep-tutor-2026-sources/<檔名>.json。
// 欄位以「¦」分隔;正解選項前加「*」;「⏎」代表換行。格式說明見各 case。
import fs from 'node:fs';
import path from 'node:path';

const IN = 'scripts/deep-tutor-2026-text', OUT = 'scripts/deep-tutor-2026-sources';
const only = process.argv[2];
const files = fs.readdirSync(IN).filter(f => f.endsWith('.txt') && (!only || f === `${only}.txt`));
let bad = 0;

for (const file of files) {
  const out = {};
  let e, target;
  fs.readFileSync(path.join(IN, file), 'utf8').split(/\r?\n/).forEach((raw, n) => {
    const line = raw.trim();
    if (!line) return;
    const fail = m => { bad++; console.error(`${file}:${n + 1} ${m}: ${line.slice(0, 40)}`); };
    if (line.startsWith('@')) {
      e = out[line.slice(1).trim()] = { dialogue: [], refutations: [], fadedLadder: {}, decisionTree: [], inquiryLab: { questions: [] } };
      return;
    }
    const m = line.match(/^([A-Za-z]):\s*(.*)$/);
    if (!m || !e) return fail('無法辨識');
    const v = m[2].split('¦').map(s => s.trim().replace(/⏎/g, '\n'));
    const need = k => v.length === k || fail(`需要 ${k} 欄,實得 ${v.length}`);
    const studio = () => (e.prepStudio ??= { clinic: null, written: null, drills: [] });
    switch (m[1]) {
      case 'D': need(3); e.dialogue.push({ student: v[0], teacher: v[1], insight: v[2] }); break;
      case 'R': need(6); e.refutations.push({ myth: v[0], verdict: v[1], counterexample: v[2], mechanism: v[3], quickCheck: { q: v[4], a: v[5] } }); break;
      case 'F': need(3); e.fadedLadder.fullExample = { title: v[0], problem: v[1], steps: [], takeaway: v[2] }; break;
      case 'f': need(2); e.fadedLadder.fullExample.steps.push({ step: v[0], why: v[1] }); break;
      case 'C': need(5); target = e.fadedLadder.completion = { title: v[0], problem: v[1], givenBefore: v[2], blankPrompt: v[3], options: [], answer: -1, explain: v[4] }; break;
      case 'H': need(3); target = e.fadedLadder.challenge = { title: v[0], stem: v[1], options: [], answer: -1, steps: [], diagnostics: [], trapAlert: v[2] }; break;
      case 'T': need(5); e.decisionTree.push({ trigger: v[0], model: v[1], steps: v[2], distinguish: v[3], verify5s: v[4] }); break;
      case 'L': need(3); Object.assign(e.inquiryLab, { title: v[0], context: v[1], passage: v[2] }); break;
      case 'Q': need(1); target = { stem: v[0], options: [], answer: -1, steps: [], diagnostics: [] }; e.inquiryLab.questions.push(target); break;
      case 'O': need(5); e.inquiryLab.openTask = { prompt: v[0], sampleResponse: v[1], rubric: v.slice(2) }; break;
      case 'o': need(4); target.answer = v.findIndex(s => s.startsWith('*')); if (v.filter(s => s.startsWith('*')).length !== 1) fail('正解須恰好一個'); target.options = v.map(s => s.replace(/^\*/, '')); break;
      case 's': target.steps = v; break;
      case 'd': need(4); target.diagnostics = v; break;
      case 'P': studio().clinic = { problem: v[0], why: v[1], fix: v[2], errorAt: Number(v[3]), work: v.slice(4) }; break;
      case 'W': need(1); studio().written = { stem: v[0], solution: [], checks: [] }; break;
      case 'w': studio().written.solution = v; break;
      case 'k': studio().written.checks = v; break;
      case 'B': need(3); studio().drills.push({ q: v[0], a: v[1], why: v[2] }); break;
      default: fail('未知代號');
    }
  });
  fs.writeFileSync(path.join(OUT, file.replace('.txt', '.json')), JSON.stringify(out, null, 1));
  console.log(file, Object.keys(out).join(' '));
}
if (bad) process.exit(1);
