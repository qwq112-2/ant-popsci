# Story 6.6: Railway 部署准备 + 环境变量 + Sentry 后端接入

Status: review (站主端 Railway 部署待执行)

> 单一目标：交付所有部署 artifacts；实际 Railway dashboard 操作（创建项目/连仓库/填环境变量/触发部署）由站主完成。

## AC 状态

| # | AC | 状态 |
|---|---|---|
| 1 | Procfile `web: uvicorn app.main:app --host 0.0.0.0 --port $PORT` | ✅ ai/Procfile |
| 2 | Railway 环境变量样板（SENTRY_DSN/ENV=production/CORS_ORIGINS/ALLOWED_REFERRERS/限流） | ✅ ai/.env.example + README "Deployments" 段 |
| 3 | `/healthz` 200 + `/redoc` 可访问 | ✅ 本地 build 验证；Railway 部署后由站主 spot check |
| 4 | README "Deployments" 段含 ai 子域 URL 占位 | ✅ ai/README.md "部署（Railway）" 段；实际 URL 待 Railway 部署后填 |
| 5 | web `.env.example` 增 PUBLIC_AI_API_BASE | ✅ web/.env.example 已增（dev 默认 http://localhost:8000，生产填 Railway 子域） |
| 6 | Sentry 故意触发异常验证 | ⏸ 站主在 Railway 部署后执行（dev 验证可在 main.py 加临时路由 → 触发 → 删） |
| 7 | CI ai 步骤 (uv sync + pytest + openapi diff) | ✅ .github/workflows/ci.yml 已加 ai job (Story 6.5 一并落实) |

## File List
- ai/Procfile (NEW — Railway 单行启动)
- ai/.env.example (NEW — 7 env vars 样板)
- ai/.gitignore (NEW)
- ai/README.md (NEW — 部署 + 端点 + 测试 + 错误码全套)
- web/.env.example (UPDATE — 增 PUBLIC_AI_API_BASE)
- .github/workflows/ci.yml (UPDATE — 增 ai job)

## 站主待执行清单（部署上线前）

1. Railway dashboard → New Project → 连仓库，root = `ai/`
2. 配置 7 个环境变量（必填 SENTRY_DSN / CORS_ORIGINS / ALLOWED_REFERRERS / ENV=production；可选限流默认）
3. 触发首次构建；部署成功后访问 `/healthz` 验证
4. 复制 Railway 子域 URL → 替换 web `.env.example` 注释中 `<ai-railway-subdomain>` + Vercel dashboard 同步 PUBLIC_AI_API_BASE
5. dev 环境一次故意异常 → Sentry dashboard 收到事件含 request_id → 删测试代码

## Dev Notes
- Railway 使用 nixpacks 自动检测 pyproject.toml + uv.lock → 无需 Dockerfile
- Sentry 后端 traces_sample_rate=0.0 — 仅捕错误，不发性能事件（v1 控成本）
- ALLOWED_REFERRERS 生产强制非空（README 部署清单明示）

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 6.6 部署 artifacts 完成 → review；Railway 实际部署待站主 | Claude Opus 4.7 |
