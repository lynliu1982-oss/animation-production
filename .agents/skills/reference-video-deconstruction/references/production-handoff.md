# 拆片到制作的交接

## 输出目录建议
```
reference-analysis/
  source.json                 来源、版本、授权与媒体信息
  STYLE.md                    跨镜头风格规则和证据
  style-contract.json         可机读规则，见模板
  shots.json                  逐镜时间与参数
  manifest.json               关键帧时间与文件索引
  frames/                     时间码截图
  sheets/                     分镜联系表
  acceptance.md               对照标准、差异与待验证项
```
截图只存于获授权的位置，不默认公开发布。原片、工程、重建版分别标识。素材许可和来源单独记录。

## 制作 Skill 的读取顺序
先读 STYLE 与风格契约，再读分镜、关键帧和验收项；已有 demo/core 时优先复用并核对版本。把每个规则对应到可运行代码或工具设置。先做代表性难点，再逐镜扩展。每次改参数保存版本，并重新检查受影响镜头。
无法满足风格或工具限制时报告差距，不用静态图假装动画。验收以实际播放和同时间码比较为准。用户没有要求发布时，不自动公开。

## 运行提帧
在仓库根目录执行：
```sh
python .agents/skills/reference-video-deconstruction/scripts/extract_reference.py input.mp4 --out analysis
```
依赖 ffmpeg、ffprobe；联系表另需 Pillow，或加 `--no-sheets`。手工校正切点后用 `--shots shots.json` 指定镜头区间；复杂动作可用 `--interval 0.25` 加密采样。自动切点会把快速运动误判为切镜，也可能漏掉溶解，必须人工复核。按实际帧率逐帧检查关键动作时，使用更密的间隔并核对源时间戳。
