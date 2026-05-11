# Story 5.1: 长文 Schema 与 Astro Content Collections（FR13/FR28/FR34）

Status: review

> 单一目标：长文（articles）作为科普轨核心内容载体，结构化 schema + 5 篇 fixture markdown，与 Story 2.1 物种 schema 同构（构建期 Zod 校验 + 反向引用）。

## AC 全过

1. **articles collection 注册**：web/src/content.config.ts 增 `articles` collection，loader: `glob({ pattern: '**/*.md', base: './src/content/articles' })`，Astro v6 Content Layer 强制
2. **schema 字段（10 项）**：title / description / cover (src/alt/source/credit) / publish_date / topic_tags（白名单 7 项：觅食/婚飞/种内冲突/育幼/信息素/巢内分工/其他）/ reading_time_min / related_species (string[]) / related_articles (string[]) / citations (text/url) — 全部 Zod 校验
3. **topic_tags 白名单锁定**：`ARTICLE_TOPIC_TAGS` 与 quiz `topic_tag` 同源，统一术语避免分裂
4. **5 篇 fixture markdown**：foraging-trails-pheromones / nuptial-flight-night / intraspecific-territory-wars / how-workers-raise-brood / colony-division-of-labor，每篇 200-400 字 + frontmatter 满字段
5. **反向引用基础**：related_species 字段引用 species id（Story 5.5 用于双向跳转），related_articles 自引同 collection
6. **构建期校验**：缺字段 / 非法 topic_tag → build fail（FR34）

## File List
- web/src/content.config.ts （+ articleSchema + ARTICLE_TOPIC_TAGS）
- web/src/content/articles/foraging-trails-pheromones.md (NEW)
- web/src/content/articles/nuptial-flight-night.md (NEW)
- web/src/content/articles/intraspecific-territory-wars.md (NEW)
- web/src/content/articles/how-workers-raise-brood.md (NEW)
- web/src/content/articles/colony-division-of-labor.md (NEW)

## Dev Notes
- Astro v6 Content Layer 强制：必须 `src/content.config.ts`（不是 `src/content/config.ts`）+ `loader: glob(...)`（不是 `type: 'content'`）— 项目 memory 已记
- topic_tags 白名单与 quiz topic_tag 同源，未来 Story 5.3 用相同枚举过滤题库
- cover 字段 v1 用 SVG 占位（站主"没有图片"决策）

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 5.1 实施完成 → review | Claude Opus 4.7 |
