// 算式檢查器：把詳解文字裡的「算式＝數值」實際算一遍，供 steps.test.js 使用
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };
const UN = '(?:mJ|C/kg|fm|keV|nC|pC|μA|mΩ|kWh|戶|Bq/kg|Bq|MW|kgw·m|kgw/cm|gw/cm²|gw/cm³|gw/cm|kgw|gw|cmHg|mmHg|公斤重|公克重|kg·m²/s²|kg·m²/s|kg·m/s²|kg·m/s|kg/m³|g/cm³|N·m²/C²|N·m²/kg²|N·m|N·s|N/cm|N/m²|N/m|N/C|V/m|km/h|km/s|cm/s²|cm/s|cm²|cm³|m/s²|m/s|m²|m³|rad/s²|rad/s|J/s|J/K|J/kg|eV·nm|MeV|keV|eV|mm|cm|nm|μm|km|公尺/秒|公尺|公分|公升|公斤|公克|公噸|牛頓|焦耳|瓦特|瓦|伏特|安培|歐姆|庫侖|度|秒|包|分鐘|分|小時|天|年|倍|AU|個|次|atm|Pa|Hz|kW|W|kJ|J|N|kg|mA|mV|μC|μF|mT|Wb|T|V|A|Ω|C|K|m|g|s|L|M|mol|rad|%|°C|莫耳|顆|條|圈|格|節|段)';
export const strip = s => String(s ?? '').replace(/<sup>(.*?)<\/sup>/g, '^($1)').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ');
// 單一算式求值；含未知符號時回傳 undefined
export const val = (t, env = {}) => {
  let s = t.trim().replace(/（(?=[^（）]*[\u4e00-\u9fff])[^（）]*$/, '').trim().replace(/（[^（）]*[A-Za-z\u4e00-\u9fffμ％][^（）]*）\s*$/, m => /sin|cos|tan/.test(m) ? m : '').trim().replace(new RegExp('([\\d)⁰¹²³⁴⁵⁶⁷⁸⁹])\\s+' + UN + '\\s*$'), '$1').replace(/[−－–]/g, '-').replace(/＋/g, '+').replace(/[×·✕]/g, '*').replace(/÷/g, '/').replace(/（/g, '(').replace(/）/g, ')').replace(/\[/g, '(').replace(/\]/g, ')').replace(/½/g, '(1/2)').replace(/¼/g, '(1/4)').replace(/⅓/g, '(1/3)').replace(/⅔/g, '(2/3)').replace(/[°度]/g, '°');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^(' + [...m].map(c => SUP[c]).join('') + ')').replace(/(\d),(\d{3})/g, '$1$2').replace(/≒|≈/g, '');
  for (const [k, x] of Object.entries(env)) s = s.replace(new RegExp(`(^|[^A-Za-zα-ω₀-₉′\\u4e00-\\u9fff])${k}(?![A-Za-zα-ω₀-₉′甲乙\\u4e00-\\u9fff])`, 'g'), `$1(${x})`).replace(new RegExp(`(^|[^A-Za-zα-ω₀-₉′\\u4e00-\\u9fff])${k}(?![A-Za-zα-ω₀-₉′甲乙\\u4e00-\\u9fff])`, 'g'), `$1(${x})`);
  s = s.replace(new RegExp('([\\d)])\\s+' + UN + '(?:\\^\\(-?\\d\\))?(?![A-Za-z])', 'g'), '$1').replace(new RegExp('([\\d)])' + UN + '\\s*$'), '$1');
  const tk = s.match(/\d+(?:\.\d+)?|sin|cos|tan|√|π|°|[-+*/^()]|\S/g); if (!tk) return; let i = 0; const er = () => { throw 0; };
  const add = () => { let a = mul(); while (tk[i] === '+' || tk[i] === '-') a = tk[i++] === '+' ? a + mul() : a - mul(); return a; };
  const st = () => i < tk.length && /^(\d|sin|cos|tan|√|π|\()/.test(tk[i]);
  const mul = () => { let a = un(); for (;;) { if (tk[i] === '*') { i++; a *= un(); } else if (tk[i] === '/') { i++; let b = un(); while (st() && !/^\d/.test(tk[i])) b *= un(); a /= b; } else if (st()) a *= un(); else return a; } };
  const un = () => tk[i] === '-' ? (i++, -un()) : tk[i] === '+' ? (i++, un()) : pw();
  const pw = () => { let a = at(); while (tk[i] === '^') { i++; a = a ** at(); } return a; };
  const deg = () => { if (/^\^/.test(tk[i])) { i++; const p = at(); return [at(), p]; } const x = at(); return [x, 1]; };
  const at = () => { const c = tk[i++]; if (c === undefined) er(); if (/^\d/.test(c)) return tk[i] === '°' ? (i++, +c * Math.PI / 180) : +c; if (c === 'π') return Math.PI; if (c === '√') return Math.sqrt(at());
    if (c === '(') { const a = add(); if (tk[i++] !== ')') er(); if (tk[i] === '°') { i++; return a * Math.PI / 180; } return a; }
    if (/sin|cos|tan/.test(c)) { const [x, p] = deg(); return Math[c](x) ** p; } er(); };
  try { const a = add(); return i === tk.length && Number.isFinite(a) ? a : undefined; } catch { return undefined; }
};
const T37 = { sin37: .6, cos37: .8, tan37: .75, sin53: .8, cos53: .6, tan53: 4 / 3 };
const exact = t => (/sin|cos|tan/.test(t) ? t : t.replace(/°(?!C)/g, '')).replace(/(sin|cos|tan)(²?)(37|53)°/g, (_, f, p, d) => `(${T37[f + d]})${p}`);
// 把一行拆成等式鏈
// 去掉算式前面的中文說明（取最後一個中文字之後）
const tail = x => { const k = x.match(/^.*[\u4e00-\u9fff](?=[^\u4e00-\u9fff]*$)/); return k ? x.slice(k[0].length).trim() : x; };
const head = x => { const k = x.search(/[\u4e00-\u9fff]/); return k > 0 ? x.slice(0, k).trim() : x; };
export const chains = line => strip(line).split(/[，。；：、→？＜＞≤≥]|\s或\s|所以|因此|即|解得|得到|得(?=\s*[A-Za-zα-ωΔ])/).map(c => c.split(/＝|≒|≈|=/).map(x => x.trim())).filter(c => c.length > 1);
const dec = t => (t.match(/\d+\.(\d+)/) || [, ''])[1].length;
export const same = (a, b, d) => Math.abs(a - b) <= Math.max(.012 * Math.max(Math.abs(a), Math.abs(b)), .51 * 10 ** -d, 1e-9);
// 回傳 { bad:[不成立的等式], got:[有算式支持的數值] }
export const audit = lines => {
  const bad = [], got = [], env = {};
  const all = lines.flatMap(chains);
  for (const c of all) { const m = c[0].match(/^[^\d＋－−×/√(]*?([A-Za-zα-ωΔ][A-Za-zα-ω₀-₉′甲乙]*)$/); if (m && c.length > 1) { const v = val(exact(c[c.length - 1]), {}); if (v !== undefined) env[m[1]] = v; } }
  for (const c of all) {
    const p = c.map((x, i) => val(exact(x)) ?? (i === c.length - 1 ? val(exact(head(x))) : undefined) ?? val(exact(tail(x)))), q = c.map((x, i) => p[i] ?? val(exact(x), env));
    for (let i = 1; i < c.length; i++) for (let j = i - 1; j >= 0; j--) if (p[i] !== undefined && p[j] !== undefined) { const ok = same(p[i], p[j], Math.min(...[dec(c[i]), dec(c[j])].filter(x => x >= 0))) ; if (!ok) bad.push(c[j] + '＝' + c[i] + '（' + p[j] + '）'); else if (/[×/＋√²³÷½]|\d\s*[－−]|sin|cos|tan|π/.test(c[j])) got.push(p[i]); break; }
    if (c.some((x, i) => p[i] === undefined && q[i] !== undefined) && c.every((x, i) => q[i] !== undefined || i === 0) ) { const a = q.filter(x => x !== undefined); if (a.length > 1 && same(a[0], a[1], 1) && /\d/.test(c.join(''))) for (const [k, x] of Object.entries(env)) if (c.some(y => y.includes(k))) got.push(x); }
  }
  return { bad, got, env };
};
