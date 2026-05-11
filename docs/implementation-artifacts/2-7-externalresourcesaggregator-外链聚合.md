# Story 2.7: ExternalResourcesAggregator 外链聚合（FR5 + UX-DR7）

Status: review

> 单一目标：物种页 #external-resources section 渲染精选外链卡片网格。4 种 source_type badge（论文/博客/视频/图鉴）含中文文字标签 (FR34 不依赖颜色) + URL host 解析显示。空数组时不渲染整 section。

## 6 项 AC 全过

1. 组件落地：web/src/components/external-resources-aggregator.astro (~50 行)
2. 4 source_type badge 颜色：paper=mantis-600 / blog=earth-500 / video=vermillion-500 / guide=warm-gray-600
3. 每 badge 含中文文字标签（FR34）+ aria-label 含 source 类型 + 标题 + 域名（"新窗口打开"）
4. 整卡 `<a>` 包裹 + target="_blank" rel="noopener noreferrer"
5. URL host 自动解析（`new URL(url).host`，try/catch 容错）
6. resources.length === 0 时整组件不渲染（弓背蚁有 1 条 guide，3 物种页都通过）

## File List
- 新增 (1): `web/src/components/external-resources-aggregator.astro`
- 修改 (1): `web/src/pages/species/[slug].astro` (#external-resources section 替换占位)

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 2.7 实施完成 → review (速度优先后填) | Claude Opus 4.7 |
