// 場景圖：用「實際座標」（y 向上）描述圖形，自動等比縮放到 320 寬。各元素：
// ['p', 點, 色, 粗, 虛線]、['l', x1,y1,x2,y2, 色, 粗, 虛線]、['d', x,y, 半徑px, 色]、['c', x,y, 半徑, 色, 虛線, 填色]、['f', 點, 填色, 邊色]
// ['t', x,y, 文字, 色, 對齊, dx,dy]、['a', x,y, dx,dy(px), 色, 文字]、['v', x1,y1,x2,y2, 色, 文字]（實際座標箭頭）、['g', y]（地面）、['w', x]（牆面）、['h', y, x0, x1]（天花板）、['z', x1,y1,x2,y2, 圈數, 色]（彈簧）、['m', x1,y1,x2,y2, 文字, 色]（尺寸標示）、['q', x,y, a1,a2, 半徑px, 文字, 色]（角度弧）
import { fit } from './fit.js';
import { Fig } from './diagrams.js';
const { T, L, A, W, C, Y, R, M, B } = Fig.kit, col = { W, C, Y, R, M, B, G: '#5fd38a', D: '#24324a', N: 'none' }, k = c => col[c] ?? c ?? W;
export const scene = (alt, I, { h = 190, w = 320, pad = 30, lr = pad, box, sx } = {}) => {
  const X = [], Yy = [], add = (x, y) => { X.push(x); Yy.push(y); };
  for (const i of I) { const [t, a, b, c, d] = i; if (t === 'p' || t === 'f') a.forEach(p => add(...p)); else if (t === 'l' || t === 'v' || t === 'm' || t === 'z') { add(a, b); add(c, d); } else if (t === 'c') { add(a - c, b - c); add(a + c, b + c); } else if (t === 'd' || t === 't' || t === 'a' || t === 'q') add(a, b); }
  let [x0, x1, y0, y1] = box || [Math.min(...X), Math.max(...X), Math.min(...Yy), Math.max(...Yy)];
  const s = Math.min((w - 2 * lr) / (x1 - x0 || 1), (h - 2 * pad) / (y1 - y0 || 1)), sX = sx ? (w - 2 * lr) / (x1 - x0 || 1) : s, sY = sx ? (h - 2 * pad) / (y1 - y0 || 1) : s, ox = (w - (x1 - x0) * sX) / 2, oy = (h - (y1 - y0) * sY) / 2;
  const x = v => ox + (v - x0) * sX, y = v => h - oy - (v - y0) * sY, f = v => v.toFixed(1), P = p => p.map(q => f(x(q[0])) + ',' + f(y(q[1]))).join(' ');
  const out = { p: i => `<polyline points="${P(i[1])}" fill="none" stroke="${k(i[2] ?? 'C')}" stroke-width="${i[3] ?? 2.5}"${i[4] ? ' stroke-dasharray="5 5"' : ''} stroke-linejoin="round"/>`,
    f: i => `<polygon points="${P(i[1])}" fill="${k(i[2] ?? 'D')}" stroke="${k(i[3] ?? 'W')}" stroke-width="2" stroke-linejoin="round"/>`,
    l: i => L(+f(x(i[1])), +f(y(i[2])), +f(x(i[3])), +f(y(i[4])), k(i[5] ?? 'W'), i[6] ?? 2, i[7] ? '5 5' : undefined),
    d: i => `<circle cx="${f(x(i[1]))}" cy="${f(y(i[2]))}" r="${i[3] ?? 5}" fill="${k(i[4] ?? 'C')}"/>`,
    c: i => `<circle cx="${f(x(i[1]))}" cy="${f(y(i[2]))}" r="${f(i[3] * s)}" fill="${k(i[6] ?? 'N')}" stroke="${k(i[4] ?? 'W')}" stroke-width="2"${i[5] ? ' stroke-dasharray="5 5"' : ''}/>`,
    t: i => T(+f(x(i[1]) + (i[6] ?? 0)), +f(y(i[2]) + (i[7] ?? 5)), i[3], k(i[4] ?? 'W'), i[5] ?? 'middle'),
    a: i => { const a = x(i[1]), b = y(i[2]), c = a + i[3], d = b - i[4]; return A(+f(a), +f(b), +f(c), +f(d), k(i[5] ?? 'Y')) + (i[6] ? T(+f(c + (i[3] > 4 ? 6 : i[3] < -4 ? -6 : 0)), +f(d + (Math.abs(i[3]) > 4 ? 5 : i[4] > 0 ? -7 : 17)), i[6], k(i[5] ?? 'Y'), i[3] > 4 ? 'start' : i[3] < -4 ? 'end' : 'middle') : ''); },
    v: i => { const a = x(i[1]), b = y(i[2]), c = x(i[3]), d = y(i[4]); return A(+f(a), +f(b), +f(c), +f(d), k(i[5] ?? 'Y')) + (i[6] ? T(+f(c + (c > a + 3 ? 7 : c < a - 3 ? -7 : 0)), +f(d + (d < b - 3 ? -5 : d > b + 3 ? 15 : 5)), i[6], k(i[5] ?? 'Y'), c > a + 3 ? 'start' : c < a - 3 ? 'end' : 'middle') : ''); },
    g: i => { const z = +f(y(i[1])), a = i[2] === undefined ? 10 : +f(x(i[2])), b = i[3] === undefined ? w - 10 : +f(x(i[3])); let o = L(a, z, b, z, W, 2); for (let q = a + 8; q < b; q += 12) o += L(q, z, q - 6, z + 7, M, 1); return o; },
    z: i => { const a = x(i[1]), b = y(i[2]), c = x(i[3]), d = y(i[4]), N = i[5] ?? 8, q = Math.hypot(c - a, d - b) || 1, ux = (c - a) / q, uy = (d - b) / q, e = Math.min(10, q * .12), m = (q - 2 * e) / N, r = i[7] ?? 6; let o = `${f(a)},${f(b)} ${f(a + ux * e)},${f(b + uy * e)} `; for (let j = 0; j < N; j++) { const l = e + (j + .5) * m, g = j % 2 ? -r : r; o += `${f(a + ux * l - uy * g)},${f(b + uy * l + ux * g)} `; } return `<polyline points="${o}${f(c - ux * e)},${f(d - uy * e)} ${f(c)},${f(d)}" fill="none" stroke="${k(i[6] ?? 'W')}" stroke-width="2" stroke-linejoin="round"/>`; },
    h: i => { const z = +f(y(i[1])), a = i[2] === undefined ? 10 : +f(x(i[2])), b = i[3] === undefined ? w - 10 : +f(x(i[3])); let o = L(a, z, b, z, W, 2); for (let q = a + 2; q < b - 4; q += 12) o += L(q, z, q + 6, z - 7, M, 1); return o; },
    w: i => { const z = +f(x(i[1])), a = i[2] === undefined ? 10 : +f(y(i[2])), b = i[3] === undefined ? h - 10 : +f(y(i[3])), lo = Math.min(a, b), hi = Math.max(a, b), e = i[4] ?? 1; let o = L(z, lo, z, hi, W, 2); for (let q = lo + 8; q < hi; q += 12) o += L(z, q, z + 7 * e, q - 6, M, 1); return o; },
    m: i => { const a = x(i[1]), b = y(i[2]), c = x(i[3]), d = y(i[4]), q = Math.hypot(c - a, d - b) || 1, nx = -(d - b) / q * 5, ny = (c - a) / q * 5, cc = k(i[6] ?? 'M'); const vert = Math.abs(c - a) < Math.abs(d - b); return L(+f(a), +f(b), +f(c), +f(d), cc, 1.2) + L(+f(a - nx), +f(b - ny), +f(a + nx), +f(b + ny), cc, 1.2) + L(+f(c - nx), +f(d - ny), +f(c + nx), +f(d + ny), cc, 1.2) + T(+f((a + c) / 2 + (vert ? (i[7] ? -7 : 7) : 0)), +f((b + d) / 2 + (vert ? 5 : i[7] ? -7 : 16)), i[5], cc, vert ? (i[7] ? 'end' : 'start') : 'middle'); },
    q: i => { const [, a, b, a1, a2, r, tx, c] = i, X0 = x(a), Y0 = y(b), g = z => z * Math.PI / 180, m = g((a1 + a2) / 2); let p = ''; for (let j = 0; j <= 16; j++) { const u = g(a1 + (a2 - a1) * j / 16); p += f(X0 + r * Math.cos(u)) + ',' + f(Y0 - r * Math.sin(u)) + ' '; } return `<polyline points="${p}" fill="none" stroke="${k(c ?? 'Y')}" stroke-width="1.5"/>` + (tx ? T(+f(X0 + (r + 13) * Math.cos(m)), +f(Y0 - (r + 13) * Math.sin(m) + 5), tx, k(c ?? 'Y')) : ''); } };
  const body = I.map(i => out[i[0]](i)).join('');
  return `<svg viewBox="${fit(w, h, body)}" role="img" aria-label="${alt}">${body}</svg>`;
};
// 拋體軌跡點列
export const parab = (vx, vy, T, { x = 0, y = 0, g = 10, N = 40 } = {}) => Array.from({ length: N + 1 }, (_, i) => { const t = T * i / N; return [x + vx * t, y + vy * t - g * t * t / 2]; });
export const line = (a, b) => [a, b];
export const arc = (x, y, r, a, b, N = 24) => Array.from({ length: N + 1 }, (_, i) => { const u = (a + (b - a) * i / N) * Math.PI / 180; return [x + r * Math.cos(u), y + r * Math.sin(u)]; });
export const curve = (f, a, b, N = 60) => Array.from({ length: N + 1 }, (_, i) => { const x = a + (b - a) * i / N; return [x, f(x)]; });
