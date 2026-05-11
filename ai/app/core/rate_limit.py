import time
from collections import defaultdict
from dataclasses import dataclass, field
from datetime import datetime, timezone


@dataclass
class IPCounter:
    minute_count: int = 0
    minute_window_start: float = 0.0
    day_count: int = 0
    day_window_start: float = field(default_factory=time.time)


class InMemoryRateLimiter:
    """v1 单实例内存限流；每分钟 + 每天双窗口。
    Architecture 已声明无 Redis（NFR Maintainability + NFR Reliability "AI mock 永不 5xx"）。
    """

    def __init__(self, per_minute: int, per_day: int):
        self.per_minute = per_minute
        self.per_day = per_day
        self._counters: dict[str, IPCounter] = defaultdict(IPCounter)

    def check(self, ip: str) -> tuple[bool, str | None, int]:
        """返 (allowed, scope, retry_after_seconds)。scope 仅在 allowed=False 时有意义。"""
        now = time.time()
        c = self._counters[ip]

        # 每分钟窗口翻滚
        if now - c.minute_window_start >= 60:
            c.minute_count = 0
            c.minute_window_start = now

        # 每天窗口（UTC 0:00 翻滚）
        today_utc_midnight = (
            datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0).timestamp()
        )
        if c.day_window_start < today_utc_midnight:
            c.day_count = 0
            c.day_window_start = now

        if c.minute_count >= self.per_minute:
            retry = max(1, int(60 - (now - c.minute_window_start)))
            return False, "per_minute", retry
        if c.day_count >= self.per_day:
            tomorrow_midnight = today_utc_midnight + 86400
            retry = max(1, int(tomorrow_midnight - now))
            return False, "per_day", retry

        c.minute_count += 1
        c.day_count += 1
        return True, None, 0
