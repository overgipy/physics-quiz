// 直達連結、模擬實驗對應、位數提示、重置紀錄
import { drillUnits, lectures, drills, lectureUnits } from '../src/data/curriculum.js';
import { gsatUnits, gsat, toQ } from '../src/data/gsat/index.js';
import { parseGo, codes } from '../src/engine/deeplink.js';
import { SIM, simOf, simSecs } from '../src/data/links.js';
import { make } from '../src/engine/generator.js';
import * as St from '../src/engine/storage.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('✗', m); } }, D = { drillUnits, lectures, drills, gsatUnits }, go = s => parseGo('?go=' + s, D);
const C = codes(drillUnits); ok(new Set(C.map(c => c.code)).size === C.length, '主題代號重複');
// 已經貼在影片說明欄和實驗室的代碼，對應的主題不能變
const FIX = { A: '受力與三大定律', B: '摩擦力與斜面', C: '連接體與滑輪', D: '彈力與簡諧運動', E: '圓周運動', H: '克卜勒行星運動', KF: '水平拋射', KG: '斜向拋射', KJ: '移動平衡：共點力', KK: '力矩與轉動平衡', M: '彈性碰撞', S: '角動量', X: '保守力與力學能守恆', F: '壓力與理想氣體方程式', V: '氣體動力論', WA: '波動與聲波', WC: '駐波與共鳴', WD: '水波的反射、折射、干涉與繞射', OA: '光的折射、偏向與色散', OB: '全反射', OD: '薄透鏡與光學儀器', OE: '光的本質與雙狹縫干涉', OF: '單狹縫繞射', SC: '電場、等位線與電力線', IB: '電阻的串並聯', IC: '電池與柯希荷夫定律', MA: '電流產生的磁場', MB: '載流導線所受的磁力', MC: '帶電粒子在磁場中的圓周運動', MD: '電場與磁場並存的運動', ME: '磁通量與冷次定律', MG: '電磁感應的應用與電磁波', QC: '光電效應', QF: '波耳氫原子與能階', QG: '原子核與放射性' };
for (const [k, s] of Object.entries(FIX)) { const g = go(k); ok(g.t === 'drill' && g.items.length && g.items.every(x => x.sec === s), k); }
const GS = ['科學方法與實驗設計,單位與因次', '物質與原子,萬有引力,靜電與電磁作用,基本交互作用', '運動學,牛頓運動定律,克卜勒定律與衛星', '電流磁效應,電磁感應,電與磁的應用,電磁波', '波動,幾何光學,物理光學,都卜勒效應', '功與力學能,熱與能量,核能,能源與電能', '量子論與黑體輻射,光電效應,原子光譜與能階,物質波與波粒二象性'];
GS.forEach((l, i) => l.split(',').forEach((s, k) => ok(go(`gs${i + 1}.${k + 1}`).title === s, `gs${i + 1}.${k + 1} 應為 ${s}`)));
ok(go('B12').t === 'one' && go('B12').n === 3 && parseGo('?go=B12&n=5', D).n === 5, '單一題型'); ok(go('4-2-8').t === 'lec', '講義範例'); ok(go('phy1-newton').n === 5, '整個單元');
for (const x of ['zzz', 'gs9', 'gs3.9', 'B,zzz', '__proto__', '<b>']) ok(go(x).t === 'none', '應找不到 ' + x); ok(parseGo('?openExternalBrowser=1', D) === null, '沒有 go'); ok(parseGo('?go=B&n=999', D).n === 5, '題數上限');
const secs = new Set([...drills, ...lectures, ...gsat].map(x => x.sec)); simSecs.forEach(s => ok(secs.has(s), '實驗對應的主題不存在：' + s));
let sim = 0; for (const x of [...drills, ...lectures, ...gsat]) { const d = simOf(x); if (d) { sim++; ok(SIM.name[d], `${x.id} 的實驗 ${d} 沒有名稱`); } }
for (const x of [...lectures, ...drills]) for (const q of make(x, 1, false, true)) ok(!/(?<!若非整數，)取到小數第/.test(q.q + q.stem), x.id + ' 位數提示');
ok(gsat.filter(x => /如圖|右圖/.test(x.q + (x.s || '')) && !/<img|<svg/.test(JSON.stringify(toQ(x)))).length === 0, '學測專區缺圖');
// 重置：只清指定單元
const a = lectureUnits[0].items.map(x => x.id), b = lectureUnits[1].items[0].id; a.forEach(i => St.setLec(i, true)); St.setLec(b, false); ok(St.resetIds('lec', a) === a.length && !St.lecState(a[0]) && St.lecState(b) === 'redo', '重置講義單元');
St.setGs('N18-1', true); St.addMas('B1', true); St.resetIds('gsat', ['N18-1']); ok(!St.gsState('N18-1') && !('N18-1' in St.dump().data.gst) && St.masOf('B1').n === 1, '重置學測'); St.save('lj-exhist', [1]); St.resetAll(); const t = St.tally(St.dump().data); ok(!t.lec && !t.mas && !t.gsat && !St.load('lj-exhist', []).length, '全部清空');
console.log(`直達連結 ${C.length} 個主題代號，${sim} 題有對應實驗，錯誤 ${bad}`); if (bad) process.exit(1);
