# Story 5.3: Quiz 题库数据 + Quiz 组件（FR14 + UX-DR10）

Status: review

> 单一目标：Quiz 题卡 + 即时反馈在物种页底部 + 长文页底部嵌入；题库由 topic_tag 唯一索引（与 Story 5.1 articles topic_tags + Story 2.1 species 新增 quiz_topic 同源）。

## AC 全过

1. **题库 schema (Zod)**：id / question / options(2-5) / correct_index / explanation / topic_tag (7 项白名单同 articles) / difficulty(1-3) / related_to (species_slug / article_slug 任选) — 含 refine: correct_index < options.length
2. **题库 JSON 12 题**：覆盖 6 topic_tag (觅食 ×2 / 婚飞 ×2 / 种内冲突 ×2 / 育幼 ×2 / 信息素 ×2 / 巢内分工 ×2) — 暂未含"其他"留运营
3. **构建期校验**：quiz-questions.ts 入口 `quizQuestionsSchema.parse(rawData)` — 数据非法 build fail（FR34）
4. **Quiz React island**：题卡 UI（radio group + 选项 + 提交按钮）+ 即时反馈（绿对/红错 + ✓✗ 文字 + 解释段）+ 下一题（`useState` 进度跟踪）
5. **物种页底部嵌入**：species schema 增 `quiz_topic` 可选字段；species 详情页 `quiz_topic ? quizQuestions.filter(...) : []`，命中题数 > 0 才渲染
6. **长文页底部嵌入**：长文页用 `topic_tags[0]` 过滤题库，命中题数 > 0 才渲染
7. **空数据守护**：filter 后 `quiz.length === 0` 时显示"暂无 X 主题的 Quiz 题目"提示卡

## File List
- web/src/data/schemas/quiz.ts (NEW — Zod schema + ARTICLE_TOPIC_TAGS 同源 + refine)
- web/src/data/quiz-questions.json (NEW — 12 题)
- web/src/data/quiz-questions.ts (NEW — 入口 + 构建期校验)
- web/src/components/quiz.tsx (NEW — Quiz React island + 进度 + 反馈)
- web/src/content.config.ts (UPDATE — speciesSchema 增 quiz_topic 可选字段)
- web/src/pages/articles/[slug].astro (UPDATE — Quiz 嵌入 by topic_tags[0])
- web/src/pages/species/[slug].astro (UPDATE — Quiz 嵌入 by quiz_topic field)

## Dev Notes
- topic_tag / topic_tags / quiz_topic 三处枚举锁定同源：避免分裂
- JSON 题库 explanation 中含中文「」引号包裹术语（不能用英文 `""` 否则 JSON 解析 fail — 已踩坑修正 5 处）
- Quiz 是 React island（`client:load`）— Context / state 不能跨 island，所以 Quiz 是单组件树
- 测试用 fixture 物种 `camponotus-nicobarensis` 设 quiz_topic: "觅食" → 物种页底部应有 Quiz

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 5.3 实施完成 → review；JSON 引号坑修正 | Claude Opus 4.7 |
