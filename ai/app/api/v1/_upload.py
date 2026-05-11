from fastapi import UploadFile

from app.core.config import settings
from app.core.exceptions import FileTooLargeError, UnsupportedMediaError


async def read_image_upload(file: UploadFile) -> bytes:
    """共享的图片上传读取 + 校验。
    - 不接受非 image/* MIME → 415（UnsupportedMediaError）
    - 大于 MAX_UPLOAD_BYTES → 413（FileTooLargeError）
    """
    if not file.content_type or not file.content_type.startswith("image/"):
        raise UnsupportedMediaError(file.content_type or "unknown")

    data = await file.read()
    if len(data) > settings.MAX_UPLOAD_BYTES:
        raise FileTooLargeError(len(data), settings.MAX_UPLOAD_BYTES)
    return data
