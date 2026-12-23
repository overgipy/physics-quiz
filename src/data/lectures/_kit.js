// 講義範例共用：unit('4-2', '牛頓第二運動定律') 之後用 add(範例號, 頁碼, 類型, 名稱, make) 新增。
// make(r) 內以 r.first 判斷：true 用講義原題數字，false 用隨機新數字。
export const unit = (code, title) => {
  const items = [], sec = `${code} ${title}`;
  return { items, add: (no, page, type, name, make, sim = '') => items.push({ id: `${code}-${no}`, src: `${code} 範例 ${no}`, page, sec, type, lv: 1, name, sim, make }) };
};
