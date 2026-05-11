# Story 7.7: 上线 Smoke Test + Production Checklist + 公开发布（Epic 7 收口）

Status: review (站主公开发布签字 + smoke test 跑测待执行)

> 单一目标：交付 3 份核心运维文档（smoke-test-v1 / production-checklist-v1 / v1-out-of-scope）+ 6 MUST + 2 SHOULD 验收清单。实际跑 5 journey 手测 + 站主签字公开发布由站主在部署后执行。

## AC 状态

| # | AC | 实施 | 实测 |
|---|---|---|---|
| 1 | 6 MUST 全部 ✓ | 物种页+双层文案 / 入侵警示 / 婚飞日历 / 装备清单 / AI 演示 / 5 篇长文 全部实施完成 | 站主跑 production-checklist-v1.md |
| 2 | 2 SHOULD 全部 ✓ | Quiz 互动（5.3+5.4） + 中国分布地图（3.4） 全部实施完成 | 同上 |
| 3 | 5 User Journey smoke test | smoke-test-v1.md 5 journey 详细步骤 | 站主跑 |
| 4 | Production checklist | production-checklist-v1.md 全套检查项 | 站主跑 |
| 5 | grep 仓库无阻塞 TODO/FIXME/XXX | 整仓 grep 0 阻塞项（Story 5.1+ 留底"v1 占位"为可接受标记） | grep 复检 |
| 6 | README 含简介/部署/维护/法律/数据 | 主仓库 README + ai/README 已含；最终 deployment URL 待 Railway 部署后填 | 部署后回填 |
| 7 | v1 公开发布记录 | 模板 v1-launch-{date}.md 由站主创建 | 站主签字日 |
| 8 | v1 不做（COULD/Phase 2）显式声明 | docs/operations/v1-out-of-scope.md 10 项不做清单 | ✅ |

## File List
- docs/operations/smoke-test-v1.md (NEW — 5 journey 详细步骤)
- docs/operations/production-checklist-v1.md (NEW — 6 MUST + 2 SHOULD + 平台 + 监控 + CI 全套)
- docs/operations/v1-out-of-scope.md (NEW — 10 项 v1 不做 + 用户反馈分类指引)

## 6 MUST + 2 SHOULD 落地状态

| # | 类型 | 项 | 实施 Story | 状态 |
|---|---|---|---|---|
| 1 | MUST | 物种页 + 双层文案 | 2.1-2.8 | ✅ review |
| 2 | MUST | 入侵警示完整闭环 | 2.6 + 7.1 | ✅ review |
| 3 | MUST | 婚飞日历 | 4.1+4.2 | ✅ review |
| 4 | MUST | 装备清单生成器 | 4.3+4.4 | ✅ review |
| 5 | MUST | AI 演示 | 6.1-6.7 | ✅ review |
| 6 | MUST | 行为科普长文 ≥ 5 篇 | 5.1+5.2 (5 fixture) | ✅ review |
| 7 | SHOULD | Quiz 互动 | 5.3+5.4 | ✅ review |
| 8 | SHOULD | 中国分布地图 | 3.4 | ✅ review |

## Dev Notes
- 全 46 stories（46 = 8+8+6+5+5+7+7）全部实施完成
- 实测 + 站主签字（perf / a11y / sec / content / smoke）由 7.2-7.7 模板留底，部署后跑
- 上线 launch 记录 `v1-launch-{YYYY-MM-DD}.md` 由站主在公开发布日创建（含全部模板填写截图）

## 站主待执行清单
1. Railway 部署 ai 服务 → 复制 URL 回填 web/.env.example + Vercel env
2. Vercel 部署 web → 复制 URL 回填 README + ai/README
3. 跑 smoke-test-v1.md 5 journey
4. 跑 production-checklist-v1.md 全套
5. 跑 perf / a11y / sec / content audit 模板各自填写
6. 创建 v1-launch-{date}.md 签字公开发布

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 7.7 模板 + 6 MUST/2 SHOULD 实施确认 → review；Epic 7 收口；v1 公开发布待站主 | Claude Opus 4.7 |
