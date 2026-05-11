def test_count_success(client, tiny_image):
    r = client.post(
        "/ai/v1/count",
        files={"image": ("ant.png", tiny_image, "image/png")},
    )
    assert r.status_code == 200, r.text
    body = r.json()
    # FR24 公共字段
    assert "request_id" in body
    assert "model_version" in body
    assert "timestamp" in body
    # 业务字段
    assert isinstance(body["count"], int)
    assert body["count"] >= 0
    assert isinstance(body["boxes"], list)
    assert body["count"] == len(body["boxes"])
    for box in body["boxes"]:
        assert all(k in box for k in ("x", "y", "w", "h", "confidence"))


def test_count_unsupported_media(client):
    r = client.post(
        "/ai/v1/count",
        files={"image": ("ant.pdf", b"%PDF-x", "application/pdf")},
    )
    assert r.status_code == 415
    assert r.json() == {"error": "unsupported_media_type"}
