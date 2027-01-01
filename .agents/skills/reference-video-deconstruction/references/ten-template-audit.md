# 十套实际模板抽查

核对 doorlessai/explainer-video 的 STYLE.md、style.json 和 demo/index.html。其文档章节因媒介不同而异，下面是字段用途，不是原片原始参数的证明。

| 模板 id | 可借鉴的字段与实现 |
|---|---|
| kurzgesagt-cosmos | 色板角色、形状语言、五镜时间表、横竖屏文字区、随机种子与 Canvas 绘制 |
| algorithm-manim-canvas | 线条/颜色语义、算法状态、逐帧节奏、双画幅布局；Canvas 与向量计算 |
| macbook-3d-showcase | 机身/屏幕材质、灯光、环绕、开合、贴图尺寸；Three.js 与共享建模工具 |
| 3d-globe-network | 地理尺度、投影、海洋与大气着色、航线与标签、镜头和播放 |
| vox-halftone | 地图印刷质感、色彩角色、照片/三维切换、引线、镜头与字幕 |
| amerra-medical-3d | 分镜帧范围、剖面材质和光向、尺度变化、示意限制、实现与检查 |
| agent-swarm-orch | 材质色板、字体规格、转场时长、音效事件、分屏布局与禁止项 |
| ai-risk-creature-fable | 轮廓、分层遮挡、纹理种子、角色动作与节奏；二维绘制结合投影 |
| glb-3d-showcase | 外部资产许可、模型归一化、动画时间、相机、投影碰撞检查 |
| bento-keynote | 瓷/金属材质、格子坐标、镜头段落、横竖屏安全区和反例 |

共同元数据包含 id、station、双语标题/简介、palette、bgm、bestFor、demoTitle、duration、supports、tech；部分有 fps、benchmarkChannel、darkHorses、featured 等可选字段。目录元数据与视觉参数不同，不能从原片推断频道统计或排名。
