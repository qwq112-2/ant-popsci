# Story 7.2: 全站 Performance 门禁达标（NFR Performance 7 项）

Status: review (站主端 Lighthouse 实测 + 修复待执行)

> 单一目标：交付 Performance 门禁脚本 + Lighthouse benchmark 模板；实际 6 类页面 Lighthouse 实测 + bundle 抽查 + AI mock 性能压测由站主在部署后执行（需 live URL + bench 工具）。

## AC 状态

| # | AC | 实施 | 实测 |
|---|---|---|---|
| 1 | Lighthouse Perf ≥ 85 | Story 1.8 lighthouserc.cjs 已配阈值 | 站主跑 |
| 2 | LCP < 2.5s / INP < 200ms / CLS < 0.1 | Lighthouse CI 集成 | 站主跑 |
| 3 | 初始 JS bundle ≤ 100KB gzip | Astro static-first + React island 按需 hydration | 站主 build 后 ls -lh dist/_astro |
| 4 | 单图 ≤ 200KB | ✅ `web/scripts/check-image-size.ts` + prebuild 自动跑 + SVG 50KB 单独阈值 | ✅ 已执行（扫 1 张图过） |
| 5 | AI mock P95 < 800ms | 业务逻辑极简（fixture + MD5），FastAPI async | 站主部署后 hey 压测 |
| 6 | 修复 backlog | 模板留底 | 站主按实测填 |
| 7 | astro:assets WebP/AVIF + srcset | Story 1.2 启用 + sharp 安装 | 站主 DevTools 抽查 |

## File List
- web/scripts/check-image-size.ts (NEW — 200KB / SVG 50KB 双阈值)
- web/package.json (UPDATE — check:image-size script + prebuild 钩子)
- docs/operations/perf-benchmark-template.md (NEW — 站主填写模板)

## Dev Notes
- v1 fixture 仅 SVG 占位（站主"没有图片"决策），check-image-size 现在多数会跳过；未来真实物种照片入库时本脚本将作为门禁防止 > 200KB 图片
- 修复行动 backlog 模板已在 perf-benchmark-template.md 留底，站主按实测填

## 站主待执行清单
1. 部署后跑 `pnpm dlx @lhci/cli autorun` 对 6 类典型页面，记录到 perf-benchmark-{date}.md
2. AI mock P95：`hey -n 100 -c 10` 压测 Railway 子域
3. DevTools Network 抽查 astro:assets 实际产 WebP/AVIF + srcset

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 7.2 脚本 + 模板完成 → review；Lighthouse 实测待站主 | Claude Opus 4.7 |
