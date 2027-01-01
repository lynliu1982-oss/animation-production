# 原模板字段：保留原名

来源：[doorlessai/explainer-video](https://github.com/doorlessai/explainer-video)。版本 ec2b64028ac3716a5dda559dec6551c40c164ba5，原仓库 MIT 许可见 templates/UPSTREAM-LICENSE.txt。

templates/upstream-style-metadata.json 保留 133 套原 style.json 的字段名、嵌套结构与值，按原 id 索引；外层索引不是原字段。templates/source-template-index.json 列出每套原始文件路径、style.json 字段类型、STYLE.md 实际栏目/表头、demo 配置项、图片与视频路径。不要把栏目名改写成新的统一字段。

## style.json 原字段
- id
- station
- stationTitleEn
- stationTitleZh
- order
- titleEn
- titleZh
- taglineEn
- taglineZh
- palette
- bgm
- bestForEn
- bestForZh
- demoTitleEn
- demoTitleZh
- duration
- supports
- tech
- fps
- benchmarkChannel
- benchmarkChannel.name
- benchmarkChannel.handle
- benchmarkChannel.url
- benchmarkChannel.subscribers
- benchmarkChannel.subscribersDisplay
- benchmarkChannel.referenceVideo
- benchmarkChannel.referenceTitle
- darkHorses
- darkHorses[]
- darkHorses[].name
- darkHorses[].handle
- darkHorses[].subscribers
- darkHorses[].subscriber_source
- darkHorses[].recent_hit_title
- darkHorses[].recent_hit_url
- darkHorses[].views
- darkHorses[].why_code_can_replicate
- darkHorses[].faceless
- darkHorses[].checked_at
- featured
- featuredRank
- darkHorses[].subscriberSource
- darkHorses[].recentHitTitle
- darkHorses[].recentHitUrl
- darkHorses[].whyCodeCanReplicate
- darkHorses[].checkedAt
- darkHorses[].hit_title
- darkHorses[].hit_url
- darkHorses[].note
- darkHorses[].previous_example_title
- darkHorses[].previous_example_views
- darkHorses[].previous_example_url
- darkHorses[].views_note

不同模板不都有可选字段，保留原来的拼写与大小写，例如 darkHorses 内同时存在不同命名。缺失不凭空补值。原模板的排序、频道和统计是目录数据，不从画面推断。

## STYLE.md
每套使用自己的栏目，不存在统一强制标题。索引中逐套保留 style_sections、table_columns、style_inline_field_labels；按所选模板的实际栏目和表头填原片分析。色板、分镜、光影材质、镜头、动效、字体、音画和验收的具体写法依该模板而定。

## demo
原库通过 demo/index.html 与运行时生成画面。其 ExplainerStage 选项实际出现的字段为 id、title、duration、fps、bg、chapters、captions、events；运行时另支持 bgm、narration、lang、aspect、capture、container。章节常见 start/end/title，字幕 start/end/text，事件 t/sfx/gain。以具体源文件实际使用项为准，原样保留名称。场景专属几何、灯光、材质和运动参数从对应 demo 代码提取，不强造统一字段。

## 图片与视频
原库 docs/cards/<id>.webp 是卡片图，docs/thumbnails/covers/ 下是封面；每套路径已在索引中列出。它们不自动等于原片关键帧。docs/trailer/launch-trailer-16x9.mp4 是总预告，不是每套独立 MP4。各套实际动态样片入口是 styles/<id>/demo/index.html。源视频参考链接如有则见 benchmarkChannel.referenceVideo。外部图片及原片按各自许可使用，不因代码 MIT 就假定均可转载。
