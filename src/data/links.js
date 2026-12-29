// 對外連結：老師的頻道、主題對應的模擬實驗、網址直達（?go=…）。
export const CHANNEL = 'https://www.youtube.com/@overgipy';
export const SIM = {
  base: 'https://overgipy.github.io/GP-Physics/', name: {
    'newton-second-law': '牛頓第二定律實驗', 'force-table': '三力平衡：力桌實驗', friction: '摩擦係數的測定', 'conical-pendulum': '錐動擺', 'elastic-collision': '一維完全彈性碰撞', projectile: '拋體運動', oscillation: '彈簧振子與單擺', 'rigid-rotation': '剛體轉動與力矩', atwood: '阿特午機與連體運動', elevator: '電梯中的視重', kepler: '行星軌道與克卜勒定律', 'static-equilibrium': '力矩與靜力平衡', 'ball-race': '雙珠競走',
    'gas-molecules': '理想氣體分子模擬', calorimetry: '比熱與熱平衡',
    'wave-graphs': '波的 y–x 圖與 y–t 圖', diffraction: '水波繞射', 'n-slit': '多狹縫干涉', 'fft-diffraction': '2D 幾何孔徑繞射', 'thin-film': '薄膜干涉', 'speaker-interference': '兩喇叭的聲波干涉', 'standing-wave': '駐波與共鳴管', doppler: '都卜勒效應', refraction: '折射與全反射', 'lens-mirror': '透鏡與面鏡成像',
    'electric-field': '電場與等位線', 'dc-circuit': '直流電路與歐姆定律', 'wire-magnetic-field': '長直導線的磁場', 'current-balance': '電流天平', 'charged-particle': '帶電粒子在磁場中的運動', cyclotron: '迴旋加速器', 'electromagnetic-induction': '電磁感應：磁棒與線圈', 'motor-generator': '馬達與發電機', transformer: '變壓器與高壓輸電', microwave: '認識電磁波：微波實驗',
    photoelectric: '光電效應', bohr: '類氫原子模型', 'radioactive-decay': '放射性衰變與半衰期',
  },
};
// 主題（sec）→ 模擬實驗。講義範例、變化題、學測專區共用；沒有合適實驗的主題不列
const SEC = {
  '自由落體、鉛直拋體與斜面': 'projectile', 水平拋射: 'projectile', 斜向拋射: 'projectile',
  受力與三大定律: 'newton-second-law', 摩擦力與斜面: 'friction', 連接體與滑輪: 'atwood', 彈力與簡諧運動: 'oscillation', 圓周運動: 'conical-pendulum',
  '4-2 第二運動定律': 'newton-second-law', '4-3 第三運動定律、連接體與滑輪': 'atwood', '4-4 摩擦力': 'friction', '5-1 圓周運動': 'conical-pendulum', '5-2 簡諧運動': 'oscillation',
  克卜勒行星運動: 'kepler', 人造衛星與雙星: 'kepler', '6-1 克卜勒行星運動': 'kepler', '6-3 人造衛星與雙星': 'kepler',
  '移動平衡：共點力': 'force-table', 常見之力與移動平衡: 'force-table', 力矩與轉動平衡: 'static-equilibrium',
  角動量: 'rigid-rotation', '1-3 角動量及角動量守恆定律': 'rigid-rotation',
  保守力與力學能守恆: 'ball-race', '7-4 保守力與力學能守恆': 'ball-race', 彈簧與簡諧運動的力學能: 'oscillation', 萬有引力位能與衛星能量: 'kepler', '7-6 重力位能的一般式': 'kepler',
  彈性碰撞: 'elastic-collision', 動能轉移與彈簧緩衝: 'elastic-collision',
  壓力與理想氣體方程式: 'gas-molecules', 理想氣體方程式: 'gas-molecules', '氣室平衡、混合與熱': 'gas-molecules', 氣體動力論: 'gas-molecules',
  波動與聲波: 'wave-graphs', 駐波與共鳴: 'standing-wave', 駐波: 'standing-wave', '水波的反射、折射、干涉與繞射': 'diffraction', 水波的干涉與繞射: 'diffraction',
  '光的折射、偏向與色散': 'refraction', 全反射: 'refraction', 光的折射與全反射: 'refraction', 視深: 'refraction', 薄透鏡與光學儀器: 'lens-mirror', 薄透鏡: 'lens-mirror', 光的本質與雙狹縫干涉: 'n-slit', 光的干涉: 'n-slit', 單狹縫繞射: 'fft-diffraction', 光的繞射: 'fft-diffraction',
  靜電力與平衡: 'electric-field', 電力位能與電位: 'electric-field', '電場、等位線與電力線': 'electric-field', 靜電感應與等位線實驗: 'electric-field', 電場與電位: 'electric-field', 電力線與等位面: 'electric-field',
  電流產生的磁場: 'wire-magnetic-field', 電流的磁效應: 'wire-magnetic-field', 載流導線所受的磁力: 'current-balance', 帶電粒子在磁場中的圓周運動: 'charged-particle', 帶電質點在磁場中的運動: 'charged-particle', 電場與磁場並存的運動: 'charged-particle', 磁通量與冷次定律: 'electromagnetic-induction', 電磁感應: 'electromagnetic-induction', 電磁感應的應用與電磁波: 'motor-generator',
  '電流、電阻與電能': 'dc-circuit', 電阻的串並聯: 'dc-circuit', 電池與柯希荷夫定律: 'dc-circuit', 電路分析: 'dc-circuit', 電表與電阻測量: 'dc-circuit', 電路儀器與電阻的量測: 'dc-circuit',
  電子的發現與油滴實驗: 'charged-particle', 光電效應: 'photoelectric', 波耳氫原子與能階: 'bohr', 波耳氫原子模型: 'bohr', 原子核與放射性: 'radioactive-decay',
  // 學測專區
  萬有引力: 'kepler', 靜電與電磁作用: 'electric-field', 牛頓運動定律: 'newton-second-law', 克卜勒定律與衛星: 'kepler', 電流磁效應: 'wire-magnetic-field', 電與磁的應用: 'motor-generator', 電磁波: 'microwave', 波動: 'wave-graphs', 幾何光學: 'refraction', 物理光學: 'n-slit', 都卜勒效應: 'doppler', 功與力學能: 'ball-race', 熱與能量: 'calorimetry', 核能: 'radioactive-decay', 原子光譜與能階: 'bohr',
};
// 題名比主題更明確時，以題名為準
const KEY = [[/視重|體重計|量體重/, 'elevator'], [/薄膜/, 'thin-film'], [/變壓器|輸電|高壓電/, 'transformer'], [/發電機|馬達/, 'motor-generator'], [/迴旋加速器/, 'cyclotron'], [/喇叭/, 'speaker-interference'], [/面鏡|透鏡/, 'lens-mirror']];
export const simOf = q => q.sim || (KEY.find(([re]) => re.test(q.name || '')) || [])[1] || SEC[q.sec] || '';
export const simSecs = Object.keys(SEC);
export const simLink = (d, t = '去實驗室親手調參數') => d ? `<p class="sim"><a href="${SIM.base}${d}/" target="_blank" rel="noopener">${t}：${SIM.name[d]}</a></p>` : '';
