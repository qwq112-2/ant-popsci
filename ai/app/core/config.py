from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    APP_VERSION: str = "0.1.0"
    ENV: str = "development"

    SENTRY_DSN: str = ""

    CORS_ORIGINS: list[str] = []
    ALLOWED_REFERRERS: list[str] = []

    RATE_LIMIT_PER_MIN: int = 10
    RATE_LIMIT_PER_DAY: int = 50

    MAX_UPLOAD_BYTES: int = 5 * 1024 * 1024

    @field_validator("CORS_ORIGINS", "ALLOWED_REFERRERS", mode="before")
    @classmethod
    def split_csv(cls, v: str | list[str] | None) -> list[str]:
        if v is None or v == "":
            return []
        if isinstance(v, list):
            return v
        return [item.strip() for item in v.split(",") if item.strip()]


settings = Settings()
