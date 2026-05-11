from fastapi import APIRouter, File, UploadFile
from pydantic import BaseModel, Field

from app.ai.loaders import load_fixture, pick_by_image_hash
from app.api.v1._upload import read_image_upload
from app.schemas.common import BaseAIResponse

router = APIRouter()

MODEL_VERSION = "mock-identify-0.1.0"


class IdentifyCandidate(BaseModel):
    genus: str
    chinese_name: str
    confidence: float = Field(ge=0.0, le=1.0)


class IdentifyResponse(BaseAIResponse):
    candidates: list[IdentifyCandidate]


@router.post(
    "/identify",
    response_model=IdentifyResponse,
    summary="物种识别（Mock）",
    description=(
        "上传单张图片返 Top-3 候选属。\n\n"
        "- 限制：image/* MIME，5MB 以下\n"
        "- 限流：10 次/分钟、50 次/天（per IP）\n"
        "- Mock：相同图片确定性返回相同结果（图片 MD5 取模）\n"
        "- 数据来源：app/ai/fixtures/identify.json（FR41 公开 git tracked）"
    ),
)
async def identify(image: UploadFile = File(...)) -> IdentifyResponse:
    image_bytes = await read_image_upload(image)
    fixtures = load_fixture("identify")
    chosen = pick_by_image_hash(fixtures, image_bytes)
    return IdentifyResponse(
        model_version=MODEL_VERSION,
        candidates=[IdentifyCandidate(**c) for c in chosen["candidates"]],
        extra={"label": chosen.get("_label", "")},
    )
