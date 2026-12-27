// 學測物理專區：八個單元的題庫登記。題目放在 u1.js～u8.js，由老師的學測複習講義與題本整理而成。
// 題目欄位：id 題號（請勿更動，學生紀錄以它為準）、sec 子主題、k 題型（one 單選、multi 多選、fill 填充）、
//   q 題幹、o 選項、a 正解的選項索引、n/un/dp 填充的答案／單位／小數位數、w 詳解（逐行）、
//   f 題目附圖、s 題組短文、sf 短文附圖、svg 自繪圖、v 講解影片、p [第幾小題, 共幾小題]、y 出處年度。圖檔在 assets/gsat/。
import { ANIM } from './anim.js';
import { SIZE } from './size.js';
import u1 from './u1.js';
import u2 from './u2.js';
import u3 from './u3.js';
import u4 from './u4.js';
import u5 from './u5.js';
import u6 from './u6.js';
import u7 from './u7.js';
import u8 from './u8.js';
const U = [['科學方法與單位', '單位換算、數量級、實驗設計', u1], ['物質的組成與作用', '原子結構、萬有引力、靜電、基本交互作用', u2], ['物體的運動', '運動學、牛頓運動定律、克卜勒定律', u3], ['電與磁', '電流磁效應、電磁感應、電磁波', u4], ['光波', '波動、幾何光學、物理光學、都卜勒效應', u5], ['功與能量', '力學能、熱、核能、能源', u6], ['量子現象', '黑體輻射、光電效應、原子光譜、物質波', u7], ['時事專區（諾貝爾獎）', '歷年諾貝爾物理獎的閱讀題組', u8]];
export const gsatUnits = U.map(([title, desc, items], i) => ({ id: 'gs' + (i + 1), no: i + 1, title, desc, items, secs: [...new Set(items.map(x => x.sec))] }));
export const gsat = gsatUnits.flatMap(u => u.items);
// 圖片載入前先留出相同大小的位置（白底圖卡含內距 10px，高度上限 440px）
const hold = n => { const s = SIZE[n]; if (!s) return ''; const w = s[0] + 20, h = s[1] + 20, k = Math.min(1, 440 / h); return ` style="--w:${Math.round(w * k)}px;--r:${w}/${h}"`; };
const pic = (l, alt) => (l || []).map(n => `<button class="gfw wait"${hold(n)} data-a="zoom" data-v="" aria-label="${alt}，點一下可放大或縮小"><img class="gf" src="assets/gsat/${n}.webp" alt="${alt}" loading="lazy"></button>`).join('');
const KEY = /^((?:[(（][A-J][)）])+)/;
// 轉成作答元件共用的格式。選項維持講義順序，詳解才對得上 (A)(B)(C)。
export const toQ = it => ({
  gs: 1, id: it.id, av: {}, src: '', name: it.sec, sec: it.sec, lv: 1, type: '', kind: it.k, year: it.y || '', part: it.p ? it.p[0] : 0, of: it.p ? it.p[1] : 1,
  stem: it.s ? it.s + pic(it.sf, '題組附圖') : it.sf ? pic(it.sf, '題組附圖') : '', q: it.q, gfig: (it.svg || '') + pic(it.f, '題目附圖'), fig: '',
  opts: it.k === 'fill' ? undefined : it.o.map((t, i) => ({ t, ok: it.a.includes(i), why: '' })),
  ans: it.n, u: it.un || '', dp: it.dp ?? 2, miss: [], why: it.w, vids: it.v || [], anim: ANIM[it.id] || '',
});
export const letters = q => q.opts.map((o, i) => o.ok ? 'ABCDEFGHIJ'[i] : '').join('');
export const isKeyLine = s => KEY.test(s);
