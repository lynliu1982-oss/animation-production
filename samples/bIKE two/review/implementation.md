# 本版运行与验收

安装 Node.js 后，在此目录执行 `npm ci`、`npm run build`。打开 demo/index.html，或执行 `npm run dev` 后打开终端给出的地址。开发服务器会在场景代码改变后重建并刷新页面。GitHub Pages 显示的是已提交的构建结果，不会自行编译未提交的代码。

视频导出需要 Python、FFmpeg、Playwright Chromium：`pip install -r render/requirements.txt`，再执行 `python -m playwright install chromium`。如使用已有 Chromium，可设置 CHROME_PATH。运行 `python render/export.py --fps 24`。默认从原片时间 0.8 秒开始，导出 30 秒，输出 demo/sample.mp4。渲染不读取原片画面。

有权使用的原片放在本地后，运行 `python render/evidence.py --source 原片路径` 和 `python render/compare.py --source 原片路径`。对照图左为原片，右为程序样片。像素误差仅供诊断，不能直接当作风格相似度。

每轮的代码快照、视频、对照和参数在 versions/；当前版本代码在 src/，光影实现只属于本样片，位于 render/。ledger.json 记录参数变更，可用仓库拆片 Skill 的 replay_ledger.py 检查。当前未达到 90 分，未生成通过版参数或固定方法。

## 尚未通过的关键差异

- 0.8–3.7 秒：原片有逆光树影、细颗粒路面和车轮飞溅；本版车漆、长影和飞溅仍简化。
- 3.7–8.2 秒：桥线和人形虽有逐笔、站起，但线条厚度、接触阴影与原片不同。
- 9.1–11.5 秒：SUMMER 的各字抬起与风筝尾线仍缺原片的颗粒和运动细节。
- 14.3–16.2 秒：花有生长与花瓣展开，原片花心尺度、光照和草叶质感不同。
- 16.2–26 秒：片段、播放器、车和纸飞机的内容及排版仍有简化。
- 26–30.8 秒：雨后高光、树影和全景中各站点的排列与原片差异明显，优先重拆全景场景布局和湿地光照，而非再调全局颜色。
- 原始工程、贴图和灯光参数未提供，不能声称还原了真实插件或数值。若能取得原工程与授权素材，可减少这些不确定性。仅凭成片也可继续逼近，但不能保证 90 分。
