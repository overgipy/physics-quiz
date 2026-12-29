// 學測物理專區的選單頁與詳解。
import { gsatUnits, gsat, letters } from '../data/gsat/index.js';
import { gsState, load } from '../engine/storage.js';
import { topics, stat, weakList, MIN, FEW, LOW, HIGH } from '../engine/gsPaper.js';
import { judge, ready } from '../engine/evaluator.js';
import { fx } from '../engine/generator.js';
import { btn, bag, esc, vid, brief } from './quiz.js';
import { simOf, simLink } from '../data/links.js';
import { resumeBox } from './pages.js';
const okS = x => gsState(x.id) === 'ok', cnt = l => l.filter(okS).length;
const meter = (a, b) => `<div class="meter" role="img" aria-label="答對 ${a}，共 ${b}"><i style="width:${b ? a / b * 100 : 0}%"></i></div>`;
export const NS = [5, 10, 20, 0];
// 依設定挑題：同一題組的小題不拆開
export const gsPick = (l, { f, n }) => {
  const p = l.filter(x => f === 'todo' ? !okS(x) : f === 'redo' ? gsState(x.id) === 'redo' : true); if (!n || p.length <= n) return p;
  const same = (a, b) => !!a && !!b && !!a.s && a.s === b.s; let k = n; while (k < p.length && same(p[k - 1], p[k])) k++; return p.slice(0, k);
};
// 長條：共用的得分率列
export const bar = (t, p, r, c = '') => `<div class="pb ${c}"><span>${t}</span><div><i style="width:${p}%"></i></div><span class="num">${r}</span></div>`;
/* ───── 學測模擬卷設定 ───── */
export const MN = [10, 20, 30, 40], MT = [[0, '不限時'], [1.5, ''], [2, '']];
export const mockPage = S => {
  const m = S.mock, all = m.u.length === gsatUnits.length, h = load('lj-gsexh', []), sv = load('lj-gsrun', null), cap = Math.min(m.n, gsatUnits.reduce((s, u) => s + (m.u.includes(u.id) ? u.items.length : 0), 0)), mins = m.t * cap;
  return `<div class="hd"><h1>學測模擬卷</h1><p class="dim">依各單元的題數比例抽題。作答中可以前後跳題，交卷後才看成績與詳解。</p></div>
    ${sv ? `<section class="f"><h2>還有一份沒交卷</h2><p>${sv.t}，已答 ${sv.a} / ${sv.ids.length} 題${sv.left ? `，剩下約 ${Math.max(1, Math.ceil(sv.left / 6e4))} 分鐘` : ''}。</p><div class="row after">${btn('mkres', '', '繼續作答', undefined, 'pri')}${btn('mkdrop', '', '放棄這份')}</div></section>` : ''}
    <section class="f"><h2>題數</h2><div class="row">${MN.map(n => btn('mkn', n, n + ' 題', m.n === n)).join('')}</div></section>
    <section class="f"><h2>作答時間</h2><div class="row">${MT.map(([k, t]) => btn('mkt', k, t || `${k * m.n} 分鐘`, m.t === k)).join('')}</div></section>
    <section class="f"><h2>考試範圍</h2><div class="secs">${gsatUnits.map(u => btn('mku', u.id, `<span>${u.title}</span><span class="dim num">${u.items.length} 題</span>`, m.u.includes(u.id))).join('')}</div><div class="row after">${btn('mkall', all ? 0 : 1, all ? '全部取消' : '全選')}</div></section>
    <div class="stick"><button class="go" data-a="mkgo" ${m.u.length ? '' : 'disabled'}>${m.u.length ? `開始測驗：${cap} 題，${mins ? mins + ' 分鐘' : '不限時'}` : '請至少選一個單元'}</button></div>
    <p class="dim foot">滿分 100 分，每題配分相同。多選題每題有 n 個選項，錯 k 個得 (n－2k)/n，最低 0 分。最近三份考過的題目會盡量避開。</p>
    ${h.length ? `<section class="f"><h2>最近的成績</h2><ul class="ex flat">${h.slice(-8).reverse().map(x => `<li><span>${x.t}<small>${x.d}・${x.n} 題</small></span><em class="num">${x.s} 分</em></li>`).join('')}</ul></section>` : ''}`;
};
/* ───── 弱點分析 ───── */
// 一鍵補救：練 5 題、看講解影片（答錯的題目優先）、去做實驗
export const rescue = t => { const seen = new Set(), v = [...t.items].sort((a, b) => (gsState(b.id) === 'redo') - (gsState(a.id) === 'redo')).flatMap(x => (x.v || []).map(url => ({ url, x }))).filter(o => !seen.has(o.url) && seen.add(o.url)).slice(0, 3);
  return `<button class="go slim" data-a="wk5" data-v="${t.key}">針對此主題練 5 題</button>${v.length ? `<ul class="vl">${v.map(o => vid(o.url, `${gsState(o.x.id) === 'redo' ? '你答錯的題目：' : ''}${brief(o.x.q)}`)).join('')}</ul>` : ''}${t.unit?.id === 'gs8' ? '' : simLink(simOf({ sec: t.title }))}`; };
const LVT = { low: '要加強', mid: '再練一下', high: '穩定' };
export const weakPage = (open = []) => {
  const l = weakList(gsatUnits, gsState), top = l.slice(0, 3), T = topics(gsatUnits).map(t => stat(t, gsState)), done = gsat.filter(x => gsState(x.id)).length, known = T.filter(t => t.lv !== 'none').length, U = gsatUnits.map(u => stat({ title: u.title, items: u.items }, gsState, 1)).filter(x => x.n);
  const line = t => `<li><details class="wt" data-w="${t.key}" ${open.includes(t.key) ? 'open' : ''}><summary><span><b>${t.title}</b><small>${t.lv === 'none' ? `已做 ${t.n} 題，再做 ${t.need} 題就能判斷` : `做過 ${t.n} 題，答對 ${t.ok} 題${t.n < FEW ? '（題數少，先參考）' : ''}`}</small></span><em class="w-${t.lv}">${t.lv === 'none' ? '資料不足' : `${t.p}%　${LVT[t.lv]}`}</em></summary><div class="wa">${rescue(t)}</div></details></li>`;
  return `<div class="hd"><h1>弱點分析</h1><p class="dim">每題以最近一次作答計算，學測專區的練習和模擬卷都會算進來。</p><p class="dim num">已作答 ${done} / ${gsat.length} 題，${T.length} 個主題中有 ${known} 個可以判斷。</p></div>
    <section class="f"><h2>最需要加強</h2>${top.length ? `${top.map(t => bar(t.title, t.p, t.p + '%', t.lv === 'low' ? 'lo' : '') + `<details class="wm"><summary>補救這個主題：練題、看講解</summary><div class="wa">${rescue(t)}</div></details>`).join('')}<button class="go slim" data-a="wkgo" data-v="*">針對${top.length > 1 ? `這 ${top.length} 個主題` : '這個主題'}練 10 題</button><p class="dim">錯過的題目和還沒做過的題目，各約一半。</p>` : known ? `<p>可以判斷的主題，答對率都在 ${HIGH}% 以上。</p>` : `<p>作答紀錄還不夠。每個主題做滿 ${MIN} 題就能判斷，先做一份 40 題的模擬卷最快。</p>${btn('gsu', 'mock', '去做學測模擬卷', undefined, 'go slim')}`}</section>
    ${U.length ? `<section class="f"><h2>各單元答對率</h2>${U.map(x => bar(x.title, x.p, `${x.ok}/${x.n}`, x.p < LOW ? 'lo' : '')).join('')}</section>` : ''}
    ${gsatUnits.map(u => `<section class="f"><h2>${u.title}</h2><ul class="ex gl">${T.filter(t => t.unit === u).map(line).join('')}</ul></section>`).join('')}
    <p class="dim foot">點任一主題，可以練 5 題或看老師講解。低於 ${LOW}% 標為要加強，${LOW}%～${HIGH - 1}% 再練一下，${HIGH}% 以上算穩定。模擬卷裡沒作答的題目不計入。紀錄只存在這台裝置。</p>`;
};
export const gsatPage = S => {
  const g = S.gs, u = gsatUnits.find(x => x.id === g.u); if (g.u === 'mock') return mockPage(S); if (g.u === 'weak') return weakPage(S.wo);
  if (!u) return `<div class="hd"><h1>學測物理專區</h1><p class="dim">依學測範圍分成八個單元，題目選自複習講義、題本與學測考題。</p></div>
    ${resumeBox(['gsat'])}
    <div class="gt">${btn('gsu', 'mock', '<strong>學測模擬卷</strong><small>計時作答，交卷看成績</small>')}${btn('gsu', 'weak', '<strong>弱點分析</strong><small>找出最該加強的主題</small>')}</div>
    <nav class="modes">${gsatUnits.map(x => `<button class="mode" data-a="gsu" data-v="${x.id}"><b class="no">${x.no}</b><span><strong>${x.title}</strong><small>${x.desc}</small>${meter(cnt(x.items), x.items.length)}<small class="num">已答對 ${cnt(x.items)} / ${x.items.length}</small></span></button>`).join('')}</nav>`;
  const row = (id, t, l) => { const p = gsPick(l, g); return `<li><button data-a="gsgo" data-v="${id}" ${p.length ? '' : 'disabled'}><span><b>${t}</b><small>已答對 ${cnt(l)} / ${l.length}</small></span><em>${p.length ? `開始 ${p.length} 題` : g.f === 'redo' ? '沒有錯題' : '已全部答對'}</em></button></li>`; };
  return `<div class="hd"><h1>${u.title}</h1><p class="dim">${u.desc}</p>${meter(cnt(u.items), u.items.length)}<p class="dim num">已答對 ${cnt(u.items)} / ${u.items.length} 題</p></div>
    <section class="f"><h2>題目範圍</h2><div class="row">${[['todo', '還沒答對的'], ['redo', '只練錯題'], ['all', '全部題目']].map(([k, t]) => btn('gsf', k, t, g.f === k)).join('')}</div></section>
    <section class="f"><h2>每回題數</h2><div class="row">${NS.map(n => btn('gsn', n, n ? n + ' 題' : '不限', g.n === n)).join('')}</div></section>
    <section class="f"><h2>選擇主題開始作答</h2><ul class="ex gl">${row('*', '整個單元', u.items)}${u.secs.map(s => row(s, s, u.items.filter(x => x.sec === s))).join('')}</ul></section>
    <div class="row after">${btn('gsu', '', '看其他單元')}${cnt(u.items) || u.items.some(x => gsState(x.id)) ? btn('rs1', 'gsat|' + u.id, '重置這個單元') : ''}</div>`;
};
const L = 'ABCDEFGHIJ';
export const gsRight = q => q.kind === 'fill' ? `${fx(q.ans, q.dp)} ${q.u}` : `（${letters(q).split('').join('）（')}）`;
export const gsMine = (q, s) => !ready(q, s) ? '未作答' : q.kind === 'fill' ? `${esc(s)} ${q.u}` : (Array.isArray(s) ? [...s].sort((a, b) => a - b) : [s]).map(i => `（${L[i]}）`).join('');
const more = q => `${q.anim ? `<div class="an"><button data-a="anim" data-v="${bag.push(q) - 1}">看觀念動畫</button>${Array.isArray(q.anim) ? '' : '<p class="demo">動畫說明同一個觀念，數字與本題不同。</p>'}</div>` : ''}${q.vids.map((v, i) => `<p class="sim"><a href="${v}" target="_blank" rel="noopener">看老師講解${q.vids.length > 1 ? `（${i + 1}）` : ''}</a></p>`).join('')}${/^gs8|^20\d\d /.test(q.sec) ? '' : simLink(simOf(q))}`;
export const gsWork = q => `<h3>詳解</h3>${q.why.map(x => `<div class="gw">${x}</div>`).join('')}${more(q)}`;
export const gsFeedback = (q, sel) => { const j = judge(q, sel); return `<section class="fb" role="status"><h2 class="${j.ok ? 'good' : 'bad'}">${j.ok ? '答對了' : '還沒答對'}</h2>${j.ok ? '' : `<h3>正解</h3><p>${gsRight(q)}</p>`}${gsWork(q)}</section>`; };
