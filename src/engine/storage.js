// localStorage 讀寫。所有紀錄只存在使用者自己的裝置；無法寫入時改放在記憶體，並通知畫面顯示提醒。
const mem = {};
export let broken = false;
const fail = () => { if (!broken) { broken = true; try { dispatchEvent(new Event('lj-nosave')); } catch { /* 測試環境 */ } } };
export const load = (k, d) => { if (k in mem) return mem[k] ?? d; try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); delete mem[k]; } catch { mem[k] = JSON.parse(JSON.stringify(v)); fail(); } };
export const now = () => Math.floor(Date.now() / 1000);
// 物件格式不對（被改壞的紀錄）時當作沒有
const obj = k => { const v = load(k, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
// 講義範例：'' 未作答、redo 待重練、ok 已精熟。t 為最後作答時間（秒），舊紀錄沒有 t
let lec = obj('lj-lec'), mas = obj('lj-mas');
export const lecState = id => lec[id]?.s || '';
export const setLec = (id, ok) => { lec[id] = { s: ok ? 'ok' : 'redo', n: (lec[id]?.n || 0) + 1, t: now() }; save('lj-lec', lec); };
// 變化題熟練度：r 累計答對、n 作答次數、k 連對；連對 3 次為熟練
export const MASTER = 3;
export const masOf = id => mas[id] || { r: 0, n: 0, k: 0 };
export const mastered = id => masOf(id).k >= MASTER;
export const addMas = (id, ok) => { const m = masOf(id); mas[id] = { r: m.r + (ok ? 1 : 0), n: m.n + 1, k: ok ? m.k + 1 : 0, t: now() }; save('lj-mas', mas); };
// 學測專區：'' 未作答、redo 答錯、ok 已答對。時間另存在 lj-gst，原本的格式不變
let gs = obj('lj-gsat'), gt = obj('lj-gst');
export const gsState = id => gs[id] || '';
export const setGs = (id, ok) => { gs[id] = ok ? 'ok' : 'redo'; gt[id] = now(); save('lj-gsat', gs); save('lj-gst', gt); };
// 重置部分題目：kind 為 lec、mas、gsat
export const resetIds = (kind, ids) => { const o = { lec, mas, gsat: gs }[kind]; let k = 0; ids.forEach(id => { if (id in o) { delete o[id]; k++; } if (kind === 'gsat') delete gt[id]; }); kind === 'gsat' ? (save('lj-gsat', gs), save('lj-gst', gt)) : save('lj-' + kind, o); return k; };
export const has = (kind, id) => id in { lec, mas, gsat: gs }[kind];
export const resetAll = () => { lec = {}; mas = {}; gs = {}; gt = {}; ['lj-lec', 'lj-mas', 'lj-hist', 'lj-gsat', 'lj-gst', 'lj-gsexh', 'lj-exhist', 'lj-gsrun', 'lj-run'].forEach(k => { delete mem[k]; try { localStorage.removeItem(k); } catch { /* 略過 */ } }); };

/* ───── 做到一半的練習：每個模式各記一份 ───── */
export const getRun = m => obj('lj-run')[m] || null;
export const setRun = (m, v) => { const o = obj('lj-run'); if (!v && !o[m]) return; if (v) o[m] = v; else delete o[m]; save('lj-run', o); };

/* ───── 備份與還原 ───── */
export const APP = 'lijie-physics-quiz', VER = 1;
const LISTS = { 'lj-hist': 30, 'lj-gsexh': 20, 'lj-exhist': 20 };
export const dump = () => ({ app: APP, schemaVersion: VER, exportedAt: new Date().toISOString(), data: { lec, mas, gsat: gs, gst: gt, ...Object.fromEntries(Object.keys(LISTS).map(k => [k, load(k, [])])) } });
export const tally = d => ({ lec: Object.keys(d.lec).length, mas: Object.keys(d.mas).length, gsat: Object.keys(d.gsat).length });
// 檔案可能來自別人或被改過：只留下格式正確的欄位，文字去掉會影響網頁的符號
const int = x => Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0, txt = x => String(x ?? '').replace(/[<>&"'`]/g, '').slice(0, 60), okId = k => /^[\w.-]{1,24}$/.test(k) && k !== '__proto__';
// 時間不接受未來（裝置時鐘跑掉時，才不會永遠蓋過新紀錄）
const time = x => Math.min(int(x), now());
const at = t => time(t) ? { t: time(t) } : {};
const each = (o, f) => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).filter(([k]) => okId(k)).map(([k, v]) => [k, f(v)]).filter(([, v]) => v));
export const parse = s => {
  let j; try { j = JSON.parse(s); } catch { throw Error('這不是題庫的備份檔，內容無法讀取。'); }
  if (j?.app !== APP || !j.data || typeof j.data !== 'object') throw Error('這不是題庫的備份檔。');
  if (!(j.schemaVersion >= 1)) throw Error('備份檔缺少版本資訊，無法還原。');
  if (j.schemaVersion > VER) throw Error('備份檔來自較新的版本，請先重新整理網頁再試一次。');
  const d = j.data, L = k => (Array.isArray(d[k]) ? d[k] : []).slice(-LISTS[k]), st = v => v === 'ok' || v === 'redo';
  return {
    lec: each(d.lec, v => st(v?.s) && { s: v.s, n: int(v.n), ...at(v.t) }), mas: each(d.mas, v => v && typeof v === 'object' && { r: int(v.r), n: int(v.n), k: int(v.k), ...at(v.t) }),
    gsat: each(d.gsat, v => st(v) && v), gst: each(d.gst, v => time(v)),
    'lj-hist': L('lj-hist').filter(Array.isArray).map(b => b.length > 2 ? [int(b[0]), int(b[1]), time(b[2])] : [int(b[0]), int(b[1])]),
    ...Object.fromEntries(['lj-gsexh', 'lj-exhist'].map(k => [k, L(k).filter(x => x && typeof x === 'object').map(x => ({ t: txt(x.t), d: txt(x.d), n: int(x.n), s: int(x.s), ...(Array.isArray(x.ids) ? { ids: x.ids.filter(i => typeof i === 'string' && okId(i)).slice(0, 80) } : {}), ...(x.at ? { at: time(x.at) } : {}) }))])),
  };
};
// 同一題兩邊都有紀錄：較新的為準；時間相同或都沒有時間（舊紀錄）時，留下進度較好的
const newer = (a, b, good) => (a.t || 0) !== (b.t || 0) ? (b.t || 0) > (a.t || 0) : good(b) > good(a);
const mix = (A, B, good, c) => { for (const [k, b] of Object.entries(B)) { const a = A[k]; if (!a) { A[k] = b; c.add++; } else if (newer(a, b, good)) { A[k] = b; c.upd++; } } };
// 歷次成績：同一筆只留一次；舊成績沒有時間，兩邊相同的以次數較多的一邊為準
const join = (a, b, n) => { const key = x => JSON.stringify(x), left = a.map(key), extra = b.filter(x => { const i = left.indexOf(key(x)); if (i < 0) return true; left.splice(i, 1); return false; }), at = x => (Array.isArray(x) ? x[2] : x.at) || 0; return [...extra.filter(x => !at(x)), ...[...a, ...extra.filter(at)].map((x, i) => [x, i]).sort((p, q) => at(p[0]) - at(q[0]) || p[1] - q[1]).map(p => p[0])].slice(-n); };
export const merge = d => {
  const c = { add: 0, upd: 0 }, G = Object.fromEntries(Object.entries(gs).map(([k, s]) => [k, { s, t: gt[k] || 0 }])), H = Object.fromEntries(Object.entries(d.gsat).map(([k, s]) => [k, { s, t: d.gst[k] || 0 }])), ok = x => x.s === 'ok' ? 1 : 0;
  mix(lec, d.lec, ok, c); mix(mas, d.mas, x => x.k * 1e4 + x.n, c); mix(G, H, ok, c);
  gs = Object.fromEntries(Object.entries(G).map(([k, x]) => [k, x.s])); gt = Object.fromEntries(Object.entries(G).filter(([, x]) => x.t).map(([k, x]) => [k, x.t]));
  save('lj-lec', lec); save('lj-mas', mas); save('lj-gsat', gs); save('lj-gst', gt); Object.keys(LISTS).forEach(k => save(k, join(load(k, []), d[k], LISTS[k])));
  return c;
};
