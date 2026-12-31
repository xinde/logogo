# 小龟编程 LogoGo

[开始画画](https://xinde.github.io/logogo/)

选择「彩虹花」，把 `fd 16` 改成 `fd 10`，再点击「运行代码」。`fd` 控制每一步的长度，`rt` 控制向右转的角度。试试改动其中一个数字，观察花朵的变化。

## 使用和部署

- 在仓库根目录运行 `python3 -m http.server 8000`，用新版浏览器打开 `http://localhost:8000/`。需要支持 Web Worker 和 OffscreenCanvas。
- GitHub Pages 选择从 `main` 分支根目录发布，无需安装依赖或构建。所有资源使用相对路径。
- 按 Ctrl / Command + Enter 运行。每次从中心开始，创建独立解释器，最长运行 20 秒。检查代码会在独立画布上试跑当前程序，未执行的分支不一定能查出错误。交互式键盘读取暂不支持。
- 作品名和源代码只存入当前浏览器的 localStorage。清理网站数据会移除作品。下载 PNG 只保留图画，网格和小龟不会导出。

## 安装和离线使用

用 HTTPS 或 localhost 打开页面，等底部出现「已可离线使用」。支持安装的 Chrome 和 Edge 可通过页面底部的「安装小龟编程」或浏览器菜单安装。在 iPhone 或 iPad 上用 Safari 的「分享」→「添加到主屏幕」。首次从新图标启动时保持联网，等离线资源准备好。

离线时可以重新打开页面、查指令、检查和运行代码、保存作品、导出图片。浏览器与独立应用可能使用不同的本地存储。清除网站数据后需要重新联网加载。

## 维护

更新网页、图标或引擎时，同步更新 `sw.js` 的资源列表并递增缓存版本。新版本下载完整后，关闭所有旧版标签页和应用窗口，下次打开就会启用。保留当前窗口可以继续编辑，关窗前记得保存作品。

`app.js` 中的 `samples`、`hints` 和 `docs` 分别定义示例、对应挑战和中文语法条目。`engine.js` 使用独立线程运行 [Joshua Bell 的 jslogo](https://github.com/inexorabletash/jslogo/tree/26dfcac41daa4477182ce7c1a00acbd913ab5fd5)，设置了 8 到 19 号彩虹色和前进、后退的演示速度。`vendor` 内的上游脚本保留原样，采用 Apache License 2.0，版权声明及许可全文见该目录。
