---
name: reference-video-deconstruction
description: 按开源模板原字段拆参考视频，输出 STYLE.md、style.json 和程序化 demo；与原片比较，低于 90 分回原片重拆，达标后固定参数和方法。
---

# 拆片 Skill

执行 [完整工作流](references/workflow.md)。严格参考上游字段名、大小写、嵌套及栏目，不擅自改名或增加为原模板字段。

- [原字段目录](references/field-map.md) 解释来源；templates/upstream-style-metadata.json 保留 133 套原 style.json 数据，templates/source-template-index.json 记录每套栏目、表头、demo 配置及图片/视频路径。
- 按所选模板实际字段填原片数据，不能把参考模板的值直接当新片测量值。原工程实值、观察、推断与未知分开；证据和迭代账本独立保存。
- [评分规则](references/similarity.md)：≤30 秒全长；>30 秒选最复杂连续 30 秒。原片是唯一基准，低于 90 或必需项失败就回原片补拆，使用新版参数重新生成同区间样片并复测。
- [迭代账本](references/iteration-memory.md) 记录每轮参数、生成样片、对照与失败原因。通过后锁定参数、实现版本和 METHOD.md。

源片不可访问或真实参数不可确定时说明，不猜插件或灯光数值。未经授权不公开原片或截图。


## 两类最终产物
按 [交付约定](references/deliverables.md) 交付 styles 风格样板和可复用的渲染导出工具。Skill 与说明文档是执行依据，不是每次拆片要新造的第三、第四类产物。证据、迭代与评分随样板保存。

## 每轮差异清单是必做项
按 [全量差异与批量修复](references/issue-register.md) 逐镜列出问题、逐项写参数方案、下一轮核验。最终固定的是达到门槛后实际生成样片的参数与实现，而不是问题清单本身。
