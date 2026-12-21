// scripts/build-knowledge-network.mjs
// Generates dist/knowledge-network.js with cross-disciplinary associations, prerequisites,
// concept tags, senior-high bridges, and interactive SVG graph generators for all 188 units.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { units, subjects, subjectById } from '../dist/curriculum.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'dist');

// Define knowledge network rules and specific associations for all units
const associations = {
  // Math
  'math-1': {
    prerequisites: [],
    crossLinks: [
      { unitId: 'physics-1', reason: '測量之正負誤差與基準點比較，建立相對坐標直覺', badge: '物理測量' },
      { unitId: 'geography-1', reason: '赤道為緯度0度、本初子午線為經度0度之正負方位基準', badge: '地理經緯' },
      { unitId: 'history-1', reason: '西元紀年以西元元年為基準，公元前後對應數線正負', badge: '歷史時序' }
    ],
    tags: ['基準方向', '絕對值距離', '相反數運算', '數線模型'],
    senior: '高中數學：實數系公理、三角不等式、絕對值方程式與分點公式'
  },
  'math-2': {
    prerequisites: ['math-1'],
    crossLinks: [
      { unitId: 'music-1', reason: '拍號節奏與音符時值依倍數與公因數規律循環', badge: '音樂節奏' },
      { unitId: 'computing-1', reason: '質數判定演算法、質因數分解與RSA現代密碼學基石', badge: '資訊科技' },
      { unitId: 'chemistry-3', reason: '化學反應式分子係數平衡需尋求最小公倍數', badge: '化學計量' }
    ],
    tags: ['質因數分解', '最大公因數', '最小公倍數', '離散規律'],
    senior: '高中數學：輾轉相除法、同餘方程式、二元一次不定方程式整數解'
  },
  'math-3': {
    prerequisites: ['math-1', 'math-2'],
    crossLinks: [
      { unitId: 'physics-1', reason: '微觀物理量與巨觀物理量以10的冪次科學記號表示', badge: '物理數量級' },
      { unitId: 'earth-5', reason: '太陽系行星距離以天文單位AU與光年科學記號計算', badge: '天文尺度' },
      { unitId: 'biology-1', reason: '顯微鏡微米與奈米尺度微觀細胞胞器直徑推算', badge: '細胞生物' }
    ],
    tags: ['分數倒數', '科學記號', '數量級估算', '指數律'],
    senior: '高中數學：常用對數首數尾數、pH值算式、地震芮氏規模能量推算'
  },
  'math-4': {
    prerequisites: ['math-1'],
    crossLinks: [
      { unitId: 'physics-5', reason: '等速度運動位移與時間之一次代數關係式建立', badge: '運動學' },
      { unitId: 'civics-5', reason: '商品供需均衡價格與消費者預算限制式求解', badge: '市場經濟' },
      { unitId: 'chemistry-14', reason: '化學反應限量試劑與生成物莫耳數一元方程求解', badge: '反應計量' }
    ],
    tags: ['等量公理', '移項法則', '代數建模', '未知數求解'],
    senior: '高中數學：一次多項式函數、一次方程應用與線性規劃基礎'
  },
  'math-5': {
    prerequisites: ['math-4'],
    crossLinks: [
      { unitId: 'physics-5', reason: '兩車追趕問題與相對運動聯立方程式求解', badge: '力學運動' },
      { unitId: 'chemistry-14', reason: '兩種混合溶液溶質質量與莫耳數二元聯立平衡', badge: '溶液化學' },
      { unitId: 'civics-12', reason: '兩國兩種產品生產可能曲線與比較利益連立推導', badge: '國際貿易' }
    ],
    tags: ['代入消去', '加減消去', '幾何交點', '二元聯立'],
    senior: '高中數學：二階行列式、克拉瑪公式求解、空間兩平面交線'
  },
  'math-6': {
    prerequisites: ['math-4'],
    crossLinks: [
      { unitId: 'geography-1', reason: '地圖比例尺縮放與實際地表距離正比換算', badge: '地圖學' },
      { unitId: 'physics-5', reason: '牛頓第二運動定律 F=ma：質量固定時加速度與力成正比', badge: '牛頓力學' },
      { unitId: 'chemistry-4', reason: '定溫下溶質質量與溶液質量成正比（溶解度常數）', badge: '化學濃度' }
    ],
    tags: ['正比模型', '反比模型', '比例常數', '生活率比'],
    senior: '高中物理：克卜勒第三定律週期半徑比、波以耳定律氣體反比關係'
  },
  'math-7': {
    prerequisites: ['math-4'],
    crossLinks: [
      { unitId: 'civics-5', reason: '有限預算下之最適消費組合與機會成本邊界', badge: '經濟消費' },
      { unitId: 'health-2', reason: '各類營養素每日攝取容許上限與熱量不等式', badge: '健康營養' },
      { unitId: 'physics-10', reason: '物體靜止條件：外力小於等於最大靜摩擦力不等式', badge: '摩擦力平衡' }
    ],
    tags: ['不等號變向', '邊界條件', '極值門檻', '區間範圍'],
    senior: '高中數學：二元一次不等式圖形、線性規劃最佳解、算幾不等式'
  },
  'math-8': {
    prerequisites: ['math-1'],
    crossLinks: [
      { unitId: 'geography-1', reason: '方格網坐標系與經緯度坐標空間定位法對照', badge: '地理坐標' },
      { unitId: 'physics-5', reason: '質點位置-時間 (x-t) 坐標圖與運動軌跡描點', badge: '運動坐標' },
      { unitId: 'civics-6', reason: '圖表縱軸非零截斷之誤導效應與批判媒體素養', badge: '媒體素養' }
    ],
    tags: ['平面坐標', '象限判別', '平均數中位數', '統計圖表判讀'],
    senior: '高中數學：解析幾何、散佈圖與皮爾森積差相關係數、最小平方法'
  },
  'math-9': {
    prerequisites: ['math-4'],
    crossLinks: [
      { unitId: 'computing-2', reason: '多項式代數符號展開與演算法運算複雜度對照', badge: '運算思維' },
      { unitId: 'physics-15', reason: '動能變化公式展開與完全非彈性碰撞代數化簡', badge: '力學能' },
      { unitId: 'technology-2', reason: '板材分割與邊角料損耗之幾何代數模型', badge: '生活科技' }
    ],
    tags: ['和的平方', '平方差公式', '同類項合併', '面積分割'],
    senior: '高中數學：二項式定理、多項式除法原理、餘式定理與因式定理'
  },
  'math-10': {
    prerequisites: ['math-9'],
    crossLinks: [
      { unitId: 'physics-5', reason: '互相垂直之速度分量向量合成：v = √(vx² + vy²)', badge: '向量合成' },
      { unitId: 'geography-8', reason: '等高線地形圖上兩點水平距離與高程差求實際斜坡長度', badge: '地形測繪' },
      { unitId: 'visual-2', reason: '透視投影深度幾何比例與空間三角測距', badge: '透視美學' }
    ],
    tags: ['主平方根', '畢氏定理', '直角三角形', '空間距離'],
    senior: '高中數學：平面與空間向量長度、正弦定理、餘弦定理、三角函數'
  },
  'math-11': {
    prerequisites: ['math-9'],
    crossLinks: [
      { unitId: 'computing-1', reason: '大數因式分解於非對稱加密中之不可逆應用', badge: '資訊安全' },
      { unitId: 'physics-15', reason: '力學能守恆式因式分解求末速度', badge: '能量守恆' },
      { unitId: 'math-12', reason: '一元二次方程式零乘積性質之因式分解基礎', badge: '代數方程' }
    ],
    tags: ['提公因式', '十字交乘', '平方差分解', '零乘積'],
    senior: '高中數學：一次因式檢驗法、合理根定理、虛根成對定理'
  },
  'math-12': {
    prerequisites: ['math-10', 'math-11'],
    crossLinks: [
      { unitId: 'physics-5', reason: '等加速度落體運動位移求時間：h = v₀t + ½gt²', badge: '自由落體' },
      { unitId: 'civics-9', reason: '二次利潤模型之損益平衡零點求解', badge: '經濟模型' },
      { unitId: 'technology-1', reason: '拋物線拱橋幾何跨距與垂直吊索長度計算', badge: '結構工程' }
    ],
    tags: ['公式解', '判別式', '拋物線零點', '實數根條件'],
    senior: '高中數學：根與係數關係、判別式與圖形相交判定、複數系引進'
  },
  'math-13': {
    prerequisites: ['math-4', 'math-8'],
    crossLinks: [
      { unitId: 'physics-5', reason: 'v-t 圖斜率即加速度，對應一次函數之變化率 a', badge: '加速度斜率' },
      { unitId: 'geography-2', reason: '對流層氣溫垂直遞減率：每上升100公尺降0.6°C一次模型', badge: '氣候氣溫' },
      { unitId: 'music-1', reason: '等差節拍數列與均勻律階梯頻率對照', badge: '律呂節奏' }
    ],
    tags: ['等差數列', '公差', '一次函數', '斜率變化率'],
    senior: '高中數學：等比數列、無窮等比級數、微積分切線斜率與導數'
  },
  'math-14': {
    prerequisites: ['math-10'],
    crossLinks: [
      { unitId: 'technology-2', reason: '桁架結構利用三角形全等不可形變特性維持穩定', badge: '工程力學' },
      { unitId: 'scout-2', reason: '野外地圖作業三角交會定位與幾何方位角標定', badge: '童軍定向' },
      { unitId: 'visual-2', reason: '幾何對稱與古典構圖美學黃金比例', badge: '視覺構圖' }
    ],
    tags: ['三角形全等', 'SSS/SAS/ASA', '幾何演繹', '對應邊角'],
    senior: '高中數學：平面向量內積證明、空間幾何全等與旋轉對稱'
  },
  'math-15': {
    prerequisites: ['math-14'],
    crossLinks: [
      { unitId: 'physics-5', reason: '多力合成平行四邊形定則與正交分解法', badge: '力的合成' },
      { unitId: 'geography-1', reason: '地圖緯線平行投影與正射方位投影性質', badge: '地圖投影' },
      { unitId: 'technology-2', reason: '平行四邊形連桿機械傳動結構與角度保真機構', badge: '機械機構' }
    ],
    tags: ['同位角內錯角', '平行四邊形', '尺規作圖', '幾何平移'],
    senior: '高中數學：向量平移、空間平行與垂直判定、仿射幾何性質'
  },
  'math-16': {
    prerequisites: ['math-6', 'math-14'],
    crossLinks: [
      { unitId: 'earth-12', reason: '月球與太陽視直徑相等之相似三角形日全食成因', badge: '日食幾何' },
      { unitId: 'physics-3', reason: '針孔成像與透鏡成像幾何放大倍率相似形推導', badge: '幾何光學' },
      { unitId: 'geography-1', reason: '航照圖物體影長與實際建築高度比例測量', badge: '航照判讀' }
    ],
    tags: ['相似三角形', '面積比為平方比', '體積比為立方比', '幾何縮放'],
    senior: '高中數學：三角比定義（sin/cos/tan）、平面相似變換、碎形幾何'
  },
  'math-17': {
    prerequisites: ['math-14', 'math-15'],
    crossLinks: [
      { unitId: 'earth-4', reason: '地球自轉赤道線速度與圓周角角速度換算', badge: '地球自轉' },
      { unitId: 'physics-5', reason: '等速率圓周運動向心加速度與切線速度垂直半徑', badge: '圓周運動' },
      { unitId: 'technology-2', reason: '輪軸、齒輪傳動齒數比與圓周角線速度匹配', badge: '機械傳動' }
    ],
    tags: ['圓心角圓周角', '切線垂直半徑', '扇形弧長', '弦心距'],
    senior: '高中數學：圓的方程式、切線方程式、極坐標幾何系統'
  },
  'math-18': {
    prerequisites: ['math-12', 'math-13'],
    crossLinks: [
      { unitId: 'physics-15', reason: '斜向拋體軌跡頂點最高點即重力位能極大值頂點', badge: '拋體運動' },
      { unitId: 'civics-5', reason: '廠商收益二次函數利潤極大化最佳定價策略', badge: '廠商理論' },
      { unitId: 'technology-1', reason: '拋物線懸索橋主纜拉力受力均勻分佈幾何建模', badge: '橋樑結構' }
    ],
    tags: ['配方法', '頂點坐標', '對稱軸', '極大極小值'],
    senior: '高中數學：二次函數圖形平移與伸縮、微分極值檢驗、多項式函數'
  },
  'math-19': {
    prerequisites: ['math-8', 'math-10'],
    crossLinks: [
      { unitId: 'biology-5', reason: '孟德爾獨立分配遺傳法則棋盤格機率計算', badge: '遺傳機率' },
      { unitId: 'civics-6', reason: '選舉民調抽樣代表性與機率誤差解讀批判', badge: '統計素養' },
      { unitId: 'earth-1', reason: '地球球體表面積與地函地核體積比例計算', badge: '地球構造' }
    ],
    tags: ['古典機率', '樣本空間', '空間立體', '表面積體積'],
    senior: '高中數學：條件機率、貝氏定理、二項分布與常態分布'
  },
  'math-20': {
    prerequisites: ['math-14', 'math-15'],
    crossLinks: [
      { unitId: 'physics-5', reason: '物體重心為重力作用中心，支撐點於重心下方可平衡', badge: '力學重心' },
      { unitId: 'geography-1', reason: '三聚落中心等距設施選址（外心/內心幾何應用）', badge: '空間區位' },
      { unitId: 'technology-2', reason: '三腳架底座支撐穩定性與三角形內心重心關係', badge: '結構設計' }
    ],
    tags: ['外接圓圓心', '內切圓圓心', '重心中線2比1', '重心平衡'],
    senior: '高中數學：三角形五心向量坐標表示法、分點公式、向量線性組合'
  },
  'math-21': {
    prerequisites: ['math-6', 'math-16'],
    crossLinks: [
      { unitId: 'chemistry-3', reason: '多種反應物與生成物化學計量係數連比關係', badge: '化學計量' },
      { unitId: 'home-2', reason: '烘焙配方麵粉、糖與奶油連比精準等比例縮放', badge: '家政烹飪' },
      { unitId: 'geography-3', reason: '一二三級產業就業人口結構連比三角形圖判讀', badge: '產業結構' }
    ],
    tags: ['連比性質', '比值常數k', '應用問題列式', '比例分配'],
    senior: '高中數學：空間直線對稱比例式、重心三維坐標分點公式'
  },
  'math-22': {
    prerequisites: ['math-13'],
    crossLinks: [
      { unitId: 'physics-5', reason: '等加速度運動v-t圖梯形求和求位移：s = (v₀+v)t/2', badge: '運動位移' },
      { unitId: 'computing-2', reason: '雙重迴圈累計求和演算法高斯求和優化 O(1)', badge: '演算法優化' },
      { unitId: 'music-1', reason: '泛音列整數頻率階梯累計諧音能量', badge: '音波物理' }
    ],
    tags: ['等差級數', '高斯倒序求和', '梯形公式', '項數公式'],
    senior: '高中數學：sigma求和符號運算、等比級數、無窮級數斂散性'
  },
  'math-23': {
    prerequisites: ['math-14'],
    crossLinks: [
      { unitId: 'chemistry-1', reason: '碳六十巴克球由12個五邊形與20個六邊形幾何密鋪', badge: '分子幾何' },
      { unitId: 'visual-1', reason: '伊斯蘭幾何鑲嵌藝術與平面正多邊形密鋪條件', badge: '幾何美學' },
      { unitId: 'technology-2', reason: '仿生蜂巢正六邊形結構內角120度抗壓均勻性', badge: '仿生工程' }
    ],
    tags: ['內角和', '外角和恆為360', '凸多邊形', '平面密鋪'],
    senior: '高中數學：歐拉示性數（V-E+F=2）、正多面體五種分類證明'
  },
  'math-24': {
    prerequisites: ['math-15'],
    crossLinks: [
      { unitId: 'technology-2', reason: '剪式汽車千斤頂菱形機構頂升與對角線拉伸力學', badge: '千斤頂機構' },
      { unitId: 'visual-2', reason: '正方形與梯形在斜角透視中的幾何形變繪製', badge: '透視畫法' },
      { unitId: 'physics-5', reason: '斜面上重力沿斜面與垂直斜面正交受力矩形分解', badge: '正交分解' }
    ],
    tags: ['矩形菱形正方形', '等腰梯形', '對角線互相垂直', '對角線平分'],
    senior: '高中數學：向量正交基底、二階正交矩陣變換、旋轉矩陣'
  },
  'math-25': {
    prerequisites: ['math-17'],
    crossLinks: [
      { unitId: 'physics-3', reason: '水滴球形透鏡兩次折射一次全反射成彩虹之角度推算', badge: '光學彩虹' },
      { unitId: 'earth-4', reason: '地表經度角距推算與世界時區球面圓弧幾何', badge: '經度時區' },
      { unitId: 'technology-2', reason: '凸輪圓盤邊緣切線推桿角加速度規律', badge: '機械凸輪' }
    ],
    tags: ['弦切角定理', '圓內角圓外角', '圓冪性質', '對角互補'],
    senior: '高中數學：圓冪定理、兩圓根軸方程、反演變換幾何'
  },
  'math-26': {
    prerequisites: ['math-19'],
    crossLinks: [
      { unitId: 'technology-1', reason: '機械工程製圖第一角法與第三角法正投影三視圖', badge: '工程製圖' },
      { unitId: 'chemistry-2', reason: '面心立方與體心立方金屬晶體晶胞空間三視圖堆積', badge: '晶體結構' },
      { unitId: 'earth-1', reason: '地質斷層立體地塊塊狀圖與剖面圖三維空間投影', badge: '構造地質' }
    ],
    tags: ['三視圖', '立體表面積', '空間體積', '正投影圖'],
    senior: '高中數學：空間向量外積、空間平面方程式與法向量、立體多面體'
  },
  'math-27': {
    prerequisites: ['math-8', 'math-19'],
    crossLinks: [
      { unitId: 'biology-12', reason: '生態群落物種體重盒狀圖與環境適應離群值檢定', badge: '生態統計' },
      { unitId: 'geography-3', reason: '世界各國人均收入中位數與四分位距貧富差距對比', badge: '人文地理' },
      { unitId: 'civics-5', reason: '家戶五等分可支配所得與基尼係數貧富不均衡量', badge: '社會經濟' }
    ],
    tags: ['盒狀圖', '四分位距IQR', '極端值離群值', '次數累積曲線'],
    senior: '高中數學：數據標準差、常態分佈68-95-99.7法則、假設檢定'
  },

  // Physics
  'physics-1': {
    prerequisites: ['math-1', 'math-3'],
    crossLinks: [
      { unitId: 'math-3', reason: '估計值最後一位為可疑數字，數值需以科學記號表達', badge: '科學記號' },
      { unitId: 'chemistry-1', reason: '密度為物質特性，排開水法測量固體不規則體積', badge: '物質密度' },
      { unitId: 'earth-1', reason: '花崗岩與玄武岩密度差異導致地殼高低浮沉均衡', badge: '地殼密度' }
    ],
    tags: ['精確值估計值', '控制變因', '密度質量體積', '單位換算'],
    senior: '高中物理：物理量因次分析、有效數字運算法則、測量不確定度評估'
  },
  'physics-2': {
    prerequisites: ['physics-1'],
    crossLinks: [
      { unitId: 'music-1', reason: '音調對應頻率高低、響度對應振幅大小、音色對應波形', badge: '音樂聲學' },
      { unitId: 'earth-11', reason: '地震波P波（縱波波密波疏）與S波（橫波剪切）傳播', badge: '地震縱橫波' },
      { unitId: 'biology-4', reason: '人體耳蝸毛細胞受損與聽力頻率範圍（20~20000 Hz）', badge: '感官生理' }
    ],
    tags: ['波長頻率波速', '橫波縱波', '反射回聲', '共振共鳴'],
    senior: '高中物理：都卜勒效應、波的干涉與繞射、駐波與管弦樂器發聲原理'
  },
  'physics-3': {
    prerequisites: ['physics-1', 'math-14'],
    crossLinks: [
      { unitId: 'math-16', reason: '針孔成像與凸透鏡成像大小比例利用相似三角形推導', badge: '幾何相似' },
      { unitId: 'biology-1', reason: '光學複式顯微鏡物鏡與目鏡兩次凸透鏡放大原理', badge: '光學儀器' },
      { unitId: 'visual-1', reason: '光的三原色加法混色與色料三原色減法混色機制', badge: '色彩科學' }
    ],
    tags: ['反射定律', '折射全反射', '透鏡成像', '實像與虛像'],
    senior: '高中物理：司乃耳定律、薄透鏡造鏡者公式、物理光學雙狹縫干涉'
  },
  'physics-4': {
    prerequisites: ['physics-1'],
    crossLinks: [
      { unitId: 'earth-3', reason: '比熱差異使陸地升溫降溫快於海洋，形成海陸風與季風', badge: '海陸風成因' },
      { unitId: 'chemistry-1', reason: '三態變化吸熱放熱時溫度維持不變（潛熱現象）', badge: '相變潛熱' },
      { unitId: 'biology-8', reason: '植物蒸散作用帶走大量汽化熱維持葉片溫度恆定', badge: '水分蒸散' }
    ],
    tags: ['比熱容量', '傳導對流輻射', '熱平衡', '熱膨脹'],
    senior: '高中物理：熱力學第一定律、理想氣體方程式 PV=nRT、熱機效率'
  },
  'physics-5': {
    prerequisites: ['math-4', 'math-13'],
    crossLinks: [
      { unitId: 'math-13', reason: 'v-t 圖切線斜率即加速度，割線斜率為平均加速度', badge: '斜率變化率' },
      { unitId: 'technology-2', reason: '機械臂減速制動與力矩合力為零維持平衡', badge: '機械動力' },
      { unitId: 'pe-1', reason: '短跑起跑踏板反作用力與擺臂慣性向前加速度', badge: '運動力學' }
    ],
    tags: ['牛頓第一二三定律', '速度加速度', '合力為零', '動量衝量'],
    senior: '高中物理：平面向量拋體運動、動量守恆定律、等速率圓周向心力'
  },
  'physics-6': {
    prerequisites: ['physics-5', 'math-6'],
    crossLinks: [
      { unitId: 'technology-2', reason: '槓桿、滑輪與斜面：省力必費時，功的輸入等於輸出', badge: '簡單機械' },
      { unitId: 'biology-2', reason: '細胞呼吸作用將葡萄糖化學能轉化為ATP熱能與作功', badge: '生物能量' },
      { unitId: 'chemistry-6', reason: '熱化學反應熱焓變與燃燒作功放熱', badge: '反應熱' }
    ],
    tags: ['作功定義W=Fs', '動能重力位能', '力學能守恆', '槓桿原理'],
    senior: '高中物理：保守力與位能梯度、碰撞彈性係數、質點系力學能轉換'
  },
  'physics-7': {
    prerequisites: ['physics-1', 'math-4'],
    crossLinks: [
      { unitId: 'technology-3', reason: '家庭配電110V/220V並聯電路過載安全跳脫機制', badge: '生活用電' },
      { unitId: 'chemistry-9', reason: '電解質水溶液導電游離離子定向移動形成電流', badge: '電解游離' },
      { unitId: 'earth-5', reason: '地球地核鐵鎳對流發電機效應形成保護地磁場', badge: '地球磁場' }
    ],
    tags: ['歐姆定律', '串聯分壓並聯分流', '電功率P=IV', '右手開掌定則'],
    senior: '高中物理：克希荷夫電路定律、馬克士威電磁方程式、電容與電感'
  },
  'physics-8': {
    prerequisites: ['physics-1', 'physics-5'],
    crossLinks: [
      { unitId: 'earth-1', reason: '地殼岩石板塊漂浮於地函軟流圈上之艾里地殼均衡說', badge: '地殼均衡' },
      { unitId: 'technology-1', reason: '鋼鐵巨輪空心體積增大浮力大於重力之船舶工程', badge: '船舶工程' },
      { unitId: 'biology-3', reason: '硬骨魚類鰾調節氣體體積改變浮力維持懸浮深度', badge: '魚鰾生理' }
    ],
    tags: ['阿基米德原理', '浮力等於排開液重', '浮體沉體', '密度關係'],
    senior: '高中物理：流體靜力學、表面張力、毛細現象與連續方程式'
  },
  'physics-9': {
    prerequisites: ['physics-1', 'physics-8'],
    crossLinks: [
      { unitId: 'earth-3', reason: '海平面一大氣壓等於76公分水銀柱，高壓低壓形成風', badge: '氣壓系統' },
      { unitId: 'biology-3', reason: '血液在動脈血管內之血壓收縮壓舒張壓液壓傳遞', badge: '循環血壓' },
      { unitId: 'technology-2', reason: '帕斯卡原理於油壓千斤頂與汽車煞車油壓傳遞', badge: '油壓液壓' }
    ],
    tags: ['液體壓力P=hd', '大氣壓力托里切利', '帕斯卡原理', '連通管原理'],
    senior: '高中物理：大氣高度分佈指數衰減模型、伯努利流體力學方程式'
  },
  'physics-10': {
    prerequisites: ['physics-5'],
    crossLinks: [
      { unitId: 'technology-2', reason: '汽車輪胎胎紋排水與橡膠抓地摩擦係數安全煞車', badge: '車輛工程' },
      { unitId: 'pe-1', reason: '田徑防滑釘鞋增大正向咬合摩擦力提升推蹬爆發力', badge: '運動防滑' },
      { unitId: 'earth-11', reason: '板塊斷層帶應力累積超過最大靜摩擦力引發地震斷裂', badge: '斷層力學' }
    ],
    tags: ['靜摩擦力動摩擦力', '正向力相關', '接觸面性質', '慣性定律深化'],
    senior: '高中物理：滾動摩擦阻力、斜面臨界滑動角 tanθ = μs、黏滯阻力'
  },
  'physics-11': {
    prerequisites: ['physics-7', 'chemistry-2'],
    crossLinks: [
      { unitId: 'chemistry-2', reason: '原子核正電荷與核外電子負電荷間庫侖靜電吸引力', badge: '原子鍵結' },
      { unitId: 'earth-3', reason: '雷雨雲底部負電荷與地表感應正電荷引發雷電放電', badge: '雷電天氣' },
      { unitId: 'technology-3', reason: '半導體晶片靜電放電防護（ESD）接地與靜電除塵', badge: '電子工程' }
    ],
    tags: ['摩擦起電', '靜電感應', '庫侖定律', '正負電荷守恆'],
    senior: '高中物理：電場與電位、高斯定律、電容充放電與介電質極化'
  },
  'physics-12': {
    prerequisites: ['physics-7'],
    crossLinks: [
      { unitId: 'technology-3', reason: '電磁繼電器、電動機馬達旋轉與音響揚聲器發聲', badge: '電機應用' },
      { unitId: 'earth-5', reason: '太陽黑子強烈磁暴干擾地球電離層無線電通訊', badge: '太空天氣' },
      { unitId: 'biology-4', reason: '醫學核磁共振成像（MRI）超導電磁鐵強磁場掃描', badge: '生醫造影' }
    ],
    tags: ['安培右手定則', '螺線管磁場', '電流磁效應', '電磁鐵強度'],
    senior: '高中物理：必歐-沙伐定律、安培定律環路積分、羅倫茲磁力'
  },
  'physics-13': {
    prerequisites: ['physics-12'],
    crossLinks: [
      { unitId: 'technology-3', reason: '水力、風力與核能電廠交流發電機發電與變壓器傳輸', badge: '綠能發電' },
      { unitId: 'home-3', reason: '電磁爐利用高頻渦電流感應鐵鍋生熱節能烹調', badge: '家電感應' },
      { unitId: 'computing-3', reason: '硬碟磁頭讀寫與非接觸式RFID無線射頻感應識別', badge: '資訊載體' }
    ],
    tags: ['法拉第電磁感應', '冷次定律抗拒變化', '感應電流', '發電機原理'],
    senior: '高中物理：馬克士威電磁感應定律、感應電動勢 ε = -dΦ/dt、渦電流'
  },
  'physics-14': {
    prerequisites: ['physics-3'],
    crossLinks: [
      { unitId: 'biology-1', reason: '油鏡高倍物鏡利用香柏油折射率匹配減少光散射', badge: '顯微折射' },
      { unitId: 'earth-3', reason: '大氣光學現象：海市蜃樓沙漠冷熱空氣折射率不均', badge: '大氣光學' },
      { unitId: 'visual-2', reason: '相機鏡頭光圈景深、焦距與魚眼鏡頭桶形畸變修復', badge: '攝影光學' }
    ],
    tags: ['司乃耳折射定律', '光速與介質', '凸透鏡凹透鏡成像', '屈光度與眼鏡'],
    senior: '高中物理：臨界角與光纖全反射全內反射傳輸、色散稜鏡分光'
  },
  'physics-15': {
    prerequisites: ['physics-5', 'physics-6'],
    crossLinks: [
      { unitId: 'technology-3', reason: '抽蓄水力發電站重力位能與電能循環轉換', badge: '能源儲存' },
      { unitId: 'pe-1', reason: '撐竿跳高運動員動能轉為竿子彈性位能再轉為重力位能', badge: '田徑力學' },
      { unitId: 'earth-12', reason: '人造衛星近地點動能大位能小、遠地點位能大動能小', badge: '天體軌道' }
    ],
    tags: ['動能公式½mv²', '重力位能mgh', '力學能守恆', '非保守力作負功'],
    senior: '高中物理：有心力場力學能守恆、第一二宇宙速度、逃逸速度推導'
  },

  // Chemistry
  'chemistry-1': {
    prerequisites: ['physics-1'],
    crossLinks: [
      { unitId: 'physics-4', reason: '物質三態轉變吸放熱與粒子間微觀吸引力打破', badge: '相變微觀' },
      { unitId: 'earth-1', reason: '火成岩、沉積岩與變質岩中多種礦物純物質與混合物', badge: '地質礦物' },
      { unitId: 'technology-1', reason: '合金材料金屬鍵特性與耐磨硬度物理性質改良', badge: '材料工程' }
    ],
    tags: ['純物質混合物', '元素化合物', '物理變化化學變化', '粒子模型'],
    senior: '高中化學：分子間作用力（凡得瓦力、氫鍵）、相圖氣液固三相點'
  },
  'chemistry-2': {
    prerequisites: ['chemistry-1'],
    crossLinks: [
      { unitId: 'physics-11', reason: '原子核外電子層能階躍遷與光譜特定波長發光', badge: '光譜量子' },
      { unitId: 'biology-1', reason: '生命元素C/H/O/N/P/S於生物大分子中的價鍵角色', badge: '生化分子' },
      { unitId: 'earth-1', reason: '地殼最豐富前兩大元素氧與矽構成矽酸鹽礦物骨幹', badge: '地殼元素' }
    ],
    tags: ['質子中子電子', '原子序質量數', '週期表同族特性', '價電子化學鍵'],
    senior: '高中化學：電子組態、包立不相容原理、電負度與八隅體分子軌域'
  },
  'chemistry-3': {
    prerequisites: ['chemistry-1', 'chemistry-2', 'math-4'],
    crossLinks: [
      { unitId: 'physics-6', reason: '化學反應前後原子種類與數目不滅，質量絕對守恆', badge: '守恆定律' },
      { unitId: 'biology-2', reason: '光學反應式 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ 質量平衡', badge: '光合反應' },
      { unitId: 'technology-3', reason: '綠色化學原子經濟效益：反應物轉化為產物比例最大化', badge: '綠色化學' }
    ],
    tags: ['質量守恆定律', '化學方程式平衡', '原子重新排列', '係數比即分子數比'],
    senior: '高中化學：化學計量限量試劑、理論產率與實際產率、道耳吞原子論修正'
  },
  'chemistry-4': {
    prerequisites: ['chemistry-1', 'math-6'],
    crossLinks: [
      { unitId: 'biology-7', reason: '細胞內外滲透壓高低取決於溶液溶質莫耳濃度差', badge: '滲透作用' },
      { unitId: 'earth-2', reason: '海水鹽度（平均千分之35）與全球溫鹽環流驅動', badge: '海洋鹽度' },
      { unitId: 'home-2', reason: '食鹽浸泡防腐與高濃度糖水滲透壓抑制細菌生長', badge: '食品防腐' }
    ],
    tags: ['重量百分濃度', '溶解度曲線', '飽和與未飽和', '結晶析出'],
    senior: '高中化學：體積莫耳濃度M、百萬分點ppm、依數性質（沸點上升凝固點下降）'
  },
  'chemistry-5': {
    prerequisites: ['chemistry-4'],
    crossLinks: [
      { unitId: 'biology-3', reason: '人體血液緩衝體系維持pH值7.35~7.45極狹窄弱鹼範圍', badge: '血液酸鹼' },
      { unitId: 'earth-6', reason: '大氣二氧化碳增多溶解於海洋造成海洋酸化珊瑚白化', badge: '海洋酸化' },
      { unitId: 'geography-2', reason: '酸雨（pH小於5.0）溶蝕石灰岩古蹟與土壤酸化酸化', badge: '環境災害' }
    ],
    tags: ['pH值酸鹼指示劑', '酸鹼中和放熱', '鹽類生成', '常見強酸弱酸'],
    senior: '高中化學：布忍斯特-羅瑞酸鹼質子論、緩衝溶液、水解反應與弱酸Ka'
  },
  'chemistry-6': {
    prerequisites: ['chemistry-2', 'chemistry-3'],
    crossLinks: [
      { unitId: 'biology-2', reason: '細胞呼吸作用為葡萄糖之多步驟酵素催化氧化還原', badge: '呼吸代謝' },
      { unitId: 'technology-3', reason: '高爐煉鐵焦炭還原赤鐵礦與鋁熱法焊接鋼軌', badge: '冶金技術' },
      { unitId: 'earth-2', reason: '古代地球大氣藍綠菌釋放氧氣導致鐵離子沈澱為帶狀鐵礦', badge: '大氣演化' }
    ],
    tags: ['氧化得氧失電子', '還原失氧得電子', '活性大小順序', '金屬防銹防蝕'],
    senior: '高中化學：氧化數綜合法、電化學半反應式、賈凡尼伏打電池與電解'
  },
  'chemistry-7': {
    prerequisites: ['chemistry-3'],
    crossLinks: [
      { unitId: 'biology-7', reason: '人體內生物催化劑酵素（酶）降低活化能大幅加速反應', badge: '酵素活化能' },
      { unitId: 'home-2', reason: '冰箱冷藏降低溫度減緩細菌代謝繁殖與食品氧化腐敗', badge: '食品保鮮' },
      { unitId: 'physics-4', reason: '溫度升高分子平均動能增加，有效碰撞頻率劇增', badge: '分子運動論' }
    ],
    tags: ['碰撞學說', '表面積濃度溫度催化劑', '反應速率', '有效碰撞'],
    senior: '高中化學：反應速率定律式、活化能阿瑞尼斯方程式、反應機構基元反應'
  },
  'chemistry-8': {
    prerequisites: ['chemistry-7'],
    crossLinks: [
      { unitId: 'earth-3', reason: '石灰岩洞穴鐘乳石沉澱與碳酸鈣-碳酸氫鈣動態平衡', badge: '石灰岩地形' },
      { unitId: 'biology-9', reason: '紅血球血紅素結合氧氣於肺泡與組織間之動態解離平衡', badge: '血紅素解離' },
      { unitId: 'technology-3', reason: '哈伯法製氨高壓中溫反應工業動態平衡最佳化條件', badge: '化學工程' }
    ],
    tags: ['動態化學平衡', '正逆反應速率相等', '勒沙特列原理', '濃度壓力溫度干擾'],
    senior: '高中化學：平衡常數Kc與Kp、反應商Q判斷方向、溶度積常數Ksp'
  },
  'chemistry-9': {
    prerequisites: ['chemistry-2', 'chemistry-4'],
    crossLinks: [
      { unitId: 'physics-7', reason: '電解質水溶液之離子移動傳遞電流與金屬自由電子不同', badge: '離子導電' },
      { unitId: 'biology-4', reason: '神經細胞膜上鈉鉀幫浦維持膜電位與動作電位傳導', badge: '神經傳導' },
      { unitId: 'earth-2', reason: '海水含有大量鈉離子與氯離子等強電解質', badge: '海水離子' }
    ],
    tags: ['阿瑞尼斯解離說', '陰陽離子電中性', '強電解質弱電解質', '酸鹼鹽導電性'],
    senior: '高中化學：晶格能與水合能、凡得霍夫因子、離子活度與酸鹼強弱'
  },
  'chemistry-10': {
    prerequisites: ['chemistry-5', 'chemistry-9'],
    crossLinks: [
      { unitId: 'technology-3', reason: '工業廢水酸鹼中和處理監測與土壤重金屬石灰改良', badge: '環境工程' },
      { unitId: 'biology-9', reason: '腎臟泌尿排泄系統分泌氫離子保留碳酸氫根維持酸鹼', badge: '腎臟調控' },
      { unitId: 'home-2', reason: '小蘇打（碳酸氫鈉）受熱分解產生二氧化碳烘焙膨鬆', badge: '烘焙化學' }
    ],
    tags: ['滴定管與指示劑', '當量點與滴定終點', '常見鹽類溶解性', '正鹽酸式鹽'],
    senior: '高中化學：酸鹼滴定曲線反曲點計算、多元弱酸滴定、鹽類水解pH計算'
  },
  'chemistry-11': {
    prerequisites: ['chemistry-2', 'chemistry-6'],
    crossLinks: [
      { unitId: 'earth-1', reason: '古代動植物遺骸深埋地底經高溫高壓轉化為石油天然氣', badge: '化石燃料' },
      { unitId: 'civics-6', reason: '全球暖化碳排放溫室效應與化石能源過渡至再生能源', badge: '永續能源' },
      { unitId: 'biology-2', reason: '碳循環骨幹：有機化合物於生物圈與岩石圈循環', badge: '碳循環' }
    ],
    tags: ['烴類烷烯炔', '醇醛酸酯官能基', '化石燃料分餾', '同分異構物'],
    senior: '高中化學：有機化學命名法、芳香族化合物、官能基有機合成反應'
  },
  'chemistry-12': {
    prerequisites: ['chemistry-11'],
    crossLinks: [
      { unitId: 'biology-1', reason: '生命天然聚合物：蛋白質由胺基酸縮合、核酸由核苷酸聚合', badge: '生物大分子' },
      { unitId: 'technology-1', reason: '熱塑性塑料與熱固性塑料於工業設計模具加工之選用', badge: '塑膠材料' },
      { unitId: 'civics-6', reason: '微塑膠海洋污染、塑膠回收編號1~7辨識與循環經濟', badge: '塑膠環保' }
    ],
    tags: ['加成聚合縮合聚合', '熱塑性熱固性', '天然聚合物合成聚合物', '食品容器安全'],
    senior: '高中化學：高分子材料結構、超分子化學、導電高分子與生醫材料'
  },
  'chemistry-13': {
    prerequisites: ['chemistry-1', 'chemistry-3'],
    crossLinks: [
      { unitId: 'earth-3', reason: '地球大氣層氮氣78%、氧氣21%、氬氣0.9%之組成維持', badge: '大氣成分' },
      { unitId: 'biology-2', reason: '雙氧水二氧化錳製氧氣對應生物體內過氧化氫酶保護', badge: '抗氧化酶' },
      { unitId: 'technology-3', reason: '工業液態空氣分餾製備高純度氮氣與液態氧氣', badge: '氣體工業' }
    ],
    tags: ['排水集氣法', '氧氣二氧化碳製備', '助燃性與不可燃', '空氣成分'],
    senior: '高中化學：氣體莫耳體積STP、道耳吞分壓定律、范德華真實氣體方程式'
  },
  'chemistry-14': {
    prerequisites: ['chemistry-2', 'chemistry-3', 'math-4'],
    crossLinks: [
      { unitId: 'math-3', reason: '亞佛加厥數 6.02×10²³ 莫耳科學記號數量級概念', badge: '科學記號' },
      { unitId: 'physics-1', reason: '微觀粒子計數與巨觀克質量間之亞佛加厥橋樑', badge: '物理微觀' },
      { unitId: 'biology-2', reason: '1莫耳葡萄糖徹底氧化分解生成6莫耳二氧化碳之產量', badge: '代謝計量' }
    ],
    tags: ['莫耳數n=M/MW', '亞佛加厥常數', '化學計量四部曲', '限量試劑'],
    senior: '高中化學：化學反應計量熱化學方程式、溶液反應當量與氧化還原滴定'
  },

  // Biology
  'biology-1': {
    prerequisites: ['physics-1'],
    crossLinks: [
      { unitId: 'physics-3', reason: '光學顯微鏡凸透鏡焦距放大與上下顛倒左右相反成像', badge: '光學成像' },
      { unitId: 'chemistry-2', reason: '碳水化合物、脂質、蛋白質核酸之元素組成', badge: '化學元素' },
      { unitId: 'technology-1', reason: '仿生工程：模仿植物葉綠體奈米結構開發人造光合元件', badge: '仿生科技' }
    ],
    tags: ['細胞學說', '細胞核粒線體葉綠體', '動植物細胞差異', '顯微鏡操作'],
    senior: '高中生物：原核與真核細胞胞器超微結構、內共生學說、細胞骨架'
  },
  'biology-2': {
    prerequisites: ['biology-1', 'chemistry-3'],
    crossLinks: [
      { unitId: 'chemistry-6', reason: '光合作用水的光解為氧化反應、碳固定為還原反應', badge: '氧化還原' },
      { unitId: 'earth-6', reason: '森林與海洋浮游植物光合固碳對減緩溫室效應之貢獻', badge: '碳匯調節' },
      { unitId: 'physics-6', reason: '太陽能光能轉為葡萄糖化學能之能量轉化守恆', badge: '能量守恆' }
    ],
    tags: ['光反應碳反應', '粒線體有氧呼吸', 'ATP能量貨幣', '養分檢驗'],
    senior: '高中生物：光合作用光系統I/II、卡爾文循環、電子傳遞鏈與化學滲透'
  },
  'biology-3': {
    prerequisites: ['biology-1', 'physics-9'],
    crossLinks: [
      { unitId: 'physics-9', reason: '心臟肌肉收縮產生心室射血液體壓力推動血液循環', badge: '流體力學' },
      { unitId: 'chemistry-4', reason: '人工腎臟血液透析洗腎利用半透膜溶質擴散透析原理', badge: '溶液擴散' },
      { unitId: 'health-1', reason: '心血管健康保養、高血壓成因與規律有氧運動效益', badge: '心血管健康' }
    ],
    tags: ['體循環肺循環', '開放式閉鎖式', '消化器官與絨毛', '體溫血糖恆定'],
    senior: '高中生物：心動週期、微血管星形假說液體過濾重吸收、自律神經調控'
  },
  'biology-4': {
    prerequisites: ['biology-3', 'chemistry-9'],
    crossLinks: [
      { unitId: 'physics-7', reason: '神經軸突動作電位為鈉離子鉀離子流動產生微弱生物電', badge: '生物電生理' },
      { unitId: 'guidance-1', reason: '交感神經腎上腺素亢奮反應與情緒壓力身心調適機制', badge: '情緒生理' },
      { unitId: 'pe-1', reason: '運動反應時間反射弧傳導途徑與大腦小腦動作協調平衡', badge: '運動神經' }
    ],
    tags: ['中樞神經周圍神經', '反射弧大腦不介入', '內分泌激素回饋', '受器與動器'],
    senior: '高中生物：突觸神經傳導物質、下視丘-腦下垂體軸荷爾蒙負回饋循環'
  },
  'biology-5': {
    prerequisites: ['biology-1', 'math-19'],
    crossLinks: [
      { unitId: 'math-19', reason: '雜交實驗第一子代互交產生顯性隱性3:1機率二項展開', badge: '機率統計' },
      { unitId: 'earth-7', reason: '地層化石紀錄支持生物隨地質年代由簡單演化為複雜', badge: '化石證據' },
      { unitId: 'civics-4', reason: '基因編輯技術CRISPR倫理規範與優生學人權界線', badge: '生命倫理' }
    ],
    tags: ['有性生殖無性生殖', '染色體減數分裂', '天擇說適者生存', '顯性隱性性別'],
    senior: '高中生物：分子生物學中心法則（DNA-RNA-蛋白質）、哈溫平衡定律'
  },
  'biology-6': {
    prerequisites: ['biology-2', 'biology-5'],
    crossLinks: [
      { unitId: 'geography-7', reason: '熱帶雨林、溫帶草原與極地苔原全球生態系分佈地帶性', badge: '生物地理' },
      { unitId: 'physics-6', reason: '生態系能量金字塔10%傳遞定律與熱力學第二定律熵增', badge: '能量遞減' },
      { unitId: 'civics-6', reason: '生物多樣性公約、石虎保育與環境永續社會公民參與', badge: '保育公約' }
    ],
    tags: ['生產者消費者分解者', '能量金字塔10%定律', '食物鏈食物網', '生物放大作用'],
    senior: '高中生物：群集消長（先驅群落至頂極群落）、族群成長邏輯斯諦模型'
  },
  'biology-7': {
    prerequisites: ['biology-1', 'chemistry-7'],
    crossLinks: [
      { unitId: 'chemistry-7', reason: '酵素活性受溫度與pH值影響：蛋白質變性失活', badge: '蛋白質變性' },
      { unitId: 'physics-1', reason: '擴散作用與布朗運動：分子由高濃度往低濃度隨機移動', badge: '布朗運動' },
      { unitId: 'technology-3', reason: '生質柴油與洗潔精利用特定水解酵素低溫催化節能', badge: '酵素工業' }
    ],
    tags: ['簡單擴散促進擴散', '滲透作用水分子', '酵素專一性', '活化能降低'],
    senior: '高中生物：載體蛋白主動運輸、細胞吞噬與胞吐作用、酵素抑制動力學'
  },
  'biology-8': {
    prerequisites: ['biology-2', 'physics-4'],
    crossLinks: [
      { unitId: 'physics-4', reason: '水分子汽化熱高達540卡/克，蒸散作用顯著冷卻葉片', badge: '潛熱冷卻' },
      { unitId: 'earth-2', reason: '森林植被保水涵養水源減緩地表逕流防洪', badge: '水土保持' },
      { unitId: 'chemistry-4', reason: '根毛細胞質濃度高於土壤水分引發吸水滲透壓', badge: '滲透吸水' }
    ],
    tags: ['木質部水分無機鹽', '韌皮部篩管有機養分', '氣孔保衛細胞', '蒸散作用內聚力'],
    senior: '高中生物：毛細現象蒸散流牽引力理論、壓力流假說韌皮部有機物運輸'
  },
  'biology-9': {
    prerequisites: ['biology-3', 'chemistry-5'],
    crossLinks: [
      { unitId: 'chemistry-5', reason: '呼吸排碳調節碳酸濃度維持血漿pH酸鹼度平衡', badge: '酸鹼平衡' },
      { unitId: 'physics-9', reason: '胸腔肋間肌與橫膈膜運動改變胸腔體積產生氣壓差呼吸', badge: '波以耳定律' },
      { unitId: 'health-2', reason: '高蛋白質飲食產生尿素需足夠水分由腎臟排泄減輕負擔', badge: '腎臟保健' }
    ],
    tags: ['肺泡氣體交換', '胸腔氣壓差', '腎元過濾與重吸收', '尿素排泄出汗'],
    senior: '高中生物：含氮廢物演化（氨/尿素/尿酸）、抗利尿激素ADH調節水分'
  },
  'biology-10': {
    prerequisites: ['biology-1', 'biology-5'],
    crossLinks: [
      { unitId: 'math-13', reason: '細胞分裂次數與細胞總數呈等比數列成長 2ⁿ', badge: '等比數列' },
      { unitId: 'health-1', reason: '精子與卵子受精著床過程、胎盤母子物質交換安全', badge: '生殖健康' },
      { unitId: 'civics-7', reason: '人工生殖技術、同性婚姻收養與兒少權利法律保障', badge: '生殖法律' }
    ],
    tags: ['同源染色體複製', '聯會與減數分裂', '配子染色體減半', '體細胞分裂'],
    senior: '高中生物：細胞週期各時期調控點、紡錘絲牽引、染色體互換多樣性'
  },
  'biology-11': {
    prerequisites: ['biology-5', 'math-19'],
    crossLinks: [
      { unitId: 'math-19', reason: '乘法原理計算兩對等位基因獨立分配產生9:3:3:1比例', badge: '排列組合' },
      { unitId: 'health-1', reason: '紅綠色盲與血友病性聯遺傳譜系圖診斷與婚前篩檢', badge: '遺傳諮詢' },
      { unitId: 'civics-4', reason: '反對遺傳基因歧視法規與醫療隱私權保護', badge: '基因隱私' }
    ],
    tags: ['分離律獨立分配律', '等位基因顯隱性', '性染色體XY', '譜系圖推論'],
    senior: '高中生物：不完全顯性、複等位基因（ABO血型）、基因連鎖與互換率'
  },
  'biology-12': {
    prerequisites: ['biology-6', 'civics-6'],
    crossLinks: [
      { unitId: 'geography-7', reason: '全球外來種（福壽螺、綠鬣蜥）入侵擴散與島嶼生物隔離', badge: '外來種生態' },
      { unitId: 'earth-6', reason: '極端氣候棲地破碎化促使物種滅絕速率高出自然背景百倍', badge: '滅絕危機' },
      { unitId: 'civics-6', reason: '聯合國永續發展目標SDGs目標14/15保育海洋陸域生態', badge: 'SDGs目標' }
    ],
    tags: ['遺傳物種生態多樣性', '紅皮書受脅物種', '外來入侵種危害', '就地與遷地保育'],
    senior: '高中生物：保育生物學最小存活族群、島嶼生物地理平衡理論'
  },
  'biology-13': {
    prerequisites: ['biology-4'],
    crossLinks: [
      { unitId: 'guidance-1', reason: '大腦皮質前額葉決策思考與杏仁核情緒衝動之神經機制', badge: '心理神經' },
      { unitId: 'computing-1', reason: '人工類神經網路深度學習演算法模仿生物神經突觸權重', badge: '神經網路' },
      { unitId: 'pe-1', reason: '小腦肌肉協調本體感覺受器維持單腳站立動態平衡', badge: '平衡本體感覺' }
    ],
    tags: ['大腦小腦腦幹', '脊髓反射中心', '植物神經交感副交感', '自主呼吸心跳'],
    senior: '高中生物：腦神經與脊神經分布、邊緣系統記憶鞏固、神經可塑性'
  },
  'biology-14': {
    prerequisites: ['biology-3', 'chemistry-7'],
    crossLinks: [
      { unitId: 'chemistry-7', reason: '胃蛋白酶最適pH為2（強酸）、胰蛋白酶最適pH為8（弱鹼）', badge: '最適酸鹼度' },
      { unitId: 'health-2', reason: '六大類食物於消化道各階段分解產物與平衡膳食金字塔', badge: '營養平衡' },
      { unitId: 'home-2', reason: '嫩精（木瓜酵素）預先水解牛肉筋膜胜肽鍵之烹調應用', badge: '烹調科學' }
    ],
    tags: ['口腔胃小腸消化', '膽汁乳化脂質無酵素', '小腸絨毛吸收', '大腸吸收水分'],
    senior: '高中生物：消化道荷爾蒙胃泌素膽囊收縮素、脂質乳糜微粒淋巴吸收'
  },

  // Earth Science
  'earth-1': {
    prerequisites: ['physics-1', 'chemistry-1'],
    crossLinks: [
      { unitId: 'physics-1', reason: '地函玄武岩質密度3.0高於地殼花崗岩質密度2.7', badge: '地質密度' },
      { unitId: 'history-1', reason: '臺灣位處環太平洋火山地震帶多山崎嶇之歷史聚落分佈', badge: '臺灣地景' },
      { unitId: 'geography-2', reason: '板塊擠壓造成臺灣中央山脈高聳與太魯閣峽谷壯麗地形', badge: '地形構造' }
    ],
    tags: ['地殼地函地核', '板塊邊界張裂聚合', '火成岩沉積岩變質岩', '韋格納大陸漂移'],
    senior: '高中地科：地磁倒轉帶狀異常海底擴張、威爾遜旋回、板塊驅動力地函對流'
  },
  'earth-2': {
    prerequisites: ['physics-1', 'chemistry-4'],
    crossLinks: [
      { unitId: 'geography-2', reason: '臺灣河川短小流急、含砂量大、荒溪型河川特性', badge: '臺灣水文' },
      { unitId: 'biology-8', reason: '森林植被覆蓋固土保水、減少山坡地泥沙侵蝕沖刷', badge: '水土保持' },
      { unitId: 'chemistry-4', reason: '海水鹽度35‰主成分氯化鈉與海底熱泉礦物質沉積', badge: '海水化學' }
    ],
    tags: ['水循環蒸發降水', '侵蝕搬運沉積', '河流下切側蝕', '海流與洋流'],
    senior: '高中地科：全球溫鹽環流、湧升流漁場、海岸地形平衡剖面'
  },
  'earth-3': {
    prerequisites: ['physics-4', 'physics-9'],
    crossLinks: [
      { unitId: 'geography-2', reason: '冬季蒙古高壓東北季風迎風面東北部基隆宜蘭陰雨', badge: '季風氣候' },
      { unitId: 'physics-9', reason: '垂直方向氣壓梯度力與重力平衡（流體靜力平衡）', badge: '靜力平衡' },
      { unitId: 'civics-6', reason: '梅雨鋒面豪雨與夏秋颱風侵襲之災害防救體系應變', badge: '防災體系' }
    ],
    tags: ['對流層天氣變化', '冷鋒暖鋒滯留鋒', '氣壓梯度力與風向', '臺灣梅雨與颱風'],
    senior: '高中地科：科氏力地轉風、溫帶氣旋鋒面演變、颱風熱力結構渦度'
  },
  'earth-4': {
    prerequisites: ['physics-5', 'math-17'],
    crossLinks: [
      { unitId: 'math-17', reason: '地球繞日軌跡橢圓與地軸傾斜23.5度造成太陽直射點移動', badge: '幾何軌道' },
      { unitId: 'geography-1', reason: '地球自轉經度每15度相差1小時全球24時區劃分', badge: '時區劃分' },
      { unitId: 'history-2', reason: '古人依月相朔望陰曆制定農曆二十四節氣指導農耕', badge: '節氣天文' }
    ],
    tags: ['自轉晝夜交替', '公轉四季成因', '地軸傾斜23.5度', '月相盈虧朔望月'],
    senior: '高中地科：天球坐標系、歲差現象、米蘭科維奇冰河期循環週期'
  },
  'earth-5': {
    prerequisites: ['physics-1', 'math-3'],
    crossLinks: [
      { unitId: 'math-3', reason: '光年（9.46×10¹²公里）與天文單位數量級科學記號運算', badge: '天文數量級' },
      { unitId: 'physics-2', reason: '星系光譜紅移現象利用都卜勒效應支持宇宙大爆炸膨脹', badge: '宇宙膨脹' },
      { unitId: 'chemistry-2', reason: '恆星內部核融合反應由氫融合成氦釋放巨大光熱', badge: '核融合' }
    ],
    tags: ['類地行星類木行星', '太陽黑子太陽風', '恆星顏色與表面溫度', '銀河系與宇宙膨脹'],
    senior: '高中地科：哈伯定律、赫羅圖恆星演化星族、宇宙微波背景輻射'
  },
  'earth-6': {
    prerequisites: ['chemistry-6', 'biology-6'],
    crossLinks: [
      { unitId: 'civics-6', reason: '聯合國氣候變遷綱要公約巴黎協定全球升溫控制1.5°C', badge: '國際公約' },
      { unitId: 'geography-7', reason: '北極海冰融化開闢北極航道與太平洋低窪島國淹沒危機', badge: '全球暖化地理' },
      { unitId: 'technology-3', reason: '碳捕捉利用與封存（CCUS）技術與零碳綠能轉型', badge: '淨零碳排' }
    ],
    tags: ['溫室效應二氧化碳', '全球暖化極端氣候', '海平面上升', '聖嬰現象與反聖嬰'],
    senior: '高中地科：同位素古氣候重建、氣候系統正負回饋機制、碳中和路徑'
  },
  'earth-7': {
    prerequisites: ['earth-1', 'biology-5'],
    crossLinks: [
      { unitId: 'biology-5', reason: '標準化石（三葉蟲/恐龍/菊石）判定地層相對年代', badge: '古生物化石' },
      { unitId: 'history-1', reason: '地質相對年代與絕對定年法（碳十四定年）考古學應用', badge: '年代測定' },
      { unitId: 'physics-11', reason: '放射性同位素半衰期核衰變指數衰減定年原理', badge: '核物理定年' }
    ],
    tags: ['地層疊置定律', '截切關係定律', '標準化石相對年代', '放射性同位素絕對年代'],
    senior: '高中地科：地質年代地質柱狀圖、不整合面（角度不整合）、地史大滅絕事件'
  },
  'earth-8': {
    prerequisites: ['earth-1'],
    crossLinks: [
      { unitId: 'geography-2', reason: '菲律賓海板塊與歐亞大陸板塊擠壓形成五大山脈縱谷', badge: '臺灣地形' },
      { unitId: 'physics-5', reason: '板塊每年以約7~8公分持續推擠產生巨大水平地殼應力', badge: '應力變形' },
      { unitId: 'civics-10', reason: '臺灣東部花東縱谷板塊交界處地質公園生態旅遊與創生', badge: '地方創生' }
    ],
    tags: ['歐亞板塊菲律賓海板塊', '中央山脈海岸山脈', '蓬萊造山運動', '花東縱谷縫合帶'],
    senior: '高中地科：造山帶變質相帶、增生楔構造、前陸盆地與地震危害評估'
  },
  'earth-9': {
    prerequisites: ['earth-3', 'physics-9'],
    crossLinks: [
      { unitId: 'geography-2', reason: '夏季西南氣流與地形抬升引發中南部山區土石流災害', badge: '水文災害' },
      { unitId: 'civics-4', reason: '天然災害防救法防汛疏散避難撤離強制處分權責', badge: '法律應變' },
      { unitId: 'technology-3', reason: '氣象雷達回波圖、衛星雲圖與AI數值天氣預報模式', badge: '氣象科技' }
    ],
    tags: ['氣團冷暖性質', '滯留鋒梅雨豪雨', '颱風暴風半徑藤原效應', '寒流強烈大陸冷氣團'],
    senior: '高中地科：熱力斜壓不穩定、潛熱釋放維持颱風強度、大氣邊界層逆溫'
  },
  'earth-10': {
    prerequisites: ['earth-4', 'physics-5'],
    crossLinks: [
      { unitId: 'physics-5', reason: '月球與太陽萬有引力對地球不同部位引力差產生引潮力', badge: '萬有引力' },
      { unitId: 'geography-2', reason: '臺灣海峽潮差巨大（臺中港潮差達4米）適合潮汐發電', badge: '海洋資源' },
      { unitId: 'biology-6', reason: '潮間帶生物（招潮蟹/彈塗魚）適應乾濕週期潮汐節律', badge: '潮間帶生態' }
    ],
    tags: ['引潮力萬有引力差', '大潮與小潮', '滿潮乾潮每日兩次', '朔望月相與潮差關係'],
    senior: '高中地科：開普勒行星運動、拉格朗日潮汐動力理論、潮汐摩擦自轉變慢'
  },
  'earth-11': {
    prerequisites: ['earth-1', 'physics-2'],
    crossLinks: [
      { unitId: 'physics-2', reason: 'P波速度大於S波，利用P-S波到達時間差測定震央距離', badge: '波速時差' },
      { unitId: 'technology-1', reason: '建築物耐震制震阻尼器阻尼結構防震工程設計', badge: '耐震工程' },
      { unitId: 'civics-6', reason: '地震速報手機告警系統（PWS）黃金十秒應變演練', badge: '防災素養' }
    ],
    tags: ['震源震央', '地震規模芮氏規模', '地震震度各地加速度', '活動斷層車籠埔斷層'],
    senior: '高中地科：震源機制解斷層面解、走滑正逆斷層、地震波走時曲線推地核'
  },
  'earth-12': {
    prerequisites: ['earth-4', 'physics-3'],
    crossLinks: [
      { unitId: 'math-16', reason: '日全食成因：太陽直徑是月球400倍、距離也是月球400倍', badge: '相似三角形' },
      { unitId: 'physics-3', reason: '日食觀測本影區（全食）與半影區（偏食）幾何光影', badge: '光影幾何' },
      { unitId: 'history-7', reason: '古代曆法準確預報日食彰顯天人感應與帝王統治合法性', badge: '天文歷史' }
    ],
    tags: ['日全食日環食日偏食', '月全食月偏食半影月食', '黃道白道交角5度', '紅月亮大氣折射'],
    senior: '高中地科：沙羅週期（18年11天）、凌日現象天體角直徑、系外行星凌星探測'
  }
};

// Generic fallback for units not explicitly defined above
function generateDefaultNode(unit) {
  const s = subjectById[unit.subject] || {};
  let domain = s.domain || '全科';
  return {
    prerequisites: [],
    crossLinks: [
      { unitId: 'math-1', reason: `建立${unit.title}之基礎符號抽象模型與邏輯推論`, badge: '基礎思維' },
      { unitId: 'chinese-4', reason: `掌握文本關鍵字詞、長篇資訊與多文本圖表分析`, badge: '語文理解' }
    ],
    tags: [s.name, `${unit.grade}年級核心`, `${domain}素養`, '生活情境遷移'],
    senior: `國中 108 課綱${s.name}核心素養：串聯校內段考實作與跨領域生活情境應用`
  };
}

// Build mapping for all 188 units
const fullNetwork = {};
for (const u of units) {
  if (associations[u.id]) {
    fullNetwork[u.id] = associations[u.id];
  } else {
    // Subject specific defaults for social, language, arts, tech, etc.
    if (u.subject === 'history') {
      fullNetwork[u.id] = {
        prerequisites: ['chinese-2'],
        crossLinks: [
          { unitId: 'geography-2', reason: '歷史事件演變受地形地勢、季風氣候與自然資源深刻制約', badge: '史地交融' },
          { unitId: 'civics-3', reason: '現代民主制度起源於歷史上政制演進、革命與人權法治抗爭', badge: '歷史法政' }
        ],
        tags: ['時序因果', '史料批判', '歷史變遷', '多元觀點'],
        senior: '會考社會 A++ 歷史核心：跨時代因果脈絡、一手史料比對與歷史詮釋題組'
      };
    } else if (u.subject === 'geography') {
      fullNetwork[u.id] = {
        prerequisites: ['math-8', 'geography-1'],
        crossLinks: [
          { unitId: 'history-1', reason: '地理空間環境為人類歷史活動開展之舞臺與物質基礎', badge: '人地關聯' },
          { unitId: 'earth-3', reason: '氣候要素、鋒面雨與洋流循環直接塑造區域自然景觀', badge: '地科氣候' }
        ],
        tags: ['人地關係', '空間分佈', '地圖判讀', '區域差異'],
        senior: '會考社會 A++ 地理核心：比例尺、等高線地形、氣候圖判讀與全球產業互動'
      };
    } else if (u.subject === 'civics') {
      fullNetwork[u.id] = {
        prerequisites: ['chinese-5'],
        crossLinks: [
          { unitId: 'history-4', reason: '憲政民主體系與基本人權保障脫胎於近代歷史人權演進', badge: '人權歷史' },
          { unitId: 'math-7', reason: '經濟學機會成本、市場供需曲線與有限資源不等式配置', badge: '數理經濟' }
        ],
        tags: ['權利義務', '民主制度', '市場經濟', '公共參與'],
        senior: '會考社會 A++ 公民核心：民主憲政、現行法制案例與機會成本供需經濟題組'
      };
    } else if (u.subject === 'chinese') {
      fullNetwork[u.id] = {
        prerequisites: [],
        crossLinks: [
          { unitId: 'history-1', reason: '文學作品反映時代背景與社會心態，以文證史', badge: '文學史料' },
          { unitId: 'civics-1', reason: '多元文化文本閱讀增進對不同族群生活哲學之理解', badge: '文化涵養' }
        ],
        tags: ['閱讀理解', '篇章結構', '修辭意象', '思維表達'],
        senior: '會考國文 A++ 核心：白話長文題組、古今雙文對讀與會考寫作測驗 5–6 級分'
      };
    } else if (u.subject === 'english') {
      fullNetwork[u.id] = {
        prerequisites: [],
        crossLinks: [
          { unitId: 'chinese-1', reason: '英漢雙語語法對比：主詞受詞順序與修飾語前置後置結構', badge: '語言對比' },
          { unitId: 'geography-6', reason: '英語為國際溝通共通語，連結全球文化地景與跨國交流', badge: '國際視野' }
        ],
        tags: ['句型文法', '語境溝通', '閱讀素養', '跨文化理解'],
        senior: '會考英語 A++ 核心：1,200 基礎字彙、長篇閱讀克漏字與原音聽力 21 題滿分'
      };
    } else {
      fullNetwork[u.id] = generateDefaultNode(u);
    }
  }
  // Ensure every single unit's horizon focuses strictly on Taiwan 108 Junior High Curriculum & CAP 5A++
  const subjMeta = subjectById[u.subject] || { name: '國中學科' };
  const capTrackBySubject = {
    math: '會考數學 A++（選擇壓軸＋非選證明）',
    chinese: '會考國文 A++（長文素養＋寫作 5–6 級分）',
    english: '會考英語 A++（閱讀 80%＋聽力 20%）',
    physics: '會考自然 A++（物理實驗與圖表推論）',
    chemistry: '會考自然 A++（粒子觀與化學計量）',
    biology: '會考自然 A++（對照實驗與恆定遺傳）',
    earth: '會考自然 A++（天文板塊與氣象圖表）',
    history: '會考社會 A++（時空因果與史料判讀）',
    geography: '會考社會 A++（地圖等高線與氣候圖）',
    civics: '會考社會 A++（現行法制與生活經濟）'
  };
  const node = fullNetwork[u.id];
  const tagSummary = (node.tags || []).slice(0, 3).join('、') || u.title;
  const linkHint = (node.crossLinks || []).slice(0, 2).map(c => c.badge).filter(Boolean).join('與');
  const capLabel = capTrackBySubject[u.subject] || `國中 108 課綱${subjMeta.name}多元評量與跨域素養`;
  fullNetwork[u.id] = {
    ...node,
    senior: `${capLabel}：以「${tagSummary}」為核心${linkHint ? `，串聯${linkHint}跨科情境與九年級總複習綜合應用` : '，深化段考與九年級跨單元綜合應用'}`
  };
}

// Generate the output JavaScript file
const outCode = `// dist/knowledge-network.js - 108 Curriculum Cross-Disciplinary Knowledge Mesh
// Autogenerated for Zhixing Junior Academy (知行學院)
import { unitById, subjectById } from './curriculum.js';

export const knowledgeNetwork = ${JSON.stringify(fullNetwork, null, 2)};

export function getKnowledgeNode(unitId) {
  return knowledgeNetwork[unitId] || {
    prerequisites: [],
    crossLinks: [],
    tags: ['觀念核心', '課綱必修'],
    senior: '銜接國中段考與教育會考 5A++ 核心素養'
  };
}

export function renderKnowledgeMesh(u) {
  const node = getKnowledgeNode(u.id);
  const prereqUnits = (node.prerequisites || []).map(id => unitById[id]).filter(Boolean);
  const crossLinks = (node.crossLinks || []).map(c => ({
    ...c,
    targetUnit: unitById[c.unitId],
    targetSubject: unitById[c.unitId] ? subjectById[unitById[c.unitId].subject] : null
  })).filter(c => c.targetUnit && c.targetSubject);

  return \`
    <section class="lesson-step knowledge-mesh-section" id="step-knowledge-mesh" aria-labelledby="mesh-title">
      <div class="step-label">KNOWLEDGE MESH / SYNAPSES & PREREQUISITES</div>
      <div class="mesh-header-row">
        <div class="mesh-title-wrap">
          <span class="mesh-icon">🌐</span>
          <div>
            <h2 id="mesh-title" style="margin:0 0 4px;font-size:1.25rem;">跨領域知識網絡與先備脈絡圖譜</h2>
            <p class="muted" style="margin:0;font-size:0.86rem;">拒絕碎片死記！看清概念在 108 課綱知識神經網絡中的位置與跨學科火花。</p>
          </div>
        </div>
      </div>

      <!-- Interactive SVG Concept Synapse Map -->
      <div class="concept-mesh-svg-card">
        <svg class="concept-svg" viewBox="0 0 680 180" width="100%" height="auto" role="img" aria-label="\${u.title} 知識聯絡圖譜">
          <defs>
            <linearGradient id="centerGlow-\${u.id}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#2d5c48"/>
              <stop offset="100%" stop-color="#193e35"/>
            </linearGradient>
            <linearGradient id="prereqGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#eaf3eb"/>
              <stop offset="100%" stop-color="#d3e7d8"/>
            </linearGradient>
            <linearGradient id="crossGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fdf4e3"/>
              <stop offset="100%" stop-color="#faebd0"/>
            </linearGradient>
          </defs>
          <rect width="680" height="180" rx="12" fill="#fafbf9" stroke="#dfe6e1" stroke-width="1.2"/>
          
          <!-- Connectors -->
          <!-- Left Connector (Prerequisites) -->
          <line x1="160" y1="90" x2="340" y2="90" stroke="#8ba896" stroke-width="2" stroke-dasharray="4,4"/>
          <!-- Right Connectors (Cross Links) -->
          <line x1="340" y1="90" x2="520" y2="52" stroke="#d49b42" stroke-width="2"/>
          <line x1="340" y1="90" x2="520" y2="128" stroke="#3b789e" stroke-width="2"/>

          <!-- Left Node: Prerequisites -->
          <g transform="translate(60, 48)">
            <rect width="130" height="84" rx="8" fill="url(#prereqGlow)" stroke="#45825b" stroke-width="1.4"/>
            <text x="65" y="24" font-size="11" font-weight="700" fill="#2d5c48" text-anchor="middle">【先備概念基石】</text>
            <text x="65" y="46" font-size="9.5" fill="#1b362b" text-anchor="middle">\${prereqUnits.length ? (prereqUnits[0].title.slice(0, 8) + '…') : '自學起點 / 直覺經驗'}</text>
            <text x="65" y="66" font-size="8.5" fill="#587467" text-anchor="middle">\${prereqUnits.length > 1 ? ('及其他 ' + prereqUnits.length + ' 個基石') : '穩紮穩打不跳步'}</text>
          </g>

          <!-- Center Node: Current Unit -->
          <g transform="translate(260, 42)">
            <rect width="160" height="96" rx="10" fill="url(#centerGlow-\${u.id})" stroke="#d6fa77" stroke-width="2.2" filter="drop-shadow(0 4px 10px rgba(25,62,53,0.25))"/>
            <text x="80" y="28" font-size="10.5" font-weight="800" fill="#d6fa77" text-anchor="middle">★ 本課核心單元</text>
            <text x="80" y="52" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">\${u.title.length > 9 ? (u.title.slice(0, 9) + '…') : u.title}</text>
            <rect x="25" y="66" width="110" height="18" rx="4" fill="#ffffff" opacity="0.15"/>
            <text x="80" y="79" font-size="9" fill="#e8f7ee" text-anchor="middle">\${u.grade}年級 · \${subjectById[u.subject]?.name || ''}</text>
          </g>

          <!-- Right Top Node: Cross Domain 1 -->
          <g transform="translate(480, 20)">
            <rect width="150" height="64" rx="8" fill="url(#crossGlow)" stroke="#c4821a" stroke-width="1.4"/>
            <text x="75" y="22" font-size="10" font-weight="700" fill="#a06006" text-anchor="middle">⚡ 跨領域觸類旁通</text>
            <text x="75" y="42" font-size="9.5" fill="#2d3733" text-anchor="middle">\${crossLinks[0]?.targetUnit?.title?.slice(0, 9) || '物理/幾何/生活應用'}…</text>
            <text x="75" y="55" font-size="8.5" fill="#755a30" text-anchor="middle">\${crossLinks[0]?.badge || '跨科整合'}</text>
          </g>

          <!-- Right Bottom Node: CAP Horizon -->
          <g transform="translate(480, 96)">
            <rect width="150" height="64" rx="8" fill="#edf4fa" stroke="#3b789e" stroke-width="1.4"/>
            <text x="75" y="22" font-size="10" font-weight="700" fill="#2b5977" text-anchor="middle">🏆 國中會考展望</text>
            <text x="75" y="42" font-size="9" fill="#1e322d" text-anchor="middle">\${node.senior.slice(0, 11)}…</text>
            <text x="75" y="55" font-size="8.5" fill="#4f6e62" text-anchor="middle">段考 × 會考連貫視野</text>
          </g>
        </svg>
      </div>

      <!-- Cards Grid -->
      <div class="mesh-cards-grid">
        <!-- Prerequisites Box -->
        <div class="mesh-card prereq-card">
          <div class="mesh-card-header">
            <span class="mesh-tag prereq">🔗 先備概念基石</span>
            <small class="muted">學本課前，建議先弄懂這些</small>
          </div>
          \${prereqUnits.length ? \`
            <div class="prereq-list">
              \${prereqUnits.map(p => \`
                <a class="prereq-item-link" href="#/lesson/\${p.id}">
                  <span class="prereq-sub-badge">\${subjectById[p.subject]?.name || ''}</span>
                  <strong>\${p.title}</strong>
                  <span class="prereq-arrow">→</span>
                </a>
              \`).join('')}
            </div>
          \` : \`
            <div class="prereq-empty">
              <span>🌱 <strong>本單元為基礎起點</strong>，直接從生活經驗直覺進入即可，無需複雜先備運算！</span>
            </div>
          \`}
        </div>

        <!-- Cross-Discipline Connections Box -->
        <div class="mesh-card cross-card">
          <div class="mesh-card-header">
            <span class="mesh-tag cross">⚡ 跨領域知識突觸</span>
            <small class="muted">跨學科連結，融會貫通</small>
          </div>
          \${crossLinks.length ? \`
            <div class="cross-link-list">
              \${crossLinks.map(c => \`
                <div class="cross-link-item">
                  <div class="cross-link-top">
                    <span class="cross-badge">\${c.badge}</span>
                    <a class="cross-title-link" href="#/lesson/\${c.targetUnit.id}">
                      \${c.targetSubject.name} · \${c.targetUnit.title} ↗
                    </a>
                  </div>
                  <p class="cross-reason">\${c.reason}</p>
                </div>
              \`).join('')}
            </div>
          \` : \`
            <p class="subtle">本主題專注於該領域專屬思維與技法訓練。</p>
          \`}
        </div>
      </div>

      <!-- CAP Horizon & Concept Tags Footer -->
      <div class="mesh-footer-box">
        <div class="mesh-senior-row">
          <span class="mesh-senior-badge">🏆 國中會考延伸視野</span>
          <p class="mesh-senior-desc">\${node.senior}</p>
        </div>
        <div class="mesh-tags-row">
          <span class="subtle">💡 核心概念心智標籤：</span>
          <div class="mesh-tags-list">
            \${(node.tags || []).map(t => \`<span class="mesh-concept-chip">#\${t}</span>\`).join('')}
          </div>
        </div>
      </div>
    </section>
  \`;
}
`;

fs.writeFileSync(path.join(distDir, 'knowledge-network.js'), outCode, 'utf8');
console.log('✔ Successfully generated dist/knowledge-network.js with all 188 units!');
