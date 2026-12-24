// 計算過程：逐條驗算算式、檢查正解的數值都有算式支持、格式
import { lectures, drills } from '../src/data/curriculum.js'; import { make } from '../src/engine/generator.js';
import { steps, has, working } from '../src/data/steps/index.js'; import { audit, strip, val, same } from './expr.js';
// 數值以其他寫法表示（比例、範圍、π 的倍數），已人工確認
const OK = new Set(['4-2-5', '6-3-1', 'q1-3-3', 'KG9', 'D20', 'E19', 'L16', 'M15', 'O14', 'V9']);
const nums = t => strip(t).replace(/\d+\s*秒(內|末|時|後|間)|第\s*\d+/g, '').match(/[√\d.]*\d[\d.]*(?:\/√?\d+)?/g) || [];
let c = 0, e = 0, n = 0; const seen = {}, E = (id, m) => { e++; (seen[id] ??= new Set()).add(m); }, ids = new Set();
for (const it of [...lectures, ...drills]) { n++; for (let k = 0; k < 120; k++) for (const q of make(it, k * 911 + 3, false, it.src ? k % 3 === 0 : false)) {
  const id = it.id + (q.part ? '.' + q.part : ''); let l; try { l = steps(q); const w = working(q); if (!w.l.length || w.l.some(x => !strip(x).trim())) E(id, '空白步驟'); } catch (x) { E(id, '例外 ' + x.message); continue; } if (!l) continue; ids.add(it.id); c++; const t = l.join('');
  if (/NaN|undefined|Infinity|null|\[object/.test(t)) E(id, '格式 ' + t.slice(0, 90)); if (/[1-9]\d*\.\d{5,}/.test(t)) E(id, '小數過長');
  const { bad, got } = audit(l); if (bad.length) E(id, '算式不成立 ' + bad.slice(0, 2).join(' | ')); if (OK.has(it.id)) continue;
  const vs = q.kind === 'fill' ? [q.ans] : q.kind === 'multi' ? q.opts.filter(o => o.ok).flatMap(o => nums(o.t).filter(x => !strip(q.q + q.stem).includes(x)).map(x => val(x))) : [];
  if (/^(×10|k|m[AJWVT]|n|μ|G)/.test(q.u || '')) for (const g of [...got]) for (let i = -30; i <= 30; i += 1) if (i) got.push(g * 10 ** i);   // 單位帶有 10 的次方
  const m = vs.filter(x => x !== undefined && !got.some(g => same(Math.abs(g), Math.abs(x), q.kind === 'fill' ? Math.min(1, q.dp) : 1)) && !(q.kind === 'multi' && nums(t).some(y => same(val(y), x, 2)))); if (m.length) E(id, '答案沒有算式支持 ' + m);
} }
for (const k in seen) console.log(k, [...seen[k]].slice(0, 2).join('；')); console.log(`計算過程 ${ids.size} 題，驗算 ${c} 份，錯誤 ${e}`); process.exit(e ? 1 : 0);
