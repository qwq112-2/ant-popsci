import hashlib
import json
from functools import lru_cache
from pathlib import Path

from app.core.exceptions import FixtureLoadError

FIXTURES_DIR = Path(__file__).parent / "fixtures"


@lru_cache(maxsize=32)
def load_fixture(name: str) -> dict | list:
    """从 app/ai/fixtures/{name}.json 加载并缓存。FR41 公开 git tracked。"""
    path = FIXTURES_DIR / f"{name}.json"
    if not path.exists():
        raise FixtureLoadError(name)
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError) as exc:
        raise FixtureLoadError(name) from exc


def pick_by_image_hash(items: list, image_bytes: bytes):
    """对 image_bytes MD5 取模选择 fixture 中一组结果 — 相同图片确定性返回相同结果"""
    if not items:
        raise FixtureLoadError("empty_fixture_list")
    digest = hashlib.md5(image_bytes).hexdigest()
    idx = int(digest, 16) % len(items)
    return items[idx]
