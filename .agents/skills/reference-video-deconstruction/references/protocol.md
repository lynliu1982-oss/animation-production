# 拆片协议

1. 核对来源、许可、媒体版本、时长、分辨率、帧率或时间基、画幅、色彩和音轨。先连续观看，再看关键帧。音频只记录事件和时间；不下载受保护音乐。
2. 用 extract.py 生成候选切点、按时间采样帧和索引。人工校正镜头边界。没有剪切时保留连续镜头，在镜内拆动作段，不把每次物体入场当硬切。
3. 每镜记录画面起点、动作前中后、末帧；复杂动作按源帧率检查。用归一化坐标记录画面位置；有工程时另写世界坐标、单位和真实参数。
4. 对照 field-map 逐类填证据账本与分镜，并按 production-decisions.md 填每镜 scene-plan。观察与推断分离；无法判定的数值留空，记录后续校准方法。确认哪些是跨镜头风格，哪些只是该镜内容。
5. 写 STYLE.md 和 style.json，按实际风格实现 demo。已授权的源工程可复用；只有视频时须自行重建并标明差异。示例应可播放、暂停、按时间确定性跳转，记录实际技术栈。
6. 运行 validate.py；打开 demo 检查关键帧、动作、画幅与文字。记录原片与重建逐项差异，先修影响最大的偏差，再复测。缺证据或无法验证项不得写通过。

示例命令：
python scripts/extract.py input.webm --out analysis/example --step 0.5
python scripts/validate.py styles/example --analysis analysis/example
需要 ffmpeg、ffprobe；抽帧输出目录必须为空。自动检测只产生候选，不证明真实切镜。按需要人工补精确帧。
