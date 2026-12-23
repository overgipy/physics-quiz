// 講義範例共用：unit('4-2', '牛頓第二運動定律') 之後用 add(範例號, 頁碼, 類型, 名稱, make) 新增。
// make(r) 內以 r.first 判斷：true 用講義原題數字，false 用隨機新數字。
// label：講義沒有編節次時使用，題目出處顯示為「label 範例 n」
export const unit = (code, title, label) => {
  const items = [], sec = label ? title : `${code} ${title}`;
  return { items, add: (no, page, type, name, make, sim = '') => items.push({ id: `${code}-${no}`, src: `${label || code} 範例 ${no}`, page, sec, type, lv: 1, name, sim, make }) };
};
