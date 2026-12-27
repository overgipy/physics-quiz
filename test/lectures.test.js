// 講義範例驗算。1) 原題答案對照講義；2) 新數字的答案用模擬、解聯立或向量計算重算，不沿用題庫公式。
import { lectures } from '../src/data/curriculum.js'; import { make, near } from '../src/engine/generator.js'; import { judge } from '../src/engine/evaluator.js';
const G = 10, rad = d => (d === 37 ? Math.asin(.6) : d === 53 ? Math.asin(.8) : d * Math.PI / 180), { sin, cos, PI, hypot, sqrt } = Math;
const solve = (A, b) => { const n = b.length; A = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; for (let j = 0; j < n; j++) if (j !== i) { const k = A[j][i] / A[i][i]; for (let q = i; q <= n; q++) A[j][q] -= k * A[i][q]; } } return A.map((r, i) => r[n] / r[i]); };
const memo = {}, M = (k, f) => memo[k] ??= f(), bis = (f, a = 0, b = 1e4) => { for (let i = 0; i < 100; i++) { const x = (a + b) / 2; f(x) < 0 ? a = x : b = x; } return a; };
// 一維模擬：acc(x,v,t)，stop 時停止
const run = (x, v, acc, stop, h = 2e-5) => { let t = 0; while (!stop(x, v, t) && t < 200) { const a = acc(x, v, t); x += v * h + a * h * h / 2; v += a * h; t += h; } return { x, v, t }; };
const circ = (R, w, t) => { const p = s => [R * cos(w * s), R * sin(w * s)], h = 1e-4, d = (a, b, k) => a.map((q, i) => (q - b[i]) / k), v = s => d(p(s + h), p(s - h), 2 * h); return { v: hypot(...v(0)), a: hypot(...d(v(h), v(-h), 2 * h)), av: hypot(...d(p(t), p(0), t)), aa: hypot(...d(v(t), v(0), t)) }; };
const atw = (p, q) => solve([[p, 1], [q, -1]], [p * G, -q * G]);              // [a, T]
const mov = (p, q, G) => solve([[p, -2], [2 * q, 1]], [-p * G, q * G]);        // [a左, T]
const shm = (R, w, s) => { const h = 1e-5, x = t => R * sin(w * t), t = Math.asin(s) / w; return { v: Math.abs(x(t + h) - x(t - h)) / 2 / h, a: Math.abs(x(t + h) - 2 * x(t) + x(t - h)) / h / h, t }; };
const pf = (f, a, b) => { for (let t = a + 1e-6; ; t += 1e-4) if (f(t) * f(t + 1e-4) <= 0) return t; };
const c = (v, m) => m[v.c](v);
const K = {
  '4-1-2': v => bis(F => v.W + F - v.Tm), '4-2-1': v => 60 / (60 / v.a + 60 / v.b), '4-2-2': v => { const B = v.M * (G - v.a); return bis(x => B - (v.M - x) * G - (v.M - x) * v.a, 0, v.M); }, '4-2-3': v => bis(x => 2 * x * cos(rad(v.th)) - 1 - v.k),
  '4-2-4': v => { const a = run(0, v.v0, () => G, x => x >= v.h).v, b = bis(u => u * u / 20 - v.h2, 0, 50); return v.m * (a + b) / v.t + v.m * G; },
  '4-2-6': v => c(v, { h: v => M('h' + v.W + v.f + v.v, () => run(0, v.v, () => -(v.W + v.f) / (v.W / G), (x, u) => u <= 0).x), v: v => { const h = K['4-2-6']({ ...v, c: 'h' }); return M('u' + v.W + v.f + v.v, () => run(0, 0, () => (v.W - v.f) / (v.W / G), x => x >= h).v); } }),
  '4-2-7': v => { const t = rad(v.th), a = G * sin(t); return (v.M + v.m) * G - v.m * a * sin(t); }, '4-2-8': v => { const k = bis(F => F * cos(rad(v.th)) - v.m * G); return k * sin(rad(v.th)) / v.m; },
  '4-2-9': v => c(v, { T: v => bis(T => T - v.m * G - v.m * v.a), up: v => M('up' + v.v0 + v.a, () => { let y = 0, u = v.v0, f = 0, w = 0, t = 0, h = 2e-5; do { y += u * h - G * h * h / 2; u -= G * h; f += w * h + v.a * h * h / 2; w += v.a * h; t += h; } while (y > f); return t; }), dn: v => M('dn' + v.h + v.a, () => { let y = v.h, u = 0, f = 0, w = 0, t = 0, h = 2e-5; do { y += u * h - G * h * h / 2; u -= G * h; f += w * h + v.a * h * h / 2; w += v.a * h; t += h; } while (y > f); return t; }) }),
  '4-2-10': v => { const [N, a] = solve([[cos(rad(v.th)), 0], [sin(rad(v.th)), -1]], [G, 0]); return a; }, '4-2-11': v => v.m * G - v.m * (G * sin(rad(v.th))) * sin(rad(v.th)), '4-2-12': v => bis(N => N - v.m * G - v.m * v.a),
  '4-2-13': v => c(v, { a: v => (v.hi - v.m) * G / v.m, d: v => M('d' + v.a + v.t1 + v.t2, () => run(0, 0, (x, u, t) => t < v.t1 ? v.a : t < v.t1 + v.t2 ? 0 : -v.a, (x, u, t) => t >= 2 * v.t1 + v.t2, 1e-4).x) }),
  '4-3-2': v => bis(N => N + v.dn - v.me - v.up), '4-3-3': v => { let u = 0; for (let i = 0; i < 1000; i++) u += v.F / v.m * v.t / 1000; return u; }, '4-3-4': v => { const [a, Ta, Tb] = solve([[v.a, 1, 0], [v.c, -1, 1], [v.b, 0, -1]], [v.F, 0, 0]); return v.p ? Ta : Tb; },
  '4-3-5': v => { const s = sin(rad(v.th)), [a, N] = solve([[v.M, s], [v.m, -s]], [v.F, 0]); if (N * cos(rad(v.th)) > v.m * G) throw Error('B 離地'); return N; },
  '4-3-6': v => { const [a, A, B] = solve([[1, 1, 0], [2, -1, 1], [3, 0, -1]], [v.k - 1, -2, -3]); return v.c === 'a' ? a : A + B / v.kb; }, '4-3-7': v => atw(v.k + 1, v.k - 1)[1] / (v.k * G),
  '4-3-8': v => { const s = sin(rad(30)), [a] = solve([[v.b, 1], [v.a, -1]], [v.b * G * s, -v.a * G * s]); return a * v.t ** 2 / 2; },
  '4-3-9': v => { const [a, T] = atw(v.p, v.q); return c(v, { a: () => a, T: () => T, v: () => M('9v' + v.p + v.q + v.h, () => run(0, 0, () => a, x => x >= v.h).v), H: () => { const u = K['4-3-9']({ ...v, c: 'v' }); return M('9H' + v.p + v.q + v.h, () => run(v.h, u, () => -G, (x, w) => w <= 0).x); } }); },
  '4-3-10': v => { const [a, T] = mov(v.p, v.q, v.u); return { a, b: 2 * a, T }[v.c]; }, '4-3-11': v => { const T = v.k, a1 = T - 1, a = (a1 + 0) / 2; return v.c === 'a' ? a : bis(F => F - v.p - 2 * T - v.p * a); },
  '4-4-1': v => bis(t => .1 + .3 * (t - 1) - v.us, 1, 3), '4-4-2': v => { const s = sin(rad(v.th)), q = cos(rad(v.th)), f = z => solve([[1, z * s], [-v.u, q]], [1, 0])[1]; return f(1) / f(-1); },
  '4-4-3': v => M('43' + v.v0 + v.th + v.u, () => { const s = sin(rad(v.th)), q = cos(rad(v.th)), A = run(0, v.v0, () => -G * s - v.u * G * q, (x, u) => u <= 0).x; return run(0, 0, () => G * s - v.u * G * q, x => x >= A).v; }),
  '4-4-4': v => { const g0 = v.uk * (v.m + v.M) * G; if (v.F <= v.us * (v.m + v.M) * G) throw Error('未滑動'); const a = (v.F - g0) / (v.m + v.M); return a <= v.us * G ? a : (v.F - g0 - v.uk * v.m * G) / v.M; },
  '4-4-6': v => { const [T, a] = solve([[1, 0], [1, -2]], [1, -v.s * v.u * 2]); return (v.k + 3) * a; },
  '4-4-7': v => M('47' + v.v + v.uk + v.L, () => run(0, 0, (x, u) => u < v.v ? v.uk * G : 0, x => x >= v.L).t), '4-4-8': v => M('48' + v.v + v.L, () => run(0, 0, (x, u) => G * .5 + (u < v.v ? 1 : -1) * G * cos(PI / 6) / sqrt(3), x => x >= v.L).t),
  '5-1-1': v => { const w = 2 * PI / 60; if (v.c === 'w') return w; const q = circ(v.R, w, v.t || 1); return q[v.c]; }, '5-1-2': v => { const q = circ(1, 1, 2 * PI / v.k); return v.c === 'dv' ? q.aa * 2 * PI / v.k : v.u === 'v' ? q.av / q.v : q.aa / q.a; },
  '5-1-3': v => { const w = 7, C = w * v.b / v.c, Dd = w * v.a / v.d; return C / Dd; }, '5-1-4': v => { let mx = 0, mn = 1e9; const vx = v.v * cos(rad(v.th)), vy = v.v * sin(rad(v.th)); for (let i = 0; i <= 2000; i++) { const y = vy * (1 - i / 1000), s = hypot(vx, y), R = s ** 3 / Math.abs(vx * G); mx = Math.max(mx, R); mn = Math.min(mn, R); } return v.c === 'max' ? mx : mn; },
  '5-1-7': v => { const T2 = bis(T => T * v.c2 - 1), T1 = bis(T => T * v.c1 - v.k - 1); return v.c === 'T2' ? T2 : T1 / T2; }, '5-1-8': v => { const t = rad(v.th); return bis(w => (w * w * v.h * sin(t)) * sin(t) - G * cos(t)); }, '5-1-10': v => Math.min(...[v.a, v.b].map(R => bis(x => x * x / R - v.u * G))),
  '5-2-1': v => { const q = shm(v.R, v.w, { v: 0, a: .99999999, vx: .5, ax: .5, t: .5 }[v.c]); return v.c === 't' ? pf(t => v.R * sin(v.w * t) - v.x, 0) : q[v.c[0]]; }, '5-2-2': v => { const R = bis(R => R * R - v.a ** 2 - v.b ** 2, 0, 100); const w = v.w; if (Math.abs(w * sqrt(R * R - v.a ** 2) - v.b * w) > 1e-6) throw Error('不一致'); return v.c === 'R' ? R : R * w; },
  '5-2-3': v => { const x = t => (v.R || 1) * cos(v.w * t + PI / (v.k || 6)), h = 1e-4, d = t => (x(t + h) - x(t - h)) / 2 / h, a = t => (x(t + h) - 2 * x(t) + x(t - h)) / h / h; let m = 0, am = 0; if (v.c === 'vm' || v.c === 'am') for (let t = 0; t < 7; t += .001) { m = Math.max(m, Math.abs(d(t))); am = Math.max(am, Math.abs(a(t))); } return { T: () => pf(x, pf(x, pf(x, 0) + .01) + .01) - pf(x, 0), tm: () => pf(x, 0), v0: () => Math.abs(d(0)), a0: () => Math.abs(a(0)), vm: () => m, am: () => am }[v.c](); },
  '5-2-4': v => { const y = t => (v.R || 1) * sin(PI * t / v.m + PI / 6); return { T: () => 2 * (pf(y, pf(y, 0) + .01) - pf(y, 0)), tm: () => pf(y, 0), av: () => Math.abs(y(v.t) - y(0)) / v.t }[v.c](); },
  '5-2-5': v => { const w = 2 * PI / v.T; return { R: () => bis(R => R * w * w - v.am), v: () => { let u = 0; const N = 4000; for (let i = 0; i < N; i++) u += v.am * sin(w * v.T / 4 * (i + .5) / N) * v.T / 4 / N; return u; }, t: () => pf(t => sin(w * t) - .5, 0) }[v.c](); },
  '5-2-7': v => { const s = { F: () => v.k * v.x / 100, a: () => v.k * v.x / 100 / v.m }; if (s[v.c]) return s[v.c](); const key = [v.k, v.x, v.m, v.A].join(); const e = M('7' + key, () => { let x = v.A / 100, u = 0, t = 0, h = 2e-6, r = {}; while (x > 0) { u -= v.k / v.m * x * h; x += u * h; t += h; if (r.v === undefined && x <= v.x / 100) { r.v = -u; r.t0 = t; } } r.t = t - r.t0; return r; }); return e[v.c]; },
  '5-2-8': v => { const s = v.k * (v.q + 1), l = s / v.q, per = M('8' + [v.k, v.q, v.m], () => { let x = 1, u = 0, t = 0, h = 2e-6; while (x > 0) { u -= (s + l) / v.m * x * h; x += u * h; t += h; } return 4 * t; }); return per; },
  '5-2-9': v => bis(A => v.k * A / (v.a + v.b) - v.u * G), '5-2-11': v => v.c === 'N' ? 1 + (1 - v.f) : bis(T => 1e9 * (G - (2 * PI / T) ** 2 * v.R / 100), 1e-3, 1e3),
};
// 把選項文字換成數值，例如 2π√(1/1800)、3√3/(2π)
const val = s => { let t = s.replace(/−/g, '-').replace(/ .*$/, '').replace(/[va]$/, ''); if (t === '') t = '1'; t = t.replace(/π²/g, 'Q').replace(/π/g, 'P').replace(/√(\d+)/g, 'sqrt($1)').replace(/√\(/g, 'sqrt(').replace(/(\d|P|Q|\))(?=[PQs(])/g, '$1*'); return Function('sqrt', 'P', 'Q', 'return ' + t)(Math.sqrt, PI, PI * PI); };
// 講義原題答案（講義上印有答案或解法者）
const REF = { '4-1-2': 0, '4-2-4': [18], '4-2-7': [160], '4-2-12': [600, 750, 450, 720], '4-2-13': [2, 100], '4-3-2': [70, 40, 110], '4-3-3': [8, 6, 4, 3], '4-3-8': [1.5], '4-4-2': [.62 / .98], '4-4-4': [2.6, 26 / 3], '4-4-6': [3, 7], '4-4-7': [2.5], '4-4-8': [2.1], '5-1-1': [PI / 3, PI / 30, PI * PI / 90, 2 / 9, PI / 135], '5-1-3': [2 / 15], '5-2-8': [2 * PI * sqrt(1 / 1800)], '5-2-9': [.5] };
let bad = 0, tot = 0, num = 0; const checked = new Set(), noted = new Set(), N = +process.argv[2] || 300;
for (const it of lectures) for (let s = 0; s <= N; s++) {
  let qs; try { qs = make(it, s * 7331 + 1, false, s === 0); } catch (e) { bad++; console.log(e.message); break; }
  let stop = false; const E = (m, q) => { bad++; stop = true; console.log(it.id, q.part, m, JSON.stringify(q.v), q.ans, q.opts?.map(o => o.t.slice(0, 40))); };
  qs.forEach((q, i) => { tot++; if (stop) return;
    const vis = q.stem + q.q + q.why.join() + (q.kind === 'pic' ? '' : (q.opts || []).map(o => o.t + (o.why ?? '')).join()) + (q.miss || []).map(m => m[1]).join(), txt = vis + q.fig + JSON.stringify(q.opts || q.miss);
    if (!/^(KH|k3-0|QH1)/.test(it.id) && /\d\.\d{4,}/.test(vis)) return E('小數過長 ' + vis.match(/.{12}\d\.\d{4,}/)?.[0], q);
    if (/NaN|undefined|Infinity|null|\[object/.test(txt)) return E('格式 ' + txt.match(/.{20}(NaN|undefined|Infinity|null|\[object)/)?.[0], q);
    if (q.opts && new Set(q.opts.map(o => o.t)).size !== q.opts.length) return E('重複選項', q);
    if (['one', 'pic'].includes(q.kind) && (q.opts.length !== 4 && !(q.first && q.opts.length === 5) || q.opts.filter(o => o.ok).length !== 1 || q.opts.some(o => !o.ok && !o.why))) return E('選項', q);
    if (q.kind === 'fill' && (q.miss.some(m => judge(q, String(m[0])).ok || !m[1]) || !judge(q, String(+q.ans.toFixed(q.dp ?? 2))).ok || !q.miss.length)) return E('填充', q);
    if (q.kind === 'fill' && q.miss.some((m, a) => q.miss.some((k, b) => b < a && near(m[0], k[0], q.dp)))) return E('常見錯誤重複', q);
    const right = q.kind === 'fill' ? q.ans : q.kind === 'one' ? q.opts.find(o => o.ok).t : null, f = K[it.id];
    if (q.v && f && (q.kind === 'fill' || q.v.c || right) && !['5-1-5', '5-1-9'].includes(it.id)) {
      const want = f(q.v), got = typeof right === 'string' ? val(right) : right; num++; checked.add(it.id + '/' + q.part);
      if (!(Math.abs(want - got) <= 4e-3 * Math.max(Math.abs(want), 1e-3) + 1e-4 + (typeof right === 'string' && !/[π√/]/.test(right) ? .005 : 0))) return E('答案應為 ' + want + ' 題庫 ' + got, q);
      if (q.kind === 'one') for (const o of q.opts) if (!o.ok) { let x; try { x = val(o.t); } catch { continue; } if (Math.abs(x - want) < 1e-3 * Math.abs(want)) return E('錯誤選項數值等於正解 ' + o.t, q); }
    } else if (s && right !== null && !noted.has(it.id + '/' + q.part)) noted.add(it.id + '/' + q.part);
    if (s === 0 && REF[it.id]?.[i] !== undefined && Math.abs((typeof right === 'string' ? val(right) : right) - REF[it.id][i]) > .006) return E('與講義不符', q);
    if (it.id === '4-4-1' && q.kind === 'pic') { let u = 0; const h = 1e-3, F = t => t < 1 ? 0 : t < 3 ? .1 + .3 * (t - 1) : t < 4 ? .2 : 0; for (let t = K['4-4-1'](q.v); t < 5; t += h) u += (F(t) - .2) * G * h; if (u <= 0) return E('5 秒前已停止', q); }
    if (it.id === '5-1-5' && q.v.c === 'T') { const m = q.v.m, T = [0, 1, 2].map(j => m.reduce((a, x, k) => a + (k >= j ? x * (k + 1) : 0), 0)), r = right.split('：').map(Number); if (T.some((x, j) => Math.abs(x / T[2] - r[j] / r[2]) > 1e-9)) return E('張力比', q); }
    if (it.id === '5-1-9' && q.v.c === 'f') { const w = q.v.k > 2 ? 'A' : q.v.k < 2 ? 'C' : 'A 與 C'; if (!right.startsWith(w) || (w === 'A') !== (right === 'A')) return E('摩擦力', q); }
    if (it.id === '5-1-6') { const { k, e } = q.v, X = [k * e[0] ** 2, e[1] ** 2 / k, k / e[2] ** 2, e[3] / k]; for (const o of q.opts) { const j = ['角速度', '速率', '週期', '動能'].findIndex(z => o.t.includes(`的${z}比`)), y = Function('return ' + o.t.split('F₁/F₂＝')[1])(); if ((Math.abs(y - X[j]) < 1e-9) !== o.ok) return E('比值判斷', q); } }
    if (it.id === '4-4-5') { const a = (q.v.F2 - 1.2) / 3; for (const o of q.opts) { const m = o.t.match(/加速度均為 ([\d.]+)g/) || o.t.match(/摩擦力為 ([\d.]+)Mg/); if (m) { const y = o.t.includes(`F＝${q.v.F2}Mg`) ? a : 0; if ((Math.abs(+m[1] - y) < .006) !== o.ok) return E('敘述判斷', q); } } }
  });
  if (stop) break;
}
console.log(`講義範例 ${lectures.length} 個，${tot} 小題次，數值重算 ${num} 次（${checked.size} 個小題），錯誤 ${bad}`);
console.log('未以數值重算（觀念或已另行檢查）：', [...noted].join(' '));
if (bad) process.exit(1);
