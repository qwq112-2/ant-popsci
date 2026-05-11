def test_identify_success(client, tiny_image):
    r = client.post(
        "/ai/v1/identify",
        files={"image": ("ant.png", tiny_image, "image/png")},
    )
    assert r.status_code == 200, r.text
    body = r.json()
    # 公共字段（FR24）全在
    assert "request_id" in body
    assert "model_version" in body
    assert "timestamp" in body
    assert "extra" in body
    # 业务字段
    assert isinstance(body["candidates"], list)
    assert len(body["candidates"]) == 3
    for c in body["candidates"]:
        assert "genus" in c
        assert "chinese_name" in c
        assert 0.0 <= c["confidence"] <= 1.0


def test_identify_deterministic(client, tiny_image):
    """相同图片确定性返回相同候选 (genus 序列一致)"""
    r1 = client.post(
        "/ai/v1/identify", files={"image": ("a.png", tiny_image, "image/png")}
    )
    r2 = client.post(
        "/ai/v1/identify", files={"image": ("a.png", tiny_image, "image/png")}
    )
    assert r1.json()["candidates"] == r2.json()["candidates"]


def test_identify_unsupported_media(client):
    r = client.post(
        "/ai/v1/identify",
        files={"image": ("ant.txt", b"hello", "text/plain")},
    )
    assert r.status_code == 415
    assert r.json() == {"error": "unsupported_media_type"}


def test_identify_too_large(client, big_image):
    r = client.post(
        "/ai/v1/identify",
        files={"image": ("big.png", big_image, "image/png")},
    )
    assert r.status_code == 413
    assert r.json() == {"error": "file_too_large"}
