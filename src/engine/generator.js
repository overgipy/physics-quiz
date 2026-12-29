// 出題引擎：可重現的亂數、選項洗牌、邊界防呆、抽題。
export const g = 10, SIN = { 30: .5, 37: .6, 45: Math.SQRT1_2, 53: .8, 60: Math.sqrt(3) / 2, 90: 1 }, COS = { 30: Math.sqrt(3) / 2, 37: .8, 45: Math.SQRT1_2, 53: .6, 60: .5, 90: 0 };
// 1＋1e-12：避免 1.035 因二進位誤差被捨成 1.03
const rd = (x, d) => (x * (1 + 1e-12)).toFixed(d);
export const n = (x, d = 2) => String(+rd(x, d)).replace('-', '−');
// 答案的顯示：依題目要求的位數；恰為有限小數就不補零，四捨五入得來的才補（0.3049 → 0.30）
export const fx = (x, d = 2) => { const s = rd(x, d); return Math.abs(x - s) < 1e-9 * Math.max(1, Math.abs(x)) ? String(+s) : s; };
// 題目要求的小數位數；沒寫時傳回 undefined
const asked = t => /取到小數第三位/.test(t) ? 3 : /取到小數第二位/.test(t) ? 2 : /取到小數第一位/.test(t) ? 1 : /取(到)?整數/.test(t) ? 0 : undefined;
// 畫面上的位數提示：統一寫成「若非整數，取到小數第二位」，學生不會由有沒有提示猜到答案是不是整數
export const hint = t => t.replace(/(?<!若非整數，)取到小數第([一二三])位/g, '若非整數，取到小數第$1位');
// 數值單選：自動剔除 0、負數與重複的錯誤選項
export const num = (ans, u, bad) => ({ ok: `${n(ans)} ${u}`, bad: bad.filter(b => b[0] > 0).map(([x, w]) => [`${n(x)} ${u}`, w]), ans });
export const fill = (ans, u, miss) => ({ kind: 'fill', ans, u, miss: miss.filter(m => m[0] > 0) });
export const table = (h, rows) => `<table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
export const distinct = (r, make, key, k) => { const o = []; let i = 0; while (o.length < k && i++ < 300) { const x = make(); if (o.every(y => Math.abs(key(y) - key(x)) > .04 * Math.max(key(x), key(y)))) o.push(x); } return o; };
export const F = (t, ok, why, ar) => ({ t, ok, why, ar });
// 變化題的一個子主題
const mk = q => q.endsWith('（多選）') ? q : q + '（多選）';
export const section = sec => {
  const items = [], add = (id, _, type, lv, name, sim, make) => items.push({ id, sec, type, lv, name, sim, make });
  return { items, add, pool: (id, _, name, q, yes, no, why) => add(id, 0, '觀念', 2, name, '', () => ({ kind: 'multi', q: mk(q), yes, no, why })) };
};
// 講義練習題改編的變化題：ref 為講義出處，供老師審題對照
export const practice = sec => {
  const items = [], add = (id, ref, type, lv, name, sim, make) => items.push({ id, ref, sec, type, lv, name, sim, make });
  return { items, add, pool: (id, ref, lv, name, q, yes, no, why, fig, sim = '') => add(id, ref, '觀念', lv, name, sim, () => ({ kind: 'multi', q: mk(q), fig: fig || '', yes, no, why })) };
};
// 每個敘述隨機取正確或錯誤的版本：rows 為 [正確文字, 錯誤文字, 說明]，至少一項正確；yes/no 皆可為 0 表示固定版本
export const tf = (r, rows) => { const t = rows.map(([a, b]) => !b ? 1 : !a ? 0 : r.pick([1, 0])); if (!t.includes(1)) t[rows.findIndex(x => x[0])] = 1; return rows.map(([a, b, w, w0], i) => [t[i] ? a : b, t[i], !t[i] && w0 ? w0 : w]); };   // w0：錯誤版本專用的說明（可省略）
// 科學記號：sci(1.2e-12)→1.2×10⁻¹²
export const sci = (x, d = 1) => { let e = Math.floor(Math.log10(x) + 1e-9), m = rd(x / 10 ** e, d); if (+m >= 10) { m = (1).toFixed(d); e++; } return `${+m}×10<sup>${String(e).replace('-', '−')}</sup>`; };
// 分數與根號的文字：fr(2,3)→2/3；fr(2,3,'π')→2π/3
const gcd = (a, b) => b ? gcd(b, a % b) : a;
export const fr = (a, b = 1, s = '') => { const k = gcd(a, b); a /= k; b /= k; return (a === 1 && s ? s : a + s) + (b > 1 ? '/' + b : ''); };

export const KIND = { one: '單選', multi: '多選', fill: '填充', force: '受力圖', order: '排序', step: '找錯誤', pic: '選圖' };
export const rng = seed => { let a = seed >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return { f, int: (a, b) => a + Math.floor(f() * (b - a + 1)), pick: l => l[Math.floor(f() * l.length)], mix: l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; } }; };
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

// 不同算法得到同一個錯誤數值時（以判分容許誤差為準）合併說明，避免只顯示其中一條
export const near = (a, b, dp = 2) => Math.abs(a - b) <= Math.max(.51 * 10 ** -dp, .01 * Math.abs(b));
const merge = (l, dp) => l.reduce((o, [x, w]) => { const h = o.find(m => near(x, m[0], dp) || near(m[0], x, dp)); if (!h) o.push([x, w]); else if (!h[1].includes(w)) h[1] += '也可能是：' + w; return o; }, []);

// 問「幾倍」時，答案的單位就是「倍」，不再重複寫基準量（如 mg）
const TIMES = /(?:幾|多少)倍[^，。？]*？/;
// 答案補零顯示時（8.20），推理最後的結果（8.2）也寫成相同位數；推理位數較多時（1646.67）補上「≒1647」
const pad = (why, ans, dp) => { const a = n(ans, dp), b = fx(ans, dp); if (!why?.length) return why; const l = why.length - 1; if (!why[l].includes(a)) for (const c of [n(ans, dp + 1), n(ans, dp + 2)]) if (c !== a && why[l].includes('＝' + c) && !/\d/.test(why[l].split('＝' + c)[1][0] || '')) return why.map((w, i) => i === l ? w.replace('＝' + c, `＝${c}≒${b}`) : w); if (a === b) return why; const p = a.includes('.') ? '(^|[^\\d.×/＋－−(])' : '([＝≒≈為約得剩占] ?)', t = a.replace('.', '\\.') + '(?![\\d.])', re = new RegExp(`${p}${t}(?!.*${p}${t})`); return why.map((w, i) => i === l ? w.replace(re, `$1${b}`) : w); };

// 把題庫寫法整理成統一格式；無法成題時回傳 null，由 make 換一組數字
const build = (o, r, asFill, stem = '') => {
  const q = { kind: o.kind || (o.pic ? 'pic' : 'one'), q: o.q, fig: o.fig || '', why: o.why, ans: o.ans, u: TIMES.test(o.q) ? '倍' : o.u || '', v: o.v };
  if (q.kind === 'fill') { if (!(o.ans > 0)) return null; const d = asked(o.q) ?? asked(stem); q.dp = d ?? 2; if (d === undefined && !/有效數字|小數|取到/.test(o.q + stem) && Math.abs(o.ans - rd(o.ans, 2)) > 1e-6) { if (o.ans >= 1000) q.dp = 0; q.q += q.dp ? '（取到小數第二位）' : '（取整數）'; } const gap = q.dp ? 1.1 * 10 ** -q.dp : .9; q.miss = merge(o.miss.filter(m => Math.abs(m[0] - o.ans) > .02 * o.ans && Math.abs(m[0] - o.ans) > gap), q.dp); q.why = pad(o.why, o.ans, q.dp); return q; }
  // fix：講義原題的選項，原順序呈現；重練時洗牌
  if (q.kind === 'multi' && o.fix) { q.opts = o.fix.map(x => ({ t: x[0], ok: !!x[1], why: x[2] })); const k = q.opts.filter(x => x.ok).length; if (!k) return null;
    // 換數字的多選題至少 2 個正解；講義原題只有 1 個正解時，改成單選
    if (!r.first) { if (k < 2) return null; q.opts = r.mix(q.opts); } else if (k === 1) { q.kind = 'one'; q.q = q.q.replace(/哪些(.*?)（多選）/, '何者$1').replace('（多選）', ''); } return q; }
  if (q.kind === 'multi') { const k = r.int(2, Math.min(3, o.yes.length)); q.opts = r.mix([...r.mix(o.yes).slice(0, k).map(x => ({ t: x[0], why: x[1], ok: true })), ...r.mix(o.no).slice(0, 5 - k).map(x => ({ t: x[0], why: x[1] }))]); return q; }
  if (q.kind === 'force') { q.opts = r.mix(o.list); return q; }
  if (q.kind === 'order') { if (o.items.length < 4 || new Set(o.items.map(x => x.key)).size < 4) return null; q.opts = r.mix(o.items); return q; }
  if (q.kind === 'step') { q.opts = o.steps.map((t, i) => ({ t, ok: i === o.wrong, why: i === o.wrong ? o.fix : i > o.wrong ? '這一步是沿用前面的錯誤，並不是最早出錯的地方。' : '這一步是正確的。' })); return q; }
  const seen = new Set([o.ok]), bad = o.bad.filter(b => !seen.has(b[0]) && seen.add(b[0]));
  if (bad.length < 3) return null;
  if (asFill && o.ans !== undefined && Math.abs(o.ans - +o.ans.toFixed(2)) < 1e-9) return { ...q, kind: 'fill', u: TIMES.test(o.q) ? '倍' : o.ok.split(' ').slice(1).join(' '), miss: merge(bad.map(b => [parseFloat(b[0]), b[1]]).filter(m => Math.abs(m[0] - o.ans) > .02 * o.ans)) };
  q.opts = r.mix([{ t: o.ok, ok: true, why: '' }, ...bad.slice(0, 3).map(b => ({ t: b[0], why: b[1] }))]);
  return q;
};
// 回傳陣列：一般題 1 題，題組為多題。first＝true 時使用講義原題的數字
export const make = (it, seed = newSeed(), asFill = false, first = false) => {
  for (let k = 0; k < 60; k++) {
    const r = rng(seed + k * 7919); r.first = first;
    const o = it.make(r), ps = (o.parts || [o]).map(p => p.zero ? null : build(p, r, asFill, o.stem));
    if (ps.some(p => !p)) continue;
    const av = Object.assign({}, ...(o.parts || [o]).map(p => p.v || {}));               // 供詳解動畫使用
    return ps.map((p, i) => ({ id: it.id, av, src: it.src || '', page: it.page || 0, first, sec: it.sec, type: it.type, lv: it.lv, name: it.name, sim: it.sim, ref: it.ref || '', stem: hint(o.stem || ''), part: o.parts ? i + 1 : 0, of: ps.length, tries: k, mk: [seed, +asFill, +first], ...p, q: hint(p.q), fig: o.parts ? o.fig || '' : p.fig, pfig: o.parts ? p.fig : '' }));
  }
  throw Error('無法產生題目 ' + it.id);
};
// 題型輪完一遍才會重複；數值題有一部分改成填充
export const draw = (items, count) => {
  const r = rng(newSeed()), out = []; let guard = 0;
  while (out.length < count && guard++ < 60) for (const it of r.mix(items)) {
    const q = make(it, newSeed(), r.f() < .35);
    if (out.length + q.length <= count) out.push(...q);
    if (out.length >= count) break;
  }
  return out;
};
