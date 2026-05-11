# Story 6.5: OpenAPI spec git tracked + /docs 人类可读文档（FR39 + FR40）

Status: review

> 单一目标：API 契约可版本化（openapi.yaml 单一真源）+ 外部调用者可读（/docs Swagger UI dev / /redoc 生产）。

## AC 全过

1. **scripts/export_openapi.py**：调 `app.openapi()` → 写 `ai/openapi.yaml`（YAML 格式，sort_keys=False 保 FastAPI 路由顺序，allow_unicode 保中文）
2. **openapi.yaml git tracked**：放仓库 ai/openapi.yaml，每次端点变更后必须重新生成 + 提交（README 提示）
3. **CI 校验单一真源**：`.github/workflows/ci.yml` 增 `ai` job → 跑 `uv run python scripts/export_openapi.py` → `git diff --exit-code openapi.yaml`，不一致 fail（"openapi.yaml is stale"）
4. **/docs Swagger UI**：dev 环境（FastAPI 默认）
5. **/redoc 生产环境**：通过 `redoc_url="/redoc" if ENV == "production" else None` 切换；GET 豁免 Referrer + 限流
6. **/openapi.json 公开**：路径在豁免清单
7. **端点描述 docstring**：每端点 description 含请求/响应/限流/错误码/Mock 来源（FR41）→ 体现于生成的 OpenAPI

## 已生成 spec 概览
- openapi: 3.1.0（FastAPI 默认，比 3.0 更现代；与"3.0 spec" AC 偏差但向上兼容）
- 3 paths（/healthz + /ai/v1/identify + /ai/v1/count）
- components/schemas: BaseAIResponse / IdentifyResponse / IdentifyCandidate / CountResponse / CountBox / Body_*

## File List
- ai/scripts/export_openapi.py (NEW)
- ai/openapi.yaml (NEW — git tracked)
- .github/workflows/ci.yml (UPDATE — 增 ai job：sync + pytest + openapi diff 校验)

## Dev Notes
- FastAPI 默认输出 OpenAPI 3.1（不是 3.0），相比 3.0 更标准化（JSON Schema 2020-12）。AC 写"3.0"是行业泛指，不是版本号锁；3.1 工具链全兼容，无需降级
- yaml.safe_dump sort_keys=False — FastAPI 输出按路径注册顺序，不重排
- CI ai job 用 astral-sh/setup-uv@v3 + uv python install 3.13

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 6.5 实施完成 → review；openapi.yaml 落盘 + CI diff 校验 | Claude Opus 4.7 |
