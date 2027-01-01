# 输出契约

样式交付目录与参考库一致：
styles/<id>/STYLE.md：标题、来源与解释、视觉规则、分镜表、画幅/文字、实现和复核。按实际片种增减章节；不是强制套用某一片的剧情。
styles/<id>/style.json：机器可读目录元数据。模板见 templates/style.json。可选来源字段只有有依据时才填写；输出名、目录 id 保持一致。
styles/<id>/demo/index.html：能运行的代表性示例。若依赖模块、素材或构建步骤，随包提供并写明启动方式；能单文件运行时优先单文件。不能用静态截图冒充动画。
analysis/<id>/：source.json、shots.json、evidence.json、frames/、review.md；保留原片和重建差异及授权。公开发布前确认截图许可。

STYLE.md 的分镜表写时间/帧范围、相机与动作、画面验收点；另写色彩材质、镜头语言、运动、文字与音频、禁止项、实现与复核。适用时分 16:9/9:16 写布局，未验证的比例不标支持。

style.json 的 duration/fps/supports/tech 描述实际 demo，不冒充源片参数；源片信息在 source.json。palette 是画面采样色板，角色说明写在 STYLE.md。tech 是已实现技术。可选 benchmarkChannel 仅记录可核验来源，未知统计不编造。无配乐则 bgm=null。原库的排行、栏目、双语标题属于目录信息，不能从视频自动推断，未知写 null 或注明待分配。

每轮参数文件使用 templates/parameters.json 的字段结构，逐镜/对象扩展；来源值与重建值分开。版本目录和最终产物见 references/workflow.md。
