import pytest
from fastapi.testclient import TestClient

from app.main import app, _limiter


@pytest.fixture
def client():
    """每条测试都重置限流器，避免测试之间相互影响"""
    _limiter._counters.clear()
    return TestClient(app)


@pytest.fixture
def tiny_image() -> bytes:
    """1x1 PNG (smallest valid PNG)"""
    return bytes.fromhex(
        "89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4"
        "890000000D49444154789C636060606000000005000167A8C5400000000049454E44AE426082"
    )


@pytest.fixture
def big_image() -> bytes:
    """6MB 假数据 — 触发 413"""
    return b"\x89PNG\r\n\x1a\n" + b"x" * (6 * 1024 * 1024)
