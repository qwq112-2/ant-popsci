# Story 6.3: /ai/v1/count 端点（FR22 + FR24 + FR41）

Status: review

> 单一目标：POST /ai/v1/count 返蚂蚁数量 + 标注框；与 6.2 共享上传校验中间件，避免代码重复。

## AC 全过

1. **POST /ai/v1/count**：multipart 上传 → 响应 200 含 count + boxes 数组 + 公共字段 4 项
2. **位置**：app/api/v1/count.py
3. **Pydantic 响应模型**：CountResponse(BaseAIResponse) + CountBox(x/y/w/h px + confidence 0-1)
4. **Mock 数据 (FR41)**：app/ai/fixtures/count.json 5 组预设（12/5/28/0/3 只 — 含空数组覆盖空场景），按 MD5 取模
5. **boxes 字段**：每框 `{x: int, y: int, w: int, h: int, confidence: float}`，与 frontend SVG overlay 对齐
6. **共享上传校验**：5MB / image/* 限制（与 6.2 同 _upload.py 工具函数 read_image_upload）
7. **pytest 端到端**：TestClient 上传 → 断言 count 是 int / boxes 数组结构 / count == len(boxes) / 公共字段 4 项

## File List
- ai/app/api/v1/count.py (NEW)
- ai/app/api/v1/_upload.py （6.2 已建，共享）
- ai/app/ai/fixtures/count.json (NEW — 5 组数量+标注框预设)
- ai/tests/test_count.py (NEW — 2 项断言)

## Dev Notes
- model_version="mock-count-0.1.0"
- count == len(boxes) 强一致（不允许标注框数与 count 不符）
- 一组 fixture count=0/boxes=[] 用于覆盖"无蚂蚁"边界场景

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 6.3 实施完成 → review | Claude Opus 4.7 |
