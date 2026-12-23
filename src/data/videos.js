// 講義 QR code 對應的講解影片（李捷物理頻道）。id 為題號；c＝1 表示觀念影片，不是該題的逐題講解。
// 講義 p.33「4-4 範例 3」的 QR code 與 p.36 範例 5 相同，內容為連接體，故不列入。
// 〈萬有引力〉p.33 第 3 題的 QR code 為法拉第定律、p.35 第 12 題與 p.34 第 9 題相同（拱橋），也不列入。
const V = (y, t, c) => ({ url: 'https://youtu.be/' + y, t, c });
export const videos = {
  '4-1-1': V('xv5bHSOtJjY', '牛頓定律的實例'), '4-2-2': V('OLzorJv32f0', '熱氣球的上升下降'), '4-2-3': V('loR1jlmLkVc', '彈力分解'), '4-2-4': V('ApT1We3MInU', '平均力計算'), '4-2-5': V('_ek3_NgE7Kw', '兩力合成的範圍'), '4-2-6': V('JPgf3bJonBw', '有空氣阻力的鉛直上拋'), '4-2-8': V('lRE72EDeOr8', '斷繩瞬間的加速度'), '4-2-9': V('fXZOa-jJk_E', '等效重力場'), '4-2-10': V('_keyeR2rVEY', '假想力一'), '4-2-11': V('YB7kX8tYqh4', '假想力二'), '4-2-13': V('q7nsHg0a0k0', '電梯裡量體重求移動距離'),
  '4-3-2': V('VmZ-4xk_z-c', '兩人互抱量體重'), '4-3-4': V('KM3PjIEaJqY', '繩子有質量的連接體'), '4-3-5': V('Spl3cDcM4GA', '被斜切的連接體'), '4-3-6': V('jEORliMkgKo', '鉛直運動的連接體'), '4-3-7': V('kMbahWpcoy0', '定滑輪的繩張力計算'), '4-3-8': V('waCcX5-ggEU', '斜面上的定滑輪分析'), '4-3-9': V('LwRHmihaimI', '定滑輪一端著地後的分析'), '4-3-10': V('wrM6C9_Mjvc', '動滑輪'), '4-3-11': V('5muJC-ivBTw', '動滑輪有質量的狀況'),
  '4-4-1': V('Sw6vdeU26eI', '摩擦力與時間關係圖'), '4-4-4': V('DInT2yfwyT4', '摩擦力與連接體結合'), '4-4-5': V('6vUzCKYMdcM', '摩擦力與連接體結合 2'), '4-4-6': V('Ty4gM1UVAns', '利用最大靜摩擦力求施力範圍'), '4-4-7': V('EkFdZkpxlIA', '摩擦力與輸送帶'),
  '5-1-1': V('XpMxr1utvrw', '等速率圓周運動公式複習', 1), '5-1-2': V('cIIP0v5l68U', '圓周運動的平均速度與平均加速度'), '5-1-3': V('n_J_TMZUlLU', '飛輪系統'), '5-1-4': V('eMISDvhUQlg', '斜拋過程的曲率半徑'), '5-1-5': V('ooOk5F3Ga5M', '同軸旋轉的繩張力'), '5-1-6': V('Bn8w3B-cQXM', '向心力公式轉換'), '5-1-7': V('SGVFL5TJJSo', '特殊錐動擺求繩子張力'), '5-1-8': V('CHMsYlg_SHE', 'Y 型桿旋轉求角速率'), '5-2-2': V('3v9UOFhP_70', '簡諧運動的速度與加速度公式'),
  '6-2-5': V('Rs0AtRgngdE', '萬有引力 SHM'), '6-2-6': V('vItA2awvpx0', '質點與圓環間的萬有引力'), '6-2-8': V('ObTH7lRYat4', '挖洞類型的萬有引力'), '6-2-12': [V('XNv6aZvqRao', '赤道與北極的視重差距'), V('DRFeX4MkU2w', '轉速多快會在赤道失重')], '6-3-1': V('VBeSm6wGjf4', '人造衛星公式推導', 1),
  H14: V('ZaU86-9X3sc', '衛星相遇、會衝問題'), H15: V('8iNdEHisA5I', '克卜勒第二、橢圓軌道的比較'), J3: V('v7da5eX-K0s', '克卜勒第三與萬有引力的關係'), J7: V('IKIy7JDelt8', '挖洞的萬有引力'), J14: V('wlFyMtKJEik', '對稱型的向量合成'), K5: V('EN1NgSjZx2o', '人造衛星的面積速率'), K8: V('0FLwuevImVI', '雙星互繞'), K13: V('PATzBbpA1p0', '中心物不同的克卜勒第三'),
  D17: V('epal4LUavJs', 'x＝R cos 函數'), D23: V('gKZT1zNQmeU', '地震最大加速度'), D28: V('IaHEAD9b_SM', 'x＝R sin 函數'), D32: V('Chnc31rISVk', '簡諧運動指考考古'), D35: V('mgw_H_8xxJA', '彈簧單擺的週期比較'), '5-2-9': V('RUnA7lrMCnk', '連接體的最大振幅'), E15: V('MUr2XMGCetA', '拱橋、飛離路面'), E18: V('9dGdxNCBRg0', '圓盤旋轉、誰先滑動'), E39: V('aVFVHXPDXEA', '赤道北極的視重'), E43: V('boc-Uk9UMQM', '碗內的水平圓周'),
  A11: V('n3iOMufG-ho', '牛頓運動定律', 1), A29: V('R02Z5rbl5yc', '空氣阻力'), A41: V('H2UZ6iQa51w', '馬車問題'), E3: V('d5E4aQISc0s', '水平路面的騎車轉彎', 1), E4: V('hgA424-CzXg', '錐動擺分析', 1), E14: V('l21o6Biq7E4', '斜面的轉彎問題', 1), E34: V('xFO8t-CzUzk', '開車轉彎'),
};
