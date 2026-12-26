// 學測模擬卷與弱點分析：組卷 2000 份檢查題數、比例、題組完整、不重複；弱點規則用手算的例子核對。
import { gsatUnits, gsat } from '../src/data/gsat/index.js';
import { buildMock, quota, groupsOf, topics, stat, weakList, pickWeak } from '../src/engine/gsPaper.js';
let bad = 0, N = 0, over = 0; const no = (...a) => { if (bad++ < 20) console.log('錯誤', ...a); }, uid = {}; gsatUnits.forEach(u => u.items.forEach(x => { uid[x.id] = u; }));
for (const n of [10, 20, 30, 40]) for (const us of [gsatUnits, gsatUnits.slice(0, 3), [gsatUnits[0]], [gsatUnits[7]]]) {
  const Q = quota(us, n); if (Q.reduce((a, b) => a + b, 0) !== n) no('配額總和', n, Q);
  if (us.length === 8 && Q.some(x => x < 1)) no('有單元 0 題', n, Q);
  for (let s = 1; s <= 125; s++) {
    const l = buildMock(us, n, { seed: s * 7919 }), ids = new Set(l.map(x => x.id)), want = Math.min(n, us.reduce((a, u) => a + u.items.length, 0)); N++;
    if (ids.size !== l.length) no('題目重複'); if (l.length !== want) no('題數', n, l.length, us.length);
    if (us.length === 8) us.forEach((u, i) => { const c = l.filter(x => uid[x.id] === u).length; if (c !== Q[i]) no('單元題數', u.title, c, Q[i]); });
    for (const u of us) for (const g of groupsOf(u.items)) if (g.length > 1) { const p = g.map(x => l.indexOf(x)), k = p.filter(x => x >= 0).length; if (k && (k !== g.length || p.some((x, i) => i && x !== p[i - 1] + 1))) no('題組被拆開', g[0].id); }
  }
}
for (let s = 1; s <= 200; s++) { const a = buildMock(gsatUnits, 40, { seed: s }).map(x => x.id), b = buildMock(gsatUnits, 40, { seed: s + 999, avoid: a }).map(x => x.id); over += b.filter(x => a.includes(x)).length; }
if (over > 200) no('避開考過的題目失效', over);
// 弱點：10 題對 4 → 40% 要加強；5 題對 4 → 80% 穩定；2 題 → 資料不足
const st = {}, T = topics(gsatUnits), put = (t, a, b) => t.items.slice(0, a + b).forEach((x, i) => { st[x.id] = i < a ? 'ok' : 'redo'; }), f = id => st[id] || '';
if (T.reduce((s, t) => s + t.items.length, 0) !== gsat.length) no('主題沒有涵蓋全部題目');
put(T[0], 4, 6); put(T[1], 4, 1); put(T[2], 1, 1); put(T[3], 6, 3);
const r = T.slice(0, 4).map(t => stat(t, f)); if (r.map(x => x.lv).join() !== 'low,high,none,mid' || r[0].p !== 40 || r[2].need !== 1) no('弱點分級', r.map(x => [x.lv, x.p, x.need]));
if (weakList(gsatUnits, f).map(x => x.key).join() !== [T[0].key, T[3].key].join()) no('弱點排序');
for (let s = 1; s <= 200; s++) { const l = pickWeak(T[0].items, 10, f, s); if (l.length !== 10 || new Set(l).size !== l.length) no('加強題數', l.length); if (!l.some(x => f(x.id) === 'redo') || !l.some(x => !f(x.id))) no('加強題沒有混合錯題與新題'); }
console.log(`學測模擬卷 ${N} 份，弱點規則核對，連續兩份 40 題平均重複 ${(over / 200).toFixed(2)} 題，錯誤 ${bad}`); if (bad) process.exit(1);
