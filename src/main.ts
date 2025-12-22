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
  doOCRWithTimer,
  clickText,
  searchByKeyword,
  clickFirstResultAvatar,
  clickUserIconByTemplate,
  runMatchHistoryFlow,
  findAndClick,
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

// // 3. 请求截图权限
// if (!requestScreenCapture()) {
//   toast("❌ 截图权限失败");
//   exit();
// }
// // sleep(1500);

async function start() {
  if (!getPackageName(APP)) {
    toast(`❌ 未安装：${APP}`);
    exit();
  }

  // 2. 启动游戏
  toast("🚀 正在启动游戏…");
  await app.launchApp(APP);
  sleep(1500);

  // 3. 请求截图权限
  if (!requestScreenCapture()) {
    toast("❌ 截图权限失败");
    exit();
  }
  await clickTemplate();
  await findAndClick("Tìm bạn");
  await searchByKeyword(NICKNAME);
  //9. 检查搜索结果并点击
  await clickFirstResultAvatar();

  // //10. 点击用户卡片-头像，进入详情页
  // await clickUserIconByTemplate();

  // //11. 点击Thêm
  // await findAndClick("Thêm");

  // //12. 点击Lịch sử đấu
  // await findAndClick("Lịch sử đấu");

  // //13. 执行战绩浏览主流程
  // toast(`🏃‍♂️ 开始执行战绩浏览脚本…`);
  // await runMatchHistoryFlow(2);

  sleep(1000);
  toast("🎉 脚本执行完毕");
}

start();

// // 5. 找图并点击
// clickTemplate();
// // sleep(1200);

// // 执行
// findAndClick("Tìm bạn");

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
// let ocrResult2 = doOCRWithTimer("Thêm");
// clickText("Thêm", ocrResult2);
// sleep(1200);

// //12. 点击Lịch sử đấu
// let ocrResult3 = doOCRWithTimer("Lịch sử đấu");
// clickText("Lịch sử đấu", ocrResult3);
// sleep(3000)

// //13. 执行战绩浏览主流程
// toast(`🏃‍♂️ 开始执行战绩浏览脚本…`);
// runMatchHistoryFlow(2);
// sleep(1200);
