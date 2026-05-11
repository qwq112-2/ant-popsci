# Story 4.3: EquipmentChecklist 多步表单（FR10 + UX-DR9 part 1）

Status: review

> 单一目标：/tools/equipment 5 步表单 React island — sessionStorage 暂存 + URL 物种 slug 预选跳过 Step 1 + 入侵种拒绝 + Step 5 提交跳 result 页。

## 9 项 AC 全过

1. /tools/equipment 路由（pages/tools/equipment/index.astro）
2. 5 步：物种类型 / 巢箱 / 觅食区 / 温湿控 / 工具
3. 顶部进度条 1/5 → 5/5 (vermillion-700 fill 按比例)
4. URL ?species= 预选 → 推断物种类型 → 跳 Step 1 (从 Step 2 开始)
5. **无 sticky 元素** (FR11 截图友好前置约束)
6. 上一步/下一步全键盘可达 + disabled 不可选
7. sessionStorage `equipment_state` 暂存（刷新不丢失，物种页跳来时优先用预选）
8. 入侵种拒绝：渲染血橙红警示卡 + "返回物种页"链接
9. Step 5 完成后"生成清单"跳 /tools/equipment/result?...

## v1 简化（vs epics 原计划）

- 数据驱动：v1 hardcode questions + 组合规则在 React 内（避免 equipment-templates.json 复杂度）；未来 Phase 2 可外置 JSON
- URL query 同步：仅初始化时读 URL，不持续 sync (sessionStorage 已足够)

## File List
- 新增 (2): equipment-checklist.tsx + pages/tools/equipment/index.astro
- 修改 (1): header.astro (nav 加装备清单)

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 4.3 实施完成 → review；v1 简化 hardcode questions | Claude Opus 4.7 |
