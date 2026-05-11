"""导出 OpenAPI 3.0 spec 到 ai/openapi.yaml — Story 6.5 (FR39+FR40)
单一真源；每次端点变更需重新生成；CI 校验 git diff 一致性。
"""
from __future__ import annotations

import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.main import app  # noqa: E402

OUTPUT = ROOT / "openapi.yaml"


def main() -> int:
    spec = app.openapi()
    OUTPUT.write_text(
        yaml.safe_dump(spec, sort_keys=False, allow_unicode=True),
        encoding="utf-8",
    )
    print(f"✓ OpenAPI 3.0 spec exported → {OUTPUT.relative_to(ROOT.parent)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
