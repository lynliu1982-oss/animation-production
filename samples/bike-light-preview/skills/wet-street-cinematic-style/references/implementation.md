# 工具链与起始参数

## 此仓库重建版实际使用
- Three.js 0.188.0 + 浏览器 WebGL：场景、相机、网格与实时渲染。不是原片作者的插件清单。
- Three.js Reflector：场景反射；自定义 GLSL 着色器叠加湿度噪声、模糊与视角衰减。HDRLoader + PMREMGenerator：加载 HDR 环境并生成环境光反射。
- MeshStandardMaterial / MeshPhysicalMaterial：颜色、粗糙度、金属度、清漆、法线和凹凸。CanvasTexture/程序纹理用于粉笔、花瓣等；贴图数据见 src/asset-data.js。
- DirectionalLight、HemisphereLight、软阴影、ACESFilmic 色调映射与 sRGB 输出。时间轴函数控制逐笔显露、翻转、生长与雨滴；esbuild 打包网页。预览视频为离线导出，渲染工具需与网页实时渲染区分。
- 本仓库不能证明原片作者用了什么插件、模型或软件；不要把重建工具说成原片工具。

## 可复用起点
参考 src/full.js 的实际默认值：暖色方向光强度 3、半球光 0.65、环境强度 0.38、曝光 0.94；路面粗糙度 0.48、清漆 0.75、清漆粗糙度 0.16、金属度 0.04。车漆示例见 src/bike-part.js：粗糙度 0.21、清漆 1。数值依赖当前引擎、尺度、灯光和色彩管理，不是跨软件通用保证。新主体要重新校准并按材质拆分。

## 禁止替代
本系列默认 HTML/WebGL 实时运行。Blender 离线渲染、AI 生图、静态截图和旧 MP4 都不能代替可交互场景。仅用户明确改变制作路线时才切换。参考片原作者的软件未知，不从画面猜测插件。
