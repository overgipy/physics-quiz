// 匯出審題稿：每型一例，圖改為文字描述。瀏覽器與 node（test/export.js）共用。
import { make, KIND, fx } from './generator.js';
import { rank } from './evaluator.js';
import { working } from '../data/steps/index.js';
const LV = { 1: '基礎', 2: '進階' }, L = 'ABCDEFGHIJKLM';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', plain = s => s.replace(/<sup>(.*?)<\/sup>/g, (_, x) => /^[\d−]+$/.test(x) ? [...x].map(c => c === '−' ? '⁻' : SUP[c]).join('') : `^(${x})`).replace(/<sub>(.*?)<\/sub>/g, '_$1');
const tb = s => s.replace(/<table>.*?<\/table>/g, t => '\n\n' + [...t.matchAll(/<tr>(.*?)<\/tr>/g)].map((m, i) => { const x = [...m[1].matchAll(/<t[hd]>(.*?)<\/t[hd]>/g)].map(y => y[1]); return `| ${x.join(' | ')} |` + (i ? '' : '\n|' + x.map(() => ' --- |').join('')); }).join('\n') + '\n\n').replace(/<\/?b>/g, '**').replace(/<sub>(.*?)<\/sub>/g, '_$1');
// 圖的文字描述，並附上圖中所有文字標示（座標數值、名稱等），供看不到圖的審題者核對
const alt = s => { const a = (s || '').match(/aria-label="([^"]*)/)?.[1]; if (!a) return a; const l = [...new Set([...s.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim()).filter(Boolean))]; return a.replace(/[。；，]$/, '') + (l.length ? `。圖中文字標示：${l.join('、')}` : ''); };
const figTb = s => tb([...(s || '').matchAll(/<table>.*?<\/table>/g)].map(m => m[0]).join(''));   // 附圖中的表格
const one = q => {
  const fig = q.part ? q.pfig || (q.stem ? '' : q.fig) : q.fig; let f = alt(fig), o = '';
  if (q.id === 'C2') f = `由左到右三個木塊為 ${q.v.m.join(' kg、')} kg，左邊兩塊之間的繩張力為 T₁，右邊兩塊之間為 T₂，拉力作用在最右側木塊`;
  if (q.id === 'E1') f = '小球在圓的最右側，逆時針運動。甲：圖中向上（切線）；乙：向右（沿半徑向外）；丙：右上方 45°；丁：向下（切線）';
  o += `\n${q.part ? `**第 ${q.part} 小題**　` : ''}【${KIND[q.kind]}】${tb(q.q)}\n` + (f ? `\n（圖：${f}）\n` : '') + figTb(fig) + '\n';
  if (q.kind === 'fill') o += `正解：${fx(q.ans, q.dp)} ${q.u}\n\n` + q.miss.map(m => `- 常見錯誤 ${fx(m[0], q.dp)}：${m[1]}`).join('\n') + '\n';
  else if (q.kind === 'order') o += q.opts.map((x, i) => `- ${L[i]}. ${x.t}`).join('\n') + `\n\n正解順序：${rank(q).map(i => L[i]).join('→')}\n`;
  else o += q.opts.map((x, i) => `- ${q.kind === 'step' ? '步驟 ' + (i + 1) : L[i]}. ${q.kind === 'pic' ? '（圖形：' + alt(x.t) + '）' : tb(x.t).trim()}${x.ok ? '　【正解】' : ''}${x.why ? '　說明：' + x.why : ''}`).join('\n') + '\n';
  const w = working(q); return o + `\n原理：${tb(q.why[0])}\n\n${w.t}：${w.l.length > 1 ? '\n\n' + w.l.map((x, i) => `${i + 1}. ${tb(x)}`).join('\n') : tb(w.l[0])}\n`;
};
export const reviewMd = (title, items, lecture) => {
  let o = `# 李捷物理題庫 審題稿：${title}

## 給審題 AI 的指示

你是台灣高中物理科的審題老師，熟悉 108 課綱選修物理與學測、分科測驗。以下共 ${items.length} 個${lecture ? '講義範例，每個先列「講義原題」，再附一組「換數字重練」的例子' : '題型，各附一個例題'}，數字由程式隨機產生。重力加速度取 10 m/s²（題目另有標示時依題目），圖以文字描述，只是摘要，並列出圖中的文字標示；網站上都有完整附圖。若只是因為看不到圖而無法確認，請列為「需看圖」，不要列為待修改。請先自行解題，再與標示的正解比對，逐題檢查：

1. 正解是否正確；單選題是否只有一個正確選項；多選題與受力圖的每個選項判斷是否正確。
2. 題幹條件是否充足、有無歧義，數值是否合理。
3. 每個錯誤選項（或常見錯誤答案）的說明是否正確。
4. 「找錯誤」題：標示的步驟是否確實是最早出錯的一步。
5. 原理與計算過程是否正確、完整，學生能不能看懂每個數字怎麼來，用語是否符合台灣高中課本，難度是否恰當。

請只列出需要修改的題型，沒有問題的列在最後一行。不確定的請註明「不確定」，不要硬找問題。每題依下列格式回覆：

題號 題型名稱：待修改。問題：……。建議改成：……
`, sec = '';
  for (const it of items) {
    if (it.sec !== sec) { sec = it.sec; o += `\n## ${sec}\n`; }
    o += `\n### ${it.id} ${it.name}（${lecture ? it.type : `${it.type}・${LV[it.lv]}${it.ref ? `・改編自講義 ${it.ref}` : ''}`}）\n`;
    for (const first of lecture ? [true, false] : [false]) {
      const qs = make(it, 20261223, false, first);
      if (lecture) o += `\n#### ${first ? '講義原題' : '換數字重練'}\n`;
      if (qs[0].stem) o += `\n**題幹**　${tb(qs[0].stem)}\n` + (qs[0].fig ? `\n（圖：${alt(qs[0].fig)}）\n` : '') + figTb(qs[0].fig);
      o += qs.map(one).join('');
    }
  }
  return plain(o);
};
