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
  // 選修物理 II 動量守恆
  '1-1-1': V('bvlvVea3ZXs', '斜向拋射，用向量作圖求動量變化'), '1-1-2': V('__WgKxAdQbE', '打棒球的平均力計算'), '1-1-3': V('pg5WGhLxQoA', '等速度拉繩的平均力計算'), '1-1-4': [V('Sc8DJDx2AVA', '變力用 F–t 圖面積'), V('FuG1JU79ST4', '動量函數求平均力、瞬時力')],
  '1-1-5': V('UGJaXkPD2-E', '斷繩問題（衝量的分配）'), '1-1-6': V('0igbSmTOEKM', '多力作用下，只求某力的衝量'), '1-2-2': V('94HqTCpS5cs', '傳接球 2024 次'), '1-2-4': V('AE0lDmTGQAA', '子彈與鳥合體作斜拋'),
  '1-2-5': V('5q-U9k0GA0Y', '動量守恆：相對運動'), '1-2-6': V('bp9ppLBnyuk', '兩人互相丟球'), '1-2-7': V('H7qIYo9bBWA', '丙沿原路徑返回'), '1-2-8': V('7sov2Yjpg-w', '最高點爆炸求著地動量'),
  '1-2-9': V('n-CKVD8Ir8I', '圓板重心公式'), '1-2-10': [V('M3b07ZJgfRg', '雙質點'), V('5lHJAOAgtx0', '挖洞類型：雙質點')], '1-2-11': V('pYcDh3EJPY8', '懸吊法'), '1-2-14': V('mcO0iQ3qkYE', '定滑輪的質心加速度'),
  '1-2-15': V('ZAj4d1IlERk', '系統所受外力'), '1-2-17': V('P3u69jdC0WI', '斜拋中途爆炸'), '1-2-18': V('aSOjY1vPCRc', '質心位置固定不動'), '1-3-1': V('JHZKgFm19jc', '角動量的座標計算'),
  '1-3-2': V('0IEknAheMrg', '錐動擺角動量計算'), '1-3-4': V('BHLeJ9NWrIs', '雙星互繞型、桿子連接兩個質點'), '1-3-5': V('_MnxEyjGQf8', '鉛直圓周'), '1-3-6': V('qKgfl5_iSnQ', '98 指考、角動量時變率'),
  '1-3-8': V('se23DFiEV00', '角動量守恆、半徑改變的圓周運動'), P1: V('E3p2Hx_jJxU', '結合水平拋射，球撞牆壁反彈'), P7: V('IdUy96DmgfQ', '平拋斜拋平均力'), P9: V('2HdxpeYB-2A', '水對水管之作用力'),
  P14: V('SsIQg8Ulolw', 'F＝kt，變力作用練習題'), P16: V('XSl0kENXZIM', '平拋過程動量量值對時間關係圖'), P20: V('Jr3CBz5wE0s', '圓周運動向心力造成的衝量'), R11: V('AozD5F1lisY', '碎片著地時，另一碎片離地高度'),
  R13: V('UQUt0iyYcww', '木棒落在光滑地面上，質心軌跡'), R17: V('fLfTJlLbqI0', '兩人在車上互換位置'), S5: V('ERqzGnGA70Q', '角動量練習題'), S9: V('WqI44g96JDk', '99 指考、等速率圓周運動、角動量時變率'),
  A11: V('n3iOMufG-ho', '牛頓運動定律', 1), A29: V('R02Z5rbl5yc', '空氣阻力'), A41: V('H2UZ6iQa51w', '馬車問題'), E3: V('d5E4aQISc0s', '水平路面的騎車轉彎', 1), E4: V('hgA424-CzXg', '錐動擺分析', 1), E14: V('l21o6Biq7E4', '斜面的轉彎問題', 1), E34: V('xFO8t-CzUzk', '開車轉彎'),
  // 選修物理 II 功與能量
  'T3': V('HUScOghCyRg', '互相垂直的力，求個別作功'), 'T5': V('jJSjifW54QI', '物體與斜面間的正向力作功'), '7-1-2': V('Uejb0HKDCKg', '物體在斜面等速運動'), 'T9': V('iEdIBmFX2Xw', '物體與斜面一起加速，判斷作功正負'),
  '7-1-3': V('SmPCV5YYOyo', '彈力作功、變力作功'), '7-1-4': V('r4_2nBN5_Ec', '桌面掛繩子、變力作功'), 'T15': V('a6uDiTAJAiU', 'F–x 面積，變力作功'), 'T16': V('J1B65YL4xzk', '鐵鎚打鐵釘，變力作功'),
  'T17': V('eUd1zi1_0tc', 'a–x 圖轉 F–x 圖'), 'T20': V('2e2bp2Bp0Bk', '施力對滑輪作功'), '7-2-1': V('NhNPlWQSf28', 'F＝kt、變力作功'), 'U2': V('3YJvKHnUaX8', '功能原理結合衝量動量'),
  'U3': V('_y1iAgDmj8c', '利用衝量與動量求動能變化'), 'U11': V('gIwJNbO4FD8', '摩擦力作功造成動能變化'), 'U13': V('e6JJxpId0oA', '輸送帶與箱子間的摩擦力'), 'U14': V('elVIyWPzF9Q', '功能原理，內力作功'),
  '7-2-3': V('B8ql_iYJzsw', '物體在粗糙斜面的運動'), 'U18': V('CLLJ7YE55eg', '功能原理應用'), 'U19': V('knNVLfHXCZ0', '108 指考，斜面上施力作功'), '7-2-4': V('hbDa7fslxvw', '爆炸問題'),
  'U22': V('KNW1YKqoB-s', '功能原理、動量守恆'), '7-3-1': V('3VNMeTnb3sM', '平均功率、瞬時功率'), '7-3-3': [V('Xp4WiToqYP4', '109 指考補考，施力平均功率'), V('pj5921ohU_s', 'F–t 圖求功率')], 'W6': V('yGiiFYqTZPM', '指考考題、貨車功率'),
  'W9': V('4d-XYdN7cCw', '飛機引擎的推力作功'), '7-3-6': V('bWlago8bR0M', '108 學測，水力發電功率'), '7-4-1': V('Bp2GM8H_zso', '保守力作功與位能、力學能關係'), 'X2': V('I2AkHCPw49g', '108 指考，合力、保守力與非保守力作功'),
  '7-4-2': V('wvUx8KM2_Qw', '釘子掛繩子滑落，用質心計算位能'), 'X5': V('qYVxcimEHm0', '繩子質心的重力位能'), '7-4-3': V('eYPhohCVgOU', '滑輪系統的力學能'), 'X6': V('9LQJHshxCow', '上拋、斜拋的最大高度比較'),
  '7-4-4': V('euJ-ugtt14Y', '物體自滑車滑下，結合動量守恆'), 'X20': V('Q8-lFqOIIZo', '曲面上的摩擦力作功技巧', 1), 'X21': V('RFF5FSOPHpM', '滑雪阻力作功與力學能變化'), '7-4-6': V('KwusW0NmD4I', '拉力作功、彈力位能、彈力作功'),
  'X22': V('bW5foSlsRl8', '彈力位能與靜力平衡'), 'X25': V('IAvJqriycrU', '彈力位能進階題'), '7-4-7': V('JYHLvu9Kzls', '斜面上的彈簧問題'), '7-4-9': V('0Q_hPBF8jgo', '非均勻重力場的自由落體'),
  'L2': V('-OAuyXRMs54', '絕對位能的鉛直上拋'), '7-4-10': V('irsaxW_IBi4', '萬有引力作功與位能'), 'L4': V('iU6RfTxEn2M', '克卜勒第三定律與位能變化'), '7-4-11': V('ijSPE3JeARM', '獨立系統的引力位能'),
  '7-5-3': V('SoI1FeIbADk', '卡住釘子後的臨界速率'), 'Y3': V('TPNR4QCp9bU', '鉛直圓周、臨界速率'), 'Y9': V('v8zDJRc0Fpc', '斜面上的圓周運動'), 'Y10': V('rjVEpKESX2A', '單擺鉛直圓周分析'),
  '7-5-4': V('Ee-6mFIuSQA', '光滑半球外側脫離'), '7-5-5': V('Ohchuburx5w', '鉛直圓周中途脫離作斜拋'), 'Y11': V('sfm13J_NLnM', '半圓軌道達最高點作平拋'), '7-5-6': V('652L7f6YCw0', '共軸鉛直旋轉的力學能守恆'),
  'Y15': V('jpkEfkReyJM', '101 指考，鉛直圓周的力量差'), 'Z1': V('9c_zvQdSWJY', '任意點的位置、速度計算'), 'Z3': V('UTCOJF8ml68', '105 指考，保守力作功與位能變化'), '7-5-8': V('c0JOaumSJEc', '最大壓縮量與接觸時間'),
  '7-5-9': V('z2_2yzyF_p4', '彈簧槍發射子彈'), '7-5-10': [V('x8qH5KJuA54', '雙振子分離的動能關係'), V('YUEgnlw0R2c', '筒子與球分離的位移（質心問題）', 1)], 'Z7': V('3qrYhmAnsJ0', '雙振子 SHM、彈力位能的分配'), 'Z8': [V('AO8tXWCDgz8', '雙振子簡諧運動練習題'), V('tUlnnMcIF4o', '雙振子簡諧運動的週期', 1)],
  '7-6-1': V('DSdxQ51dknc', '橢圓軌道的力學能公式'), '7-6-3': V('cD41cMD2Rko', '圓環物體的力學能守恆'), 'L7': V('bMx_cbMQsx8', '萬有引力位能、脫離速率'), 'L8': V('vosBwGtWOa0', '星球表面的脫離速率'),
  '7-6-4': V('cJqcAv7j6rQ', '衛星受摩擦力造成軌道變小'), '7-6-5': V('_HPo8CKjbTM', '改變零位面'), '7-6-6': [V('bCfcAa2-x-M', '發射衛星過程的外力作功'), V('A9Kx9sHNGoc', '移到無窮遠所需的能量（束縛能）', 1)], 'L12': V('64fXxY-5UtE', '104 指考，軌道半徑與能量'),
  'L13': V('w2Ke2QIdaZE', '軌道改變所需要的作功'), '7-6-7': V('v3Y9L0VMHCc', '雙星互繞'), 'L15': V('jJVWtViLgpI', '萬有引力位能、雙星互繞'),
  M7: V('Un1Xbag7qc4', '查兌克的中子實驗'), M14: V('1zE1w2Ooy5U', '多次碰撞討論'), M17: V('l4sG4cbHJ_I', '109 物理補考單選 16'), M18: V('mo_pcJCjJ_U', '達成二次碰撞的討論'), N4: V('VEKFM7yEU9s', '動撞動、彈簧最大壓縮量與撞後速度'), N5: V('UlFLLgUXLS8', '動撞靜、彈簧緩衝的最大壓縮量'), N7: V('TG5tiRcNREM', '碗內放上靜止的小球、多次碰撞'), O5: V('fNz3sAdULaw', '非彈性碰撞難題（m 遠小於 M）'), O9: V('oAMMu2ocdcw', '105 學測，鐵塊打樁機'), O10: V('oAMMu2ocdcw', '105 學測，鐵塊打樁機'),
  F8: V('-yFCkoiClyM', '103 指考，氧氣瓶應用、壓力差'), F12: V('cajyAz-rKew', '99 指考，T–x 圖形'), F16: V('oE4jk5LNL7A', '波以耳定律應用難題'), I4: V('xQapTJXNsw4', '兩氣室的比較、混合、分壓'), V16: V('HNdb3ouptvE', '單位面積單位時間的碰撞分子數'), '9-2-9': V('GhgBAK7Ev3Q', '密度與溫度倒數圖'), I10: V('0LrmK2WaJsY', '112 學測，汽缸難題'),
  // 直線運動
  'k1-2-9': V('mh3H5FDCil4', '106 指考，兩車的 v–t 圖'), 'k1-3-9': V('LMinagRBpU0', '拋體的追趕：兩個蜘蛛人'), 'k1-4-3': V('FOBUCTOEzm4', '111 分科，兩車追趕'), KA3: V('6AqXLSWg4uo', '順流與逆流的平均速率'), KA4: V('QQAhS6JcA7s', '路燈下的影子'), KA6: V('Qna06DdeNzQ', '位置方程式的微分'), KA9: V('_ySZFPJ2u_Q', '加速度對時間積分'), KA8: V('pH-Eb8KEg3Y', '由位置函數判斷運動'), KA13: V('Wd3clwBEJ5A', 'a–t 圖轉 x–t 圖'), KA14: V('Wd3clwBEJ5A', 'a–t 圖轉 x–t 圖'), KA17: V('PN61Mrs7z2g', '週期運動中通過相同位置'), KA18: V('15GcAoE5JaU', 'a–t 圖轉 v–t 圖'), KB2: V('UJN7UQFxifY', '等加速度公式'), KB3: V('UmlSWQcjGOY', '加速再減速的總時間'), KB6: V('77CSfyZE9pM', '火車的中點速度'), KB8: V('5qomHkXGH8A', '中點速度與平均速度'), KB12: V('n9y8vlYNUmI', '相向行駛同時煞車'), KB15: V('aSgf1fyIqV4', '相同路程的兩段平均速度'), KB11: V('r4yL5HyHxFs', '同向追趕避免相撞'), KB19: V('waXHE0l9Dns', '兩列火車的超車'), KB20: V('EhuLotHdxeY', '打點計時器'), KB23: V('DjPmX_7oFJg', '等速與等加速的軌跡點'), KC4: V('xKVAPTVcPA0', '自由落體的最後 2 秒'), KC9: V('6m4DEiN5Ouk', '拋出點上方與下方的速率'), KC18: V('ZM-C_GThOXA', '斜面滑下與自由落下相撞'), KC25: V('RwSmnAwZcgY', '鉛直拋體的追趕'), KD4: V('xKLzaeIRx80', '地面上與飛機上的觀察者'),
  // 平面運動
  KE9: V('ZQAbT-sdgN0', '平面運動的平均加速度'), KE10: V('ZQAbT-sdgN0?t=177', '平面運動的平均加速度'), KE12: V('6iylsSgnAGo', '平面運動函數微分'), 'k2-1-6': V('gQiT5XP7mho', '在樓梯上平拋'), KF12: V('9Xgatl743y0', '射飛鏢'), 'k2-2-1': V('14H1mNIXdnA', '斜向拋射利用 y 向解題'), KG7: V('H1ScPMSEkJE', '109 指考，投籃'), 'k2-2-10': V('i00I4rF65nk', '斜面上斜拋'),
  // 靜力平衡、不確定度（p.20～47 的 12 個 QR code 影片已無法觀看，不列入）
  'k3-0-3': V('InWB-mFFOE0', '111 分科，不確定度'), KH9: V('0EJotgH6mTc', '112 分科，不確定度'), KH11: V('7_TRKc8Y5Xw', '聲波速度的因次考題'),
  // 波動與聲波
  WA2: V('xF9XgrmPuTU', '110 指考，地震波預警時間'), 'w1-1-3': V('nYkj7WcTLFQ', 'y–x 圖轉換成 y–t 圖'), WA5: V('Av8wEhOvVhc', '108 指考，質點的振動位移'), WA9: V('bp7v-vmmUfw', '連續週期波，波長的範圍'), WA11: V('mXc2Iz9oBb0', '學測模擬考，由兩點的振動求波速'), 'w1-2-2': V('nCu0LBB9Bd4', '輕重繩的反射波與透射波'), 'w1-3-4': V('AcHdh66igJs', '駐波的視覺暫留'), WD7: V('urHp-bPfRmM', '水波干涉，波程差的應用'),
  // 光學
  OA5: V('_cwrwLgjgpQ', '折射基礎練習'), OA7: V('DL49QDTuc58', '折射的偏向角'), OB7: V('SUd4sVrk26Y', '薄膜中的全反射'), 'o1-1-6': V('K3q2seCRuYM', '全反射、透光面積'), OC5: V('3Hi2HnEm3LY', '筷子的視深'), OA12: V('8cVRmOFrhlw', '折射、側位移'), 'o1-2-5': V('jjb9QLgn40U', '視深結合透鏡'), OD10: V('om8Uj6DDPNE', '109 指考，手機鏡頭'), OE13: V('MQRfxfqpEwU', '光源到狹縫有波程差'), OF7: V('xdpqbQu0muo', '指考，單狹縫繞射'),
  // 靜電學
  SA5: V('5W9ozAxcMcs', '電力與靜力平衡'), SA7: V('fj6rPMiK3v8', '靜電力與封閉三角形'), SA9: V('7_B2diUXSoE', '靜電力與雙星互繞'), SB5: V('ZhZNZmgJKtE', '電力作功與電位能變化'), SC9: V('a-yH8yd_YUU', '電荷軌跡與等位線'), SC8: V('69nCJLGtFO8', '電力線、等位線'), SC10: V('-h1kI_Qt1GA', '電場與簡諧運動'), SD4: V('tW51EBGlmsk', '球殼接地後的電位'), SD5: V('cAQwXxqaij8', '球殼電位討論'), SD7: V('oChZ0TDDAvs', '小球變大球的電場與電位'), SD9: V('4DkYOfjLWjw', '環的電場與電位'), SE1: V('R6hlPG-ykq0', '均強電場中的等加速度'), SE5: V('rH5xgsezEE4', '平行板電場的水平拋射'), SE8: V('L5aTUCKtbTw', '均強電場的靜力平衡、力偶'), SF1: V('89wUa5Dkv6s', '屏蔽效應、感應電場與電位'), SF4: V('dqqYmVwoX-Y', '靜電屏蔽'),
};
