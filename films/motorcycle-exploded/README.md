# 摩托车拆解 · Back 系列

15 秒程序化网页短片。使用 Three.js / WebGL 实时渲染，所有摩托车部件由代码生成，不使用 AI 图片或 Blender。它复用 `samples/bike-light-preview/render/wet-street.js` 的灯光、色彩管理、湿地反射与沥青材质，以及 Back 样片中已有的贴图/HDR。

## 打开
直接打开 `dist/index.html`。支持 WebGL 的浏览器可播放、暂停、拖动时间轴和重置。默认全景镜头，可切换整车跟拍或全场俯视。若 iPhone 的文件预览不运行脚本，请使用发布的网页地址在 Safari 打开。所有贴图打包在 HTML 中。

## 源码与构建
```sh
npm ci
npm run build
npm run dev
```
开发服务器在 http://localhost:5174，修改源码后自动刷新。模型在 `src/motorcycle.js`；镜头、拆解时序和标注在 `src/main.js`；页面模板在 `src/template.html`。

## 镜头
- 0–2.4 秒：整车环绕展示
- 2.4–6 秒：外壳与前后轮分离
- 6–10 秒：动力、排气与传动展开
- 10–11.8 秒：分解展示与标注
- 11.8–15 秒：回装

## 范围
这是概念摩托车的可视化拆解，不是维修手册或可制造的 CAD 装配。零件拆分为刚性总成；并非逐颗螺丝真实拆卸。不同设备的 WebGL 性能与画质可能不同。
