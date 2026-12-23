// 不確定度的寫法：不確定度無條件進位取兩位有效數字，最佳估計值四捨五入對齊。
// up2：u 進位後的數值、s 文字、dp 小數位數；safe＝0 表示第三位起接近 0，進位與否容易有爭議，出題時避開。
export const up2 = x => { const e = Math.floor(Math.log10(x) + 1e-12), k = 10 ** (1 - e), z = x * k, exact = Math.abs(z - Math.round(z)) < 1e-6; let u = (exact ? Math.round(z) : Math.ceil(z)) / k; const fr = z - Math.floor(z + 1e-9), dp = Math.max(0, 1 - Math.floor(Math.log10(u) + 1e-12)); return { u: +u.toFixed(dp), s: u.toFixed(dp), dp, safe: exact || fr > .12 }; };
export const pm = (v, u) => { const q = up2(u); return `${v.toFixed(q.dp)} ± ${q.s}`; };
// 產生「如何正確表示」的選項；extra：[[不確定度文字, 說明]…]
export const pmBad = (v, u, unit, extra = []) => { const q = up2(u), ok = `(${pm(v, u)}) ${unit}`, d = q.dp, c = [[`(${v.toFixed(Math.max(0, d - 1))} ± ${q.s}) ${unit}`, '最佳估計值的末位要與不確定度對齊，位數不夠要補 0。'], ...extra.map(([s, w]) => [`(${v.toFixed((s.split('.')[1] || '').length)} ± ${s}) ${unit}`, w]), [`(${v.toFixed(d + 1)} ± ${(u + 10 ** -(d + 1)).toFixed(d + 1)}) ${unit}`, '不確定度最多保留兩位有效數字。'], [`(${v.toFixed(d + 1)} ± ${q.s}) ${unit}`, '最佳估計值的末位要與不確定度對齊。']]; const seen = new Set([ok]); return { ok, bad: c.filter(([t]) => !seen.has(t) && seen.add(t)) }; };
