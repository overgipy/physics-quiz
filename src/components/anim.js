// 詳解動畫。每個樣板回傳 { dur 模擬時間, real 播放秒數, h 高度, frame(t) 畫面, say(t) 字幕, key 供驗算的結果 }。
// 對照表 USE：題號 → 用該題的數字（v 為各小題驗算參數的合併）產生動畫；沒有列入的題目不顯示按鈕。
import { Fig } from './diagrams.js';
const { T, L, A, box, ground, spring, W, C, Y, R, M, B } = Fig.kit, G = 10, D = '#111a28';
const n = (x, d = 2) => String(+x.toFixed(d)).replace('-', '−'), rad = d => d === 37 ? Math.asin(.6) : d === 53 ? Math.asin(.8) : d * Math.PI / 180;
const dash = (a, b, c, d, k = M) => L(a, b, c, d, k, 1.5, '5 5'), dot = (x, y, r, c = C) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}"/>`;
const arrow = (x, y, dx, dy, c, t) => Math.hypot(dx, dy) < 4 ? '' : A(x, y, x + dx, y + dy, c) + (t ? T(x + dx + (dx > 3 ? 8 : dx < -3 ? -8 : 10), y + dy + (dy < -3 ? -4 : dy > 3 ? 14 : 5), t, c, dx < -3 ? 'end' : 'start') : '');
const wheel = (x, y, r, a = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${D}" stroke="${W}" stroke-width="2"/>` + L(x - r * Math.cos(a), y - r * Math.sin(a), x + r * Math.cos(a), y + r * Math.sin(a), M, 1.5);
// 下方的 v–t 圖：S 為 [函數, 顏色, 名稱]
const graph = (t, te, S, vmax, y0, h = 62, vmin = 0) => { const x = u => 54 + 220 * u / te, k = h / (vmax - vmin), y = v => y0 - (v - vmin) * k, z = y(0);
  return L(54, z, 292, z, W, 2) + L(54, y0 + 4, 54, y0 - h - 12, W, 2) + T(48, y0 - h + 2, 'v', W, 'end') + T(296, z - 6, 't', W, 'end') + S.map(([f, c, nm, ty], i) => { let p = '', q = ''; for (let j = 0; j <= 80; j++) { const u = te * j / 80, s = `${x(u).toFixed(1)},${y(f(u)).toFixed(1)} `; p += s; if (u <= t) q += s; } q += `${x(t).toFixed(1)},${y(f(t)).toFixed(1)}`; return `<polyline points="${p}" fill="none" stroke="${c}" stroke-width="1.5" opacity=".35"/><polyline points="${q}" fill="none" stroke="${c}" stroke-width="3"/>` + dot(x(t), y(f(t)), 4, c) + T(284, y(f(te)) + (ty ?? -7), nm, c, 'end'); }).join('') + dash(x(t), y0, x(t), y0 - h); };

const tpl = {
  // 參考圓：phase 起始相位（度），mark 為要標示的 x/R
  shm: ({ phase = 0, mark, to = 360, note }) => { const cx = 160, cy = 88, r = 70, th = u => (phase + u * to) * Math.PI / 180;
    return { dur: to / 360, real: Math.max(3, 7 * to / 360), h: 236, unit: t => `t＝${n(t)}T`, frame: t => { const a = th(t / (to / 360)), x = cx + r * Math.cos(a), y = cy - r * Math.sin(a), v = -Math.sin(a), g = -Math.cos(a);
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${M}" stroke-width="1.5"/>` + L(cx - r - 16, cy, cx + r + 16, cy, M, 1) + (mark ? dash(cx + mark * r, cy - r, cx + mark * r, 212, Y) : '') + L(cx, cy, x, y, C, 2) + dot(x, y, 6) + arrow(x, y, 34 * -Math.sin(a), 34 * -Math.cos(a), Y) + dash(x, y, x, 178, C)
        + ground(208) + L(24, 170, 24, 208, W, 4) + `<g transform="translate(24,194) rotate(-90)">${spring(0, 0, Math.max(20, x - 14 - 24), 10)}</g>` + box(x - 14, 180, 28, 28, '') + dash(cx, 170, cx, 214) + arrow(x, 172, 40 * v, 0, Y, Math.abs(v) > .2 ? 'v' : '') + arrow(x, 224, 40 * g, 0, R, Math.abs(g) > .2 ? 'a' : '') + T(cx + 6, cy + 16, 'O', M, 'start'); },
    say: t => { const a = th(t / (to / 360)), c = Math.cos(a), s = Math.abs(Math.sin(a)); return (Math.abs(c) > .985 ? '在端點：速度為零，加速度最大。' : Math.abs(c) < .12 ? '通過平衡點：速度最大，加速度為零。' : mark && Math.abs(c - mark) < .06 ? `到達標示位置：x＝${n(c)}R，速率為最大值的 ${n(s)} 倍。` : note || '上方的點等速轉動，它的水平投影就是下方物體的位置。'); } }; },
  // 輸送帶：ang 傾角；a1 追上前、a2 追上後的加速度
  belt: ({ v, L: S, a1, a2 = 0, ang = 0 }) => { const t1 = v / a1, d1 = v * v / 2 / a1, r = S - d1, t2 = a2 ? (Math.sqrt(v * v + 2 * a2 * r) - v) / a2 : r / v, te = t1 + t2, px = 216 / S, vel = t => t < t1 ? a1 * t : v + a2 * (t - t1), pos = t => t < t1 ? a1 * t * t / 2 : d1 + v * (t - t1) + a2 * (t - t1) ** 2 / 2, cy = ang ? 92 : 70, H = ang ? 288 : 216;
    return { dur: te, real: Math.min(9, Math.max(4, te * 1.6)), h: H, key: te, frame: t => { const x = 52 + pos(t) * px, o = (v * t * px) % 24, slow = t < t1 - 1e-9; let k = ''; for (let i = 0; i < 9; i++) k += L(52 + i * 24 + o, cy - 14, 52 + i * 24 + o - 6, cy - 6, Y, 2);
      const f = slow ? 34 : ang ? -34 : 0;
      return `<g transform="rotate(${ang} 160 ${cy})">` + wheel(52, cy, 14, v * t * px / 14) + wheel(268, cy, 14, v * t * px / 14) + L(52, cy - 14, 268, cy - 14, W, 3) + L(52, cy + 14, 268, cy + 14, W, 3) + k + box(x - 11, cy - 37, 22, 22, '') + arrow(x + (f > 0 ? 11 : -11), cy - 26, f, 0, R) + '</g>' + (f ? T(ang ? 300 : 24, ang ? 30 : 24, '紅色：摩擦力', R, ang ? 'end' : 'start') : '') + graph(t, te, [[() => v, Y, '輸送帶', a2 ? 16 : -7], [vel, C, '物體', a2 ? -7 : 16]], Math.max(v, vel(te)) * 1.05, H - 12); },
    say: t => t < t1 - 1e-9 ? `物體比輸送帶慢，相對向後滑，動摩擦力${ang ? '沿斜面向下' : '向前'}，使它加速。` : a2 ? '物體比輸送帶快，摩擦力改為沿斜面向上，加速度變小，但仍繼續加速。' : ang ? '速率相同後，摩擦力改為沿斜面向上，恰好抵消重力分量，開始等速。' : '速率相同後，沒有相對滑動，摩擦力消失，一起等速前進。' }; },
  // 動滑輪：p 掛在動滑輪下、q 掛在繩端
  movable: ({ p, q }) => { const s = Math.sign(2 * q - p) || 1, te = 1, d = t => 34 * t * t;
    return { dur: 1, real: 4, h: 236, unit: t => `動滑輪移動 ${n(d(t) / 17, 1)} 格`, frame: t => { const u = s * d(t), y = 128 - u, z = 88 + 2 * u; let g = ''; for (let i = 0; i < 11; i++) g += L(24, 30 + i * 17, 296, 30 + i * 17, M, .5);
      return g + L(60, 14, 250, 14, W, 3) + L(90, 14, 90, y) + wheel(114, y, 24, -u / 24) + L(138, y, 138, 44) + wheel(162, 44, 24, 2 * u / 24) + L(162, 14, 162, 20) + L(186, 44, 186, z) + L(114, y + 24, 114, y + 34) + box(88, y + 34, 52, 28, '左') + box(160, z, 52, 28, '右') + (d(t) > 6 ? A(70, 176, 70, 176 - u, Y) + A(232, 102, 232, 102 + 2 * u, Y) + T(62, 180 - u / 2, '1 份', Y, 'end') + T(240, 106 + u, '2 份', Y, 'start') : ''); },
    say: t => t < .15 ? '繩子總長不變。注意左右兩物移動的距離。' : `左物${s > 0 ? '上升' : '下降'} 1 份，兩側繩子各${s > 0 ? '縮短' : '伸長'} 1 份，所以右物${s > 0 ? '下降' : '上升'} 2 份。相同時間內，右物的加速度是左物的 2 倍。` }; },
  // 重物著地後，輕物繼續上升
  land: ({ p, q, h, h0 = 0 }) => { const a = (p - q) * G / (p + q), t1 = Math.sqrt(2 * h / a), v1 = a * t1, t2 = v1 / G, H = h0 + h + v1 * v1 / 20, te = t1 + t2, k = 118 / Math.max(H, h0 + h), hv = t => t < t1 ? h - a * t * t / 2 : 0, lt = t => t < t1 ? h0 + a * t * t / 2 : h0 + h + v1 * (t - t1) - G * (t - t1) ** 2 / 2, gy = 222;
    return { dur: te, real: 6, h: 240, key: H, frame: t => { const yh = gy - 24 - hv(t) * k, yl = gy - 24 - lt(t) * k, slack = t > t1 + 1e-9;
      return L(80, 10, 200, 10) + L(140, 10, 140, 20) + wheel(140, 40, 20, (lt(Math.min(t, t1)) - h0) * k / 20) + (slack ? `<path d="M120 40V${(yh * .5 + 20).toFixed(1)}Q112 ${(yh * .75).toFixed(1)} 120 ${yh.toFixed(1)}M160 40V${Math.max(42, yl - 26).toFixed(1)}Q${172} ${(yl - 14).toFixed(1)} 160 ${yl.toFixed(1)}" fill="none" stroke="${W}" stroke-width="2" stroke-dasharray="5 4"/>` : L(120, 40, 120, yh) + L(160, 40, 160, yl)) + box(98, yh, 38, 24, '重') + box(144, yl, 38, 24, '輕') + ground(gy) + dash(150, gy - (h0 + h) * k, 236, gy - (h0 + h) * k) + (slack ? dash(150, gy - H * k, 236, gy - H * k, Y) : '') + L(214, gy, 214, gy - lt(t) * k, Y, 2) + T(222, gy - lt(t) * k / 2 + 5, n(lt(t)) + ' m', Y, 'start') + (slack ? T(24, 60, '繩子鬆弛', R, 'start') : T(24, 60, '繩子拉緊', C, 'start')); },
    say: t => t < t1 - 1e-9 ? `兩物體一起以 ${n(a)} m/s² 加速，速率隨時相同。` : t < te - 1e-6 ? `重物著地，繩子鬆弛。輕物還有 ${n(v1)} m/s 的向上速度，改作鉛直上拋。` : `輕物到達最高點，離地 ${n(H)} m。` }; },
  // 疊放物體相對滑動：at、ab 為上、下物體的加速度；S 為滑開距離
  slide: ({ at, ab, S, nt = 'A', nb = 'B', fall }) => { const te = Math.sqrt(2 * S / (ab - at)), xb = ab * te * te / 2, w = fall ? 120 : 104, bw = 34, k = fall ? (w - 0) / S : 70 / S, kk = Math.min(k, 150 / xb), m = kk < k ? k : kk;
    // 鏡頭跟著下方物體，用地面刻度表現移動
    return { dur: te, real: 5, h: 222, key: te, frame: t => { const X = ab * t * t / 2 * k, lag = (ab - at) * t * t / 2 * k, bx = 130, o = X % 32; let g = ''; for (let i = -1; i < 11; i++) { const x = 16 + i * 32 - o + 32; if (x > 14 && x < 306) g += L(x, 104, x - 8, 112, M, 1.5); }
      const tx = bx + w - bw - lag + (fall ? bw / 2 : -4);
      return L(12, 104, 308, 104) + g + box(bx, 72, w, 32, nb) + box(tx, 40, bw, 32, nt) + arrow(bx + w, 90, 40, 0, Y, 'F') + arrow(tx + bw, 62, 26, 0, R) + dash(bx + w - bw + (fall ? bw : bw - 4) - (fall ? bw / 2 : 0), 24, bx + w - bw + (fall ? bw / 2 : bw - 4), 72) + T(14, 22, '紅色：摩擦力　畫面跟著下方物體移動', M, 'start') + graph(t, te, [[u => at * u, R, nt, 16], [u => ab * u, C, nb, 14]], ab * te * 1.05, 210); },
    say: t => t < te - 1e-6 ? `兩者都向右加速，但 ${nb} 的加速度 ${n(ab)} m/s² 大於 ${nt} 的 ${n(at)} m/s²，所以 ${nt} 相對 ${nb} 向後滑。` : fall ? `${nt} 落後一個板長，恰好脫離。此時 ${nt} 對地仍以 ${n(at * te)} m/s 向右。` : `${nt} 對地向右運動，相對 ${nb} 卻是向後。摩擦力向右，使 ${nt} 加速。` }; },
  // 電梯：seg 為 [加速度（向上為正）, 時間]
  lift: ({ seg }) => { const te = seg.reduce((s, x) => s + x[1], 0), at = t => { let v = 0, y = 0, u = 0; for (const [a, d] of seg) { const e = Math.min(d, t - u); if (e <= 0) break; y += v * e + a * e * e / 2; v += a * e; u += d; if (t <= u + 1e-9) return { v, y, a }; } return { v, y, a: seg.at(-1)[0] }; }; let vm = 0, vn = 0, lo = 0, hi = 0; for (let i = 0; i <= 200; i++) { const s = at(te * i / 200); vm = Math.max(vm, s.v); vn = Math.min(vn, s.v); lo = Math.min(lo, s.y); hi = Math.max(hi, s.y); }
    return { dur: te, real: Math.min(10, Math.max(6, te * .5)), h: 250, key: Math.abs(at(te).y), frame: t => { const s = at(t), y = 92 - (s.y - lo) / (hi - lo) * 80, q = 1 + s.a / G; let fl = ''; for (let i = 0; i < 5; i++) fl += L(36, 40 + i * 28, 44, 40 + i * 28, M, 1.5);
      return L(44, 10, 44, 158, M, 2) + L(124, 10, 124, 158, M, 2) + fl + `<rect x="50" y="${y.toFixed(1)}" width="68" height="62" rx="3" fill="${D}" stroke="${W}" stroke-width="2"/>` + `<circle cx="84" cy="${(y + 16).toFixed(1)}" r="6" fill="${B}" stroke="${W}"/>` + L(84, y + 22, 84, y + 40, W, 3) + L(84, y + 40, 77, y + 54, W, 3) + L(84, y + 40, 91, y + 54, W, 3) + `<rect x="68" y="${(y + 54).toFixed(1)}" width="32" height="6" fill="${C}"/>` + arrow(152, 84, 0, -s.a * 14, R, 'a') + T(180, 60, '磅秤讀數', M, 'start') + T(180, 86, `體重的 ${n(q)} 倍`, q > 1.001 ? Y : q < .999 ? C : W, 'start') + T(180, 112, `速度 ${n(Math.abs(s.v), 1)} m/s${Math.abs(s.v) < .05 ? '' : s.v > 0 ? ' 向上' : ' 向下'}`, W, 'start') + graph(t, te, [[u => at(u).v, C, '', 0]], vm || .001, 236, 58, vn); },
    say: t => { const s = at(t), up = s.v > .05 ? '上升' : s.v < -.05 ? '下降' : ''; return Math.abs(s.a) < 1e-9 ? '等速：加速度為零，讀數等於體重。' : s.a > 0 ? `${up ? (up === '上升' ? '加速上升' : '減速下降') + '：' : ''}加速度向上，讀數大於體重（超重）。` : `${up ? (up === '上升' ? '減速上升' : '加速下降') + '：' : ''}加速度向下，讀數小於體重（失重）。`; } }; },
  // 加速車廂內落下的小球：上為地面視角，下為車上視角
  bus: () => { const te = 1, a = .5, h = 62, v0 = 30, bx = t => v0 * t + a * h * t * t, X = (x, y, s, t) => `<rect x="${x.toFixed(1)}" y="${y}" width="120" height="76" rx="4" fill="${D}" stroke="${W}" stroke-width="2"/>` + s;
    return { dur: 1, real: 5, h: 246, unit: t => `落下過程 ${Math.round(t * 100)}%`, frame: t => { let p1 = '', p2 = ''; const y = u => h * u * u, x1 = 40 + bx(t), x2 = 100; for (let i = 0; i <= 8; i++) { const u = i / 8; if (u <= t + 1e-9) { p1 += dot(40 + 60 + v0 * u, 34 + y(u), 2.5, M); p2 += dot(x2 + 60 + v0 * u - bx(u), 156 + y(u), 2.5, M); } }
      return T(10, 18, '站在地面上看', Y, 'start') + X(x1, 26, '') + p1 + dot(100 + v0 * t, 34 + y(t), 7) + dash(x1 + 60, 26, x1 + 60, 102) + arrow(x1 + 120, 64, 30, 0, R, 'a') + L(10, 106, 310, 106) + T(10, 140, '坐在車上看', Y, 'start') + X(x2, 148, '') + p2 + dash(x2 + 60, 148, x2 + 60, 224) + dot(x2 + 60 + v0 * t - bx(t), 156 + y(t), 7) + L(10, 228, 310, 228) + T(228, 190, '車頭 →', M, 'start'); },
    say: t => t < .1 ? '小球剛脫落，與車子的速度相同。虛線是脫落點的正下方。' : t < .97 ? '地面上看：小球水平方向等速，作平拋。車上看：車子越跑越快，小球沿直線落向後方。' : '兩種看法落地時間相同，都落在脫落點正下方的後方。' }; },
  // 粗糙斜面上滑再下滑
  incline: ({ v, th, u }) => { const s = Math.sin(rad(th)), c = Math.cos(rad(th)), a1 = G * (s + u * c), a2 = G * (s - u * c), t1 = v / a1, d = v * v / 2 / a1, t2 = Math.sqrt(2 * d / a2), te = t1 + t2, w = th > 45 ? 104 : 160, x0 = 60, y0 = 158, len = w / c * .72, vel = t => t < t1 ? v - a1 * t : -a2 * (t - t1), pos = t => t < t1 ? v * t - a1 * t * t / 2 : d - a2 * (t - t1) ** 2 / 2;
    return { dur: te, real: 6, h: 252, key: a2 * t2, frame: t => { const q = pos(t) / d * len + 14, up = t < t1 - 1e-9, X = x0 + q * c, Z = y0 - q * s, f = up ? -30 : 30;
      return `<polygon points="${x0},${y0} ${x0 + w},${y0} ${x0 + w},${(y0 - w * s / c).toFixed(1)}" fill="${D}" stroke="${W}" stroke-width="2"/><g transform="translate(${X.toFixed(1)},${Z.toFixed(1)}) rotate(${-th})">` + box(-13, -22, 26, 22, '') + arrow(f > 0 ? 13 : -13, -5, f, 0, R) + arrow(0, -30, vel(t) / v * 36, 0, Y) + '</g>' + T(238, 40, '黃：速度', Y, 'start') + T(238, 60, '紅：摩擦力', R, 'start') + graph(t, te, [[vel, C, '', 0]], v, 240, 64, vel(te)); },
    say: t => t < t1 - 1e-9 ? `上滑：摩擦力沿斜面向下，與重力分量同向，減速較快（${n(a1)} m/s²）。` : t < te - 1e-6 ? `下滑：摩擦力改為沿斜面向上，與重力分量反向，加速較慢（${n(a2)} m/s²）。` : `回到底部的速率為 ${n(a2 * t2)} m/s，比出發時的 ${n(v)} m/s 小。` }; },
  // 變速率圓周：s＝1 加速、−1 減速、0 等速；停在最右側 P 點
  circle: ({ cw, s }) => { const d = cw ? -1 : 1, w = u => 1 + s * .55 * (u - .5) * 2, ang = u => { const I = x => x + s * .55 * (x * x - x); return d * 360 * I(u); };
    return { dur: 1, real: 7, h: 236, unit: () => '', frame: t => { const a = ang(t) * Math.PI / 180, x = 150 + 78 * Math.cos(a), y = 116 - 78 * Math.sin(a), tx = -d * Math.sin(a), ty = -d * Math.cos(a), v = 26 + 22 * w(t), nx = -Math.cos(a), ny = Math.sin(a), an = 40, k = 32 * s;
      return `<circle cx="150" cy="116" r="78" fill="none" stroke="${M}" stroke-width="1.5"/>` + dot(150, 116, 3, M) + dot(228, 116, 4, M) + T(240, 134, 'P', M, 'start') + arrow(x, y, tx * v, ty * v, Y) + arrow(x, y, nx * an, ny * an, C) + (s ? arrow(x, y, tx * k, ty * k, M) + arrow(x, y, nx * an + tx * k, ny * an + ty * k, R) : '') + dot(x, y, 7, W) + T(8, 20, '黃：速度', Y, 'start') + T(8, 40, '藍：向心分力', C, 'start') + (s ? T(8, 60, '灰：切線分力', M, 'start') + T(8, 80, '紅：合力', R, 'start') : ''); },
    say: t => s ? `速率${s > 0 ? '越來越快：切線分力與速度同向' : '越來越慢：切線分力與速度反向'}，合力偏向${s > 0 ? '前方' : '後方'}，不再正對圓心。` : '速率不變：沒有切線分力，合力就是向心力，恆指向圓心。' }; },
};

const mu3 = 1 / Math.sqrt(3), B24 = v => { const at = v.u * G, ab = (v.F - v.u * v.m * G) / v.M; return ['slide', { at, ab, S: v.L, fall: 1 }]; };
const USE = {
  '4-2-13': v => ['lift', { seg: [[v.a, v.t1], [0, v.t2], [-v.a, v.t1]] }], A36: v => ['lift', { seg: [[v.a, v.t1], [-v.b, v.t2]] }], A37: v => ['lift', { seg: [[-v.v / v.a, v.a], [0, v.H / v.v - (v.a + v.b) / 2], [v.v / v.b, v.b]] }],
  '4-3-9': v => ['land', v.p ? { p: v.p, q: v.q, h: v.h } : { p: 2, q: 1, h: 1.5 }], C22: v => ['land', { p: v.p, q: v.q, h: v.h, h0: v.h }], '4-3-10': v => ['movable', { p: v.p, q: v.q }],
  '4-4-3': v => ['incline', { v: v.v0, th: v.th, u: v.u }], B20: v => ['incline', { v: v.v, th: v.th, u: Math.tan(rad(v.th)) * (v.k ** 2 - 1) / (v.k ** 2 + 1) }],
  '4-4-4': v => ['slide', { at: v.uk * G, ab: (v.F - v.uk * (v.m + v.M) * G - v.uk * v.m * G) / v.M, S: .5, nt: 'm', nb: 'M' }], B22: v => ['slide', { at: v.uk * G, ab: (v.F - v.uk * v.a * G) / v.b, S: .5 }], B24,
  '4-4-7': v => ['belt', { v: v.v, L: v.L, a1: v.uk * G }], '4-4-8': v => ['belt', { v: v.v, L: v.L, a1: G * (.5 + mu3 * Math.sqrt(3) / 2), ang: 30 }], B29: () => ['belt', { v: 4, L: 8, a1: 2 }], B30: v => ['belt', { v: v.v, L: v.L, a1: 10, a2: 2, ang: 37 }],
  A32: () => ['bus', {}], E23: v => ['circle', v],
  '5-2-1': () => ['shm', { phase: -90, mark: .5, note: '由平衡點出發。到達虛線（x＝R/2）時，參考圓上轉過 30°，花了 T/12。' }], '5-2-2': v => ['shm', { mark: v.a / Math.hypot(v.a, v.b) }], '5-2-3': v => ['shm', { phase: 180 / v.k, note: `t＝0 時相位是 ${180 / v.k}°，不是從端點出發。轉到 90° 時第一次通過平衡點。` }],
  '5-2-7': v => ['shm', { mark: v.x / v.A, to: 180, note: '由端點釋放。物體移動時，在參考圓上看轉過的角度，就能求時間。' }], D13: v => ['shm', { mark: v.f }], D15: v => ['shm', { mark: v.x / v.R }],
  D16: v => ['shm', { phase: /^(速率由最大|由平衡點)/.test(v.q) ? -90 : 0, mark: v.q.startsWith('速率由最大') || v.q.startsWith('速率由零') ? Math.sqrt(3) / 2 : .5, note: `${/^(速率由最大|由平衡點)/.test(v.q) ? '由平衡點' : '由端點'}出發，看參考圓上轉過幾度才到虛線。` }],
  D17: v => ['shm', { phase: 180 / v.k, note: `t＝0 時相位是 ${180 / v.k}°，不是從端點出發。轉到 90° 時第一次通過平衡點。` }],
};
export const animIds = Object.keys(USE);
export const animOf = q => { const f = USE[q.id]; if (!f) return null; const [k, p] = f(q.av || {}), s = tpl[k](p); return { ...s, tpl: k }; };
export const frameSvg = (s, t) => `<svg viewBox="0 0 320 ${s.h}" role="img" aria-label="${s.say(t)}">${s.frame(t)}</svg>`;

// 在 el 內放入播放器
export const mount = (el, q) => {
  const s = animOf(q); let t = 0, on = false, last = 0;
  el.innerHTML = `<div class="stage"></div><p class="say" aria-live="polite"></p><div class="ctl"><button type="button">暫停</button><input type="range" min="0" max="1000" value="0" aria-label="動畫時間"><span class="num"></span></div>`;
  const [st, sy, ct] = el.children, [b, rg, tm] = ct.children;
  const show = () => { st.innerHTML = frameSvg(s, t); const w = s.say(t); if (sy.textContent !== w) sy.textContent = w; rg.value = t / s.dur * 1000; tm.textContent = s.unit ? s.unit(t) : `${t.toFixed(2)} 秒`; b.textContent = on ? '暫停' : t >= s.dur ? '重播' : '播放'; };
  const step = now => { if (!on || !el.isConnected) return; t = Math.min(s.dur, t + (now - last) / 1000 * s.dur / s.real); last = now; if (t >= s.dur) on = false; show(); if (on) requestAnimationFrame(step); };
  const play = () => { if (t >= s.dur) t = 0; on = true; last = performance.now(); show(); requestAnimationFrame(step); };
  b.onclick = () => { if (on) { on = false; show(); } else play(); };
  rg.oninput = () => { on = false; t = rg.value / 1000 * s.dur; show(); };
  show(); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) play();
};
