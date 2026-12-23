// 判分：單選、多選、填充、受力圖、排序、找錯誤、選圖；題組逐小題判分。
export const rank = q => q.opts.map((o, i) => i).sort((a, b) => q.opts[b].key - q.opts[a].key);
const near = (a, b) => Math.abs(a - b) <= Math.max(.0051, .01 * Math.abs(b));
export const isSet = q => q.kind === 'multi' || q.kind === 'force';
export const judge = (q, sel) => {
  if (!ready(q, sel)) return { ok: false, why: '' };
  if (q.kind === 'fill') { const x = parseFloat(String(sel).replace(/[，,\s]/g, '')); return { ok: near(x, q.ans), why: q.miss.find(m => near(x, m[0]))?.[1] || '' }; }
  if (isSet(q)) return { ok: q.opts.every((o, i) => !!o.ok === sel.includes(i)), why: '' };
  if (q.kind === 'order') return { ok: rank(q).every((x, i) => x === sel[i]), why: '' };
  return { ok: !!q.opts[sel].ok, why: q.opts[sel].why };
};
export const ready = (q, sel) => q.kind === 'fill' ? /\d/.test(sel) && isFinite(parseFloat(String(sel).replace(/[，,\s]/g, ''))) : q.kind === 'order' ? sel.length === q.opts.length : isSet(q) ? sel.length > 0 : sel >= 0;
export const blank = q => q.kind === 'fill' ? '' : ['multi', 'force', 'order'].includes(q.kind) ? [] : -1;
