// 模式三：考卷與專題。兩種寫法：
//   ids：固定題型的卷（題型不變、數字每次重抽）；pick＋n：依條件從變化題抽 n 題。
// 欄位：id、title、desc、mins（建議時間，分鐘）。題組以小題計數。
// 模考專區開關：false 時首頁不顯示入口，題庫內容保留。準備好要開放時改成 true。
export const EXAM_OPEN = false;
// 老師預覽：網址加上 #exam 就會顯示入口
export const examOn = () => EXAM_OPEN || (typeof location !== 'undefined' && location.hash === '#exam');
export const exams = [
  { id: 'demo-newton', group: '模擬卷', title: '牛頓運動定律 示範卷', desc: '五個子主題都有，含多選、受力圖與題組', mins: 25, ids: ['A9', 'A6', 'A11', 'B9', 'B5', 'C3', 'C12', 'D1', 'D5', 'E2', 'E5', 'G1'] },
  { id: 'topic-force', group: '專題訓練', title: '受力圖專區', desc: '找出物體受到的所有力', mins: 10, pick: { kind: 'force' }, n: 6 },
  { id: 'topic-graph', group: '專題訓練', title: '圖表判讀專區', desc: '從圖形與數據讀出物理量', mins: 15, pick: { type: '圖表' }, n: 10 },
  { id: 'topic-lab', group: '專題訓練', title: '實驗題專區', desc: '實驗設計、數據處理與誤差', mins: 12, pick: { type: '實驗' }, n: 8 },
];
