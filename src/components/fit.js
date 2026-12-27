// 插圖的可視範圍：文字若超出畫布（例如最右邊的力 F、最下面的重量），自動放大範圍，避免被切掉。
export const fit = (w, h, s) => {
  let x0 = 0, y0 = 0, x1 = w, y1 = h;
  for (const [, x, y, rest, t] of s.matchAll(/<text x="(-?[\d.]+)" y="(-?[\d.]+)"([^>]*)>(.*?)<\/text>/g)) {
    const W = [...t.replace(/<[^>]+>/g, '').trim()].reduce((a, c) => a + (c > '\u2e80' ? 14 : 8.4), 0), k = /anchor="end"/.test(rest) ? 1 : /anchor="start"/.test(rest) ? 0 : .5, l = x - W * k; if (!W) continue;
    if (l < -1) x0 = Math.min(x0, l - 4); if (l + W > w + 1) x1 = Math.max(x1, l + W + 4);
    if (y - 11 < -1) y0 = Math.min(y0, y - 15); if (+y + 3 > h + 1) y1 = Math.max(y1, +y + 8);
  }
  return [x0, y0, x1 - x0, y1 - y0].map(v => +v.toFixed(1)).join(' ');
};
