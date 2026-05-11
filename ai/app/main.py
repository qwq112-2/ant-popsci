import sentry_sdk
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1 import router as v1_router
from app.core.config import settings
from app.core.exceptions import (
    AIBusinessError,
    FileTooLargeError,
    UnsupportedMediaError,
)
from app.core.logging import logger, setup_logging
from app.core.middleware import RateLimitMiddleware, ReferrerMiddleware
from app.core.rate_limit import InMemoryRateLimiter

setup_logging()

if settings.SENTRY_DSN:
    sentry_sdk.init(
        dsn=settings.SENTRY_DSN,
        environment=settings.ENV,
        traces_sample_rate=0.0,
    )

app = FastAPI(
    title="蚂蚁科普 AI Mock 服务",
    version=settings.APP_VERSION,
    description=(
        "AI 推理 Mock 服务（FastAPI）— 物种识别 / 数量统计；"
        "全部结果由静态 fixture 生成，相同图片确定性返回相同结果。"
        "FR21-27 / FR39-41 / NFR Reliability。"
    ),
    redoc_url="/redoc" if settings.ENV == "production" else None,
)

# CORS（顺序：先放最外层，限流/Referrer 在内层）
if settings.CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_methods=["GET", "POST"],
        allow_headers=["*"],
        allow_credentials=False,
    )

_limiter = InMemoryRateLimiter(
    per_minute=settings.RATE_LIMIT_PER_MIN,
    per_day=settings.RATE_LIMIT_PER_DAY,
)
app.add_middleware(RateLimitMiddleware, limiter=_limiter)
app.add_middleware(ReferrerMiddleware)


# ─────────────────────────────────────────────────────────────────
# 异常处理 — NFR Reliability "AI mock 永不 5xx"
# 业务错误 422，未知错误 500（仍走 Sentry，不暴露 stack）
# ─────────────────────────────────────────────────────────────────


@app.exception_handler(UnsupportedMediaError)
async def _unsupported_media_handler(request: Request, exc: UnsupportedMediaError):
    return JSONResponse(status_code=415, content={"error": exc.error_code})


@app.exception_handler(FileTooLargeError)
async def _file_too_large_handler(request: Request, exc: FileTooLargeError):
    return JSONResponse(status_code=413, content={"error": exc.error_code})


@app.exception_handler(AIBusinessError)
async def _business_error_handler(request: Request, exc: AIBusinessError):
    """业务层兜底 → 422，永不 5xx"""
    logger.warning(
        "ai_business_error",
        extra={"error_code": exc.error_code, "path": request.url.path},
    )
    return JSONResponse(
        status_code=422,
        content={"error": exc.error_code, "message": exc.message},
    )


@app.exception_handler(Exception)
async def _unhandled_exception_handler(request: Request, exc: Exception):
    """全局 fallback：避免 stack trace 暴露到客户端；Sentry 自动捕获"""
    request_id = request.headers.get("x-request-id", "")
    logger.exception("unhandled_internal_error", extra={"request_id": request_id})
    sentry_sdk.capture_exception(exc)
    return JSONResponse(
        status_code=500,
        content={"error": "internal_error", "request_id": request_id or None},
    )


# ─────────────────────────────────────────────────────────────────
# 路由
# ─────────────────────────────────────────────────────────────────


@app.get("/healthz", tags=["meta"], summary="健康检查")
async def healthz():
    return {"status": "ok", "version": settings.APP_VERSION}


app.include_router(v1_router)
