// const APP = "Telegram";
// const TEXT = "这是测试文本";

// const msg = (t: string) => {
//     console.log(t);
//     toast(t);
// };

// function waitUntil(fn: any, timeout: number): boolean {
//     let t = timeout / 100;
//     while (t-- > 0) {
//         if (fn()) return true;
//         sleep(100);
//     }
//     return false;
// }

// // 确保 Telegram 启动
// if (!getPackageName(APP)) {
//     msg(`❌ 未安装：${APP}`);
//     exit();
// }
// msg(`✅ 已安装：${APP}`);

// if (!app.launchApp(APP)) {
//     msg(`❌ 启动失败：${APP}`);
//     exit();
// }
// msg(`🚀 已启动：${APP}`);

// sleep(500)
// // 打开 Telegram 深链（跳过浏览器）
// app.startActivity({
//     action: "android.intent.action.VIEW",
//     data: "https://t.me/+VvqTr-2EFaZhYzA1"
// });

// className("android.widget.EditText").waitFor()
// const editor = className("android.widget.EditText").findOne();
// editor.click();
// sleep(300);
// editor.setText(TEXT);
// waitUntil(() => editor.text() === TEXT, 2000);

// className("android.view.View").desc("Send").findOne().click()