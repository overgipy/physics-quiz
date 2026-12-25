// 首頁與三個模式的選單頁。
import { lectureUnits, drillUnits, lectures, drills } from '../data/curriculum.js';
import { exams, examOn } from '../data/exams/index.js';
import { MIX } from '../engine/paper.js';
import { gsState, lecState, mastered, masOf, load, MASTER } from '../engine/storage.js';
import { btn, LV } from './quiz.js';
import { gsat } from '../data/gsat/index.js';
export const TY = ['觀念', '計算', '圖表', '實驗', '題組'];
const meter = (a, b) => `<div class="meter" role="img" aria-label="完成 ${a}，共 ${b}"><i style="width:${b ? a / b * 100 : 0}%"></i></div>`;
const cnt = (l, f) => l.filter(f).length, okL = x => lecState(x.id) === 'ok', okM = x => mastered(x.id);
const mode = (v, no, t, d, a, b, w) => `<button class="mode" data-a="go" data-v="${v}"><b class="no">${no}</b><span><strong>${t}</strong><small>${d}</small>${b ? meter(a, b) + `<small class="num">${w} ${a} / ${b}</small>` : ''}</span></button>`;

export const home = () => `<div class="hd"><h1>李捷物理題庫</h1><p class="dim">先把上課範例重做一遍，再用變化題練熟${examOn() ? '，最後計時測驗' : ''}。</p></div>
  <nav class="modes">
  ${mode('lec', 1, '講義範例重練', '重做上課講義的範例，答錯會換數字再練', cnt(lectures, okL), lectures.length, '已精熟')}
  ${mode('drill', 2, '變化題反覆訓練', '題型不變、數字每次不同，練到連對三次', cnt(drills, okM), drills.length, '已熟練')}
  ${mode('gsat', 3, '學測物理專區', '依學測範圍分八個單元，含講義題、學測考題與諾貝爾獎時事題組', cnt(gsat, x => gsState(x.id) === 'ok'), gsat.length, '已答對')}
  ${examOn() ? mode('exam', 4, '模考與專題', '自選單元組卷，交卷後才看成績與解析，可限時', 0, 0) : ''}
  </nav>
  <p class="dim foot">作答紀錄只存在這台裝置。重力加速度取 10 m/s²，題目另有標示時依題目。</p>
  ${location.hash === '#review' ? `<section class="f"><h2>給老師：審題模式</h2><p class="dim">逐題檢視題目、選項說明與解析，並標記通過或待修改。</p><div class="row" style="margin-top:12px">${btn('review', 'lec', `審講義範例（${lectures.length}）`)}${btn('review', 'pr', `審練習改編題（${drills.filter(x => x.ref).length}）`)}${btn('review', 'drill', `審全部變化題（${drills.length}）`)}${btn('review', 'gs', `審學測專區（${gsat.length}）`)}</div></section>` : ''}`;

const ST = { '': ['未作答', ''], redo: ['待重練', 'redo'], ok: ['已精熟', 'ok'] };
export const lecture = S => {
  const u = lectureUnits.find(x => x.id === S.unit) || lectureUnits[0];
  return `<div class="hd"><h1>講義範例重練</h1><p class="dim">第一次用講義原題。答錯會標成「待重練」，下次換數字，答對才算「已精熟」。</p></div>
  <div class="row bk">${[...new Set(lectureUnits.map(x => x.book))].map(b => btn('bk', b, b, b === u.book)).join('')}</div>
  <div class="row tabs">${lectureUnits.filter(x => x.book === u.book).map(x => btn('unit', x.id, `${x.title}<small>已精熟 ${cnt(x.items, okL)}/${x.items.length}</small>`, x === u)).join('')}</div>
  ${u.secs.map(s => { const l = u.items.filter(x => x.sec === s), a = cnt(l, okL), rest = l.length - a, id = l[0].id, open = S.open === undefined ? s === u.secs.find(z => u.items.some(x => x.sec === z && !okL(x))) : S.open.includes(id); return `<details class="sec" data-sec="${id}" ${open ? 'open' : ''}><summary><span>${s}</span><span class="num">${a}/${l.length}</span></summary>${meter(a, l.length)}
    ${rest ? btn('lecrun', id, `依序作答未精熟的 ${rest} 個範例`, undefined, 'go slim') : '<p class="dim">這一節的範例都已精熟。</p>'}
    <ul class="ex">${l.map(x => { const [t, c] = ST[lecState(x.id)]; return `<li><button data-a="lecone" data-v="${x.id}"><span><b>${x.src.split(' ').slice(1).join(' ')}</b>　${x.name}</span><em class="${c}">${t}</em></button></li>`; }).join('')}</ul></details>`; }).join('')}`;
};

export const drillPool = set => drills.filter(x => set.lv.includes(x.lv) && set.ty.includes(x.type) && set.sec.includes(x.sec) && !(set.weak && mastered(x.id)));
export const drill = S => {
  const s = S.set, p = drillPool(s), hist = load('lj-hist', []);
  return `<div class="hd"><h1>變化題反覆訓練</h1><p class="dim">同一題型連對 ${MASTER} 次算熟練，答錯就重新累計。</p></div>
  <section class="f"><h2>單元</h2><div class="row">${btn('allsec', 1, '全選')}${btn('allsec', 0, '全部取消')}</div>
  ${[...new Set(drillUnits.map(u => u.book))].map(b => `<h3 class="bkh">${b}</h3>${drillUnits.filter(u => u.book === b).map(u => { const k = cnt(u.secs, x => s.sec.includes(x)), open = (S.uo || []).includes(u.id); return `<details class="un" data-u="${u.id}" ${open ? 'open' : ''}><summary><span>${u.title}</span><span class="num ${k ? 'on' : ''}">${k ? `已選 ${k}/${u.secs.length}` : '未選'}</span></summary><div class="secs">${btn('onlyu', u.id, `只練「${u.title}」`)}${u.secs.map(x => { const l = u.items.filter(t => t.sec === x); return btn('sec', x, `<span>${x}</span><span class="dim num">熟練 ${cnt(l, okM)}/${l.length}</span>`, s.sec.includes(x)); }).join('')}</div></details>`; }).join('')}`).join('')}</section>
  <section class="f"><h2>題目類型</h2><div class="row">${TY.map(x => btn('ty', x, x, s.ty.includes(x))).join('')}</div></section>
  <section class="f"><h2>難度</h2><div class="row">${[1, 2].map(x => btn('lv', x, LV[x], s.lv.includes(x))).join('')}</div></section>
  <section class="f"><h2>範圍</h2><div class="row">${btn('weak', 0, '全部題型', !s.weak)}${btn('weak', 1, '只練還沒熟練的', !!s.weak)}</div></section>
  <section class="f"><h2>題數</h2><div class="row">${[5, 10, 20, 40].map(x => btn('n', x, x + ' 題', s.n === x)).join('')}</div></section>
  <button class="go" data-a="start" ${p.length ? '' : 'disabled'}>${p.length ? `開始作答 ${s.n} 題` : '這個組合沒有題目，請多選一項'}</button>
  <p class="dim foot">${p.length ? `符合 ${p.length} 種題型：基礎 ${cnt(p, x => x.lv === 1)}、進階 ${cnt(p, x => x.lv === 2)}。` : ''}${hist.length ? `最近成績：${hist.slice(-5).map(b => `${b[0]}/${b[1]}`).join('、')}` : ''}</p>`;
};
export const exam = S => {
  const e = S.ex, h = load('lj-exhist', []), all = e.u.length === drillUnits.length, m = e.t * e.n;
  return `<div class="hd"><h1>模考與專題</h1><p class="dim">作答中可以前後跳題，交卷後一次看成績與解析。</p></div>
  <section class="f"><h2>考試單元</h2><div class="secs">${drillUnits.map(u => btn('exu', u.id, `<span>${u.title}</span><span class="dim">${u.book}</span>`, e.u.includes(u.id))).join('')}</div><div class="row after">${btn('exall', all ? 0 : 1, all ? '全部取消' : '全選')}</div></section>
  <section class="f"><h2>題數</h2><div class="row">${[10, 20, 30, 40].map(x => btn('exn', x, x + ' 題', e.n === x)).join('')}</div></section>
  <section class="f"><h2>難度</h2><div class="row">${Object.entries(MIX).map(([k, [t]]) => btn('exm', k, t, e.m === k)).join('')}</div></section>
  <section class="f"><h2>作答時間</h2><div class="row">${[[0, '不限時'], [2, `${2 * e.n} 分鐘`], [3, `${3 * e.n} 分鐘`]].map(([k, t]) => btn('ext', k, t, e.t === k)).join('')}</div></section>
  <button class="go" data-a="exgo" ${e.u.length ? '' : 'disabled'}>${e.u.length ? `開始測驗：${e.n} 題，${m ? m + ' 分鐘' : '不限時'}` : '請至少選一個單元'}</button>
  <p class="dim foot">各單元題數平均分配，題型不重複，數字每次不同。滿分 100 分，多選題比照學測，錯一個選項仍有部分分數。</p>
  ${h.length ? `<section class="f"><h2>最近的模考成績</h2><ul class="ex flat">${h.slice(-5).reverse().map(x => `<li><span>${x.t}<small>${x.d}・${x.n} 題</small></span><em class="num">${x.s} 分</em></li>`).join('')}</ul></section>` : ''}
  ${[...new Set(exams.map(x => x.group))].map(g => `<section class="f"><h2>${g}</h2><ul class="ex">${exams.filter(x => x.group === g).map(x => `<li><button data-a="exrun" data-v="${x.id}"><span><b>${x.title}</b><small>${x.desc}</small></span><em>${e.t ? x.mins + ' 分鐘' : '不限時'}</em></button></li>`).join('')}</ul></section>`).join('')}`;
};
