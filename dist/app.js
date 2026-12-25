import { renderLearningEntrance } from './learning-entrance.js';
import {renderPeriodicExamsPage} from './periodic-exams.js';
import {renderLearningGuide, learningGuideFor} from './learning-guide.js';
import {handlePointReviewChange} from './knowledge-practice.js';
import {renderLessonBoundary, renderLessonDeepening} from './lesson-deepening.js';
import {
  renderHomeTvePeriodicBanner,
  renderLessonTvePeriodicSection,
  wireLessonTvePeriodicSection,
  renderTveCommandHub,
  wireTveCommandHub
} from './tve-periodic-mastery.js';
import {
  renderMasteryUpgradeSection,
  wireMasteryUpgradeSection
} from './mastery-2026.js';
import { renderPrepMasterySection, wirePrepMasterySection } from './prep-mastery-2026.js';
import { renderDeepTutorSection, wireDeepTutorSection } from './deep-tutor-2026.js';
import {renderPublisherMatrixSection, wirePublisherMatrix, getPreferredPublisher, setPreferredPublisher, PUBLISHERS, getPublisherGuideForUnit} from './publisher-matrix.js';
import {renderWorkshop,bindWorkshop} from './lesson-workshop.js';
bindWorkshop(document);
import {renderExamTypeAndExample, wireExamPractice} from './exam-types-data.js';
import {renderExamDrills, wireExamDrills} from './exam-drills.js';
import {getSubjectIconSVG, renderConceptVisualMap} from './lesson-illustrations.js';
import {renderHomeJoyfulHub, wireHomeJoyfulHub, renderSubjectLoveBanner, wireSubjectLoveBanner, renderUnitWonderSection, renderUnitKnowledgePlayground, wireUnitJoyfulInteractions, renderUnitJoyfulMiniBadge} from './joyful-learning.js';
import {
  renderHomeUltralearningBanner,
  wireHomeUltralearningBanner,
  renderUltralearningCommandCenter,
  wireUltralearningCommandCenter,
  renderLessonCognitiveModeBar,
  renderLessonUltralearningTop,
  renderLessonUltralearningDo,
  wireLessonUltralearningSuite,
  computeSweetSpotMetrics,
  computeCalibrationMetrics,
  findBottleneckUnits
} from './ultralearning.js';
import {
  renderFourPillarBanner,
  renderLessonRealWorldStudio,
  wireLessonRealWorldStudio,
  renderApplyHubPage
} from './realworld-apps.js';
import {
  renderHomeDesertOasis,
  wireHomeDesertOasis,
  renderThreeEngineCommandCenter,
  wireThreeEngineCommandCenter,
  renderLessonFirstPrinciplesTop,
  renderLessonDrillLab,
  renderLessonFeynmanSocratic,
  wireLessonThreeEngine,
  ensureThreeEngineState,
  applyStageAttributes,
  getStageProfile,
  getUnitThreeEngine,
  computeOctalysisProfile,
  renderOctalysisOctagonSvg
} from './three-engine-os.js';
window.addEventListener('zhixing:joyful-update',()=>{if(typeof updateTopbarHabits==='function')updateTopbarHabits();});
document.addEventListener('change',event=>handlePointReviewChange(event,document));

let pomoTimer=null,pomoSeconds=25*60,pomoRunning=false,pomoMode='focus',pomoPresetMin=25;
function updatePomoDisplay(){
  const min=Math.floor(pomoSeconds/60);
  const sec=pomoSeconds%60;
  const timeStr=`${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  const btnDisp=$('#pomodoro-display');
  if(btnDisp)btnDisp.textContent=timeStr;
  const clockEl=$('#pomodoro-clock-time');
  if(clockEl)clockEl.textContent=timeStr;
  const btn=$('#pomodoro-btn');
  if(btn)btn.classList.toggle('running',pomoRunning);
}
function startPomodoro(){
  if(pomoRunning){
    clearInterval(pomoTimer);
    pomoRunning=false;
    const sBtn=$('#pomodoro-start-btn');
    if(sBtn)sBtn.textContent='繼續專注';
    updatePomoDisplay();
    return;
  }
  pomoRunning=true;
  const sBtn=$('#pomodoro-start-btn');
  if(sBtn)sBtn.textContent='暫停計時';
  updatePomoDisplay();
  pomoTimer=setInterval(()=>{
    if(pomoSeconds>0){
      pomoSeconds--;
      updatePomoDisplay();
    }else{
      clearInterval(pomoTimer);
      pomoRunning=false;
      playChimeTone('pomodoro');
      if(pomoMode==='focus'){
        const earnedMin=pomoPresetMin||25;
        state.focusMinutes=(state.focusMinutes||0)+earnedMin;
        activity();
        save();
        toast(`🎉 ${earnedMin} 分鐘深度專注達成！建議進行「交錯學習」切換科目或休息 5 分鐘（白帽回歸）！`);
        pomoMode='rest';
        pomoSeconds=5*60;
      }else{
        toast('🔔 小憩結束，準備切換下一科進行交錯專注循環！');
        pomoMode='focus';
        pomoSeconds=(pomoPresetMin||25)*60;
      }
      if(sBtn)sBtn.textContent='開始專注';
      updatePomoDisplay();
    }
  },1000);
}
function resetPomodoro(durationMin=25,mode='focus'){
  clearInterval(pomoTimer);
  pomoRunning=false;
  pomoMode=mode;
  if(mode==='focus')pomoPresetMin=durationMin;
  pomoSeconds=durationMin*60;
  const tip=$('#pomodoro-tip');
  if(tip){
    tip.textContent=mode==='rest'
      ?'5 分鐘小憩：讓大腦海馬迴在背景固化剛才提取的觀念。'
      :(durationMin===5?'⚡ 5 分鐘微啟動法則：只要承諾做 5 分鐘即可停止，徹底擊碎拖延啟動摩擦力！':(durationMin>=50?'🔥 50 分鐘深度專注塊：結束後請切換不同科目或題型（交錯學習 Interleaving）。':'🍅 25 分鐘專注番茄鐘：放下干擾，全力打通一個底層公理。'));
  }
  const sBtn=$('#pomodoro-start-btn');
  if(sBtn)sBtn.textContent='開始專注';
  updatePomoDisplay();
}
function openPomodoroModal(){
  const m=$('#pomodoro-modal');
  if(!m)return;
  m.removeAttribute('hidden');
  const totalEl=$('#pomodoro-total-time');
  if(totalEl)totalEl.textContent=`累積專注時間：${state.focusMinutes||0} 分鐘`;
  updatePomoDisplay();
}
function closePomodoroModal(){
  const m=$('#pomodoro-modal');
  if(m)m.setAttribute('hidden','');
}
function wireDailyChallenge(){
  const optionsContainer=$('#daily-q-options');
  if(!optionsContainer)return;
  const qid=optionsContainer.dataset.qid;
  const q=bank[qid];
  if(!q)return;
  $$('.daily-opt-btn').forEach(btn=>{
    btn.onclick=()=>{
      const chosenIdx=Number(btn.dataset.optIdx);
      const feedbackEl=$('#daily-q-feedback');
      if(!feedbackEl)return;
      $$('.daily-opt-btn').forEach(b=>b.disabled=true);
      const isCorrect=chosenIdx===q.answer;
      btn.style.borderColor=isCorrect?'#378b4a':'#c94c34';
      btn.style.background=isCorrect?'#eef8ee':'#fff3f0';
      feedbackEl.style.display='block';
      feedbackEl.className='daily-q-feedback '+(isCorrect?'correct':'wrong');
      feedbackEl.innerHTML=`<strong>${isCorrect?'✓ 恭喜答對！+20 XP 學習能量！':'○ 觀念卡住了嗎？再看一次題眼思維：'}</strong><p style="margin:6px 0;">正確答案：<strong>${'ABCD'[q.answer]} · ${escape(q.options[q.answer])}</strong></p><p style="margin:0 0 8px;">${escape(q.explanation)}</p><a class="button small secondary" href="#/lesson/${q.unitId}">📖 前往「${escape(unitById[q.unitId]?.title||'')}」觀念講解與思維鏈 →</a>`;
      if(isCorrect)playChimeTone('success');
      activity();
      state.records[q.id]=nextRecord(state.records[q.id],isCorrect,false);
      save();
    };
  });
}
import {renderHomeRoadmap,renderCurriculumOverview,renderSubjectGuide,renderWritingGuide,renderReviewScience,renderProgressRadar,renderExamStrategy,renderUnitStageTables,renderHabitDashboard,renderDailyChallengeCard,renderBadgesShowcase,renderCapReadinessGuide,renderConceptQuickCheck,renderExamRadarIntel,renderThinkingFlowChart,renderMisconceptionDefenseTable,renderFeynmanCycleChart} from './pedagogy-visuals.js';
import {playChimeTone,readConceptAloud,calculateXP,getLevelInfo,getStreakInfo,getDailyGoal,getBadgesStatus,getMotivationalHealth,maybeClaimEasterEgg} from './engagement.js';
import {renderKnowledgeMesh} from './knowledge-network.js';
import {exegesisData, getExegesis, renderExegesisBoard} from './exegesis-data.js';
import {renderQuickQuiz} from './quick-quiz.js';
import {libraryPage,alignmentPage,pastpapersPage,lessonResources} from './study-library.js';
import {renderSupplement} from './supplements.js';
import {stopCapView,capLandingPage,capExamPage,capResultPage,renderLessonCapSection} from './cap-interactive.js';
function exam(){const active=state.active;$('#main').innerHTML=heading('PRACTICE WITH PURPOSE','模擬考場','先練穩，再挑戰計時。結合《Get Better at Anything》交錯變異盲測與《超速學習》直接實戰特訓。')+`${active?`<div class="callout row"><div><strong>你有一份未交卷的${active.mode==='exam'?'計時測驗':'練習'}</strong><br>${escape(active.title)} · 已作答 ${Object.keys(active.answers).length}/${active.ids.length} 題</div><a class="button" href="#/quiz">繼續作答 →</a></div>`:''}<section class="panel"><div class="row"><div><span class="tag accent">🚀 Ultralearning × GBAA 科學訓練模式</span><h2>交錯變異無提示盲測 × 瓶頸狙擊特訓</h2></div><a class="button small ghost" href="#/ultralearning">開啟完整超學習總部 →</a></div><p class="muted">真實段考與國中教育會考不會告訴你這題出自第幾章！無提示盲測會自動隱藏單元標題，強迫大腦建立跨章節辨識能力；瓶頸特訓則直接鎖定你最容易失分或高信心答錯的單元。</p><div class="actions"><button id="exam-interleaved-blind" class="button">🔀 12 題全科無提示交錯盲測</button><button id="exam-bottleneck-drill" class="button secondary">🎯 最弱瓶頸狙擊特訓 (Direct-Then-Drill)</button><a class="button ghost" href="#/pastpapers">▤ 近七年會考官方真題 →</a></div></section><div class="panel"><a class="button secondary" href="#/quick">🎲 快速選科 · 10 / 20 題趣味測驗</a><h2>五科會考型模擬</h2><p class="muted">時間與題數落在官方規格範圍，難度與配題為本站設計，尚未經標準化測驗校準。此處涵蓋七至九年級，不受上方年級篩選限制。</p><div class="grid">${examSpecs.map(x=>`<section class="unit-card"><div class="row"><span class="tag">${x.minutes} 分鐘</span><span class="subtle">${x.count} 題${x.id==='math'?'＋2 題非選擇':''}</span></div><h3>${x.name}</h3><p>${x.note}</p><button class="button small" data-exam="${x.id}">進入模擬考 →</button></section>`).join('')}</div><p class="notice">英語聽力使用裝置合成語音，需要裝置提供英文語音；可重播，並非官方一次播放條件。數學非選擇題依規準自行檢核，與選擇題分開呈現。</p></div><section class="panel"><h2>依進度，自訂一份練習</h2><div class="form-row"><label for="exam-subject">科目</label><select id="exam-subject"><option value="all">全科混合</option>${subjects.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select><label for="exam-count">題數上限</label><select id="exam-count"><option>10</option><option>20</option><option>30</option></select><label for="exam-mode">模式</label><select id="exam-mode"><option value="practice">練習・可看提示</option><option value="exam">計時・交卷後看解析</option></select></div><p class="subtle">依上方年級篩選。題目不足時使用現有全部題目，不重複湊題；每題預留 2 分鐘。</p><button id="custom-exam" class="button">產生試卷</button></section><section class="panel"><h2>寫作也是會考的一部分</h2><p>用 50 分鐘完成一篇原創命題作文，依四個向度自評並修訂。</p><a class="button secondary" href="#/writing">進入寫作練習 →</a> <a href="https://cap.rcpet.edu.tw/" target="_blank" rel="noopener" class="source-link">官方歷屆試題與公告 ↗</a></section>${renderExamStrategy()}${renderCapReadinessGuide()}`;if($('#exam-interleaved-blind'))$('#exam-interleaved-blind').onclick=()=>{const core=new Set(['math','chinese','english','physics','chemistry','biology','earth','history','geography','civics']);start(allQuestions.filter(q=>core.has(q.subject)),{title:'🔀 交錯變異無提示盲測（核心五科）',mode:'practice',count:12,blindTopic:true})};if($('#exam-bottleneck-drill'))$('#exam-bottleneck-drill').onclick=()=>{const weak=findBottleneckUnits(state,units,allQuestions,6).flatMap(w=>w.questions);start(weak.length?weak:allQuestions,{title:'🎯 瓶頸狙擊特訓（Direct-Then-Drill）',mode:'practice',count:Math.min(10,Math.max(4,weak.length))})};$$('[data-exam]').forEach(b=>b.onclick=()=>{const spec=examSpecs.find(x=>x.id===b.dataset.exam),pool=spec.id==='listening'?listening:[...questions,...extraQuestions].filter(q=>spec.subjects.includes(q.subject));start(pool,{title:spec.name+'・會考型原創模擬',mode:'exam',count:spec.count,minutes:spec.minutes,constructed:spec.id==='math'?constructed.map(q=>q.id):[]})});$('#custom-exam').onclick=()=>{const selected=$('#exam-subject').value,pool=[...questions,...extraQuestions].filter(q=>(selected==='all'||q.subject===selected)&&(state.grade==='all'||unitById[q.unitId].grade===Number(state.grade))),count=Number($('#exam-count').value);start(pool,{title:(selected==='all'?'全科混合':subjectById[selected].name)+'・自訂練習',mode:$('#exam-mode').value,count,minutes:Math.max(5,Math.min(count,pool.length)*2)})}}
function recordConfidence(q,conf,isCorrect){if(!conf||!q)return;if(!Array.isArray(state.confidenceLog))state.confidenceLog=[];state.confidenceLog.unshift({qId:q.id,unitId:q.unitId,subject:q.subject,confidence:conf,correct:Boolean(isCorrect),at:Date.now()});state.confidenceLog=state.confidenceLog.slice(0,300);}
function quiz(){const s=state.active;if(!s)return $('#main').innerHTML=empty('還沒有進行中的練習','選一份適合你的試卷，開始累積解題經驗。','#/exam','選擇試卷');if(remainingSeconds(s)===0){finish(true);return}if(!s.confidences)s.confidences={};const id=s.ids[s.cursor],q=bank[id],answer=s.answers[id],conf=s.confidences[id]||'',revealed=s.mode==='practice'&&s.revealed[id],ordered=s.orders[id],isBlind=Boolean(s.blindTopic)&&!revealed,curErrTag=state.errorTags?.[id]||'';$('#main').innerHTML=`<section class="quiz"><a class="breadcrumb" href="#/exam">← 返回考場（保留作答${s.mode==='exam'?'，計時繼續':''}）</a><div class="quiz-head"><div><span class="tag">${s.mode==='exam'?'計時模式':'練習模式'}</span>${s.blindTopic?' <span class="ultra-blind-pill">🔀 無提示交錯盲測（作答後揭曉單元）</span>':''}<h1 style="font-size:1.5rem">${escape(s.title)}</h1></div>${s.deadline?`<div class="timer" id="exam-timer" aria-label="剩餘時間">${formatTime(remainingSeconds(s))}</div>`:'<span class="tag accent">想清楚，比答得快重要</span>'}</div>${s.title.startsWith('趣味闖關・')?`<div class="quick-stars" role="status">★ 理解之星 ${s.ids.filter(id=>s.revealed[id]&&s.answers[id]===bank[id].answer&&!s.hints[id]).length} 顆 · 獨立答對並檢查答案即可收集。<a href="#/quick">選擇下一回合</a></div>`:''}<progress value="${Object.keys(s.answers).length}" max="${s.ids.length}" aria-label="作答進度"></progress><div class="quiz-nav" aria-label="題目導覽">${s.ids.map((qid,i)=>`<button aria-label="第 ${i+1} 題${s.answers[qid]!==undefined?'，已作答':''}" class="${s.answers[qid]!==undefined?'answered ':''}${i===s.cursor?'current':''}" data-question="${i}">${i+1}</button>`).join('')}</div><div class="panel"><div class="row">${isBlind?`<span class="tag">🔒 隱藏科目與單元（先自主辨識模型）</span>`:`<span class="tag">${subjectById[q.subject].name} · ${q.difficulty}</span>`}<small class="muted">第 ${s.cursor+1} / ${s.ids.length} 題</small></div>${q.audio?`<div class="callout"><div class="audio-ctrl-row"><button class="button secondary" id="play-audio">▷ 播放英文語音</button><div class="speed-btn-group"><span class="subtle">語速:</span>${[0.8,1.0,1.2].map(r=>`<button type="button" class="speed-btn ${Math.abs((state.audioRate||1.0)-r)<0.05?'active':''}" data-rate="${r}">${r}x</button>`).join('')}</div></div><p class="subtle" id="audio-status">合成語音與官方錄音不同。可依需要調整語速重播；不支援時請使用其他裝置或改做閱讀。</p></div>`:''}<div class="question">${escape(q.prompt)}</div><div class="options" role="group" aria-label="選擇答案">${ordered.map((original,i)=>`<button data-answer="${original}" class="option ${answer===original?'selected ':''}${revealed?(q.answer===original?'correct':answer===original?'wrong':''):''}" aria-pressed="${answer===original}" ${revealed?'disabled':''}><span>${'ABCD'[i]}</span><span>${escape(q.options[original])}</span></button>`).join('')}</div><div class="ultra-conf-bar" role="group" aria-label="信心校準（Get Better at Anything Ch.9）"><small><strong>🎯 信心校準（選填）：</strong>先預測把握度，抓出「高信心盲區」與「幸運猜對」</small><div class="ultra-conf-pills">${[['high','🎯 確定掌握'],['mid','🤔 有點猶豫'],['low','🎲 純粹猜測']].map(([val,lbl])=>`<button type="button" class="ultra-conf-btn ${conf===val?'active':''}" data-conf="${val}" ${revealed?'disabled':''}>${lbl}</button>`).join('')}</div></div>${s.mode==='practice'?`<div class="actions"><button id="hint" class="button ghost" ${revealed?'disabled':''}>${s.hints[id]?'再看一次提示':'給我一個提示'}</button><button id="check" class="button" ${answer===undefined||revealed?'disabled':''}>檢查這一題</button></div>${s.hints[id]?`<div class="callout"><strong>觀念提示</strong><br>${escape(q.hint)}<p class="subtle">使用提示後，這題會排入回練，不算獨立答對。</p></div>`:''}`:''}${revealed?`<div class="explanation ${answer===q.answer?'correct':'wrong'}"><div class="explanation-header"><span class="result-icon">${answer===q.answer?'✓ 恭喜答對！':'○ 觀念卡住了嗎？'}</span><strong>${answer===q.answer?(conf==='low'?'🍀 幸運猜對！建議記錄下來再驗證一次，避免虛假掌握：':'看看你的推理是否與解析一致：'):(conf==='high'?'🚨 警報：高信心答錯（危險知識盲區！最高優先修正）：':'先找到思維卡點，再對照觀念解析：')}</strong></div><div class="correct-answer-pill">正確答案：<strong>${'ABCD'[ordered.indexOf(q.answer)]} · ${escape(q.options[q.answer])}</strong></div><div class="explanation-text">${escape(q.explanation)}</div>${q.audio?'<div class="audio-transcript"><strong>聽力原文：</strong>'+escape(q.audio)+'</div>':''}${answer!==q.answer?`<div class="ultra-err-tag-bar"><small><strong>📡 SpaceX SN8 遙測故障碼定位（無關自尊・只抓訊號）：</strong></small>${[['ERR-AXIOM','ERR-AXIOM 公理誤用'],['ERR-COND','ERR-COND 邊界漏條件'],['ERR-PROC','ERR-PROC 程序跳步'],['ERR-XFER','ERR-XFER 跨章遷移混淆']].map(([code,lbl])=>`<button type="button" class="ultra-err-chip ${curErrTag===code?'active':''}" data-err-tag="${code}">${lbl}</button>`).join('')}</div>`:''}<div class="explanation-actions"><a class="button small secondary" href="#/lesson/${q.unitId}">📖 前往「${escape(unitById[q.unitId]?.title||'')}」觀念講解與思維鏈 →</a></div></div>`:''}<div class="actions"><button id="previous-q" class="button secondary" ${s.cursor===0?'disabled':''}>← 上一題</button>${s.cursor<s.ids.length-1?'<button id="next-q" class="button">下一題 →</button>':''}<button id="submit-quiz" class="button ${s.cursor===s.ids.length-1?'':'secondary'}">交卷與檢討</button></div><p class="subtle">已作答 ${Object.keys(s.answers).length} / ${s.ids.length} 題。作答即時儲存於本機${s.mode==='exam'?'；重新整理或離開頁面不會暫停計時':''}。</p></div>${s.constructed.length?`<section class="panel"><h2>非選擇題 · 寫下你的推理</h2><p class="muted">共 2 題，與選擇題共用 80 分鐘。交卷後提供參考解法與自評規準，不自動折算會考分數。</p>${s.constructed.map(cid=>{const c=constructed.find(x=>x.id===cid);return `<h3>${c.title}</h3><p class="evidence">${escape(c.prompt)}</p><label for="work-${cid}" class="subtle">我的解題過程與答案</label><textarea id="work-${cid}" data-work="${cid}">${escape(s.work[cid]||'')}</textarea>`}).join('')}</section>`:''}</section>`;
 $$('[data-answer]').forEach(b=>b.onclick=()=>{if(s.revealed[id]&&s.mode==='practice')return;s.answers[id]=Number(b.dataset.answer);save();quiz()});$$('[data-conf]').forEach(b=>b.onclick=()=>{if(s.revealed[id]&&s.mode==='practice')return;s.confidences[id]=s.confidences[id]===b.dataset.conf?'':b.dataset.conf;save();quiz()});$$('[data-err-tag]').forEach(b=>b.onclick=()=>{if(!state.errorTags)state.errorTags={};state.errorTags[id]=b.dataset.errTag;save();toast(`🔬 已標記錯因：${b.dataset.errTag}`);quiz()});$$('[data-question]').forEach(b=>b.onclick=()=>{stopAudio();s.cursor=Number(b.dataset.question);save();quiz()});$$('[data-rate]').forEach(b=>b.onclick=()=>{state.audioRate=Number(b.dataset.rate);save();quiz()});$('#previous-q').onclick=()=>{stopAudio();s.cursor--;save();quiz()};if($('#next-q'))$('#next-q').onclick=()=>{stopAudio();s.cursor++;save();quiz()};if($('#hint'))$('#hint').onclick=()=>{s.hints[id]=true;save();quiz()};if($('#check'))$('#check').onclick=()=>{s.revealed[id]=true;recordConfidence(q,s.confidences[id],s.answers[id]===q.answer);save();quiz()};$('#submit-quiz').onclick=()=>confirmFinish();$$('[data-work]').forEach(t=>t.oninput=()=>{s.work[t.dataset.work]=t.value;save()});if($('#play-audio'))$('#play-audio').onclick=()=>speak(q.audio,state.audioRate);startTimer();
}
function stopAudio(){if('speechSynthesis' in window)window.speechSynthesis.cancel()}
function speak(text,rate=state.audioRate||1.0){if(!('speechSynthesis' in window)){toast('此瀏覽器沒有合成語音功能，請改用支援的裝置。');return}stopAudio();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-US';utterance.rate=rate;const voice=window.speechSynthesis.getVoices().find(v=>v.lang.startsWith('en'));if(voice)utterance.voice=voice;utterance.onstart=()=>{if($('#audio-status'))$('#audio-status').textContent=`正在播放英文語音 (${rate}x)…`};utterance.onend=()=>{if($('#audio-status'))$('#audio-status').textContent='播放完成。可以再次播放。'};utterance.onerror=()=>{if($('#audio-status'))$('#audio-status').textContent='英文語音無法播放，請確認裝置語音設定。';toast('語音播放失敗，請確認英文語音可用。')};window.speechSynthesis.speak(utterance)}
function startTimer(){clearInterval(timer);if(!state.active?.deadline)return;timer=setInterval(()=>{const s=state.active;if(!s)return clearInterval(timer);const left=remainingSeconds(s);if($('#exam-timer'))$('#exam-timer').textContent=formatTime(left);if(left===0)finish(true)},1000)}
async function confirmFinish(){const s=state.active,unanswered=s.ids.length-Object.keys(s.answers).length,incomplete=s.constructed.filter(id=>!s.work[id]?.trim()).length;if(await ask('確認交卷？',`尚有 ${unanswered} 題選擇題${incomplete?'、'+incomplete+' 題非選擇題':''}未作答。交卷後將顯示答案與解析，並更新學習紀錄。`,'交卷'))finish(false)}
function finish(expired){const s=state.active;if(!s||s.submitted)return;s.submitted=true;stopAudio();clearInterval(timer);const score=gradeSession(s,bank);for(const row of score.rows){state.records[row.id]=nextRecord(state.records[row.id],row.correct,row.hinted);if(!s.revealed?.[row.id]&&s.confidences?.[row.id])recordConfidence(bank[row.id],s.confidences[row.id],row.correct);}activity();const confMap={...(s.confidences||{})};const result={id:s.id,title:s.title,mode:s.mode,at:Date.now(),duration:Math.max(0,Math.min(Date.now()-s.started,s.deadline?s.deadline-s.started:Infinity)),...score,expired,work:s.work,constructed:s.constructed,confidences:confMap};state.history.unshift(result);state.history=state.history.slice(0,100);state.active=null;save();location.hash='#/result/'+result.id;if(lastRoute==='/result/'+result.id)render();if(expired)toast('時間已到，已自動交卷。')}
function result(id){const r=state.history.find(x=>x.id===id);if(!r)return notFound();const wrongRows=r.rows.filter(x=>!x.correct||x.hinted);const dangerRows=r.rows.filter(x=>!x.correct&&r.confidences?.[x.id]==='high');const luckyRows=r.rows.filter(x=>x.correct&&r.confidences?.[x.id]==='low');const sweetNote=r.percent<65?'🛡️ 本回低於 65%（負荷過高）：建議先回對應單元看「PARI 專家示範＋挖空補全」再重練！':r.percent<=88?'🎯 命中 85% 黃金難度甜蜜點！這是最能重塑長期記憶的理想挑戰區。':'🏆 超過 88% 自動化水準！建議立即升級「無提示交錯盲測」或「近七年會考全真歷屆」試題！';$('#main').innerHTML=heading('REFLECT & IMPROVE','每一道錯題，都是下一步的線索。',escape(r.title))+`<div class="panel"><div class="row"><div><span class="result-score">${r.correct}<small> / ${r.total}</small></span><p class="muted">選擇題答對率 ${r.percent}% · 獨立答對 ${r.independent} 題</p></div><div><span class="tag">${r.expired?'時間到自動交卷':'已完成交卷'}</span><p class="subtle">作答 ${formatTime(Math.floor(r.duration/1000))} · ${date(r.at)}</p></div></div><div class="callout" style="margin:12px 0;"><strong>📡 三引擎遙測元回饋（Signal vs Noise）：</strong>${sweetNote}${dangerRows.length?`<br>🚨 <strong>故障碼 ERR-ILLUSION：發現 ${dangerRows.length} 題「高信心卻答錯」的危險知識盲區</strong>——如同火箭試飛遙測定位關鍵故障，請優先用 M4 放大鏡法徹底反轉重學（Unlearning）！`:''}${luckyRows.length?`<br>🍀 <strong>另有 ${luckyRows.length} 題「低信心猜對」</strong>，建議再確認底層公理，化猜測為真能力。`:''}${r.mode==='exam'?'<br>🌅 <strong>白帽回歸儀式：</strong>限時衝刺（黑帽催化）已結束！請將本回最關鍵的 1 個發現存入問題本，回歸自主掌控的白帽心態，絕不陷入沉沒成本焦慮。':''}</div><p class="notice">這是本站原創卷的答對率，不能直接換算 A++、官方等級或預測正式成績。非選擇題與寫作未合併計分。</p><div class="actions">${dangerRows.length?'<button id="retry-danger" class="button">🚨 優先消滅高信心盲區 ('+dangerRows.length+' 題)</button>':''}${wrongRows.length?'<button id="retry-wrong" class="button '+(dangerRows.length?'secondary':'')+'">針對待補強題再練一次</button>':''}<a class="button secondary" href="#/three-engine?tab=m4">🔬 前往 M4 瓶頸鑽研實驗室</a><a class="button secondary" href="#/ultralearning">🚀 返回超學習總部</a><a class="button secondary" href="#/review">查看複習安排</a><a class="button ghost" href="#/exam">選擇下一份練習</a></div></div><h2>逐題檢討</h2>${r.rows.map((row,i)=>{const q=bank[row.id];const cTag=r.confidences?.[row.id];return `<details ${!row.correct?'open':''}><summary>${row.correct?'✓':'○'} 第 ${i+1} 題 · ${unitById[q.unitId].title}${row.hinted?' · 使用過提示':''}${cTag==='high'&&!row.correct?' · 🚨 高信心盲區':(cTag==='low'&&row.correct?' · 🍀 低信心猜對':'')}</summary><p class="evidence">${escape(q.prompt)}</p><p>你的答案：${row.answer===null?'未作答':escape(q.options[row.answer])}<br><strong>正確答案：${escape(q.options[q.answer])}</strong></p><div class="explanation">${escape(q.explanation)}${q.audio?'\n聽力原文：'+escape(q.audio):''}</div><div class="actions"><a class="button small secondary" href="#/lesson/${q.unitId}">回到觀念講解 →</a></div></details>`}).join('')}${r.constructed?.length?`<h2 style="margin-top:28px">非選擇題 · 參考解法與自評</h2>${r.constructed.map(cid=>{const c=constructed.find(x=>x.id===cid);return `<section class="panel"><h3>${c.title}</h3><p class="evidence">${escape(c.prompt)}</p><h3>你的作答</h3><p class="evidence">${escape(r.work[cid]||'未作答')}</p><div class="example">${escape(c.solution)}</div>${c.rubric.map(text=>`<label class="check"><input type="checkbox">${text}</label>`).join('')}<p class="subtle">此處勾選僅供當下自評。請教師確認推理、步驟與等價解法。</p></section>`}).join('')}`:''}`;if($('#retry-danger'))$('#retry-danger').onclick=()=>start(dangerRows.map(x=>bank[x.id]),{title:'🚨 高信心知識盲區・優先修正',count:dangerRows.length});if($('#retry-wrong'))$('#retry-wrong').onclick=()=>start(wrongRows.map(x=>bank[x.id]),{title:'錯題與提示題・回練',count:wrongRows.length})}
let reviewMode='list',reviewFaultFilter='all',flashcardIdx=0,flashcardRevealed=false,qbIdx=0,qbRevealed=false;
const RET_LABELS={declarative:'🔴 陳述性待修',proceduralizing:'🟡 程序化訓練中',automated:'🟢 穩定自動化',overlearned:'🏆 過度學習反射'};
function review(){const ids=[...new Set([...wrong(),...due()])],gradeFiltered=ids.filter(id=>state.grade==='all'||unitById[bank[id].unitId].grade===Number(state.grade));const filtered=reviewFaultFilter==='all'?gradeFiltered:gradeFiltered.filter(id=>state.errorTags?.[id]===reviewFaultFilter);if(flashcardIdx>=filtered.length)flashcardIdx=Math.max(0,filtered.length-1);const qbItems=Array.isArray(state.questionBook)?state.questionBook:[];if(qbIdx>=qbItems.length)qbIdx=Math.max(0,qbItems.length-1);const dangerIds=[...new Set((state.confidenceLog||[]).filter(e=>e.confidence==='high'&&!e.correct&&bank[e.qId]&&!state.records[e.qId]?.latestCorrect).map(e=>e.qId))];const bestiaryIds=Object.keys(state.records).filter(id=>bank[id]&&((state.records[id].attempts||0)>(state.records[id].correctCount||0)||!state.records[id].latestCorrect));const conqueredCount=bestiaryIds.filter(id=>state.records[id]?.latestCorrect&&(state.records[id]?.streak||0)>=1).length;const curCardId=filtered[flashcardIdx],curQ=curCardId?bank[curCardId]:null,curRec=curCardId?state.records[curCardId]:null;const curQb=qbItems[qbIdx]||null;const modeToggleHtml=(gradeFiltered.length||qbItems.length||bestiaryIds.length)?`<div class="review-mode-toggle" role="tablist" aria-label="複習呈現方式"><button type="button" class="review-mode-btn ${reviewMode==='list'?'active':''}" id="mode-list" role="tab" aria-selected="${reviewMode==='list'}">📋 錯題清單 (${gradeFiltered.length})</button><button type="button" class="review-mode-btn ${reviewMode==='flashcard'?'active':''}" id="mode-flashcard" role="tab" aria-selected="${reviewMode==='flashcard'}">📇 智能記憶卡 (${filtered.length})</button><button type="button" class="review-mode-btn ${reviewMode==='qbook'?'active':''}" id="mode-qbook" role="tab" aria-selected="${reviewMode==='qbook'}">❓ 我的問題本 (${qbItems.length})</button><button type="button" class="review-mode-btn ${reviewMode==='bestiary'?'active':''}" id="mode-bestiary" role="tab" aria-selected="${reviewMode==='bestiary'}">📖 錯題圖鑑 (${conqueredCount}/${bestiaryIds.length})</button></div>`:'';const faultFilterHtml=(reviewMode==='list'&&gradeFiltered.length)?`<div class="filters" style="margin:10px 0;"><span class="subtle" style="font-weight:700;">📡 SN8 故障碼篩選：</span>${[['all','全部'],['ERR-AXIOM','ERR-AXIOM 公理'],['ERR-COND','ERR-COND 邊界'],['ERR-PROC','ERR-PROC 程序'],['ERR-XFER','ERR-XFER 遷移']].map(([code,lbl])=>`<button type="button" class="chip ${reviewFaultFilter===code?'active':''}" data-rev-fault="${code}">${lbl}</button>`).join('')}</div>`:'';const dangerBanner=dangerIds.length?`<div class="callout row" style="border-left:4px solid #c94c34;margin-bottom:16px;"><div><strong>🚨 高信心知識盲區警示（共 ${dangerIds.length} 題待反轉重學）</strong><br><small>你在這些題目曾高度自信卻答錯，屬於考場最危險失分點，建議最優先處理！</small></div><button id="review-danger-start" class="button small">立即消滅盲區 →</button></div>`:'';const bestiaryContent=(reviewMode==='bestiary')?(bestiaryIds.length?`<section class="panel"><div class="row"><div><span class="tag accent">八角框架 CD4 所有權 × IKEA 效應</span><h2>📖 我的專屬錯題圖鑑（已馴服 ${conqueredCount} / ${bestiaryIds.length} 隻弱點怪）</h2></div><a class="button small secondary" href="#/three-engine?tab=m4">🔬 前往 M4 瓶頸鑽研 →</a></div><p class="muted">把曾經做錯的每一題收藏為自己的「戰鬥資產」：只要跨日獨立答對，就會從「待馴服」晉升為「已馴服自動化反射」！</p><div class="te-bestiary-grid">${bestiaryIds.map(id=>{const q=bank[id],r=state.records[id],st=getRetentionStage(r),errTag=state.errorTags?.[id];const conquered=r.latestCorrect;return `<article class="te-bestiary-card ${conquered?'conquered':'active'}"><div class="row"><span class="tag">${subjectById[q.subject].name}</span><span class="te-ret-pill st-${st}">${RET_LABELS[st]}</span></div><h4>${escape(unitById[q.unitId].title)}</h4><p>${escape(q.prompt.slice(0,90))}${q.prompt.length>90?'…':''}</p><div class="row"><small class="subtle">${errTag?`故障碼：${escape(errTag)}`:`嘗試 ${r.attempts} 次 · 跨日連對 ${r.streak||0}`}</small><button type="button" class="button small ghost" data-retry="${id}">${conquered?'再驗證':'立即馴服 →'}</button></div></article>`}).join('')}</div></section>`:empty('錯題圖鑑尚未收錄弱點','完成任意練習或無提示交錯盲測後，所有遇到過的錯題都會自動收錄進你的專屬錯題圖鑑，見證每一次化弱點為資產的成長！','#/exam','開始實戰收錄')):'';const qbookContent=(reviewMode==='qbook')?(curQb?`<div class="flashcard-wrap"><div class="flashcard"><div class="flashcard-meta"><div><span class="tag">${escape(subjectById[curQb.subject]?.name||'自訂')} · ${escape(curQb.unitTitle||'')}</span><small class="muted" style="margin-left:8px;">${curQb.mastered?'✓ 已標記精通':'待持續提取'}</small></div><span class="tag accent">問題本 第 ${qbIdx+1} / ${qbItems.length} 題</span></div><div class="flashcard-prompt">Q：${escape(curQb.q)}</div><div class="flashcard-recall-instruction">❓ <strong>《超速學習》問題本法則：</strong>先不看解答，在腦海裡完整說出推理過程，再點翻牌核對！</div>${qbRevealed?`<div class="flashcard-answer-box"><span class="flashcard-correct-badge">💡 我的標準回答</span><div class="flashcard-explanation">${escape(curQb.a)}</div><div style="margin-top:12px;"><a class="button small secondary" href="#/lesson/${escape(curQb.unitId)}">📖 回到「${escape(curQb.unitTitle)}」單元 →</a></div></div><div class="flashcard-actions"><div class="flashcard-grade-btns"><button class="button secondary" id="qb-toggle-master" type="button">${curQb.mastered?'↺ 標記為仍需複習':'✅ 標記已精通'}</button><button class="button ghost" id="qb-delete" type="button">🗑️ 移除此題</button></div></div>`:`<div class="flashcard-actions"><button class="button flashcard-flip-btn" id="qb-flip" type="button">🔄 翻開我的解答</button></div>`}</div><div class="row" style="margin-top:12px;justify-content:space-between;"><button class="button small ghost" id="qb-prev" ${qbIdx===0?'disabled':''}>← 上一題</button><button class="button small ghost" id="qb-next" ${qbIdx>=qbItems.length-1?'disabled':''}>下一題 →</button></div></div>`:empty('個人問題本還是空的','前往任一單元的「⚡ 實戰內化工作坊 ➔ 個人問題本」，把易錯觀念存成自測問題，考前直接在此翻牌複習！','#/courses','去單元建立問題本')):'';const flashcardContent=(reviewMode==='flashcard'&&curQ)?`<div class="flashcard-wrap"><div class="flashcard"><div class="flashcard-meta"><div><span class="tag">${subjectById[curQ.subject].name} · ${unitById[curQ.unitId].title}</span><span class="te-ret-pill st-${getRetentionStage(curRec)}" style="margin-left:6px;">${RET_LABELS[getRetentionStage(curRec)]}</span></div><span class="tag accent">第 ${flashcardIdx+1} / ${filtered.length} 張</span></div><div class="flashcard-prompt">${escape(curQ.prompt)}</div><div class="flashcard-recall-instruction">💡 <strong>主動回想心法：</strong>先在腦海中重構答案與理由，再點擊「翻開答案」對照。這能加深神經突觸記憶！</div>${flashcardRevealed?`<div class="flashcard-answer-box"><span class="flashcard-correct-badge">✓ 正確答案：${'ABCD'[curQ.answer]} · ${escape(curQ.options[curQ.answer])}</span><div class="flashcard-explanation">${escape(curQ.explanation)}</div><div style="margin-top:14px;"><a class="button small secondary" href="#/lesson/${curQ.unitId}">📖 前往單元觀念與解題思維鏈 →</a></div></div><div class="flashcard-actions"><div class="flashcard-grade-btns"><button class="button secondary" id="fc-fail" type="button">❌ 仍不熟悉 (重設為1天)</button><button class="button" id="fc-pass" type="button">✅ 熟練掌握 (延長間隔)</button></div></div>`:`<div class="flashcard-actions"><button class="button flashcard-flip-btn" id="fc-flip" type="button">🔄 翻開答案與詳解 (按 Space 鍵)</button></div>`}</div><div class="row" style="margin-top:12px;justify-content:space-between;"><button class="button small ghost" id="fc-prev" ${flashcardIdx===0?'disabled':''}>← 上一張</button><button class="button small ghost" id="fc-next" ${flashcardIdx>=filtered.length-1?'disabled':''}>下一張 →</button></div></div>`:'';const listContent=(reviewMode==='list'&&filtered.length)?`<div class="actions"><button id="review-start" class="button">開始回練 · ${Math.min(filtered.length,15)} 題</button><span class="subtle">依目前篩選顯示 ${filtered.length} 題</span></div><div class="stack">${filtered.map(id=>{const q=bank[id],r=state.records[id],errTag=state.errorTags?.[id],st=getRetentionStage(r);return `<section class="panel"><div class="row"><span class="tag">${subjectById[q.subject].name}</span><span class="te-ret-pill st-${st}">${RET_LABELS[st]}</span>${errTag?`<span class="tag warn-chip">📡 ${escape(errTag)}</span>`:''}<small class="muted">${!r.latestCorrect?'待補強':'到期複習'} · 累計 ${r.attempts} 次</small></div><h3>${unitById[q.unitId].title}</h3><p>${escape(q.prompt.slice(0,130))}${q.prompt.length>130?'…':''}</p><div class="actions"><button class="button small" data-retry="${id}">單題回練</button><a class="button small secondary" href="#/lesson/${q.unitId}">先看觀念</a></div></section>`}).join('')}</div>`:'';$('#main').innerHTML=heading('M5 · SPACED RETRIEVAL, TELEMETRY & BESTIARY','把不熟的，練成自動化反射。','整合 SpaceX SN8 故障碼篩選、間隔重複程序化光譜、個人問題本與 CD4 專屬錯題圖鑑。')+`<div class="stats">${stat(wrong().length,'待補強','含錯答、未答與提示題')}${stat(due().length,'到期複習','到期後重新提取記憶')}${stat(qbItems.length,'個人問題本','自建主動提取自測題')}${stat(`${conqueredCount}/${bestiaryIds.length}`,'錯題圖鑑馴服','CD4 知識資產所有權')}</div>${dangerBanner}${modeToggleHtml}${faultFilterHtml}${reviewMode==='bestiary'?bestiaryContent:(reviewMode==='qbook'?qbookContent:(filtered.length?(reviewMode==='flashcard'?flashcardContent:listContent):empty('目前沒有符合篩選的複習題','完成練習後，依真實作答安排下一次複習。可切換上方故障碼篩選、全部年級，或開啟「❓ 我的問題本」與「📖 錯題圖鑑」。','#/exam','開始一次練習')))}${renderReviewScience()}<div class="panel"><h2>複習規則，清楚看得見</h2><p class="notice">本站採科學間隔啟發式：跨日獨立答對依序推進 1、3、7、14、30 天（陳述性 ➔ 程序化 ➔ 自動化 ➔ 過度學習反射）；答錯或看提示會回到 1 天。這是複習輔助，不是經校準的能力診斷。</p></div>`;if($('#review-danger-start'))$('#review-danger-start').onclick=()=>start(dangerIds.map(id=>bank[id]),{title:'🚨 高信心知識盲區・優先重學',count:dangerIds.length});if($('#mode-list'))$('#mode-list').onclick=()=>{reviewMode='list';review()};if($('#mode-flashcard'))$('#mode-flashcard').onclick=()=>{reviewMode='flashcard';flashcardRevealed=false;review()};if($('#mode-qbook'))$('#mode-qbook').onclick=()=>{reviewMode='qbook';qbRevealed=false;review()};if($('#mode-bestiary'))$('#mode-bestiary').onclick=()=>{reviewMode='bestiary';review()};$$('[data-rev-fault]').forEach(b=>b.onclick=()=>{reviewFaultFilter=b.dataset.revFault;review()});if($('#qb-flip'))$('#qb-flip').onclick=()=>{qbRevealed=true;review()};if($('#qb-prev'))$('#qb-prev').onclick=()=>{if(qbIdx>0){qbIdx--;qbRevealed=false;review()}};if($('#qb-next'))$('#qb-next').onclick=()=>{if(qbIdx<qbItems.length-1){qbIdx++;qbRevealed=false;review()}};if($('#qb-toggle-master'))$('#qb-toggle-master').onclick=()=>{curQb.mastered=!curQb.mastered;save();toast(curQb.mastered?'✅ 已標記問題本此題為精通！':'↺ 已恢復為待複習狀態。');review()};if($('#qb-delete'))$('#qb-delete').onclick=()=>{state.questionBook.splice(qbIdx,1);qbRevealed=false;save();toast('已從個人問題本移除。');review()};if($('#fc-flip'))$('#fc-flip').onclick=()=>{flashcardRevealed=true;review()};if($('#fc-prev'))$('#fc-prev').onclick=()=>{if(flashcardIdx>0){flashcardIdx--;flashcardRevealed=false;review()}};if($('#fc-next'))$('#fc-next').onclick=()=>{if(flashcardIdx<filtered.length-1){flashcardIdx++;flashcardRevealed=false;review()}};if($('#fc-fail'))$('#fc-fail').onclick=()=>{state.records[curCardId]=nextRecord(state.records[curCardId],false,false);save();activity();toast('已記錄：標記為需加強，間隔重設為 1 天。');flashcardRevealed=false;review()};if($('#fc-pass'))$('#fc-pass').onclick=()=>{state.records[curCardId]=nextRecord(state.records[curCardId],true,false);save();activity();toast('太棒了！已記錄熟練，複習間隔已延長。');flashcardRevealed=false;if(flashcardIdx>=filtered.length-1)flashcardIdx=0;else flashcardIdx++;review()};if($('#review-start'))$('#review-start').onclick=()=>start(filtered.map(id=>bank[id]),{title:'間隔複習',count:15});$$('[data-retry]').forEach(b=>b.onclick=()=>start([bank[b.dataset.retry]],{title:'單題回練',count:1}))}
function progress(){const records=Object.values(state.records);const octa=computeOctalysisProfile(state,units,allQuestions);const mHealth=getMotivationalHealth(state);$('#main').innerHTML=heading('YOUR PROGRESS','進步，來自每一次認真理解。','這裡只記錄你的實際學習與八角內在動機健康，不用別人的速度定義自己。')+`<div class="stats">${stat(state.days.length,'累積學習日','不因休息而扣分')}${stat(state.read.length,'已閱讀主題',`全站 ${units.length} 個主題`)}${stat(state.bookmarks.length,'我的收藏','點選星號快速收藏重點')}${stat(records.filter(r=>r.latestCorrect).length,'最近獨立答對','需持續跨情境驗證')}</div><section class="panel"><div class="row"><div><span class="tag accent">八角框架動機體檢 × 防過度辯證紅線</span><h2>🕸️ 你的八大核心動力雷達與主動輸出健康度</h2></div><a class="button small secondary" href="#/three-engine">開啟三引擎總部 →</a></div><div class="te-octa-wrap">${renderOctalysisOctagonSvg(octa)}<div class="te-octa-stats"><div class="te-octa-row"><span>白帽內在賦權均值</span><strong>${octa.whiteAvg} / 100</strong></div><div class="te-octa-row"><span>★ CD3 黃金角落創造力</span><strong>${octa.goldenCornerScore} / 100</strong></div><div class="te-octa-row"><span>主動創造輸出比（防過度辯證）</span><strong>${mHealth.goldenRatio}%</strong></div><div class="te-verdict-box ${mHealth.overjustificationWarning?'warn':'good'}">${escape(mHealth.summary)}</div></div></div></section><section class="panel"><div class="row"><h2>各科練習足跡</h2><button id="export-data" class="button small secondary">匯出本機學習備份</button></div><div class="table-wrap"><table><thead><tr><th>科目</th><th>已閱讀</th><th>已練習題</th><th>最近獨立答對</th><th>下一步</th></tr></thead><tbody>${subjects.map(s=>{const us=units.filter(u=>u.subject===s.id),qs=allQuestions.filter(q=>q.subject===s.id),p=pct(qs);return `<tr><td>${s.name}</td><td>${us.filter(u=>state.read.includes(u.id)).length}/${us.length}</td><td>${p.attempted}/${qs.length}</td><td>${p.correct} 題</td><td><a class="source-link" href="#/subject/${s.id}">前往學習</a></td></tr>`}).join('')}</tbody></table></div><p class="notice">資料只存在此瀏覽器，不會跨裝置同步。清除瀏覽資料會移除紀錄。匯出包含你的筆記與作文，請自行保管。</p></section><section class="panel"><h2>最近的測驗</h2>${state.history.length?`<div class="table-wrap"><table><thead><tr><th>日期</th><th>練習</th><th>答對題數</th><th>檢討</th></tr></thead><tbody>${state.history.slice(0,20).map(r=>`<tr><td>${date(r.at)}</td><td>${escape(r.title)}</td><td>${r.correct}/${r.total}</td><td><a class="source-link" href="#/result/${r.id}">看解析 →</a></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">還沒有交卷紀錄，完成一次練習就會出現在這裡。</p>'}</section>${renderHabitDashboard(state, units, allQuestions)}${renderBadgesShowcase(state, units)}${renderProgressRadar(state, subjects, units, allQuestions)}<section class="panel"><h2>實作與表達紀錄</h2>${Object.keys(state.notes).filter(id=>state.notes[id]?.trim()).length?Object.keys(state.notes).filter(id=>state.notes[id]?.trim()&&unitById[id]).map(id=>`<details><summary>${unitById[id].title}</summary><p class="evidence">${escape(state.notes[id])}</p><a class="source-link" href="#/lesson/${id}">返回修改</a></details>`).join(''):'<p class="muted">在各單元留下觀察、推理或作品說明，就能回顧自己的思考。</p>'}</section>`;$('#export-data').onclick=()=>download('知行學院-學習備份-'+today()+'.json',JSON.stringify(state,null,2),'application/json')}
function download(name,text,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function writing(){const index=Number(new URLSearchParams(location.hash.split('?')[1]||'').get('prompt')||0),selected=Number.isInteger(index)&&index>=0&&index<writingPrompts.length?index:0,prompt=writingPrompts[selected],draft=state.writing[selected]||{text:'',checks:{},deadline:null};state.writing[selected]=draft;$('#main').innerHTML=heading('FIND YOUR VOICE','寫出你的觀點，也寫出理由。','原創命題寫作 · 50 分鐘練習 · 儲存草稿、檢核、再修訂')+`<section class="panel"><label for="writing-prompt">選擇題目</label><select id="writing-prompt">${writingPrompts.map((p,i)=>`<option value="${i}" ${i===selected?'selected':''}>${p.title}</option>`).join('')}</select><h2 style="margin-top:24px">${prompt.title}</h2><p>${prompt.lead}</p><div class="callout"><strong>先想清楚這幾件事</strong><ol>${prompt.plan.map(x=>`<li>${x}</li>`).join('')}</ol></div><div class="actions"><button class="button secondary" id="writing-timer">${draft.deadline?'重新設定 50 分鐘':'開始 50 分鐘練習'}</button><span id="writing-time" class="timer">${draft.deadline?formatTime(Math.max(0,Math.ceil((draft.deadline-Date.now())/1000))):'50:00'}</span></div><label for="writing-text">我的作文</label><textarea id="writing-text" style="min-height:440px" placeholder="先完成一稿，再回頭調整結構與用字。">${escape(draft.text)}</textarea><div class="row"><p id="writing-status" class="subtle">${draft.text.replace(/\s/g,'').length} 字元 · 本機草稿</p><button id="export-writing" class="button small secondary">下載作文文字</button></div><p class="notice">字元數包含標點，僅供參考，不以字數判定級分。時間到保留草稿，可繼續修訂。</p></section><section class="panel"><h2>用四個向度，做一次有方向的修訂</h2>${['立意取材：我回應題目，並用具體事件或細節支持觀點。','結構組織：段落有清楚順序，轉折與結尾能呼應主題。','遣詞造句：用詞貼切，句子通順，避免空泛堆砌。','錯別字、格式與標點：我已逐句檢查，並完成一次朗讀。'].map((t,i)=>`<label class="check"><input type="checkbox" data-writing-check="${i}" ${draft.checks?.[i]?'checked':''}>${t}</label>`).join('')}<p class="notice">本站不依關鍵字或字數自動宣稱六級分。正式寫作需由評閱者依整體表現評定；建議請教師提供回饋。</p>${renderWritingGuide()}</section>`;$('#writing-prompt').onchange=e=>location.hash='#/writing?prompt='+e.target.value;$('#writing-text').oninput=e=>{draft.text=e.target.value;activity();save();$('#writing-status').textContent=draft.text.replace(/\s/g,'').length+' 字元 · '+(storageOK?'已儲存':'儲存受限，請下載備份')};$('#writing-timer').onclick=async()=>{if(draft.deadline&&draft.deadline>Date.now()&&!await ask('重新開始計時？','作文內容保留，倒數會回到 50 分鐘。','重新計時'))return;draft.deadline=Date.now()+50*60000;save();writing()};$$('[data-writing-check]').forEach(c=>c.onchange=()=>{draft.checks={...draft.checks,[c.dataset.writingCheck]:c.checked};save()});$('#export-writing').onclick=()=>download(prompt.title+'.txt',prompt.title+'\n\n'+draft.text,'text/plain;charset=utf-8');clearInterval(writing.timer);writing.timer=setInterval(()=>{if(!$('#writing-time'))return clearInterval(writing.timer);if(draft.deadline){const left=Math.max(0,Math.ceil((draft.deadline-Date.now())/1000));$('#writing-time').textContent=formatTime(left);if(!left){clearInterval(writing.timer);toast('50 分鐘已到，草稿保留，可以開始檢核與修訂。')}}},1000)}
function notFound(){$('#main').innerHTML=empty('找不到這個學習頁面','請從學習地圖選擇主題。')}
function sourcesPage(){const competencySvg=`<div class="diagram-box" style="margin:16px 0 20px;"><div class="diagram-header"><span class="diagram-icon">🧭</span><div class="diagram-title-group"><strong>108 課綱「終身學習者」三面九項核心素養架構圖</strong><span class="subtle">自主行動（A1~A3）× 溝通互動（B1~B3）× 社會參與（C1~C3）</span></div></div><div class="diagram-svg-wrap"><svg viewBox="0 0 640 150" style="width:100%;max-width:640px;display:block;margin:0 auto;" role="img" aria-label="108課綱三面九項核心素養架構圖"><rect x="6" y="6" width="628" height="138" rx="10" fill="#fbfcfb" stroke="#d6dfd9" stroke-width="1.2"/><g transform="translate(18, 18)"><rect width="188" height="114" rx="8" fill="#e8f3ee" stroke="#2f5e4e" stroke-width="1.6"/><text x="94" y="24" font-size="11.5" font-weight="800" fill="#1e3c30" text-anchor="middle">A. 自主行動（個人主體）</text><line x1="14" y1="32" x2="174" y2="32" stroke="#2f5e4e" stroke-width="0.8" stroke-dasharray="2,2"/><text x="16" y="52" font-size="9" font-weight="700" fill="#223832">• A1 身心素質與自我精進</text><text x="16" y="74" font-size="9" font-weight="700" fill="#223832">• A2 系統思考與解決問題</text><text x="16" y="96" font-size="9" font-weight="700" fill="#223832">• A3 規劃執行與創新應變</text></g><g transform="translate(226, 18)"><rect width="188" height="114" rx="8" fill="#e6f0f9" stroke="#2b5b84" stroke-width="1.6"/><text x="94" y="24" font-size="11.5" font-weight="800" fill="#2b5b84" text-anchor="middle">B. 溝通互動（符號工具）</text><line x1="14" y1="32" x2="174" y2="32" stroke="#2b5b84" stroke-width="0.8" stroke-dasharray="2,2"/><text x="16" y="52" font-size="9" font-weight="700" fill="#223832">• B1 符號運用與溝通表達</text><text x="16" y="74" font-size="9" font-weight="700" fill="#223832">• B2 科技資訊與媒體素養</text><text x="16" y="96" font-size="9" font-weight="700" fill="#223832">• B3 藝術涵養與美感素養</text></g><g transform="translate(434, 18)"><rect width="188" height="114" rx="8" fill="#fdf6e2" stroke="#b07d2b" stroke-width="1.6"/><text x="94" y="24" font-size="11.5" font-weight="800" fill="#b07d2b" text-anchor="middle">C. 社會參與（公民共好）</text><line x1="14" y1="32" x2="174" y2="32" stroke="#b07d2b" stroke-width="0.8" stroke-dasharray="2,2"/><text x="16" y="52" font-size="9" font-weight="700" fill="#223832">• C1 道德實踐與公民意識</text><text x="16" y="74" font-size="9" font-weight="700" fill="#223832">• C2 人際關係與團隊合作</text><text x="16" y="96" font-size="9" font-weight="700" fill="#223832">• C3 多元文化與國際理解</text></g></svg></div></div>`;$('#main').innerHTML=heading('CURRICULUM & TRANSPARENCY','學習有依據，進度有界線。','研究查核：2026 年 9 月 23 日 · 官方課綱與會考資料優先')+`<section class="panel"><h2>先釐清學習目標</h2><p>本站專注於台灣 108 課綱國中七至九年級八大領域 21 個科目、188 個核心單元的完整學程學習，對應校內 17 次段考與「國中教育會考（CAP）」預備，不能保證正式考試取得特定等級。</p><p>會考五科以等級及加標示呈現，寫作另以級分評定。各年度難度及標準可能不同，本站不以固定答對率推算 A++。</p></section><section class="panel"><h2>已提供什麼，還需要什麼</h2><div class="table-wrap"><table><thead><tr><th>項目</th><th>目前提供</th><th>仍需補充的學習證據</th></tr></thead><tbody><tr><td>全科範圍</td><td>八大領域、${subjects.length} 個科目入口、${units.length} 個核心主題</td><td>逐條學習內容對應、各冊細節及更多不同情境</td></tr><tr><td>教材</td><td>原創講解、示例、迷思與實作任務</td><td>教師審閱、教材版本對照及完整章節深化</td></tr><tr><td>題庫</td><td>${allQuestions.length} 題原創選擇題，其中 ${listening.length} 題合成語音聽力</td><td>更多高難度圖表、長篇題組及測驗效度檢驗</td></tr><tr><td>模擬考</td><td>足量會考型原創卷、全科自訂計時、2 題數學非選擇自評</td><td>官方歷屆整卷、正式語音播放條件與人工評閱</td></tr><tr><td>語言與實作</td><td>共通方法、任務與自評紀錄</td><td>各本土語別教材、手語影片、英語口說及現場動作回饋</td></tr><tr><td>學習紀錄</td><td>本機儲存、錯題、固定間隔複習、文字與資料匯出</td><td>跨裝置同步與教師帳號尚未建置</td></tr></tbody></table></div></section><section class="panel"><h2>課綱如何轉成學習設計</h2><div class="flow"><div><b>01</b><strong>知識要能解釋</strong><p>讀懂概念後，用自己的例子與推理說明。</p></div><div><b>02</b><strong>能力要有證據</strong><p>閱讀、作答、跨日答對與實作自評分開呈現。</p></div><div><b>03</b><strong>錯誤要能回頭</strong><p>每題連回觀念，完成回練後安排下一次複習。</p></div></div><p class="notice">年級與學期為本站建議順序，不宣稱與康軒、翰林、南一所有版本章節一一相同。本站未列出未經核對的官方指標編號。</p></section><section class="panel"><h2>會考規格參照</h2><div class="table-wrap"><table><thead><tr><th>科目</th><th>官方時間</th><th>官方題數範圍</th><th>本站模擬</th></tr></thead><tbody>${examSpecs.map(x=>`<tr><td>${x.name}</td><td>${x.minutes} 分鐘</td><td>${x.official}</td><td>${x.count} 題${x.id==='math'?'＋2 非選擇':''}</td></tr>`).join('')}<tr><td>寫作</td><td>50 分鐘</td><td>1 題</td><td>3 選 1 原創命題，自評修訂</td></tr></tbody></table></div><p class="notice">上述參照 116 年官方問與答；題型、錄音品質與難度分布並非完整複製官方測驗。</p></section><section class="panel"><h2>教育部 108 課綱三面九項核心素養架構對照總表</h2><p class="muted">全人教育以「自主行動、溝通互動、社會參與」三大面向為核心，培育適應現在生活及面對未來挑戰的關鍵素養。</p>${competencySvg}<div class="table-wrap"><table class="teaching-table"><thead><tr><th scope="col" style="width:16%;">核心面向</th><th scope="col" style="width:28%;">核心素養向度項目</th><th scope="col" style="width:56%;">知行學院全科教學實踐與學習活動對應</th></tr></thead><tbody><tr><th scope="row">A. 自主行動</th><td><strong>A1 身心素質與自我精進</strong><br><strong>A2 系統思考與解決問題</strong><br><strong>A3 規劃執行與創新應變</strong></td><td>個人化自學節奏、間隔提取演算法、階梯式解題思維鏈、工程設計原型迭代循環。</td></tr><tr><th scope="row">B. 溝通互動</th><td><strong>B1 符號運用與溝通表達</strong><br><strong>B2 科技資訊與媒體素養</strong><br><strong>B3 藝術涵養與美感素養</strong></td><td>費曼白話口述筆記、多模態圖表閱讀分析、程式運算思維、藝術賞析四步法與色彩構圖。</td></tr><tr><th scope="row">C. 社會參與</th><td><strong>C1 道德實踐與公民意識</strong><br><strong>C2 人際關係與團隊合作</strong><br><strong>C3 多元文化與國際理解</strong></td><td>現代法治人權保障、球類戰術協同合作、無痕山林環境倫理、本土語文與跨文化包容。</td></tr></tbody></table></div></section><section class="panel"><h2>官方來源與延伸閱讀</h2><ul class="source-list">${sources.map(s=>`<li><a class="source-link" href="${s.url}" target="_blank" rel="noopener">${s.name} ↗</a><br><small class="muted">${s.note}</small></li>`).join('')}</ul></section><section class="panel"><h2>參考專案帶來的設計選擇</h2><p>參考 Sixth 的短課程、提示與錯題回練，以及 Arch 的知識結構、生活應用與學習紀錄。本站內容重新編寫，未沿用兩專案未獲證實的專家背書、官方合作、真題或百分之百完整宣稱。</p><p class="notice">本網站沒有均一教育平台、教育部或國家教育研究院的官方背書。引用官方來源是為了提供可查證依據。</p></section>`}
let applyTheme='all',applyQuery='';
function applyPage(){$('#main').innerHTML=renderApplyHubPage(state,units,subjects,allQuestions,applyTheme,applyQuery);$$('[data-rwa-theme]').forEach(btn=>{btn.onclick=()=>{applyTheme=btn.dataset.rwaTheme;applyPage();}});const inp=$('#rwa-search-input');if(inp){inp.addEventListener('input',e=>{const pos=e.target.selectionStart;applyQuery=e.target.value;applyPage();const el=$('#rwa-search-input');if(el){el.focus();el.setSelectionRange(pos,pos);}});} $$('[data-hub-lab]').forEach(a=>{a.addEventListener('click',()=>{if(!Array.isArray(state.labsVisited))state.labsVisited=[];const lid=a.dataset.hubLab;if(lid&&!state.labsVisited.includes(lid)){state.labsVisited.push(lid);activity();save();}});});}
function labsPage(){const qLab=new URLSearchParams(location.hash.split('?')[1]||'').get('lab')||'labs-hub';if(!Array.isArray(state.labsVisited))state.labsVisited=[];if(!state.labsVisited.includes(qLab)){state.labsVisited.push(qLab);activity();save();}renderLabs($('#main'),speak);}
function threeEnginePage(){const qParams=new URLSearchParams(location.hash.split('?')[1]||'');const tab=qParams.get('tab')||'overview';const unitId=qParams.get('unit')||null;$('#main').innerHTML=renderThreeEngineCommandCenter(state,units,subjects,allQuestions,tab,unitId);wireThreeEngineCommandCenter($('#main'),state,units,subjects,allQuestions,{save,activity,toast,playChimeTone,startFn:start,rerender:threeEnginePage});}
function ultralearningPage(){$('#main').innerHTML=renderUltralearningCommandCenter(state,units,subjects,allQuestions);wireUltralearningCommandCenter($('#main'),state,units,subjects,allQuestions,start);}
function tvePage(){$('#main').innerHTML=renderTveCommandHub(state);wireTveCommandHub($('#main'),state,{save,activity,toast,playChimeTone,rerender:tvePage});wireKpInteractions($('#main'));}
function render(){stopCapView();clearInterval(timer);clearInterval(writing.timer);stopAudio();const route=(location.hash.slice(1)||'/home');lastRoute=route;const [path,id]=route.split('?')[0].split('/').filter(Boolean);const navKey={quick:'quick',home:'home','three-engine':'three-engine','cap-hub':'cap-hub',tve:'cap-hub',ultralearning:'ultralearning',apply:'apply',courses:'courses',subject:'courses',lesson:'courses',exam:'exam',quiz:'exam',result:'exam',review:'review',labs:'labs',writing:'writing',progress:'progress',sources:'sources',library:'library',alignment:'alignment',pastpapers:'pastpapers','cap-exam':'pastpapers','cap-result':'pastpapers','periodic-exams':'periodic-exams'}[path]||'home';$$('[data-nav]').forEach(a=>{a.classList.toggle('active',a.dataset.nav===navKey);if(a.dataset.nav===navKey)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});$$('[data-bottom-nav]').forEach(a=>{const isAct=a.dataset.bottomNav===navKey;a.classList.toggle('active',isAct);if(isAct)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});closeMobileDrawer();const isCap=['pastpapers','cap-exam','cap-result'].includes(path);if($('#topbar-scope'))$('#topbar-scope').textContent=isCap?'國中教育會考':(path==='three-engine'?'國中三引擎學習 OS':(path==='cap-hub'||path==='tve'?'會考頂標×段考衝刺':(path==='ultralearning'?'超學習·會考頂標引擎':(path==='apply'?'學以致用·真實生活應用':'國中全科學習'))));const pageTitleMap={quick:'趣味隨機測驗',home:'學習總覽','three-engine':'國中三引擎學習總部','cap-hub':'會考頂標×段考期中期末全制霸總部',tve:'會考頂標×段考期中期末全制霸總部',ultralearning:'超學習·會考 5A++ 指揮中心',apply:'學以致用館',courses:'全科學習地圖',exam:'會考模擬考場',quiz:'模擬測驗作答',result:'測驗結果分析',review:'錯題與複習',labs:'互動實驗室',writing:'寫作練習',progress:'成長紀錄',sources:'課綱與資料來源',library:'六學期複習講義',alignment:'版本與課綱對照',pastpapers:'近七年會考題庫','cap-exam':'會考全真線上模考','cap-result':'會考作答診斷報告','periodic-exams':'國中各科段考知識點預備講義'};$('#breadcrumb').textContent=pageTitleMap[path]||pageTitleMap[navKey]||'學習總覽';$('#grade').value=state.grade;({quick:()=>renderQuickQuiz($('#main'),start),home,'three-engine':threeEnginePage,'cap-hub':tvePage,tve:tvePage,ultralearning:ultralearningPage,apply:applyPage,courses,subject:()=>subjectPage(id),lesson:()=>lesson(id),exam,quiz,result:()=>result(id),review,labs:labsPage,writing,progress,sources:sourcesPage,library:()=>libraryPage($('#main'),state.grade),alignment:()=>alignmentPage($('#main'),state.grade),pastpapers:()=>capLandingPage($('#main')),'cap-exam':()=>capExamPage($('#main'),id),'cap-result':()=>capResultPage($('#main'),id),'periodic-exams':()=>renderPeriodicExamsPage($('#main'),id)}[path]||notFound)();document.title=$('#breadcrumb').textContent+'｜知行學院';updateNav();if(state.active?.deadline)startTimer();window.scrollTo(0,0)}
import {subjects,domains,units,questions,subjectById,unitById} from './curriculum.js';
import {extraQuestions,listening,constructed} from './exam-bank.js';
import {sources,examSpecs,writingPrompts} from './sources.js';
import {makeSession,gradeSession,nextRecord,getRetentionStage,remainingSeconds,formatTime} from './engine.js';
import {renderLabs, getLabsForUnit} from './labs.js';
import {getDiagram} from './diagrams.js';
import {renderTeaching} from './teaching.js';
import {renderWorkedCase,workedCases} from './worked-cases.js';
const allQuestions=[...questions,...extraQuestions,...listening];
const bank=Object.fromEntries(allQuestions.map(q=>[q.id,q]));
const KEY='zhixing-academy-v1';
const defaults=()=>({version:1,grade:'all',read:[],notes:{},portfolio:{},records:{},history:[],active:null,writing:{},days:[],bookmarks:[],audioRate:1.0,settings:{theme:'sage',fontSize:'standard'},focusMinutes:0,masteryChecklist:{},kpMastery:{},questionBook:[],confidenceLog:[],errorTags:{},completionDone:{},freeRecallDone:{},lessonMode:'full',appliedDecisions:{},appliedMissions:{},labsVisited:[],threeEngine:{stage:'junior',playerType:'explorer',mission:'',prunedUnits:[],addedBackUnits:[],forwardTests:{},abExperiments:[],parallelSprints:[],easterEggs:[]}});
let state=defaults(),storageOK=true;
try{const data=JSON.parse(localStorage.getItem(KEY));if(data?.version===1){state={...state,...data};for(const key of ['read','history','days','bookmarks','questionBook','confidenceLog','labsVisited'])if(!Array.isArray(state[key]))state[key]=[];for(const key of ['notes','portfolio','records','writing','masteryChecklist','kpMastery','errorTags','completionDone','freeRecallDone','appliedDecisions','appliedMissions'])if(!state[key]||typeof state[key]!=='object'||Array.isArray(state[key]))state[key]={};if(!['full','prune','see','do','feedback'].includes(state.lessonMode))state.lessonMode='full';if(!state.settings||typeof state.settings!=='object')state.settings={theme:'sage',fontSize:'standard'};if(!['sage','paper','dark','day'].includes(state.settings.theme))state.settings.theme='sage';if(!['standard','comfortable','large','xlarge'].includes(state.settings.fontSize))state.settings.fontSize='standard';if(typeof state.audioRate!=='number'||state.audioRate<=0)state.audioRate=1.0;if(state.active&&(!Array.isArray(state.active.ids)||state.active.ids.some(id=>!bank[id])))state.active=null;}}catch{storageOK=false}
ensureThreeEngineState(state);
const themeMeta={sage:{name:'護眼柔綠',icon:'🌿',color:'#193e35'},paper:{name:'暖柔米紙',icon:'📜',color:'#3b2c1c'},dark:{name:'極光深色',icon:'🌙',color:'#121917'},day:{name:'簡約明亮',icon:'☀️',color:'#0f3a2f'}};
const themeOrder=['sage','paper','dark','day'];
const fontSizes=['standard','comfortable','large','xlarge'];
const fontLabels={standard:'標準',comfortable:'舒適',large:'放大',xlarge:'特大'};
function openMobileDrawer(){const s=$('.sidebar'),b=$('#mobile-drawer-backdrop'),btn=$('#mobile-menu-btn');if(s)s.classList.add('drawer-open');if(b)b.classList.add('active');if(btn)btn.setAttribute('aria-expanded','true')}
function closeMobileDrawer(){const s=$('.sidebar'),b=$('#mobile-drawer-backdrop'),btn=$('#mobile-menu-btn');if(s)s.classList.remove('drawer-open');if(b)b.classList.remove('active');if(btn)btn.setAttribute('aria-expanded','false')}
function toggleMobileDrawer(){const s=$('.sidebar');if(s&&s.classList.contains('drawer-open'))closeMobileDrawer();else openMobileDrawer()}
function applySettings(){const t=state.settings?.theme||'sage',fs=state.settings?.fontSize||'standard';document.documentElement.setAttribute('data-theme',t);document.documentElement.setAttribute('data-font-size',fs);applyStageAttributes(state);const meta=$('meta[name="theme-color"]');if(meta&&themeMeta[t])meta.setAttribute('content',themeMeta[t].color);const lbl=$('#font-scale-label');if(lbl)lbl.textContent=fontLabels[fs]||'標準';const tb=$('#theme-btn');if(tb&&themeMeta[t]){const i=tb.querySelector('.theme-icon'),txt=tb.querySelector('.theme-label');if(i)i.textContent=themeMeta[t].icon;if(txt)txt.textContent=themeMeta[t].name}}
function cycleTheme(){const cur=state.settings?.theme||'sage',nextIdx=(themeOrder.indexOf(cur)+1)%themeOrder.length;state.settings.theme=themeOrder[nextIdx];applySettings();save();toast(`已切換色彩模式：${themeMeta[state.settings.theme].icon} ${themeMeta[state.settings.theme].name}`)}
function adjustFontSize(delta){const cur=state.settings?.fontSize||'standard';let idx=fontSizes.indexOf(cur);if(idx===-1)idx=0;idx=Math.max(0,Math.min(fontSizes.length-1,idx+delta));state.settings.fontSize=fontSizes[idx];applySettings();save();toast(`已設定閱讀字級：${fontLabels[state.settings.fontSize]}`)}
let domain='全部',query='',semester='all',showStarred=false,showCoreAxiomsOnly=false,hidePrunedUnits=false,timer=null,lastRoute='';
function toggleBookmark(unitId){const idx=state.bookmarks.indexOf(unitId);if(idx===-1){state.bookmarks.push(unitId);toast('⭐ 已加入「我的收藏」，可在全科學習地圖一鍵篩選查看！')}else{state.bookmarks.splice(idx,1);toast('已從「我的收藏」中移除。')}save()}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=t=>new Date(t).toLocaleDateString('zh-TW',{month:'numeric',day:'numeric'});
const today=()=>new Date().toLocaleDateString('sv-SE');
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true}catch{storageOK=false;toast('裝置空間不足或儲存受限制，請到成長紀錄匯出備份。')}updateNav()}
function toast(message){$('#toast').textContent=message;$('#toast').style.display='block';clearTimeout(toast.timeout);toast.timeout=setTimeout(()=>$('#toast').style.display='none',4200)}
function activity(){if(!state.days.includes(today()))state.days.push(today())}
const wrong=()=>Object.keys(state.records).filter(id=>bank[id]&&!state.records[id].latestCorrect);
const due=()=>Object.keys(state.records).filter(id=>bank[id]&&state.records[id].due<=Date.now());
const visibleUnits=()=>units.filter(u=>state.grade==='all'||u.grade===Number(state.grade));
function updateNav(){const w=wrong().length;if($('#wrong-count'))$('#wrong-count').textContent=w;if($('#bottom-wrong-count')){$('#bottom-wrong-count').textContent=w;$('#bottom-wrong-count').style.display=w>0?'inline-flex':'none'};updateTopbarHabits();}
function updateTopbarHabits(){const streakInfo=getStreakInfo(state);const xp=calculateXP(state);const lvl=getLevelInfo(xp);const sEl=$('#streak-display-count');if(sEl)sEl.textContent=`${streakInfo.streak} 天`;const sBtn=$('#streak-topbar-btn');if(sBtn){sBtn.classList.toggle('active-today',streakInfo.activeToday);sBtn.title=`連續學習 ${streakInfo.streak} 天 · ${streakInfo.message}`;}const lIcon=$('#level-topbar-icon');if(lIcon)lIcon.textContent=lvl.icon;const lText=$('#level-topbar-text');if(lText)lText.textContent=`Lv.${lvl.level} (${lvl.currentXP} XP)`;const lBtn=$('#level-topbar-btn');if(lBtn)lBtn.title=`${lvl.title} · 距下一級還需 ${lvl.xpToNext} XP`;}
function openHabitModal(){const m=$('#habit-modal');if(!m)return;m.removeAttribute('hidden');const body=$('#habit-modal-body');if(!body)return;const streakInfo=getStreakInfo(state);const xp=calculateXP(state);const lvl=getLevelInfo(xp);const badges=getBadgesStatus(state,units);const unlockedCount=badges.filter(b=>b.unlocked).length;const mHealth=getMotivationalHealth(state);body.innerHTML=`<div class="habit-overview-grid"><div class="habit-stat-card"><span class="habit-stat-icon">🔥</span><strong>${streakInfo.streak} 天</strong><small>${streakInfo.activeToday?'今日已打卡':'今日待打卡'}</small></div><div class="habit-stat-card"><span class="habit-stat-icon">${lvl.icon}</span><strong>Lv.${lvl.level} ${lvl.title}</strong><small>累積 ${lvl.currentXP} XP</small></div><div class="habit-stat-card"><span class="habit-stat-icon">🏆</span><strong>${unlockedCount} / ${badges.length}</strong><small>已解鎖成就徽章</small></div></div><div class="te-verdict-box ${mHealth.overjustificationWarning?'warn':'good'}" style="margin:10px 0;"><strong>🛡️ 八角動機健康（防過度辯證）：</strong>${escape(mHealth.summary)}（主動創造輸出比 ${mHealth.goldenRatio}%）</div><div class="habit-level-progress-box"><div class="row" style="margin-bottom:6px;"><span class="subtle">等級升級進度：<strong>${lvl.title}</strong> → 下一稱號</span><span class="subtle font-bold">${lvl.progressPercent}%</span></div><div class="habit-xp-bar-wrap"><div class="habit-xp-bar-fill" style="width:${lvl.progressPercent}%;"></div></div><small class="muted" style="display:block;margin-top:6px;">再獲得 ${lvl.xpToNext} XP 即可晉升下一稱號！</small></div><div class="habit-mission-box"><h4>🎯 今日微步學習任務</h4><div class="habit-mission-item ${state.read.length>0?'done':''}"><span class="check-mark">${state.read.length>0?'✓':'○'}</span><p>精讀 1 個核心觀念單元（已閱讀 ${state.read.length} 課）</p></div><div class="habit-mission-item ${Object.values(state.records).filter(r=>r.latestCorrect).length>=2?'done':''}"><span class="check-mark">${Object.values(state.records).filter(r=>r.latestCorrect).length>=2?'✓':'○'}</span><p>獨立答對 2 道驗收題目（已獨立答對 ${Object.values(state.records).filter(r=>r.latestCorrect).length} 題）</p></div><div class="habit-mission-item ${(state.focusMinutes||0)>=25?'done':''}"><span class="check-mark">${(state.focusMinutes||0)>=25?'✓':'○'}</span><p>專注番茄鐘深度沉浸 25 分鐘（已累計 ${state.focusMinutes||0} 分鐘）</p></div></div><div class="habit-badge-grid">${badges.map(b=>`<div class="habit-badge-pill ${b.unlocked?'unlocked':'locked'}" title="${escape(b.desc)}"><span class="badge-pill-icon">${b.icon}</span><div class="badge-pill-text"><strong>${escape(b.name)}</strong><small>${b.unlocked?'已解鎖':'未解鎖'}</small></div></div>`).join('')}</div><div class="habit-modal-actions"><a class="button small" href="#/three-engine" id="habit-te-btn">⚡ 三引擎總部</a><a class="button small secondary" href="#/courses" id="habit-courses-btn">探索全科地圖</a><button class="button small ghost" type="button" id="habit-ok-btn">返回目前頁面</button></div>`;if($('#habit-te-btn'))$('#habit-te-btn').onclick=closeHabitModal;if($('#habit-courses-btn'))$('#habit-courses-btn').onclick=closeHabitModal;if($('#habit-ok-btn'))$('#habit-ok-btn').onclick=closeHabitModal;}
function closeHabitModal(){const m=$('#habit-modal');if(m)m.setAttribute('hidden','');restoreReadingToolsFocus($('#habit-close'));}
function renderConceptMasteryChecklist(u,checks){const labels=[{icon:'🎯',title:'核心直覺錨定',desc:`我能用白話向他人清晰解釋「${escape(u.title)}」的本質與生活例證。`},{icon:'📊',title:'圖解與結構對照',desc:'我看懂並能辨析本課圖解、比較對照表中的異同關鍵與公式意義。'},{icon:'⚡',title:'思維鏈與破題題眼',desc:'我掌握經典範例的推導思維三部曲，能看穿審題題眼，避開計算失誤。'},{icon:'🛡️',title:'考場盲點避坑防呆',desc:'我清楚本主題最容易犯的易錯迷思，能落實驗算防呆與邊界檢查。'},{icon:'📇',title:'主動回想與遷移應用',desc:'我完成了費曼筆記記錄，或完成了下方 2 題觀念驗收測驗。'}];const doneCount=checks.filter(Boolean).length;const isFull=doneCount===5;return `<div class="mastery-checklist-card ${isFull?'full-mastery':''}"><div class="mastery-checklist-header"><div class="mastery-header-left"><span class="mastery-header-icon">${isFull?'🌟':'⭐'}</span><div><strong>本課五星觀念精熟度檢核</strong><br><small class="muted">落實後設認知自我檢核 · 點擊項目即時標記 (+5 XP)</small></div></div><span class="mastery-score-pill ${isFull?'max':''}">${isFull?'✓ 五星精熟達成！':`精熟度 ${doneCount} / 5 星`}</span></div><div class="mastery-check-items">${labels.map((item,idx)=>`<label class="mastery-check-item ${checks[idx]?'checked':''}" data-mastery-idx="${idx}"><input type="checkbox" class="mastery-checkbox" data-mastery-check="${idx}" ${checks[idx]?'checked':''}><span class="mastery-check-icon">${item.icon}</span><div class="mastery-check-content"><strong>${item.title}</strong><p>${item.desc}</p></div><span class="mastery-check-status">${checks[idx]?'✓ 已掌握':'點擊檢核'}</span></label>`).join('')}</div>${isFull?`<div class="mastery-celebration-banner">🎉 太棒了！您已達成「${escape(u.title)}」五星全方位精熟！概念神經網絡已扎實建構！</div>`:''}</div>`;}
function icon(s){return `<span class="subject-icon" style="--tint:${s.tint};--accent:${s.accent}">${s.icon}</span>`}
function heading(kicker,title,desc=''){return `<div class="eyebrow">${kicker}</div><h1>${title}</h1>${desc?`<p class="muted">${desc}</p>`:''}`}
function stat(value,label,note){return `<div class="stat"><label>${label}</label><strong>${value}</strong><small>${note}</small></div>`}
function empty(title,text,link='#/courses',label='探索學習地圖'){return `<div class="panel empty"><h2>${title}</h2><p>${text}</p><a class="button" href="${link}">${label}</a></div>`}
function pct(list){const attempted=list.filter(q=>state.records[q.id]);return {attempted:attempted.length,correct:attempted.filter(q=>state.records[q.id].latestCorrect).length}}
function subjectCard(s){const us=visibleUnits().filter(u=>u.subject===s.id),n=us.filter(u=>state.read.includes(u.id)).length;return `<a class="subject-card" href="#/subject/${s.id}"><div class="subject-top">${icon(s)}<span class="tag">${s.domain}</span></div><h3>${s.name}</h3><p>${s.desc}</p><progress aria-label="${s.name}閱讀進度" value="${n}" max="${us.length||1}"></progress><div class="meta"><span>${us.length} 個核心主題</span><span>${n} 已閱讀　↗</span></div></a>`}
function taskRow(u,index){const s=subjectById[u.subject];return `<div class="task-row">${icon(s)}<div class="task-text"><h3>${u.title}</h3><p>${s.name} · ${u.minutes} 分鐘 · ${index===0?'理解一個觀念':'練習與生活連結'}</p></div><a href="#/lesson/${u.id}" class="button small ${index?'secondary':''}">${state.read.includes(u.id)?'繼續複習':'開始學習'} →</a></div>`}
let homeDeckTab='ultra',homeDeckShowAll=false;
function home(){const available=visibleUnits();const recommendations=[...available.filter(u=>wrong().some(id=>bank[id].unitId===u.id)),...available.filter(u=>!state.read.includes(u.id))].filter((u,i,a)=>a.findIndex(x=>x.id===u.id)===i);const chosen=[];for(const u of recommendations){if(!chosen.some(x=>x.subject===u.subject))chosen.push(u);if(chosen.length===3)break}if(!chosen.length)chosen.push(...available.slice(0,3));const answered=Object.values(state.records),independent=answered.filter(r=>r.latestCorrect).length;const stageInfo=getStageProfile(state.threeEngine?.stage);
 const deckTabs=[['ultra','🚀 超學習×會考'],['tve','🏆 會考×段考'],['apply','🌍 學以致用四柱'],['joy','✨ 趣味開竅館'],['habit','🔥 習慣與動力']];
 $('#main').innerHTML=`<nav class="quickstart" aria-label="會考備戰快速開始"><a class="qs-card" href="./syllabus/"><span class="qs-ico">📚</span><span class="qs-t">課綱單元總表</span><span class="qs-d">21 科 188 單元・筆記＋講義 PDF・勾選進度</span></a><a class="qs-card" href="./papers/"><span class="qs-ico">📄</span><span class="qs-t">會考考古題下載</span><span class="qs-d">102–115 年全科 PDF・英聽音檔・一鍵整年下載</span></a><a class="qs-card" href="./practice/"><span class="qs-ico">🎲</span><span class="qs-t">歷屆題隨機練習</span><span class="qs-d">1,660 題原卷選擇題・即時對答・自動錯題本</span></a></nav>`+renderLearningEntrance({unit:chosen[0],unitCount:units.length,subjectCount:subjects.length,dueCount:due().length,stageName:stageInfo.name})+renderHomeDesertOasis(state,units,subjects,allQuestions,chosen[0])+`<div class="two-col"><section class="panel"><div class="row"><h2>今天，先完成這三小步</h2><span class="tag accent">依年級與瓶頸推薦</span></div>${chosen.map(taskRow).join('')}</section><section class="panel"><span class="eyebrow">M5 · RECALL & GROW</span><h2 style="margin-top:14px">把快忘記的，重新記牢</h2><p class="muted">${due().length?`今天有 ${due().length} 題到期複習。先閉卷回想，再看遙測解析。`:'先完成一組練習，這裡就會安排你的間隔提取複習。'}</p><a class="button secondary" href="#/review">前往複習 ${wrong().length?'· '+wrong().length+' 題待補強':'→'}</a><div class="badge-box"><small class="muted">第一性原理 × 費曼檢核</small><h3>能說出「為什麼」並舉出反例，才算懂了。</h3><p class="subtle">每課皆內建前向測試、白紙自由回想與蘇格拉底追問。</p></div></section></div>`+renderDailyChallengeCard(state,allQuestions)+`<div class="stats">${stat(state.read.length,'已閱讀主題',`共 ${units.length} 個核心主題`)}${stat(answered.length,'已練習題目',`共 ${allQuestions.length} 道原創題`)}${stat(independent,'最近獨立答對','看過提示的題目仍需回練')}${stat(state.days.length,'累積學習日','每一次認真練習都算數')}</div><section class="home-deck ${homeDeckShowAll?'show-all':''}" aria-label="專項學習引擎整合切換台"><div class="home-deck-bar"><div class="home-deck-tabs" role="tablist" aria-label="切換專項學習模組">${deckTabs.map(([k,lbl])=>`<button type="button" class="home-deck-tab ${homeDeckTab===k&&!homeDeckShowAll?'active':''}" data-deck-tab="${k}" role="tab" aria-selected="${homeDeckTab===k&&!homeDeckShowAll}">${lbl}</button>`).join('')}</div><button type="button" class="button small ghost" id="home-deck-expand">${homeDeckShowAll?'收折為分頁檢視':'展開全部專區'}</button></div><div class="home-deck-panels"><div class="home-deck-pane" data-deck-pane="ultra" ${homeDeckTab==='ultra'||homeDeckShowAll?'':'hidden'}>${renderHomeUltralearningBanner(state,units,subjects,allQuestions)}</div><div class="home-deck-pane" data-deck-pane="tve" ${homeDeckTab==='tve'||homeDeckShowAll?'':'hidden'}>${renderHomeTvePeriodicBanner()}</div><div class="home-deck-pane" data-deck-pane="apply" ${homeDeckTab==='apply'||homeDeckShowAll?'':'hidden'}>${renderFourPillarBanner(state,units,allQuestions)}</div><div class="home-deck-pane" data-deck-pane="joy" ${homeDeckTab==='joy'||homeDeckShowAll?'':'hidden'}>${renderHomeJoyfulHub(state,units,subjects)}</div><div class="home-deck-pane" data-deck-pane="habit" ${homeDeckTab==='habit'||homeDeckShowAll?'':'hidden'}>${renderHabitDashboard(state,units,allQuestions)}</div></div></section><div class="section-head"><h2>找到你的下一個探索方向</h2><a href="#/courses">查看全部 ${subjects.length} 科 →</a></div><div class="grid">${subjects.filter(s=>available.some(u=>u.subject===s.id)).slice(0,6).map(subjectCard).join('')}</div>${renderHomeRoadmap()}<p class="notice">本站涵蓋八大領域的核心主題與原創練習，尚非逐條課綱、各出版社全冊教材或官方真題全集。<a class="source-link" href="#/sources">查看內容範圍</a></p>`;
 wireHomeDesertOasis($('#main'),state,{save,toast,rerender:home,openFiveMinLaunch:()=>{resetPomodoro(5,'focus');openPomodoroModal();startPomodoro();}});
 $$('[data-deck-tab]').forEach(btn=>{btn.onclick=()=>{homeDeckShowAll=false;homeDeckTab=btn.dataset.deckTab;const deck=$('.home-deck');if(deck)deck.classList.remove('show-all');$$('[data-deck-tab]').forEach(b=>{const act=b===btn;b.classList.toggle('active',act);b.setAttribute('aria-selected',String(act));});$$('[data-deck-pane]').forEach(p=>{p.hidden=p.dataset.deckPane!==homeDeckTab;});const exp=$('#home-deck-expand');if(exp)exp.textContent='展開全部專區';};});
 if($('#home-deck-expand'))$('#home-deck-expand').onclick=()=>{homeDeckShowAll=!homeDeckShowAll;home();};
 wireDailyChallenge();wireHomeJoyfulHub($('#main'),units,subjects,home);wireHomeUltralearningBanner($('#main'),state,units,allQuestions,start);
}
function renderPublisherFilterBar(){const activePub=getPreferredPublisher();return `<div class="filters pub-global-filter-bar" role="group" aria-label="課本版本焦點切換"><span class="subtle" style="font-weight:700;margin-right:4px;">📚 學校課本版本：</span>${PUBLISHERS.map(p=>`<button type="button" class="chip pub-global-chip ${activePub===p.id?'active':''}" data-global-pub="${p.id}" aria-pressed="${activePub===p.id}">${p.icon} ${p.label}</button>`).join('')}<a class="chip ghost" href="./quest/" style="margin-left:auto;text-decoration:none;font-weight:700;">🎮 進入遊戲闖關島 →</a></div>`;}
function wirePublisherFilterBar(rerenderFn){$$('[data-global-pub]').forEach(btn=>{btn.onclick=()=>{const pub=btn.dataset.globalPub;setPreferredPublisher(pub);toast('📚 已切換課本版本焦點：'+(pub==='all'?'三版通用全對照':pub+'版教材'));rerenderFn();}});}
function courses(){let us=visibleUnits();const prunedSet=new Set(state.threeEngine?.prunedUnits||[]);if(hidePrunedUnits)us=us.filter(u=>!prunedSet.has(u.id));if(showCoreAxiomsOnly){us=us.filter(u=>getUnitThreeEngine(u.id)?.idiotIndex?.tier==='core')}else if(showStarred){us=us.filter(u=>state.bookmarks.includes(u.id))}else if(domain!=='全部'){us=us.filter(u=>subjectById[u.subject].domain===domain)}if(query){us=us.filter(u=>[u.title,u.concept,...workedSearchText(u),subjectById[u.subject].name].join(' ').toLowerCase().includes(query.toLowerCase()))}const starCount=state.bookmarks.length;const coreTotal=visibleUnits().filter(u=>getUnitThreeEngine(u.id)?.idiotIndex?.tier==='core').length;$('#main').innerHTML=heading('M1 · EXPLORE & PRUNE CURRICULUM','全科學習地圖 × 第一性原理篩選','八大領域 188 課完整連動 M1 白痴指數：可一鍵聚焦「核心公理安全盤」或隱藏已裁剪延後單元。')+renderPublisherFilterBar()+`<div class="filters"><input id="course-search" aria-label="搜尋科目或主題" type="search" placeholder="搜尋主題，例如：二次函數、月相、閱讀…" value="${escape(query)}"><span class="tag">${us.length} 個主題</span></div><div class="filters">${['全部',...domains].map(d=>`<button class="chip ${d===domain&&!showStarred&&!showCoreAxiomsOnly?'active':''}" data-domain="${d}" aria-pressed="${d===domain&&!showStarred&&!showCoreAxiomsOnly}">${d}</button>`).join('')}<button class="chip ${showCoreAxiomsOnly?'active':''}" id="filter-core-axioms" aria-pressed="${showCoreAxiomsOnly}">🛡️ 核心公理安全盤 (${coreTotal})</button><button class="chip ${showStarred?'active':''}" id="filter-starred" aria-pressed="${showStarred}">⭐ 我的收藏 (${starCount})</button>${prunedSet.size?`<button class="chip ${hidePrunedUnits?'active':''}" id="filter-hide-pruned" aria-pressed="${hidePrunedUnits}">🙈 隱藏已裁剪 (${prunedSet.size})</button>`:''}</div>${query||showStarred||showCoreAxiomsOnly?`<div class="unit-grid">${us.map(unitCard).join('')}</div>`:`<div class="grid">${subjects.filter(s=>us.some(u=>u.subject===s.id)).map(subjectCard).join('')}</div>`}${query||showStarred||showCoreAxiomsOnly?'':renderCurriculumOverview()+renderCapReadinessGuide()}${!us.length?empty(showStarred?'尚未收藏任何單元':'沒有符合的主題',showStarred?'在各單元頁面點選「☆ 收藏單元」，就能在這裡快速複習。':'試試其他關鍵字，或關閉篩選切換全部年級。'):''}`;$('#course-search').addEventListener('input',e=>{const position=e.target.selectionStart;query=e.target.value;courses();const input=$('#course-search');input.focus();input.setSelectionRange(position,position)});$$('[data-domain]').forEach(b=>b.onclick=()=>{showStarred=false;showCoreAxiomsOnly=false;domain=b.dataset.domain;courses()});$('#filter-core-axioms').onclick=()=>{showCoreAxiomsOnly=!showCoreAxiomsOnly;if(showCoreAxiomsOnly)showStarred=false;courses()};$('#filter-starred').onclick=()=>{showStarred=!showStarred;if(showStarred)showCoreAxiomsOnly=false;courses()};if($('#filter-hide-pruned'))$('#filter-hide-pruned').onclick=()=>{hidePrunedUnits=!hidePrunedUnits;courses()};wirePublisherFilterBar(courses)}
function unitCard(u){const read=state.read.includes(u.id),correct=u.questions.filter(q=>state.records[q.id]?.latestCorrect).length,isStarred=state.bookmarks.includes(u.id);const isMastered=correct===2;const teU=getUnitThreeEngine(u.id);const ii=teU?.idiotIndex;const isPruned=(state.threeEngine?.prunedUnits||[]).includes(u.id);const isHighFreq=['math','physics','chemistry','biology','earth','history','geography','civics','chinese','english'].includes(u.subject)&&u.grade>=8;const activePub=getPreferredPublisher();const pg=getPublisherGuideForUnit(u);const pubCard=activePub!=='all'&&pg?pg.publishers.find(x=>x.publisher===activePub):null;return `<a class="unit-card ${isPruned?'te-card-pruned':''}" href="#/lesson/${u.id}"><div class="row"><span class="tag">${u.grade} 年級・${u.term===1?'上':'下'}學期</span>${ii?.tier==='core'?'<span class="te-ii-badge tier-core" title="高投報必守核心公理">🛡️ 核心公理</span>':(isPruned?'<span class="te-ii-badge tier-prunable">✂️ 已延後</span>':(isHighFreq?'<span class="cap-hot-badge" title="會考超高頻考點">🔥 超高頻</span>':''))}${isStarred?'<span class="star-badge" title="已收藏">★</span>':''}<small class="muted">${isMastered?'<span class="unit-mastery-pill mastered">✓ 已精通</span>':(read?'<span class="unit-mastery-pill reading">📖 研讀中</span>':'約 '+u.minutes+' 分鐘')}</small></div><h3>${u.title}</h3><p>${u.concept.split('。')[0]}。</p>${pubCard?`<div class="unit-pub-focus-pill" style="--pub-accent:${pubCard.accent};--pub-tint:${pubCard.tint};"><span>${pubCard.icon} ${pubCard.publisher}版焦點：</span>${escape(pubCard.chapterStatus==='documented'?(pubCard.chapters[0]?.unit||'課本章節對照'):pubCard.focus)}</div>`:(pg?`<div class="unit-pub-keywords"><span>🔍 三版檢索詞：</span>${pg.tocKeywords.slice(0,3).map(k=>`<code>${escape(k)}</code>`).join(' ')}</div>`:'')}<div class="row"><small class="muted">${subjectById[u.subject].name} · 2 題觀念驗收</small>${renderUnitJoyfulMiniBadge(u.id)}<small>${correct}/2 最近獨立答對 →</small></div></a>`}
function subjectPage(id){const s=subjectById[id];if(!s)return notFound();const available=visibleUnits().filter(u=>u.subject===id),filtered=available.filter(u=>semester==='all'||u.term===Number(semester)),qs=questions.filter(q=>available.some(u=>u.id===q.unitId));$('#main').innerHTML=`<a class="breadcrumb" href="#/courses">← 返回全科學習地圖</a>`+heading(s.domain,s.name,s.desc)+renderPublisherFilterBar()+renderSubjectLoveBanner(id,available)+`<div class="actions"><button id="subject-practice" class="button" ${qs.length?'':'disabled'}>開始本科練習 · ${Math.min(10,qs.length)} 題</button><button id="subject-test" class="button secondary" ${qs.length?'':'disabled'}>本科計時測驗</button><a class="button secondary" href="./quest/">🎮 遊戲闖關挑戰</a><a class="button ghost" href="#/sources">查看課綱依據</a></div><div class="filters">${[['all','全部學期'],['1','上學期'],['2','下學期']].map(([value,label])=>`<button class="chip ${semester===value?'active':''}" data-semester="${value}">${label}</button>`).join('')}</div>${filtered.length?`<div class="unit-grid">${filtered.map(unitCard).join('')}</div>`:empty('這個篩選下尚無主題','可切換全部學期、全部年級查看本科核心路徑。')}${renderSubjectGuide(s)}<p class="notice">${s.id==='local'?'本土語文／臺灣手語入口提供共通方法與文化任務；各語別的發音、詞彙與動作仍需使用學校選定的正式教材。':'各主題為原創核心講解與代表題，不代表已覆蓋該領域所有學習內容。實作能力請搭配教師回饋。'}</p>`;$('#subject-practice').onclick=()=>start(qs,{title:s.name+'・概念練習',count:10});$('#subject-test').onclick=()=>start(qs,{title:s.name+'・本科計時測驗',count:qs.length,mode:'exam',minutes:Math.max(10,qs.length*2)});$$('[data-semester]').forEach(b=>b.onclick=()=>{semester=b.dataset.semester;subjectPage(id)});wirePublisherFilterBar(()=>subjectPage(id));wireSubjectLoveBanner($('#main'),id)}
function sourceFor(s){const domain=subjectById[s].domain,key={社會:'social',自然科學:'science',藝術:'arts',綜合活動:'integrative',科技:'technology',健康與體育:'health'}[domain]||(['chinese','english','math'].includes(s)?s:'index');return sources.find(x=>x.id===key)}
const feynmanTemplates = {
  plain: `【🍎 觀念白話說給朋友聽】\n1. 這個觀念用一句話來說就是：\n2. 為什麼這個規則是這樣？因為：\n3. 生活中的例子是：\n`,
  steps: `【📐 解題思維路徑筆記】\n1. 題目的核心關鍵字（題眼）是：\n2. 看到題眼，聯想到的定理/公式是：\n3. 解題步驟三部曲：\n   ① 審題與設未知數：\n   ② 列式或推導：\n   ③ 單位與合理性檢核：\n`,
  pitfall: `【🛡️ 我的考場避坑手記】\n1. 最容易粗心或被題目拐彎的地方是：\n2. 為什麼這個錯誤會發生？\n3. 解題時我要提醒自己的檢查步驟：\n`
};

let currentStudioUnitId = null;
let spColor = '#2d3748';
let spSize = 2;
let spIsDrawing = false;
let spLastX = 0;
let spLastY = 0;
let spHistory = [];
let spIsEraser = false;

function initStudioScratchpad() {
  const canvas = document.getElementById('studio-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resizeCanvas() {
    const parent = canvas.parentElement;
    if (parent && parent.clientWidth && parent.clientHeight) {
      const dpr = window.devicePixelRatio || 1;
      const w = parent.clientWidth;
      const h = Math.max(parent.clientHeight - 30, 480);
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.scale(dpr, dpr);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }
  resizeCanvas();

  $$('.color-dot').forEach(dot => {
    dot.onclick = () => {
      $$('.color-dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      spColor = dot.dataset.color;
      spIsEraser = false;
      $('#sp-eraser-btn')?.classList.remove('active');
    };
  });

  $$('.stroke-btn').forEach(btn => {
    btn.onclick = () => {
      $$('.stroke-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      spSize = Number(btn.dataset.size);
    };
  });

  const eraserBtn = $('#sp-eraser-btn');
  if (eraserBtn) {
    eraserBtn.onclick = () => {
      spIsEraser = !spIsEraser;
      eraserBtn.classList.toggle('active', spIsEraser);
    };
  }

  const clearBtn = $('#sp-clear-btn');
  if (clearBtn) {
    clearBtn.onclick = () => {
      if (confirm('確定清空隨堂草稿白板？')) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        spHistory = [];
      }
    };
  }

  const undoBtn = $('#sp-undo-btn');
  if (undoBtn) {
    undoBtn.onclick = () => {
      if (spHistory.length > 0) {
        spHistory.pop();
        if (spHistory.length > 0) {
          ctx.putImageData(spHistory[spHistory.length - 1], 0, 0);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    };
  }

  function saveSnapshot() {
    if (spHistory.length >= 25) spHistory.shift();
    spHistory.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  canvas.onpointerdown = (e) => {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    spIsDrawing = true;
    const pos = getPos(e);
    spLastX = pos.x;
    spLastY = pos.y;
    saveSnapshot();
  };

  canvas.onpointermove = (e) => {
    if (!spIsDrawing) return;
    e.preventDefault();
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(spLastX, spLastY);
    ctx.lineTo(pos.x, pos.y);
    if (spIsEraser) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = spSize * 5;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = spColor;
      ctx.lineWidth = spSize;
    }
    ctx.stroke();
    spLastX = pos.x;
    spLastY = pos.y;
  };

  canvas.onpointerup = (e) => {
    if (spIsDrawing) {
      spIsDrawing = false;
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    }
  };
  canvas.onpointercancel = canvas.onpointerup;
}

function renderStudioPractice(u) {
  const pEl = $('#studio-practice-content');
  if (!pEl) return;
  const answeredCount = u.questions.filter(q => state.records[q.id]?.latestCorrect).length;
  if ($('#studio-q-status')) $('#studio-q-status').textContent = `${answeredCount}/${u.questions.length}`;

  pEl.innerHTML = `
    <div style="margin-bottom: 12px;">
      <h4>🎯 均一式微步技能檢定</h4>
      <p class="subtle">依序回答以下 2 題觀念驗收，確認核心直覺是否已扎實建立。</p>
    </div>
    ${u.questions.map((q, qIdx) => {
      const rec = state.records[q.id];
      const isCorr = rec?.latestCorrect;
      return `
        <div class="panel" style="margin-bottom: 16px; border-left: 4px solid ${isCorr ? '#378b4a' : 'var(--border)'};">
          <div class="row" style="margin-bottom: 8px;">
            <span class="tag ${isCorr ? 'success' : 'accent'}">第 ${qIdx + 1} 題 · ${q.difficulty}</span>
            <small class="muted">${isCorr ? '✓ 獨立答對' : '待挑戰'}</small>
          </div>
          <p style="font-weight: 600; font-size: .95rem; margin-bottom: 12px;">${escape(q.prompt)}</p>
          <div class="studio-q-options" style="display:flex;flex-direction:column;gap:8px;">
            ${q.options.map((opt, optIdx) => `
              <button type="button" class="option studio-opt-btn" data-sq-idx="${qIdx}" data-sopt-idx="${optIdx}" style="text-align:left;padding:8px 12px;">
                <span>${'ABCD'[optIdx]}.</span> <span>${escape(opt)}</span>
              </button>
            `).join('')}
          </div>
          <div id="studio-q-feedback-${qIdx}" class="callout" style="display:none;margin-top:12px;"></div>
        </div>
      `;
    }).join('')}
  `;

  $$('.studio-opt-btn').forEach(btn => {
    btn.onclick = () => {
      const qIdx = Number(btn.dataset.sqIdx);
      const optIdx = Number(btn.dataset.soptIdx);
      const q = u.questions[qIdx];
      const fb = $(`#studio-q-feedback-${qIdx}`);
      if (!fb) return;

      const isCorr = optIdx === q.answer;
      state.records[q.id] = nextRecord(state.records[q.id], isCorr, false);
      activity(); save(); updateTopbarHabits();

      fb.style.display = 'block';
      fb.className = 'callout ' + (isCorr ? 'success' : 'warning');
      fb.innerHTML = isCorr
        ? `<strong>✓ 答對了！+10 XP</strong><br>${escape(q.explanation)}`
        : `<strong>○ 觀念稍微偏差，再想想看：</strong><br>${escape(q.hint)}<br><small class="muted">${escape(q.explanation)}</small>`;

      if (isCorr) {
        playChimeTone('success');
        btn.style.background = '#eef8ee';
        btn.style.borderColor = '#378b4a';
      } else {
        btn.style.background = '#fff3f0';
        btn.style.borderColor = '#c94c34';
      }

      const updatedCount = u.questions.filter(x => state.records[x.id]?.latestCorrect).length;
      if ($('#studio-q-status')) $('#studio-q-status').textContent = `${updatedCount}/${u.questions.length}`;
      if ($('#studio-mastery-badge')) {
        const mChecks = state.masteryChecklist[u.id] || [];
        $('#studio-mastery-badge').textContent = `⭐ 精熟度 ${mChecks.filter(Boolean).length}/5 星`;
      }
    };
  });
}

function openLandscapeStudio(id) {
  const u = unitById[id];
  if (!u) return;
  currentStudioUnitId = id;
  const studio = $('#landscape-studio');
  if (!studio) return;
  studio.removeAttribute('hidden');

  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } catch (_) {}

  const s = subjectById[u.subject];
  const mChecks = state.masteryChecklist[id] || [false, false, false, false, false];
  const mCount = mChecks.filter(Boolean).length;
  const streakInfo = getStreakInfo(state);
  const xp = calculateXP(state);
  const lvl = getLevelInfo(xp);

  // Topbar
  if ($('#studio-unit-title')) $('#studio-unit-title').textContent = u.title;
  if ($('#studio-subject-badge')) $('#studio-subject-badge').textContent = `${s?.name || ''} · ${u.grade}年級${u.term === 1 ? '上' : '下'}`;
  if ($('#studio-mastery-badge')) $('#studio-mastery-badge').textContent = `⭐ 精熟度 ${mCount}/5 星`;
  if ($('#studio-streak-text')) $('#studio-streak-text').textContent = `${streakInfo.streak} 天`;
  if ($('#studio-level-icon')) $('#studio-level-icon').textContent = lvl.icon;
  if ($('#studio-level-text')) $('#studio-level-text').textContent = `Lv.${lvl.level} (${lvl.currentXP} XP)`;

  // Left Sidebar Tree
  const treeEl = $('#studio-tree-list');
  if (treeEl) {
    const subjectUnits = units.filter(x => x.subject === u.subject);
    treeEl.innerHTML = subjectUnits.map((item, idx) => {
      const read = state.read.includes(item.id);
      const correct = item.questions.every(q => state.records[q.id]?.latestCorrect);
      const checks = (state.masteryChecklist[item.id] || []).filter(Boolean).length;
      const full = checks === 5 || correct;
      const statusIcon = full ? '🌟' : (correct ? '🟢' : (read ? '📖' : '⚪'));
      const statusText = full ? '五星精熟' : (correct ? '已驗收' : (read ? '研讀中' : '未學習'));
      return `<div class="studio-tree-item ${item.id === id ? 'active' : ''}" data-studio-jump="${item.id}">
        <div><strong>${idx + 1}. ${escape(item.title)}</strong><br><small class="muted">${item.grade}年級 · ${item.minutes}分鐘</small></div>
        <span class="studio-tree-status-dot" title="${statusText}">${statusIcon}</span>
      </div>`;
    }).join('');

    $$('[data-studio-jump]').forEach(el => {
      el.onclick = () => {
        openLandscapeStudio(el.dataset.studioJump);
      };
    });
  }

  // Center Lecture Content
  const lectureEl = $('#studio-lecture-content');
  if (lectureEl) {
    lectureEl.innerHTML = `
      ${renderLessonFirstPrinciplesTop(u, state)}${renderLessonUltralearningTop(u, state)}${renderLessonBoundary(u)}${renderUnitWonderSection(u)}${renderExegesisBoard(u)}
      <section class="lesson-step" id="studio-diagram"><div class="step-label">SCHEMAS &amp; DIAGRAM</div><h2>結構圖解與對照辨析</h2>${getDiagram(u)}${renderTeaching(u)}${renderLessonDeepening(u, { idPrefix: 'studio' })}${renderSupplement(u)}${renderLearningGuide(u)}</section>${renderPublisherMatrixSection(u)}
      <section class="lesson-step" id="studio-thinking"><div class="step-label">THINKING CHAIN</div><h2>典範例題與解題思維鏈</h2>${renderThinkingFlowChart(u)}${renderWorkedCase(u)}</section>
      ${renderLessonUltralearningDo(u, state)}${renderLessonDrillLab(u, state)}${renderUnitKnowledgePlayground(u)}${renderLessonRealWorldStudio(u, state)}${renderMasteryUpgradeSection(u, { idPrefix: 'studio' })}${renderPrepMasterySection(u, { idPrefix: 'studio' })}${renderDeepTutorSection(u, { idPrefix: 'studio' })}${renderLessonTvePeriodicSection(u, { idPrefix: 'studio' })}${renderExamTypeAndExample(u)}${renderExamDrills(u,{studio:true})}${renderWorkshop(u.id)}
      <section class="lesson-step" id="studio-defense"><div class="step-label">MISCONCEPTIONS</div><h2>易錯迷思避坑指南</h2>${renderMisconceptionDefenseTable(u)}</section>
      ${renderKnowledgeMesh(u, { idPrefix: 'studio' })}
    `;
    wireKpInteractions(lectureEl);
    wireExamPractice(lectureEl);
    wireExamDrills(lectureEl);
    wireMasteryUpgradeSection(lectureEl, u, { save, activity, toast, playChimeTone });
    wirePrepMasterySection(lectureEl, u, { activity, playChimeTone }, { idPrefix: 'studio' });
    wireDeepTutorSection(lectureEl, u, { activity, playChimeTone }, { idPrefix: 'studio' });
    wireLessonTvePeriodicSection(lectureEl, u, { save, activity, toast, playChimeTone });
    wireUnitJoyfulInteractions(lectureEl, u);
    wireLessonUltralearningSuite(lectureEl, u, state, { save, activity, toast, playChimeTone });
    wireLessonThreeEngine(lectureEl, u, state, units, allQuestions, { save, activity, toast, playChimeTone });
    wireLessonRealWorldStudio(lectureEl, u, state, { save, activity, toast, playChimeTone });
  }

  // Wire Studio Navigation Anchor Chips
  $$('.studio-nav-chip').forEach(chip => {
    chip.onclick = (e) => {
      e.preventDefault();
      const targetId = chip.dataset.studioAnchor;
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
        $$('.studio-nav-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      }
    };
  });

  // Right Pane: Practice Tab
  renderStudioPractice(u);

  // Right Pane: Mastery Tab
  const masteryEl = $('#studio-mastery-content');
  if (masteryEl) {
    masteryEl.innerHTML = renderConceptMasteryChecklist(u, mChecks);
    masteryEl.querySelectorAll('[data-mastery-check]').forEach(cb => {
      cb.onchange = () => {
        const idx = Number(cb.dataset.masteryCheck);
        if (!state.masteryChecklist[id]) state.masteryChecklist[id] = [false, false, false, false, false];
        state.masteryChecklist[id][idx] = cb.checked;
        activity(); save(); updateTopbarHabits();
        if (cb.checked) { playChimeTone('success'); toast(`⭐「${escape(u.title)}」精熟指標 +1！獲得 +5 XP！`); }
        openLandscapeStudio(id);
      };
    });
  }

  // Right Pane: Feynman Tab
  const feynmanNote = $('#studio-feynman-note');
  if (feynmanNote) {
    feynmanNote.value = state.notes[id] || '';
    $('#studio-note-count').textContent = feynmanNote.value.length + ' 字';
    feynmanNote.oninput = (e) => {
      state.notes[id] = e.target.value;
      save();
      $('#studio-note-count').textContent = e.target.value.length + ' 字';
    };
  }

  $$('[data-studio-feynman]').forEach(btn => {
    btn.onclick = () => {
      const type = btn.dataset.studioFeynman;
      const tpl = feynmanTemplates[type];
      if (tpl && feynmanNote) {
        feynmanNote.value = (feynmanNote.value.trim() ? feynmanNote.value.trim() + '\n\n' : '') + tpl;
        state.notes[id] = feynmanNote.value;
        activity(); save();
        $('#studio-note-count').textContent = feynmanNote.value.length + ' 字';
        feynmanNote.focus();
      }
    };
  });

  // Tool Pane Tabs
  $$('.studio-tab-btn').forEach(btn => {
    btn.onclick = () => {
      const tab = btn.dataset.studioTab;
      $$('.studio-tab-btn').forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      $$('.studio-tab-panel').forEach(p => p.hidden = true);
      const activePanel = $(`#studio-tab-${tab}`);
      if (activePanel) activePanel.hidden = false;
      if (tab === 'scratchpad') {
        setTimeout(initStudioScratchpad, 50);
      }
    };
  });

  // Initialize Canvas Scratchpad
  setTimeout(initStudioScratchpad, 50);
}

function closeLandscapeStudio() {
  const studio = $('#landscape-studio');
  if (studio) studio.setAttribute('hidden', '');
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  } catch (_) {}
  if (currentStudioUnitId) {
    lesson(currentStudioUnitId);
  }
}

function wireKpInteractions(root = document) {
  root.querySelectorAll('.kp-zoom-btn').forEach(btn => {
    btn.onclick = () => {
      const card = btn.closest('.kp-card');
      if (!card) return;
      const title = card.querySelector('.kp-title')?.textContent || '知識點資訊圖表';
      const svg = card.querySelector('.kp-svg-wrapper')?.innerHTML || '';
      const modal = $('#kp-zoom-modal');
      const modalTitle = $('#kp-zoom-title');
      const modalContent = $('#kp-zoom-content');
      if (modal && modalTitle && modalContent) {
        modalTitle.textContent = title;
        modalContent.innerHTML = svg;
        if (typeof modal.showModal === 'function') modal.showModal();
        else modal.setAttribute('open', 'true');
      }
    };
  });

  // Cognitive Stepper Navigation Scroll
  root.querySelectorAll('.kp-step-chip').forEach(chip => {
    chip.onclick = () => {
      const targetId = chip.dataset.stepTarget;
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetEl.classList.add('highlight-pulse');
        setTimeout(() => targetEl.classList.remove('highlight-pulse'), 1500);
      }
    };
  });

  // Active Recall Blindfold Toggle
  root.querySelectorAll('.kp-blindfold-btn').forEach(btn => {
    btn.onclick = () => {
      const card = btn.closest('.kp-card');
      if (!card) return;
      const isBlind = card.classList.toggle('blindfolded');
      const content = card.querySelector('.kp-body');
      if (content) content.hidden = isBlind;
      btn.setAttribute('aria-pressed', String(isBlind));
      btn.classList.toggle('active', isBlind);
      btn.textContent = isBlind ? '👁️ 揭曉答案' : '🙈 遮蔽回想';
      if (isBlind) {
        toast('🙈 已遮蔽核心機轉與公式，請嘗試在心中回想後再揭曉！');
      } else {
        toast('👁️ 答案已揭曉！請比對自己剛才的思維步驟是否精準！');
      }
    };
  });

  // Copy Knowledge Card as Markdown Note
  root.querySelectorAll('.kp-copy-card-btn').forEach(btn => {
    btn.onclick = () => {
      const card = btn.closest('.kp-card');
      if (!card) return;
      const title = card.querySelector('.kp-title')?.textContent?.trim() || '';
      const core = card.querySelector('.kp-core-text')?.textContent?.trim() || '';
      const explanation = card.querySelector('.kp-explanation-text')?.textContent?.trim() || '';
      const formula = card.querySelector('.kp-formula-text')?.textContent?.trim() || '';
      const tip = card.querySelector('.kp-tip-text')?.textContent?.trim() || '';
      const examIntel = card.querySelector('.kp-exam-intel-text')?.textContent?.trim() || '';

      const mdContent = `### ${title}\n\n- **核心本質定義**：${core}\n- **原理機轉解析**：${explanation}\n- **實戰法則公式**：\`${formula}\`\n- **大考題型雷達**：${examIntel}\n- **考場避坑防線**：${tip}\n\n> 來源：知行學院 108 課綱明確知識點體系`;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mdContent)
          .then(() => toast('📋 知識點筆記已成功複製到剪貼簿！'))
          .catch(() => toast('複製失敗，請手動選取文字'));
      } else {
        toast('瀏覽器不支援自動複製，請手動選取');
      }
    };
  });

  // Mastery Checkbox & Dynamic Glow / Stepper Status Synchronisation
  root.querySelectorAll('.kp-mastery-checkbox').forEach(cb => {
    const kpId = cb.dataset.kpId;
    const card = cb.closest('.kp-card');
    const stepStatus = root.querySelector(`[data-step-kp="${kpId}"]`);

    if (kpId && state.kpMastery && state.kpMastery[kpId]) {
      cb.checked = true;
      if (card) card.classList.add('is-mastered');
      if (stepStatus) stepStatus.textContent = '✅';
    }

    cb.onchange = () => {
      if (!state.kpMastery) state.kpMastery = {};
      state.kpMastery[kpId] = cb.checked;
      if (card) card.classList.toggle('is-mastered', cb.checked);
      if (stepStatus) stepStatus.textContent = cb.checked ? '✅' : '🌱';
      activity();
      save();
      if (cb.checked) {
        playChimeTone('success');
        toast('🎉 太棒了！已完全掌握此知識點、圖解與相關脈絡！');
      }
    };
  });

  // Interactive View Filter Toolbar
  root.querySelectorAll('.kp-filter-pill').forEach(pill => {
    pill.onclick = () => {
      const container = pill.closest('.explicit-knowledge-container');
      if (!container) return;
      container.querySelectorAll('.kp-filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.kpFilter;
      const cards = container.querySelectorAll('.kp-card');
      cards.forEach(card => {
        const order = card.dataset.kpOrder;
        const kpId = card.id;
        const isMastered = !!(state.kpMastery && state.kpMastery[kpId]);
        let visible = true;
        if (filter === 'core') visible = (order === '1');
        else if (filter === 'process') visible = (order === '2');
        else if (filter === 'pitfall') visible = (order === '3');
        else if (filter === 'unmastered') visible = !isMastered;
        card.style.display = visible ? '' : 'none';
      });
    };
  });

  // Wire Multi-Publisher Matrix Switcher
  wirePublisherMatrix(root, (pub) => {
    toast('📚 已切換課本版本焦點：' + (pub === 'all' ? '三版通用全對照' : pub + '版教材'));
  });

  // Wire Responsive Teaching Table View Mode Toggle (Auto / Cards / Table)
  root.querySelectorAll('.table-view-btn').forEach(btn => {
    btn.onclick = () => {
      const toolbar = btn.closest('.table-view-toolbar');
      const wrap = toolbar?.nextElementSibling;
      if (!wrap) return;
      const mode = btn.dataset.tableMode || 'auto';
      wrap.setAttribute('data-table-mode', mode);
      toolbar.querySelectorAll('.table-view-btn').forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
    };
  });
}

function lesson(id){const u=unitById[id];if(!u)return notFound();const s=subjectById[u.subject],source=sourceFor(s.id),practical=['藝術','綜合活動','科技','健康與體育'].includes(s.domain)||s.id==='local',evidence=state.portfolio[id]||{};const subjectUnits=units.filter(x=>x.subject===u.subject);const currIdx=subjectUnits.findIndex(x=>x.id===u.id);const prevUnit=currIdx>0?subjectUnits[currIdx-1]:null;const nextUnit=currIdx<subjectUnits.length-1?subjectUnits[currIdx+1]:null;const isRead=state.read.includes(id);const mChecks=state.masteryChecklist[id]||[false,false,false,false,false];const mCount=mChecks.filter(Boolean).length;const isMastered=u.questions.every(q=>state.records[q.id]?.latestCorrect)||mCount===5;const isStarred=state.bookmarks.includes(id);const hashParams=new URLSearchParams(location.hash.split('?')[1]||'');const returnCap=hashParams.get('return')==='cap';const capPaper=hashParams.get('paper');const capQ=hashParams.get('q');const returnBannerHtml=returnCap&&capPaper?`<div class="cap-return-banner"><div class="cap-return-banner-text"><span class="cap-return-badge">歷屆會考真題研讀模式</span><p>您正從 <strong>${escape(capPaper)} 第 ${escape(capQ||'1')} 題</strong> 進入本課加強觀念。弄懂題眼與解題鏈後，隨時返回繼續挑戰！</p></div><a class="button small" href="#/cap-exam/${escape(capPaper)}?mode=practice&q=${escape(capQ||'1')}">🔙 返回會考第 ${escape(capQ||'1')} 題作答 →</a></div>`:'';$('#main').innerHTML=`<article class="lesson">${returnBannerHtml}<div class="lesson-header-nav"><a class="breadcrumb" href="#/subject/${s.id}">← ${s.name}學習路徑</a><div class="lesson-seq-nav"><button id="bookmark-btn" class="button small ghost star-btn ${isStarred?'starred':''}" title="收藏此單元">${isStarred?'★ 已收藏':'☆ 收藏單元'}</button>${prevUnit?`<a class="button small ghost" href="#/lesson/${prevUnit.id}" title="${escape(prevUnit.title)}">← 上一課</a>`:`<span class="button small ghost disabled">← 上一課</span>`}<span class="lesson-progress-badge">第 ${currIdx+1} / ${subjectUnits.length} 課</span>${nextUnit?`<a class="button small ghost" href="#/lesson/${nextUnit.id}" title="${escape(nextUnit.title)}">下一課 →</a>`:`<span class="button small ghost disabled">下一課 →</span>`}</div></div><div class="row"><span class="tag accent">${u.grade} 年級・${u.term===1?'上':'下'}學期建議主題</span>${isMastered?'<span class="tag success">✓ 本課已精熟 (滿星/答對)</span>':(isRead?'<span class="tag">✓ 已閱讀</span>':'<span class="subtle">未學習</span>')}<span class="mastery-score-pill" style="margin-left:auto;">⭐ 精熟指標 ${mCount}/5</span></div><div class="lesson-title-illustrated">${getSubjectIconSVG(u.subject, 52)}<div><h1>${u.title}</h1><p class="intro muted">${u.concept.split('。')[0]}。</p></div></div><div class="lesson-mastery-bar-wrap" title="本課掌握度"><div class="lesson-mastery-bar-fill" style="width:${Math.max(isMastered?100:(state.notes[id]?.trim()?70:(isRead?35:5)), mCount*20)}%;"></div></div><div class="row lesson-quick-toolbar"><span class="subtle">約 ${u.minutes} 分鐘 · 三引擎認知學習路徑</span><a class="button small" href="./quest/#unit/${u.id}" title="進入此單元的五關遊戲化闖關挑戰">🎮 本課闖關</a><button class="button small secondary" id="speak-concept-btn" title="語音朗讀核心觀念與破題要訣">🔊 朗讀</button><button class="button small secondary" id="print-lesson">列印筆記</button></div><div class="landscape-studio-entry-banner te-slim-studio-bar"><div class="studio-entry-info"><span class="studio-badge">🖥️ 三欄研經工作台</span><small class="muted">左側技能樹 · 中央講義 · 右側隨堂草稿紙與驗收</small></div><button class="button small studio-launch-btn" id="launch-studio-btn" type="button" title="進入橫式全螢幕工作台 (快捷鍵: F)">⛶ 橫式全螢幕 <kbd>F</kbd></button></div>${renderLessonCognitiveModeBar(state.lessonMode||'full')}<nav class="lesson-journey-nav" aria-label="三引擎學習階梯快速導覽"><a href="#step-first-principles" class="journey-chip active" data-anchor="step-first-principles"><span>⚡</span> M1 公理×前測</a><a href="#step-ultralearning" class="journey-chip" data-anchor="step-ultralearning"><span>🧭</span> 元學習三欄</a><a href="#step-unit-wonder" class="journey-chip" data-anchor="step-unit-wonder"><span>✨</span> 趣味啟發</a><a href="#step-understand" class="journey-chip" data-anchor="step-understand"><span>01</span> 觀念錨定</a><a href="#step-exegesis" class="journey-chip" data-anchor="step-exegesis"><span>📋</span> 研經板書</a><a href="#step-diagram" class="journey-chip" data-anchor="step-diagram"><span>02</span> 圖解對照</a><a href="#step-publishers" class="journey-chip" data-anchor="step-publishers"><span>📚</span> 版本對照</a><a href="#step-solve" class="journey-chip" data-anchor="step-solve"><span>03</span> 思維鏈示範</a><a href="#step-ultra-do" class="journey-chip" data-anchor="step-ultra-do"><span>⚡</span> 補全與回想</a><a href="#step-drill-lab" class="journey-chip" data-anchor="step-drill-lab"><span>🔬</span> 5大瓶頸鑽研</a><a href="#step-kp-playground" class="journey-chip" data-anchor="step-kp-playground"><span>🎮</span> 知識點闖關</a><a href="#step-realworld" class="journey-chip" data-anchor="step-realworld"><span>🌍</span> 學以致用</a><a href="#step-mastery-2026" class="journey-chip" data-anchor="step-mastery-2026"><span>🚀</span> 滿分攻略艙</a><a href="#step-prep-mastery-2026" class="journey-chip" data-anchor="step-prep-mastery-2026"><span>🎓</span> 分級例題</a><a href="#step-deep-tutor-2026" class="journey-chip" data-anchor="step-deep-tutor-2026"><span>🧑‍🏫</span> 家教精讀</a><a href="#step-tve-periodic" class="journey-chip" data-anchor="step-tve-periodic"><span>🏆</span> 段考×會考</a><a href="#step-exam-types" class="journey-chip" data-anchor="step-exam-types"><span>🎯</span> 會考演練</a><a href="#step-exam-drills" class="journey-chip" data-anchor="step-exam-drills"><span aria-hidden="true">✎</span> 章末實戰</a><a href="#step-pitfall" class="journey-chip" data-anchor="step-pitfall"><span>04</span> 遙測避坑</a><a href="#step-practice" class="journey-chip" data-anchor="step-practice"><span>05</span> 費曼追問驗收</a><a href="#step-knowledge-mesh" class="journey-chip" data-anchor="step-knowledge-mesh"><span>🌐</span> 跨科網絡</a></nav>${renderLessonFirstPrinciplesTop(u,state)}${renderLessonUltralearningTop(u,state)}${renderLessonBoundary(u)}${renderUnitWonderSection(u)}<section class="lesson-step" id="step-understand"><div class="step-label">STAGE 01 / UNDERSTAND (SEE)</div><h2>觀念精講與核心直覺</h2><div class="concept-anchor-box"><div class="concept-anchor-header"><span class="anchor-badge">🎯 核心概念錨定</span><span class="subtle">建立本質直覺 · 拒絕死記公式</span></div><p class="concept">${escape(u.concept)}</p><div class="lesson-takeaway-card"><div class="takeaway-header"><span class="takeaway-icon">⚡</span><strong>核心考點速記金句 · 記憶錨定</strong></div><p class="takeaway-concept"><strong>🎯 破題題眼：</strong>${escape(u.concept.split('。')[0])}。</p>${u.pitfall?`<p class="takeaway-pitfall"><strong>⚠️ 避坑防呆：</strong>${escape(u.pitfall.split('。')[0])}。</p>`:''}</div>${renderConceptVisualMap(u)}${renderExamRadarIntel(u)}${renderUnitStageTables(u)}<div class="concept-anchor-footer"><span class="tip-icon">💡</span><div class="tip-text"><strong>理解心法：</strong>試著用腦海中的圖像或日常生活體驗來體會這段話的意義。</div></div></div></section>${renderExegesisBoard(u)}<section class="lesson-step" id="step-diagram"><div class="step-label">STAGE 02 / SCHEMAS &amp; CONTRAST (SEE)</div><h2>結構圖解與對照辨析</h2>${getDiagram(u)}${renderTeaching(u)}${renderLessonDeepening(u)}${renderSupplement(u)}${renderLearningGuide(u)}</section>${renderPublisherMatrixSection(u)}<section class="lesson-step" id="step-solve"><div class="step-label">STAGE 03 / WORKED EXAMPLE &amp; THINKING CHAIN (DO)</div><h2>典範例題與解題思維鏈</h2><p class="muted">學會「看穿題眼」，把抽象觀念落地為一步步解題思維。</p><div class="example-card"><div class="example-card-header"><span class="example-badge">【經典題型破題直擊】</span><span class="subtle">快速示範思路</span></div><div class="example-content">${escape(u.example)}</div></div>${renderThinkingFlowChart(u)}${renderWorkedCase(u)}</section>${renderLessonUltralearningDo(u,state)}${renderLessonDrillLab(u,state)}${renderUnitKnowledgePlayground(u)}${renderLessonRealWorldStudio(u,state)}${renderMasteryUpgradeSection(u)}${renderPrepMasterySection(u)}${renderDeepTutorSection(u)}${renderLessonTvePeriodicSection(u)}${renderExamTypeAndExample(u)}${renderExamDrills(u,{practical})}<section class="lesson-step" id="step-pitfall"><div class="step-label">STAGE 04 / MISCONCEPTIONS &amp; TELEMETRY (FEEDBACK)</div><h2>易錯迷思避坑指南</h2><div class="misconception-card"><div class="misconception-header"><span class="misconception-icon">⚠️</span><strong>考場易錯盲點（避坑雷達）</strong></div><div class="misconception-body">${escape(u.pitfall)}</div><div class="misconception-tip"><strong>🛡️ 防禦思維：</strong>審題時看到關鍵字，務必提醒自己確認限制條件，不跳步妄下斷語。</div></div>${renderMisconceptionDefenseTable(u)}</section><section class="lesson-step" id="step-practice"><div class="step-label">STAGE 05 / FEYNMAN INTUITION &amp; ACTIVE RECALL (M6)</div><h2>${practical?'動手做，留下學習證據':'費曼輸出：換你解釋給自己聽'}</h2>${renderConceptQuickCheck(u)}<div class="task-prompt">${escape(u.task)}</div>${renderFeynmanCycleChart(u)}${renderConceptMasteryChecklist(u,mChecks)}<div class="feynman-toolbar"><div class="feynman-title"><span>🧠 費曼筆記鷹架（點擊範本快速導入思考架構）：</span></div><div class="feynman-templates" role="group" aria-label="費曼筆記範本"><button type="button" class="feynman-btn" data-feynman="plain">🍎 白話說觀念</button><button type="button" class="feynman-btn" data-feynman="steps">📐 解題思維路徑</button><button type="button" class="feynman-btn" data-feynman="pitfall">🛡️ 專屬避坑手記</button><button type="button" class="feynman-btn ghost" data-feynman="clear" title="清空筆記重寫">↺ 重設</button><button type="button" class="feynman-btn ghost" id="copy-note-btn" title="複製筆記到剪貼簿">📋 複製筆記</button></div></div><label for="lesson-note">我的推理、作品說明或自學筆記</label><textarea id="lesson-note" placeholder="用自己的話寫下方法、理由與發現。點選上方範本可帶入引導問題。內容自動儲存於本機。">${escape(state.notes[id]||'')}</textarea><div class="note-meta-row"><span class="subtle" id="note-status">輸入後自動儲存於本機。</span><span class="subtle" id="note-count">${(state.notes[id]||'').length} 字</span></div>${renderLessonFeynmanSocratic(u,state)}<h3>學習自評檢核（主動回想指標）</h3>${(practical?['我完成了實作任務，並能清楚說明操作與觀察過程。','我能以具體數據、圖形或作品支持自己的論點。','我根據反饋或檢驗結果做了至少一項具體修正。']:['我能不看講義，用自己的話向他人說明這個核心概念。','我能掌握解題推導步驟，並主動避開常見易錯迷思。','我能舉出一個生活中的應用情境或例證進行檢驗。']).map((text,i)=>`<label class="check"><input type="checkbox" data-rubric="${i}" ${evidence[i]?'checked':''}><span>${text}</span></label>`).join('')}<p class="notice">${practical?'請邀請教師或同儕給予具體回饋。勾選是自我紀錄，並非技能認證。':'主動回想能活化大腦長期記憶，完成檢核後即可進行觀念驗收。'}</p><div class="actions"><button id="mark-read" class="button secondary">${isRead?'✓ 已標記閱讀':'標記已閱讀'}</button><button id="lesson-practice" class="button">觀念驗收 · 2 題立即作答 →</button></div></section>${renderKnowledgeMesh(u)}${lessonResources(u)}<section class="lesson-step"><div class="step-label">STAGE 06 / CURRICULUM &amp; NEXT</div><h2>延伸探索與下個主題</h2><p class="notice">學習方向參照 <a class="source-link" href="${source.url}" target="_blank" rel="noopener">${source.name} ↗</a>。本站以主題重組核心概念；兩題驗收不代表完整掌握。本土語文、口說、藝術、體育與實作仍須搭配教師回饋，並非逐條課綱指標的完整教材。</p>${getLabsForUnit(u).length?`<p><a class="button ghost" href="#/labs?lab=${getLabsForUnit(u)[0].id}">🧪 前往本課互動實驗室：${escape(getLabsForUnit(u)[0].title)} →</a></p>`:''}<div class="lesson-bottom-nav">${prevUnit?`<a class="button secondary" href="#/lesson/${prevUnit.id}">← 上一單元：${escape(prevUnit.title)}</a>`:'<span></span>'}${nextUnit?`<a class="button" href="#/lesson/${nextUnit.id}">下一單元：${escape(nextUnit.title)} →</a>`:`<a class="button" href="#/subject/${s.id}">返回 ${s.name} 章節總覽 →</a>`}</div></section></article>`;$('#print-lesson').onclick=()=>window.print();if($('#launch-studio-btn'))$('#launch-studio-btn').onclick=()=>openLandscapeStudio(id);
  if($('#speak-concept-btn'))$('#speak-concept-btn').onclick=()=>readConceptAloud(u.title+'。核心概念：'+u.concept+'。典範思路：'+u.example,'zh-TW');
  if($('#copy-note-btn'))$('#copy-note-btn').onclick=()=>{
    const txt=$('#lesson-note')?.value||'';
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(()=>{toast('📋 筆記已成功複製到剪貼簿！');}).catch(()=>toast('複製失敗，請手動選取複製'));
    }else{
      toast('瀏覽器不支援自動複製，請手動複製文字');
    }
  };
  $$('.quick-check-btn').forEach(btn=>{
    btn.onclick=()=>{
      const res=btn.dataset.qcResult;
      const fb=$(`#qc-feedback-${u.id}`);
      if(!fb)return;
      $$('.quick-check-btn').forEach(b=>b.disabled=true);
      const isCorr=res==='correct';
      btn.style.borderColor=isCorr?'#378b4a':'#c94c34';
      btn.style.background=isCorr?'#eef8ee':'#fff3f0';
      fb.style.display='block';
      fb.className='quick-check-feedback '+(isCorr?'correct':'wrong');
      fb.innerHTML=isCorr?
        '<strong>✓ 本題答對。</strong> '+escape(u.questions[0].explanation):
        '<strong>請核對推理：</strong> '+escape(u.questions[0].explanation);
      if(isCorr)playChimeTone('success');
    };
  });
  $$('[data-mastery-check]').forEach(cb=>{
    cb.onchange=()=>{
      const idx=Number(cb.dataset.masteryCheck);
      if(!state.masteryChecklist[id])state.masteryChecklist[id]=[false,false,false,false,false];
      state.masteryChecklist[id][idx]=cb.checked;
      activity();save();updateTopbarHabits();
      if(cb.checked){playChimeTone('success');toast(`⭐「${escape(u.title)}」精熟指標 +1！獲得 +5 XP！`);}
      if(state.masteryChecklist[id].every(Boolean)&&cb.checked){toast(`🌟 恭喜達成「${escape(u.title)}」五星全方位精熟！+50 XP 學習能量！`);}
      lesson(id);
    };
  });
  $('#bookmark-btn').onclick=()=>{toggleBookmark(id);lesson(id)};$('#lesson-note').oninput=e=>{state.notes[id]=e.target.value;save();$('#note-status').textContent=storageOK?'已儲存於本機':'儲存受限，請先複製文字備份';$('#note-count').textContent=e.target.value.length+' 字'};$$('[data-feynman]').forEach(btn=>{btn.onclick=()=>{const type=btn.dataset.feynman;const noteEl=$('#lesson-note');if(!noteEl)return;if(type==='clear'){if(confirm('確定清空目前的筆記嗎？')){noteEl.value='';state.notes[id]='';save();$('#note-status').textContent='筆記已重設';$('#note-count').textContent='0 字';}return;}const tpl=feynmanTemplates[type];if(tpl){if(!noteEl.value.trim()){noteEl.value=tpl;}else{noteEl.value=noteEl.value.trim()+'\n\n'+tpl;}state.notes[id]=noteEl.value;activity();save();$('#note-status').textContent='已載入費曼思維範本';$('#note-count').textContent=noteEl.value.length+' 字';noteEl.focus();}}});$$('.journey-chip').forEach(chip=>{chip.onclick=e=>{e.preventDefault();const targetId=chip.dataset.anchor;const targetEl=document.getElementById(targetId);if(targetEl){if(!targetEl.getClientRects().length)$('[data-ultra-mode=full]')?.click();targetEl.setAttribute('tabindex','-1');targetEl.focus({preventScroll:true});targetEl.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});$$('.journey-chip').forEach(c=>c.classList.remove('active'));chip.classList.add('active');}}});$$('[data-rubric]').forEach(c=>c.onchange=()=>{state.portfolio[id]={...state.portfolio[id],[c.dataset.rubric]:c.checked};activity();save()});$('#mark-read').onclick=()=>{if(!state.read.includes(id)){state.read.push(id);activity();save()}$('#mark-read').textContent='✓ 已標記閱讀';toast('已記錄閱讀；完成練習後再確認是否能獨立運用。')};$('#lesson-practice').onclick=()=>start(u.questions,{title:u.title+'・觀念驗收',count:2});renderLessonCapSection(id,$('.lesson')||$('#main'));wireKpInteractions($('.lesson')||document);wireExamPractice($('.lesson')||$('#main'));wireExamDrills($('.lesson')||$('#main'));wireMasteryUpgradeSection($('.lesson')||$('#main'),u,{save,activity,toast,playChimeTone});wirePrepMasterySection($('.lesson')||$('#main'),u,{activity,playChimeTone});wireDeepTutorSection($('.lesson')||$('#main'),u,{activity,playChimeTone});wireLessonTvePeriodicSection($('.lesson')||$('#main'),u,{save,activity,toast,playChimeTone});wireUnitJoyfulInteractions($('.lesson')||$('#main'),u);wireLessonUltralearningSuite($('.lesson')||$('#main'),u,state,{save,activity,toast,playChimeTone});wireLessonThreeEngine($('.lesson')||$('#main'),u,state,units,allQuestions,{save,activity,toast,playChimeTone});wireLessonRealWorldStudio($('.lesson')||$('#main'),u,state,{save,activity,toast,playChimeTone});
  if('IntersectionObserver' in window){
    const spyObs=new IntersectionObserver((entries)=>{
      entries.forEach(ent=>{
        if(ent.isIntersecting){
          const sid=ent.target.id;
          $$('.journey-chip').forEach(ch=>ch.classList.toggle('active',ch.dataset.anchor===sid));
        }
      });
    },{rootMargin:'-15% 0px -65% 0px',threshold:0});
    ['step-first-principles','step-ultralearning','step-unit-wonder','step-understand','step-exegesis','step-diagram','step-publishers','step-solve','step-ultra-do','step-drill-lab','step-kp-playground','step-realworld','step-mastery-2026','step-prep-mastery-2026','step-deep-tutor-2026','step-tve-periodic','step-exam-types','step-exam-drills','step-pitfall','step-practice','step-knowledge-mesh'].forEach(sid=>{
      const el=document.getElementById(sid);
      if(el)spyObs.observe(el);
    });
  }
}
async function ask(title,body,confirmText='確認'){return new Promise(resolve=>{const d=document.createElement('dialog');d.innerHTML=`<form method="dialog"><h2>${escape(title)}</h2><p>${escape(body)}</p><div class="actions"><button value="cancel" class="button secondary">返回</button><button value="yes" class="button">${escape(confirmText)}</button></div></form>`;document.body.append(d);d.addEventListener('close',()=>{const yes=d.returnValue==='yes';d.remove();resolve(yes)},{once:true});d.showModal()})}
async function start(pool,config){if(!pool.length){toast('這個範圍沒有題目，請調整年級或科目。');return}if(state.active&&!state.active.submitted&&!await ask('取代尚未完成的練習？','開始新練習會移除目前這份尚未交卷的作答。','開始新練習'))return;state.active=makeSession(pool,config);save();location.hash='#/quiz';if(lastRoute==='/quiz')render()}
let searchActiveTab='all',searchSelectedIdx=0,currentSearchResults=[];
function highlightText(text,kw){if(!kw)return escape(text);const reg=new RegExp(`(${escape(kw).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})`,'gi');return escape(text).replace(reg,'<mark>$1</mark>')}
function openSearch(){const m=$('#search-modal');if(!m)return;m.removeAttribute('hidden');const inp=$('#search-input');if(inp){inp.value='';inp.focus()}searchActiveTab='all';searchSelectedIdx=0;$$('.search-tab').forEach(t=>t.classList.toggle('active',t.dataset.tab==='all'));performSearch('')}
function closeSearch(){const m=$('#search-modal');if(m)m.setAttribute('hidden','')}
function performSearch(rawKw){const kw=rawKw.trim().toLowerCase(),resContainer=$('#search-results');if(!resContainer)return;if(!kw){$('#search-count-all').textContent='0';$('#search-count-lessons').textContent='0';$('#search-count-quizzes').textContent='0';resContainer.innerHTML='<div class="search-empty">請輸入關鍵字搜尋，例如：光合作用、一次方程式、氧化還原、現在完成式、會考、段考...</div>';currentSearchResults=[];return}const hubHints=[{kws:['三引擎','第一性原理','白痴指數','馬斯克','八角','octalysis','白帽','黑帽','費曼','心流','並行','prompt','安全邊際','課綱減法','時間切片','蘇格拉底','全科學程'],title:'國中三引擎學習總部｜超速學習 × 馬斯克第一性原理 × 八角框架',badge:'三引擎 OS',snippet:'專為國中 8 領域 21 科 188 單元打造：整合六大核心模組（課綱減法/心流並行/直接實戰/5大瓶頸鑽研/SN8遙測SRS/費曼與A/B實驗）與個人化 AI Prompt 工坊！',target:'#/three-engine',action:'開啟三引擎總部 →'},{kws:['會考頂標','5a++','5a','會考積分','36分','基北區','會考總部','段考總部','會考段考','精熟','連擊','闖關'],title:'會考頂標（5A++）× 段考期中期末全制霸總部｜17 次段考＋36 分試算＋連擊闖關',badge:'會考×段考',snippet:'完整對接國中 108 課綱至國中教育會考五科 5A++ 與寫作 6 級分，內建 17 次段考範圍導航、會考 36 分試算器與遊戲化連擊闖關賽！',target:'#/cap-hub',action:'前往會考×段考總部 →'},{kws:['段考','期中考','期末考','第一次段考','第二次段考','第三次段考'],title:'國中三年各科 · 17 次段考（期中／期末）知識點預備講義',badge:'段考講義',snippet:'涵蓋七上至九下共 85 份康軒／翰林／南一交叉比對重點講義、考前檢核與一鍵列印。',target:'#/periodic-exams',action:'開啟段考講義 →'},{kws:['家教','精讀','蘇格拉底','迷思反駁','鷹架','決策樹','素養長題組','錯解診所'],title:'全站 188 課「一對一深度精讀家教艙 × 找錯示範診所」',badge:'深度家教',snippet:'每單元配備 5 輪師生對話精講、3 組迷思反駁實驗室、三階鷹架實戰、考場決策樹、臺灣真實情境素養長題組與全科找錯診所！',target:'#/courses',action:'選擇單元進入 →'},{kws:['學以致用','應用','生活','職涯','決策','實驗室'],title:'知行學以致用館｜6 大生活場景 × 17 座互動實驗室',badge:'學以致用',snippet:'從省錢理財、科技演算法、畢氏幾何、板塊防災、修辭辨析到公民權益，把國中 188 單元真正用進真實世界！',target:'#/apply',action:'前往學以致用館 →'},{kws:['超學習','ultralearning','頂標','交錯','甜蜜點','盲測','問題本'],title:'知行超學習總部｜國中全科 188 單元 ➔ 會考 5A++ 指揮中心',badge:'超學習 OS',snippet:'整合 Scott H. Young 雙書核心：85% 甜蜜點雷達、無提示交錯盲測、最弱瓶頸特訓與會考七大軌道 5A++ 頂標藍圖。',target:'#/ultralearning',action:'開啟超學習總部 →'},{kws:['寫作','作文','會考寫作','六級分'],title:'國中教育會考寫作測驗（50 分鐘練習與四向度修訂）',badge:'會考寫作',snippet:'原創會考命題寫作、50 分鐘計時草稿區與立意取材／結構組織／遣詞造句／錯別字四向度自評檢核。',target:'#/writing',action:'進入寫作練習 →'}];const capHints=[{kws:['會考','歷屆','國中會考','cap','基測','真題'],title:'近七年國中教育會考全科歷屆題庫與全真模考',badge:'會考總覽',snippet:'收錄 109~115 年全科共 41 卷、1,674 道試題原圖、標準答案、官方大數據與 108 課綱對齊精解。',target:'#/pastpapers',action:'前往會考題庫 →'},{kws:['會考數學','會考數'],title:'會考 數學科 109~115 歷屆試題與模考',badge:'會考 · 數學',snippet:'七年 189 題數學真題，含 14 題非選題評分規準、題圖與 108 課綱對齊解說。',target:'#/pastpapers',action:'查看會考數學 →'},{kws:['會考英文','會考英語','英讀'],title:'會考 英語（閱讀） 109~115 歷屆試題與模考',badge:'會考 · 英讀',snippet:'七年 298 題閱讀理解與題組真題、高解析題圖與思維鏈解說。',target:'#/pastpapers',action:'查看會考英讀 →'},{kws:['會考國文','會考國語'],title:'會考 國語文 109~115 歷屆試題與模考',badge:'會考 · 國文',snippet:'七年 300 題白話文言、長篇題組閱讀、選項診斷與課綱單元對接。',target:'#/pastpapers',action:'查看會考國文 →'},{kws:['會考自然','會考理化','會考生物','會考地科'],title:'會考 自然科 109~115 歷屆試題與模考',badge:'會考 · 自然',snippet:'七年 362 題實驗圖、電路圖、化學式、跨領域題組與詳解。',target:'#/pastpapers',action:'查看會考自然 →'},{kws:['會考社會','會考歷史','會考地理','會考公民'],title:'會考 社會科 109~115 歷屆試題與模考',badge:'會考 · 社會',snippet:'七年 399 題地圖判讀、圖表史料題組與課綱單元對接。',target:'#/pastpapers',action:'查看會考社會 →'},{kws:['英聽','聽力','會考聽力'],title:'會考 英語聽力 110~115 歷屆官方原音題庫',badge:'會考 · 英聽',snippet:'126 題官方原音 MP3 播放、錄音稿對照、選項辨析與答對率分析。',target:'#/pastpapers',action:'查看會考英聽 →'}];const matchedExam=[...hubHints,...capHints].filter(h=>h.kws.some(k=>kw.includes(k)||k.includes(kw))).map(h=>({type:'lesson',id:h.target,title:h.title,badge:h.badge,snippet:h.snippet,target:h.target,action:h.action}));const matchedUnits=units.filter(u=>{const s=subjectById[u.subject];return [u.title,u.concept,u.example,u.pitfall,u.task,...workedSearchText(u),s?.name,s?.domain].some(t=>t&&t.toLowerCase().includes(kw))}).map(u=>({type:'lesson',id:u.id,title:u.title,badge:(subjectById[u.subject]?.name||'')+' · '+u.grade+'年級',snippet:u.concept.split('。')[0]+'。',target:'#/lesson/'+u.id,action:'前往單元 →'}));const matchedQuizzes=allQuestions.filter(q=>{const s=subjectById[q.subject];return [q.prompt,q.explanation,q.hint,...q.options,s?.name].some(t=>t&&t.toLowerCase().includes(kw))}).map(q=>({type:'quiz',id:q.id,title:q.prompt.slice(0,60)+(q.prompt.length>60?'…':''),badge:(subjectById[q.subject]?.name||'')+' · 檢測題',snippet:q.explanation.slice(0,85)+(q.explanation.length>85?'…':''),target:'#/lesson/'+q.unitId,action:'查看觀念 →'}));$('#search-count-all').textContent=matchedExam.length+matchedUnits.length+matchedQuizzes.length;$('#search-count-lessons').textContent=matchedExam.length+matchedUnits.length;$('#search-count-quizzes').textContent=matchedQuizzes.length;let pool=[];if(searchActiveTab==='all')pool=[...matchedExam,...matchedUnits,...matchedQuizzes];else if(searchActiveTab==='lessons')pool=[...matchedExam,...matchedUnits];else if(searchActiveTab==='quizzes')pool=matchedQuizzes;currentSearchResults=pool.slice(0,50);searchSelectedIdx=0;if(!currentSearchResults.length){resContainer.innerHTML=`<div class="search-empty">找不到符合「${escape(rawKw)}」的單元或題目，請嘗試其他關鍵字。</div>`;return}resContainer.innerHTML=currentSearchResults.map((it,idx)=>`<div class="search-item ${idx===0?'selected':''}" data-search-idx="${idx}" data-target="${it.target}" role="option" aria-selected="${idx===0}"><span class="search-item-badge ${it.type==='quiz'?'quiz':''}">${escape(it.badge)}</span><div class="search-item-content"><div class="search-item-title">${highlightText(it.title,rawKw)}</div><div class="search-item-snippet">${highlightText(it.snippet,rawKw)}</div></div><span class="search-item-action">${it.action}</span></div>`).join('');$$('.search-item').forEach(el=>{el.onclick=()=>{closeSearch();location.hash=el.dataset.target;if(lastRoute===el.dataset.target.slice(1))render()}})}
function updateSearchSelection(){$$('.search-item').forEach((el,idx)=>{const isSel=idx===searchSelectedIdx;el.classList.toggle('selected',isSel);el.setAttribute('aria-selected',String(isSel));if(isSel)el.scrollIntoView({block:'nearest'})})}
$('#grade').onchange=e=>{state.grade=e.target.value;semester='all';save();render()};
if($('#search-btn'))$('#search-btn').onclick=openSearch;
if($('#search-close'))$('#search-close').onclick=closeSearch;
if($('#search-backdrop'))$('#search-backdrop').onclick=closeSearch;
if($('#search-input'))$('#search-input').oninput=e=>performSearch(e.target.value);
const readingTools = $('#reading-tools');
let readingToolsDialogClose;
function restoreReadingToolsFocus(dialogClose) {
  if (readingToolsDialogClose !== dialogClose) return;
  readingToolsDialogClose = null;
  readingTools.querySelector('summary').focus();
}
readingTools?.addEventListener('click', event => {
  const opener = event.target.closest('#shortcuts-btn, #pomodoro-btn, #streak-topbar-btn, #level-topbar-btn');
  if (!opener) return;
  const closeId = {'shortcuts-btn': 'shortcuts-close', 'pomodoro-btn': 'pomodoro-close',
    'streak-topbar-btn': 'habit-close', 'level-topbar-btn': 'habit-close'}[opener.id];
  readingToolsDialogClose = $('#' + closeId);
  readingTools.open = false;
  readingToolsDialogClose?.focus();
});
readingTools?.addEventListener('keydown', event => {
  if (event.key === 'Escape' && readingTools.open) {
    event.stopPropagation();
    readingTools.open = false;
    readingTools.querySelector('summary').focus();
  }
});
document.addEventListener('click', event => {
  if (readingTools?.open && !readingTools.contains(event.target)) readingTools.open = false;
});
$$('.search-tab').forEach(b=>b.onclick=()=>{searchActiveTab=b.dataset.tab;$$('.search-tab').forEach(x=>x.classList.toggle('active',x===b));performSearch($('#search-input')?.value||'')});if($('#theme-btn'))$('#theme-btn').onclick=cycleTheme;if($('#font-dec-btn'))$('#font-dec-btn').onclick=()=>adjustFontSize(-1);if($('#font-inc-btn'))$('#font-inc-btn').onclick=()=>adjustFontSize(1);if($('#mobile-menu-btn'))$('#mobile-menu-btn').onclick=toggleMobileDrawer;if($('#bottom-menu-btn'))$('#bottom-menu-btn').onclick=toggleMobileDrawer;if($('#mobile-drawer-backdrop'))$('#mobile-drawer-backdrop').onclick=closeMobileDrawer;$$('.sidebar a').forEach(a=>a.addEventListener('click',closeMobileDrawer));function openShortcuts(){const m=$('#shortcuts-modal');if(m)m.removeAttribute('hidden')};function closeShortcuts(){const m=$('#shortcuts-modal');if(m)m.setAttribute('hidden','');restoreReadingToolsFocus($('#shortcuts-close'))};function toggleShortcuts(){const m=$('#shortcuts-modal');if(m&&!m.hasAttribute('hidden'))closeShortcuts();else openShortcuts()};if($('#kp-zoom-close'))$('#kp-zoom-close').onclick=()=>{const m=$('#kp-zoom-modal');if(m){if(typeof m.close==='function')m.close();else m.removeAttribute('open');}};if($('#kp-zoom-modal'))$('#kp-zoom-modal').onclick=(e)=>{const m=$('#kp-zoom-modal');if(e.target===m){if(typeof m.close==='function')m.close();else m.removeAttribute('open');}};if($('#shortcuts-btn'))$('#shortcuts-btn').onclick=openShortcuts;if($('#shortcuts-close'))$('#shortcuts-close').onclick=closeShortcuts;if($('#shortcuts-backdrop'))$('#shortcuts-backdrop').onclick=closeShortcuts;if($('#shortcuts-ok'))$('#shortcuts-ok').onclick=closeShortcuts;
if($('#pomodoro-btn'))$('#pomodoro-btn').onclick=openPomodoroModal;
if($('#pomodoro-close'))$('#pomodoro-close').onclick=closePomodoroModal;
if($('#pomodoro-backdrop'))$('#pomodoro-backdrop').onclick=closePomodoroModal;
if($('#pomodoro-start-btn'))$('#pomodoro-start-btn').onclick=startPomodoro;
if($('#pomodoro-5min-btn'))$('#pomodoro-5min-btn').onclick=()=>resetPomodoro(5,'focus');
if($('#pomodoro-reset-btn'))$('#pomodoro-reset-btn').onclick=()=>resetPomodoro(25,'focus');
if($('#pomodoro-50min-btn'))$('#pomodoro-50min-btn').onclick=()=>resetPomodoro(50,'focus');
if($('#pomodoro-rest-btn'))$('#pomodoro-rest-btn').onclick=()=>resetPomodoro(5,'rest');
if($('#streak-topbar-btn'))$('#streak-topbar-btn').onclick=openHabitModal;
if($('#level-topbar-btn'))$('#level-topbar-btn').onclick=openHabitModal;
if($('#habit-close'))$('#habit-close').onclick=closeHabitModal;
if($('#habit-backdrop'))$('#habit-backdrop').onclick=closeHabitModal;
if($('#studio-close-btn'))$('#studio-close-btn').onclick=closeLandscapeStudio;
if($('#studio-collapse-btn'))$('#studio-collapse-btn').onclick=()=>{const sb=$('#studio-sidebar');if(sb){sb.classList.toggle('collapsed');$('#studio-collapse-btn').textContent=sb.classList.contains('collapsed')?'▶':'◀';}};
if($('#studio-speak-btn'))$('#studio-speak-btn').onclick=()=>{if(currentStudioUnitId&&unitById[currentStudioUnitId]){const u=unitById[currentStudioUnitId];readConceptAloud(u.title+'。核心觀念：'+u.concept+'。解題思維：'+u.example,'zh-TW');}};
if($('#studio-theme-btn'))$('#studio-theme-btn').onclick=cycleTheme;
if($('#studio-streak-btn'))$('#studio-streak-btn').onclick=openHabitModal;
if($('#studio-level-btn'))$('#studio-level-btn').onclick=openHabitModal;

if($('#back-to-top-btn'))$('#back-to-top-btn').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});window.addEventListener('scroll',()=>{const s=document.documentElement.scrollTop||document.body.scrollTop,h=(document.documentElement.scrollHeight||document.body.scrollHeight)-document.documentElement.clientHeight,p=h>0?(s/h)*100:0,b=$('#reading-progress'),t=$('#back-to-top-btn');if(b)b.style.width=Math.min(100,Math.max(0,p))+'%';if(t)t.classList.toggle('visible',s>320)},{passive:true});if('serviceWorker' in navigator&&location.protocol.startsWith('http')){window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{})})};
window.addEventListener('keydown',e=>{const isInput=['input','textarea','select'].includes(document.activeElement?.tagName?.toLowerCase());if(e.key==='Escape'){const sm=$('#shortcuts-modal');if(sm&&!sm.hasAttribute('hidden')){e.preventDefault();closeShortcuts();return}const modal=$('#search-modal');if(modal&&!modal.hasAttribute('hidden')){e.preventDefault();closeSearch();return}const pm=$('#pomodoro-modal');
if(pm&&!pm.hasAttribute('hidden')){e.preventDefault();closePomodoroModal();return;}
const hm=$('#habit-modal');if(hm&&!hm.hasAttribute('hidden')){e.preventDefault();closeHabitModal();return;}
if($('.sidebar')?.classList.contains('drawer-open')){e.preventDefault();closeMobileDrawer();return}}const modal=$('#search-modal'),isSearchOpen=modal&&!modal.hasAttribute('hidden');if(!isSearchOpen&&!isInput&&(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))){e.preventDefault();openSearch();return}if(isSearchOpen){if(e.key==='ArrowDown'){e.preventDefault();if(currentSearchResults.length>0){searchSelectedIdx=(searchSelectedIdx+1)%currentSearchResults.length;updateSearchSelection()}return}if(e.key==='ArrowUp'){e.preventDefault();if(currentSearchResults.length>0){searchSelectedIdx=(searchSelectedIdx-1+currentSearchResults.length)%currentSearchResults.length;updateSearchSelection()}return}if(e.key==='Enter'){if(currentSearchResults[searchSelectedIdx]){e.preventDefault();const target=currentSearchResults[searchSelectedIdx].target;closeSearch();location.hash=target;if(lastRoute===target.slice(1))render()}return}return}const shortcutsModal=$('#shortcuts-modal');if(shortcutsModal&&!shortcutsModal.hasAttribute('hidden')){if(e.key==='Enter'||e.key===' '){e.preventDefault();closeShortcuts();return}return}if(!isInput&&e.key==='?'){e.preventDefault();toggleShortcuts();return}
if(!isInput&&(e.key==='f'||e.key==='F')){const route=(location.hash.slice(1)||'/home').split('?')[0].split('/').filter(Boolean);if(route[0]==='lesson'&&route[1]){e.preventDefault();const studio=$('#landscape-studio');if(studio&&!studio.hasAttribute('hidden'))closeLandscapeStudio();else openLandscapeStudio(route[1]);return;}}
if(!isInput){const route=(location.hash.slice(1)||'/home').split('?')[0].split('/').filter(Boolean),path=route[0];if(path==='quiz'&&state.active){const s=state.active,id=s.ids[s.cursor],ordered=s.orders[id],optMap={'1':0,'2':1,'3':2,'4':3,'a':0,'b':1,'c':2,'d':3,'A':0,'B':1,'C':2,'D':3};if(optMap[e.key]!==undefined&&ordered&&ordered[optMap[e.key]]!==undefined){if(!(s.revealed[id]&&s.mode==='practice')){e.preventDefault();s.answers[id]=ordered[optMap[e.key]];save();quiz();return}}if(e.key==='Enter'||e.key===' '){const chk=$('#check');if(chk&&!chk.disabled){e.preventDefault();s.revealed[id]=true;save();quiz();return}const nxt=$('#next-q');if(nxt&&!nxt.disabled){e.preventDefault();stopAudio();s.cursor++;save();quiz();return}}if(e.key.toLowerCase()==='h'){const hnt=$('#hint');if(hnt&&!hnt.disabled){e.preventDefault();s.hints[id]=true;save();quiz();return}}if(e.key==='ArrowLeft'&&s.cursor>0){e.preventDefault();stopAudio();s.cursor--;save();quiz();return}if(e.key==='ArrowRight'&&s.cursor<s.ids.length-1){e.preventDefault();stopAudio();s.cursor++;save();quiz();return}}
if(path==='lesson'){const studio=$('#landscape-studio');if(studio&&!studio.hasAttribute('hidden')){if(e.key==='['){const subjectUnits=units.filter(x=>x.subject===unitById[currentStudioUnitId]?.subject);const currIdx=subjectUnits.findIndex(x=>x.id===currentStudioUnitId);if(currIdx>0)openLandscapeStudio(subjectUnits[currIdx-1].id);return;}if(e.key===']'){const subjectUnits=units.filter(x=>x.subject===unitById[currentStudioUnitId]?.subject);const currIdx=subjectUnits.findIndex(x=>x.id===currentStudioUnitId);if(currIdx<subjectUnits.length-1)openLandscapeStudio(subjectUnits[currIdx+1].id);return;}}}
if(path==='lesson'){const stages={'1':'step-understand','2':'step-diagram','3':'step-solve','4':'step-pitfall','5':'step-practice','6':'step-knowledge-mesh'};if(stages[e.key]){const el=document.getElementById(stages[e.key]);if(el){e.preventDefault();el.scrollIntoView({behavior:'smooth'});$$('.journey-chip').forEach(c=>c.classList.toggle('active',c.dataset.anchor===stages[e.key]));return}}if(e.key==='['){$('.lesson-seq-nav a[title*="上一課"]')?.click()}if(e.key===']'){$('.lesson-seq-nav a[title*="下一課"]')?.click()}}if(path==='review'&&reviewMode==='flashcard'){if(e.key===' '||e.key==='Enter'){const fl=$('#fc-flip');if(fl){e.preventDefault();fl.click();return}}}if(path==='cap-exam'){const capOptMap={'1':'A','2':'B','3':'C','4':'D','a':'A','b':'B','c':'C','d':'D','A':'A','B':'B','C':'C','D':'D'};if(capOptMap[e.key]){const btn=$(`.cap-opt-btn[data-letter="${capOptMap[e.key]}"]`);if(btn){e.preventDefault();btn.click();return}}if(e.key==='ArrowLeft'){const prev=$('#cap-prev-btn');if(prev&&!prev.disabled){e.preventDefault();prev.click();return}}if(e.key==='ArrowRight'){const next=$('#cap-next-btn');if(next&&!next.disabled){e.preventDefault();next.click();return}}if(e.key==='Enter'){const chk=$('#check-single-answer-btn');if(chk&&!chk.disabled){e.preventDefault();chk.click();return}const next=$('#cap-next-btn');if(next&&!next.disabled){e.preventDefault();next.click();return}}if(e.key.toLowerCase()==='m'){const mark=$('#mark-question-btn');if(mark){e.preventDefault();mark.click();return}}if(e.key.toLowerCase()==='z'){const modal=$('#img-modal-backdrop');if(modal&&modal.style.display==='flex'){e.preventDefault();modal.click();return}const img=$('.zoomable-img');if(img){e.preventDefault();img.click();return}}}}});
window.addEventListener('hashchange',()=>{render();$('#main').focus({preventScroll:true})});
window.addEventListener('pagehide',stopAudio);
applySettings();render();
if(!storageOK)toast('讀取本機紀錄失敗，已使用空白學習紀錄。');
if(document.modelContext?.registerTool){const lifecycle=new AbortController();for(const tool of [{name:'read_learning_overview',description:'Read device-local study counts without changing records.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute(input){if(!input||typeof input!=='object'||Object.keys(input).length)throw new Error('Expected an empty object');return {subjects:subjects.length,units:units.length,questions:allQuestions.length,read:state.read.length,practiced:Object.keys(state.records).length,due:due().length}}},{name:'open_learning_unit',description:'Navigate to a lesson. Does not mark it completed.',inputSchema:{type:'object',properties:{unitId:{type:'string'}},required:['unitId'],additionalProperties:false},annotations:{readOnlyHint:false},execute(input){if(!input||typeof input.unitId!=='string'||!unitById[input.unitId]||Object.keys(input).some(k=>k!=='unitId'))throw new Error('Unknown unitId');location.hash='#/lesson/'+input.unitId;render();return {unitId:input.unitId,title:unitById[input.unitId].title}}}]){try{Promise.resolve(document.modelContext.registerTool(tool,{signal:lifecycle.signal})).catch(()=>{})}catch{}}window.addEventListener('pagehide',()=>lifecycle.abort(),{once:true})}

// Keep the skip link from being interpreted as an application route.
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();document.querySelector('#main').focus();document.querySelector('#main').scrollIntoView();});

function workedSearchText(u){const c=workedCases[u.id],g=learningGuideFor(u);return [...(c?[c.teaching,c.problem,...c.steps,c.check]:[]),...g.strategies,...g.evidence,...g.rows.flat()]}
let printDetails=[];
window.addEventListener('beforeprint',()=>{printDetails=[...document.querySelectorAll('.case-solution:not([open])')];printDetails.forEach(el=>el.open=true)});
window.addEventListener('afterprint',()=>{printDetails.forEach(el=>el.open=false);printDetails=[]});
