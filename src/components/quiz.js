// 作答元件：題目卡、各題型選項、解析、結果中的逐題回顧。
import { fx, KIND } from '../engine/generator.js';
import { judge, rank, isSet, ready } from '../engine/evaluator.js';
import { simOf, simLink } from '../data/links.js';
import { videos } from '../data/videos.js';
import { working } from '../data/steps/index.js';
import { Fig } from './diagrams.js';
import { gsFeedback, gsWork, gsRight, gsMine } from './gsat.js';
const calc = q => { const { t, l } = working(q); return `<h3>${t}</h3>${l.length > 1 ? `<ol class="wk">${l.map(x => `<li>${x}</li>`).join('')}</ol>` : `<p>${l[0]}</p>`}`; };
export const LV = { 1: '基礎', 2: '進階' };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const btn = (a, v, t, on, cls = '') => `<button data-a="${a}" data-v="${v}" class="${cls}" ${on === undefined ? '' : `aria-pressed="${on}"`}>${t}</button>`;
const HOW = { multi: '選出所有正確的敘述', fill: '輸入數值，小數位數依題目指示', force: '點選所有作用力，箭頭會畫在圖上', order: '依序點選，點第一名、第二名……；再點一次可取消', step: '點選最早出錯的步驟', pic: '點選正確的圖形' };
const sim = q => simLink(simOf(q));
export const brief = t => { const s = t.replace(/<svg[\s\S]*?<\/svg>|<table.*?<\/table>|<[^>]+>/g, '').trim(); return s.length > 18 ? s.slice(0, 18) + '…' : s; };
export const vid = (url, t) => `<li><a href="${url}" target="_blank" rel="noopener"><b>▶ 看老師講解</b><small>${t}</small></a></li>`;
// 詳解附加資源：動畫、老師的講解影片、模擬實驗
export const bag = [];
const more = q => { const v = videos[q.id], a = `<div class="an"><button data-a="anim" data-v="${bag.push(q) - 1}">看動畫</button></div>`; return a + [v || []].flat().map(v => `<p class="sim"><a href="${v.url}" target="_blank" rel="noopener">${v.c ? '觀念影片' : '看老師講解'}：${v.t}</a></p>`).join('') + sim(q); };
const fig = (q, sel, done) => {                       // 受力圖：把選到的力畫上去
  if (q.kind !== 'force') return q.fig;
  const a = q.opts.map((o, i) => { const on = sel.includes(i); return on || done && o.ok ? Fig.arrow(o.ar, done ? (o.ok ? '#00e676' : '#ff6b84') : '#ffcc00', 'ABCDEFGHIJKLM'[i]) : ''; }).join('');
  return q.fig.replace('<g class="arrs"></g>', `<g>${a}</g>`);
};
const tag = q => q.gs ? q.sec + (q.year ? `・${q.year}` : '') : q.src ? `${q.src}　${q.name}` : `${q.id}　${q.sec}`;
export const card = (q, sel, done) => `<section class="q"><div class="m dim"><span>${tag(q)}${q.part ? `・第 ${q.part}/${q.of} 小題` : ''}</span><span>${KIND[q.kind]}${q.src ? `・${q.first ? '講義原題' : '換數字'}` : q.gs ? '' : `・${LV[q.lv]}`}</span></div>${q.stem ? `<div class="stem"><div>${q.stem}</div>${q.fig}</div>` : ''}<div class="t">${q.q}</div>${q.gs ? q.gfig : q.stem ? '' : fig(q, sel, done)}${HOW[q.kind] && !done ? `<p class="how">${HOW[q.kind]}</p>` : ''}</section>`;
export const opts = (q, sel, done) => {
  if (q.kind === 'fill') return `<div class="in"><input id="fillin" inputmode="decimal" autocomplete="off" aria-label="答案" placeholder="答案" value="${esc(sel)}" ${done ? 'disabled' : ''}><span>${q.u}</span></div>`;
  const rk = q.kind === 'order' && done ? rank(q) : null;
  return `<div class="os ${q.kind === 'pic' ? 'pics' : ''}">${q.opts.map((o, i) => {
    const on = Array.isArray(sel) ? sel.includes(i) : sel === i, pos = q.kind === 'order' ? sel.indexOf(i) + 1 : 0; let c = '', sub = '';
    if (done) { if (rk) { const p = rk.indexOf(i) + 1; c = p === pos ? 'ok' : 'no'; sub = `正確名次：第 ${p}`; } else { c = o.ok ? (isSet(q) && !on ? 'miss' : 'ok') : on ? 'no' : ''; if (isSet(q) && !q.gs) sub = (o.ok ? '○ ' : '✕ ') + o.why; } }
    return `<button data-a="sel" data-v="${i}" aria-pressed="${on}" ${done ? 'disabled' : ''} class="${c}">${q.kind === 'order' ? `<i class="bx">${pos || ''}</i>` : q.kind === 'multi' ? `<i class="bx">${on ? '✓' : ''}</i>${q.gs ? `<b>${'ABCDEFGHIJ'[i]}</b>` : ''}` : `<b>${q.kind === 'step' ? '步驟 ' + (i + 1) : 'ABCDEFGHIJKLM'[i]}</b>`}<span>${o.t}${sub ? `<small>${sub}</small>` : ''}</span></button>`; }).join('')}</div>`;
};
const idx = q => q.opts.findIndex(o => o.ok);
export const right = q => q.kind === 'fill' ? `${fx(q.ans, q.dp)} ${q.u}` : q.kind === 'order' ? rank(q).map((i, k) => `（${k + 1}）${q.opts[i].t}`).join('<br>') : isSet(q) ? q.opts.filter(o => o.ok).map(o => o.t).join('；') : q.kind === 'pic' ? '圖 ' + 'ABCD'[idx(q)] : q.kind === 'step' ? '步驟 ' + (idx(q) + 1) : q.opts[idx(q)].t;
const mine = (q, s) => !ready(q, s) ? '未作答' : q.kind === 'fill' ? `${esc(s)} ${q.u}` : q.kind === 'order' ? '<br>' + s.map((i, k) => `（${k + 1}）${q.opts[i].t}`).join('<br>') : isSet(q) ? s.map(i => q.opts[i].t).join('；') : q.kind === 'pic' ? '圖 ' + 'ABCD'[s] : q.kind === 'step' ? '步驟 ' + (s + 1) : q.opts[s].t;
export const feedback = (q, sel) => {
  if (q.gs) return gsFeedback(q, sel);
  const j = judge(q, sel);
  return `<section class="fb" role="status"><h2 class="${j.ok ? 'good' : 'bad'}">${j.ok ? '答對了' : '還沒答對'}</h2>${j.ok ? (q.kind === 'step' ? `<h3>錯在哪裡</h3><p>${j.why}</p>` : '') : `${j.why ? `<h3>你的答案錯在哪裡</h3><p>${j.why}</p>` : ''}<h3>正解</h3><p>${right(q)}${q.kind === 'step' ? '。' + q.opts.find(o => o.ok).why : ''}</p>`}<h3>原理</h3><p>${q.why[0]}</p>${calc(q)}${more(q)}</section>`;
};
const dot = (q, sel, ok) => { const [c, s, t] = !ready(q, sel) ? ['none', '－', '未作答'] : ok ? ['good', '✓', '答對'] : ['bad', '✕', '答錯']; return `<i class="dot ${c}" role="img" aria-label="${t}">${s}</i>${c === 'none' ? '<em class="na">未作答</em>' : ''}`; };
// 結算頁：把答錯題目的講解影片直接列出來，不用逐題點開
export const vidBox = bad => { const seen = new Set(), l = bad.flatMap(([q]) => q.gs ? q.vids.map(url => ({ url, t: `${q.sec}「${brief(q.q)}」` })) : [videos[q.id] || []].flat().map(v => ({ url: v.url, t: `${q.src ? q.src + ' ' : ''}${v.t}` }))).filter(v => !seen.has(v.url) && seen.add(v.url)); return l.length ? `<section class="f"><h2>答錯的題目，看老師講解</h2><ul class="vl">${l.slice(0, 8).map(v => vid(v.url, v.t)).join('')}</ul></section>` : ''; };
// 結果頁的單題回顧
export const recap = (q, sel, no) => { const j = judge(q, sel); if (q.gs) return `<details><summary>${dot(q, sel, j.ok)}${no ? no + '. ' : ''}${q.sec}${q.part ? `（第 ${q.part} 小題）` : ''}：${q.q.replace(/<table.*?<\/table>|<[^>]+>/g, '').slice(0, 24)}…</summary><div class="rc">${card(q, sel, true)}${opts(q, sel, true)}<ul><li>你的答案：${gsMine(q, sel)}</li><li>正解：${gsRight(q)}</li></ul>${gsWork(q)}</div></details>`; return `<details><summary>${dot(q, sel, j.ok)}${no ? no + '. ' : ''}${q.src ? q.src + ' ' : ''}${q.name}${q.part ? `（第 ${q.part} 小題）` : ''}</summary><div class="rc">${q.stem ? `<p>${q.stem}</p>` : ''}<p>${q.q}</p>${fig(q, sel, true)}${q.kind === 'pic' ? opts(q, sel, true) : ''}<ul><li>你的答案：${mine(q, sel)}${!j.ok && j.why ? '。' + j.why : ''}</li><li>正解：${right(q)}</li></ul>${calc(q)}${more(q)}</div></details>`; };
// 審題頁：直接攤開正解與每個選項的說明
export const reviewOne = q => {
  if (q.gs) { const r = q.kind === 'fill' ? fx(q.ans, q.dp) : isSet(q) ? q.opts.map((o, i) => o.ok ? i : -1).filter(i => i >= 0) : idx(q); return `<div class="split"><div>${card(q, r, true)}</div><div>${opts(q, r, true)}<section class="fb">${gsWork(q)}</section></div></div>`; }
  const ro = q.kind === 'fill' ? fx(q.ans, q.dp) : q.kind === 'order' ? rank(q) : isSet(q) ? q.opts.map((o, i) => o.ok ? i : -1).filter(i => i >= 0) : idx(q);
  const wr = q.kind === 'fill' ? q.miss.map(x => [`${fx(x[0], q.dp)} ${q.u}`, x[1]]) : ['one', 'pic', 'step'].includes(q.kind) ? q.opts.map((o, i) => [q.kind === 'one' ? o.t : q.kind === 'pic' ? '圖 ' + 'ABCD'[i] : '步驟 ' + (i + 1), o.why || '']).filter(x => x[1]) : [];
  return `<div class="split"><div>${card(q, ro, true)}</div><div>${opts(q, ro, true)}<section class="fb">${wr.length ? `<h3>${q.kind === 'fill' ? '會辨識的常見錯誤答案' : '各選項說明'}</h3><ul>${wr.map(x => `<li><b>${x[0]}</b>　${x[1]}</li>`).join('')}</ul>` : ''}<h3>原理</h3><p>${q.why[0]}</p>${calc(q)}${more(q)}</section></div></div>`;
};
