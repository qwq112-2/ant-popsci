# Story 6.4: 限流 + Referrer + CORS + 永不 5xx（FR25/FR26 + NFR Security/Reliability）

Status: review

> 单一目标：服务安全可控（IP 限流 + Referrer 白名单 + CORS）+ Mock 永远稳定（业务异常 422 / 系统异常 500 不暴露 stack）。

## AC 全过

1. **每分钟 10 次限流**：第 11 次返 429 + Retry-After（剩余秒数到下一分钟）+ `{"error":"rate_limit_exceeded","scope":"per_minute"}`
2. **每天 50 次限流**：UTC 0:00 翻滚；超出返 429 + Retry-After 到次日 0:00 + `scope: "per_day"`
3. **限流实现**：app/core/rate_limit.py InMemoryRateLimiter 内存字典 + 双窗口（分钟滑动 + 天 UTC 对齐），v1 单实例无 Redis（架构决策）
4. **Referrer 中间件**：检查 request.headers.referer 的 hostname 是否在 settings.ALLOWED_REFERRERS；不在 → 403 + `{"error":"forbidden_referrer"}`；ALLOWED_REFERRERS 为空时不强制（dev 友好）
5. **GET /healthz / /docs / /redoc / /openapi.json 豁免**：不做 Referrer + 不计入限流
6. **CORS 中间件**：允许 settings.CORS_ORIGINS（生产指 web Vercel 子域），allow_methods=[GET, POST]，credentials=False
7. **全局异常处理**：`@app.exception_handler(Exception)` 捕获未处理异常 → 500 + `{"error":"internal_error","request_id":...}`，Sentry 已 capture 原异常，**不暴露 stack trace**
8. **业务错误（AIBusinessError 子类）→ 422**：FixtureLoadError / UnsupportedMediaError → 415 / FileTooLargeError → 413；保证 `/ai/v1/*` "永不 5xx" — NFR Reliability
9. **pytest 覆盖**：超限 → 429 + Retry-After header / 健康检查不计入限流（连续 15 次 GET /healthz 全 200）

## File List
- ai/app/core/rate_limit.py (NEW — 内存限流 + 双窗口)
- ai/app/core/middleware.py (NEW — ReferrerMiddleware + RateLimitMiddleware + 豁免清单)
- ai/app/core/exceptions.py (NEW — AIBusinessError 体系)
- ai/app/main.py (UPDATE — 中间件挂载顺序 + 4 个 exception_handler)
- ai/tests/test_rate_limit.py (NEW)

## Dev Notes
- 中间件挂载顺序：CORS 最外 → RateLimit → Referrer 最内（FastAPI add_middleware 注册顺序与请求处理顺序相反）
- Retry-After 取整 max(1, ...) 避免负数 / 0
- ALLOWED_REFERRERS 空数组时不强制 → 本地开发不必填；生产 Railway 必填非空（README 明示）
- "永不 5xx" 守护两层：业务层 try/except + 全局 fallback（unknown 仍走 500 但不漏 stack）

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 6.4 实施完成 → review | Claude Opus 4.7 |
