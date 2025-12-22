/* eslint-disable */
// @ts-nocheck
const MATCH_THRESHOLD = 0.55;
const SEARCH_ICON_PATH = "/sdcard/search_icon.jpg";
const USER_ICON_PATH = "/sdcard/user.jpg";
const TEMPLATE_PATH = "/sdcard/avatar.jpg";
let RUN = true; // 全局运行标志，用于中途停止脚本

export function stopRun() {
  RUN = false;
  toast("🛑 已停止战绩遍历");
}

function postData() {
  sleep(1200);
  console.log("📡 上传战绩详情数据中...");
  let img = captureScreen();
  let ocr = gmlkit.ocr(img, "vi");
  console.log("📝 详情页 OCR 结果:", ocr.text);
  // console.log('📝 详情页 OCR 结果:');
  // let match = parseMatchDetail(ocr);

  // let match = parseMatchDetailFromText(ocr.text);
  // console.log("✅ 结构化战绩数据:");
  // console.log(JSON.stringify(match, null, 2));

  // log('📝 详情页 OCR 结果:', result.text);

  // 实现数据上传逻辑

  // 当判断后端最近一条数据时间想相等时中断战绩查询
  // stopRun();
  sleep(1200);
  backToMatchList();
}

//顶部战绩时间坐标
function getMatchTimeRangePoint() {
  let cacheTop = loadCoord("history_top_time");
  let cacheBottom = loadCoord("history_bottom_time");

  if (cacheTop && cacheBottom) {
    console.log("📌 使用缓存的战绩时间范围:", cacheTop, cacheBottom);
    return {
      top: cacheTop,
      bottom: cacheBottom,
    };
  }

  let img = captureScreen();
  let ocr = gmlkit.ocr(img, "vi");
  if (!ocr || !ocr.children) return null;

  let timeRegex = /\b\d{2}\/\d{2}\s\d{2}:\d{2}\b/;
  let candidates = [];

  for (let i = 0; i < ocr.children.length; i++) {
    let block = ocr.children[i];
    if (!block.children) continue;

    for (let j = 0; j < block.children.length; j++) {
      let line = block.children[j];
      if (!line.text || !line.bounds) continue;

      if (timeRegex.test(line.text)) {
        let b = line.bounds;
        let cx = (b.left + b.right) / 2;
        let cy = (b.top + b.bottom) / 2;

        candidates.push({
          text: line.text,
          x: cx,
          y: cy,
        });
      }
    }
  }

  if (candidates.length === 0) {
    console.log("⚠️ 未找到任何战绩时间");
    return null;
  }

  // 按 y 排序
  candidates.sort((a, b) => a.y - b.y);

  let top = candidates[0];
  let bottom = candidates[candidates.length - 1];

  console.log("⏱ 顶部战绩:", top.text, top.x, top.y);
  console.log("⏱ 底部战绩:", bottom.text, bottom.x, bottom.y);

  saveCoord("history_top_time", top.x, top.y);
  saveCoord("history_bottom_time", bottom.x, bottom.y);

  return {
    top: { x: top.x, y: top.y },
    bottom: { x: bottom.x, y: bottom.y },
  };
}

function getCurrentPageMatchTimes() {
  sleep(1200);
  let img = captureScreen();
  let ocr = gmlkit.ocr(img, "vi");
  if (!ocr || !ocr.children) return [];

  let timeRegex = /\b\d{2}\/\d{2}\s\d{2}:\d{2}\b/;
  let list = [];

  let blocks = ocr.children;
  for (let i = 0; i < blocks.length; i++) {
    let block = blocks[i];
    if (!block.children) continue;

    let lines = block.children;
    for (let j = 0; j < lines.length; j++) {
      let line = lines[j];
      if (!line.text || !line.bounds) continue;
      if (!timeRegex.test(line.text)) continue;

      let b = line.bounds;
      list.push({
        text: line.text,
        x: Math.floor((b.left + b.right) / 2),
        y: Math.floor((b.top + b.bottom) / 2),
      });
    }
  }

  // y 从小到大
  list.sort((a, b) => a.y - b.y);
  return list;
}

function openMatchDetail(item) {
  if (!RUN) return false;
  console.log("👉 点击战绩:", item.text, item.x, item.y);
  sleep(1200);
  click(item.x, item.y);
  sleep(1200);

  // 等详情页加载（你可以后面改成更精确判断）
  postData();
  return true;
}

function backToMatchList() {
  // 先查缓存
  let coord = loadCoord("Lịch sử đấu(back)");
  if (coord) {
    console.log("📌 使用缓存坐标点击:", "Lịch sử đấu(back)", coord.x, coord.y);
    click(coord.x, coord.y);
    return true;
  }
  sleep(1200);
}

export function runMatchHistoryFlow(maxTimes = 1) {
  console.log("🏁 开始战绩遍历，最多循环次数:", maxTimes);
  let lastTopTime = null;

  for (let round = 0; round < maxTimes && RUN; round++) {
    console.log(`🔁 第 ${round + 1} 次循环`);
    sleep(1200);
    let list = getCurrentPageMatchTimes();
    console.log("🕒 当前页战绩时间列表:", list.map((i) => i.text).join(", "));
    if (list.length === 0) {
      console.log("⚠️ 当前页未识别到战绩");
      break;
    }

    let curTopTime = list[0].text;
    console.log("⏱ 当前顶部时间:", curTopTime);

    // 👉 到底判断
    if (curTopTime === lastTopTime) {
      console.log("🛑 顶部时间未变化，已到底");
      break;
    }
    lastTopTime = curTopTime;

    sleep(1200);
    if (list.length > 0) {
      for (let item of list) {
        if (!RUN) break;
        sleep(1200);
        let ok = openMatchDetail(item);
        if (!ok) break;
      }
      if (!RUN) break;
      console.log("⬆️ 上滑查看更多战绩");
      sleep(1200);
      swipeUpHistory();
    }
  }

  console.log("✅ 战绩遍历完成");
}

/**
 * 上滑查看更多战绩
 * ocr识别是横向坐标系
 * device.width 是竖向坐标系
 * swipe是横向坐标系
 */
export function swipeUpHistory() {
  let range = getMatchTimeRangePoint();
  if (!range) {
    console.log("❌ 无法获取战绩时间范围，放弃滑动");
    return;
  }

  let { top, bottom } = range;

  // 使用时间列的 x，避免歪
  let x = Math.floor(top.x);

  // 起点：最后一条时间
  let y1 = Math.floor(bottom.y);

  // 终点：第一条时间
  let y2 = Math.floor(top.y);

  console.log("⬆️ 战绩滑动:", x, y1, "->", x, y2);

  // swipe(x, y1, x, y2, 1300);
  gesture(1250, [x, y1], [x, y2]);
  sleep(1500);
}

/**
 * ===============================
 * 📦 storages 替代文件缓存
 * ===============================
 */
const STORAGE_NAME = "iPK:coord-cache";
const coordStorage = storages.create(STORAGE_NAME);

function storageKey(key) {
  return "iPK:" + key;
}

export function clickUserIconByTemplate() {
  // ① 先用缓存
  let cache = loadCoord("user_icon");
  if (cache) {
    console.log("📌 使用缓存点击用户头像:", cache.x, cache.y);
    click(cache.x, cache.y);
    sleep(1200);
    return true;
  }

  // ② 读取模板
  let tpl = images.read(USER_ICON_PATH);
  if (!tpl) {
    toast("❌ 用户头像模板不存在");
    return false;
  }

  // ③ 截图 + 模板匹配
  let screen = captureScreen();
  let res = images.matchTemplate(screen, tpl, {
    threshold: 0.65,
    max: 3, // 够用了，避免误匹配
  });

  if (!res || res.matches.length === 0) {
    console.log("❌ 未匹配到用户头像");
    toast("未找到用户头像");
    return false;
  }

  // ④ 取最优匹配（第一个）
  let m = res.matches[0];
  let x = m.point.x + tpl.getWidth() / 2;
  let y = m.point.y + tpl.getHeight() / 2;

  console.log("👤 找到用户头像:", x, y, "similarity:", m.similarity);

  // ⑤ 点击
  click(x, y);
  sleep(1200);

  // ⑥ 缓存坐标
  saveCoord("user_icon", x, y);

  return true;
}

export function getAvatarFromResultTitle(bounds) {
  const x = bounds.left + 90;
  const y = bounds.bottom + 110;

  return { x, y };
}

export function findSearchResultTitle(ocrResult) {
  if (!ocrResult || !ocrResult.children) return null;

  for (let i = 0; i < ocrResult.children.length; i++) {
    const block = ocrResult.children[i];
    if (!block.children) continue;

    for (let j = 0; j < block.children.length; j++) {
      const line = block.children[j];
      if (!line.text) continue;

      const text = normalizeVN(line.text);

      // 兼容：kết quả / kết quà
      if (text.includes("tim ket")) {
        console.log("🎯 找到搜索结果标题:", line.text, line.bounds);
        return line.bounds;
      }
    }
  }
  return null;
}

export function clickFirstResultAvatar() {
  console.log('aaa')
  // ① 先用缓存
  let cache = loadCoord("first_result_avatar");
  if (cache) {
    console.log("📌 使用缓存点击搜索结果头像:", cache.x, cache.y);
    click(cache.x, cache.y);
    return true;
  }

  // ② OCR 查找
  let img = captureScreen();
  let ocr = gmlkit.ocr(img, "vi");

  let titleBounds = findSearchResultTitle(ocr);
  if (!titleBounds) {
    toast("❌ 未找到『Tìm kết quả』");
    return false;
  }

  let avatar = getAvatarFromResultTitle(titleBounds);

  console.log("👤 点击搜索结果头像:", avatar.x, avatar.y);
  click(avatar.x, avatar.y);

  // ③ 缓存
  saveCoord("first_result_avatar", avatar.x, avatar.y);

  return true;
}

export function searchByKeyword(keyword: string) {
  const icon = findSearchIconByTemplate();
  if (!icon) return false;

  const input = getInputFromSearchIcon(icon);
  if (!input) return false;

  // 1️⃣ 点击输入框
  click(input.x, input.y);
  sleep(300);

  // 2️⃣ 输入关键词
  setText("");
  sleep(100);
  setText(keyword);
  sleep(500);

  // 4️⃣ 再点搜索图标
  click(icon.x, icon.y);
  sleep(500);
  console.log("收起键盘");
  click(icon.x, icon.y);
  console.log("点击搜索图标");
  sleep(1200);

  // console.log("🔍 已搜索:", keyword);
  return true;
}

/**
 * 定时器方式查找搜索图标
 * @param {number} intervalMs 轮询间隔，建议 300~500
 * @param {number} maxTry 最大尝试次数
 * @param {(pos:{x:number,y:number})=>void} onFound
 * @param {()=>void} onTimeout
 */
export function findSearchIconByTemplate() {
  sleep(1500);
  let cache = loadCoord("search_icon");
  if (cache) return cache;

  let tpl = images.read(SEARCH_ICON_PATH);
  if (!tpl) {
    toast("❌ 搜索图标模板不存在");
    return null;
  }

  let screen = captureScreen();
  let res = images.matchTemplate(screen, tpl, {
    threshold: 0.65,
  });

  if (res.matches.length === 0) {
    console.log("❌ 未匹配到搜索图标");
    return null;
  }

  let m = res.matches[0];
  let x = m.point.x + tpl.getWidth() / 2;
  let y = m.point.y + tpl.getHeight() / 2;

  saveCoord("search_icon", x, y);
  console.log("🔍 搜索图标坐标:", x, y);

  return { x, y };
}

export function getInputFromSearchIcon(icon) {
  let cache = loadCoord("nickname_input");
  if (cache) return cache;

  let x = icon.x - 220; // 左偏移
  let y = icon.y;

  saveCoord("nickname_input", x, y);
  return { x, y };
}

/**
 * ===============================
 * 💾 坐标缓存（storages）
 * ===============================
 */
export function saveCoord(key, x, y) {
  coordStorage.put(storageKey(key), { x: x, y: y });
  console.log("💾 坐标已保存 =>", storageKey(key), x, y);
}

export function loadCoord(key) {
  const k = storageKey(key);
  if (!coordStorage.contains(k)) return null;
  return coordStorage.get(k);
}

/**
 * 模板匹配并点击图标（优化版）
 */
export function clickTemplate() {
  let template = images.read(TEMPLATE_PATH);
  if (!template) {
    toast("❌ 模板读取失败: " + TEMPLATE_PATH);
    exit();
  }

  // 无缓存 → 正常模板匹配
  while (true) {
    let screen = captureScreen();
    let result = images.matchTemplate(screen, template, {
      threshold: MATCH_THRESHOLD,
    });

    // 用完就关，防止 image is already closed
    screen.recycle();

    if (result.matches.length > 0) {
      // 先尝试读取缓存
      let coord = loadCoord("avatar");
      if (coord) {
        console.log("📌 使用缓存坐标点击头像:", coord.x, coord.y);
        click(coord.x, coord.y);
        return true;
      }
      let m = result.matches[0];
      let x = m.point.x + template.getWidth() / 2;
      let y = m.point.y + template.getHeight() / 2;

      console.log("找到图标，点击坐标:", x, y);
      template.recycle();
      // ★ 保存坐标
      saveCoord("avatar", x, y);
      click(x, y);
      return true;
    }
  }
}

/**
 * OCR 识别封装（独立函数）
 */
export function doOCR(target) {
  let img = captureScreen();
  let ocrResult = gmlkit.ocr(img, "vi");
  // console.log("📝 OCR 识别结果：");
  // console.log(ocrResult);

  var targetNorm = normalizeVN(target);
  for (var i = 0; i < ocrResult.children.length; i++) {
    var block = ocrResult.children[i];
    if (!block.children) continue;

    for (var j = 0; j < block.children.length; j++) {
      var line = block.children[j];
      if (!line.text) continue;

      var lineNorm = normalizeVN(line.text);

      if (lineNorm.indexOf(targetNorm1) >= 0) {
        return ocrResult;
      }
    }
  }
}

export async function findAndClick(target) {
  // 1. 等待 OCR 完成
  let ocrResult1 = await doOCRWithTimer(target);

  // 2. OCR 找到目标后，再点击
  clickText(target, ocrResult1);
  return true;
}

export function doOCRWithTimer(target, timeout = 5000) {
  const startTime = Date.now();
  const targetNorm = normalizeVN(target);

  return new Promise((resolve, reject) => {
    const timer = setInterval(() => {
      // 超时保护（防止死循环）
      if (Date.now() - startTime > timeout) {
        clearInterval(timer);
        reject(new Error("OCR timeout"));
        return;
      }

      let img = captureScreen();
      if (!img) return;

      let ocrResult = gmlkit.ocr(img, "vi");
      if (!ocrResult || !ocrResult.children) return;

      for (let i = 0; i < ocrResult.children.length; i++) {
        const block = ocrResult.children[i];
        if (!block.children) continue;

        for (let j = 0; j < block.children.length; j++) {
          const line = block.children[j];
          if (!line.text) continue;

          const lineNorm = normalizeVN(line.text);

          if (lineNorm.indexOf(targetNorm) >= 0) {
            console.log("🎯 OCR 找到目标文字:", line.text);
            clearInterval(timer);
            resolve(ocrResult); // 找到目标，结束
            return;
          }
        }
      }
    }, 100);
  });
}

// 去除越南语重音（AutoX.js 兼容版，不使用 normalize）
export function normalizeVN(str) {
  if (!str) return "";
  var from =
    "ÁÀÃẠÄÂẤẦẪẬĂẮẰẴẶáàãạäâấầẫậăắằẵặÉÈẼẸËÊẾỀỄỆéèẽẹëêếềễệÍÌĨỊÏíìĩịïÓÒÕỌÖÔỐỒỖỘƠỚỜỠỢóòõọöôốồỗộơớờỡợÚÙŨỤÜƯỨỪỮỰúùũụüưứừữựÝỲỸỴŸýỳỹỵÿĐđ";
  var to =
    "AAAAAA AAAAA aaaaaa aaaaa EEEEE EEEEE eeeee eeeee IIIII iiii OOOOO OOOOO OOOO ooooo ooooo UUUUU UUUUU uuuuu YYYYY yyyyy Dd";
  var res = "";
  for (var i = 0; i < str.length; i++) {
    let ch = str.charAt(i);
    let index = from.indexOf(ch);
    res += index >= 0 ? to.charAt(index) : ch;
  }
  return res.toLowerCase();
}

/**
 * 点击 OCR 识别到的指定文字（适配 gmlkit 三层结构）
 */
export function clickText(target, ocrResult) {
  // 先查缓存
  let coord = loadCoord(target);
  if (coord) {
    console.log("📌 使用缓存坐标点击:", target, coord.x, coord.y);
    click(coord.x, coord.y);
    return true;
  }

  // 无缓存 → OCR 查找
  var targetNorm = normalizeVN(target);
  var targetNorm1 = normalizeVN("Thông tin kiện tướng");

  for (var i = 0; i < ocrResult.children.length; i++) {
    var block = ocrResult.children[i];
    if (!block.children) continue;

    for (var j = 0; j < block.children.length; j++) {
      var line = block.children[j];
      if (!line.text) continue;

      var lineNorm = normalizeVN(line.text);

      if (lineNorm.indexOf(targetNorm1) >= 0) {
        var b = line.bounds;
        var x = (b.left + b.right) / 2;
        var y = (b.top + b.bottom) / 2;

        console.log("🎯 找到文字：" + line.text + " 坐标：" + x + "," + y);

        // ★ 保存坐标
        saveCoord("Lịch sử đấu(back)", x - 260, y);
      }

      if (lineNorm.indexOf(targetNorm) >= 0) {
        var b = line.bounds;
        var x = (b.left + b.right) / 2;
        var y = (b.top + b.bottom) / 2;

        console.log("🎯 找到文字：" + line.text + " 坐标：" + x + "," + y);
        click(x, y);

        // ★ 保存坐标
        saveCoord(target, x, y);

        return true;
      }
    }
  }

  return false;
}
