// 题库自检：node tests/questions.test.js
const bank = require("../js/questions.js");
let fail = 0;
const ids = new Set();
for (const q of bank) {
  const bad = (msg) => { console.error(`✗ ${q.id || "?"}: ${msg}`); fail++; };
  if (!q.id) bad("缺 id");
  if (ids.has(q.id)) bad("id 重复");
  ids.add(q.id);
  if (!q.subject || !q.chapter) bad("缺科目/章节");
  if (!q.question) bad("缺题干");
  if (!Array.isArray(q.options) || q.options.length !== 4) bad("选项不是 4 个");
  if (!(q.answer >= 0 && q.answer <= 3)) bad("answer 不在 0-3");
  if (!q.explanation) bad("缺解析");
  if (!(q.difficulty >= 1 && q.difficulty <= 3)) bad("difficulty 不在 1-3");
}
console.log(`题库共 ${bank.length} 题，科目：${[...new Set(bank.map((q) => q.subject))].join("、")}`);
if (fail) { console.error(`失败 ${fail} 项`); process.exit(1); }
console.log("✓ 题库格式全部通过");
