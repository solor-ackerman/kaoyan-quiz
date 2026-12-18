"use strict";
/* 考研刷题：纯前端，数据存 localStorage。
   state = { records:[{qid,correct,at}], mistakes:{qid:{wrongCount,lastWrongAt, mastered}}, checkins:{'YYYY-MM-DD':['数学','408','英语','申论']}, customQuestions:[] } */
const STORE_KEY = "kaoyanQuiz.v1";
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

let state = load();
let bank = QUESTION_BANK.concat(state.customQuestions || []);
let quiz = null; // {list, idx, answers:[], instant, startedAt, timerId}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore */ }
  return { records: [], mistakes: {}, checkins: {}, customQuestions: [] };
}
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
function today() { return new Date().toISOString().slice(0, 10); }
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

/* ---------- 视图切换 ---------- */
function show(view) {
  $$(".view").forEach((v) => v.classList.add("hidden"));
  $("#view-" + view).classList.remove("hidden");
  $$(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  if (view === "mistakes") renderMistakes();
  if (view === "stats") renderStats();
  if (view === "home") renderHome();
  window.scrollTo(0, 0);
}
$$(".nav-btn").forEach((b) => b.addEventListener("click", () => show(b.dataset.view)));

/* ---------- 首页 ---------- */
function subjects() { return [...new Set(bank.map((q) => q.subject))]; }
function chapters(subject) { return [...new Set(bank.filter((q) => !subject || q.subject === subject).map((q) => q.chapter))]; }

function renderHome() {
  const selS = $("#sel-subject"), selC = $("#sel-chapter");
  const curS = selS.value, curC = selC.value;
  selS.innerHTML = '<option value="">全部科目</option>' + subjects().map((s) => `<option>${esc(s)}</option>`).join("");
  selS.value = subjects().includes(curS) ? curS : "";
  selC.innerHTML = '<option value="">全部章节</option>' + chapters(selS.value).map((c) => `<option>${esc(c)}</option>`).join("");
  selC.value = chapters(selS.value).includes(curC) ? curC : "";
  updateHint();
  renderCheckin();
  updateBadge();
}
function pool() {
  const s = $("#sel-subject").value, c = $("#sel-chapter").value, mode = $("#sel-mode").value;
  let list = bank.filter((q) => (!s || q.subject === s) && (!c || q.chapter === c));
  if (mode === "mistakes") list = list.filter((q) => state.mistakes[q.id] && !state.mistakes[q.id].mastered);
  return list;
}
function updateHint() {
  const n = pool().length;
  $("#home-hint").textContent = n ? `当前筛选共 ${n} 题。题库总计 ${bank.length} 题。` : "当前筛选没有题目，换个章节或先去刷出一些错题。";
  $("#btn-start").disabled = !n;
}
["sel-subject", "sel-chapter", "sel-mode", "sel-count"].forEach((id) =>
  $("#" + id).addEventListener("change", () => { if (id === "sel-subject") renderHome(); else updateHint(); }));

/* ---------- 打卡 ---------- */
const CHECKIN_ITEMS = ["数学", "408", "英语单词", "申论积累"];
function renderCheckin() {
  const done = state.checkins[today()] || [];
  $("#checkin-box").innerHTML =
    '<div class="checkin-row">' +
    CHECKIN_ITEMS.map((i) => `<button data-item="${i}" class="${done.includes(i) ? "on" : ""}">${done.includes(i) ? "✓ " : ""}${i}</button>`).join("") +
    "</div>" +
    `<p class="hint">连续打卡 ${streak()} 天（至少完成一项算一天）。点按钮切换今日完成状态。</p>`;
  $$("#checkin-box button").forEach((b) => b.addEventListener("click", () => {
    const d = today(); const arr = new Set(state.checkins[d] || []);
    arr.has(b.dataset.item) ? arr.delete(b.dataset.item) : arr.add(b.dataset.item);
    state.checkins[d] = [...arr]; save(); renderCheckin();
  }));
}
function streak() {
  let n = 0; const d = new Date();
  if (!(state.checkins[today()] || []).length) d.setDate(d.getDate() - 1);
  while ((state.checkins[d.toISOString().slice(0, 10)] || []).length) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ---------- 答题 ---------- */
$("#btn-start").addEventListener("click", () => startQuiz());
function startQuiz(listOverride) {
  let list = listOverride || pool().slice();
  const mode = $("#sel-mode").value;
  if (!listOverride && mode === "random") list.sort(() => Math.random() - 0.5);
  const count = Number($("#sel-count").value);
  if (!listOverride && count > 0) list = list.slice(0, count);
  if (!list.length) return;
  quiz = { list, idx: 0, answers: Array(list.length).fill(null), instant: $("#chk-instant").checked, startedAt: Date.now(), timerId: null };
  show("quiz");
  quiz.timerId = setInterval(tick, 500); tick();
  renderQuestion();
}
function tick() {
  if (!quiz) return;
  const sec = Math.floor((Date.now() - quiz.startedAt) / 1000);
  $("#quiz-timer").textContent = String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
}
function renderQuestion() {
  const q = quiz.list[quiz.idx];
  const chosen = quiz.answers[quiz.idx];
  $("#quiz-progress").textContent = `第 ${quiz.idx + 1} / ${quiz.list.length} 题`;
  $("#progress-fill").style.width = ((quiz.idx + 1) / quiz.list.length * 100) + "%";
  $("#quiz-meta").textContent = `${q.subject} · ${q.chapter} · 难度 ${"★".repeat(q.difficulty)}${"☆".repeat(3 - q.difficulty)}`;
  $("#quiz-question").textContent = q.question;
  $("#quiz-options").innerHTML = q.options.map((opt, i) => {
    let cls = "option";
    if (chosen !== null) {
      if (quiz.instant) cls += i === q.answer ? " correct" : (i === chosen ? " wrong" : "");
      else if (i === chosen) cls += " selected";
    }
    return `<button class="${cls}" data-i="${i}">${"ABCD"[i]}. ${esc(opt)}</button>`;
  }).join("");
  $$("#quiz-options .option").forEach((b) => b.addEventListener("click", () => answer(Number(b.dataset.i))));
  const fb = $("#quiz-feedback");
  if (quiz.instant && chosen !== null) {
    const ok = chosen === q.answer;
    fb.className = "feedback " + (ok ? "ok" : "bad");
    fb.innerHTML = `<b>${ok ? "答对了" : "答错了，正确答案 " + "ABCD"[q.answer]}</b><br>${esc(q.explanation)}`;
  } else fb.className = "feedback hidden";
  $("#btn-prev").disabled = quiz.idx === 0;
  $("#btn-next").classList.toggle("hidden", quiz.idx === quiz.list.length - 1);
  $("#btn-submit").classList.toggle("hidden", quiz.idx !== quiz.list.length - 1);
  $("#answer-card").innerHTML = quiz.list.map((_, i) =>
    `<button data-i="${i}" class="${quiz.answers[i] !== null ? "done" : ""} ${i === quiz.idx ? "current" : ""}">${i + 1}</button>`).join("");
  $$("#answer-card button").forEach((b) => b.addEventListener("click", () => { quiz.idx = Number(b.dataset.i); renderQuestion(); }));
}
function answer(i) {
  if (quiz.instant && quiz.answers[quiz.idx] !== null) return; // 学习模式答过不能改
  quiz.answers[quiz.idx] = i;
  renderQuestion();
}
$("#btn-prev").addEventListener("click", () => { if (quiz.idx > 0) { quiz.idx--; renderQuestion(); } });
$("#btn-next").addEventListener("click", () => { if (quiz.idx < quiz.list.length - 1) { quiz.idx++; renderQuestion(); } });
$("#btn-submit").addEventListener("click", submit);
document.addEventListener("keydown", (e) => {
  if (!quiz || $("#view-quiz").classList.contains("hidden")) return;
  const map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
  if (e.key.toLowerCase() in map) answer(map[e.key.toLowerCase()]);
  if (e.key === "Enter" && quiz.idx < quiz.list.length - 1) { quiz.idx++; renderQuestion(); }
});

function submit() {
  clearInterval(quiz.timerId);
  const unanswered = quiz.answers.filter((a) => a === null).length;
  if (unanswered && !confirm(`还有 ${unanswered} 题没答，确定交卷？未答按错题记。`)) { quiz.timerId = setInterval(tick, 500); return; }
  let right = 0;
  const now = new Date().toISOString();
  quiz.list.forEach((q, i) => {
    const ok = quiz.answers[i] === q.answer;
    if (ok) right++;
    state.records.push({ qid: q.id, correct: ok, at: now });
    const m = state.mistakes[q.id] || { wrongCount: 0, mastered: false };
    if (!ok) { m.wrongCount++; m.mastered = false; m.lastWrongAt = now; }
    else if (m.wrongCount > 0) m.mastered = true; // 错题重做答对即标记掌握
    state.mistakes[q.id] = m;
  });
  save(); updateBadge();
  const secs = Math.round((Date.now() - quiz.startedAt) / 1000);
  $("#result-title").textContent = `答对 ${right} / ${quiz.list.length} 题`;
  $("#result-detail").textContent = `正确率 ${Math.round(right / quiz.list.length * 100)}% · 用时 ${Math.floor(secs / 60)}分${secs % 60}秒 · 错题已进错题本`;
  $("#result-list").innerHTML = quiz.list.map((q, i) => {
    const ok = quiz.answers[i] === q.answer;
    return `<div class="result-item"><p class="meta">${q.subject} · ${q.chapter} · <span class="${ok ? "tag-right" : "tag-wrong"}">${ok ? "答对" : "答错"}</span></p>
      <p>${esc(q.question)}</p>
      <p>你的答案：${quiz.answers[i] === null ? "未答" : "ABCD"[quiz.answers[i]] + ". " + esc(q.options[quiz.answers[i]])}<br>
      正确答案：${"ABCD"[q.answer]}. ${esc(q.options[q.answer])}</p>
      <p>${esc(q.explanation)}</p></div>`;
  }).join("");
  quiz = null;
  show("result");
}
$("#btn-again").addEventListener("click", () => show("home"));
$("#btn-to-mistakes").addEventListener("click", () => show("mistakes"));

/* ---------- 错题本 ---------- */
function activeMistakes() {
  return bank.filter((q) => state.mistakes[q.id] && !state.mistakes[q.id].mastered && state.mistakes[q.id].wrongCount > 0);
}
function updateBadge() {
  const n = activeMistakes().length;
  $("#mistake-count").textContent = n || "";
}
function renderMistakes() {
  const list = activeMistakes();
  $("#mistake-list").innerHTML = list.length ? list.map((q) => {
    const m = state.mistakes[q.id];
    return `<div class="mistake-item"><p class="meta">${q.subject} · ${q.chapter} · 错过 ${m.wrongCount} 次</p>
      <p>${esc(q.question)}</p>
      <p>正确答案：${"ABCD"[q.answer]}. ${esc(q.options[q.answer])}</p>
      <p>${esc(q.explanation)}</p>
      <button data-master="${q.id}">已掌握，移出错题本</button></div>`;
  }).join("") : '<div class="card center">错题本是空的。去刷一组题，错题会自动进来。</div>';
  $$("#mistake-list [data-master]").forEach((b) => b.addEventListener("click", () => {
    state.mistakes[b.dataset.master].mastered = true; save(); updateBadge(); renderMistakes();
  }));
}
$("#btn-review-mistakes").addEventListener("click", () => {
  const list = activeMistakes();
  if (list.length) startQuiz(list);
});

/* ---------- 导入导出 ---------- */
$("#btn-export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), records: state.records, mistakes: state.mistakes, checkins: state.checkins }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "kaoyan-quiz-data.json"; a.click();
  URL.revokeObjectURL(a.href);
});
$("#file-import").addEventListener("change", (e) => {
  const file = e.target.files[0]; if (!file) return;
  file.text().then((text) => {
    const data = JSON.parse(text);
    const arr = Array.isArray(data) ? data : data.questions;
    if (!Array.isArray(arr)) throw new Error("格式不对");
    const valid = arr.filter((q) => q.id && q.question && Array.isArray(q.options) && q.options.length === 4 && q.answer >= 0 && q.answer <= 3);
    const ids = new Set(bank.map((q) => q.id));
    const fresh = valid.filter((q) => !ids.has(q.id)).map((q) => ({ subject: "自定义", chapter: "导入", difficulty: 2, explanation: "", ...q }));
    state.customQuestions = (state.customQuestions || []).concat(fresh);
    bank = QUESTION_BANK.concat(state.customQuestions);
    save(); alert(`导入成功 ${fresh.length} 题（跳过重复/无效 ${arr.length - fresh.length} 题）`);
    show("home");
  }).catch(() => alert("导入失败：请确认是符合题库格式的 JSON 文件。"));
  e.target.value = "";
});

/* ---------- 统计 ---------- */
function renderStats() {
  const total = state.records.length;
  const right = state.records.filter((r) => r.correct).length;
  const byChapter = {};
  state.records.forEach((r) => {
    const q = bank.find((x) => x.id === r.qid); if (!q) return;
    const key = q.subject + "·" + q.chapter;
    byChapter[key] = byChapter[key] || { n: 0, ok: 0 };
    byChapter[key].n++; if (r.correct) byChapter[key].ok++;
  });
  const bars = Object.entries(byChapter).map(([name, v]) => {
    const pct = Math.round(v.ok / v.n * 100);
    return `<div class="bar-row"><span class="name">${esc(name)}</span><span class="bar"><i style="width:${pct}%"></i></span><span>${pct}%（${v.ok}/${v.n}）</span></div>`;
  }).join("");
  $("#stats-box").innerHTML = `
    <div class="stat-grid">
      <div class="stat-card"><div class="num">${total}</div>累计答题</div>
      <div class="stat-card"><div class="num">${total ? Math.round(right / total * 100) + "%" : "—"}</div>总正确率</div>
      <div class="stat-card"><div class="num">${activeMistakes().length}</div>待攻克错题</div>
      <div class="stat-card"><div class="num">${streak()} 天</div>连续打卡</div>
    </div>
    <div class="card" style="margin-top:16px"><h3>各章节正确率</h3>${bars || '<p class="hint">还没有答题记录，先去刷一组。</p>'}</div>`;
}

renderHome();
