// 驗算共用：求根、積分、微分、讀數字。
export const S = Math.sqrt;
export const root = (f, a, b) => { let x = f(a), y = f(b); if (x * y > 0) { const r = first(f, a, b); return r; } for (let i = 0; i < 200; i++) { const m = (a + b) / 2, z = f(m); if (x * z <= 0) b = m; else { a = m; x = z; } } return (a + b) / 2; };
export const first = (f, a, b, N = 20000) => { let p = a, x = f(a); for (let i = 1; i <= N; i++) { const q = a + (b - a) * i / N, y = f(q); if (x * y <= 0 && !(x === 0 && i === 1)) { let l = p, h = q; for (let k = 0; k < 80; k++) { const m = (l + h) / 2; if (f(l) * f(m) <= 0) h = m; else l = m; } return (l + h) / 2; } p = q; x = y; } return NaN; };
export const simp = (f, a, b, N = 400) => { const h = (b - a) / N; let s = f(a) + f(b); for (let i = 1; i < N; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
export const D = (f, x, h = 1e-4) => (f(x + h) - f(x - h)) / 2 / h;
export const near = (a, b, tol) => Math.abs(a - b) <= (tol ?? 5e-3 * Math.abs(b) + 1e-3);
export const nums = t => { const s = t.replace(/<[^>]*>/g, '').replace(/−/g, '-'), o = []; for (const m of s.matchAll(/(-?\d+(?:\.\d+)?)(?:\/(\d+))?/g)) o.push(+m[1] / (+(m[2] || 1))); return o; };
export const num = t => nums(t)[0], f1 = num;
