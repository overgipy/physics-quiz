// node test/export.js [輸出資料夾]：產生兩份審題稿
import fs from 'fs'; import { lectures, drills } from '../src/data/curriculum.js'; import { reviewMd } from '../src/engine/exportReviewMd.js';
const d = process.argv[2] || '.';
for (const [f, t, l, b] of [['審題稿_講義範例', '講義範例（第四、五章）', lectures, true], ['審題稿_變化題', '變化題〈牛頓運動定律及應用〉', drills, false]]) { const o = reviewMd(t, l, b); fs.writeFileSync(`${d}/${f}.md`, o); console.log(f, l.length, o.length, '殘留標記', /undefined|NaN|<\w|null|\$|\\frac/.test(o)); }
const pr = drills.filter(x => x.ref), o = reviewMd('變化題〈講義第四、五章練習改編〉', pr, false); fs.writeFileSync(`${d}/審題稿_練習改編.md`, o); console.log('審題稿_練習改編', pr.length, o.length, '殘留標記', /undefined|NaN|<\w|null|\$|\\frac/.test(o));
