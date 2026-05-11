# Story 7.4: 全站 Security 门禁 + PII / 第三方 SDK 上线前回扫（FR29 + NFR Security 6 项）

Status: review (curl 端到端验证 + Sentry 不漏 stack 测试待站主部署后)

> 单一目标：交付 6 项门禁验证脚本 + 模板。grep 静态可查的项已实施回扫；端到端 curl + Sentry 抽查由站主在部署后执行。

## AC 状态

| # | AC | 实施 | 实测 |
|---|---|---|---|
| 1 | 无 PII / 无第三方分析 SDK | grep 已确认 0 命中（GA / GTM / 友盟 / 百度 / Mixpanel / Amplitude / Hotjar / Clarity） | 上线前再回扫 |
| 2 | Cookie 仅技术必要 | 实施期仅 mf_province + Vercel 平台 | 部署后 DevTools 抽查 |
| 3 | HTTPS + HSTS | Vercel + Railway 默认强制 | curl -I 复测 |
| 4 | AI 限流 + Referrer 端到端 | Story 6.4 实施 + pytest 守护 | 部署后 curl 复测 |
| 5 | 不暴露内部信息 | Story 6.4 全局 exception_handler 已实施（500 不漏 stack） | 部署后故意触发抽查 |
| 6 | OWASP Top 10 基础 | A01-A09 各项实施期已设计（无 SQL / 无 auth / CORS 严格） | pnpm audit + uv lock 跑 |

## File List
- docs/operations/security-audit-template.md (NEW — 6 段 grep 命令 + curl 命令 + 模板)

## Dev Notes
- 第三方 SDK 0 命中是设计原则（NFR Security "不引入"），整个项目实施期一直未引入；本 story 是上线前最后回扫
- Sentry 接入是 Story 1.8（前端）+ Story 6.6（后端），traces_sample_rate=0.0（仅捕错误，不发性能事件 → 控成本 + 不被分析）
- AI 端点的 5 道防线：Referrer → CORS → Rate limit → MIME/size 校验 → 业务 try/except → 全局 fallback

## 站主待执行清单
1. 部署后 `pnpm audit --prod` + `cd ai && uv tree` → 0 critical
2. curl 端到端测 4a/4b/4c 限流 + Referrer
3. DevTools cookie 抽查 5 类页面
4. 故意触发 invalid multipart → 响应 body 无 stack trace
5. 审计写入 security-audit-{date}.md

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 7.4 模板 + 静态 grep 确认 → review；curl 实测待站主部署 | Claude Opus 4.7 |
