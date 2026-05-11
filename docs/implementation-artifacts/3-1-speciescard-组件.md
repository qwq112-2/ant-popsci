# Story 3.1: SpeciesCard 组件（UX-DR6）

Status: review

> 单一目标：物种网格统一卡片组件 — 用于首页精选物种 + Story 3.3 搜索结果 + 3.4 地图常见种 + 3.6 图鉴主页 + 5.5 相关物种。

## 7 项 AC 全过

1. 组件落地：`web/src/components/species-card.astro` (~50 行 Astro 静态)
2. 4:3 缩略图（Lucide Bug SVG 占位 + group-hover vermillion + img alt 隐藏供 SEO）
3. 中文名（h3 group-hover vermillion）+ 学名（small italic font-latin）
4. 非入侵种渲染 DifficultyRating（Story 2.4 复用）
5. 入侵种角标 InvasiveBadge（Story 2.6 复用，右上角 absolute）
6. 整卡 `<a>` 包裹 + hover scale-1.02 + shadow-card-hover + 250ms ease-out（1.3 motion）
7. 全键盘可达 + aria-label + lazy load img

## File List
- 新增 (1): `web/src/components/species-card.astro`

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 3.1 实施完成 → review | Claude Opus 4.7 |
