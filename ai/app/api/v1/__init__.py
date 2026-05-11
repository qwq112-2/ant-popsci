from fastapi import APIRouter

from app.api.v1 import count, identify

router = APIRouter(prefix="/ai/v1", tags=["ai"])
router.include_router(identify.router)
router.include_router(count.router)
