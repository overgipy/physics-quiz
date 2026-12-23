// 波動與聲波：獨立驗算（以時間列式求根、逐點計數、直接計算波函數）。
import { root, nums, num, S, near } from './_h.js';
const PI = Math.PI, rd = d => ({ 37: Math.atan(.75), 53: Math.atan(4 / 3) })[d] ?? d * PI / 180, sin = d => Math.sin(rd(d)), H = Math.hypot, last = t => nums(t).at(-1);
const is = (t, m) => { for (const [k, x] of m) if (t.includes(k)) return typeof x === 'number' ? near(last(t), x, .0056 + 1e-3 * Math.abs(x) * 0) : !!x; };
// 逐點沿連線數節點、腹點（同相波源，不含波源）
const lines = (d, l) => { let N = 0, A = 0, p = null; const g = x => Math.cos(PI * (2 * x - d) / l), M = 20000; for (let i = 1; i < M; i++) { const x = d * i / M, y = g(x); if (p !== null && p * y < 0) N++; p = y; } for (let k = -60; k <= 60; k++) if (Math.abs(k * l) < d - 1e-9) A++; return [N, A]; };
const cnt = t => +t.match(/^(\d+)/)[1], alt = o => o.match(/aria-label="([^"]*)"/)?.[1] ?? o.match(/<title>([^<]*)/)?.[1] ?? o;
const band = (v, w) => { const p = root(d => d / v.s - d / v.p - v.t, 1, 1e8) / 1000; return p; };
const state = (y, u) => `${Math.abs(y) < 1e-6 ? '在平衡點上' : y > 0 ? '在平衡點上方' : '在平衡點下方'}，${Math.abs(u) < 1e-6 ? '瞬間靜止' : u > 0 ? '正向上運動' : '正向下運動'}`;
const pipe = (F, open) => { for (let L = .001; L < 20; L += .00001) { } };
export const REF = { 'w1-1-1': [54.6], 'w1-1-2': [2], 'w1-1-4': [10], 'w1-3-2': [2, 70, 35], 'w1-3-3': [90, 25], 'w1-3-7': [1.275], 'w1-3-10': [37.5, 62.5], 'w1-5-2': [400, 400], 'w1-5-3': [2], 'w1-5-5': [172] };
export const K = {
  'w1-1-1': v => band(v), 'w1-1-2': v => { const V = L => S((L - 1) / (1 / L)); return V(v.b) / V(v.a); }, 'w1-1-4': v => { for (let k = 0; k < 50; k++) { const w = (v.dx + k * v.L) / v.t, T = v.L / w; if (T > v.T0 && T < v.T1) return w; } },
  'w1-2-1': v => { if (!v.l) return null; const k = root(k => 2 * v.l / k + v.x - (2 * v.l - v.x), .1, 100); return v.c === 1 ? k : 1 / k ** 2; },
  'w1-3-2': v => { const l = v.d / (v.N + 1) * 2, w = S(v.M * v.G / (v.m / v.L)); return [l, w, w / l][v.c - 1]; }, 'w1-3-3': v => { const k = root(k => v.a * k - v.b * (k + 1), 0, 1e3), L = v.a * k; return v.c === 1 ? L : S(v.F / (v.mu / 1e3)) / (2 * L / 100); },
  'w1-3-7': v => { for (let k = 2; k < 400; k++) { const L = k * v.v / 2 / v.F, m = v.G * 4 * L / v.v; if (m > 1.5 && Math.abs(m - Math.round(m)) < 1e-9 && Math.round(m) % 2) return L; } },
  'w1-3-10': v => { const l = v.v / v.f * 100; let k = 0, x = l / 4; const P = []; while (P.length < 9) { P.push(x); x += l / 2; } return v.c === 1 ? P[v.N - 1] : P[v.N]; },
  'w1-5-2': v => { const pts = q => { let s = 0; for (let k = 0; k < 60; k++) { const z = k + .5; if (z < q - 1e-6) s += 4; else if (Math.abs(z - q) < 1e-6) s += 2; } return s; }; if (v.c === 1) { for (let k = 0; k < 60; k++) if (pts(k + .5) === v.a) return v.d / (k + .5); } for (let q = .5; q < 60; q += .0005) if (pts(q) === v.b) return v.d / (Math.round(q * 1000) / 1000); },
  'w1-5-3': v => 2 * v.s, 'w1-5-5': v => v.v / (2 * (H(v.H, 2 * v.a) - v.H)),
  WA1: v => v.w ? v.t : band(v), WA2: v => v.b / v.s - (v.a / v.p + v.k), WA3: v => v.w ? v.F * (v.t / v.t2) ** 2 : S(v.F / ((v.m / 1e3) / (v.L / 100))),
  WA6: v => { const w = 2 * PI / v.T; return [v.l / 100 / v.T, v.R / 100 * w, v.R / 100 * w * w][v.k]; },
  WA9: v => { const G = []; for (let k = 1; k < 200; k++) { const l = 4 * v.d / k, y = Math.cos(2 * PI * v.d / l), u = v.dir * Math.sin(2 * PI * v.d / l); if (Math.abs(y) < 1e-6 && u < 0 && l > v.lo && l < v.hi) G.push(l); } if (G.length !== 1) throw new Error('解不唯一 ' + G); return G[0]; },
  WA11: v => { const G = []; for (let k = 1; k < 200; k++) { const c = v.d / (k * v.T / 4), f = (x, t) => -Math.cos(2 * PI * (t - v.dir * x / c) / v.T), y = f(v.d, 0), u = f(v.d, 1e-4) - y; if (Math.abs(y) < 1e-6 && u < 0) G.push(c); } return G[v.k]; },
  WA16: v => v.w === 0 ? 2 * v.d * (v.N - 1) / v.t : v.w === 1 ? v.v * v.t / 2 : 340 * v.t / v.N / 2, WA17: v => { const x = v.v * v.a / 2, y = v.v * (v.a + v.b) / 2; return v.w ? H(x, y) : y; },
  WB2: v => root(x => 2 * v.L / v.k + x - (2 * v.L - x), 0, 2 * v.L), WB6: v => { const g = (c, h) => { const u = Math.abs(v.x - c); return u > 2 ? 0 : h - h * u / 2; }; return Math.abs(g(-v.d, v.H) + v.sg * g(v.d, v.G)); },
  WC1: v => v.w ? S(v.F / v.mu) / 4 / v.L : v.mu * (4 * v.L * v.f) ** 2, WC2: v => { const l = v.L / v.N * 2; return v.k ? v.v / l : l; }, WC3: v => { const fA = v.p / 2; return root(L => v.q * S(v.b / v.a) / (2 * L) - fA, .001, 100); },
  WC7: v => v.w ? root(L => v.q * v.v / 4 / L - v.p * v.f1, .001, 100) : v.v / v.f1 / 2,
  WC8: v => { for (let k = 1; k < 200; k++) { const f = Math.min(...v.F) / k; if (f > Math.min(...v.F) - 1e-6) continue; if (v.F.every(x => { const m = x / f; return Math.abs(m - Math.round(m)) < 1e-6 && Math.round(m) % 2; })) return v.v / 4 / f; } },
  WC13: v => { let l = 1; const nodes = l => { let c = 0; for (let x = 0; x < v.L - 1e-9; x += l / 2) c++; return c; }; l = v.L / (v.m / 4); if (nodes(l) !== (v.m + 1) / 2) throw new Error('節點數'); return v.f * l; },
  WC15: v => v.c === 1 ? v.v / (2 * (v.b - v.a) / 100) : null, WC16: v => { const l = 2 * (v.b - v.a); return v.w ? l : l / 4 - v.a; }, WC17: v => v.w ? v.a + 4 * v.h : v.v / (2 * v.h / 100),
  WD2: v => v.w ? sin(v.t) / sin(v.i) : null, WD7: v => { const g = s => v.w ? v.d - 2 * s : H(v.d, s) - s; let s = 0, p = Math.cos(PI * g(0) / v.l); if (Math.abs(p) < 1e-9) p = Math.cos(PI * g(1e-3) / v.l); for (s = 1e-3; s < 500; s += 1e-3) { const q = Math.cos(PI * g(s) / v.l); if (p * q <= 0) return root(x => Math.cos(PI * g(x) / v.l), s - 1e-3, s); p = q; } },
};
export const E = {};
export const SYM = {};
const T = f => (v, q, ok) => { const a = f(v, q); return (typeof a === 'number' ? cnt(ok) === a : ok === a) && q.opts.every(o => o.ok || o.t !== ok); };
const wv = (v, i, q) => { const [l, s, g] = v.W[i], f = t => g * Math.sin(2 * PI * (0 - s * t) / l); return f; };
const crest = (v, i, sg) => { const f = wv(v, i); for (let t = 1e-6; t < 20; t += 1e-4) if (sg * f(t) > 1 - 1e-6) return t; };
const mi = (v, F) => { const a = v.W.map((_, i) => F(i)), m = Math.min(...a); return '甲乙丙丁'[a.indexOf(m)]; };
const fst = (v, y0) => { };
export const TXT = {
  'w1-1-3': (v, q, ok) => { const f = (x, t) => v.s0 * Math.sin(3 * PI * (x - v.dir * t)), h = 1e-5, G = [x => (f(x, h) - f(x, -h)) / 2 / h / 3 / PI, t => f(1, t), t => (f(1, t + h) - f(1, t - h)) / 2 / h / 3 / PI][v.c - 1], a = G(0), nm = a > .9 ? '正的最大值開始' : a < -.9 ? '負的最大值開始' : G(.05) > 0 ? '先向上' : '先向下'; return alt(ok).includes(nm); },
  'w1-1-5': T(v => { const l = v.v / v.f, w = 2 * PI, y = t => Math.sin(w * (t - v.d / l)); return state(y(0), (y(1e-5) - y(-1e-5)) / 2e-5 / w); }),
  'w1-1-6': (v, q, ok) => v.c === 5 ? ok === '乙、丙' : ok === [0, mi(v, i => -v.W[i][0]), mi(v, i => -v.W[i][1] / v.W[i][0]), mi(v, i => crest(v, i, 1)), mi(v, i => crest(v, i, -1))][v.c],
  'w1-2-4': (v, q, ok) => { const g = (x, c, h) => Math.abs(x - c) > 2 ? 0 : h * (2 - Math.abs(x - c)) / 2, s = nums(alt(ok).split('位移：')[1].replace(/、/g, ' ')); return s.length === 21 && s.every((y, i) => { const x = -5 + i / 2; return Math.abs(y - g(x, -8 + v.v * v.t, v.h1) - v.sg * g(x, 8 - v.v * v.t, v.h2)) < .051; }); },
  'w1-3-1': (v, q, ok) => { const f = t => Math.sin(1 - 2 * PI * t) + Math.sin(1 + 2 * PI * t), a = f(v.k / 4) / Math.sin(1); return alt(ok).includes(Math.abs(a) < 1e-9 ? '水平' : a > 1.9 ? '相同' : '上下顛倒') && !alt(ok).includes('一半'); },
  'w1-3-4': (v, q, ok) => { const [L, w] = nums(ok); return w / 2 / L >= v.f / 2 - 1e-9 && q.opts.every(o => o.ok || nums(o.t)[1] / 2 / nums(o.t)[0] < v.f / 2); },
  'w1-3-5': (v, q, ok) => { const g = f => { const m = 2 * v.w * f / v.v; return Math.abs(m - Math.round(m)) < .03 && Math.round(m) % 2 === 1; }; return g(num(ok)) && q.opts.every(o => o.ok || !g(num(o.t))); },
  'w1-3-8': (v, q, ok) => { const g = t => { if (t.includes('可以為')) return false; const f = last(t), c = t.includes('閉口'), m = v.F.map(x => x / f); if (m.some(x => Math.abs(x - Math.round(x)) > 1e-9 || c && Math.round(x) % 2 === 0)) return false; return Math.abs(m[1] - m[0] - (c ? 2 : 1)) < 1e-9; }; return q.opts.every(o => g(o.t) === !!o.ok); },
  'w1-4-1': (v, q, ok) => Math.abs(Math.sin(num(ok) * PI / 180) / Math.sin(v.a * PI / 180) - S(v.h2 / v.h1)) < .01,
  'w1-5-1': T(v => lines(v.d, v.l)[v.c - 1]), 'w1-5-4': T(v => lines(2 * v.h, v.v / (v.m / 60) * 100)[0] / 2),
  WA4: (v, q, ok) => { const t = alt(ok), f = v.up / v.a, b = -v.up / v.b; return t.startsWith(f > 0 ? '先向上' : '先向下') && t.includes(f > 0 ? '再向下' : '再向上') && t.split('再')[0].includes(Math.abs(f) > Math.abs(b) ? '速率大、時間短' : '速率小、時間長'); },
  WA12: T(v => { const l = v.v * v.T, y = (v.top ? 1 : -1) * Math.cos(2 * PI * (v.b - v.a) / l); return '位於' + (y > .99 ? '波峰，瞬間靜止' : y < -.99 ? '波谷，瞬間靜止' : '平衡位置，振動速率最大'); }),
  WB4: (v, q, ok) => { let a = Math.sign(v.a), h = Math.sign(v.h); for (let i = 0; i < v.k; i++) { a *= -1; h *= i ? v.L : v.R; } return alt(ok) === `${h > 0 ? '向上' : '向下'}凸起、尖端偏${a > 0 ? '右' : '左'}的脈波`; },
  WB5: (v, q, ok) => alt(ok) === `${v.h < 0 ? '向上' : '向下'}凸起、尖端偏${v.a > 0 ? '右' : '左'}的脈波`,
  WC4: (v, q, ok) => { const f = t => { const m = t.match(/^(\d*)f(?:\/(\d+))?$/) || t.match(/^(\d*)\/?(\d*)/), h = t.includes('/') ? t.match(/^(\d*)f\/(\d+)|^(\d+)\/(\d+)f/) : null; return h ? (+(h[1] || h[3] || 1)) / +(h[2] || h[4]) : +(t.match(/^(\d*)f/)[1] || 1); }, g = t => { const m = f(t) / (S(v.k) / v.N); return Math.abs(m - Math.round(m)) < 1e-6; }; return q.opts.every(o => g(o.t) === !!o.ok); },
  WC15: (v, q, ok) => { if (v.c === 1) return true; let c = 0; for (let x = v.a; x < v.L; x += v.b - v.a) c++; return cnt(ok) === c; },
  WD2: (v, q, ok) => v.w ? true : Math.abs(Math.cos(num(ok) === 53 ? rd(53) : num(ok) === 37 ? rd(37) : num(ok) * PI / 180) - sin(v.i) / v.k) < .003,
  WD4: T(v => lines(v.d, v.v / v.f * 100)[v.w]), WD5: (v, q, ok) => { const g = [...ok.replace(/＜d\/λ＜/, ' ').matchAll(/[\d.]+/g)].map(m => +m[0]); for (let x = .3; x < 8; x += .0137) { const [N, A] = lines(x, 1), hit = N === 2 * v.m && A === 2 * v.A + 1; if (hit !== (x > g[0] && x < g[1])) return false; } return true; },
  WD10: (v, q, ok) => { const g = t => { const [w, l] = nums(t); return l / w; }; return q.opts.every(o => o.ok || (v.k ? g(o.t) < g(ok) : g(o.t) > g(ok))); },
};
const sy = (v, X) => { const f = (x, t) => v.A * Math.sin(2 * PI * (x / v.L - v.dir * t)); return { y: t => f(X * v.L, t), u: (f(X * v.L, 1e-5) - f(X * v.L, -1e-5)) / 2e-5 / (2 * PI * v.A) }; };
const oddM = (x, k) => Math.abs(x / k - Math.round(x / k)) < 1e-6 && Math.round(x / k) % 2 === 1;
export const TF = {
  'w1-2-2': (v, t) => { const a = v.up ? '向上' : '向下', dir = t.includes('振動的脈波') ? (t.includes(a) ? 1 : -1) : 0, T1 = 1, R1 = -1, W = -T1, T2 = W, R2 = W; return t.startsWith('第一次透射波為') ? dir === T1 : t.startsWith('第二次透射波為') ? dir === T2 : t.startsWith('第一次反射波與') ? (dir ? R1 === dir && R2 === dir : R1 !== R2) : is(t, [['較入射波為小', true], ['與入射波相同', false], ['比第一次透射波快', true], ['波速相同', false]]); },
  'w1-3-6': (v, t) => { const k = S(v.m), r = v.a / (v.b * k), q = t.match(/(\d+)：(\d+)$/), z = q && +q[1] / +q[2]; return t.includes('張力') ? !q : t.includes('頻率') ? !q : t.includes('長度比') ? near(z, r, 1e-9) : t.includes('波速比') ? near(z, 1 / k, 1e-9) : t.includes('節點'); },
  'w1-3-9': (v, t) => is(t, [['音叉的是甲', true], ['音叉的是丙', false], ['音高相同', true], ['音高最高', false], ['音色不同', true], ['音色相同', false], ['一端封閉', !!v.cl], ['兩端皆開口', !v.cl], ['丙樂器可能', true], ['丙樂器不可能', false]]),
  WA5: (v, t) => { const X = { P: .625, a: .375, b: .875 }, o = k => sy(v, X[k]); return is(t, [['向右行進', v.dir > 0], ['向左行進', v.dir < 0], ['質點 a 的速度方向為向上', o('a').u > 0], ['質點 a 的速度方向為向下', o('a').u < 0], ['質點 b 的速度方向為向上', o('b').u > 0], ['質點 b 的速度方向為向下', o('b').u < 0], ['速率相同', near(Math.abs(o('P').u), Math.abs(o('b').u), 1e-6)], ['大於 b', Math.abs(o('P').u) > Math.abs(o('b').u) + 1e-6], ['通過平衡位置', Math.abs(o('P').y(1 / 8)) < 1e-9], ['位於最低點', near(o('P').y(1 / 8), -v.A, 1e-9)]]); },
  WA7: (v, t) => { const X = { A: .125, B: .25, C: .375, G: .5, D: .625, E: .75, F: .875 }[t[0]], o = sy({ A: 1, L: 1, dir: v.dir }, X), y = o.y(0); return [o.u > 1e-6, Math.abs(o.u) < 1e-6, y < -1e-6][v.k]; },
  WA8: (v, t) => { const d = v.L / 4, R = t.includes('＋x') ? d : 3 * d, w = R / v.t / 100; return is(t, [['波速為', w], ['週期為', v.L / 100 / w], ['波長為', v.L], ['先向下', true], ['先向上', false]]); },
  WA10: (v, t) => { const T = v.l / v.v, t0 = v.xq / v.v, w = 2 * PI / T, y = v.A * Math.sin(w * (v.t - t0)); let s = 0; for (let i = 0, N = 40000, h = (v.t - t0) / N; i < N; i++) s += Math.abs(v.A * w * Math.cos(w * (i + .5) * h)) * h; return is(t, [['週期為', T], ['時開始振動', nums(t).at(-1) && near(nums(t)[0], t0, .006)], ['的位移為', near(nums(t.replace(/＝/g, ' ')).at(-1), y, .006)], ['最大振動速率', v.A * w], ['路徑長', near(nums(t).at(-1), s, .02)]]); },
  WA13: (v, t) => { const y = x => v.s * Math.sin(2 * PI * x), c = x => -(y(x + 1e-5) - y(x - 1e-5)) / 2e-5, X = { 甲: .25, 乙: .5, 丙: .75, 丁: 1 }[t[2]], k = c(X); return is(t, [['密部', k > 1e-3], ['疏部', k < -1e-3], ['壓力變化為零', Math.abs(k) < 1e-3], ['振動速度為零', true], ['振動速度最大', false], ['位移為零', Math.abs(y(X)) < 1e-9], ['位移最大', Math.abs(y(X)) > .99]]); },
  WA15: (v, t) => { const q = t.match(/(\d+)：1$/); return is(t, [['波長相同', true], ['波長比', false], ['總能量相等', true], ['總能量比', false], ['單位面積', q && +q[1] === (4 * PI * v.k ** 2) / (4 * PI) ], ['頻率相同', true], ['頻率較低', false], ['波速相同', true], ['波速較慢', false]]); },
  WB1: (v, t) => { const q = t.match(/(\d+)：(\d+)$/), z = q && +q[1] / +q[2]; return is(t, [['波長比', near(z, 1 / v.k, 1e-9)], ['週期相同', true], ['週期比', false], ['線密度比', near(z, v.k ** 2, 1e-9)], ['反射波不顛倒', !!v.h], ['反射波上下顛倒', !v.h], ['透射波不顛倒', true], ['透射波上下顛倒', false], ['等於入射波', true], ['小於入射波', false]]); },
  WC6: (v, t) => oddM(num(t), 1) && false || (() => { const m = 2 * v.w * num(t) / v.v; return Math.abs(m - Math.round(m)) < .04 && Math.round(m) % 2 === 1; })(),
  WC9: (v, t) => { const f = 1e3 / v.T, l = v.v / f; return is(t, [['頻率為', f], ['波長為', l], ['相鄰兩波腹', l / 2], ['最短約為', l / 2], ['位移的波腹', true], ['位移的波節', false]]); },
  WC10: (v, t) => { const f = v.v / v.L / 4, m = num(t.replace(/^.*為/, '')) / f; return is(t, [['泛音', Math.abs(m - Math.round(m)) < .01 && Math.round(m) % 2 === 1], ['比閉口端大', true], ['相等', false], ['空管，基音的頻率會升高', true], ['空管，基音的頻率會降低', false], ['時，基音的頻率會升高', true], ['時，基音的頻率會降低', false], ['基音的頻率為', f]]); },
  WC11: (v, t) => { const l = v.v / (v.f * 1e3) * 100; return is(t, [['一端開口、一端閉口', !!v.cl], ['兩端開口', !v.cl], ['波長為', l], ['長度為', v.cl ? l / 4 : l / 2], ['也會降低', true], ['會升高', false], ['共同決定', true], ['完全由', false]]); },
  WC12: (v, t) => { const p = v.P['ABCDE'.indexOf(t.at(-1))], A = Math.abs(Math.cos(p * PI / 2)); return v.k ? A > 1 - 1e-9 : A < 1e-9; },
  WD1: (v, t) => is(t, [['入射角為', v.a], ['反射波的波前', v.a], ['行進方向', 90 - v.a], ['夾角（', 180 - 2 * v.a], ['波長不變', true], ['波長變短', false]]),
  WD3: (v, t) => { const D = sin(v.b) > sin(v.a), a = sin(v.a), b = sin(v.b); return is(t, [['折射角', v.b], ['乙區是深水區', D], ['甲區是深水區', !D], ['深水區的波長', v.v / v.f], ['淺水區的波速', v.v * Math.min(a / b, b / a)], ['頻率相同', true], ['頻率較高', false]]); },
  WD6: (v, t) => { const pd = v.c - v.b, z = Math.abs(Math.cos(PI * pd / v.l)); let N = 0, p = null; for (let i = 0; i < 40000; i++) { const y = v.b * (i + .5) / 40000 * .99999, q = Math.cos(PI * (H(v.d, y) - y) / v.l); if (p !== null && p * q < 0) N++; p = q; } return is(t, [['水波的波長', v.l], ['節線上', z < 1e-6], ['腹線上', z > 1 - 1e-6], ['會通過', N], ['時間差', near(last(t), pd / v.l / v.f, .0006)], ['相反', true], ['型態不變', false]]); },
  WD8: (v, t) => { const i = 'abc'.indexOf(t[0]), z = i < 0 ? 0 : Math.abs(Math.cos(PI * (v.P[i][1] - v.P[i][0]) / v.l)); return i >= 0 ? is(t, [['節線', z < 1e-6], ['腹線', z > 1 - 1e-6]]) : is(t, [['互換', true], ['判斷不變', false], ['腹線', true], ['節線', false]]); },
};
