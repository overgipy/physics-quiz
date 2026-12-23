// 模考組卷：依單元、題數、難度配比，從變化題抽出不重複的題型。題組以小題計數。
import { make, newSeed, rng } from './generator.js';
import { judge, ready } from './evaluator.js';
export const MIX = { base: ['基礎為主', .3], even: ['各半', .5], hard: ['進階為主', .7] };
const RANK = { one: 0, pic: 0, step: 0, multi: 1, force: 1, order: 1, fill: 2 };
// units：[{ id, items }]，回傳小題陣列；seed 相同時抽到的題型相同
export const buildPaper = (units, n, mix = 'even', seed = newSeed()) => {
  const r = rng(seed), us = r.mix(units), groups = [];
  let rest = n;
  us.forEach((u, i) => {
    let left = Math.floor(n / us.length) + (i < n % us.length ? 1 : 0); left += rest - left - us.slice(i + 1).reduce((s, _, j) => s + Math.floor(n / us.length) + (i + 1 + j < n % us.length ? 1 : 0), 0);
    let hard = Math.round(left * MIX[mix][1]); const used = new Set(), cnt = {};
    while (left > 0) {
      const want = hard > 0 ? 2 : 1, free = u.items.filter(x => !used.has(x.id)); let done = 0;
      // 先滿足難度，再讓各子主題平均出現
      const list = r.mix(free).sort((a, b) => (a.lv === want ? 0 : 1) - (b.lv === want ? 0 : 1) || (cnt[a.sec] || 0) - (cnt[b.sec] || 0));
      for (const it of list) { const q = make(it, Math.floor(r.f() * 2 ** 31)); used.add(it.id); if (q.length > left) continue; groups.push(q.map(x => ({ ...x, unit: u.id }))); left -= q.length; rest -= q.length; cnt[it.sec] = (cnt[it.sec] || 0) + 1; if (it.lv === 2) hard -= q.length; done = 1; break; }
      if (!done) break;
    }
  });
  const key = g => g.length > 1 ? 3 : RANK[g[0].kind];
  return groups.map((g, i) => [key(g), i, g]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).flatMap(x => x[2]);
};
// 單題得分（0～1）。多選比照學測：錯 k 個選項得 (n－2k)/n，最低 0；未作答 0
export const credit = (q, sel) => {
  if (!ready(q, sel)) return 0;
  if (q.kind !== 'multi') return judge(q, sel).ok ? 1 : 0;
  const k = q.opts.filter((o, i) => !!o.ok !== sel.includes(i)).length; return Math.max(0, 1 - 2 * k / q.opts.length);
};
export const score = (qs, sel) => qs.length ? qs.reduce((s, q, i) => s + credit(q, sel[i]), 0) / qs.length * 100 : 0;
