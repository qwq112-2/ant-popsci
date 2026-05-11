# Story 7.5: 全站 Content Quality 验收 + FR28 内容追溯回扫（FR28 + NFR Content Quality 5 项）

Status: review (站主签字 + url 手测待执行)

> 单一目标：交付 5 项 Content Quality 模板 + grep 命令；站主对照权威源核对物种核心参数 + url 可访问性手测。

## AC 状态

| # | AC | 实施 | 实测 |
|---|---|---|---|
| 1 | 物种核心参数错误率 = 0 | v1 fixture 5 物种由 Claude 编写（来源已注明），需站主对照 AntWeb / AntWiki / 农业农村部 公告核对 | 站主签字 |
| 2 | 入侵警示触发率 = 100% | Story 7.1 cross-ref 已守护 + 手测脚本已写 | 站主跑 invasive-trigger-test.md |
| 3 | 图片来源 FR28 100% | imageSchema source/credit min(1) 已守护，schema fail-build | grep 复检 |
| 4 | 学术引用可溯源 | citationSchema text min(1) + url validation 已守护；物种 ≥ 1 / 长文 ≥ 2 | grep 计数 + url 抽样手测 |
| 5 | 婚飞数据 source 非空 | mating-flight schema source min(1) 已守护 (Story 4.1) | grep 复检 |

## File List
- docs/operations/content-quality-audit-template.md (NEW — 5 项门禁 + grep 命令 + 物种交叉核对表)

## Dev Notes
- "错误率 = 0" v1 实施定义：以站主审核签字为准；用户反馈错误为 P0 修复
- v1 fixture 数据源：Claude 基于公开生物学知识 + 公告链接编写，未对照单一权威 source 全字段核对（仅站主签字闭环）
- Schema 守护是构建期"零字段缺失"，但"内容正确性"需要人工领域知识

## 站主待执行清单
1. 5 物种 + 5 长文逐条对照 AntWeb / AntWiki / 农业农村部公告 → 填错误率表
2. 入侵种 3 个跑 invasive-trigger-test.md
3. citations url 抽样 5-10 个手测可访问
4. content-quality-audit-{date}.md 签字

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 7.5 模板 + schema 守护回扫 → review；站主签字待执行 | Claude Opus 4.7 |
