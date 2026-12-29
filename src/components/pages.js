// 首頁與三個模式的選單頁。
import { lectureUnits, drillUnits, lectures, drills } from '../data/curriculum.js';
import { exams, examOn } from '../data/exams/index.js';
import { MIX } from '../engine/paper.js';
import { gsState, lecState, mastered, load, MASTER, getRun, dump, tally, has } from '../engine/storage.js';
import { btn, LV, esc } from './quiz.js';
import { gsat, gsatUnits } from '../data/gsat/index.js';
import { CHANNEL } from '../data/links.js';
import { codes } from '../engine/deeplink.js';
export const TY = ['觀念', '計算', '圖表', '實驗', '題組'];
const meter = (a, b) => `<div class="meter" role="img" aria-label="完成 ${a}，共 ${b}"><i style="width:${b ? a / b * 100 : 0}%"></i></div>`;
const cnt = (l, f) => l.filter(f).length, okL = x => lecState(x.id) === 'ok', okM = x => mastered(x.id);
const mode = (v, no, t, d, a, b, w) => `<button class="mode" data-a="go" data-v="${v}"><b class="no">${no}</b><span><strong>${t}</strong><small>${d}</small>${b ? meter(a, b) + `<small class="num">${w} ${a} / ${b}</small>` : ''}</span></button>`;

// 做到一半的練習
export const RT = { lec: '講義範例重練', drill: '變化題反覆訓練', gsat: '學測物理專區' };
export const resumeBox = (ms, mock) => { const l = ms.map(m => [m, getRun(m)]).filter(x => x[1]), k = mock && load('lj-gsrun', null); return l.length || k ? `<section class="f rs"><h2>上次做到一半</h2>${l.map(([m, v]) => `<div class="rsi"><p>${RT[m]}<small>${v.t ? esc(v.t) + '・' : ''}已答 ${+v.a} / ${+v.n} 題</small></p>${btn('rsgo', m, '接續', undefined, 'pri')}${btn('rsdrop', m, '不用了')}</div>`).join('')}${k ? `<div class="rsi"><p>學測模擬卷<small>${esc(k.t)}・已答 ${+k.a} / ${k.ids.length} 題，尚未交卷</small></p>${btn('mkres', '', '接續', undefined, 'pri')}${btn('mkdrop', '', '不用了')}</div>` : ''}</section>` : ''; };
// App 內建瀏覽器：紀錄和一般瀏覽器分開，而且容易被清掉
export const inApp = (ua = navigator.userAgent) => /\bLine\//i.test(ua) ? 'LINE' : /Instagram/.test(ua) ? 'Instagram' : /FBAN|FBAV|FB_IAB/.test(ua) ? 'Facebook' : /MicroMessenger/.test(ua) ? '微信' : '';
const tip = () => { const a = inApp(); return a && !load('lj-tip', 0) ? `<section class="tip" role="note"><p><b>你正在 ${a} 裡面開啟題庫。</b>建議改用 Safari 或 Chrome 開啟，練習紀錄才不容易消失。可以從 ${a} 的選單選擇「用瀏覽器開啟」。</p><div class="row">${a === 'LINE' ? '<a class="bt" href="?openExternalBrowser=1">改用瀏覽器開啟</a>' : ''}${btn('tipx', '', '知道了')}</div></section>` : ''; };
// 可重置的單元：只列出有紀錄的
export const RS = { lec: ['講義範例', lectureUnits], mas: ['變化題', drillUnits], gsat: ['學測專區', gsatUnits] };
const resets = () => { const g = Object.entries(RS).map(([k, [t, U]]) => { const l = U.map(u => [u, cnt(u.items, x => has(k, x.id))]).filter(x => x[1]); return l.length ? `<h3 class="bkh">${t}</h3><ul class="ex flat">${l.map(([u, c]) => `<li><span>${u.title}<small>${u.book ? u.book + '・' : ''}已有 ${c} 題的紀錄</small></span>${btn('rs1', k + '|' + u.id, '重置')}</li>`).join('')}</ul>` : ''; }).join('');
  return `<section class="f"><h2>重新開始</h2><p class="dim">想從頭刷題時使用。重置後無法復原，建議先在上面下載一份備份。</p>${g || '<p style="margin-top:10px">目前還沒有作答紀錄。</p>'}<div class="row after">${btn('rsall', '', '清空全部紀錄', undefined, 'dan')}</div></section>`; };
// 給老師：影片說明欄用的直達連結
const links = () => `<section class="f"><h2>給老師：影片用的直達連結</h2><p class="dim">按一下就複製，貼到影片說明欄或置頂留言。學生點開會直接練 5 題。單一題型的連結在審題模式裡複製。</p>${[['變化題', codes(drillUnits).map(c => [c.code, c.sec, c.unit])], ['學測專區', gsatUnits.flatMap(u => u.id === 'gs8' ? [[u.id, '整個單元', u]] : u.secs.map((s, i) => [`${u.id}.${i + 1}`, s, u]))]].map(([t, l]) => `<h3 class="bkh">${t}</h3>${[...new Set(l.map(x => x[2]))].map(u => `<details class="un"><summary><span>${u.title}</span></summary><div class="secs">${l.filter(x => x[2] === u).map(([c, s]) => btn('cplink', c + '|5', `<span>${s}</span><span class="dim num">?go=${c}</span>`)).join('')}</div></details>`).join('')}`).join('')}<p id="msg" class="dim" role="status"></p></section>`;
export const backup = S => { const t = tally(dump().data), m = S.bk || {}; return `<div class="hd"><h1>備份、還原與重置</h1><p class="dim">練習紀錄保存在這台裝置的瀏覽器裡。換手機、換瀏覽器或清除瀏覽資料之前，先存一份備份。</p></div>
  <section class="f"><h2>目前的紀錄</h2><p class="num">講義範例 ${t.lec} 個、變化題 ${t.mas} 種、學測專區 ${t.gsat} 題</p></section>
  <section class="f"><h2>備份</h2><div class="row">${btn('bkdl', '', '下載備份檔', undefined, 'pri')}${S.share ? btn('bkshare', '', '分享到其他 App') : ''}${btn('bkcopy', '', '複製備份文字')}</div><div id="bkout" hidden><textarea id="bktext" class="bkt" readonly aria-label="備份文字"></textarea></div><p class="dim" style="margin-top:10px">檔案裡只有題號、對錯和時間，沒有姓名或個人資料。</p></section>
  <section class="f"><h2>還原</h2><label class="bt" for="bkfile">選擇備份檔</label><input type="file" id="bkfile" class="vh" accept=".json,.txt,application/json,text/plain"><label for="bkin" style="display:block;margin-top:16px">或貼上備份文字</label><textarea id="bkin" class="bkt" autocomplete="off" spellcheck="false"></textarea><div class="row">${btn('bkpaste', '', '用貼上的文字還原')}</div><p class="dim" style="margin-top:10px">備份會和這台裝置的紀錄合併。同一題兩邊都做過時，以比較新的那次為準，不會清掉現有的紀錄。</p></section>
  ${resets()}
  <p id="msg" role="status" class="${m.bad ? 'bad' : 'good'}">${m.t ? esc(m.t) : ''}</p>`; };

export const home = S => `${tip()}${S?.miss ? '<section class="tip" role="status"><p><b>找不到這個連結指定的練習。</b>可能是網址不完整，請從下面選擇要練的單元。</p></section>' : ''}<nav class="sites" aria-label="李捷物理的其他網站"><a href="https://overgipy.github.io/">首頁</a><a href="https://overgipy.github.io/GP-Physics/">物理實驗室</a><a class="yt" href="${CHANNEL}" target="_blank" rel="noopener">▶ YouTube</a></nav><div class="hd"><h1>李捷物理題庫</h1><p class="dim">先把上課範例重做一遍，再用變化題練熟${examOn() ? '，最後計時測驗' : ''}。</p></div>
  ${resumeBox(['lec', 'drill', 'gsat'], 1)}
  <nav class="modes">
  ${mode('lec', 1, '講義範例重練', '重做上課講義的範例，答錯會換數字再練', cnt(lectures, okL), lectures.length, '已精熟')}
  ${mode('drill', 2, '變化題反覆訓練', '題型不變、數字每次不同，練到連對三次', cnt(drills, okM), drills.length, '已熟練')}
  ${mode('gsat', 3, '學測物理專區', '依學測範圍分八個單元，含講義題、學測考題與諾貝爾獎時事題組', cnt(gsat, x => gsState(x.id) === 'ok'), gsat.length, '已答對')}
  ${examOn() ? mode('exam', 4, '模考與專題', '自選單元組卷，交卷後才看成績與解析，可限時', 0, 0) : ''}
  </nav>
  <div class="row after">${btn('go', 'backup', '備份、還原與重置紀錄')}</div>
  <p class="dim foot">作答紀錄只存在這台裝置的瀏覽器，換手機或清除瀏覽資料前請先備份。重力加速度取 10 m/s²，題目另有標示時依題目。</p>
  ${location.hash === '#review' ? `<section class="f"><h2>給老師：審題模式</h2><p class="dim">逐題檢視題目、選項說明與解析，並標記通過或待修改。</p><div class="row" style="margin-top:12px">${btn('review', 'lec', `審講義範例（${lectures.length}）`)}${btn('review', 'pr', `審練習改編題（${drills.filter(x => x.ref).length}）`)}${btn('review', 'drill', `審全部變化題（${drills.length}）`)}${btn('review', 'gs', `審學測專區（${gsat.length}）`)}</div></section>${links()}` : ''}
  <footer>© ${new Date().getFullYear()} 李捷物理　<a href="${CHANNEL}" target="_blank" rel="noopener">李捷物理 YouTube 頻道</a></footer>`;

const ST = { '': ['未作答', ''], redo: ['待重練', 'redo'], ok: ['已精熟', 'ok'] };
export const lecture = S => {
  const u = lectureUnits.find(x => x.id === S.unit) || lectureUnits[0];
  return `<div class="hd"><h1>講義範例重練</h1><p class="dim">第一次用講義原題。答錯會標成「待重練」，下次換數字，答對才算「已精熟」。</p></div>
  ${resumeBox(['lec'])}
  <div class="row bk">${[...new Set(lectureUnits.map(x => x.book))].map(b => btn('bk', b, b, b === u.book)).join('')}</div>
  <div class="tabs ${lectureUnits.filter(x => x.book === u.book).length < 3 ? 'two' : ''}">${lectureUnits.filter(x => x.book === u.book).map(x => btn('unit', x.id, `${x.title}<small>已精熟 ${cnt(x.items, okL)}/${x.items.length}</small>`, x === u)).join('')}</div>
  ${u.secs.map(s => { const l = u.items.filter(x => x.sec === s), a = cnt(l, okL), rest = l.length - a, id = l[0].id, open = S.open === undefined ? s === u.secs.find(z => u.items.some(x => x.sec === z && !okL(x))) : S.open.includes(id); return `<details class="sec" data-sec="${id}" ${open ? 'open' : ''}><summary><span>${s}</span><span class="num">${a}/${l.length}</span></summary>${meter(a, l.length)}
    ${rest ? btn('lecrun', id, `依序作答未精熟的 ${rest} 個範例`, undefined, 'go slim') : '<p class="dim">這一節的範例都已精熟。</p>'}
    <ul class="ex">${l.map(x => { const [t, c] = ST[lecState(x.id)]; return `<li><button data-a="lecone" data-v="${x.id}"><span><b>${x.src.split(' ').slice(1).join(' ')}</b>　${x.name}</span><em class="${c}">${t}</em></button></li>`; }).join('')}</ul></details>`; }).join('')}
  ${u.items.some(x => has('lec', x.id)) ? `<div class="row after">${btn('rs1', 'lec|' + u.id, '重置這個單元')}</div>` : ''}`;
};

export const drillPool = set => drills.filter(x => set.lv.includes(x.lv) && set.ty.includes(x.type) && set.sec.includes(x.sec) && !(set.weak && mastered(x.id)));
export const drill = S => {
  const s = S.set, p = drillPool(s), hist = load('lj-hist', []);
  return `<div class="hd"><h1>變化題反覆訓練</h1><p class="dim">同一題型連對 ${MASTER} 次算熟練，答錯就重新累計。</p></div>
  ${resumeBox(['drill'])}
  <section class="f"><h2>單元</h2><div class="row">${btn('allsec', 1, '全選')}${btn('allsec', 0, '全部取消')}</div>
  ${[...new Set(drillUnits.map(u => u.book))].map(b => `<h3 class="bkh">${b}</h3>${drillUnits.filter(u => u.book === b).map(u => { const k = cnt(u.secs, x => s.sec.includes(x)), open = (S.uo || []).includes(u.id); return `<details class="un" data-u="${u.id}" ${open ? 'open' : ''}><summary><span>${u.title}</span><span class="num ${k ? 'on' : ''}">${k ? `已選 ${k}/${u.secs.length}` : '未選'}</span></summary><div class="secs">${btn('onlyu', u.id, `只練「${u.title}」`)}${u.secs.map(x => { const l = u.items.filter(t => t.sec === x); return btn('sec', x, `<span>${x}</span><span class="dim num">熟練 ${cnt(l, okM)}/${l.length}</span>`, s.sec.includes(x)); }).join('')}</div></details>`; }).join('')}`).join('')}</section>
  <section class="f"><h2>題目類型</h2><div class="row">${TY.map(x => btn('ty', x, x, s.ty.includes(x))).join('')}</div></section>
  <section class="f"><h2>難度</h2><div class="row">${[1, 2].map(x => btn('lv', x, LV[x], s.lv.includes(x))).join('')}</div></section>
  <section class="f"><h2>範圍</h2><div class="row">${btn('weak', 0, '全部題型', !s.weak)}${btn('weak', 1, '只練還沒熟練的', !!s.weak)}</div></section>
  <section class="f"><h2>題數</h2><div class="row">${[5, 10, 20, 40].map(x => btn('n', x, x + ' 題', s.n === x)).join('')}</div></section>
  <div class="stick"><button class="go" data-a="start" ${p.length ? '' : 'disabled'}>${p.length ? `開始作答 ${s.n} 題` : '這個組合沒有題目，請多選一項'}</button></div>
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
