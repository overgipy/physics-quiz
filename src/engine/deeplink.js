// 網址直達。用法：網址加 ?go=代碼，可再加 &n=題數。純函式，流程在 App.js。
//   phy1-newton 整個變化題單元　B 變化題的一個主題（該主題第一題的英文代號，可用逗號併列：KF,KG）
//   B12 單一題型換數字連練　4-2-8 講義範例　gs3 學測單元頁　gs3.2 學測單元的第 2 個主題
//   lec、drill、gsat、mock、weak 各功能的首頁
export const BASE = 'https://overgipy.github.io/physics-quiz/';
const lead = id => id.replace(/\d+$/, '');
export const codes = units => units.flatMap(u => u.secs.map(s => ({ code: lead(u.items.find(x => x.sec === s).id), sec: s, unit: u })));
const clamp = (n, d) => { n = Math.floor(+n); return n >= 1 && n <= 40 ? n : d; };
export const parseGo = (search, { drillUnits, lectures, drills, gsatUnits }) => {
  const p = new URLSearchParams(search), go = (p.get('go') || '').trim(), n = p.get('n'); if (!go) return null;
  if (['lec', 'drill', 'gsat', 'mock', 'weak'].includes(go)) return { t: 'page', v: go };
  const g = /^gs(\d)(?:\.(\d))?$/.exec(go);
  if (g) { const u = gsatUnits[g[1] - 1]; if (!u) return { t: 'none' }; if (!g[2]) return n ? { t: 'gsat', u, items: u.items, n: clamp(n, 5), title: u.title } : { t: 'unit', v: u.id };
    const s = u.secs[g[2] - 1]; return s ? { t: 'gsat', u, items: u.items.filter(x => x.sec === s), n: clamp(n, 5), title: s } : { t: 'none' }; }
  if (lectures.some(x => x.id === go)) return { t: 'lec', id: go };
  const one = drills.find(x => x.id === go); if (one) return { t: 'one', id: go, n: Math.min(clamp(n, 3), 10), title: one.name };
  const C = codes(drillUnits), hit = go.split(',').map(k => { const u = drillUnits.find(x => x.id === k), c = C.find(x => x.code === k); return u ? { items: u.items, title: u.title } : c ? { items: c.unit.items.filter(x => x.sec === c.sec), title: c.sec } : null; });
  return hit.every(Boolean) ? { t: 'drill', items: [...new Set(hit.flatMap(x => x.items))], n: clamp(n, 5), title: hit.map(x => x.title).join('、') } : { t: 'none' };
};
export const linkOf = (go, n) => `${BASE}?go=${go}${n ? '&n=' + n : ''}`;
