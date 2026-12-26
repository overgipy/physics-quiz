// 學測專區：模擬卷組卷與弱點分析。都是純函式，畫面在 components/gsat.js。
import { rng, newSeed } from './generator.js';
// 分成不可拆開的題組：同一篇短文的小題放一起（同單元內），其餘一題一組
export const groupsOf = items => {
  const by = new Map(), out = [];
  for (const x of items) { if (!x.s) { out.push([x]); continue; } if (by.has(x.s)) by.get(x.s).push(x); else { const g = [x]; by.set(x.s, g); out.push(g); } }
  return out;
};
// 各單元題數：依題庫比例分配（最大餘數法），題數夠時每單元至少 1 題
export const quota = (units, n) => {
  const tot = units.reduce((s, u) => s + u.items.length, 0) || 1, raw = units.map(u => n * u.items.length / tot), q = raw.map(x => Math.floor(x));
  if (n >= units.length) q.forEach((x, i) => { if (!x) q[i] = 1; });
  for (let d = n - q.reduce((a, b) => a + b, 0); d; d -= Math.sign(d)) { const s = Math.sign(d); let k = -1; raw.forEach((x, i) => { if (s < 0 && q[i] <= 1) return; if (k < 0 || s * (x - q[i]) > s * (raw[k] - q[k])) k = i; }); q[k] += s; }
  return q;
};
// 組卷：回傳題目陣列。avoid 是最近考過的題號，有別的題可選時不重複；題號依單選、多選、填充、題組排列
const RANK = { one: 0, multi: 1, fill: 2 };
export const buildMock = (units, n, { seed = newSeed(), avoid = [] } = {}) => {
  const r = rng(seed), old = new Set(avoid), Q = quota(units, n), out = [];
  units.forEach((u, i) => {
    let left = Q[i]; const cnt = {}, tot = {}; u.items.forEach(x => { tot[x.sec] = (tot[x.sec] || 0) + 1; });
    let gs = r.mix(groupsOf(u.items));
    while (left > 0) {
      const fit = gs.filter(g => g.length <= left); if (!fit.length) break;
      // 先避開最近考過的，再讓各主題依題庫比例輪流出現
      const cost = g => (g.some(x => old.has(x.id)) ? 1e3 : 0) + ((cnt[g[0].sec] || 0) + .5) / tot[g[0].sec];
      const g = fit.reduce((a, b) => cost(b) < cost(a) ? b : a);
      out.push(g); left -= g.length; g.forEach(x => { cnt[x.sec] = (cnt[x.sec] || 0) + 1; }); gs = gs.filter(x => x !== g);
    }
  });
  const key = g => g.length > 1 ? 3 : RANK[g[0].k];
  return r.mix(out).sort((a, b) => key(a) - key(b)).flat();
};
// 弱點分析：每題只看最近一次作答。做滿 MIN 題（主題不足 MIN 題時做完）才判斷
export const MIN = 3, FEW = 6, LOW = 60, HIGH = 80;
export const topics = units => units.flatMap(u => u.id === 'gs8' ? [{ key: u.id, title: u.title, unit: u, items: u.items }] : u.secs.map(s => ({ key: u.id + '|' + s, title: s, unit: u, items: u.items.filter(x => x.sec === s) })));
export const stat = (t, state, min = MIN) => {
  const ok = t.items.filter(x => state(x.id) === 'ok').length, bad = t.items.filter(x => state(x.id) === 'redo').length, n = ok + bad, need = Math.max(0, Math.min(min, t.items.length) - n), p = n ? Math.round(ok / n * 100) : 0;
  return { ...t, ok, bad, n, need, p, lv: need ? 'none' : p < LOW ? 'low' : p < HIGH ? 'mid' : 'high' };
};
// 由弱到強；同分時錯得多的在前
export const weakList = (units, state) => topics(units).map(t => stat(t, state)).filter(t => t.lv === 'low' || t.lv === 'mid').sort((a, b) => a.p - b.p || b.bad - a.bad);
// 加強練習：一半錯題、一半沒做過的，不足時互補，最後才放已答對的；題組不拆
export const pickWeak = (items, n, state, seed = newSeed()) => {
  const r = rng(seed), gs = r.mix(groupsOf(items)), kind = g => g.some(x => state(x.id) === 'redo') ? 0 : g.some(x => !state(x.id)) ? 1 : 2, L = [0, 1, 2].map(k => gs.filter(g => kind(g) === k)), out = []; let c = 0;
  const take = (l, lim) => { for (let i; c < lim && (i = l.findIndex(g => g.length <= n - c)) >= 0;) { const [g] = l.splice(i, 1); out.push(g); c += g.length; } };
  take(L[0], Math.ceil(n / 2)); take(L[1], n); take(L[0], n); take(L[2], n);
  return r.mix(out).flat();
};
