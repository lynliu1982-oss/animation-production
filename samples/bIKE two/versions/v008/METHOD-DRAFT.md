# BIKE TWO 第八轮方法草稿

本轮重点处理干地树影与颗粒。参数见 src/parameters.json，展开表见 review/parameters.csv，与第七轮差异见 review/parameter-delta.csv。对照问题及方案见 review/round8-findings.csv，91 项状态见 review/issue-implementation.csv。尚未通过 90% 验收。

运行 npm ci、npm run build 生成 HTML。仓库视频由 video-parts 分片组成，可执行 cat video-parts/part-* > demo/sample.mp4 还原。安装 Python、FFmpeg 和 render/requirements.txt 后，使用 Playwright Chromium 或 CHROME_PATH 指定浏览器，运行 python render/export.py --fps 24。使用有权访问的原片运行 python render/compare.py --source 原片路径。输出 30 秒，无音轨；逐项对照动态、材质、镜头和光影，未通过继续修订。
