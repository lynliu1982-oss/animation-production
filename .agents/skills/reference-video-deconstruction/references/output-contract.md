# 输出约定

风格交付沿用上游路径与格式：
- styles/<id>/STYLE.md：参考所选上游模板的实际栏目、表头与表达结构；填写本次原片分析。
- styles/<id>/style.json：保留上游字段名、大小写、嵌套和类型。模板见 templates/style.json；原始 133 份数据见 templates/upstream-style-metadata.json。可选字段按所选模板和证据使用，不伪造统计。
- styles/<id>/demo/index.html：可运行的程序化样片，所需依赖随包提供。实际使用的运行时和参数依所选实现。不得用静态图片或原视频冒充重建。

templates/source-template-index.json 记录各模板实际 STYLE.md 栏目/表头、demo 配置、原图卡片和封面路径。卡片不是原片关键帧。上游总预告位于 docs/trailer/launch-trailer-16x9.mp4，不是每套独立视频。按许可使用图片和视频。

独立的分析产物：analysis/<id>/ 保存来源、逐镜证据帧、每轮参数及技术决策、生成样片、对照和评分、ledger.json。通过后保存 accepted-parameters.json、METHOD.md。这些是本 Skill 的工作记录，不是上游 style.json 字段。完整流程见 workflow.md。

## 渲染工具与 Agent 指令
交付时补齐可执行渲染/导出/质检入口与使用方式，并链接仓库现有拆片、制作 Skill。风格代码归对应样片；可复用的导出器不定义画风。详见 four-part-delivery.md。
