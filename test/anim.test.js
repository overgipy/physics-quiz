// 詳解動畫：畫面不可出現 NaN，動畫的結果要等於該題的正解。
import { lectures, drills } from '../src/data/curriculum.js'; import { make } from '../src/engine/generator.js'; import { animIds, animOf, frameSvg, autoIds } from '../src/components/anim.js'; import { videos } from '../src/data/videos.js';
const all = Object.fromEntries([...lectures, ...drills].map(x => [x.id, x])), num = q => q.ans ?? parseFloat((q.opts?.find(o => o.ok)?.t || '').replace(/−/g, '-').replace(/^向.\s/, ''));
// 題號 → 動畫結果應等於第幾小題的答案
const KEY = { '6-1-3': 0, '6-1-5': 0, H9: 0, K3: 0, P4: 0, '1-1-8': 0, P11: 0, P19: 0, P21: 0, '1-2-14': 0, R11: 0, '1-2-18': 0, Q13: 0, '1-3-1': 0, S2: 0, '4-2-13': 1, A36: 0, '4-3-9': 3, C22: 0, '4-4-3': 0, B20: 0, B24: 1, '4-4-7': 0, '4-4-8': 0, B30: 0, '6-1-4': 0, H17: 1, '6-1-7': 0, '7-2-3': 1, '7-4-3': 1, U18: 0, '7-4-4': 0, '7-5-5': 0, '7-5-4': 0, '7-5-6': 0, Y13: 0, '8-1-4': 2, '8-1-10': 0, N4: 0, '8-1-6': 2, M23: 0, '8-1-7': 0, '8-2-16': 0, '9-2-6': 0,  '7-5-8': 0, Z7: 0, 'k1-2-2': 1, KB3: 0, 'k1-2-8': 0, 'k1-3-2': 0, 'k1-3-6': 0, 'k1-4-3': 0, KB10: 0, KB11: 0, KB18: 0, KC12: 0, 'k1-4-4': 1, 'k2-1-3': 0, 'k2-1-7': 0, 'k2-2-1': 0, KG1: 0, KG2: 0, 'k2-2-2': 0, KG20: 0, KG27: 0, KF14: 0, KF21: 0, KG13: 0, KG16: 1, KK20: 0, 'w1-1-4': 0, 'w1-4-1': 0, 'o1-1-3': 0, 'm1-2-2': 0, MF4: 0, QE5: 0, 'k3-2-7': 0, KK10: 0, KJ12: 0, '9-1-4': 0, F15: 0, B17: 0, 'k1-1-3': 0, 'k1-3-7': 0, KB12: 0, 'k2-1-6': 0, KF13: 0 };
// src/components/anim/ 內的動畫：有 key 的，必須等於該題其中一個數值答案
const auto = new Set(autoIds);
let bad = 0, c = 0, f = 0; const E = (...a) => { bad++; console.log(...a); };
for (const id of [...animIds, ...Object.keys(videos)]) if (!all[id]) E('沒有這個題號', id);
for (const id of Object.keys(all)) if (!animIds.includes(id)) E('沒有動畫', id);
for (const id of animIds) for (let s = 0; s < 40; s++) { const qs = make(all[id], s * 7331 + 1, false, s === 0 && !!all[id].src), a = animOf(qs[0]); if (!(a.dur > 0)) { E('時間', id); break; }
  let r = 0; for (let i = 0; i <= 10; i++) { const x = frameSvg(a, a.dur * i / 10); f++; if (/NaN|undefined|Infinity|null/.test(x)) { E('畫面', id, i, x.match(/.{50}(NaN|undefined|Infinity|null)/)?.[0], JSON.stringify(qs[0].av)); r = 1; break; } } if (r) break;
  if (id === 'R15') { const w = qs[0].opts.find(o => o.ok).t.includes('逆時針'); if (w !== a.key > 0) { E('旋轉方向', id); break; } }
  if (id === '1-2-12' && !qs[0].opts.find(o => o.ok).t.endsWith('＝' + +a.key.toFixed(2))) { E('傾角', a.key); break; }
  if (auto.has(id) && a.key !== undefined && a.key !== null) { const A = qs.map(num).filter(z => !isNaN(z)); if (A.length) { c++; if (!A.some(w => Math.abs(Math.abs(a.key) - Math.abs(w)) <= .006 + .002 * Math.abs(w))) { E('結果不符', id, a.key, A); break; } } }
  if (KEY[id] !== undefined && !(/^(4-3-9$|7-|8-)/.test(id) && s === 0)) { c++; const w = num(qs[KEY[id]]); if (Math.abs(a.key - w) > .006 + .002 * w) { E('結果不符', id, a.key, w); break; } } }
console.log(`動畫 ${animIds.length} 題、影片 ${Object.keys(videos).length} 題；檢查 ${f} 個畫面、${c} 次結果，錯誤 ${bad}`); if (bad) process.exit(1);
