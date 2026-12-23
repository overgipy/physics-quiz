// 萬有引力與週期運動總複習的獨立驗算：軌道以數值積分、力以逐點相加、方程式以二分法求解，不沿用題庫公式。
const { sqrt, abs, sin, cos, PI, hypot, acos } = Math, G0 = 10, rd = d => d === 37 ? Math.asin(.6) : d === 53 ? Math.asin(.8) : d * PI / 180, memo = {}, M = (k, f) => memo[k] ??= f();
const bis = (f, a = 0, b = 1e4) => { for (let i = 0; i < 200; i++) { const x = (a + b) / 2; f(x) < 0 ? a = x : b = x; } return a; };
// 橢圓軌道：由近日點出發積分到遠日點（GM＝1）
const half = (rp, v) => { let x = rp, y = 0, u = 0, w = v, t = 0, A = 0; const f = (x, y) => { const r = hypot(x, y) ** 3; return [-x / r, -y / r]; }; let [ax, ay] = f(x, y);
  for (let i = 0; i < 4e6; i++) { const r = hypot(x, y), h = 4e-4 * r ** 1.5; u += ax * h / 2; w += ay * h / 2; const X = x + u * h, Y = y + w * h; [ax, ay] = f(X, Y); u += ax * h / 2; w += ay * h / 2; if (Y <= 0 && y > 0) { const k = y / (y - Y); return { ra: -(x + (X - x) * k), t: t + h * k, va: hypot(u, w) }; } x = X; y = Y; t += h; } throw Error('未到遠日點'); };
const ell = (rp, ra) => M(['ell', rp, ra], () => { const v = bis(v => half(rp, v).ra - ra, 1 / sqrt(rp) * 1.0001, sqrt(2 / rp) * .99999); return { ...half(rp, v), vp: v }; });
// 圓軌道：由引力定律與半徑求週期、速率
const circ = (r, GM = 1, p = 2) => { const w = bis(w => w * w * r - GM / r ** p, 0, 1e6); return { w, T: 2 * PI / w, v: w * r, a: w * w * r, A: PI * r * r * w / 2 / PI }; };
const rOf = (T, GM = 1) => bis(r => circ(r, GM).T - T, 1e-6, 1e6), yr = r => circ(r).T / circ(1).T, AU = T => bis(r => yr(r) - T, 1e-4, 1e5);
const sync = (T1, T2, s) => bis(t => t / T1 + (s ? -1 : 1) * t / T2 - 1, 0, 1e7);
// 向量合力：src 為 [x, y, z, 質量]
const field = (src, P) => { const F = [0, 0, 0]; for (const [x, y, z, m] of src) { const d = [x - P[0], y - P[1], z - P[2]], r = hypot(...d); if (r < 1e-12) continue; d.forEach((c, i) => F[i] += m * c / r ** 3); } return hypot(...F); };
const ringF = (k, z) => field(Array.from({ length: k }, (_, i) => [cos(2 * PI * i / k), sin(2 * PI * i / k), 0, 1]), [0, 0, z]);
// 均勻球（可在內部）的引力，向量以 x 軸為正
const ball = (X, R, m, p) => { const d = X - p, r = abs(d); return r < 1e-12 ? 0 : Math.sign(d) * m * (r >= R ? 1 / r / r : r / R ** 3); };
const shm = (f, te) => { let x = 1e-3, u = 0, t = 0, h = te / 4e4; while (x > 0 && t < 10 * te) { u += f(x) * h; x += u * h; t += h; } return 4 * t; };
const tun = (g, R) => M(['tun', g, R], () => { let x = R, u = 0, t = 0; const h = sqrt(R / g) / 2e4; while (x > 0) { u -= g * x / R * h; x += u * h; t += h; } return 2 * t; });
const ringPts = (k, r = 1) => Array.from({ length: k }, (_, i) => [r * cos(2 * PI * i / k), r * sin(2 * PI * i / k), 0, 1]);
const multi = (n, m) => { const r = 1 / 2 / sin(PI / n), F = field(ringPts(n, r), [r, 0, 0]) * m * m; return { F, w: bis(w => m * r * w * w - F, 0, 100) }; };
const tm = v => 2 * PI / 86400;
export const K = {
  '6-1-1': v => { const c = sqrt(v.a ** 2 - v.b ** 2), e = ell(v.a - c, v.a + c); return 2 * e.t * e.vp / (v.k * PI); },
  '6-1-3': v => ({ T: yr(v.x), v: circ(v.x).v, A: circ(v.x).A / circ(1).A })[v.c], '6-1-4': v => ell(1, v.k).t / circ(v.k).T,
  '6-1-5': v => { const s = bis(s => { let m = 0; for (let i = 0; i < 2000; i++) { const a = PI * i / 2000; m = Math.max(m, Math.atan2(s * sin(a), 1 - s * cos(a))); } return m - v.th * PI / 180; }, 0, 1); return v.c === 'r' ? s : v.c === 'T' ? yr(s) : null; },
  '6-1-7': v => sync(v.a, v.b, 1), '6-2-1': v => bis(h => (1 + h) ** 2 - v.k ** 2, 0, 20), '6-2-2': v => bis(a => (1 - a) ** -2 - v.k ** 2 / a ** 2, .01, .999),
  '6-2-3': v => field(v.m.map((m, i) => [cos(i * PI / 3), sin(i * PI / 3), 0, m]), [0, 0, 0]), '6-2-4': v => circ(v.k, 1, v.p).T / circ(1, 1, v.p).T, '6-2-6': v => ringF(360, v.x) / 360,
  '6-2-7': v => tun(v.b, v.a) / tun(1, 1), '6-2-8': v => { const X = v.h > v.d ? -v.d : v.d; return abs(ball(0, 2, 8, X) - ball(1, 1, 1, X)); },
  '6-2-9': v => { const g = (R, D) => D * R ** 3 / R ** 2; return sqrt(g(v.R1, v.D1) / g(v.R2, v.D2)); }, '6-2-11': v => v.c === 'b' ? v.p : (v.p + v.q) / v.k ** 2,
  '6-2-12': v => { const a = R => 6.4e6 * R * R; if (v.c === 'd') { const h = 1, w = tm(), p = t => [6.4e6 * cos(w * t), 6.4e6 * sin(w * t)], q = [p(-h * 60), p(0), p(h * 60)]; return v.m * hypot(...[0, 1].map(i => (q[0][i] - 2 * q[1][i] + q[2][i]) / 3600)); } return bis(k => a(k * tm()) - v.h * 9.8, 0, 100); },
  '6-3-3': v => circ(v.b, v.a).T / circ(1).T, '6-3-6': v => { const f = (m, L) => multi(3, m).F / L / L, w = (m, L) => bis(w => m * L / sqrt(3) * w * w - f(m, L), 0, 50); return v.c === 'F' ? f(v.a, v.b) / f(1, 1) : w(v.a, v.b) / w(1, 1); },
  H1: v => bis(w => v.R * v.R * w * .001 / 2 / .001 - v.A), H2: v => { const area = (r, u, a) => { const h = 1e-6; return abs(r * (u * h * sin(rd(a)))) / 2 / h; }; return bis(u => area(v.k, u, v.b) - area(1, 1, v.a)); },
  H3: v => M(['H3', v.th], () => { const c = sin(rd(v.th)), b = cos(rd(v.th)); let x = b, y = 0, u = -0, w = 0; x = b; y = c; const V = 1; [u, w] = [b, c]; u = 0; w = 0; // 由短軸端點出發，速度平行長軸（向外）
    let X = -b, Y = c, U = 0, W = V, t = 0; const h = 1e-4, f = () => { const r = hypot(X, Y) ** 3; return [-X / r, -Y / r]; }; let a = f(); while (!(W < 0 && Y <= c) && t < 50) { U += a[0] * h / 2; W += a[1] * h / 2; X += U * h; Y += W * h; a = f(); U += a[0] * h / 2; W += a[1] * h / 2; t += h; } return t; }),
  H6: v => 27 * circ(1).T ** -1 * circ(1 / v.k).T, H7: v => v.b ? yr(v.R) : AU(v.T), H8: v => { const a = AU(v.T); if (v.b) { const e = ell(v.q, 2 * a - v.q); return e.vp / e.va; } return bis(ra => { const rp = 2 * a - ra; return ra / rp - v.k; }, a, 2 * a - 1e-6); },
  H9: v => { const x = circ(rOf(v.T * 2 * PI)).v / circ(1).v; return v.b ? 1 / x : x; }, H10: v => Math.asin(AU(v.T)) * 180 / PI, H11: v => circ(1).A / circ(sin(v.h * PI / 12)).A,
  H12: v => abs(AU(v.o ? bis(T => -sync(1, T, 1) + v.T / (v.T - 1), 1.0001, 1e4) : 1 / v.T) - 1), H13: v => { let n = 0; const N = 365; return N * (1 / v.a + (v.s ? -1 : 1) / v.b); }, H14: v => { const T2 = bis(T => (v.s ? -1 : 1) * (sync(v.T, T, v.s) - v.t) * 1, v.T * 1.01, 1e4); return rOf(T2) / rOf(v.T); },
  H17: v => v.c === 'T' ? yr(v.k) : v.c === 't' ? ell(1, v.k).t / circ(1).T : circ(v.k).w * ell(1, v.k).t * 180 / PI,
  J1: v => bis(h => 1 / v.b * 1 - (1 / v.a) / (1 + h) ** 2, 0, 50), J4: v => field([[v.k - 1, 0, 0, 1], [v.k + 1, 0, 0, 1]], [0, 0, 0]), J7: v => abs(ball(0, 1, 1, v.p) - ball(.5, .5, .125, v.p)),
  J8: v => { const s = v.c ? 1 : -1, A = [[0, 1], [s * .5, -.125]], B = [[v.D, 1], [v.D - s * .5, -.125]]; let F = 0; for (const [x, m] of A) for (const [y, n] of B) F += m * n / (x - y) ** 2; return F; }, J9: v => v.M / v.k ** 2,
  J11: v => bis(h => v.F - v.m * v.a - v.m * G0 / (1 + h) ** 2, 0, 50), J12: v => v.b ? bis(x => x * 9.8 - v.m * v.y) : null, J14: v => ringF(v.k, v.z),
  J17: v => bis(N => N - v.m * v.y + v.m * circ(1).v * 0 + v.m * (2 * PI / (v.T * 3600)) * (2 * PI * v.R * 1000 / (v.T * 3600)), 0, 1e4),
  K2: v => v.b ? circ(v.d, v.a * v.d ** 3).T / circ(1).T : null, K3: v => { const a = circ(v.k), b = circ(1); return { 速率: a.v / b.v, 週期: a.T / b.T, 向心加速度: a.a / b.a }[v.q]; }, K4: v => { const c = circ(1 + v.k); return v.b ? c.v : c.T / 2 / PI; },
  K5: v => circ(v.k, v.a).A / circ(1).A, K6: v => { const R = 6400, r1 = R + v.h; return bis(h => circ((R + h) / r1).T / circ(1).T - v.k, -6000, 1e6); },
  K8: v => { const T = (m1, m2, d) => 2 * PI / bis(w => m1 * (m2 * d / (m1 + m2)) * w * w - m1 * m2 / d / d, 0, 1e3); return v.b === 0 ? T(v.c, 3 * v.c, v.d) / T(1, 3, 1) : v.b === 1 ? bis(m => T(1, 1e-9, 1) * v.T - T(m / 2, m / 2, v.d) === 0 ? 0 : -(T(m / 2, m / 2, v.d) - T(1, 1e-9, 1) * v.T), 1e-3, 1e4) : bis(r => r * 1 - v.k * (v.D - r), 0, v.D); },
  K10: v => { const r = multi(v.f ? 3 : 4, v.p); return v.b ? r.F : r.w; }, K11: v => { const w = m => bis(w => .5 * w * w - 1 - m / .25, 0, 100); return bis(m => w(m) / w(0) - v.b / v.a, 0, 100); },
  K13: v => v.b ? 365 * 1440 * circ(1, v.M * 10 ** v.e).T / circ(1).T : bis(m => circ(1).T * v.T - circ(v.R, m).T, 1e-4, 1e4), K17: v => { const a = v.h * 15 * PI / 180, r = bis(r => 2 * acos(1 / r) - a, 1, 10); return v.b ? G0 / r / r : r - 1; },
  K20: v => { const m = v.a * v.b ** 3; return v.c === 'g' ? m / v.b ** 2 : circ(v.b, m).v; },
  D30: v => { const k = v.F / (v.x / 100); return v.c === 'a' ? k * v.A / 100 / v.m : shm(x => -k / v.m * x, sqrt(v.m / k)) / PI; }, D31: v => { const T = shm(x => -v.k / v.m * x, sqrt(v.m / v.k)), w = 2 * PI / T; return v.R * w / (T / 4) * PI; },
  D34: v => v.b ? bis(L => shm(x => -G0 / L * x, sqrt(L / G0)) - 60 / v.N, .1, 200) : shm(x => -G0 / v.L * x, sqrt(v.L / G0)), D37: v => { const x = shm(x => -1 / v.k * x, sqrt(v.k)) / (2 * PI); return v.q ? 1 / x : x; }, D38: v => bis(g => 1 / sqrt(v.L / g) - 1 / sqrt(v.m / v.k), .1, 100),
  D39: v => v.c === 'R' ? 100 * bis(R => R * v.w ** 2 - v.a) : bis(u => u * v.w - v.a), E38: v => hypot(v.v ** 2 / v.ra, v.v ** 2 / v.rb),
  E42: v => { const c = 1 - v.h, s = sqrt(1 - c * c), a = G0 * s / c; return v.b ? 1 / c : bis(u => u * u / (v.R * s) - a); },
};
// 文字中的數值：「變為 1/√2 倍」「3：1」「不變」
const num = s => { s = s.replace(/−/g, '-').replace(/ (秒|公尺|m|rad|cm|m\/s|倍).*$/, '').replace(/變為|倍|原來的/g, '').trim(); if (/不變|相同|相等/.test(s)) return 1; const e = x => Function('S', 'P', 'return ' + x.replace(/√\((.+?)\)/g, 'S($1)').replace(/√(\d+)/g, 'S($1)').replace(/(\d)(?=[SπP])/g, '$1*').replace(/π²/g, `(${PI * PI})`).replace(/π/g, 'P').replace(/(\d)\(/g, '$1*('))(sqrt, PI); if (/^π/.test(s)) s = '1' + s; if (s.includes('：')) { const [a, b] = s.split('：'); return e(a) / e(b); } return e(s); };
const cl = (t, k, x) => { const s = t.split(k)[1].replace(/^[^\d√πk−\-不相1變]*/, ''); return abs(num(s) - x) < 2e-3 * abs(x) + (/\.\d\d/.test(s) ? .006 : 1e-9); };
const run = (rows, t) => { for (const [k, x] of rows) if (k instanceof RegExp ? k.test(t) : t.startsWith(k)) return typeof x === 'boolean' ? x : typeof x === 'function' ? x(t) : cl(t, k, x); return undefined; };
const pw = (k, f) => f;
// 多選敘述：依文字重新判斷真偽
export const TF = {
  '6-1-2': (v, t) => { const e = ell(1, v.k), b = (() => { const c = (v.k - 1) / 2, a = (v.k + 1) / 2; return sqrt(a * a - c * c); })(); return run([['在 C 點的速率為 ', t => abs(num(t.split('為 ')[1].replace(/v$/, '').replace(/^$/, '1')) - e.vp / e.va) < 1e-3 * v.k], ['在 B 點的速率為 ', t => abs(num(t.split('為 ')[1].replace(/v$/, '')) - e.va * v.k / b / e.va) < .006], ['在 C 點的向心加速度大小為 ', t => abs(num(t.split('為 ')[1].replace(/a$/, '')) - v.k ** 2) < 1e-6], ['行星由 C', false], ['在 A 點的曲率', abs(e.vp ** 2 / 1 - e.va ** 2 * v.k ** 2) < 1e-3]], t); },
  '6-2-10': (v, t) => run([['該星球的質量為地球的', v.a * v.b ** 3], ['該星球表面的重力加速度為地球的', v.a * v.b], ['以相同初速', t => cl(t, '射程為地球上的', 1 / v.a / v.b)], ['同一個彈簧振子', t => cl(t, '地球上的', 1)], ['同一個沉體', v.a * v.b === 1]], t),
  '6-3-1': (v, t) => { const c = circ(v.k), d = circ(1); return run([['速率比為', c.v / d.v], ['向心加速度比為', c.a / d.a], ['週期比為', c.T / d.T], ['掠面速率比為', c.A / d.A], ['角速率比為', c.w / d.w]], t); },
  '6-3-4': (v, t) => run([['所受引力比為', 1], ['軌道半徑比為', v.k], ['週期比為', 1], ['速率比為', v.k], ['向心加速度比為', v.k]], t),
  H4: (v, t) => run([[/掠面速率都相同/, true], [/掠面速率最/, false], [/引力最大|加速度最大|速率最大/, /在 A 點/.test(t)], [/引力最小|加速度最小|速率最小/, /在 D 點/.test(t)], [/掠面速率都相同/, true], [/掠面速率最/, false], [/^由 A/, true], [/^由 F/, false]], t),
  H15: (v, t) => { const e = ell(1, v.k), a = v.k ** 2; return run([['與太陽的距離為', t => cl(t, '為', 1 / v.k)], ['加速度為', a], ['繞日的角速度為', e.vp / 1 / (e.va / v.k)], ['所受太陽的引力為', a], ['軌跡的曲率半徑', t => t.includes('相等') === abs(e.vp ** 2 / a - e.va ** 2) < 1e-3]], t); },
  J5: (v, t) => { const A = sqrt(1 - v.p ** 2), T = M(['J5', v.p], () => { let x = A, u = 0, s = 0; const h = 1e-4; while (x > 0) { const r = hypot(x, v.p); u -= r * (x / r) * h; x += u * h; s += h; } return [s, abs(u)]; }); return run([['運動的振幅為', t => abs(num((t.split('為 ')[1].replace('R', '') || '1')) - A) < 1e-6], ['週期', t => t.includes('相同') === abs(T[0] * 2 - tun(1, 1)) < 2e-3], ['最大加速度為', t => abs(+(t.split('為 ')[1].replace('g', '') || 1) - A) < 1e-6], ['最大速率為', t => abs(+(t.split('為 ')[1].replace('√(gR)', '') || 1) - T[1]) < 2e-3], ['通過隧道中點', t => t.includes(`為 ${v.p}mg`)]], t); },
  J13: (v, t) => { const k = v.k, f = t.split('變為')[1], x = /不變/.test(t) ? 1 : num('變為' + f), w = [['單擺', k ** -.5], ['彈簧', 1], ['相同初速鉛直', 1 / k], ['由相同高度自由落下的時間', k ** -.5], ['由相同高度自由落下的末速率', k ** .5], ['浮在', 1], ['相同初速、', 1 / k]].find(z => t.startsWith(z[0])); return abs(x - w[1]) < 1e-3 * w[1]; },
  J15: (v, t) => { const R = v.up ? v.k : 1 / v.k, c = circ(R), d = circ(1), f = t.includes('不變') ? 1 : num(t.split('變為 ')[1]), w = t.includes('週期') ? c.T / d.T : t.includes('表面重力') ? 1 / v.a ** 2 : t.includes('引力') ? 1 / R ** 2 : c.v / d.v; return abs(f - w) < 1e-3 * w; },
  K14: (v, t) => { const P = v.P.map(([R, m, T, s]) => ({ w: 1 / T, s: 1 / s, v: R / T, a: R / T / T, F: m / R / R })), k = t.includes('公轉角') ? 'w' : t.includes('自轉') ? 's' : t.includes('公轉速率') ? 'v' : t.includes('加速度') ? 'a' : 'F'; return P.every((x, i) => !i || x[k] < P[i - 1][k]); },
  E37: (v, t) => run([['速率比為', v.a * v.w], ['週期比為', 1 / v.w], ['向心加速度比為', v.a * v.w ** 2], ['頻率比為', v.w], ['相同時間內路徑長比為', v.a * v.w]], t),
  E41: (v, t) => { const f = r => { const th = Math.atan(r), a = G0 * Math.tan(th), w = sqrt(a / r); return { w, a, v: w * r }; }, p = f(1), q = f(v.k); return run([['m₁、m₂ 的週期', t => cl(t, '週期', q.w / p.w)], ['m₁、m₂ 的速率', t => cl(t, '速率', p.v / q.v)], ['m₁、m₂ 的角速率', t => cl(t, '角速率', p.w / q.w)], ['m₁、m₂ 的向心加速度比為', p.a / q.a], ['m₂', false]], t); },
  D27: (v, t) => { const h = 1e-4, x = t => v.R * cos(v.w * t), T = 2 * PI / v.w, V = abs(x(T / 4 + h) - x(T / 4 - h)) / 2 / h, A = abs(x(h) - 2 * x(0) + x(-h)) / h / h; return run([['初位置', t.includes('端點')], ['振幅', t => abs(num(t.split('週期為 ')[1]) - T) < 1e-6], ['通過平衡點的速率為', V], ['在端點的加速度大小為', A], ['加速度恆', t.includes('平衡點')]], t); },
  D28: (v, t) => { const x = t => v.R * sin(v.w * PI * t + PI / 6), h = 1e-4, a = t => (x(t + h) - 2 * x(t) + x(t - h)) / h / h, tt = +(t.match(/t＝(\d+)\/(\d+)/) || [0, 0, 1]).slice(1).reduce((p, q) => p / q); if (t.startsWith('t＝0 時，x')) return abs(+t.split('x＝')[1].split(' ')[0] - x(0)) < 1e-6; if (t.startsWith('t＝0 時，加')) return abs(-(t.match(/−([\d.]*)π²/)[1] || 1) * PI * PI - a(0)) < .02 * abs(a(0)); if (t.startsWith('第一次')) return abs(x(tt)) < 1e-9 && [.2, .5, .8, .95].every(k => x(k * tt) > 0); if (t.includes('在端點')) return abs(x(tt) - v.R) < 1e-9; if (t.includes('加速度為 0')) return abs(a(tt)) < 1e-3; return abs(x(h) - x(-h)) < 1e-9; },
  D29: (v, t) => { const T = shm(x => -v.k * PI * PI / v.m * x, .2), w = 2 * PI / T; return run([['週期為', t => abs(num(t.split('為 ')[1]) - T) < 1e-3], ['角頻率為', w], ['通過平衡點的速率為', v.R * w], ['在端點的加速度大小為', v.R * w * w], ['由端點到振幅', t => abs(num(t.split('需時 ')[1]) - acos(.5) / w) < 1e-3]], t); },
  D33: (v, t) => { const w = v.w * PI; return run([['由端點移動', t => abs(num(t.split('需時 ')[1]) - acos(0) / w) < 1e-6], ['角頻率為', t => abs(num(t.split('為 ')[1].replace(/^π/, '1π')) - w) < 1e-6], ['通過平衡點的速率為', v.R * w], [/加速度大小/, t => abs(num(t.split('大小為 ')[1]) - v.x * w * w) < .06], [/處的速率/, t => abs(num(t.split('速率為 ')[1]) - v.R * w * sin(acos(v.x / v.R))) < .02]], t); },
  D35: (v, t) => { const x = /不變/.test(t) ? 1 : /變大/.test(t) ? 9 : num(t.split('週期變為 ')[1]), w = t.startsWith('m 變') ? sqrt(v.a) : t.startsWith('改用') ? 1 / sqrt(v.N) : t.startsWith('甲的振幅') ? 1 : t.startsWith('M、L') ? sqrt(v.p) : 1 / sqrt(1 - (t.includes('3g/4') ? .75 : .25)); return abs(x - w) < 1e-6; },
};
// 文字選項（符號式）：代入數值後比較
export const sym = (s, e) => { let t = s.replace(/v₀/g, 'u').replace(/√([A-Za-z])/g, '√($1)').replace(/<sup>(.+?)<\/sup>/g, '**($1)').replace(/½/g, '(1/2)').replace(/²/g, '**2').replace(/³/g, '**3').replace(/⁴/g, '**4').replace(/₀/g, '0').replace(/（/g, '(').replace(/＋/g, '+').replace(/－/g, '-').replace(/−/g, '-').replace(/√(\d+)/g, '√($1)'); let o = '', p = ''; for (const k of t.match(/\*\*\(|\*\*|\d+\.?\d*|√|[A-Za-zπρωℓμ]|[()+\-/]/g) || []) { if (p && /[\d\w)πρωℓμ]$/.test(p) && /^[\dA-Za-zπρωℓμ(√]/.test(k)) o += '*'; o += k === '√' ? 'S' : k === 'π' ? 'P' : /^[A-Za-zρωℓμ]$/.test(k) ? `e.${k}` : k; p = k === '**(' ? '(' : k; } return Function('e', 'S', 'P', 'return ' + o)(e, sqrt, PI); };
export const E = { G: 1.3, M: 2.1, m: .7, d: 1.7, R: 1.9, L: 2.3, T: 1.1, v: 1.4, r: 2.9, x: .8, f: 3.1, k: 5.3, g: 9.1, ρ: .6, ℓ: .37 };
const { G, d, R, L, T, r, f, x } = E, KR = Math.PI;
const per = (F, m, r) => 2 * PI / bis(w => m * r * w * w - F, 0, 1e4);
export const SYM = {   // 題號 → (v, q) 的數值答案
  '6-2-4': () => per(G * E.M * E.m / R ** 3, E.m, R), '6-2-5': v => { const e = 1e-3, F = v.k * G * E.M * E.m / (d * d + e * e) * e / hypot(d, e); return per(F, E.m, e); }, '6-2-6': (v, q) => q.part === 1 ? field(Array.from({ length: 360 }, (_, i) => [R * cos(i * PI / 180), R * sin(i * PI / 180), 0, 1 / 360]), [0, 0, d]) * G * E.M * E.m : per(G * E.M * E.m * 1e-3 / R ** 3, E.m, 1e-3), '6-2-7': () => 2 * PI * sqrt(R / E.g) / 2,
  '6-3-2': v => bis(m => circ((v.k + 1) * R, .001).T - circ((v.k + 1) * R, G * m).T + T - circ((v.k + 1) * R, .001).T, .001, 1e6), '6-3-6': (v, q) => q.part === 1 ? multi(3, 1).F * G * E.M ** 2 / L ** 2 : multi(3, 1).w * sqrt(G * E.M / L ** 3), '6-3-5': (v, q) => q.part === 1 ? bis(z => E.m * (E.M * R / (E.M + E.m)) * z - G * E.M * E.m / R / R, 0, 1e4) : null,
  K1: (v, q) => { const rr = bis(z => 2 * PI * z / T - E.v, 0, 100); return q.q.includes('半徑') ? rr : q.q.includes('質量') ? bis(m => G * m / rr ** 2 - E.v ** 2 / rr, 0, 1e4) : E.v ** 2 / rr; }, K2: v => v.b ? null : (() => { const R = 1, M = E.ρ * 4 / 3 * PI, t = circ(v.k, G * M).T; return E.ρ * t * t; })(), K5: (v, q) => q.v ? null : circ(r, G * E.M).A, K12: v => bis(u => E.m * u * u / ((v.k + 1) * x) - f, 0, 1e4),
  J18: v => v.b ? (() => { const s = { 3: 0, 6: .5, 9: 2 / 3, 12: .75 }[v.c], R = 1, M = E.ρ * 4 / 3 * PI; return 2 * PI / bis(w => w * w * R - (1 - s) * G * M, 0, 1e4); })() : null, D38: (v, q) => q.v ? null : E.k * L / E.m,
};
// 科學記號選項
export const sciv = s => { const m = s.match(/([\d.]+)×10<sup>(−?\d+)<\/sup>/); return +m[1] * 10 ** +m[2].replace('−', '-'); };
export const SCI = { J2: v => v.a * 10 ** v.p / (v.b * 10 ** v.q) ** 2, J18: v => v.b ? null : (2 * PI / v.T) ** 2 * (v.R * 1000) ** 3 / 6.67e-11, K19: v => 6e24 * bis(m => circ(1).T * v.t - circ(v.k, m).T, 1e-3, 1e5) };
// 其他：回傳正解文字應符合的條件
export const TXT = {
  H5: (v, q, ok) => q.v ? ok === ['春', '夏', '秋', '冬'][v.t.indexOf((v.c === 's' ? Math.min : Math.max)(...v.t))] : ok === '四季都相同',
  J3: (v, q, ok) => { const p = +ok, T = R => circ(R, 1, p).T, e = Math.log(T(2)) / Math.log(2) - Math.log(T(1)) / Math.log(2), u = 1 - e, X = { 週期與軌道半徑的平方成正比: e - 2, 週期與軌道半徑成正比: e - 1, 週期的平方與軌道半徑的三次方成正比: e - 1.5, 週期的平方與軌道半徑的五次方成正比: e - 2.5, 週期與軌道半徑的三次方成正比: e - 3, 公轉速率與軌道半徑成反比: u + 1, 公轉速率與軌道半徑無關: u, 公轉速率的平方與軌道半徑的三次方成反比: u + 1.5, 公轉速率的平方與軌道半徑成反比: u + .5 }; return abs(X[v.t]) < 1e-6; },
  J16: (v, q, ok) => { const s = (a, b) => abs(a - b) < 1e-9 ? '＝' : a > b ? '＞' : '＜'; return ok === `m<sub>A</sub>${s(1 / v.p[0], 1 / v.q[0])}m<sub>B</sub>，g<sub>A</sub>${s(-v.p[1], -v.q[1])}g<sub>B</sub>`; },
  J12: (v, q, ok) => v.b ? true : ok === (v.m1 / 6 > v.m2 ? '甲' : '乙'), '6-1-6': (v, q, ok) => { const N = q.q.match(/每隔 (\d+)\/(\d+)/), f = N[1] / N[2], T2 = bis(T => sync(1, T, 0) - f, .001, 1e4), [a, b] = ok.split('：').map(Number); return abs(rOf(1) / rOf(T2) - a / b) < 1e-3 * a / b; }, '6-1-5': (v, q, ok) => ok === `最晚約 ${18 + v.th / 15} 時，最早約 ${6 - v.th / 15} 時`, '6-3-1': () => true, '6-3-5': () => true, '6-2-11': () => true,
  D32: (v, q, ok) => { const w = sqrt(v.k / v.m), x = v.s, u = v.u0 * w * 1, m = q.q.match(/則 t＝([^ ]+) 秒/)[1], t = num(m.replace(/^π/, '1π')), X = x * cos(w * t) + u / w * sin(w * t), U = -x * w * sin(w * t) + u * cos(w * t); return ok.includes('−') === X < 0 && ok.includes('伸長') === U > 0; },
  D36: (v, q, ok) => { const s = q.q.match(/地球 ([\d/]+) 倍/)[1], g = eval(s), x = num(ok.split('原來的 ')[1].split('，')[0]); return abs(x - 1 / sqrt(g)) < 1e-9 && ok.endsWith('乙不變'); },
  E40: (v, q, ok) => { const T = [0, 1, 2].map(j => v.m.reduce((s, m, i) => s + (i >= j ? m * (i + 1) : 0), 0)), a = ok.split('：').map(Number); return a.every((x, i) => abs(x / a[2] - T[i] / T[2]) < 1e-9); },
};
