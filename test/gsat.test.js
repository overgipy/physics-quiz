// 學測物理專區：資料完整性，以及計算題的獨立驗算（KEY 的式子不看題庫的詳解，另外寫一遍）。
import { readdirSync } from 'node:fs';
import { gsat, gsatUnits, toQ } from '../src/data/gsat/index.js';
import { ANIM } from '../src/data/gsat/anim.js';
import { drills } from '../src/data/curriculum.js';
import { judge } from '../src/engine/evaluator.js';
let bad = 0; const no = (id, m) => { bad++; console.log('✗', id, m); };
const files = new Set(readdirSync(new URL('../assets/gsat/', import.meta.url))), used = new Set(), ids = new Set();
for (const x of gsat) {
  if (ids.has(x.id)) no(x.id, '題號重複'); ids.add(x.id);
  const all = JSON.stringify(x);
  for (const n of [...x.f || [], ...x.sf || []]) used.add(n + '.webp');
  for (const m of all.matchAll(/assets\/gsat\/([\w-]+\.webp)/g)) used.add(m[1]);
  if (/undefined|NaN|\^\{|_\{|pre_|overline\(|vec\(|⟪|\[\[/.test(all)) no(x.id, '殘留標記');
  if (!x.w?.length || x.w.some(w => !w.trim())) no(x.id, '沒有詳解');
  const q = toQ(x);
  if (x.k === 'fill') { if (!judge(q, String(x.n)).ok) no(x.id, '填充答案無法判分'); }
  else {
    if (x.o.length < 3 || x.o.some(o => !o)) no(x.id, '選項不完整'); if (new Set(x.o).size < x.o.length) no(x.id, '選項重複');
    if (x.a.some(i => !(i >= 0 && i < x.o.length)) || !x.a.length) no(x.id, '正解超出選項'); if ((x.k === 'multi') !== (x.a.length > 1)) no(x.id, '題型與正解數不符');
    const c = x.q.match(/應選(\d)項/); if (c && +c[1] !== x.a.length) no(x.id, '應選項數不符');
    if (!judge(q, x.k === 'multi' ? x.a : x.a[0]).ok) no(x.id, '判分錯誤');
    // 詳解寫「(A)正確／錯誤」時，必須與正解一致
    for (const w of x.w) { const m = w.match(/^((?:\([A-J]\))+)(正確|錯誤|皆錯誤|皆正確)/); if (m) for (const l of m[1].match(/[A-J]/g)) if (x.a.includes('ABCDEFGHIJ'.indexOf(l)) !== m[2].includes('正確') && !/不正確|何者錯誤|錯誤的|錯誤？|有誤/.test(x.q)) no(x.id, `詳解的 (${l})${m[2]} 與正解不符`); }
  }
}
for (const f of used) if (!files.has(f)) no(f, '缺圖');
for (const f of files) if (!used.has(f)) no(f, '沒有用到的圖');
for (const [k, v] of Object.entries(ANIM)) { if (!ids.has(k)) no(k, '動畫對應的題目不存在'); if (!drills.some(d => d.id === v)) no(k, '找不到動畫 ' + v); }

const { PI, sqrt, sin, cos } = Math, c = 3e8, G = 6.67e-11, ke = 9e9, e = 1.6e-19, h = 6.63e-34;
const KEY = {
  X0: ((1 + 5) / 2 * 2 + 5 * 18) * 60 / .4, 'T1-4': 6 * PI / 6 / (.2 * 30), 'T1-5.1': 800 * 360 / 7.2 / 2 / PI, 'T1-5.2': 4 * PI * 6.4e6 ** 2 * 3600 * .7,
  'T2-3': (.54e-3 / 2.7e-10) ** 2, 'T2-4': 4 * 30 ** 2 / 27000 * 100, 'T2-5': 1e9 * 7.2e17 / 6e23 * .012, 'T2-7': 5 / 2e7 * 1e7, 'T2-15': 760 * .006 / .4, 'T2-16': 17 / 2.3 ** 2, 'T2-17': 1 / 9.3 * 1.86 ** 2, 'T2-18': G * 1.67e-27 * 9.11e-31 / (ke * e * e),
  'U2-4': 1e-2 / 1e-7, 'U3-1': 4e6 / 1.8e9 ** 2, X14: -36,
  'T3-2': (.7 / .1 - .6 / .1) / .2, 'T3-6': 900 / 2 / (60 - 6), 'T3-9': 30 / (100 / 3.6), 'T3-10': 24 + 3 * 16, 'T3-14': .05 * 80 / .2, 'T3-15': .05 * 180 / 3.6 / .1, 'T3-22': .1 * 10 / 10, 'T3-24': 5, 'T3-25': (12 - 1 * 2 - 2 * 4 / 2) / 2, 'T3-26': 50 * 10.5, 'T3-30': 4 / 5 * (6400 / 8000) ** 2, 'T3-31': 2 / 10, 'T3-32': 365 * 1.9 * 135 / 360, 'T3-34': (24 / 3) ** (4 / 3),
  'T3-29': 5000 * (3000 / 3.6) / (24 * 60), 'T3-33': 3 / (2 * 64 ** (2 / 3) - 3), 'U6-2': (40 + 20) / .1, 'U6-4': (2 * (4200 - 190 - 3520) / (216 - 186) - 20) * 3.6, 'U6-6': (12 + sqrt(144 + 640)) / 10, 'U6-7': sqrt(25 + 2000), 'U7-2': 50 * 15 / .03, 'U7-5': .2 * ((sqrt(4 + 60) + 2) / .1 + 10), X37: (10 - .5) / .5, 'U8-3': 8 ** (2 / 3), 'U8-6': 90 * 2.5 / 1.3 ** 2,
  'U11-3': 6000 * 200 / 3, 'U11-4': (200 / 100) ** 2, 'V1-3': 7.5, X70: 4 / .5, 'T5-6': 150 / 2,
  'T6-3': 1 / (((2 * 2 + 4 * 3) / 4) ** 2 - 1), 'T6-11': (1264 - 1217) / 5, 'T6-12': 30 * 1000 * 10 * 160 * .25 / 1e6, 'T6-19': 200 * 1000 * 1.2 / 1000, 'T6-20': 600 * .1 + 60000 * .001, 'T6-24': 4200 * 80 / (1300 * .84) / 60, 'T6-26': 60 * 4200 * 20 / 3.6e6, 'T6-30': 140 * 1080 * 3600 / .5 / c ** 2, 'T6-32.1': 1.2 * 8 * 5 * .2, 'T6-32.2': 35000 / 48, 'T6-33': (4 * 1.6726 - 6.6446) * 1e-27 * c * c, 'T6-34': PI * 6400 ** 2, 'T6-35': 4 * PI * (1.5e8) ** 2 * 1e9 / c ** 2,
  'V5-1.1': 800 * 12 / 4, 'V5-1.2': .5 * 800 * 144, 'V5-6': 100 * (10 + 1.5 / .3), 'V5-10': (16 - 10) / 2, 'V5-11': 4, 'V5-14': 12, X75: 1e4 * 2 / 10 * 50 / 80 / 1000, 'V6-3': 12000 / 60 * 20 * 4.2, 'V6-4': 10 * 420 * .4 / 4200, 'V7-3': .0188 * 1.67e-27 * c * c, 'V7-5': 138 + 0 - 1, 'V7-6': 2e-4 * c * c, 'V8-1.1': .01 * 2000 * 3, 'V8-1.2': .06 * 2000 * 3 + 30, 'V8-1.3': 90 / 50, 'V8-3': 2.5 * 3.6e6, 'V8-5': .4 * 2 * 10 * .2, 'V8-7': 10 * 100,
  'E32-45': 9e13 / 3.6e6, 'E32-56': 3 * 2e30 * c * c, 'E24-2': (4.0026 + 9.0122 - 12 - 1.0087) * 1.66e-27 * c * c, 'E32-12': 200 / .1, 'E20-7': 2 * 16 / .25 / 10, 'E20-9': (2.5e-6 / 2.5e-10) ** 3, 'E20-20': 300 / (.3e-9) ** 2, 'E20-14': 36000 * .4e-5 * 2.7e9 / 1e6, 'E20-32': 5 * e * 1e6 / 1.6e-13, 'E21-4': 40 / 4, 'E21-10': 40 * 12 / 10, 'E21-15': 900 * 21000 / 3.6 / 420, 'E23-14': 1.2 * 4 - 1.2 * 3 / 2, 'E23-18': 340 * 3 / 2, 'E24-5': 100 * .8 * .25 * 2 * 60, 'E24-7': sqrt(2 * .5 * 450e3 * 5 / 2500), 'E24-16': .2 * 10 * .5,
  'T7-17': h * c / 600e-9 / e, 'T7-34': 1e-10, X77: 50 * .4 * 60 * 500e-9 / (h * c), 'N20-1': (200 / 800) ** 1.5, 'N23-1': 1e-17 / 1e-3,
};
const val = s => { let t = s.replace(/−/g, '-').replace(/<sup>o<\/sup>/g, '').replace(/^(\d+(?:\.\d+)?)<sup>(-?\d+)<\/sup>/, (_, b, p) => b === '10' ? '1e' + p : String((+b) ** (+p))).replace(/×10<sup>(-?\d+)<\/sup>/, 'e$1').replace(/<sup>(\d)<\/sup>/g, '**$1').replace(/<[^>]+>/g, ''); t = t.replace(/^π/, '3.14159265').replace(/^(-?[\d.*e-]+)[：:]([\d.*]+).*/, '$1/$2'); const m = t.match(/^\(?-?[\d.]+(?:\*\*\d)?(?:e-?\d+)?\)?(?:\/\(?[\d.]+(?:\*\*\d)?\)?)?/); return m ? Function('return ' + m[0].replace(/(\d)\)$/, (z, a) => m[0].includes('(') ? z : a))() : NaN; };
let k = 0;
for (const [id, v] of Object.entries(KEY)) {
  const x = gsat.find(z => z.id === id); if (!x) { no(id, '驗算對象不存在'); continue; } k++;
  if (x.k === 'fill') { if (Math.abs(x.n - v) > .01 * Math.abs(v)) no(id, `填充 ${x.n}，驗算 ${v}`); continue; }
  const o = x.o.map(val), d = o.map(z => Math.abs(Math.log(Math.abs(z / v)))), i = d.indexOf(Math.min(...d.filter(z => z === z)));
  if (i !== x.a[0]) no(id, `正解 ${x.a[0]}，驗算 ${v} 最接近 ${i}：${o}`);
}
console.log(`學測專區 ${gsat.length} 題（${gsatUnits.map(u => u.items.length).join('、')}），圖 ${used.size} 張，觀念動畫 ${Object.keys(ANIM).length} 題，獨立驗算 ${k} 題，錯誤 ${bad}`);
if (bad) process.exit(1);
