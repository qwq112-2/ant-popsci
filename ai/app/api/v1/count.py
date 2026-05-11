from fastapi import APIRouter, File, UploadFile
from pydantic import BaseModel, Field

from app.ai.loaders import load_fixture, pick_by_image_hash
from app.api.v1._upload import read_image_upload
from app.schemas.common import BaseAIResponse

router = APIRouter()

MODEL_VERSION = "mock-count-0.1.0"


class CountBox(BaseModel):
    x: int
    y: int
    w: int
    h: int
    confidence: float = Field(ge=0.0, le=1.0)


class CountResponse(BaseAIResponse):
    count: int = Field(ge=0)
    boxes: list[CountBox]


@router.post(
    "/count",
    response_model=CountResponse,
    summary="蚂蚁数量统计（Mock）",
    description=(
        "上传单张图片返蚂蚁数量与标注框。\n\n"
        "- 限制：image/* MIME，5MB 以下\n"
        "- 限流：10 次/分钟、50 次/天（per IP）\n"
        "- Mock：相同图片确定性返回相同结果（图片 MD5 取模）\n"
        "- 数据来源：app/ai/fixtures/count.json（FR41 公开 git tracked）"
    ),
)
async def count(image: UploadFile = File(...)) -> CountResponse:
    image_bytes = await read_image_upload(image)
    fixtures = load_fixture("count")
    chosen = pick_by_image_hash(fixtures, image_bytes)
    return CountResponse(
        model_version=MODEL_VERSION,
        count=chosen["count"],
        boxes=[CountBox(**b) for b in chosen["boxes"]],
    )
