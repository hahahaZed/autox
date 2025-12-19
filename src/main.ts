/* eslint-disable */
// @ts-nocheck

// -------------------------
// 配置区域
// -------------------------
const APP = "Liên Quân Mobile";
// const NICKNAME = "cQQFWKU2NwA=";
const NICKNAME = "eSim164";

import {
  clickTemplate,
  doOCR,
  clickText,
  searchByKeyword,
  clickFirstResultAvatar,
  clickUserIconByTemplate,
  runMatchHistoryFlow
} from "@/fn";

// -------------------------
// 脚本主流程
// -------------------------

// // 1. 检查是否安装
// if (!getPackageName(APP)) {
//   toast(`❌ 未安装：${APP}`);
//   exit();
// }

// // 2. 启动游戏
// toast("🚀 正在启动游戏…");
// app.launchApp(APP);
// sleep(2500);

// 3. 请求截图权限
if (!requestScreenCapture()) {
  toast("❌ 截图权限失败");
  exit();
}
sleep(1500);

// // 5. 找图并点击
// clickTemplate();
// sleep(1200);

// // 6. 点击后执行 OCR（已独立出来）
// let ocrResult1 = doOCR();

// // 7. 点击文字
// clickText("Tìm bạn", ocrResult1);
// sleep(800);

// //8. 搜索 UID
// searchByKeyword(NICKNAME);
// sleep(1200);

// //9. 检查搜索结果并点击
// clickFirstResultAvatar();
// sleep(1000);

// //10. 点击用户卡片-头像，进入详情页
// clickUserIconByTemplate();
// sleep(1200);

// //11. 点击Thêm
// let ocrResult2 = doOCR();
// clickText("Thêm", ocrResult2);
// sleep(1200);

// //12. 点击Lịch sử đấu
// let ocrResult3 = doOCR();
// clickText("Lịch sử đấu", ocrResult3);
// sleep(3000)

//13. 执行战绩浏览主流程
toast(`🏃‍♂️ 开始执行战绩浏览脚本…`);
runMatchHistoryFlow(2);
sleep(1200);



toast("🎉 脚本执行完毕");
