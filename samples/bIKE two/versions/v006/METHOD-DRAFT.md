# BIKE TWO 第六轮参数方法草稿

本轮参数源：src/parameters.json。可读参数表：review/parameters.csv。场景特有的几何、材质和动作实现位于 src/full.js、src/bike-part.js、src/road-detail.js 和 render/wet-street.js。未集中到 JSON 的常量仍以代码为准。

## 复现
1. 在本目录运行 npm ci 和 npm run build，打开 demo/index.html。
2. 安装 Python、FFmpeg 和 render/requirements.txt 中的依赖；安装 Playwright Chromium，或通过 CHROME_PATH 指定已安装 Chromium。
3. 运行 python render/export.py --fps 24。样片第 0 秒对应原片 0.8 秒，输出 30 秒，无音轨。
4. 使用有权访问的原片运行 python render/compare.py --source 原片路径。对照每段动作前中后和连续播放，逐项填写 review/issue-implementation.json 的状态及证据。像素指标只是诊断，不等于风格相似度。
5. 未达到 90 分或关键项未通过时，保留未解决问题与下一轮方案，不固定为最终方法。通过后才锁定参数、代码、依赖及验证记录。

## 适用边界
参数为重建选择，不是原工程真实设置。全景布局、光影和动效需要实际对照；音频未验证。本草稿不能保证与原片达到 90%。

## 本轮空间方法
不再在最后几秒把长直线场景淡入另一个全景。以 overview.layout 的站点坐标和尺度为统一世界布局，worldFocus 将逻辑站点路径转换为实际位置；相机和场景使用同一坐标，overview.transition 控制连续拉远和转向。画面内容、光影仍需逐项验收，不能据此宣称达到 90 分。
