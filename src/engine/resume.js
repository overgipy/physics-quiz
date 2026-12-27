// 做到一半的練習：只記題號與亂數種子，接續時重新產生同一組題目。題目內容若已更新，就不接續。
import { make } from './generator.js';
import { ready } from './evaluator.js';
const sig = qs => { let h = 0; const s = qs.map(q => q.q + (q.opts || []).map(o => (o.t || '') + (o.ok ? 1 : 0)).join() + (q.ans ?? '')).join('|'); for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h; };
export const pack = (r, x = {}) => ({ t: r.title || '', q: r.qs.filter(q => q.gs || !q.part || q.part === 1).map(q => q.gs ? q.id : [q.id, ...q.mk]), sel: r.sel, done: r.done.map(Number), i: r.i, n: r.qs.length, a: r.done.filter(Boolean).length, g: sig(r.qs), at: Date.now(), ...x });
// 回傳 { qs, sel, done, i, title }，無法還原時回傳 null
export const unpack = (v, byId, gsById, toQ) => {
  try {
    const qs = v.q.flatMap(k => typeof k === 'string' ? [toQ(gsById[k])] : make(byId[k[0]], k[1], !!k[2], !!k[3]));
    if (qs.length !== v.n || v.sel.length !== v.n || v.done.length !== v.n || sig(qs) !== v.g || !(v.i >= 0 && v.i < v.n) || v.done.some((d, i) => d && !ready(qs[i], v.sel[i]))) return null;
    return { qs, sel: v.sel, done: v.done.map(Boolean), i: v.i, title: v.t };
  } catch { return null; }
};
