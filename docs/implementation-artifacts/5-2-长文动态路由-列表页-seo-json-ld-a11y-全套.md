# Story 5.2: 长文动态路由 + 列表页 + SEO + JsonLd + a11y 全套（FR13/FR30/FR32/FR33）

Status: review

> 单一目标：长文从 markdown 落地为可访问的可搜索页面，与 Story 2.8 物种页 SEO 同构（OG image 绝对 URL + JsonLd Article + a11y article landmark）。

## AC 全过

1. **/articles 列表页**：`web/src/pages/articles/index.astro` 卡片 grid（cover 占位 + 标题 + 描述 + topic_tags + reading_time_min + publish_date），按 publish_date 倒序
2. **/articles/[slug] 动态路由**：getStaticPaths 从 articles collection 生成，每页 `<article>` landmark + h1 + cover + tags chip + meta（日期 / 阅读时长）
3. **markdown 正文渲染**：`render(entry)` + `<Content />` 组件，scoped `prose-content` style 配 `@reference "../../styles/global.css"` 解决 Tailwind 4 `@apply`
4. **SEO og:image 绝对 URL**：`new URL(cover.src, Astro.site).href`，与 Story 2.8 模式一致
5. **JsonLd Article schema**：headline / description / datePublished / author / image / citation 全字段
6. **学术引用区**：底部 `<section>` 渲染 citations，URL 形式带 `target="_blank" rel="noopener noreferrer"`
7. **scoped style + Tailwind 4**：长文正文 typography 用 `<style is:global>` + `@reference "../../styles/global.css"` + `@apply` — 项目 memory 模式

## File List
- web/src/pages/articles/index.astro (NEW)
- web/src/pages/articles/[slug].astro (NEW — 含 SEO + JsonLd + Quiz/相关物种/相关长文 三大底部模块在 5.3/5.5 增量加入)

## Dev Notes
- header 是 `<article>` landmark（a11y），h1 唯一
- 学术引用区与物种页 details 折叠区一致术语 + 视觉
- cover v1 用 SVG 书本图标占位（站主决策一致）

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 5.2 实施完成 → review | Claude Opus 4.7 |
