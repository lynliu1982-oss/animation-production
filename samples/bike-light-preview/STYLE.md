# 蓝色自行车样片：整体画风

风格是**写实环境与彩色粉笔、立体动效结合的电影感街景**，不是“自行车长什么样”。新片可以换成摩托车、飞机或其他主体。

- 光影：自然暖侧光、偏冷补光、空间树影、接触阴影和随视角变化的反射。
- 材质：粗糙沥青与局部湿膜；主体各部件有独立粗糙度、高光和微纹理。粉笔透底、有颗粒，不发霓虹光。
- 画风：自然环境衬托高饱和彩色图形；镜头在场景中连续移动，保持尺度与透视。
- 动效：逐笔绘制、柱体生长、卡片翻起、花朵展开、雨线与落点涟漪；只选符合新片内容的动作。

**完整风格 Skill**：[wet-street-cinematic-style](skills/wet-street-cinematic-style/SKILL.md)。[工具链和参数](skills/wet-street-cinematic-style/references/implementation.md)区分重建版实际用法与原片未知信息。

[查看预览视频](media/preview.mp4) · [网页预览](https://lynliu1982-oss.github.io/animation-production/)

此样片为重建预览，并非原始工程。若要求高度贴近原片，应再对照用户提供的原片逐镜头验收；不能仅凭风格说明保证完全一致。

## 可执行风格实现
共享渲染器配置、光照、沥青材质和湿地反射见 [core/styles/wet-street.js](../../core/styles/wet-street.js)。样片与新片都调用它，不应复制后各自修改。场景特有动作仍在 src/full.js。
