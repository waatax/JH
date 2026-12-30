// Run after building study notes. The predictor receives only a stem and four choices.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { probes } from './cap-transfer.mjs';
import { reasoning } from './cap-reasoning.mjs';
const read = p => fs.readFileSync('dist/'+p,'utf8');
const bank = JSON.parse(read('cap-bank.json')).questions;
const writing = JSON.parse(read('alignment-data.json')).questions.filter(q=>q.subject==='writing');
const root = 'dist/notes/';
const files = fs.readdirSync(root+'chapters').filter(f=>f.endsWith('.html'));
assert.equal(files.length,232);
const plain = html => html.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').toLowerCase();
const docs = files.map(f=>{
  const html=read('notes/chapters/'+f);
  const body=html.split('<article class="note"')[1].split('<section class="recall-section"')[0].split('<details class="hn-check">')[0].split('<p class="screen-only"><a href="../seven-years.html">')[0];
  const [before,extra]=body.split('<section class="transfer"');
  assert.ok(extra && html.includes('跨情境練習'),f);
  // No worked CAP probes, answers, section footers or question lists in either index.
  return {id:f.slice(0,-5),base:plain(before),newText:plain(extra.split('<div class="hn-myth">')[0].split('<p class="hn-check">')[0]),full:plain(body)};
});
const tokens = text => [...new Set((text.toLowerCase().match(/[a-z]+|[\u4e00-\u9fff]+|\d+/g)||[]).flatMap(w=>
  /^[a-z0-9]/.test(w)?[w]:Array.from({length:w.length-1},(_,i)=>w.slice(i,i+2))))];
function model(extended){
  const index=new Map(), passages=[];
  for(const d of docs) for(const part of extended?[d.base,d.newText]:[d.base]){
    for(let j=0;j<part.length;j+=100){
      const terms=tokens(part.slice(j,j+150));
      const n=passages.push({unit:d.id,terms:new Set(terms)})-1;
      for(const t of terms){if(!index.has(t))index.set(t,[]);index.get(t).push(n)}
    }
  }
  const weight=t=>Math.log((passages.length+1)/(1+(index.get(t)?.length||0)));
  return (stem,opts)=>{
    const keys=tokens(stem), scores=new Map();
    for(const t of keys) for(const n of index.get(t)||[]) scores.set(n,(scores.get(n)||0)+weight(t));
    const best=[...scores].sort((a,b)=>b[1]-a[1]).slice(0,5);
    const values=Object.entries(opts).map(([letter,value])=>{
      const words=tokens(value).filter(t=>!keys.includes(t));
      const v=best.reduce((sum,[n,s])=>sum+s*words.reduce((a,t)=>a+(passages[n].terms.has(t)?weight(t):0),0),0);
      return [letter,v/Math.sqrt(words.length||1)];
    }).sort((a,b)=>b[1]-a[1]);
    return {pick:values[0][1]>values[1][1]?values[0][0]:'',source:best.length?passages[best[0][0]].unit:''};
  };
}
const baseline=model(false), updated=model(true);
const names={chinese:'國文',english:'英語閱讀',math:'數學',social:'社會',science:'自然',listening:'英聽',writing:'寫作'};
const result=[...bank,...writing].map(q=>{
  const {id,year,subject,kind,stem,options}=q;
  const row={id,year,subject,kind};
  if(subject==='writing'||kind!=='choice')return {...row,status:subject==='writing'?'需作文評閱':kind==='listening'?'需音檔':'需非選評閱'};
  if(!stem.trim()||!['A','B','C','D'].every(k=>options[k]?.trim()))return {...row,status:'文字不全'};
  const before=baseline(stem,options),after=updated(stem,options);
  return {...row,status:after.pick?'已選':'無法區分',before:before.pick,after:after.pick,source:after.source,key:q.answer};
});
const checks=probes.map(p=>{
  const d=docs.find(d=>d.id===p.unit);
  const missing=p.cues.filter(t=>!d.base.includes(t));
  assert.ok(p.cues.every(t=>d.full.includes(t)),p.id);
  const key=bank.find(q=>q.id===p.id).answer;
  assert.equal(p.pick,key,p.id);
  return {...p,missing};
});
const stats=(rows,k)=>{
  const attempted=rows.filter(r=>r[k]), hits=attempted.filter(r=>r[k]===r.key).length;
  return attempted.length ? hits+' / '+attempted.length+'（'+(100*hits/attempted.length).toFixed(1)+'%）':'—';
};
const eligible=result.filter(r=>r.key);
const follow=reasoning.map(x=>{
  const q=bank.find(q=>q.id===x.id);
  assert.ok(!checks.some(p=>p.id===q.id));
  assert.ok(docs.find(d=>d.id===x.unit).full.includes(x.cue.toLowerCase()),x.id);
  assert.ok(fs.existsSync('dist/downloads/cap/'+q.year+'-'+q.subject+'.pdf'));
  return {...x,key:q.answer,year:q.year,no:q.number,subject:q.subject,page:q.page};
});
const supported=follow.filter(x=>x.pick);
const correct=supported.filter(x=>x.pick===x.key);
const card=x=>`<details id="${x.id}"><summary>${x.year} 年 ${names[x.subject]} 第 ${x.no} 題　${x.pick?'依據：'+x.cue:'未答・補充說明'}</summary>
<p>${x.reason}</p><p>試答　${x.pick||'保留'}　題庫答案　${x.key}</p>
<a href="chapters/${x.unit}.html">對照講義</a> · <a href="../downloads/cap/${x.year}-${x.subject}.pdf#page=${x.page}">原卷第 ${x.page} 頁</a></details>`;
const groups=[...Object.entries(names).slice(0,5).map(([k,v])=>[v,eligible.filter(r=>r.subject===k)]),
  ...Array.from({length:7},(_,i)=>[109+i+' 年',eligible.filter(r=>r.year===109+i)]),['合計',eligible]];
console.log(groups.map(([label,r])=>[label,r.length,stats(r,'before'),stats(r,'after')]));
const missing=checks.filter(c=>c.missing.length).length;
console.log({missing,all:result.length,eligible:eligible.length});
const report=`<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>七年會考檢測與複習索引</title><link rel="stylesheet" href="notes.css">
<style>main{max-width:60rem;margin:auto;padding:1rem;line-height:1.75}table{width:100%;border-collapse:collapse}td,th{padding:.45rem;border-bottom:1px solid var(--line);text-align:left}tr:last-child,thead{background:var(--accent-soft)}details{padding:.6rem;border-bottom:1px solid var(--line)}summary{cursor:pointer;font-weight:700}h2{margin-top:1.6rem}section{overflow:auto}</style>
<main><a href="./">← 各科講義</a><h1>109–115 年會考｜講義能幫到哪一步？</h1>
<p>只背講義不夠。試題常要求讀圖、理解新文章、運算或辨別語氣。先用原卷作答，再回來查規則。<a href="https://cap.rcpet.edu.tw/examination.html">官方歷屆試題</a></p>
<p><a href="seven-years.pdf">下載 35 題推理與補充講義 PDF</a></p>
<h2>第二批試答｜有依據才選</h2>
<p>從七年五科各取一題，與下方教材示範不重複。使用新版正文、題目提供的資料、基本語文理解及運算。能指出依據的有 ${supported.length} 題，其中 ${correct.length} 題符合題庫答案。其餘 ${follow.length-supported.length} 題未答，展開可讀事後補充。採便利抽樣，以短題為主，英語固定選第 10 題。這是人工式推理示範，沒有隔離模型既有知識，不能當成學生答對率。</p>
${follow.map(card).join('')}
<h2>第一批示範｜五科各七題，回查解題依據</h2>
<p>每年每科選一題，多為前段基礎題。35 題中有 ${missing} 題在指定舊章節找不齊所列關鍵詞。詞彙缺少可能是同義用語，出現也不代表足以推導。下列推論經題庫答案核對，已寫入新版，屬於教材示範，不能用來估分。</p>
${checks.map(p=>`<details><summary>${p.year} 年 ${names[p.subject]} 第 ${p.no} 題　${p.cues.join('、')}</summary><p>${p.rule}</p><p>推論　${p.reason}（${p.pick}）</p><p>舊章節未找到的指定詞　${p.missing.join('、')||'無'}</p><a href="chapters/${p.unit}.html#transfer">回講義補強</a> · <a href="../downloads/cap/${p.year}-${p.subject}.pdf#page=${bank.find(q=>q.id===p.id).page}">原卷</a></details>`).join('')}
<h2>只靠講義文字比對選項</h2>
<p>測試從 232 章正文取材，排除章末自測、答案及上列 35 則補題。只輸入題幹與四個選項，不讀答案、官方指標或預標章節。以中文雙字、英文單字、數字的稀有程度找出前五段，再按各選項與段落重疊的詞加權，平手棄答，最後才對答案。新舊欄位均為答對題數／有選答案的題數，分母可能不同。</p>
<p>1,534 道筆試選擇題有 ${1534-eligible.length} 道文字欄不全。其餘也可能漏掉共用文章、圖片或上下標。模型不會計算、看圖或聽音，數字只測文字檢索，不能換算學生分數或證明教材足夠。</p>
<section><table><thead><tr><th>範圍</th><th>可輸入</th><th>舊版</th><th>補強後</th></tr></thead><tbody>
${groups.map(([label,r])=>`<tr><th>${label}</th><td>${r.length}</td><td>${stats(r,'before')}</td><td>${stats(r,'after')}</td></tr>`).join('')}</tbody></table></section>
<p>另外 14 題數學非選、126 題英聽（本站僅有 110–115 年）、7 篇寫作未自動評分。<a href="seven-years.json" download>下載逐題結果與未測原因（JSON）</a></p>
<h2>自己驗證</h2><p>選一份沒做過的原卷，先收起講義限時完成，標出猜答。核對後把錯因分為缺知識、讀錯條件、算錯與時間不足。隔兩天改做同概念的另一年試題，能說明其他選項錯在哪裡才算掌握。</p></main></html>`;
fs.writeFileSync(root+'seven-years.html',report);
fs.writeFileSync(root+'seven-years.json',JSON.stringify({result,checks,follow},null,2));
if(process.argv.includes('--pdf')){
  const {launchChromePdfEngine}=await import('./lib/chrome-cdp-pdf.mjs');
  const engine=await launchChromePdfEngine(1);
  try {
    const s=engine.sessions[0];
    const html=`<!doctype html><html lang="zh-Hant-TW"><meta charset="UTF-8"><style>
    @page{size:A4;margin:14mm 15mm 16mm}body{font:11pt/1.55 "Microsoft JhengHei",sans-serif;color:#193038;margin:0}
    h1{font-size:19pt;margin:0;color:#075950}p{margin:.3em 0}
    article{break-inside:avoid;border-top:1px solid #acbfbc;padding:6pt 0}
    b{color:#085e56}strong{color:#99410c}small{float:right;font-size:10pt}
    </style><h1>109–115 年會考　推理與補充講義</h1>
    <p>配合原卷，先遮住下文獨立作答，再核對推理。每科七題，橘字標出試答時欠缺明確依據的題目。這些題目的說明是事後新增的知識。</p>
    ${follow.map(x=>`<article><small>原卷第 ${x.page} 頁　答案 ${x.key}</small><b>${names[x.subject]}　${x.year} 年第 ${x.no} 題</b>　${x.pick?x.cue:'<strong>補充知識</strong>'}
    <p>${x.reason}</p></article>`).join('')}</html>`;
    await s.setContent(html);
    await s.printToPdf(root+'seven-years.pdf',{footerTemplate:'<div style="width:100%;font-size:9px;text-align:center">109–115　 /　<span class="pageNumber"></span>　·　<span class="totalPages"></span></div>'});
  } finally {await engine.close()}
}
