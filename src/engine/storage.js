// localStorage 讀寫。所有紀錄只存在使用者自己的裝置；無法寫入時安靜略過。
export const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 私密瀏覽或空間不足 */ } };
// 講義範例：'' 未作答、redo 待重練、ok 已精熟
let lec = load('lj-lec', {}), mas = load('lj-mas', {});
export const lecState = id => lec[id]?.s || '';
export const setLec = (id, ok) => { lec[id] = { s: ok ? 'ok' : 'redo', n: (lec[id]?.n || 0) + 1 }; save('lj-lec', lec); };
// 變化題熟練度：r 累計答對、n 作答次數、k 連對；連對 3 次為熟練
export const MASTER = 3;
export const masOf = id => mas[id] || { r: 0, n: 0, k: 0 };
export const mastered = id => masOf(id).k >= MASTER;
export const addMas = (id, ok) => { const m = masOf(id); mas[id] = { r: m.r + (ok ? 1 : 0), n: m.n + 1, k: ok ? m.k + 1 : 0 }; save('lj-mas', mas); };
// 學測專區：'' 未作答、redo 答錯、ok 已答對
let gs = load('lj-gsat', {});
export const gsState = id => gs[id] || '';
export const setGs = (id, ok) => { gs[id] = ok ? 'ok' : 'redo'; save('lj-gsat', gs); };
export const resetAll = () => { lec = {}; mas = {}; gs = {}; ['lj-lec', 'lj-mas', 'lj-hist', 'lj-gsat', 'lj-gsexh', 'lj-gsrun'].forEach(k => { try { localStorage.removeItem(k); } catch { /* 略過 */ } }); };
