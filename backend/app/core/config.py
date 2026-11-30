from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    api_v1_prefix: str = "/api/v1"
    secret_key: str = "change-me-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    admin_email: str = "admin@medpulse.ai"
    admin_password: str = "change-me-strong-password"
    database_url: str = "sqlite:///./medpulse.db"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    data_raw_dir: str = "../data/raw"
    data_processed_dir: str = "../data/processed"
    models_dir: str = "../models"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    def resolve_path(self, value: str) -> Path:
        p = Path(value)
        if p.is_absolute():
            return p
        return (Path(__file__).resolve().parents[2] / p).resolve()


settings = Settings()
