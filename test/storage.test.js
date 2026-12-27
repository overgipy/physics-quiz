// 紀錄：舊格式相容、備份還原、合併、接續練習。
import assert from 'node:assert/strict';
import fs from 'node:fs';
const box = {}; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = String(v); }, removeItem: k => { delete box[k]; } };
const put = o => { for (const k in box) delete box[k]; for (const k in o) box[k] = JSON.stringify(o[k]); };
let v = 0; const open = () => import('../src/engine/storage.js?v=' + ++v), get = k => JSON.parse(box[k]);
const old = { 'lj-lec': { a: { s: 'ok', n: 2 }, b: { s: 'redo', n: 1 } }, 'lj-mas': { K: { r: 3, n: 4, k: 3 } }, 'lj-gsat': { G: 'ok', H: 'redo' }, 'lj-hist': [[1, 14], [2, 5], [2, 5]], 'lj-gsexh': [{ t: '全範圍模擬卷', d: '12/25', n: 10, s: 40, ids: ['G'] }] };
// 舊紀錄直接可用；匯出、清空、匯入後完全相同
put(old); let s = await open(); assert.equal(s.lecState('a'), 'ok'); assert.ok(s.mastered('K')); assert.equal(s.gsState('H'), 'redo');
const file = JSON.stringify(s.dump()); put({}); s = await open(); assert.equal(s.lecState('a'), '');
assert.deepEqual(s.merge(s.parse(file)), { add: 5, upd: 0 }); for (const k in old) assert.deepEqual(get(k), old[k], k);
assert.deepEqual(s.merge(s.parse(file)), { add: 0, upd: 0 }); for (const k in old) assert.deepEqual(get(k), old[k], '重複匯入 ' + k);
// 兩邊各自新做的都保留；同一題以較新為準；沒有時間時留較好的
const T = s.now(), mk = d => JSON.stringify({ app: s.APP, schemaVersion: 1, data: { lec: {}, mas: {}, gsat: {}, gst: {}, ...d } });
put({ 'lj-gsat': { A: 'ok', B: 'redo', C: 'redo', M: 'ok' }, 'lj-gst': { A: T - 100, B: T - 10 }, 'lj-lec': { x: { s: 'ok', n: 1, t: T - 5 } } }); s = await open();
s.merge(s.parse(mk({ gsat: { A: 'redo', B: 'ok', C: 'ok', N: 'ok' }, gst: { A: T - 5, B: T - 900 }, lec: { x: { s: 'redo', n: 9, t: T - 50 }, y: { s: 'ok', n: 1 } } })));
assert.deepEqual(get('lj-gsat'), { A: 'redo', B: 'redo', C: 'ok', M: 'ok', N: 'ok' }); assert.equal(s.lecState('x'), 'ok'); assert.equal(s.lecState('y'), 'ok');
// 壞檔案：丟出說明，紀錄不變
const snap = JSON.stringify(box); for (const bad of ['', '{', '[]', 'null', '{"app":"x"}', '{"app":"lijie-physics-quiz","data":{}}', mk({}).replace(':1,', ':2,')]) assert.throws(() => s.parse(bad), /備份檔/); assert.equal(JSON.stringify(box), snap);
const p = s.parse(mk({ gsat: { '<b>': 'ok', Z: '<i>', __proto__x: 'ok' }, gst: { Z: 1e12 }, 'lj-gsexh': [{ t: '<img src=x>', ids: ['<', 'Q1'] }, 3] })); assert.deepEqual(Object.keys(p.gsat), ['__proto__x']); assert.ok(p.gst.Z <= T + 5); assert.ok(!/[<>]/.test(JSON.stringify(p['lj-gsexh']))); assert.deepEqual(p['lj-gsexh'][0].ids, ['Q1']);
// 接續練習：每一種題型都能重新產生同一題
const { drills, lectures } = await import('../src/data/curriculum.js'), { gsat, toQ } = await import('../src/data/gsat/index.js'), { make } = await import('../src/engine/generator.js'), { blank } = await import('../src/engine/evaluator.js'), { pack, unpack } = await import('../src/engine/resume.js');
const by = Object.fromEntries([...drills, ...lectures].map(x => [x.id, x])), gb = Object.fromEntries(gsat.map(x => [x.id, x])); let n = 0;
for (const [i, it] of [...drills, ...lectures, ...gsat].entries()) { const qs = gb[it.id] === it ? [toQ(it)] : make(it, i * 7919 + 3, i % 3 === 0, i % 2 === 0), r = { title: 't', qs, sel: qs.map(blank), done: qs.map(() => false), i: 0 }, u = unpack(JSON.parse(JSON.stringify(pack(r))), by, gb, toQ); assert.ok(u, it.id); assert.deepEqual(u.qs, qs, it.id); n++; }
// 附圖都有尺寸
const { SIZE } = await import('../src/data/gsat/size.js'), im = fs.readdirSync(new URL('../assets/gsat/', import.meta.url)).filter(f => f.endsWith('.webp')); assert.deepEqual(im.filter(f => !SIZE[f.slice(0, -5)]), []);
console.log(`紀錄備份與接續：${n} 題皆可還原，附圖 ${im.length} 張皆有尺寸`);
