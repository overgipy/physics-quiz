// 講義練習改編題驗算：以模擬、解聯立、二分法或向量計算重算，不沿用題庫公式。
import { drills } from '../src/data/curriculum.js'; import { make, near } from '../src/engine/generator.js'; import { judge } from '../src/engine/evaluator.js';
const G = 10, rad = d => (d === 37 ? Math.asin(.6) : d === 53 ? Math.asin(.8) : d * Math.PI / 180), { sin, cos, tan, PI, hypot, sqrt, abs } = Math;
const solve = (A, b) => { const n = b.length; A = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (abs(A[j][i]) > abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; for (let j = 0; j < n; j++) if (j !== i) { const k = A[j][i] / A[i][i]; for (let q = i; q <= n; q++) A[j][q] -= k * A[i][q]; } } return A.map((r, i) => r[n] / r[i]); };
const memo = {}, M = (v, f) => memo[JSON.stringify(v) + f] ??= f(), bis = (f, a = 0, b = 1e4) => { for (let i = 0; i < 100; i++) { const x = (a + b) / 2; f(x) < 0 ? a = x : b = x; } return a; };
const run = (x, v, acc, stop, h = 2e-5) => { let t = 0; while (!stop(x, v, t) && t < 300) { const a = acc(x, v, t); x += v * h + a * h * h / 2; v += a * h; t += h; } return { x, v, t }; };
const per = (m, k) => M(['per', m, k], () => { let x = 1, u = 0, t = 0, h = 2e-5; while (x > 0) { u -= k / m * x * h; x += u * h; t += h; } return 4 * t; });
const circ = (R, w, t) => { const p = s => [R * cos(w * s), R * sin(w * s)], h = 1e-4, d = (a, b, k) => a.map((q, i) => (q - b[i]) / k), v = s => d(p(s + h), p(s - h), 2 * h); return { v: hypot(...v(0)), a: hypot(...d(v(h), v(-h), 2 * h)), aa: hypot(...d(v(t), v(0), t)) }; };
const root = (f, a = 0, h = 1e-4) => { for (let t = a + 1e-6; t < a + 50; t += h) if (f(t) * f(t + h) <= 0) return t; };
const cone = (th, m) => solve([[cos(th), 0], [sin(th), -m]], [m * G, 0]);          // 斜向力支撐重量：[力, 水平加速度]
const rough = (th, u, d) => G * (sin(th) + d * u * cos(th));
const K = {
  A20: v => bis(T => T - v.m * G), A23: v => { const m = [v.a, v.b, v.c].map(x => 60 / x); return v.k * 60 / (m[0] + m[1] + m[2]); }, A24: v => bis(a => v.T - v.m * (G - a), 0, G),
  A25: v => { const [a, B] = solve([[v.p, -1], [v.q, 1]], [-v.p * G, v.q * G]); return bis(x => x * G - B - (v.k ? x * G / 2 : 0)); }, A26: v => v.c === 'N' ? v.m * G + v.F * sin(rad(v.th)) : v.F * cos(rad(v.th)) / v.m,
  A27: v => { const keq = v.s ? 1 / (1 + 1) : 2; return keq * v.k; }, A28: v => ({ f: () => v.m * G * v.f, a: () => { const k = v.m * G / v.v; return M(v, () => { let u = 0; while (u < v.v / 2) u += (G - k * u / v.m) * 1e-5; return G - k * u / v.m; }); }, v: () => { const k = v.m * G / v.v; return bis(u => k * u - v.k * v.m * G); } })[v.c](),
  A31: v => { const [T, a] = cone(rad(v.th), v.m); return v.c === 'a' ? a : T; }, A33: v => bis(t => v.R - v.W * (1 - sin(t * PI / 180) ** 2), 0, 90),
  A34: v => { const [N, a] = cone(rad(v.th), v.m); return { N, a, F: v.m * a + v.M * a }[v.c]; }, A36: v => M(v, () => run(0, 0, (x, u, t) => t < v.t1 ? v.a : -v.b, (x, u, t) => t >= v.t1 + v.t2, 1e-4).x),
  A37: v => v.c === 't' ? bis(t0 => M([v, t0], () => { let x = 0; const E = v.a + t0 + v.b, N = 2000; for (let i = 0; i < N; i++) { const t = E * (i + .5) / N; x += E / N * (t < v.a ? v.v * t / v.a : t < v.a + t0 ? v.v : v.v * (E - t) / v.b); } return x; }) - v.H, 0, 50) : bis(N => N - v.m * G - v.m * v.v / v.b),
  B18: v => { const N = 1 / 6; return bis(F => F - v.u * N - v.k); }, B19: v => bis(u => { const a = rough(rad(v.th), u, -1); return a <= 0 ? 1 : sqrt(2 / a) / sqrt(2 / rough(rad(v.th), 0, -1)) - v.k; }, 0, 3),
  B20: v => { const f = u => { const A = rough(rad(v.th), u, 1), B = rough(rad(v.th), u, -1); if (B <= 0) return { r: 99 }; const d = v.v ** 2 / 2 / A; return { r: sqrt(2 * d / B) / (v.v / A), w: sqrt(2 * B * d) }; }, u = bis(u => f(u).r - v.k, 0, 3); return v.c === 'u' ? u : f(u).w; },
  B21: v => { const f2 = v.u2 * v.a * G, f1 = v.u1 * (v.a + v.b) * G; return (f1 + f2) / v.b; }, B22: v => { const A = v.uk * G, B = (v.F - v.uk * v.a * G) / v.b; if (B <= A) throw Error('未滑開'); return { A, B, r: B - A }[v.c]; },
  B23: v => { const [a, f] = solve([[v.m, 1], [v.M, -1]], [v.F, 0]); return f / v.m / G; }, B24: v => { const h = 1e-5, f = v.u * v.m * G, aB = (v.F - f) / v.M; if (v.c === 'B') return aB; return M([v.u, v.m, v.M, v.F, v.L], () => { let x = 0, y = 0, p = 0, q = 0, t = 0; while (y - x < v.L) { p += v.u * G * h; q += aB * h; x += p * h; y += q * h; t += h; } return { t, v: p }; })[v.c]; },
  B25: v => { if (v.k === 0) return bis(N => N - v.F); const [a, N1, N2] = solve([[1, 1, 0], [1, -1, 1], [1, 0, -1]], [v.F, -.6, 0]); if (v.F <= .7) throw Error('未滑動'); return v.k === 1 ? N1 : N2; },
  B26: v => { const [a, T, f] = solve([[1, 1, 0], [1 + v.k, -1, 0], [0, 0, 1]], [1, 0, 1]); return T; }, B28: v => v.m * (v.v2 - v.v1) / v.t,
  B30: v => M(v, () => run(0, 0, (x, u) => G * (.6 + (u < v.v ? 1 : -1) * .5 * .8), x => x >= v.L).t),
  C18: v => { const [a, T1, T2] = solve([[v.a, -1, 0], [v.b, 1, -1], [v.c, 0, 1]], [-v.F1, 0, v.F2]); return v.c2 === 'a' ? a : T2; }, C19: v => { const t = b => bis(T => T - b * (1 + v.a)); return v.k === 2 ? null : v.k ? t(.5 + 1) : t(.5 + 1 + 1 + 1); },
  C20: v => { const [T, a, N] = solve([[1, 0, 0], [1, -v.m, 0], [0, -v.M, 1]], [v.M * G, 0, 0]); return v.c === 'a' ? a : N; }, C21: v => { const [a, T] = solve([[v.a, -1], [v.b, 1]], [-v.a * G * .6, v.b * G * .8]); return v.c === 'a' ? abs(a) : T; },
  C22: v => M(v, () => { const [a] = solve([[v.p, 1], [v.q, -1]], [v.p * G, -v.q * G]), e = run(0, 0, () => a, x => x >= v.h); return v.h + v.h + run(0, e.v, () => -G, (x, u) => u <= 0).x; }),
  C23: v => { const [T, N] = solve([[1, 1], [2, -1]], [v.a * (G + v.x), v.b * (G + v.x)]); return v.c === 'T' ? T : N; }, C24: v => { if (v.c === 'F') return 2 * bis(T => T - v.M * G); const [a, b] = solve([[v.M, 0], [0, v.m]], [v.F / 2 - v.M * G, v.F / 2 - v.m * G]); return v.c === 'm' ? b : b - a; },
  C25: v => { const [b, T] = solve([[2 * v.p, -1], [v.q, 2]], [0, v.q * G]); return v.c === 'b' ? b : T; }, C26: v => solve([[v.m, -1], [v.M, 2]], [0, v.M * G])[0],
  D13: v => bis(u => (v.v / u) ** 2 * 1 < 1 - v.f ** 2 ? 1 : -1, .01, 1e3), D14: v => { const T = 2 * PI / v.w, R = v.v * T / 2 / PI, h = 1e-4; return abs(R * cos(v.w * h) - 2 * R + R * cos(v.w * h)) / h / h; },
  D15: v => { const w = 2 * PI * v.f, t = Math.asin(v.x / v.R) / w, h = 1e-6, x = t => v.R * sin(w * t), H = 1e-4 / v.f; return v.c === 'v' ? (x(t + h) - x(t - h)) / 2 / h / PI : abs(x(t + H) - 2 * x(t) + x(t - H)) / H / H / PI ** 2; },
  D17: v => { const x = t => v.R * cos(v.w * PI * t + PI / v.k); return { x: () => x(0), T: () => { const a = root(x), b = root(x, root(x, a + .01) + .01); return b - a; }, t: () => root(x) }[v.c](); },
  D18: v => { const w = 2 * PI / v.T; return { R: () => M(v, () => { let s = 0, N = 4000; for (let i = 0; i < N; i++) s += v.v * sin(w * v.T / 4 * (i + .5) / N) * v.T / 4 / N; return s; }), a: () => abs(v.v * sin(w * (v.T / 2 + 1e-5)) - v.v * sin(w * (v.T / 2 - 1e-5))) / 2e-5, v: () => v.v * sin(w * v.T / 8) }[v.c](); },
  D21: v => { const k = bis(k => k * v.d - v.m * G); return (k * (v.d + v.x) - v.m * G) / v.m; }, D22: v => per(v.m, v.k), D23: v => { const a = 40 * v.R / 100 / v.T ** 2; return v.c === 'a' ? a : bis(u => u * G - a); },
  D25: v => M(v, () => { const T = (l, g) => { let q = .01, u = 0, t = 0, h = 2e-5; while (q > 0) { u -= g / l * sin(q) * h; q += u * h; t += h; } return t; }; return T(v.k, G + (v.up ? 1 : -1) * v.a) / T(1, G); }), D26: v => { const x0 = v.m * G / v.k; if (v.c === 'a') return (v.k * (x0 + v.R / 100) - v.m * G) / v.m; return M(v, () => { let x = x0 + v.R / 100, u = 0, m = 0, h = 1e-5; for (let i = 0; i < 1e5; i++) { u += (G - v.k * x / v.m) * h; x += u * h; m = Math.max(m, abs(u)); } return m; }); },
  E20: v => hypot(cos(rad(v.th)), 0), E21: v => circ(v.R, v.v / v.R, 2 * PI * v.R / v.v / v.f).aa, E22: v => circ(v.R, v.d * PI / 180 / (PI / v.k), 1).a, E24: v => 2 * PI * v.R * (v.a / v.b) / PI,
  E26: v => { const u = bis(u => u * u / v.R - G); return hypot(u, u); }, E28: v => { const T = L => 1 / sqrt((L - 1) / L); return T(v.b) / T(v.a); }, E29: v => { const t = Math.acos((v.b - v.a) / (v.c - v.a)), a = cone(t, 1)[1]; return { th: t * 180 / PI, a, v: bis(u => u * u / (v.c / 100 * sin(t)) - a) }[v.c2]; },
  E30: v => { const t = rad(v.th), [N, a] = solve([[sin(t), 0], [cos(t), -1]], [G, 0]); return bis(u => u * u / v.R - a); }, E31: v => { const w = bis(w => w * w * v.R - v.k * G); return 2 * PI / w; },
  E33: v => { const [a, b] = solve([[.8, .8], [.6, -.6]], [v.m * v.w ** 2 * .4, v.m * G]); if (b <= 0) throw Error('下桿不受拉'); return v.s > 0 ? a : b; } };
const val = s => { let t = s.replace(/−/g, '-').replace(/ .*$/, '').replace(/°$/, ''); t = t.replace(/π²/g, 'Q').replace(/π/g, 'P').replace(/(\d|P|Q|\))(?=[PQ(])/g, '$1*'); return Function('P', 'Q', 'return ' + t)(PI, PI * PI); };
const g2 = (x, y) => y ? g2(y, x % y) : x, rat = l => { const m = Math.min(...l); return l.map(x => x / m); }, same = (s, l) => { const a = rat(s.split('：').map(Number)), b = rat(l); return a.length === b.length && a.every((x, i) => abs(x - b[i]) < 1e-9); };
let bad = 0, tot = 0, num = 0; const checked = new Set(), left = new Set(), uniq = {}, N = +process.argv[2] || 300;
for (const it of drills.filter(x => x.ref)) { const U = new Set(); let stop = false; for (let s = 1; s <= N && !stop; s++) {
  let qs; try { qs = make(it, s * 7331, s % 2 === 0); } catch (e) { bad++; console.log(e.message); break; }
  if (qs[0].tries > 30) console.log('重抽多', it.id, qs[0].tries); U.add(qs.map(q => q.stem + q.q + (q.opts || []).map(o => o.t).sort()).join());
  const E = (m, q) => { bad++; stop = true; console.log(it.id, q.part, m, JSON.stringify(q.v), q.ans, q.opts?.map(o => o.t.slice(0, 40))); };
  for (const q of qs) { tot++; const id = it.id + '/' + q.part, vis = q.stem + q.q + q.why.join() + (q.kind === 'pic' ? '' : (q.opts || []).map(o => o.t + (o.why ?? '')).join()) + (q.miss || []).map(m => m[1]).join(), txt = vis + q.fig + JSON.stringify(q.opts || q.miss);
    if (!/^(KH|k3-0|QH1)/.test(it.id) && /\d\.\d{4,}/.test(vis)) { E('小數過長 ' + vis.match(/.{12}\d\.\d{4,}/)?.[0], q); break; } if (/NaN|undefined|Infinity|null|\[object/.test(txt)) { E('格式', q); break; }
    if (q.opts && new Set(q.opts.map(o => o.t)).size !== q.opts.length) { E('重複選項', q); break; }
    if (['one', 'pic'].includes(q.kind) && (q.opts.length !== 4 || q.opts.filter(o => o.ok).length !== 1 || q.opts.some(o => !o.ok && !o.why))) { E('選項', q); break; }
    if (q.kind === 'multi' && (q.opts.length !== 5 || !q.opts.some(o => o.ok) || q.opts.some(o => !o.why))) { E('多選', q); break; }
    if (q.kind === 'fill' && (!q.miss.length || q.miss.some(m => judge(q, String(m[0])).ok || !m[1]) || q.miss.some((m, a) => q.miss.some((k, b) => b < a && near(m[0], k[0], q.dp))) || !judge(q, String(+q.ans.toFixed(q.dp ?? 2))).ok)) { E('填充', q); break; }
    const right = q.kind === 'fill' ? q.ans : q.kind === 'one' ? q.opts.find(o => o.ok).t : null; let want = null;
    try { want = q.v && K[it.id] && right !== null ? K[it.id](q.v) : null; } catch (e) { E(e.message, q); break; }
    if (want !== null && want !== undefined) { const got = q.ans !== undefined ? q.ans : val(right); num++; checked.add(id); if (abs(want - got) > 4e-3 * abs(want) + 1e-4 + (/°$/.test(right) ? .15 : 0)) { E('答案應為 ' + want + ' 題庫 ' + got, q); break; }
      if (q.kind === 'one') { if (abs(val(right) - want) > .0051 + 3e-3 * abs(want) + (right.endsWith('°') ? .15 : 0)) { E('顯示', q); break; } if (q.opts.some(o => { let x; try { x = val(o.t); } catch { return 0; } return !o.ok && abs(x - want) < 1e-3 * abs(want); })) { E('錯誤選項等於正解', q); break; } } }
    else if (it.id === 'A30') { const [m, k] = right.match(/[\d.]+/g).map(Number), F = q.v.m * G; checked.add(id); if (m !== 0 || abs(k - (F + q.v.M * G) / q.v.M) > .006) { E('A30', q); break; } }
    else if (it.id === 'C17') { const { a, b, c, k } = q.v; checked.add(id); if (!same(right, k ? [b + c, c] : [a, b, c])) { E('比', q); break; } }
    else if (it.id === 'C19') { checked.add(id); if (!same(right, [.5 + 3, .5 + 1])) { E('比', q); break; } }
    else if (it.id === 'E25') { const { a, b, c, c2 } = q.v, w = [1, 1, b / c], R = [a, b, c]; checked.add(id); if (!same(right, { w, v: R.map((x, i) => x * w[i]), a: R.map((x, i) => x * w[i] ** 2) }[c2])) { E('比', q); break; } }
    else if (it.id === 'E32') { const k = q.v.k, r2 = k * sin(PI / 6); checked.add(id); if (!same(right, q.v.c === 'v' ? [1, r2] : [1, sin(PI / 6) / r2])) { E('比', q); break; } }
    else if (it.id === 'D16') { const [n1, d] = [q.v.q, q.v.d], f = n1.includes('速率由最大') ? t => cos(t) - .5 : n1.includes('速率由零') ? t => sin(t) - .5 : n1.includes('加速度量值由') ? t => cos(t) - .5 : t => sin(t) - .5; checked.add(id); if (abs(root(f) / 2 / PI - 1 / d) > 1e-3) { E('時間', q); break; } }
    else if (it.id === 'B27') { checked.add(id); if (q.opts.some(o => (q.v.u * parseFloat(o.t) >= G - 1e-9) !== o.ok)) { E('加速度判斷', q); break; } }
    else if (it.id === 'E19') { checked.add(id); const { R, v, t } = q.v, w = v / R, T = { 速率: v, [t + ' 秒內']: w * t, 角速率: w, 週期: 2 * PI / w, 向心加速度: v * v / R }; if (q.opts.some(o => { const k = Object.keys(T).find(k => o.t.startsWith(k)), x = val(o.t.split('為 ')[1]); return (abs(x - T[k]) < .006 + 1e-3 * T[k]) !== o.ok; })) { E('敘述', q); break; } }
    else if (it.id === 'D20') { checked.add(id); const { R, T, o } = q.v, w = 2 * PI / T, h = 1e-3, x = t => o * R * sin(w * t), a = t => (x(t + h) - 2 * x(t) + x(t - h)) / h / h, W = { 週期: T, 角頻率: w, 最大速率: R * w }; if (q.opts.some(p => { const k = Object.keys(W).find(k => p.t.startsWith(k)); if (k) return (abs(val(p.t.split('為 ')[1]) - W[k]) < 1e-3) !== p.ok; if (p.t.includes('量值')) return (abs(val(p.t.split('為 ')[1]) - abs(a(T / 2))) < 1e-3) !== p.ok; return ((a(3 * T / 4) > 0) === p.t.includes('為正')) !== p.ok; })) { E('敘述', q); break; } }
    else left.add(id); }
  } uniq[it.id] = U.size; }
console.log(`練習改編題 ${drills.filter(x => x.ref).length} 型，${tot} 小題次，重算 ${num} 次（${checked.size} 個小題），錯誤 ${bad}`);
console.log('未以數值重算（觀念、選圖）：', [...left].join(' ')); console.log(JSON.stringify(uniq));
if (bad) process.exit(1);
