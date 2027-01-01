# Bike Light Preview

Three.js 自行车场景，34.8 秒时间轴，湿地反射及实时光影参数。手机不支持 WebGL 时可播放视频回退。

## 开发
```sh
npm install
npm run dev
```
打开终端显示的地址。修改 `src/full.js` 或 `src/bike-part.js` 后，本地开发页会自动重载。页面内的光影滑块和 JSON 参数即时生效，不会自动写回仓库。

## 构建
```sh
npm run build
```
输出在 `dist/`。静态站点需要发布新的构建才能看到源码改动。独立 Sites 预览不会自动从 GitHub 同步；需要单独部署。视频回退在 `media/preview.mp4`，修改场景后需重新渲染才会更新。
