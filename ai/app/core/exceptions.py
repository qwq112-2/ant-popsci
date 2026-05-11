class AIBusinessError(Exception):
    """业务层错误 — 触发 422 响应而非 500（NFR Reliability "AI mock 永不 5xx"）"""

    def __init__(self, error_code: str, message: str = ""):
        self.error_code = error_code
        self.message = message
        super().__init__(message or error_code)


class FixtureLoadError(AIBusinessError):
    def __init__(self, fixture_name: str):
        super().__init__("fixture_load_failed", f"无法加载 fixture: {fixture_name}")


class UnsupportedMediaError(AIBusinessError):
    def __init__(self, mime: str):
        super().__init__("unsupported_media_type", f"不支持的 MIME 类型: {mime}")


class FileTooLargeError(AIBusinessError):
    def __init__(self, size: int, max_size: int):
        super().__init__(
            "file_too_large", f"文件 {size} 字节超出限制 {max_size} 字节"
        )
