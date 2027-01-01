# 动画制作

动画制作总仓库：从样片挑选风格，再在原创影片目录里独立制作。

## 目录
- [样片 samples](samples/README.md)：参考风格、镜头、材质和可运行示例。
- [原创影片 films](films/README.md)：每部自己的影片单独建文件夹，记录采用的样片与改动。
- `.agents/skills/`：通用制作 Skill 和验收流程，可供支持 Codex Skill 的 Agent 读取。

## 使用方式
1. 在 samples 里挑选接近目标的样片，先看视频和 STYLE.md。
2. 在 films 下创建新项目，在项目说明中写明样片路径、要借鉴的风格和需要改变的部分。
3. 让 Agent 读取通用 Skill 和所选样片，按原始需求制作并自行对照验收。

当前 GitHub Pages 发布的是自行车样片预览，不会自动发布其他影片。需要发布新影片时再配置对应入口。

## 新增：摩托车拆解
[源码与说明](films/motorcycle-exploded/README.md) · [HTML 预览](https://lynliu1982-oss.github.io/animation-production/films/motorcycle-exploded/)
共享视觉实现位于 [core/styles/wet-street.js](core/styles/wet-street.js)。它由 Back 样片与摩托车短片共同调用；通用工作流 Skill 仍保持风格中立。
