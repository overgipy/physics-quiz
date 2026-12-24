// 每一題的計算過程：id → (v, a, q) => ['步驟', …]；題組回傳 { 小題號: ['步驟', …] }。
// v 是該次的題目數字，a 是填充題依位數顯示的答案。算式由 test/steps.test.js 逐條驗算。
import { fx } from '../../engine/generator.js';
import lec1 from './lec1.js';
import lec2 from './lec2.js';
import lec3 from './lec3.js';
import kin from './kin.js';
import mech from './mech.js';
import book2 from './book2.js';
import wave from './wave.js';
import elec from './elec.js';
import mag from './mag.js';
import mod from './mod.js';
import more from './more.js';
import last from './last.js';
const ALL = { ...lec1, ...lec2, ...lec3, ...kin, ...mech, ...book2, ...wave, ...elec, ...mag, ...mod, ...more, ...last };
export const has = id => id in ALL;
export const steps = q => { const f = ALL[q.id]; if (!f) return null; const o = f(q.av, q.kind === 'fill' ? fx(q.ans, q.dp) : '', q), l = !o ? null : (Array.isArray(o) ? o : o[q.part]) || null; return l && l.length ? l : null; };
// 詳解要顯示的步驟：有逐步計算過程就用它；否則把推理依句子分行（括號內的句號不切）
const cut = t => t.split(/(?<=。)(?![）)]|$)/);
export const working = q => { const l = steps(q); if (l) return { t: '計算過程', l }; const w = q.why[1], m = cut(w); return { t: /[＝≒≈≥≤＞＜]/.test(w) ? '計算過程' : '推理', l: m }; };
