# Story 7.3: 全站 Accessibility 门禁达标 + 全图 alt + 不依赖颜色（FR33+FR34 + NFR a11y 5 项）

Status: review (站主端 axe + Lighthouse 实测待执行)

> 单一目标：交付 a11y 模板 + FR34 7 项整站清单；实测 axe + 8 类页面 Lighthouse a11y + 全键盘 5 journey 由站主在部署后执行。

## AC 状态

| # | AC | 实施 | 实测 |
|---|---|---|---|
| 1 | Lighthouse a11y ≥ 90（8 页） | Lighthouse CI 已配 | 站主跑 |
| 2 | WCAG 2.1 AA 6 条款 | 实施期一直守护（focus visible / contrast / aria 等） | 站主轴测 |
| 3 | 全键盘 5 journey 可达 | 实施期已 native button / label-input / role=dialog | 站主走 5 journey |
| 4 | 色彩对比 ≥ 4.5:1 | ✅ vermillion-700 5.18:1 一直采用（项目 memory）；axe 复检 | 站主 axe |
| 5 | FR34 不依赖颜色 7 项 | ✅ 实施期全部双重传达：DifficultyRating 数字+文字 / InvasiveBadge 文字 / Quiz ✓✗ 文字 / 来源 badge 文字 / 婚飞月份点阵+月份字 / 视觉对比 mm 数字 / AI uploader role=alert | a11y-audit 模板逐项核查 |
| 6 | 全图 alt 100% | Schema 强制（imageSchema.alt min(1)） + 自建组件实施时 aria-hidden 或显式 alt | grep `<img.*\salt=` 复检 |
| 7 | 修复优先级（AA 核心 = 阻塞） | 模板留底 | 实测后填 |

## File List
- docs/operations/a11y-audit-template.md (NEW — 站主填写模板含 FR34 7 项清单)

## Dev Notes
- WCAG AA 4.5:1 守护：项目 memory 留底 vermillion-600 仅 3.56:1 不达标，全站统一用 vermillion-700 (5.18:1)
- FR34 实施贯穿 Epic 2-6 各 story，本 story 是收口验收 + 模板模板
- 自定义组件 a11y 已贯穿实施：dropzone（label/input），Quiz radio name，Tabs role/aria-controls，Modal role=dialog/aria-modal/Esc

## 站主待执行清单
1. axe-core CLI 跑 6 类页面 → a11y-audit-{date}.md
2. Lighthouse desktop a11y 跑 8 类页面 → 记录分数
3. 走完 5 个键盘 journey → 焦点环可见、无键盘陷阱
4. dark mode 抽查（未来 ThemeToggle 切换后 contrast 仍 ≥ 4.5:1）

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 7.3 模板 + FR34 实施收口 → review；axe 实测待站主 | Claude Opus 4.7 |
