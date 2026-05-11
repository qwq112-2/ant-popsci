# 蚂蚁科普 AI Mock 服务

FastAPI minimal AI 推理 Mock 服务 — 物种识别 / 数量统计；全部结果由静态 fixture 生成（FR41 公开 git tracked），相同图片确定性返回相同结果。

## 端点

| Method | Path | 说明 |
|---|---|---|
| GET | `/healthz` | 健康检查（公开，不计入限流） |
| POST | `/ai/v1/identify` | 物种识别 — 上传图片返 Top-3 候选属（FR21） |
| POST | `/ai/v1/count` | 蚂蚁数量统计 — 返 count + boxes 标注框（FR22） |
| GET | `/docs` | Swagger UI（开发环境） |
| GET | `/redoc` | ReDoc 文档（生产环境） |
| GET | `/openapi.json` | OpenAPI spec JSON |

## 公共字段（FR24）

所有 `/ai/v1/*` 响应继承 `BaseAIResponse`：

```json
{
  "request_id": "uuid4",
  "model_version": "mock-identify-0.1.0",
  "timestamp": "ISO 8601 UTC",
  "extra": {}
}
```

## 限流（per IP）

- 10 次 / 分钟 → 第 11 次返 429 + `Retry-After`
- 50 次 / 天（UTC 0:00 翻滚）→ 第 51 次返 429 + `Retry-After`
- `/healthz` / `/docs` / `/openapi.json` 豁免

## 错误码

| HTTP | error | 场景 |
|---|---|---|
| 413 | `file_too_large` | 上传 > 5MB |
| 415 | `unsupported_media_type` | 非 image/* |
| 403 | `forbidden_referrer` | Referrer 不在白名单 |
| 422 | 业务错误 | fixture 解析失败等业务异常（**永不 5xx**，NFR Reliability） |
| 429 | `rate_limit_exceeded` | 触发限流 |
| 500 | `internal_error` | 系统级未知异常（Sentry 已捕获，不暴露 stack） |

## 本地开发

```bash
uv sync
cp .env.example .env  # 按需修改 ALLOWED_REFERRERS
uv run uvicorn app.main:app --reload
# → http://localhost:8000/docs
```

## 测试

```bash
uv run pytest -q
```

覆盖：healthz / identify / count / 限流 / 不支持 MIME / 超大文件。

## OpenAPI 导出

```bash
uv run python scripts/export_openapi.py
# → ai/openapi.yaml
```

`openapi.yaml` 是单一真源，git tracked。每次端点变更必须重新导出 + 提交（FR39+FR40）。CI 自动校验 spec 与代码一致。

## 部署（Railway）

1. Railway dashboard → New Project → connect repo, root directory = `ai/`
2. 配置环境变量（参考 `.env.example`，**必填**：`SENTRY_DSN` / `ALLOWED_REFERRERS` / `CORS_ORIGINS`，`ENV=production`）
3. 启动命令由 `Procfile` 提供：`web: uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. 部署成功后 Railway 子域 `/healthz` 返 200，`/redoc` 可访问
5. 复制实际子域 URL → 更新主仓库 `README.md` "Deployments" 段 + web `.env.example` 的 `PUBLIC_AI_API_BASE`

## 目录结构

```
ai/
├── app/
│   ├── main.py                 # FastAPI app + 中间件挂载 + 异常处理
│   ├── core/
│   │   ├── config.py           # pydantic-settings BaseSettings
│   │   ├── logging.py          # python-json-logger
│   │   ├── exceptions.py       # AIBusinessError + 子类
│   │   ├── middleware.py       # ReferrerMiddleware + RateLimitMiddleware
│   │   └── rate_limit.py       # InMemoryRateLimiter (10/min + 50/day)
│   ├── api/v1/
│   │   ├── __init__.py         # router prefix /ai/v1
│   │   ├── _upload.py          # 共享上传校验（5MB + image/*）
│   │   ├── identify.py         # POST /ai/v1/identify
│   │   └── count.py            # POST /ai/v1/count
│   ├── ai/
│   │   ├── loaders.py          # load_fixture + pick_by_image_hash (MD5 取模)
│   │   └── fixtures/
│   │       ├── identify.json   # 5 组候选预设（FR41）
│   │       └── count.json      # 5 组数量+标注框预设
│   └── schemas/
│       └── common.py           # BaseAIResponse (request_id / model_version / timestamp / extra)
├── scripts/
│   └── export_openapi.py       # 导出 openapi.yaml
├── tests/                      # pytest 9 项 + httpx TestClient
├── Procfile                    # Railway 启动命令
├── .env.example                # 环境变量样板
├── openapi.yaml                # OpenAPI 3.x spec（git tracked，单一真源）
└── pyproject.toml              # uv 依赖
```
