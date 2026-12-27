// 其餘單元（直線運動、平面運動、靜力、波動、光學、電學、近代物理）：格式檢查＋獨立驗算。驗算公式在 test/keys/*.js。
import { lectures, drills } from '../src/data/curriculum.js'; import { make, near } from '../src/engine/generator.js'; import { judge } from '../src/engine/evaluator.js';
import fs from 'fs'; import * as A from './gravity.keys.js'; const { sym, sciv } = A, K = {}, TF = {}, SYM = {}, SCI = {}, TXT = {}, REF = {}, ENV = { ...A.E }, SKIP1 = new Set();
for (const f of fs.readdirSync(new URL('./keys/', import.meta.url)).filter(f => f[0] !== '_')) { const m = await import('./keys/' + f); for (const [k, o] of Object.entries({ K, TF, SYM, SCI, TXT, REF, E: ENV })) Object.assign(o, m[k]); (m.SKIP1 || []).forEach(x => SKIP1.add(x)); }
const N = +process.argv[2] || 300, re = process.argv[3] ? new RegExp(process.argv[3]) : /./, its = [...lectures.filter(x => /^[a-z]\d?/.test(x.id)), ...drills.filter(x => /^[A-Z]{2}\d/.test(x.id))].filter(x => re.test(x.id));
let bad = 0, tot = 0, num = 0, tf = 0; const left = new Set(), ck = new Set(), few = [];
for (const it of its) { const U = new Set(); let stop = 0; for (let s = 0; s <= N && !stop; s++) {
  const first = s === 0 && !!it.src; let qs; try { qs = make(it, s * 7331 + 1, s % 2 === 1, first); } catch (e) { bad++; console.log(e.message); break; }
  U.add(qs.map(q => q.stem + q.q + (q.opts || []).map(o => o.t).sort()).join()); if (qs[0].tries > 40) console.log('重抽多', it.id);
  for (const q of qs) { const E = (...m) => { bad++; stop = 1; console.log(it.id, q.part, ...m, JSON.stringify(q.v), q.ans, JSON.stringify(q.opts?.map(o => [o.t.slice(0, 50), o.ok]))); }; tot++; if (stop) break;
    const vis = q.stem + q.q + q.why.join() + (q.opts || []).map(o => o.t + (o.why ?? '')).join() + (q.miss || []).map(m => m[1]).join(), txt = vis + q.fig + JSON.stringify(q.opts || q.miss), id = it.id + '/' + q.part;
    if (!/^(KH|k3-0|QH1)/.test(it.id) && /\d\.\d{4,}/.test(vis)) { E('小數過長', vis.match(/.{12}\d\.\d{4,}/)?.[0]); break; } if (/NaN|undefined|Infinity|null|\[object/.test(txt)) { E('格式', txt.match(/.{20}(NaN|undefined|Infinity|null)/)?.[0]); break; } if (/(^|[^\d.])1[π√]/.test(vis)) { E('寫法', vis.match(/.{12}1[π√]/)?.[0]); break; }
    if (q.opts && new Set(q.opts.map(o => o.t)).size !== q.opts.length) { E('重複選項'); break; }
    if (q.kind === 'one' && (q.opts.length !== 4 && !(q.first && q.opts.length === 5) || q.opts.filter(o => o.ok).length !== 1 || q.opts.some(o => !o.ok && !o.why))) { E('選項'); break; }
    if (q.kind === 'multi' && (q.opts.length !== 5 && !(it.src && q.opts.length >= 4) || !q.opts.some(o => o.ok) || q.opts.some(o => !o.why))) { E('多選'); break; }
    if (q.kind === 'fill' && (!q.miss.length || q.miss.some(m => judge(q, String(m[0])).ok || !m[1]) || q.miss.some((m, a) => q.miss.some((k, b) => b < a && near(m[0], k[0], q.dp))) || !judge(q, String(+q.ans.toFixed(q.dp ?? 2))).ok)) { E('填充'); break; }
    const ok = q.opts?.find(o => o.ok)?.t, v = q.v || {}, W = (w, g) => { num++; ck.add(id); if (Math.abs(w - g) > 5e-3 * Math.abs(w) + 1e-4) { E('答案應為 ' + w + ' 題庫 ' + g); return 1; } };
    try {
      if (q.kind === 'multi') { if (TF[it.id] && (q.v && !(first && SKIP1.has(it.id)))) { for (const o of q.opts) { const t = TF[it.id](v, o.t); tf++; if (t === undefined || t !== !!o.ok) { E('敘述真偽', o.t, t); break; } } ck.add(id); } else left.add(id); }
      else if (q.kind === 'order') { ck.add(id); const g = t => { const m = t.match(/距地心 ([\d.]+)R/), h = t.match(/高度 ([\d.]*)R/); return t === '地心' ? 0 : m ? +m[1] : h ? 1 / (1 + +(h[1] || 1)) ** 2 : 1; }; if (q.opts.some(o => Math.abs(g(o.t) + o.key) > 1e-9)) E('排序'); }
      else if (q.ans !== undefined || q.kind === 'fill') { const w = K[it.id]?.(v, q); if (w === null || w === undefined) left.add(id); else { W(w, q.ans); const rf = REF[it.id]?.[(+q.part || 1) - 1]; if (first && rf !== undefined && rf !== null) W(rf, q.ans); } }
      else { let done = 0; const sc = SCI[it.id]?.(v); if (sc) { const g = sciv(ok); if (Math.abs(g - sc) > .06 * sc) E('科學記號', sc, g); if (q.opts.some(o => !o.ok && Math.abs(sciv(o.t) / sc - 1) < .06)) E('錯誤選項等於正解'); num++; ck.add(id); done = 1; }
        const y = SYM[it.id]?.(v, q); if (y !== null && y !== undefined) { if (W(y, sym(ok, ENV))) break; if (q.opts.some(o => !o.ok && Math.abs(sym(o.t, ENV) / y - 1) < 1e-3)) E('錯誤選項等於正解'); done = 1; }
        if (TXT[it.id]) { if (!TXT[it.id](v, q, ok)) E('文字答案', ok); ck.add(id); done = 1; } if (!done) left.add(id); }
    } catch (e) { E('驗算程式', e.message); } }
  } if (U.size < 6) few.push(it.id + ':' + U.size); }
console.log(`獨立驗算（其餘單元） ${its.length} 型，${tot} 小題次，數值重算 ${num} 次、敘述重判 ${tf} 次（${ck.size} 個小題），錯誤 ${bad}`); console.log('未重算（觀念題，選項真偽固定）：', [...left].join(' ')); console.log('變化較少：', few.join(' ')); if (bad) process.exit(1);
