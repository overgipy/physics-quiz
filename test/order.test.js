// 排序題：正解的方向必須與題幹「由大到小／由長到短」一致。以選項標示的數值或條件重新計算。
import { drills, lectures } from '../src/data/curriculum.js'; import { make } from '../src/engine/generator.js'; import { rank } from '../src/engine/evaluator.js';
const N = s => (s.match(/\d+(\.\d+)?/g) || []).map(Number), V = {
  A13: t => 10 + (/加速上升|減速下降/.test(t) ? 1 : /減速上升|加速下降/.test(t) ? -1 : 0) * (N(t)[0] || 0), B11: t => N(t)[0] * N(t)[1], C11: t => { const [a, b] = N(t); return Math.abs(a - b) / (a + b); }, D7: t => N(t)[0] / N(t)[1], E11: t => { const [m, v, r] = N(t); return m * v * v / r; },
  J10: t => t.includes('地心') && !t.includes('距地心') ? 0 : t.includes('表面') ? 1 : t.includes('距地心') ? N(t)[0] : 1 / (1 + (N(t)[0] || 1)) ** 2 };
let bad = 0, c = 0; for (const it of [...lectures, ...drills]) for (let s = 0; s < 300; s++) { const q = make(it, s * 31 + 7)[0]; if (q.kind !== 'order') break; c++; const f = V[it.id]; if (!f) { bad++; console.log('排序題沒有驗算', it.id); break; } const x = rank(q).map(i => f(q.opts[i].t)); if (!/由大到小|由長到短/.test(q.q.replace(/<[^>]+>/g, '')) || x.some((v, i) => i && v > x[i - 1] + 1e-9)) { bad++; console.log('排序錯誤', it.id, x); break; } }
console.log(`排序題 ${c} 份，錯誤 ${bad}`); process.exit(bad ? 1 : 0);
