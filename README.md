# 李捷物理題庫

高中物理互動題庫：講義範例重練、變化題反覆訓練、學測物理專區，以及模考與專題（暫不開放，開關是 `src/data/exams/index.js` 的 `EXAM_OPEN`）。純靜態網站，不需建置，直接放 GitHub Pages。

## 目錄

```
index.html
src/
  App.js                     狀態與流程
  styles.css
  data/
    videos.js                講義 QR code 對應的講解影片（題號 → 連結）
    curriculum.js            冊別、章節登記（新增章節從這裡開始）
    lectures/ch4～ch6.js     模式一：講義範例，每節一個 unit
    drills/newton-A～E.js    模式二：原有 86 種變化題
    drills/practice-A～E.js  模式二：講義練習改編的 78 種變化題（ref 為講義出處）
    drills/gravity-H,J,K.js  模式二：萬有引力（克卜勒、重力場、衛星與雙星）
    lectures/vol2-ch1.js     模式一：選修物理 II 動量守恆
    drills/momentum-P～S.js  模式二：選修物理 II 動量守恆（衝量、守恆、質心、角動量）
    lectures/vol2-ch7.js     模式一：選修物理 II 功與能量
    drills/energy-T～L.js    模式二：選修物理 II 功與能量（作功、功能原理、功率、守恆、圓周、彈簧、引力位能）
    lectures/vol2-ch8.js     模式一：選修物理 II 碰撞
    drills/collision-M～O.js 模式二：選修物理 II 碰撞（彈性、動能轉移與彈簧、非彈性）
    lectures/vol2-ch9.js     模式一：選修物理 II 氣體（理想氣體方程式、氣體動力論）
    drills/gas-F,I,V.js      模式二：選修物理 II 氣體（方程式、氣室與混合、動力論）
    drills/review-DE.js      模式二：週期運動總複習擴充（D27 起、E36 起）
    lectures/vol1-ch1～3.js  選修物理 I：直線運動、平面運動；ch3 在網站上拆成〈不確定度〉（選修物理 I，直線運動之前）與〈靜力平衡〉（選修物理 II）（變化題 kin-*.js、stat-*.js，編號 K）
    lectures/vol3-ch1、2.js  選修物理 III：波動與聲波、光學（變化題 wave-*.js 編號 W；optics-*.js 編號 O）
    lectures/vol4-ch1、2.js  選修物理 IV：靜電學、電磁學（變化題 elec-*.js 編號 S；mag-*.js 編號 M）
    lectures/vol5-ch1、2.js  選修物理 V：電流與電路、近代物理與原子結構（變化題 cur-*.js 編號 I；mod-*.js 編號 Q）
    exams/index.js           考卷與專題
    gsat/index.js、u1～u8.js 模式三：學測物理專區，八個單元各一檔（題目固定、不換數字）
    gsat/anim.js             學測題 → 借用哪一個變化題的觀念動畫
  engine/
    generator.js             亂數、出題、選項去重
    evaluator.js             各題型判分
    paper.js                 模考組卷與計分（單元平均、難度配比、多選部分給分）
    storage.js               localStorage 紀錄
    exportReviewMd.js        匯出審題稿
  components/                選單、作答、插圖
test/                        驗算與匯出（keys/*.js 是各章的獨立驗算公式）
```

## 新增題目

每一題是一個 `make(r)` 函式，回傳：`q` 題幹、`ok` 正解、`bad` [[錯誤選項, 說明]…]、`why` [原理, 推理]。

- 填充：`...fill(正解, '單位', [[常見錯誤值, 說明]…])`；數值單選：`...num(...)`，參數相同。
- 題組：回傳 `{ stem, fig, parts: [小題…] }`。
- 講義範例（頁碼只供內部對照，畫面不顯示）：`u.add(範例號, 頁碼, 類型, 名稱, make)`，以 `r.first` 分辨講義原題與換數字版。
- 變化題：`add(編號, 0, 類型, 難度, 名稱, 模擬實驗, make)`。編號請勿更動，學生的熟練度紀錄以它為準。
- 講義練習改編的變化題：寫在 `drills/practice-*.js`，第二個參數是講義出處，審題模式會顯示。
- 模考專區目前隱藏：老師預覽用網址加 `#exam`；要開放時把 `exams/index.js` 的 `EXAM_OPEN` 改成 true。
- 考卷：在 `exams/index.js` 加一筆，用 `ids` 指定題型或用 `pick` 依條件抽題。

`v` 放驗算要用的數值，並在 `test/` 補上獨立算法。

逐步計算過程放在 `src/data/steps/`（題號 → 步驟陣列），詳解會以編號列出；沒有寫的題目改顯示 `why` 的第二句。`test/steps.test.js` 會把步驟裡每一條算式重算一次。

## 學測物理專區

- 題目放在 `src/data/gsat/u1.js`～`u8.js`，欄位說明在 `src/data/gsat/index.js`。選項順序固定，詳解才對得上 (A)(B)(C)。
- 圖檔在 `assets/gsat/`，檔名是「來源編號-圖號」；圖片點一下可以放大。
- 新增題目：在對應單元加一筆，題號 `id` 不要重複、上架後不要更動（學生的作答紀錄以它為準）。
- `test/gsat.test.js` 會檢查缺圖、題型與正解、詳解與正解是否一致，計算題另有獨立驗算。

## 詳解動畫與影片

- 影片：在 `src/data/videos.js` 加上題號與 YouTube 代碼。
- 動畫：共用樣板在 `src/components/animKit.js`，題號對照在 `src/components/anim.js` 的 `USE` 與 `src/components/anim/` 各章檔案。目前每一題都有動畫，新增題目時要一併補上（測試會檢查）。動畫程式在畫面出現後才於背景載入。`anim/` 內的動畫若回傳 `key`，測試會自動核對它等於該題的答案。沒有使用題目數值的動畫（函式沒有參數），播放器會標示「觀念示意動畫」。

## 直達連結（影片說明欄、實驗室用）

`https://overgipy.github.io/physics-quiz/?go=代碼&n=題數`，規則在 `src/engine/deeplink.js`。

| 代碼 | 作用 |
|---|---|
| `B`、`KF,KG` | 變化題的主題（該主題題號開頭的英文），預設 5 題 |
| `phy1-newton` | 變化題整個單元，預設 5 題 |
| `B12` | 單一題型換數字連練，預設 3 題 |
| `4-2-8` | 講義範例 |
| `gs3`、`gs3.2` | 學測專區的單元頁、單元裡的第 2 個主題 |
| `mock`、`weak` | 學測模擬卷、弱點分析 |

`#review` 頁面可以直接按按鈕複製連結。連結貼出去之後，代碼不要更動（`test/links.test.js` 會檢查）。主題對應的模擬實驗與頻道網址在 `src/data/links.js`。

## 指令

```
npm test          驗算全部題目
npm run dev       本機預覽 http://localhost:8000（直接雙擊 index.html 無法執行）
npm run export    產生審題稿 .md
```

## 部署

GitHub 專案 Settings → Pages → Deploy from a branch → `main` / `(root)`。推上 main 後會自動更新。

老師審題：網址後面加 `#review`。這只是隱藏入口，不是密碼。

## 學測模擬卷與弱點分析

在「學測物理專區」裡，規則都在 `src/engine/gsPaper.js`：

- 模擬卷：題數依八個單元的題庫比例分配，題組不拆開，避開最近三份考過的題目。作答中隨時存在 `lj-gsrun`，關掉網頁後可以繼續；成績存在 `lj-gsexh`。
- 弱點分析：每題只看最近一次作答，主題做滿 `MIN` 題才判斷；低於 `LOW`% 要加強，`HIGH`% 以上算穩定。
