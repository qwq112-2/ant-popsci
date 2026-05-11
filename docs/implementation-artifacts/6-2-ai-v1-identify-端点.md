# Story 6.2: /ai/v1/identify 端点（FR21 + FR24 + FR41）

Status: review

> 单一目标：POST /ai/v1/identify 上传图片返 Top-3 候选属，相同图片确定性返同结果（MD5 取模 fixture）。

## AC 全过

1. **POST /ai/v1/identify**：multipart/form-data + image 字段；响应 200 含 candidates[3] + 公共字段 4 项
2. **位置**：app/api/v1/identify.py，前缀 /ai/v1
3. **Pydantic 响应模型**：IdentifyResponse(BaseAIResponse) + IdentifyCandidate(genus / chinese_name / confidence)
4. **Mock 数据 (FR41)**：app/ai/fixtures/identify.json 5 组预设候选（弓背 / 多刺 / 火蚁含入侵 / 大头 / 举腹），按图片 MD5 hex 转 int 取模选组
5. **model_version="mock-identify-0.1.0"**，timestamp datetime UTC，request_id UUID4
6. **图片大小限制 5MB → 413** + `{"error":"file_too_large"}`（共享 _upload.read_image_upload）
7. **MIME image/* 限制 → 415** + `{"error":"unsupported_media_type"}`
8. **pytest 端到端**：tiny_image fixture（1×1 PNG hex bytes）+ TestClient.post 断言响应结构 + 公共字段 + 确定性（同图两次响应一致）

## File List
- ai/app/api/v1/identify.py (NEW)
- ai/app/api/v1/_upload.py (NEW — 与 6.3 共享上传校验)
- ai/app/ai/fixtures/identify.json (NEW — 5 组候选预设)
- ai/tests/test_identify.py (NEW — 4 项断言)

## Dev Notes
- "Top-3 候选" 在 fixture 数据层面保证（不是端点强制）
- extra 字段透传 fixture 中 _label（debug 用）
- 确定性 mock 关键：MD5 取模 — 同图永同结果（适合站主演示）

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 6.2 实施完成 → review | Claude Opus 4.7 |
