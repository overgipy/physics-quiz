// 狀態與流程。S 是純資料，畫面由 components/ 產生，題目由 engine/ 產生。
import { make, draw as pick, newSeed } from './engine/generator.js';
import { judge, ready, blank } from './engine/evaluator.js';
import { load, save, setGs, gsState, lecState, setLec, addMas, getRun, setRun, dump, parse, merge, now, broken, resetIds, resetAll } from './engine/storage.js';
import { pack, unpack } from './engine/resume.js';
import { buildPaper, score, credit } from './engine/paper.js';
import { reviewMd } from './engine/exportReviewMd.js';
import { lectures, drills, lectureUnits, drillUnits } from './data/curriculum.js';
import { exams } from './data/exams/index.js';
import { card, opts, feedback, recap, reviewOne, btn, esc, bag, vidBox } from './components/quiz.js';
import * as P from './components/pages.js';
import { gsat, gsatUnits, toQ } from './data/gsat/index.js';
import { gsatPage, gsPick, bar, rescue } from './components/gsat.js';
import { buildMock, pickWeak, topics, weakList } from './engine/gsPaper.js';

import { parseGo, linkOf } from './engine/deeplink.js';

const $ = s => document.querySelector(s), app = $('#app'), byId = Object.fromEntries([...lectures, ...drills].map(x => [x.id, x]));
const allSecs = drillUnits.flatMap(u => u.secs);
let S = { view: 'home', unit: lectureUnits[0].id, set: Object.assign({ lv: [1, 2], ty: [...P.TY], sec: [...allSecs], n: 10, weak: 0 }, load('lj-set2', {})), run: null, rv: 0, rs: 'drill', rq: null, gs: { f: 'todo', n: 10, ...load('lj-gsset', {}), u: '' } };
// 新上架的子主題：回訪的學生也自動勾選
S.set.sec = [...new Set([...S.set.sec, ...allSecs.filter(x => !(S.set.known || (load('lj-set2', 0) ? drillUnits[0].secs : allSecs)).includes(x))])]; S.set.known = [...allSecs];
S.ex = Object.assign({ u: drillUnits.map(u => u.id), n: 20, m: 'even', t: 3 }, load('lj-exam', {})); S.ex.u = S.ex.u.filter(x => drillUnits.some(u => u.id === x));
const unitOf = Object.fromEntries(drillUnits.flatMap(u => u.items.map(x => [x.id, u]))), WEAK = 60;
S.mock = Object.assign({ n: 20, t: 2, u: gsatUnits.map(u => u.id) }, load('lj-gsmock', {})); S.mock.u = S.mock.u.filter(x => gsatUnits.some(u => u.id === x));
const gsById = Object.fromEntries(gsat.map(x => [x.id, x]));
let notes = load('lj-review', {}), tick = 0;
const cur = () => S.run.qs[S.run.i], pool = () => S.rs === 'gs' ? gsat : S.rs === 'lec' ? lectures : S.rs === 'pr' ? drills.filter(x => x.ref) : drills;

/* ───── 作答與結果 ───── */
const clock = () => { const r = S.run; if (!r?.end0) return ''; const s = Math.max(0, Math.ceil((r.end0 - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const quiz = () => {
  const r = S.run, q = cur(), sel = r.sel[r.i], done = r.done[r.i];
  if (r.mode === 'exam') return `<div class="split"><div>${card(q, sel, false)}</div><div>${opts(q, sel, false)}<div class="row">${btn('jump', r.i - 1, '上一題')}${r.i + 1 < r.qs.length ? btn('jump', r.i + 1, '下一題', undefined, 'pri') : btn('submit', '', '交卷', undefined, 'pri')}</div>
    <details class="grid" ${S.gridOpen ? 'open' : ''}><summary>題號總覽（已答 ${r.qs.filter((x, i) => ready(x, r.sel[i])).length}/${r.qs.length}）</summary><div>${r.qs.map((x, i) => btn('jump', i, i + 1, i === r.i, ready(x, r.sel[i]) ? 'has' : '')).join('')}</div>${btn('submit', '', '交卷')}</details></div></div>`;
  return `<div class="split"><div>${card(q, sel, done)}</div><div>${opts(q, sel, done)}${done ? feedback(q, sel) + `<button class="go" data-a="next">${r.i + 1 < r.qs.length ? (r.mode === 'lec' && q.part === q.of || r.mode === 'lec' && !q.part ? '下一個範例' : '下一題') : '看結果'}</button>` : `<button class="go" id="chk" data-a="check" ${ready(q, sel) ? '' : 'disabled'}>確認答案</button>`}</div></div>`;
};
// 模考成績單：總分、各單元得分、弱點子主題、逐題解析
// 動畫的程式較大，畫面出現後才在背景載入
const anim = () => import('./components/anim.js');
if (typeof window !== 'undefined') setTimeout(() => anim().catch(() => {}), 1500);
const examEnd = (r, all, oks, k, n) => {
  const pt = l => Math.round(l.reduce((s, x) => s + credit(x[0], x[1]), 0) / l.length * 100), bar = (t, l) => { const p = pt(l); return `<div class="pb${p < WEAK ? ' lo' : ''}"><span>${t}</span><div><i style="width:${p}%"></i></div><span class="num">${p}%</span></div>`; };
  const us = drillUnits.map(u => [u, all.filter(x => unitOf[x[0].id] === u)]).filter(x => x[1].length), secs = [...new Set(r.qs.map(q => q.sec))].map(s => [s, all.filter(x => x[0].sec === s)]), weak = secs.filter(x => pt(x[1]) < WEAK).sort((a, b) => pt(a[1]) - pt(b[1])), blankN = r.qs.filter((q, i) => !ready(q, r.sel[i])).length; r.weak = weak.map(x => x[0]);
  return `<div class="hd"><p class="sc">${Math.round(score(r.qs, r.sel))}<span> 分</span></p><p>${r.title}。${r.late ? '時間到，已自動交卷。' : ''}全對 ${k} 題，共 ${n} 題${blankN ? `，未作答 ${blankN} 題` : ''}。</p></div>
  <section class="f"><h2>各單元得分率</h2>${us.map(([u, l]) => bar(u.title, l)).join('')}</section>
  <section class="f"><h2>需要加強的子主題</h2>${weak.length ? weak.map(([s, l]) => bar(s, l)).join('') + `<button class="go slim" data-a="weakrun">針對這些子主題練 10 題</button>` : `<p>每個子主題的得分率都在 ${WEAK}% 以上。</p>`}</section>
  <section class="f"><h2>逐題解析</h2>${all.map(x => recap(x[0], x[1], x[2] + 1)).join('')}</section>
  <div class="row after">${r.paper ? btn('exgo', '', '同設定再考一次') : ''}${btn('go', 'exam', '回模考設定')}</div>`;
};
// 學測模擬卷成績單
const mockEnd = (r, all, oks, k, n) => {
  const pt = l => Math.round(l.reduce((s, x) => s + credit(x[0], x[1]), 0) / l.length * 100), hit = l => l.filter(x => oks[x[2]]).length, row = (t, l) => bar(t, pt(l), `${hit(l)}/${l.length}`, pt(l) < WEAK ? 'lo' : '');
  const uOf = q => gsatUnits.find(u => u.items.some(x => x.id === q.id)), us = gsatUnits.map(u => [u, all.filter(x => uOf(x[0]) === u)]).filter(x => x[1].length), T = topics(gsatUnits), miss = T.map(t => [t, all.filter(x => t.items.some(y => y.id === x[0].id))]).filter(([, l]) => l.length && hit(l) < l.length).sort((a, b) => pt(a[1]) - pt(b[1]) || b[1].length - a[1].length), blankN = r.qs.filter((q, i) => !ready(q, r.sel[i])).length;
  r.weak = miss.slice(0, 3).map(x => x[0].key);
  return `<div class="hd"><p class="sc">${Math.round(score(r.qs, r.sel))}<span> 分</span></p><p>${r.title}。${r.late ? '時間到，已自動交卷。' : ''}全對 ${k} 題，共 ${n} 題${blankN ? `，未作答 ${blankN} 題` : ''}。</p></div>
  <section class="f"><h2>各單元表現</h2>${us.map(([u, l]) => row(u.title, l)).join('')}<p class="dim">長條是得分率（含多選部分給分），右邊是全對題數。</p></section>
  <section class="f"><h2>這份失分較多的主題</h2>${miss.length ? miss.slice(0, 3).map(([t, l]) => row(t.title, l) + `<details class="wm"><summary>補救這個主題：練題、看講解</summary><div class="wa">${rescue(t)}</div></details>`).join('') + `<button class="go slim" data-a="mkweak">針對這些主題練 10 題</button>` : '<p>全部答對，沒有失分的主題。</p>'}<div class="row after">${btn('gsu', 'weak', '看完整弱點分析')}</div></section>
  <section class="f"><h2>逐題解析</h2>${all.map(x => recap(x[0], x[1], x[2] + 1)).join('')}</section>
  <div class="row after">${btn('mkgo', '', '同設定再考一份')}${btn('gsu', 'mock', '回模擬卷設定')}</div>`;
};
const end = () => {
  const r = S.run, oks = r.qs.map((q, i) => judge(q, r.sel[i]).ok), k = oks.filter(Boolean).length, n = r.qs.length, all = r.qs.map((q, i) => [q, r.sel[i], i]), bad = all.filter(x => !oks[x[2]]);
  if (r.mode === 'lec') {
    const ids = [...new Set(r.qs.map(q => q.id))], redo = ids.filter(id => lecState(id) !== 'ok');
    return `<div class="hd"><p class="sc">${ids.length - redo.length}<span> / ${ids.length} 個範例通過</span></p></div>
    <section class="f"><h2>這次的範例</h2><ul class="ex flat">${ids.map(id => `<li><span>${byId[id].src}　${byId[id].name}</span><em class="${lecState(id)}">${lecState(id) === 'ok' ? '已精熟' : '待重練'}</em></li>`).join('')}</ul></section>
    ${vidBox(bad)}${bad.length ? `<section class="f"><h2>答錯的小題</h2>${bad.map(x => recap(x[0], x[1])).join('')}</section>` : ''}
    ${redo.length ? `<button class="go" data-a="lecredo">換數字重練 ${redo.length} 個範例</button>` : ''}<div class="row after">${btn('go', 'lec', '回講義範例')}</div>`;
  }
  if (r.gs) return mockEnd(r, all, oks, k, n);
  if (r.mode === 'exam') return examEnd(r, all, oks, k, n);
  if (r.mode === 'gsat') return `<div class="hd"><p class="sc">${k}<span> / ${n}</span></p><p>${r.title}。${bad.length ? `答錯 ${bad.length} 題，已收進「只練錯題」。` : '全部答對。'}</p></div>${vidBox(bad)}${bad.length ? `<section class="f"><h2>錯題</h2>${bad.map(x => recap(x[0], x[1])).join('')}</section><button class="go" data-a="gsredo">重做這 ${bad.length} 題</button>` : ''}<div class="row after">${S.gs.u === 'weak' ? btn('gsu', 'weak', '看弱點分析') + btn('gsu', '', '回學測專區') : btn('go', 'gsat', '回學測專區')}</div>`;
  const secs = [...new Set(r.qs.map(q => q.sec))], ids = new Set(bad.map(x => x[0].id));
  return `<div class="hd"><p class="sc">${k}<span> / ${n}</span></p><p>${r.title ? r.title + '。' : ''}${r.late ? '時間到，已自動交卷。' : ''}${bad.length ? `答錯${r.mode === 'exam' ? '或未答' : ''} ${bad.length} 題。` : '全部答對。'}</p></div>
  <section class="f"><h2>各範圍答對題數</h2>${secs.map(s => { const l = all.filter(x => x[0].sec === s), a = l.filter(x => oks[x[2]]).length; return `<div class="pb"><span>${s}</span><div><i style="width:${a / l.length * 100}%"></i></div><span class="num">${a}/${l.length}</span></div>`; }).join('')}</section>
  ${vidBox(bad)}${r.mode === 'exam' ? `<section class="f"><h2>逐題解析</h2>${all.map(x => recap(x[0], x[1], x[2] + 1)).join('')}</section>` : bad.length ? `<section class="f"><h2>錯題</h2>${bad.map(x => recap(x[0], x[1])).join('')}</section>` : ''}
  ${ids.size ? `<button class="go" data-a="redo">換數字重練 ${ids.size} 種錯誤題型</button>` : ''}<div class="row after">${r.mode === 'exam' ? btn('go', 'exam', '回考卷列表') : (r.go ? btn('goto', r.go, '同範圍再來一回') : btn('start', '', '同範圍再來一回')) + btn('go', 'drill', '重新選範圍')}</div>`;
};
const review = () => {
  const l = pool(), it = l[S.rv], m = notes[it.id] || {}, d = l.map(x => notes[x.id]).filter(Boolean);
  return `<div class="hd"><h1>${it.src || it.id}　${it.name || it.sec}</h1><p class="dim">通過 ${d.filter(x => x.s === 'ok').length}　待修改 ${d.filter(x => x.s === 'fix').length}　共 ${l.length} 題${it.ref ? `　改編自講義 ${it.ref}` : ''}</p></div>${it.src ? `<div class="row">${btn('rf', 1, '講義原題', S.rf)}${btn('rf', 0, '換數字版', !S.rf)}</div>` : ''}${S.rq.map(reviewOne).join('')}
  <div class="st">${btn('re', '', '換一組題目')}<div class="row">${btn('mark', 'ok', '通過', m.s === 'ok')}${btn('mark', 'fix', '待修改', m.s === 'fix')}</div>
  <label class="dim" for="note">修改意見<textarea id="note" placeholder="例如：題幹改成……">${esc(m.t || '')}</textarea></label>
  ${S.rs === 'gs' ? '' : btn('cplink', it.id + (it.src ? '|' : '|3'), it.src ? '複製這個範例的學生連結' : '複製這題的學生連結（換數字練 3 題）')}
  <div class="row">${btn('rv', -1, '上一題')}${btn('rv', 1, '下一題')}</div><div class="row">${btn('copy', '', '複製審題意見')}${S.rs === 'gs' ? '' : btn('export', '', '匯出審題稿 (.md)')}</div><p id="msg" class="dim" role="status"></p></div>`;
};
const V = { home: () => P.home(S), backup: () => P.backup(S), gsat: () => gsatPage(S), lec: () => P.lecture(S), drill: () => P.drill(S), exam: () => P.exam(S), quiz, end, review };

/* ───── 繪製 ───── */
const ruler = () => {
  const r = S.run; if (S.view !== 'quiz') return '';
  return r.qs.map((q, i) => `<i class="${i === r.i ? 'on ' : ''}${r.mode === 'exam' ? (ready(q, r.sel[i]) ? 'has' : '') : r.done[i] ? (judge(q, r.sel[i]).ok ? 'good' : 'bad') : ''}"></i>`).join('');
};
// 附圖：載入前顯示「圖片載入中」；載過的不再閃；先載入下一題的圖
const seen = new Set(), shown = i => { if (i.complete && i.naturalWidth) { seen.add(i.src); i.parentElement.classList.remove('wait'); } };
const images = () => {
  app.querySelectorAll('.gfw img').forEach(i => { if (seen.has(i.src)) { i.loading = 'eager'; i.parentElement.classList.remove('wait'); } else shown(i); });
  const q = S.view === 'quiz' && S.run.qs[S.run.i + 1]; if (q?.gs) for (const m of (q.stem + q.gfig + (q.opts || []).map(o => o.t).join('')).matchAll(/src="(assets\/[^"]+)"/g)) new Image().src = m[1];
};
const draw = top => {
  app.innerHTML = V[S.view]();
  $('header').hidden = S.view === 'home';
  $('#back').hidden = S.view === 'home';
  $('#ruler').innerHTML = ruler(); $('#ruler').hidden = S.view !== 'quiz';
  $('#prog').textContent = S.view === 'quiz' ? `${S.run.i + 1} / ${S.run.qs.length}` : S.view === 'review' ? `${S.rv + 1} / ${pool().length}` : '';
  $('#time').textContent = S.view === 'quiz' ? clock() : '';
  images();
  if (top) scrollTo(0, 0);
};
const show = v => { S.view = v; draw(1); };
// 專區內「返回」：先回到單元列表，再回首頁
const up = () => { if (S.view === 'gsat' && S.gs.u) S.gs.u = ''; };

/* ───── 流程 ───── */
const guard = on => { try { on ? history.pushState({ q: 1 }, '') : 0; } catch { /* 內嵌環境可能禁止 */ } };
const begin = (mode, qs, x = {}) => { clearInterval(tick); S.run = { mode, qs, i: 0, sel: qs.map(blank), done: qs.map(() => false), ...x }; guard(1); show('quiz');
  if (x.end0) tick = setInterval(() => { if (!S.run?.end0 || S.view !== 'quiz') return clearInterval(tick); $('#time').textContent = clock(); if (Date.now() >= S.run.end0) { S.run.late = true; finish(); } }, 500); };
// 模擬卷作答中隨時存檔，不小心關掉網頁也能接著寫
const saves = r => ['lec', 'drill', 'gsat'].includes(r?.mode);
const keep = () => { const r = S.run; if (S.view === 'quiz' && saves(r)) { if (busy()) setRun(r.mode, pack(r, { u: S.gs.u })); return; } if (r?.gs && r.mode === 'exam' && S.view === 'quiz') save('lj-gsrun', { t: r.title, ids: r.qs.map(q => q.id), sel: r.sel, i: r.i, a: r.qs.filter((q, i) => ready(q, r.sel[i])).length, left: r.end0 ? Math.max(1000, r.end0 - Date.now()) : 0 }); };
const lecQs = ids => ids.flatMap(id => make(byId[id], newSeed(), false, lecState(id) === ''));
const finish = () => {
  clearInterval(tick); const r = S.run, oks = r.qs.map((q, i) => judge(q, r.sel[i]).ok);
  if ($('#ask').open) $('#ask').close(); if (saves(r)) setRun(r.mode, null);
  if (r.gs) {
    save('lj-gsrun', null); r.qs.forEach((q, i) => { if (ready(q, r.sel[i])) setGs(q.id, oks[i]); }); const d = new Date();
    save('lj-gsexh', [...load('lj-gsexh', []), { t: r.title, d: `${d.getMonth() + 1}/${d.getDate()}`, n: r.qs.length, s: Math.round(score(r.qs, r.sel)), ids: r.qs.map(q => q.id), at: now() }].slice(-20)); return show('end');
  }
  if (r.mode === 'exam') r.qs.forEach((q, i) => { if (!q.part || q.part === q.of) addMas(q.id, q.part ? r.qs.every((z, k) => z.id !== q.id || oks[k]) : oks[i]); });
  if (r.mode === 'exam') { const d = new Date(); save('lj-exhist', [...load('lj-exhist', []), { t: r.title, d: `${d.getMonth() + 1}/${d.getDate()}`, n: r.qs.length, s: Math.round(score(r.qs, r.sel)), at: now() }].slice(-20)); }
  if (r.mode === 'drill') save('lj-hist', [...load('lj-hist', []), [oks.filter(Boolean).length, oks.length, now()]].slice(-30));
  show('end');
};
const busy = () => S.view === 'quiz' && (S.run.done.some(Boolean) || S.run.qs.some((q, i) => ready(q, S.run.sel[i])));
const ask = (t, yes, fn, no = '繼續作答') => { const d = $('#ask'); $('#askt').textContent = t; $('#askn').textContent = no; $('#asky').textContent = yes; $('#asky').onclick = () => { d.close(); fn(); }; d.showModal ? d.showModal() : fn(); };
const parent = () => S.view === 'quiz' || S.view === 'end' ? (S.run.gs ? 'gsat' : S.run.mode) : S.view === 'gsat' && S.gs.u ? 'gsat' : 'home';
const leave = to => busy() && saves(S.run) ? (keep(), clearInterval(tick), show(to)) : busy() && S.run.gs ? ask('這份模擬卷會先存起來，之後可以從模擬卷頁面繼續作答。', '離開', () => { keep(); clearInterval(tick); show(to); }) : busy() ? ask('離開後，這份考卷的作答不會保留。', '離開', () => { clearInterval(tick); show(to); }) : (clearInterval(tick), show(to));
const tog = (k, v) => { const a = S.set[k]; S.set[k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; };
const reroll = () => { const it = pool()[S.rv]; if (S.rs === 'gs') { S.rq = [toQ(it)]; return; } if (S.rf === undefined) S.rf = true; S.rq = make(it, newSeed(), false, !!(it.src && S.rf)); };
// 弱點加強：各主題平均分配題數
const wkRun = (T, n = 10) => { if (!T.length) return; const l = T.flatMap((t, i) => pickWeak(t.items, Math.floor(n / T.length) + (i < n % T.length ? 1 : 0), gsState)); S.gs.u = 'weak'; begin('gsat', l.map(toQ), { title: T.length > 1 ? '弱點加強' : T[0].title }); };
const say = s => { $('#msg').textContent = s; };
// 備份檔。有些手機不接受分享 .json，分享時改用 .txt，內容相同
const bkFile = (ext, type) => { const d = new Date(), p = x => String(x).padStart(2, '0'); return new File([JSON.stringify(dump())], `李捷物理題庫紀錄_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}.${ext}`, { type }); };
try { S.share = !!navigator.canShare?.({ files: [bkFile('txt', 'text/plain')] }); } catch { S.share = false; }
const restore = async f => { try { if (f.size > 5e6) throw Error('檔案太大，這不是題庫的備份檔。'); const c = merge(parse(await f.text())); S.bk = { t: c.add + c.upd ? `還原完成：新增 ${c.add} 筆、更新 ${c.upd} 筆。` : '還原完成。這台裝置的紀錄已經是最新的，沒有需要更新的題目。' }; } catch (e) { S.bk = { bad: 1, t: e.message + '現有的紀錄沒有變動。' }; } draw(); $('#msg').scrollIntoView({ block: 'nearest' }); };
// 回傳 1 表示已自行重繪
const act = {
  go: v => { S.bk = null; show(v); return 1; },
  rsgo: m => { const v = getRun(m), r = v && unpack(v, byId, gsById, toQ); if (!r) { setRun(m, null); ask('這份練習的題目已經更新，無法接續。已經作答的紀錄都還在。', '知道了', () => draw()); draw(); return 1; } if (m === 'gsat') S.gs.u = v.u || ''; begin(m, r.qs, { title: r.title }); Object.assign(S.run, { sel: r.sel, done: r.done, i: r.i }); draw(1); return 1; },
  rsdrop: m => { setRun(m, null); draw(); return 1; }, tipx: () => { save('lj-tip', 1); draw(); return 1; },
  bkdl: () => { const f = bkFile('json', 'application/json'), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); say('已開始下載備份檔。'); return 1; },
  bkcopy: () => { const t = JSON.stringify(dump()), el = $('#bktext'), long = t.length > 4500 ? '內容較長，請貼到備忘錄或電子郵件，貼到聊天訊息可能會被截斷。' : ''; el.value = t; $('#bkout').hidden = false;
    const no = () => { el.focus(); el.select(); say('這裡無法自動複製，請長按上方框裡的備份文字，全選後複製。' + long); }; (navigator.clipboard?.writeText(t) ?? Promise.reject()).then(() => say('已複製備份文字。' + long), no); return 1; },
  bkpaste: () => { const t = $('#bkin').value.trim(); if (!t) { say('請先把備份文字貼到框裡。'); return 1; } restore({ size: t.length, text: async () => t }); return 1; },
  bkshare: () => { navigator.share({ files: [bkFile('txt', 'text/plain')], title: '李捷物理題庫的練習紀錄' }).catch(e => { if (e.name !== 'AbortError') say('這個瀏覽器無法分享檔案，請改用下載。'); }); return 1; },
  gsu: v => { S.gs.u = v; show('gsat'); return 1; }, gsf: v => { S.gs.f = v; save('lj-gsset', { f: S.gs.f, n: S.gs.n }); }, gsn: v => { S.gs.n = +v; save('lj-gsset', { f: S.gs.f, n: S.gs.n }); },
  mkn: v => { S.mock.n = +v; save('lj-gsmock', S.mock); }, mkt: v => { S.mock.t = +v; save('lj-gsmock', S.mock); }, mkall: v => { S.mock.u = +v ? gsatUnits.map(u => u.id) : []; save('lj-gsmock', S.mock); },
  mku: v => { const a = S.mock.u; S.mock.u = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; save('lj-gsmock', S.mock); },
  mkgo: () => { const m = S.mock, us = gsatUnits.filter(u => m.u.includes(u.id)); if (!us.length) return 1; const go = () => { const l = buildMock(us, m.n, { avoid: load('lj-gsexh', []).slice(-3).flatMap(x => x.ids || []) }); S.gs.u = 'mock'; begin('exam', l.map(toQ), { gs: 1, title: us.length === gsatUnits.length ? '全範圍模擬卷' : us.length > 2 ? `${us.length} 個單元模擬卷` : us.map(u => u.title).join('、') + ' 模擬卷', end0: m.t ? Date.now() + m.t * l.length * 6e4 : 0 }); };
    load('lj-gsrun', null) ? ask('還有一份沒交卷的模擬卷，開始新的會蓋掉它。', '開始新的', () => { save('lj-gsrun', null); go(); }) : go(); return 1; },
  mkres: () => { const v = load('lj-gsrun', null), ok = v && v.ids.every(id => gsById[id]); if (!ok) { save('lj-gsrun', null); return 0; } begin('exam', v.ids.map(id => toQ(gsById[id])), { gs: 1, title: v.t, end0: v.left ? Date.now() + v.left : 0 }); S.run.sel = v.sel; S.run.i = v.i; draw(1); return 1; },
  mkdrop: () => { ask('放棄後，這份模擬卷的作答不會保留。', '放棄', () => { save('lj-gsrun', null); draw(); }); return 1; },
  mkweak: () => { const T = topics(gsatUnits).filter(t => (S.run.weak || []).includes(t.key)); wkRun(T); return 1; },
  wkgo: v => { wkRun(v === '*' ? weakList(gsatUnits, gsState).slice(0, 3) : topics(gsatUnits).filter(t => t.key === v)); return 1; },
  wk5: v => { wkRun(topics(gsatUnits).filter(t => t.key === v), 5); return 1; },
  goto: v => { launch('?' + v); return 1; },
  cplink: v => { const [c, n] = v.split('|'), u = linkOf(c, n), no = () => say('這裡無法自動複製，請手動選取：' + u); (navigator.clipboard?.writeText(u) ?? Promise.reject()).then(() => say('已複製：' + u), no); return 1; },
  rs1: v => { const [k, id] = v.split('|'), [t, U] = P.RS[k], u = U.find(x => x.id === id); ask(`確定要重置${t}「${u.title}」嗎？這個單元的作答紀錄會全部清除，無法復原。`, '重置', () => { const c = resetIds(k, u.items.map(x => x.id)); S.bk = { t: `已重置${t}「${u.title}」，清除 ${c} 題的紀錄。` }; draw(); $('#msg')?.scrollIntoView({ block: 'nearest' }); }, '取消'); return 1; },
  rsall: () => { ask('確定要清空全部紀錄嗎？講義範例、變化題、學測專區和模擬卷成績都會清除。', '下一步', () => ask('最後確認：清空後無法復原。還沒備份的話，請先按「取消」去下載備份檔。', '清空全部', () => { resetAll(); S.bk = { t: '已清空全部紀錄，可以從頭開始練習。' }; draw(); $('#msg').scrollIntoView({ block: 'nearest' }); }, '取消'), '取消'); return 1; },
  gsgo: v => { const u = gsatUnits.find(x => x.id === S.gs.u), l = gsPick(v === '*' ? u.items : u.items.filter(x => x.sec === v), S.gs); if (l.length) begin('gsat', l.map(toQ), { title: v === '*' ? u.title : v }); return 1; },
  gsredo: () => { const r = S.run, b = r.qs.filter((q, i) => !judge(q, r.sel[i]).ok); begin('gsat', b, { title: r.title }); return 1; }, unit: v => { S.unit = v; S.open = undefined; },
  lecone: v => { begin('lec', lecQs([v])); return 1; },
  lecrun: v => { const s = byId[v].sec; begin('lec', lecQs(lectures.filter(x => x.sec === s && lecState(x.id) !== 'ok').map(x => x.id))); return 1; },
  lecredo: () => { begin('lec', lecQs([...new Set(S.run.qs.map(q => q.id))].filter(id => lecState(id) !== 'ok'))); return 1; },
  bk: v => { S.unit = lectureUnits.find(u => u.book === v).id; S.open = undefined; },
  allsec: v => { S.set.sec = +v ? [...allSecs] : []; }, onlyu: v => { S.set.sec = [...drillUnits.find(u => u.id === v).secs]; },
  sec: v => tog('sec', v), ty: v => tog('ty', v), lv: v => tog('lv', +v), n: v => { S.set.n = +v; }, weak: v => { S.set.weak = +v; }, 
  exu: v => { const a = S.ex.u; S.ex.u = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; save('lj-exam', S.ex); }, exall: v => { S.ex.u = +v ? drillUnits.map(u => u.id) : []; save('lj-exam', S.ex); },
  exn: v => { S.ex.n = +v; save('lj-exam', S.ex); }, exm: v => { S.ex.m = v; save('lj-exam', S.ex); }, ext: v => { S.ex.t = +v; save('lj-exam', S.ex); },
  exgo: () => { const e = S.ex, us = drillUnits.filter(u => e.u.includes(u.id)); if (!us.length) return 1; begin('exam', buildPaper(us, e.n, e.m), { title: us.length === drillUnits.length ? '全範圍模考' : us.length > 2 ? `${us.length} 個單元模考` : us.map(u => u.title).join('、') + ' 模考', paper: 1, end0: e.t ? Date.now() + e.t * e.n * 6e4 : 0 }); return 1; },
  weakrun: () => { const w = S.run.weak || []; begin('drill', pick(drills.filter(x => w.includes(x.sec)), 10)); return 1; },
  start: () => { const p = P.drillPool(S.set); if (!p.length) { show('drill'); return 1; } begin('drill', pick(p, S.set.n)); return 1; },
  redo: () => { const r = S.run; begin('drill', [...new Set(r.qs.filter((q, i) => !judge(q, r.sel[i]).ok).map(q => q.id))].flatMap(id => make(byId[id]))); return 1; },
  exrun: v => { const e = exams.find(x => x.id === v), qs = e.ids ? e.ids.flatMap(id => make(byId[id])) : pick(drills.filter(x => Object.entries(e.pick).every(([k, w]) => k === 'kind' ? make(x, 1)[0].kind === w : x[k] === w)), e.n); begin('exam', qs, { title: e.title, end0: S.ex.t ? Date.now() + e.mins * 6e4 : 0 }); return 1; },
  jump: v => { v = +v; if (v < 0 || v >= S.run.qs.length) return 1; S.gridOpen = !!$('.grid')?.open; S.run.i = v; keep(); draw(1); return 1; },
  submit: () => { const m = S.run.qs.filter((q, i) => !ready(q, S.run.sel[i])).length; ask(m ? `還有 ${m} 題沒有作答，確定要交卷嗎？` : '確定要交卷嗎？', '交卷', finish); return 1; },
  sel: v => { v = +v; const r = S.run, s = r.sel[r.i]; r.sel[r.i] = Array.isArray(s) ? (s.includes(v) ? s.filter(x => x !== v) : [...s, v]) : v; S.gridOpen = !!$('.grid')?.open; keep(); },
  check: () => { const r = S.run, q = cur(), ok = judge(q, r.sel[r.i]).ok; r.done[r.i] = true;
    if (q.gs) setGs(q.id, ok); else if (!q.part || q.part === q.of) { const a = q.part && !q.gs ? r.qs.slice(r.i - q.of + 1, r.i + 1).every((z, k) => judge(z, r.sel[r.i - q.of + 1 + k]).ok) : ok; r.mode === 'lec' ? setLec(q.id, a) : addMas(q.id, a); }
    keep(); draw(); $('.fb').scrollIntoView({ block: Array.isArray(r.sel[r.i]) ? 'end' : 'nearest' }); return 1; },
  next: () => { if (S.run.i + 1 < S.run.qs.length) { S.run.i++; keep(); draw(1); } else finish(); return 1; },
  review: v => { S.rs = v; S.rv = 0; reroll(); show('review'); return 1; }, re: reroll, rf: v => { S.rf = !!+v; reroll(); },
  rv: v => { S.rv = (S.rv + +v + pool().length) % pool().length; reroll(); draw(1); return 1; },
  mark: v => { const id = pool()[S.rv].id, m = notes[id] || {}; notes[id] = { ...m, s: m.s === v ? '' : v }; save('lj-review', notes); },
  copy: () => { const t = [...lectures, ...drills, ...gsat].filter(x => notes[x.id]?.s || notes[x.id]?.t).map(x => `${x.src || x.id} ${x.name || x.sec}：${{ ok: '通過', fix: '待修改' }[notes[x.id].s] || '未標記'}${notes[x.id].t ? '。' + notes[x.id].t : ''}`).join('\n');
    if (!t) say('目前還沒有任何標記或意見。'); else (navigator.clipboard?.writeText(t) ?? Promise.reject()).then(() => say('已複製，可以直接貼給 Claude 修改。'), () => { $('#msg').innerHTML = '這裡無法自動複製，請長按選取：<br>' + esc(t).replace(/\n/g, '<br>'); }); return 1; },
  export: () => { const l = S.rs === 'lec', a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([reviewMd(l ? '講義範例' : S.rs === 'pr' ? '變化題〈講義練習改編〉' : '變化題', pool(), l)], { type: 'text/markdown' })); a.download = `審題稿_${l ? '講義範例' : S.rs === 'pr' ? '練習改編' : '變化題'}.md`; a.click(); say('已開始下載審題稿。'); return 1; },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  if (b.dataset.a === 'zoom') { if (b.classList.contains('lost')) { const i = b.querySelector('img'); b.classList.remove('lost'); i.src = i.src.split('?')[0] + '?r=' + Date.now(); return; } b.classList.toggle('big'); return; }
  if (b.dataset.a === 'anim') { const el = b.parentElement, q = bag[b.dataset.v]; b.textContent = '載入中…'; anim().then(m => m.mount(el, q.anim && !Array.isArray(q.anim) ? make(byId[q.anim])[0] : q)).catch(() => { b.textContent = '載入失敗，再按一次'; }); return; }
  const { a, v } = b.dataset; if (act[a](v)) return;
  save('lj-set2', S.set); draw(); document.querySelector(`[data-a="${a}"][data-v="${v}"]`)?.focus({ preventScroll: true });
});
document.addEventListener('toggle', e => { if (e.target.dataset?.u && S.view === 'drill') S.uo = [...document.querySelectorAll('details.un[open]')].map(d => d.dataset.u); }, true);
document.addEventListener('toggle', e => { if (e.target.dataset?.sec && S.view === 'lec') S.open = [...document.querySelectorAll('details.sec[open]')].map(d => d.dataset.sec); }, true);
document.addEventListener('toggle', e => { if (e.target.dataset?.w) S.wo = [...document.querySelectorAll('details.wt[open]')].map(d => d.dataset.w); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'fillin' && $('#chk') && !$('#chk').disabled) act.check(); });
document.addEventListener('input', e => {
  if (e.target.id === 'fillin') { const r = S.run; r.sel[r.i] = e.target.value; keep(); if ($('#chk')) $('#chk').disabled = !ready(cur(), r.sel[r.i]); }
  if (e.target.id === 'note') { const id = pool()[S.rv].id; notes[id] = { ...notes[id], t: e.target.value }; save('lj-review', notes); }
});
$('#back').onclick = () => { const p = parent(); up(); leave(p); };
$('#askn').onclick = () => $('#ask').close();
addEventListener('hashchange', () => { if (S.view === 'home') draw(); });
addEventListener('popstate', () => { if (busy()) { guard(1); leave(parent()); } else if (S.view !== 'home') { const p = parent(); up(); show(p); } });
addEventListener('beforeunload', e => { keep(); if (busy() && !saves(S.run)) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
document.addEventListener('change', e => { if (e.target.id === 'bkfile' && e.target.files[0]) restore(e.target.files[0]); });
document.addEventListener('load', e => { if (e.target.matches?.('.gfw img')) shown(e.target); }, true);
document.addEventListener('error', e => { if (e.target.matches?.('.gfw img')) e.target.parentElement.classList.add('lost'); }, true);
const warn = () => { $('#nosave').hidden = false; }; addEventListener('lj-nosave', warn); save('lj-ver', 1); if (broken) warn();
// 網址直達：開始後把參數拿掉，重新整理時才不會又重來一次
const launch = search => {
  const g = parseGo(search, { drillUnits, lectures, drills, gsatUnits }); if (!g) return false; const x = { title: g.title, go: search.replace(/^\?/, '') };
  if (g.t === 'none') { S.miss = 1; show('home'); S.miss = 0; }
  if (g.t === 'page') { if (g.v === 'mock' || g.v === 'weak') { S.gs.u = g.v; show('gsat'); } else show(g.v); guard(1); }
  if (g.t === 'unit') { S.gs.u = g.v; show('gsat'); guard(1); }
  if (g.t === 'lec') begin('lec', lecQs([g.id]));
  if (g.t === 'gsat') { S.gs.u = g.u.id; begin('gsat', pickWeak(g.items, g.n, gsState).map(toQ), { title: g.title }); }
  if (g.t === 'drill') begin('drill', pick(g.items, g.n), x);
  if (g.t === 'one') begin('drill', Array.from({ length: g.n }, () => make(byId[g.id])).flat(), x);
  return true;
};
const from = location.search;
if (/[?&]go=/.test(from)) { try { history.replaceState(null, '', location.pathname + location.hash); } catch { /* 略過 */ } }
if (!launch(from)) draw();
