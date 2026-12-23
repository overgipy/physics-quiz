// 電路圖元件：回傳 scene 用的元素陣列。座標一格約為半個元件長。
const BG = '#080a0f', mid = (a, b, k = .5) => a + (b - a) * k;
export const wr = (...P) => [['p', P, 'W', 2]];
const lab = (x1, y1, x2, y2, t, c, far = 0) => t ? [Math.abs(x2 - x1) >= Math.abs(y2 - y1) ? ['t', mid(x1, x2), mid(y1, y2), t, c, 'middle', 0, far < 0 ? 24 : -12] : ['t', mid(x1, x2), mid(y1, y2), t, c, far < 0 ? 'end' : 'start', far < 0 ? -12 : 12, 5]] : [];
// 電阻：L 為電阻本體長度
export const rz = (x1, y1, x2, y2, t, far = 0, c = 'Y', L = 1) => { const q = Math.hypot(x2 - x1, y2 - y1), k = Math.min(.92, L / q) / 2, p = f => [mid(x1, x2, f), mid(y1, y2, f)], [a, b] = [p(.5 - k), p(.5 + k)]; return [['l', x1, y1, ...a, 'W', 2], ['l', ...b, x2, y2, 'W', 2], ['z', ...a, ...b, 6, c], ...lab(x1, y1, x2, y2, t, c, far)]; };
// 電池：正極（長線）朝向終點
export const bt = (x1, y1, x2, y2, t, far = 0) => { const q = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / q, (y2 - y1) / q], m = [mid(x1, x2), mid(y1, y2)], g = .09, a = [m[0] - u[0] * g, m[1] - u[1] * g], b = [m[0] + u[0] * g, m[1] + u[1] * g]; return [['l', x1, y1, ...a, 'W', 2], ['l', ...b, x2, y2, 'W', 2], ['l', a[0] - u[1] * .17, a[1] + u[0] * .17, a[0] + u[1] * .17, a[1] - u[0] * .17, 'C', 5], ['l', b[0] - u[1] * .36, b[1] + u[0] * .36, b[0] + u[1] * .36, b[1] - u[0] * .36, 'R', 2.5], ...lab(x1, y1, x2, y2, t, 'W', far).map(i => (i[6] = i[6] && i[6] * 2, i[7] = i[7] === -12 ? -20 : i[7] === 24 ? 30 : i[7], i))]; };
export const mt = (x, y, t, c = 'C') => [['c', x, y, .3, c, 0, BG], ['t', x, y, t, c, 'middle', 0, 5]];
export const lp = (x, y, t = '', c = 'Y') => [['c', x, y, .28, c, 0, BG], ['l', x - .2, y - .2, x + .2, y + .2, c, 1.5], ['l', x - .2, y + .2, x + .2, y - .2, c, 1.5], ...(t ? [['t', x, y, t, 'W', 'start', 14, -9]] : [])];
export const nd = (...P) => P.map(([x, y, t, dx = 0, dy = -8]) => [['d', x, y, 3.5, 'W'], ...(t ? [['t', x, y, t, 'W', dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle', dx, dy]] : [])]).flat();
export const sw = (x1, y1, x2, y2, on, t = 'S') => [['l', x1, y1, on ? x2 : mid(x1, x2, .8) + (y2 - y1) * .45, on ? y2 : mid(y1, y2, .8) + (x2 - x1) * .45, 'G', 2.5], ['d', x1, y1, 3.5, 'G'], ['d', x2, y2, 3.5, 'G'], ['t', mid(x1, x2), mid(y1, y2), t, 'G', 'start', 12, 5]];
