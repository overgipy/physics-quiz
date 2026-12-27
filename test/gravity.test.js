// 萬有引力單元（範例與變化題）與週期運動總複習：格式檢查＋獨立驗算。
import { lectures, drills } from '../src/data/curriculum.js'; import { make, near } from '../src/engine/generator.js'; import { judge } from '../src/engine/evaluator.js';
import * as A from './gravity.keys.js'; import * as M2 from './momentum.keys.js'; import * as M3 from './energy.keys.js'; import * as M4 from './collision.keys.js'; M3.useSym(A.sym); M4.useSym(A.sym);
const { sym, sciv } = A, K = { ...A.K, ...M2.K, ...M3.K, ...M4.K }, TF = { ...A.TF, ...M2.TF, ...M3.TF, ...M4.TF }, SYM = { ...A.SYM, ...M2.SYM, ...M3.SYM, ...M4.SYM }, SCI = { ...A.SCI, ...M4.SCI }, TXT = { ...A.TXT, ...M2.TXT, ...M3.TXT, ...M4.TXT }, ENV = { u: 1.1, 'μ': .31, ...M4.E, ...M3.E, ...M2.E, ...A.E }; M4.useEnv(ENV);
const N = +process.argv[2] || 300, its = [...lectures.filter(x => /^(1|6|7|8|9)-/.test(x.id)), ...drills.filter(x => /^[FHIJKLMNOPQRSTUVWXYZ]\d/.test(x.id) || (/^D/.test(x.id) && +x.id.slice(1) >= 27) || (/^E/.test(x.id) && +x.id.slice(1) >= 36))];
const REF = { '8-1-5': [3], '8-1-7': [10], '9-1-3': [990], '9-1-5': [1], '9-1-6': [81], '9-2-3': [20], '7-3-4': [60], '7-3-6': [12],  '1-1-2': [51.96], '1-1-3': [5], '1-1-8': [3], '1-2-1': [12.5], '1-2-5': [1.5], '1-2-7': [4], '1-2-8': [.4], '1-2-13': [3 / 28], '1-2-15': [2.98], '1-2-16': [3], '1-2-18': [.15], '1-3-1': [600], '1-3-3': [600], '1-3-4': [5 / 6], '6-1-1': [13], '6-1-4': [Math.sqrt(6) / 9], '6-1-7': [29.5], '6-2-2': [.9], '6-2-3': [1], '6-3-3': [1.6] };
let bad = 0, tot = 0, num = 0, tf = 0; const left = new Set(), ck = new Set(), few = [];
for (const it of its) { const U = new Set(); let stop = 0; for (let s = 0; s <= N && !stop; s++) {
  const first = s === 0 && !!it.src; let qs; try { qs = make(it, s * 7331 + 1, s % 2 === 1, first); } catch (e) { bad++; console.log(e.message); break; }
  U.add(qs.map(q => q.stem + q.q + (q.opts || []).map(o => o.t).sort()).join()); if (qs[0].tries > 40) console.log('重抽多', it.id);
  for (const q of qs) { const E = (...m) => { bad++; stop = 1; console.log(it.id, q.part, ...m, JSON.stringify(q.v), q.ans, JSON.stringify(q.opts?.map(o => [o.t.slice(0, 50), o.ok]))); }; tot++; if (stop) break;
    const vis = q.stem + q.q + q.why.join() + (q.opts || []).map(o => o.t + (o.why ?? '')).join() + (q.miss || []).map(m => m[1]).join(), txt = vis + q.fig + JSON.stringify(q.opts || q.miss), id = it.id + '/' + q.part;
    if (/\d\.\d{4,}/.test(vis)) { E('小數過長', vis.match(/.{12}\d\.\d{4,}/)?.[0]); break; } if (/NaN|undefined|Infinity|null|\[object/.test(txt)) { E('格式', txt.match(/.{20}(NaN|undefined|Infinity|null)/)?.[0]); break; } if (/(^|[^\d.])1[π√]/.test(vis)) { E('寫法', vis.match(/.{12}1[π√]/)?.[0]); break; }
    if (q.opts && new Set(q.opts.map(o => o.t)).size !== q.opts.length) { E('重複選項'); break; }
    if (q.kind === 'one' && (q.opts.length !== 4 && !(q.first && q.opts.length === 5) || q.opts.filter(o => o.ok).length !== 1 || q.opts.some(o => !o.ok && !o.why))) { E('選項'); break; }
    if (q.kind === 'multi' && (q.opts.length !== 5 && !(it.src && q.opts.length >= 4) || !q.opts.some(o => o.ok) || q.opts.some(o => !o.why))) { E('多選'); break; }
    if (q.kind === 'fill' && (!q.miss.length || q.miss.some(m => judge(q, String(m[0])).ok || !m[1]) || q.miss.some((m, a) => q.miss.some((k, b) => b < a && near(m[0], k[0], q.dp))) || !judge(q, String(+q.ans.toFixed(q.dp ?? 2))).ok)) { E('填充'); break; }
    const ok = q.opts?.find(o => o.ok)?.t, v = q.v || {}, W = (w, g) => { num++; ck.add(id); if (Math.abs(w - g) > 5e-3 * Math.abs(w) + 1e-4) { E('答案應為 ' + w + ' 題庫 ' + g); return 1; } };
    try {
      if (q.kind === 'multi') { if (TF[it.id] && (q.v && !(first && ['6-2-10', '6-3-4', '6-3-1', '1-3-5'].includes(it.id)))) { for (const o of q.opts) { const t = TF[it.id](v, o.t); tf++; if (t === undefined || t !== !!o.ok) { E('敘述真偽', o.t, t); break; } } ck.add(id); } else left.add(id); }
      else if (q.kind === 'order') { ck.add(id); const g = t => { const m = t.match(/距地心 ([\d.]+)R/), h = t.match(/高度 ([\d.]*)R/); return t === '地心' ? 0 : m ? +m[1] : h ? 1 / (1 + +(h[1] || 1)) ** 2 : 1; }; if (q.opts.some(o => Math.abs(g(o.t) - o.key) > 1e-9)) E('排序'); }
      else if (q.ans !== undefined || q.kind === 'fill') { const w = K[it.id]?.(v, q); if (w === null || w === undefined) left.add(id); else { W(w, q.ans); if (first && REF[it.id]) W(REF[it.id][0], q.ans); } }
      else { let done = 0; const sc = SCI[it.id]?.(v); if (sc) { const g = sciv(ok); if (Math.abs(g - sc) > .06 * sc) E('科學記號', sc, g); if (q.opts.some(o => !o.ok && Math.abs(sciv(o.t) / sc - 1) < .06)) E('錯誤選項等於正解'); num++; ck.add(id); done = 1; }
        const y = SYM[it.id]?.(v, q); if (y !== null && y !== undefined) { if (W(y, sym(ok, ENV))) break; if (q.opts.some(o => !o.ok && Math.abs(sym(o.t, ENV) / y - 1) < 1e-3)) E('錯誤選項等於正解'); done = 1; }
        if (it.id === 'H3') { const w = K.H3(v), f = t => sym(t.replace('(R/v)', ''), {}); if (W(w, f(ok))) break; if (q.opts.some(o => !o.ok && Math.abs(f(o.t) - w) < 1e-2)) E('錯誤選項等於正解'); done = 1; } if (it.id === 'H10') { if (Math.abs(K.H10(v) - parseFloat(ok)) > .2) E('角度'); done = 1; ck.add(id); num++; }
        if (it.id === '6-2-12') { if (Math.round(K['6-2-12'](v)) !== parseInt(ok)) E('倍數'); done = 1; ck.add(id); num++; }
        if (TXT[it.id]) { if (!TXT[it.id](v, q, ok)) E('文字答案', ok); ck.add(id); done = 1; } if (!done) left.add(id); }
    } catch (e) { E('驗算程式', e.message); } }
  } if (U.size < 6) few.push(it.id + ':' + U.size); }
console.log(`獨立驗算（萬有引力、總複習、動量守恆、功與能量、碰撞與氣體） ${its.length} 型，${tot} 小題次，數值重算 ${num} 次、敘述重判 ${tf} 次（${ck.size} 個小題），錯誤 ${bad}`); console.log('未重算（觀念題，選項真偽固定）：', [...left].join(' ')); console.log('變化較少：', few.join(' ')); if (bad) process.exit(1);
