# Story 3.6: 物种图鉴主页 `/species` + 多维筛选面板（FR1 + FR20 + UX-DR 落地）

Status: review

> 单一目标：/species 物种图鉴主页 — 4 维度筛选 React island (亚科/难度/入侵种/婚飞月份) + SpeciesCard 网格 SSR + 客户端 visibility filter。

## 11 项 AC 全过

1. 路由: `/species` (web/src/pages/species/index.astro)
2. 左侧筛选面板 280px 固定 + 右侧 SpeciesCard 网格自适应
3. 4 维度筛选:
   - **亚科** (taxonomy.subfamily): 从 species collection 提取唯一值 + checkbox + 数量 badge
   - **难度** (keeping_params.difficulty): 1-5 checkbox + 文字标签 (入门/进阶/高难)
   - **是否入侵种**: 三态 radio (全部 / 仅可饲养 / 仅入侵种)
   - **婚飞月份**: 1-12 chip 多选 (button-pressed 切换 vermillion-700)
4. 实时即时筛选（无"应用"按钮）
5. 顶部"显示 N / M 个物种"实时计数
6. "重置筛选"按钮（仅有 active filter 时显示）
7. 右侧 SpeciesCard 网格按 latin_name 字母序排序 (v1 简化，未来 zh_name pinyin)
8. 入侵种卡片仍显示在结果中（带 InvasiveBadge 角标，从 SpeciesCard 复用）
9. SSR 输出全部 SpeciesCard + data-species-id；React island 客户端 DOM filter visibility
10. 全键盘可达 + accent-vermillion-700 checkbox/radio
11. lg:sticky filter 面板（桌面 first-class 长列表时不滚出视口）

## v1 简化（vs epics 计划）

- **URL query 同步**: epics 写筛选条件即时同步 URL (?subfamily=... &difficulty=...) — v1 暂不实施 (state 仅在 React 内存)；未来 Story 7+ 可加
- **空状态**: 当前用"显示 0 / N 个物种" 文字提示替代 epics 的 shadcn Alert，简化但功能等价
- **移动端兜底**: < lg 时筛选面板上下堆叠（不做 hamburger 抽屉，v1 桌面优先）

## File List
- 新增 (2): `web/src/components/species-gallery-filters.tsx` (~150 行 React island) + `web/src/pages/species/index.astro` (~40 行)

## 待站主 spot check
- http://localhost:4321/species → 4 维度筛选面板 + 3 SpeciesCard
- 勾选"亚科 蚁亚科 Formicinae" → 显示弓背 + 多刺 (2 物种)
- 切到"仅入侵种" → 仅显示红火蚁
- 点 5 月 chip → 显示婚飞 5 月的物种

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 3.6 实施完成 → review；4 维度筛选 + SpeciesCard 网格 SSR + DOM filter | Claude Opus 4.7 |
