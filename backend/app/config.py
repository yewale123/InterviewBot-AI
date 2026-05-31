from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "InterviewBot AI"
    app_env: str = "development"
    secret_key: str = "change-me-in-production"

    db_host: str = "localhost"
    db_port: int = 3306
    db_name: str = "interviewbot"
    db_user: str = "root"
    db_password: str = ""

    google_client_id: str = ""
    google_client_secret: str = ""
    google_redirect_uri: str = "http://localhost:8000/api/v1/auth/callback"

    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    email_from: str = ""

    frontend_url: str = "http://localhost:5173"

    model_config = {"env_file": ".env"}


def get_settings() -> Settings:
    return Settings()
