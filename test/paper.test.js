// 模考組卷：題數、單元分配、題型不重複、難度配比、計分。
import { drillUnits, drills } from '../src/data/curriculum.js'; import { buildPaper, credit, score, MIX } from '../src/engine/paper.js'; import { judge, blank, rank } from '../src/engine/evaluator.js';
const lv = Object.fromEntries(drills.map(x => [x.id, x.lv])); let bad = 0, c = 0; const E = (...a) => { bad++; console.log(...a); }, avg = {};
const right = q => q.kind === 'fill' ? String(+q.ans.toFixed(q.dp ?? 2)) : q.kind === 'order' ? rank(q) : ['multi', 'force'].includes(q.kind) ? q.opts.map((o, i) => o.ok ? i : -1).filter(i => i >= 0) : q.opts.findIndex(o => o.ok);
for (const us of [drillUnits, ...drillUnits.map(u => [u]), drillUnits.slice(1, 4), drillUnits.slice(3)]) for (const n of [10, 20, 30, 40]) for (const m of Object.keys(MIX)) for (let s = 0; s < 8; s++) {
  const p = buildPaper(us, n, m, s * 977 + 3); c++; /* 單一小單元題型不足時，出到題型用完為止 */ const want = us.length > 1 ? n : Math.min(n, us[0].items.length); if (p.length !== want) E('題數', n, p.length, us.map(u => u.title));
  const g = {}; p.forEach((q, i) => { if (q.part) { if (q.part > 1 && p[i - 1].id !== q.id) E('題組被拆開', q.id); if (q.part === q.of || q.part === 1) g[q.id + '/' + q.part] = (g[q.id + '/' + q.part] || 0) + 1; } else g[q.id] = (g[q.id] || 0) + 1; }); if (Object.values(g).some(x => x > 1)) E('題型重複');
  const k = us.map(u => p.filter(q => q.unit === u.id).length); if (Math.max(...k) - Math.min(...k) > 1) E('單元分配不均', k);
  (avg[m] ??= []).push(p.filter(q => lv[q.id] === 2).length / n);
  if (Math.abs(score(p, p.map(right)) - 100) > 1e-9) E('全對應為 100'); if (score(p, p.map(blank)) !== 0) E('空白應為 0');
  for (const q of p.filter(q => q.kind === 'multi')) { const a = right(q), w = q.opts.map((o, i) => i).filter(i => !a.includes(i)); if (w.length && Math.abs(credit(q, [...a, w[0]]) - (1 - 2 / q.opts.length)) > 1e-9) E('多選部分給分'); }
}
console.log(`模考組卷 ${c} 份，錯誤 ${bad}；進階題比例`, Object.fromEntries(Object.entries(avg).map(([k, l]) => [k, +(l.reduce((a, b) => a + b) / l.length).toFixed(2)]))); if (bad) process.exit(1);
