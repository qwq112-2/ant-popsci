# Story 4.1: 婚飞日历静态数据 + Schema 校验（FR37 + NFR Content Quality）

Status: review

> 单一目标：婚飞日历数据基础设施 — Zod schema + JSON 数据 + 入侵种黑名单 refine + 5 条 fixture。

## 6 项 AC 全过

1. `web/src/data/schemas/mating-flight.ts` Zod schema：含 species_slug + province (34 省白名单) + months (1-12) + source (必填) + 入侵种 refine
2. `web/src/data/mating-flight.json` 5 条 fixture：弓背蚁 × 2 省 + 多刺蚁 × 3 省（覆盖 5 月份 × 2 物种）
3. `web/src/data/mating-flight.ts` import json + parse → 构建期校验失败立即报错
4. 每条数据含 source 字段（FR Content Quality）+ 可选 source_url + notes
5. 入侵种 species_slug 黑名单（solenopsis-invicta refine 触发）
6. type 推导用 `ReturnType<typeof schema.parse>` 避开 Astro `astro:content` z 命名空间限制

## File List
- 新增 (3): schemas/mating-flight.ts + mating-flight.json + mating-flight.ts (loader)

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 4.1 实施完成 → review | Claude Opus 4.7 |
