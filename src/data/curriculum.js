// 課程地圖：冊別 → 章 → 子主題。新增章節時在這裡登記，介面會自動出現。
import A from './drills/newton-A.js';
import B from './drills/newton-B.js';
import C from './drills/newton-C.js';
import D from './drills/newton-D.js';
import E from './drills/newton-E.js';
import PA from './drills/practice-A.js';
import PB from './drills/practice-B.js';
import PC from './drills/practice-C.js';
import PD from './drills/practice-D.js';
import PE from './drills/practice-E.js';
import { D2, E2 } from './drills/review-DE.js';
import H from './drills/gravity-H.js';
import J from './drills/gravity-J.js';
import K from './drills/gravity-K.js';
import P from './drills/momentum-P.js';
import Q from './drills/momentum-Q.js';
import R from './drills/momentum-R.js';
import S from './drills/momentum-S.js';
import ET from './drills/energy-T.js';
import EU from './drills/energy-U.js';
import EW from './drills/energy-W.js';
import EX from './drills/energy-X.js';
import EY from './drills/energy-Y.js';
import EZ from './drills/energy-Z.js';
import EL from './drills/energy-L.js';
import CM from './drills/collision-M.js';
import CN from './drills/collision-N.js';
import CO from './drills/collision-O.js';
import GF from './drills/gas-F.js';
import GV from './drills/gas-V.js';
import GI from './drills/gas-I.js';
import KA from './drills/kin-KA.js';
import KB from './drills/kin-KB.js';
import KC from './drills/kin-KC.js';
import KD from './drills/kin-KD.js';
import KE from './drills/kin-KE.js';
import KF from './drills/kin-KF.js';
import KG from './drills/kin-KG.js';
import KH from './drills/stat-KH.js';
import KI from './drills/stat-KI.js';
import KJ from './drills/stat-KJ.js';
import KK from './drills/stat-KK.js';
import v1ch3 from './lectures/vol1-ch3.js';
import v1ch2 from './lectures/vol1-ch2.js';
import v1ch1 from './lectures/vol1-ch1.js';
import ch4 from './lectures/ch4.js';
import ch5 from './lectures/ch5.js';
import ch6 from './lectures/ch6.js';
import v2ch1 from './lectures/vol2-ch1.js';
import v2ch7 from './lectures/vol2-ch7.js';
import v2ch8 from './lectures/vol2-ch8.js';
import v2ch9 from './lectures/vol2-ch9.js';

import w1 from './lectures/vol3-ch1.js';
import WA from './drills/wave-WA.js';
import WB from './drills/wave-WB.js';
import WC from './drills/wave-WC.js';
import WD from './drills/wave-WD.js';
import w2 from './lectures/vol3-ch2.js';
import OA from './drills/optics-OA.js';
import OD from './drills/optics-OD.js';
import x1 from './lectures/vol4-ch1.js';
import SA from './drills/elec-SA.js';
import SD from './drills/elec-SD.js';
import MA from './drills/mag-MA.js';
import MD from './drills/mag-MD.js';
import x2 from './lectures/vol4-ch2.js';
import IA from './drills/cur-IA.js';
import IC from './drills/cur-IC.js';
import y1 from './lectures/vol5-ch1.js';
import QA from './drills/mod-QA.js';
import QE from './drills/mod-QE.js';
import y2 from './lectures/vol5-ch2.js';
// 〈靜力平衡、不確定度〉講義拆成兩個單元：不確定度（選修物理 I）、靜力平衡（選修物理 II）
const isUnc = x => x.sec === '不確定度與因次', v1unc = v1ch3.filter(isUnc), v1stat = v1ch3.filter(x => !isUnc(x));
const secs = items => [...new Set(items.map(x => x.sec))];
// 模式一：講義範例（以講義單元分類）
export const lectureUnits = [
  { id: 'phy1-unc', book: '選修物理 I', title: '不確定度', items: v1unc, secs: secs(v1unc) },
  { id: 'phy1-ch1', book: '選修物理 I', title: '直線運動', items: v1ch1, secs: secs(v1ch1) },
  { id: 'phy1-ch2', book: '選修物理 I', title: '平面運動', items: v1ch2, secs: secs(v1ch2) },
  { id: 'phy1-ch4', book: '選修物理 I', title: '牛頓運動定律', items: ch4, secs: secs(ch4) },
  { id: 'phy1-ch5', book: '選修物理 I', title: '週期運動', items: ch5, secs: secs(ch5) },
  { id: 'phy1-ch6', book: '選修物理 I', title: '萬有引力', items: ch6, secs: secs(ch6) },
  { id: 'phy2-stat', book: '選修物理 II', title: '靜力平衡', items: v1stat, secs: secs(v1stat) },
  { id: 'phy2-ch1', book: '選修物理 II', title: '動量守恆', items: v2ch1, secs: secs(v2ch1) },
  { id: 'phy2-ch7', book: '選修物理 II', title: '功與能量', items: v2ch7, secs: secs(v2ch7) },
  { id: 'phy2-ch8', book: '選修物理 II', title: '碰撞', items: v2ch8, secs: secs(v2ch8) },
  { id: 'phy2-ch9', book: '選修物理 II', title: '氣體', items: v2ch9, secs: secs(v2ch9) },
  { id: 'phy3-ch1', book: '選修物理 III', title: '波動與聲波', items: w1, secs: secs(w1) },
  { id: 'phy3-ch2', book: '選修物理 III', title: '光學', items: w2, secs: secs(w2) },
  { id: 'phy4-ch1', book: '選修物理 IV', title: '靜電學', items: x1, secs: secs(x1) },
  { id: 'phy4-ch2', book: '選修物理 IV', title: '電磁學', items: x2, secs: secs(x2) },
  { id: 'phy5-ch1', book: '選修物理 V', title: '電流與電路', items: y1, secs: secs(y1) },
  { id: 'phy5-ch2', book: '選修物理 V', title: '近代物理與原子結構', items: y2, secs: secs(y2) },
];
// 模式二：變化題
const newton = [...A, ...PA, ...B, ...PB, ...C, ...PC, ...D, ...PD, ...D2, ...E, ...PE, ...E2], gravity = [...H, ...J, ...K], momentum = [...P, ...Q, ...R, ...S], energy = [...ET, ...EU, ...EW, ...EX, ...EY, ...EZ, ...EL], collision = [...CM, ...CN, ...CO], gas = [...GF, ...GI, ...GV];
const linear = [...KA, ...KB, ...KC, ...KD], planar = [...KE, ...KF, ...KG], statics = [...KI, ...KJ, ...KK], wave = [...WA, ...WB, ...WC, ...WD], optics = [...OA, ...OD], elec = [...SA, ...SD], mag = [...MA, ...MD], cur = [...IA, ...IC], modern = [...QA, ...QE];
export const drillUnits = [
  { id: 'phy1-uncert', book: '選修物理 I', title: '不確定度', items: KH, secs: secs(KH) },
  { id: 'phy1-linear', book: '選修物理 I', title: '直線運動', items: linear, secs: secs(linear) },
  { id: 'phy1-planar', book: '選修物理 I', title: '平面運動', items: planar, secs: secs(planar) },
  { id: 'phy1-newton', book: '選修物理 I', title: '牛頓運動定律及應用', items: newton, secs: secs(newton) },
  { id: 'phy1-gravity', book: '選修物理 I', title: '萬有引力', items: gravity, secs: secs(gravity) },
  { id: 'phy2-statics', book: '選修物理 II', title: '靜力平衡', items: statics, secs: secs(statics) },
  { id: 'phy2-momentum', book: '選修物理 II', title: '動量守恆', items: momentum, secs: secs(momentum) },
  { id: 'phy2-energy', book: '選修物理 II', title: '功與能量', items: energy, secs: secs(energy) },
  { id: 'phy2-collision', book: '選修物理 II', title: '碰撞', items: collision, secs: secs(collision) },
  { id: 'phy2-gas', book: '選修物理 II', title: '氣體', items: gas, secs: secs(gas) },
  { id: 'phy3-wave', book: '選修物理 III', title: '波動與聲波', items: wave, secs: secs(wave) },
  { id: 'phy3-optics', book: '選修物理 III', title: '光學', items: optics, secs: secs(optics) },
  { id: 'phy4-elec', book: '選修物理 IV', title: '靜電學', items: elec, secs: secs(elec) },
  { id: 'phy4-mag', book: '選修物理 IV', title: '電磁學', items: mag, secs: secs(mag) },
  { id: 'phy5-cur', book: '選修物理 V', title: '電流與電路', items: cur, secs: secs(cur) },
  { id: 'phy5-modern', book: '選修物理 V', title: '近代物理與原子結構', items: modern, secs: secs(modern) },
];
export const drills = drillUnits.flatMap(u => u.items), lectures = lectureUnits.flatMap(u => u.items);
export const SIM = { base: 'https://overgipy.github.io/GP-Physics/', name: { 'newton-second-law': '牛頓第二定律實驗', elevator: '電梯中的視重', friction: '摩擦係數的測定', atwood: '阿特午機與連體運動', oscillation: '彈簧振子與單擺', 'conical-pendulum': '錐動擺', 'force-table': '三力平衡：力桌實驗' } };
