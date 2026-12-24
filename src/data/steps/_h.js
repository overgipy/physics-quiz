// 計算過程的共用工具。s/c/t 為角度的三角函數（37°、53° 用 3-4-5），N 取四位有效數字，n 取兩位小數
import { n as n2, sci } from '../../engine/generator.js';
const E = { 37: [.6, .8], 53: [.8, .6] };
export const R = Math.sqrt, PI = Math.PI, s = d => E[d] ? E[d][0] : Math.sin(d * PI / 180), c = d => E[d] ? E[d][1] : Math.cos(d * PI / 180), t = d => s(d) / c(d);
export const n = n2;
export const N = x => { if (!x || Math.abs(x) < 1e-12) return '0'; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9); return String(+(x * (1 + 1e-12)).toFixed(Math.max(0, 3 - e))).replace('-', '−'); };
// 科學記號（三位有效數字）
export const X = (x, d = 2) => (x < 0 ? '−' : '') + sci(Math.abs(x), d);
// 帶正負號的相加項：p(-3) → －3，p(5) → ＋5
export const p = x => x < 0 ? '－' + N(-x) : '＋' + N(x);
// 負數加括號
export const b = x => x < 0 ? `(${N(x)})` : N(x);
// 題幹中的數字（依出現順序）
export const Q = q => ((q.stem || '') + q.q).replace(/<[^>]+>/g, '').match(/\d+(?:\.\d+)?/g).map(Number);
