---
name: reference-video-deconstruction
description: 按原片提取风格参数，用参数与原片证据生成程序化样片，和原片对照，低于 90 分回原片重拆，达标后固定参数与方法。
---

# 拆片 Skill

以原片为唯一对照基准，按 133 模板的字段形态进行首轮拆解，但不以模板字段数量为上限。不得把推断写成原工程实值。

**执行顺序以 [完整工作流](references/workflow.md) 为准。** 每轮必须回原片取证、更新参数版本、生成新样片、同区间比较；达到 90 分且必需项通过后，固定最终参数、实现与方法。不得只在上一版样片上修图，也不得改评分口径来过线。

- 字段与来源：[字段映射](references/field-map.md)、[逐场景制作决策](references/production-decisions.md)。
- 交付：[输出约定](references/output-contract.md)、[验收门槛](references/quality-gates.md)、[评分规则](references/similarity.md)。
- 版本与沉淀：[迭代账本](references/iteration-memory.md)。保留每轮参数、样片、对照、失败原因和新增/修订字段。
- 工具：scripts/extract.py 提供候选切点和帧索引；scripts/score.py 检查评分；scripts/replay_ledger.py 回放参数变更。工具不代替看片和技术判断。
- 模板：templates/ 下的 STYLE.md、style.json、shots.json、scene-plan.json、review.json、iteration-ledger.json、method.md。

仅从已授权素材提取证据；未经授权不公开原片或截图。无法获取原工程时标出推断和未知，不声称知道原插件或真实灯光数值。不同 2D/3D 风格按证据选技术，不强制某个引擎。

## 逐字段目录
执行时必须读取 templates/parameters.json：包含 140 个首轮字段起点，按镜头、对象和材质槽扩展。每项分别记录原片证据和本轮实现值，不能仅填类别名称。完整输入、输出和循环见 references/workflow.md。
