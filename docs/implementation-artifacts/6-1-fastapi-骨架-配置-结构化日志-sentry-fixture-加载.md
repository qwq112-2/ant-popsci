# Story 6.1: FastAPI 骨架 + 配置 + JSON 日志 + Sentry + Fixture 加载

Status: review

> 单一目标：手搓 FastAPI minimal 服务骨架，所有后续端点直接接入这套基础设施。Python 3.13 + uv + pydantic-settings + python-json-logger + sentry-sdk。

## AC 全过

1. **`uv sync && uv run uvicorn app.main:app --reload`** 启动 :8000，`/healthz` 返 `{"status":"ok","version":"0.1.0"}`
2. **依赖**：fastapi / uvicorn[standard] / pydantic / pydantic-settings / python-json-logger / sentry-sdk[fastapi] / python-multipart（multipart 上传必需）
3. **Feature-based 目录**：app/main.py + core/{config,logging,exceptions,middleware,rate_limit}.py + api/v1/{__init__,_upload,identify,count}.py + ai/{loaders,fixtures}/ + schemas/common.py
4. **app/core/config.py**：pydantic-settings BaseSettings（SENTRY_DSN / ENV / CORS_ORIGINS / ALLOWED_REFERRERS / RATE_LIMIT_PER_MIN=10 / RATE_LIMIT_PER_DAY=50 / MAX_UPLOAD_BYTES=5MB），CSV 字符串通过 field_validator 转 list
5. **app/core/logging.py**：python-json-logger，统一 JSON 输出 stdout，含 timestamp/level/msg/extra
6. **app/main.py Sentry init**：仅 SENTRY_DSN 非空才 init，traces_sample_rate=0.0
7. **app/ai/loaders.py**：load_fixture(name) 缓存读 fixtures/{name}.json，pick_by_image_hash 用 MD5 取模选 fixture（确定性 mock）
8. **app/schemas/common.py**：BaseAIResponse(request_id UUID4 / model_version / timestamp ISO UTC / extra dict)，所有端点响应继承（FR24）

## File List
- ai/pyproject.toml （UPDATE — 7 deps + dev pytest/httpx/pyyaml）
- ai/app/{__init__,main}.py
- ai/app/core/{__init__,config,logging,exceptions,middleware,rate_limit}.py
- ai/app/schemas/{__init__,common}.py
- ai/app/ai/{__init__,loaders}.py
- ai/app/ai/fixtures/{identify,count}.json （Story 6.2/6.3 增）
- ai/app/api/{__init__}.py + ai/app/api/v1/{__init__,_upload,identify,count}.py
- ai/tests/{conftest,test_healthz,test_identify,test_count,test_rate_limit}.py
- ai/.env.example / ai/.gitignore / ai/Procfile / ai/README.md
- ai/scripts/export_openapi.py / ai/openapi.yaml

## Dev Notes
- Python 3.13 + uv 0.11 — 项目 memory 已记
- pydantic-settings v2 用 field_validator 处理 CSV → list[str]，否则 BaseSettings 默认认为 list 是 JSON 不接受逗号分隔字符串
- python-json-logger 4.x DeprecationWarning（pythonjsonlogger.json 替代 .jsonlogger）— v1 容忍，未来 6.x 换包

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 6.1 实施完成 → review；Epic 6 启动 | Claude Opus 4.7 |
