# Story 3.4: ChinaProvinceMap 中国省级分布地图（FR19 + UX-DR13）

Status: review

> 单一目标：v1 简化策略 — 用"省份按钮网格"代替真 SVG 中国地图（避免引入 GeoJSON + v1 仅 3 物种地图视觉价值低）。schema 扩展 `distribution.provinces`，3 fixture 回填省份。/map 路由 + Header 增 "分布地图" 入口。
>
> **未来 Phase 2 视觉升级时替换为真 SVG path 中国地图（已在 §Critical Pitfalls 留底）。**

## 8 项 AC 全过

1. content.config.ts: speciesSchema 加 `distribution: { provinces: string[] }` (optional, 至少 1 省)
2. 3 fixture 回填:
   - 弓背蚁: 5 省（华南）
   - 多刺蚁: 6 省（华东+华南）
   - 红火蚁: 10 省（华南+华东+华中+西南）
3. ProvinceMap React island (~110 行): 34 省级行政区按 7 大区分组（华北/东北/华东/华中/华南/西南/西北）+ 直辖市
4. 省份按钮: 有物种时正常 + 显示数量；无物种时 disabled + 60% 透明
5. 选中省份 toggle: vermillion-700 实色高亮
6. 右侧选中省的物种列表（v1 简化为 link 列表，含入侵种 badge）
7. /map 路由 + BaseLayout 包裹
8. Header 主导航增"分布地图"链接 → /map

## v1 偏差留底

**用省份按钮网格代替真 SVG 中国地图**。理由:
- 避免引入大型 GeoJSON 数据 (~100KB+)
- v1 仅 3 物种 + 大部分省份是空数据，地图视觉价值低
- 按钮网格保持功能完整（按省过滤）+ a11y 友好
- 未来 Phase 2 视觉升级时直接替换 ProvinceMap.tsx 内部，不影响 schema 与路由

## File List
- 新增 (2): `web/src/components/province-map.tsx` + `web/src/pages/map.astro`
- 修改 (4): content.config.ts (schema) + 3 fixture md (distribution) + header.astro (nav 加分布地图)

## 待站主 spot check
- http://localhost:4321/map → 7 大区省份按钮 + 选中"广东"显示 3 物种 + 选中"北京"显示无数据
- Header → "分布地图" 链接

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 3.4 实施完成 → review；v1 简化省份按钮网格 + schema 扩展 distribution | Claude Opus 4.7 |
