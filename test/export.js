// node test/export.js [輸出資料夾]：產生兩份審題稿
import fs from 'fs'; import { lectures, drills } from '../src/data/curriculum.js'; import { reviewMd } from '../src/engine/exportReviewMd.js';
const d = process.argv[2] || '.';
for (const [f, t, l, b] of [['審題稿_講義範例', '講義範例', lectures, true], ['審題稿_變化題', '變化題', drills, false]]) { const o = reviewMd(t, l, b); fs.writeFileSync(`${d}/${f}.md`, o); console.log(f, l.length, o.length, '殘留標記', /undefined|NaN|<\w|null|\$|\\frac/.test(o)); }
const pr = drills.filter(x => x.ref), o = reviewMd('變化題〈講義練習改編〉', pr, false); fs.writeFileSync(`${d}/審題稿_練習改編.md`, o); console.log('審題稿_練習改編', pr.length, o.length, '殘留標記', /undefined|NaN|<\w|null|\$|\\frac/.test(o));

const isNew = x => /^(6-|[HJK]\d)/.test(x.id) || (/^D/.test(x.id) && +x.id.slice(1) >= 27) || (/^E/.test(x.id) && +x.id.slice(1) >= 36);
fs.writeFileSync(`${d}/審題稿_萬有引力範例.md`, reviewMd('講義範例〈萬有引力〉', lectures.filter(isNew), true)); fs.writeFileSync(`${d}/審題稿_萬有引力與週期運動擴充變化題.md`, reviewMd('變化題〈萬有引力與週期運動擴充〉', drills.filter(isNew), false));
const mo = x => /^1-|^[PQRS]\d/.test(x.id); fs.writeFileSync(`${d}/審題稿_動量守恆範例.md`, reviewMd('講義範例〈選修物理 II 動量守恆〉', lectures.filter(mo), true)); fs.writeFileSync(`${d}/審題稿_動量守恆變化題.md`, reviewMd('變化題〈選修物理 II 動量守恆〉', drills.filter(mo), false));
const en = x => /^7-|^[TUWXYZL]\d/.test(x.id); fs.writeFileSync(`${d}/審題稿_功與能量範例.md`, reviewMd('講義範例〈選修物理 II 功與能量〉', lectures.filter(en), true)); fs.writeFileSync(`${d}/審題稿_功與能量變化題.md`, reviewMd('變化題〈選修物理 II 功與能量〉', drills.filter(en), false));
const co = x => /^8-|^[MNO]\d/.test(x.id), ga = x => /^9-|^[FIV]\d/.test(x.id);
for (const [k, f] of [['碰撞', co], ['氣體', ga]]) { fs.writeFileSync(`${d}/審題稿_${k}範例.md`, reviewMd(`講義範例〈選修物理 II ${k}〉`, lectures.filter(f), true)); fs.writeFileSync(`${d}/審題稿_${k}變化題.md`, reviewMd(`變化題〈選修物理 II ${k}〉`, drills.filter(f), false)); }
// 之後新增的單元：每章各出一份範例、一份變化題
import { lectureUnits, drillUnits } from '../src/data/curriculum.js';
for (const u of lectureUnits.filter(u => /^[a-z]\d/.test(u.items[0].id))) fs.writeFileSync(`${d}/審題稿_${u.title}範例.md`, reviewMd(`講義範例〈${u.book} ${u.title}〉`, u.items, true));
for (const u of drillUnits.filter(u => /^[A-Z]{2}\d/.test(u.items[0].id))) fs.writeFileSync(`${d}/審題稿_${u.title}變化題.md`, reviewMd(`變化題〈${u.book} ${u.title}〉`, u.items, false));
