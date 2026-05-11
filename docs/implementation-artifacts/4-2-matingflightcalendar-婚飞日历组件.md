# Story 4.2: MatingFlightCalendar 婚飞日历组件（FR8 + FR9 + UX-DR8）

Status: review

> 单一目标：/tools/mating-flight 路由 — 左省份下拉 + 月份按钮，右物种结果区。Story 4.5 双向跳转闭环：URL ?species= 高亮物种 + 默认省份取自该物种 distribution。

## 10 项 AC 全过

1. /tools/mating-flight 路由
2. 左右分栏布局 (lg:grid-cols-[280px_1fr])
3. 左：省份 select (34 省) + 月份 12 按钮 + "本月"快捷
4. 默认值优先级：URL ?province > cookie mf_province > undefined（提示请选择）
5. 月份默认：URL ?month > 当前月份
6. 实时筛选 + URL query 同步 (replaceState 不写 history) + cookie 30 天写入
7. 结果空 → "[省名] [月份] 月暂无可抓种数据，可尝试相邻月份"
8. 物种卡点击跳 /species/{slug} (FR9)
9. Story 4.5 高亮：URL ?species= → 该物种排第一 + 蓝框高亮 + "您来自 X 物种页"提示横条 + 返回链接
10. 入侵种自动过滤 (4.1 schema 已守护，冗余防御)
11. 结果卡显示 source 字段（NFR Content Quality）+ 可选 notes
12. Header 加 "婚飞日历" 链接

## File List
- 新增 (2): mating-flight-calendar.tsx + pages/tools/mating-flight.astro
- 修改 (1): header.astro (nav 加婚飞日历)

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 4.2 实施完成 → review；含 4.5 高亮闭环 | Claude Opus 4.7 |
