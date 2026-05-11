from app.main import _limiter


def test_rate_limit_per_minute(client, tiny_image):
    """超过 RATE_LIMIT_PER_MIN（默认 10）的第 11 次返 429"""
    # 默认 10/min
    for _ in range(10):
        r = client.post(
            "/ai/v1/identify",
            files={"image": ("ant.png", tiny_image, "image/png")},
        )
        assert r.status_code == 200, r.text

    r11 = client.post(
        "/ai/v1/identify",
        files={"image": ("ant.png", tiny_image, "image/png")},
    )
    assert r11.status_code == 429
    body = r11.json()
    assert body["error"] == "rate_limit_exceeded"
    assert body["scope"] == "per_minute"
    assert "Retry-After" in r11.headers
    assert int(r11.headers["Retry-After"]) > 0


def test_healthz_exempt_from_rate_limit(client):
    """healthz 不计入限流"""
    for _ in range(15):
        assert client.get("/healthz").status_code == 200
