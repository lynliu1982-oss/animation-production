# 每轮全量差异清单与批量修复

对每一轮生成的样片，回到同一原片、同一选段、同一时间码重新审查。不能只查看上轮改动，也不能以少量截图或总分代替全段检查。

## 每轮必须做

1. 建立覆盖选段的镜头/事件段索引。逐段核对主体与内容、构图与镜头、动作时序、光影、材质纹理、特效、文字/声音。对每个动作看前中后及连续播放；复杂动作加密抽帧。包括新增的、漏掉的、错做的、做了但不够像的、上轮修后退步的。没有核验的标未验证，不得假称全部完成。
2. 将每个可辨识差异独立编号，写原片与样片时间、证据帧/片段、原片表现、当前表现、优先级和状态。不要把多个不同动作合并成“动效不足”。保留既有编号，新增发现另编号。
3. 每个未通过项旁必须写可执行的修改方案：改哪段代码、哪些已有参数旧值→新值、需要新增哪些参数/规则及原因、如何验证。一个问题可能需要多个参数；不得为凑数增加无效字段。原片无法反推的物理数值标推断。
4. 下一轮批量实施全部可执行方案，而不是每轮只改一两项。确实无法实施的逐项写阻碍、所需资料及替代方案，不得悄悄删除。把问题 ID、参数变更 ID、代码版本和导出视频关联。
5. 从新版代码实际导出，再与原片逐项核验。每个上轮问题都记录通过/部分通过/未通过/未验证、证据和各参数实施结果；复查全段找新问题及回归。未修好的保留同一 ID 和新方案，继续下一轮。
6. 只有达到 90 分、关键项通过、覆盖及动作证据齐全，且未解决项已明示并按要求处理，才能固定。没有证据不能标通过；不能通过调整权重或隐藏问题抬分。

## 文件约定

样板目录保存 issue-register.json（结构见 assets/issue-register.template.json），与 ledger.json、各轮 review、样片和证据互相引用。每轮覆盖段的起止使用原片秒数；checks 为 reviewed、not_applicable 或 unverified，每项附证据或不适用理由。逐项修改用稳定的 parameter_id，记录 add/update/retire、before、after、reason；下一轮 attempts 记录 applied 或 blocked 及证据/理由，并对应 ledger 的 changes.id。

执行 scripts/check_issues.py issue-register.json --ledger ledger.json --require-acceptance 检查结构与通过门槛。脚本只验证记录及关联，不能替代真实观看、渲染和人工对比。未通过时保留清单，不生成 accepted-parameters。

## 记录格式示意（不是原片参数）

```json
{
  "id": "D001",
  "segment_id": "S004",
  "source_time": [20.6, 22.4],
  "category": "motion",
  "priority": "P0",
  "status": "fail",
  "evidence": "evidence/S004-before-after.jpg",
  "expected": "圆盘旋转并出现细纹",
  "actual": "同心圆静止",
  "plan": {
    "action": "拆分盘面和沟槽，增加旋转并与原片对照",
    "changes": [
      {"parameter_id":"disc.spin","operation":"add","before":null,"after":"time-driven angle","reason":"原版有旋转"},
      {"parameter_id":"disc.grooves","operation":"update","before":"uniform rings","after":"spiral groove","reason":"纹理不同"}
    ]
  }
}
```

下一轮同一 D001 的 verification 示例：`{"result":"partial","evidence":"review/v002-disc.mp4","attempts":[{"parameter_id":"disc.spin","outcome":"applied","evidence":"src/scene.js + 对照片段"},{"parameter_id":"disc.grooves","outcome":"blocked","evidence":"缺少原纹理，先用程序螺旋"}]}`。未通过时同时写下一轮的新 plan。已通过项保留编号并复核是否回归。覆盖段含 id、start、end、checks；checks 的七类为 content、camera、motion、lighting、materials、effects、text_audio，每类形如 `{"status":"reviewed","evidence":"时间码与证据路径"}`。
