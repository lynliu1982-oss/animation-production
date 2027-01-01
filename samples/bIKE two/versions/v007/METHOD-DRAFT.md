# BIKE TWO 第七轮方法草稿

尚未达到 90% 验收，不是最终固定方法。src/parameters.json 是本轮参数，review/parameters.csv 为展开表；parameter-delta.csv/json 记录与第六轮差异。91 项问题见 review/issue-implementation.csv/json。

## 复现
运行 npm ci、npm run build。若仓库仅有 video-parts，执行 mkdir -p demo; cat video-parts/part-* > demo/sample.mp4 即可还原导出视频。安装 FFmpeg、Python 和 render/requirements.txt，安装 Playwright Chromium 或用 CHROME_PATH 指定浏览器。执行 python render/export.py --fps 24 导出；本片从原片 0.8 秒起，共 30 秒，无音轨。

## 验收
用有权访问的原片运行 python render/compare.py --source 原片路径。逐项核对连续动作、构图、材质、光影；像素指标仅辅助，不等于风格分。未通过项目保留修改方案和参数变化，继续迭代。
