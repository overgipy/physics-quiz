// 平面運動：獨立驗算。
import { root, simp, first, num, nums, S, D, near } from './_h.js';
const rd = d => ({ 37: Math.atan(.75), 53: Math.atan(4 / 3) })[d] ?? d * Math.PI / 180, sin = d => Math.sin(rd(d)), cos = d => Math.cos(rd(d)), tan = d => Math.tan(rd(d)), H = Math.hypot, last = t => nums(t).at(-1);
// 拋體落到指定曲線的時刻：y0＋vy t－½g t²＝f(x)
const hit = (vx, vy, y0, f, g = 10, a = 1e-6, b = 200) => first(t => y0 + vy * t - g * t * t / 2 - f(vx * t), a, b, 40000);
const is = (t, m) => { for (const [k, x] of m) if (t.includes(k)) return typeof x === 'number' ? near(last(t), x, .0056) : !!x; };
const pend = (l, T) => ({ d: l, s: simp(() => l, 0, Math.PI / 3) }), clock = v => { const w = Math.PI / 30, P = t => [v.l * Math.cos(w * t), v.l * Math.sin(w * t)], [a, b] = [P(0), P(v.T)]; return { d: H(b[0] - a[0], b[1] - a[1]), dv: w * H(b[0] - a[0], b[1] - a[1]), v: w * v.l }; };
const maxY = (vy, y0 = 0) => y0 + vy * (vy / 10) - 5 * (vy / 10) ** 2;
export const REF = { 'k2-0-1': [null, 6, 22.36], 'k2-0-2': [10, null, 1], 'k2-0-3': [.75], 'k2-1-3': [S(3)], 'k2-1-4': [.1, 10], 'k2-1-7': [2], 'k2-1-8': [3], 'k2-2-1': [7, 6, 80, 8, 240], 'k2-2-2': [.75], 'k2-2-3': [null, 10], 'k2-2-7': [null, 5 * S(30) / 3], 'k2-2-8': [4 * S(2), 9.8, 78.4] };
export const K = {
  'k2-0-1': v => { const a = [-v.a * cos(v.p), v.a * sin(v.p)], b = [v.b * cos(v.q), v.b * sin(v.q)]; return v.c === 1 ? null : v.c === 2 ? a[1] : H(a[0] + b[0], a[1] + b[1]); },
  'k2-0-2': v => { const a = [v.v, 0], b = [v.v * cos(v.ph), -v.v * sin(v.ph)], d = H(b[0] - a[0], b[1] - a[1]); return v.c === 1 ? d : v.c === 3 ? d / v.t : null; },
  'k2-0-3': v => (v.c === 1 ? pend(v.l).d : v.l * Math.PI / 3) / v.t, 'k2-0-4': v => { const c = clock(v); return (v.c === 1 ? c.d : c.dv) / v.T; },
  'k2-0-5': v => H(-v.v + v.a * cos(v.th) * v.t, v.a * sin(v.th) * v.t),
  'k2-0-6': v => { const X = t => v.p * t, Y = t => v.q * t * t, sp = t => H(D(X, t), D(Y, t)), at = D(sp, v.t, 1e-3); return [H(X(v.t), Y(v.t)) / v.t, 2 * v.q, at, S((2 * v.q) ** 2 - at * at)][v.c - 1]; },
  'k2-1-1': v => { if (!v.v) return null; const f = d => root(t => Math.atan2(10 * t, v.v) - rd(d), 0, 100), a = f(v.p), b = f(v.q); return v.c === 1 ? b - a : 5 * b * b - 5 * a * a; },
  'k2-1-2': v => { if (v.c === 1) { const u = v.v || 10, t = root(t => u * t * v.q - 5 * t * t * v.p, 1e-3, 1e3); return u / (10 * t); } return root(t => 10 * 10 * t / H(v.v, 10 * t) - 10 * v.G, 0, 1e3); },
  'k2-1-3': v => root(t => v.v * cos(v.th) - 10 * t * sin(v.th), 0, 1e3),
  'k2-1-4': v => { const T = root(T => { const u = v.a / T - 5 * T; return u * 2 * T + 5 * 4 * T * T - v.a - v.b; }, 1e-3, 10); return v.c === 1 ? T : v.x / T; },
  'k2-1-5': v => { if (!v.v) return null; const t = hit(v.v, 0, 0, x => -x * tan(v.th), 10, 1e-3); return v.c === 1 ? t : H(v.v * t, 5 * t * t); },
  'k2-1-6': v => { if (v.c === 1) return null; return stair(v).t; },
  'k2-1-7': v => { const g = t => { const T = v.w * t / v.u; return v.H - 5 * T * T - v.h + 5 * t * t; }, t = root(g, 0, 50); return v.w * t / v.u - t; },
  'k2-1-8': v => { const a = 10 * sin(v.th), t = root(t => a * t * t / 2 - v.l, 0, 50), u = v.w / t; return v.c === 1 ? u : v.l / v.w ** 2; },
  'k2-2-1': v => { const x = v.v * cos(v.th), y = v.v * sin(v.th), T = hit(x, y, 0, () => 0, 10, 1e-3); return [root(t => (10 * t - y) - x * tan(v.d), 0, 100), 10 * sin(v.a), maxY(y), T, x * T][v.c - 1]; },
  'k2-2-2': v => { const f = k => { const c = 1 / S(1 + k * k), t = v.d / v.v / c; return v.v * c * k * t - 5 * t * t - v.h; }; return first(f, -.5, 5); },
  'k2-2-3': v => v.c === 2 ? H(v.vx, v.vy) : null, 'k2-2-4': v => { const T = k => S(v.H[k]), r = [T(v.i) / T(v.j)]; return v.c === 2 ? v.R[v.i] / v.R[v.j] / r[0] : r[0]; },
  'k2-2-5': v => { if (!v.v) return null; const x = v.v * cos(v.th), y = v.v * sin(v.th); return x * (hit(x, y, 100, () => 0) - hit(x, -y, 100, () => 0)); },
  'k2-2-6': v => { const y = t => 10 * t - 5 * t * t, h = 5 * v.p / v.q, a = root(t => y(t) - h, 0, 1), b = root(t => y(t) - h, 1, 2); return (b - a) / 2; },
  'k2-2-7': v => v.c === 1 ? null : H(v.h, v.d) / root(t => v.h - 5 * t * t, 0, 50),
  'k2-2-8': v => { const g = v.G * sin(v.a), y = v.v * sin(v.th), T = first(t => y * t - g * t * t / 2, 1e-3, 100); return [T, (y * T / 2 - g * T * T / 8) * sin(v.a), v.v * cos(v.th) * T][v.c - 1]; },
  'k2-2-9': v => { if (!v.a) return null; const u = S(20 * v.a), w = S(20 * v.b), s = H(u, w); return v.c === 2 ? s : 2 * u * w / 10; },
  'k2-2-10': v => { if (!v.v) return null; const t = hit(v.v * cos(v.e), v.v * sin(v.e), 0, x => -x * tan(v.a), 10, 1e-3); return v.c === 1 ? t : v.v * cos(v.e) * t * tan(v.a); },
  KE1: v => { const s = v.w ? -1 : 1; return H(-v.a + s * v.b * cos(v.th), s * v.b * sin(v.th)); }, KE2: v => S(((v.p + v.q) ** 2 + (v.p - v.q) ** 2) / 2), KE3: v => H(v.v * cos(v.ph) - v.v, v.v * sin(v.ph)) / v.t,
  KE6: v => Math.PI * v.R / v.v - 2 * v.R / v.v, KE7: v => { const c = clock(v); return [c.d, c.v * v.T / c.d, c.v][v.c - 1]; }, KE8: v => { const T = 2 * v.a / v.v; return [H(v.a, v.a) / T, H(v.v, v.v) / T, 4][v.c - 1]; },
  KE9: v => H(-v.w * cos(v.q) - v.u * cos(v.p), v.w * sin(v.q) + v.u * sin(v.p)) / v.t, KE10: v => H(-v.w * cos(v.th) - v.u, v.w * sin(v.th)) / v.t,
  KE11: v => H(D(t => v.k - v.a * t, v.t), D(t => -v.b * t + v.c * t * t, v.t)), KE12: v => { const X = t => -v.p * t * t, Y = t => v.q * t, sp = t => H(D(X, t), D(Y, t)), at = Math.abs(D(sp, v.t, 1e-3)); return [H(X(v.t), Y(v.t)) / v.t, sp(v.t), at, S((2 * v.p) ** 2 - at * at)][v.c - 1]; },
  KE13: v => v.c === 1 ? (v.x1 - v.x0) / v.t : H(v.w * cos(v.th) - v.u, -v.w * sin(v.th)) / v.t,
  KF1: v => { const t = tan(v.th), x = t, y = t * t / 2; return [x / y, y / x, sin(v.th) / cos(v.th)][v.k]; }, KF2: v => { const f = t => { const s = H(v.v, 10 * t); return 10 * (v.w ? 10 * t : v.v) / s; }, a = v.w ? 10 * sin(v.th) : 10 * cos(v.th), t = root(t => f(t) - a, 0, 500); return v.k ? 5 * t * t : t; },
  KF4: v => v.X / root(t => 5 * t * t - v.Y, 0, 50), KF5: v => v.k * v.d / 100 / S(v.h * v.d / 100 / 10), KF6: v => { const t = hit(v.v, 0, 0, x => -x * tan(v.th), 10, 1e-3); return v.w ? H(v.v * t, 5 * t * t) : t; },
  KF8: v => { const t = root(t => 5 * t * t - v.h, 0, 50); return [t, v.v * t, H(v.v, 10 * t), 1.5 * v.v][v.c - 1]; }, KF9: v => { const x = v.v * root(t => 5 * t * t - v.H, 0, 100); return v.w ? x / v.H : x; },
  KF11: v => { const x = root(x => (v.L - x) + v.L - 2 * x, 0, v.L); return v.w ? v.L - x : x; }, KF12: v => 500 * (v.d / v.v) ** 2, KF13: v => { const t = root(t => 5 * (t + v.dt) ** 2 - 5 * t * t - v.D, 0, 100); return 5 * t * t; },
  KF14: v => { const t = root(t => v.hB + v.D - 5 * t * t - v.hB + 5 * (v.u * t / v.w) ** 2, 1e-6, 50); return v.c === 1 ? t : v.hB + v.D - 5 * t * t; }, KF15: v => 1 / S(v.a),
  KF17: v => { const g = 10 * sin(v.th), t = S(2 * v.a / 100 / g), u = v.i * v.d / t; return v.c === 2 ? u : 50 * g * (v.j * v.d / u) ** 2; }, KF19: v => { const t = S(v.h / 5); return root(u => u * t + 5 * sin(v.th) * t * t - v.h / sin(v.th), 0, 500); },
  KF21: v => { const t = v.L / (v.a + v.b); return simp(t => 10 * t, 0, t); }, KF23: v => { const f = x => v.y * (x / v.x) ** 2, m = D(f, v.x), x = v.x - v.y / m; return v.w ? H(v.x - x, v.y) : x; }, KF24: v => root(h => S(20 * h) * S(v.h / 5) - v.h / tan(v.th), 0, 100), KF27: v => S(v.H / 5) - v.d / v.v,
  KG1: v => { const y = root(y => y * v.T - 5 * v.T ** 2, 0, 1e3), x = y / tan(v.th); return [x, x * v.T, maxY(y)][v.c - 1]; }, KG2: v => v.w ? maxY(5 * v.T) : H(v.vx, 5 * v.T),
  KG3: v => { const x = v.v * cos(v.a), y = v.v * sin(v.a), t = root(t => Math.atan2(y - 10 * t, x) - rd(v.b), 0, y / 10); return y * t - 5 * t * t; }, KG4: v => { let R = 0; for (let a = 1; a < 90; a += .1) R = Math.max(R, v.u ** 2 * Math.sin(a * Math.PI / 90) / 10); return v.w ? 3.14 * R * R : R; },
  KG5: v => { const y = S(v.v ** 2 - v.vx ** 2), u = y - 10 * v.t; return v.c === 2 ? maxY(y) : v.c === 3 ? 10 * Math.cos(Math.atan2(u, v.vx)) : null; }, KG6: v => v.h0 + v.k / 3.6 * sin(v.th) * v.t - 5 * v.t ** 2,
  KG11: v => { const y = 5 * v.T, x = v.X / v.T; return v.k ? H(x, y) : y / x; }, KG12: v => { const y = 5 * (v.a + v.b); return y * v.a - 5 * v.a ** 2; }, KG13: v => { const x = v.v * cos(v.th), y = v.v * sin(v.th), T = hit(x, y, v.H, () => 0); return [T, x * T, maxY(y, v.H)][v.c - 1]; },
  KG15: v => { const x = v.v * cos(v.th), T = hit(x, v.v * sin(v.th), 0, () => 0, 10, 1e-3); return Math.abs(v.d - x * T) / T; }, KG16: v => { const t = v.d / S(v.va ** 2 - v.vb ** 2); return v.c === 2 ? v.vb * t - 5 * t * t : null; },
  KG17: v => { const g = 10 * sin(v.a), T = first(t => v.v * sin(v.th) * t - g * t * t / 2, 1e-3, 100); return v.v * cos(v.th) * T; }, KG18: v => { const f = m => { const x = 1, y = m, T = y / 5; return x * T / (y * y / 20); }; return v.w ? f(v.k) : root(m => f(m) - v.k, .01, 100); },
  KG20: v => { const x = v.v * cos(v.th), t = hit(x, v.v * sin(v.th), 0, x => x * v.h / v.w, 10, 1e-3); return v.k ? x * t : t; }, KG21: v => hit(v.v * cos(v.b), v.v * sin(v.b), 0, x => x * tan(v.a), 10, 1e-3),
  KG22: v => root(u => { const x = u * cos(v.th), t = v.x / x; return u * sin(v.th) * t - 5 * t * t + v.H; }, 1, 5000), KG23: v => { const y = v.v * sin(v.th); return v.w ? v.v ** 2 / 20 / (y * y / 20) : v.v / (10 * sin(v.th)) / (y / 10); }, KG24: v => maxY(S(v.v ** 2 - (v.v / v.k) ** 2)),
  KG26: v => { const Y = x => (v.b * x - v.a * x * x) / v.c, k = -D(x => D(Y, x), 0, 1e-3), vx = S(10 / k); return v.w ? Y(v.b / 2 / v.a) : vx; }, KG27: v => H(v.h, v.d) / S(v.h / 5),
  KG30: v => { const t = hit(-v.v * sin(v.a), v.v * cos(v.a), 0, x => x * tan(180 - v.a) * 1, 10, 1e-3), t2 = first(t => v.v * t - 5 * cos(v.a) * t * t, 1e-3, 50); return v.w ? 5 * sin(v.a) * t2 * t2 : t2; }, KG31: v => { const t = S(v.H / 5), u = v.k * v.H / t; return u * 2 * S(v.H * v.p / v.q / 5); },
  KG32: v => { const u = S(20 * v.L * sin(v.a)); return hit(u * cos(v.a), -u * sin(v.a), v.h, () => 0); },
};
// 逐時間步進，看球先碰到哪一階
const stair = v => { const h = v.h / 100, w = v.w / 100; for (let n = 1; n < 60; n++) { const t = S(n * h / 5); if (v.v * t <= n * w + 1e-9) return { n, t }; } };
const one = f => (v, q, ok) => { const w = f(v); return near(num(ok), w) && q.opts.every(o => o.ok || !near(num(o.t), w)); };
export const TXT = {
  'k2-0-1': one(v => -v.a * cos(v.p)), 'k2-0-2': (v, q, ok) => { const f = s => { const a = nums(s).at(-1) * Math.PI / 180, m = s.match(/^(.)偏(.)/), d = { 東: [1, 0], 西: [-1, 0], 北: [0, 1], 南: [0, -1] }; return [d[m[1]][0] * Math.cos(a) + d[m[2]][0] * Math.sin(a), d[m[1]][1] * Math.cos(a) + d[m[2]][1] * Math.sin(a)]; }, w = [Math.cos(v.ph * Math.PI / 180) - 1, -Math.sin(v.ph * Math.PI / 180)], L = H(...w), dot = s => { const u = f(s); return (u[0] * w[0] + u[1] * w[1]) / L; }; return dot(ok) > .99999 && q.opts.every(o => o.ok || dot(o.t) < .9999); },
  'k2-0-7': (v, q, ok) => { const F = s => { const e = s.replace('y＝', '').replace(/＋/g, '+').replace(/－/g, '-').replace(/x³/g, '*(X**3)').replace(/x²/g, '*(X**2)').replace(/x/g, '*X').replace(/([+-])\*/g, '$1'); return X => eval(e.replace(/X/g, `(${X})`)); }, w = X => v.y0 + simp(t => -v.a * t + v.b * t * t, 0, X / v.k), g = s => near(F(s)(1.7), w(1.7), 1e-3) && near(F(s)(4.1), w(4.1), 1e-3); return g(ok) && q.opts.every(o => o.ok || !g(o.t)); },
  'k2-1-1': (v, q, ok) => ok === ['7v/(12g)', '175v²/(288g)'][q.part - 1] && near((4 / 3 - 3 / 4), 7 / 12) && near((16 / 9 - 9 / 16) / 2, 175 / 288), 'k2-1-2': (v, q, ok) => ok === 'v/(√3g)', 'k2-1-5': (v, q, ok) => { const t = hit(10, 0, 0, x => -x * tan(30), 10, 1e-3); return q.part == 1 ? ok === '2√3v/(3g)' && near(t, 2 * S(3) / 3) : ok === '4v²/(3g)' && near(H(10 * t, 5 * t * t), 40 / 3); },
  'k2-1-6': one(v => stair(v).n), KF7: one(v => stair(v).n), 'k2-2-3': one(v => Math.round(Math.atan2(v.vy, v.vx) * 180 / Math.PI)), 'k2-2-5': (v, q, ok) => ok === 'v²/g', 'k2-2-7': one(v => Math.round(Math.atan2(v.h, v.d) * 180 / Math.PI)), 'k2-2-9': (v, q, ok) => ok === ['4√(H₁H₂)', '√(2g(H₁＋H₂))'][q.part - 1],
  'k2-2-10': (v, q, ok) => { const t = hit(10 * cos(30), 5, 0, x => -x * tan(30), 10, 1e-3); return ok === 'v²/g' && near(10 * cos(30) * t * tan(30), 10); }, KF20: (v, q, ok) => ok === 'R 與 S 之間', KF22: (v, q, ok) => ok.includes('水平起步'),
  KG5: one(v => Math.round(Math.acos(v.vx / v.v) * 180 / Math.PI)), KG16: one(v => Math.round(Math.asin(v.vb / v.va) * 180 / Math.PI)),
  KG35: one(v => { const h = v.h / 100, w = v.w / 100, x = v.v * cos(v.th), y = v.v * sin(v.th); let p = 0; for (let t = 1e-4; t < 5; t += 1e-5) { const X = x * t, Y = y * t - 5 * t * t, n = Math.floor(X / w); if (Y < n * h && p === n) return n; if (Y >= n * h) p = n; } }),
};
export const SKIP1 = ['k2-2-11'];
export const TF = {
  KE4: (v, t) => { const T = v.T, l = v.l; return is(t, [['一週期內，擺球的平均速度', true], ['平均速率為零', false], ['平均速率為', 4 * l * Math.PI / 3 / T], ['最低點，平均速度', l / (T / 4)], ['平均加速度為零', true], ['平均速度為零', false], ['不為零', true], ['瞬時加速度為零', false]]); },
  KF3: (v, t) => { const s = t.replace(/<[^>]*>/g, ''); return is(s, [['vy/vx', v.k], ['y/x', v.k / 2], ['at/an', v.k], ['向量和', true], ['大小相加', false], ['水平加速度為零', true], ['水平加速度等於', false]]); },
  KF10: (v, t) => { const T = S(v.h / 5), d = v.v * v.t0; return is(t, [['秒時，球飛至', nums(t)[0] === v.t0], ['水平速度仍為', true], ['水平速度大於', false], ['高度為', v.h - 5 * v.t0 ** 2], ['落地點', v.v * T - d], ['反彈後', 2 * v.v * T - d]]); },
  KF16: (v, t) => { const h = 5 * v.t ** 2, u = S(5 * v.k); return is(t, [['高度為', h], ['初速為', u], ['歷時', S(h / 5)], ['水平位移', S(h * v.k)], ['速率為', H(u, S(20 * h))]]); },
  KG7: (v, t) => { const T = v.d / (v.v * cos(37)), h = 3.05 - (v.v * sin(37) * T - 5 * T * T); return is(t, [['力學能守恆', true], ['動能守恆', false], ['時大', h < 3.05], ['時小', h > 3.05], ['最高點經過', v.v * sin(37) / 10], ['中心經過', T], ['高度為', h]]); },
  KG8: (v, t) => is(t, [['仰角為', Math.round(Math.atan2(v.vy, v.vx) * 180 / Math.PI)], ['初速為', H(v.vx, v.vy)], ['射程為', v.vx * v.vy / 5], ['時間為', v.vy / 5], ['高度為', maxY(v.vy)]]),
  KG9: (v, t) => is(t, [['最大高度相等', true], ['最大高度較大', false], ['時間相等', true], ['時間較長', false], ['射程較大', v.a < v.b], ['射程相等', false], ['不會', true], ['會在空中', false]]) ?? near(nums(t).at(-2), sin(v.b) / sin(v.a), .0056),
  KG10: (v, t) => { const f = { 水平射程: a => Math.sin(a * Math.PI / 90), 飛行時間: a => Math.sin(a * Math.PI / 180), 最大高度: a => Math.sin(a * Math.PI / 180) ** 2, 全程的速: a => Math.sin(a * Math.PI / 180), 最高點的: a => Math.cos(a * Math.PI / 180) }[t.slice(0, 4)], [A, B, C] = [v.a, v.b, v.c].map(f), e = (x, y) => Math.abs(x - y) < 1e-9; if (t.includes('三者相同')) return false; const m = t.split('：').at(-1), V = { A, B, C }; for (let i = 0; i + 2 < m.length; i += 2) { const x = V[m[i]], y = V[m[i + 2]], o = m[i + 1]; if (!(o === '＞' ? x > y + 1e-9 : o === '＜' ? x < y - 1e-9 : e(x, y))) return false; } return true; },
  KG14: (v, t) => { const T = v.a + v.b, y = 5 * T, x = y / tan(v.th); return is(t, [['總時間', T], ['時刻為', T / 2], ['初速為', H(x, y)], ['最大高度', maxY(y)], ['距離為', x * (v.b - v.a)]]); },
  KG29: (v, t) => { const y = v.v * sin(v.th), T = v.a + v.b + v.c, Y = t => y * t - 5 * t * t; return is(t, [['花費', y / 5], ['仰角', v.th], ['高出水面', Y(v.a) - Y(T)], ['水平距離', v.v * cos(v.th) * T], ['到達最高點', nums(t)[0] === y / 10 || near(nums(t)[0], y / 10)]]); },
};
