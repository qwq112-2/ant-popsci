from urllib.parse import urlparse

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import settings
from app.core.rate_limit import InMemoryRateLimiter

# Referrer / 限流豁免（公开访问）
EXEMPT_PATHS = {"/healthz", "/docs", "/redoc", "/openapi.json"}


def _is_exempt(path: str) -> bool:
    if path in EXEMPT_PATHS:
        return True
    if path.startswith("/docs/") or path.startswith("/redoc/"):
        return True
    return False


class ReferrerMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if _is_exempt(request.url.path):
            return await call_next(request)
        if not settings.ALLOWED_REFERRERS:
            # 开发环境未配置时不强制（启动阶段自由）
            return await call_next(request)

        referer = request.headers.get("referer", "")
        if not referer:
            return JSONResponse(
                status_code=403, content={"error": "forbidden_referrer"}
            )
        host = urlparse(referer).hostname or ""
        allowed_hosts = {urlparse(r).hostname for r in settings.ALLOWED_REFERRERS}
        if host not in allowed_hosts:
            return JSONResponse(
                status_code=403, content={"error": "forbidden_referrer"}
            )
        return await call_next(request)


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, limiter: InMemoryRateLimiter):
        super().__init__(app)
        self.limiter = limiter

    async def dispatch(self, request: Request, call_next):
        if _is_exempt(request.url.path):
            return await call_next(request)

        ip = request.client.host if request.client else "unknown"
        allowed, scope, retry = self.limiter.check(ip)
        if not allowed:
            return JSONResponse(
                status_code=429,
                content={"error": "rate_limit_exceeded", "scope": scope},
                headers={"Retry-After": str(retry)},
            )
        return await call_next(request)
