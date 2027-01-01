# 执行入口

完整步骤以 [workflow.md](workflow.md) 为准。字段见 [field-map.md](field-map.md)，技术选型见 [production-decisions.md](production-decisions.md)。先从原片提取参数，再生成程序化样片，最后同区间对照。

提帧示例：
~~~sh
python scripts/extract.py input.webm --out analysis/source --step 0.5
~~~
需要 ffmpeg、ffprobe。输出候选切点和时间码帧，不代替人工看片。逐帧核查复杂动作；自动切点不等于真实剪辑。

每轮记录原片取证、参数版本和生成结果。评分低于 90 或必需项失败，就回原片补拆/修订，再生成同区间样片；不从旧样片猜原片。达到 90 且必需项通过才锁定。历史保留，无法验证时报告阻碍。
