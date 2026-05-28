"""Application configuration loaded from environment variables."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    api_host: str = "0.0.0.0"
    api_port: int = 8000

    db_host: str = "localhost"
    db_port: int = 3306
    db_user: str = "root"
    db_password: str = "change_me"
    db_name: str = "kumbuflow"

    jwt_secret_key: str = "change-me-in-production-use-a-long-random-string"
    jwt_expiration_minutes: int = 60

    model_config = SettingsConfigDict(
        env_file=".env",
        env_prefix="KUMBUFLOW_",
        extra="ignore",
    )


settings = Settings()

