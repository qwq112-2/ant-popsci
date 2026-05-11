from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

from pydantic import BaseModel, Field


def _now_utc_iso() -> datetime:
    return datetime.now(timezone.utc)


def _new_request_id() -> str:
    return str(uuid4())


class BaseAIResponse(BaseModel):
    """所有 AI 端点响应模型基类 — 落实 FR24 公共字段"""

    request_id: str = Field(default_factory=_new_request_id)
    model_version: str
    timestamp: datetime = Field(default_factory=_now_utc_iso)
    extra: dict[str, Any] = Field(default_factory=dict)


class ErrorResponse(BaseModel):
    """统一错误响应"""

    error: str
    request_id: str | None = None
    scope: str | None = None
