// 學測物理專區的選單頁與詳解。
import { gsatUnits, letters } from '../data/gsat/index.js';
import { gsState } from '../engine/storage.js';
import { judge, ready } from '../engine/evaluator.js';
import { fx } from '../engine/generator.js';
import { btn, bag, esc } from './quiz.js';
const okS = x => gsState(x.id) === 'ok', cnt = l => l.filter(okS).length;
const meter = (a, b) => `<div class="meter" role="img" aria-label="答對 ${a}，共 ${b}"><i style="width:${b ? a / b * 100 : 0}%"></i></div>`;
export const NS = [5, 10, 20, 0];
// 依設定挑題：同一題組的小題不拆開
export const gsPick = (l, { f, n }) => {
  const p = l.filter(x => f === 'todo' ? !okS(x) : f === 'redo' ? gsState(x.id) === 'redo' : true); if (!n || p.length <= n) return p;
  const same = (a, b) => !!a && !!b && !!a.s && a.s === b.s; let k = n; while (k < p.length && same(p[k - 1], p[k])) k++; return p.slice(0, k);
};
export const gsatPage = S => {
  const g = S.gs, u = gsatUnits.find(x => x.id === g.u);
  if (!u) return `<div class="hd"><h1>學測物理專區</h1><p class="dim">依學測範圍分成八個單元，題目選自複習講義、題本與學測考題。</p></div>
    <nav class="modes">${gsatUnits.map(x => `<button class="mode" data-a="gsu" data-v="${x.id}"><b class="no">${x.no}</b><span><strong>${x.title}</strong><small>${x.desc}</small>${meter(cnt(x.items), x.items.length)}<small class="num">已答對 ${cnt(x.items)} / ${x.items.length}</small></span></button>`).join('')}</nav>`;
  const row = (id, t, l) => { const p = gsPick(l, g); return `<li><button data-a="gsgo" data-v="${id}" ${p.length ? '' : 'disabled'}><span><b>${t}</b><small>已答對 ${cnt(l)} / ${l.length}</small></span><em>${p.length ? `開始 ${p.length} 題` : g.f === 'redo' ? '沒有錯題' : '已全部答對'}</em></button></li>`; };
  return `<div class="hd"><h1>${u.title}</h1><p class="dim">${u.desc}</p>${meter(cnt(u.items), u.items.length)}<p class="dim num">已答對 ${cnt(u.items)} / ${u.items.length} 題</p></div>
    <section class="f"><h2>題目範圍</h2><div class="row">${[['todo', '還沒答對的'], ['redo', '只練錯題'], ['all', '全部題目']].map(([k, t]) => btn('gsf', k, t, g.f === k)).join('')}</div></section>
    <section class="f"><h2>每回題數</h2><div class="row">${NS.map(n => btn('gsn', n, n ? n + ' 題' : '不限', g.n === n)).join('')}</div></section>
    <section class="f"><h2>選擇主題開始作答</h2><ul class="ex gl">${row('*', '整個單元', u.items)}${u.secs.map(s => row(s, s, u.items.filter(x => x.sec === s))).join('')}</ul></section>
    <div class="row after">${btn('gsu', '', '看其他單元')}</div>`;
};
const L = 'ABCDEFGHIJ';
export const gsRight = q => q.kind === 'fill' ? `${fx(q.ans, q.dp)} ${q.u}` : `（${letters(q).split('').join('）（')}）`;
export const gsMine = (q, s) => !ready(q, s) ? '未作答' : q.kind === 'fill' ? `${esc(s)} ${q.u}` : (Array.isArray(s) ? [...s].sort((a, b) => a - b) : [s]).map(i => `（${L[i]}）`).join('');
const more = q => `${q.anim ? `<div class="an"><button data-a="anim" data-v="${bag.push(q) - 1}">看觀念動畫</button>${Array.isArray(q.anim) ? '' : '<p class="demo">動畫說明同一個觀念，數字與本題不同。</p>'}</div>` : ''}${q.vids.map((v, i) => `<p class="sim"><a href="${v}" target="_blank" rel="noopener">看老師講解${q.vids.length > 1 ? `（${i + 1}）` : ''}</a></p>`).join('')}`;
export const gsWork = q => `<h3>詳解</h3>${q.why.map(x => `<div class="gw">${x}</div>`).join('')}${more(q)}`;
export const gsFeedback = (q, sel) => { const j = judge(q, sel); return `<section class="fb" role="status"><h2 class="${j.ok ? 'good' : 'bad'}">${j.ok ? '答對了' : '還沒答對'}</h2>${j.ok ? '' : `<h3>正解</h3><p>${gsRight(q)}</p>`}${gsWork(q)}</section>`; };
