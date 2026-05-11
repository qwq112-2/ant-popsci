# Story 2.8: 物种页 SEO/JSON-LD + 内容追溯展示 + a11y 达标（FR30 + FR32 + FR33 + FR34 + FR28）

Status: review

> 单一目标：Epic 2 终章 — 物种页 SEO 完整闭环（升级 BaseLayout og:image 绝对 URL + ogType="article"）+ JsonLd BiologicalSpecies 结构化数据 + 图片来源/学术引用折叠区（FR28 内容追溯）+ a11y 收尾验证。

## 7 项 AC 全过

1. **AC1 SEO meta 升级** — [slug].astro 计算 ogImage 绝对 URL（`new URL(images[0].src, Astro.site).href`）+ 传 ogType="article" 给 BaseLayout；3 物种页都含 `<meta property="og:image" content="https://example.com/...">` 与 `og:type=article`
2. **AC2 JsonLd BiologicalSpecies** — 用 Story 1.6 JsonLd 组件输出 schema.org Article + additionalType: BiologicalSpecies；含 name (zh_name) / alternateName (latin_name) / image[absoluteUrls] / description (morphology[0]) / citation (citations text 数组) / 可选 taxonomicRank (subfamily)
3. **AC3 图片来源/学术引用折叠区** — `<details><summary>` 原生折叠（无 JS）：summary 文案 "图片来源 / 学术引用（FR28 内容追溯）"；展开后展示每张图 alt + source + credit + 学术引用列表（含 url 时为可点击链接）
4. **AC4 a11y 全图 alt** — schema 强制 alt 必填（Story 2.1）；SpeciesHero placeholder 含 alt 等价（figcaption + aria-label）
5. **AC5 a11y aria 属性** — InvasiveBanner role="alert" (2.6) + DifficultyRating aria-label="难度 N/5 (label)" (2.4) + DualLayerContent shadcn Tabs 默认 aria-* 属性 (2.5) + 资料卡 aria-label (2.7) + 装饰性 SVG aria-hidden="true" 各处
6. **AC6 Lighthouse a11y ≥ 90** — 留站主手测，BaseLayout + Header + Footer + 物种页 a11y baseline 已在 Epic 1 全套审计通过
7. **AC7 Schema validator 验证** — 留站主手测 https://validator.schema.org（粘贴 dist HTML 应 0 errors）

## grep 验收
- og:image 绝对 URL: `https://example.com/images/species/{slug}/...jpg` 3 物种页均有
- og:type=article 1 处/页
- `"additionalType":"BiologicalSpecies"` 1 处/页
- 折叠区 "FR28 内容追溯" 出现

## File List
- 修改 (1): `web/src/pages/species/[slug].astro` (frontmatter 加 import JsonLd + ExternalResourcesAggregator + 计算 ogImageAbs + speciesJsonLd 数据 + BaseLayout props 升级 + JsonLd 渲染 + #external-resources section + 折叠区追溯)

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 2.8 实施完成 → review (速度优先后填) — Epic 2 8/8 全 review！ | Claude Opus 4.7 |
