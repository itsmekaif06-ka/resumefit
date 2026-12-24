from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "ResumeFit API"
    cors_origins: str = "http://localhost:3000"
    database_url: str = "sqlite:///./resumefit.db"
    jwt_secret: str = "dev-secret-change-me"
    jwt_expire_minutes: int = 1440

    # Optional LLM summary — leave empty/"none" to disable
    llm_provider: str = "none"   # none | groq | gemini | openai
    llm_api_key: str = ""
    llm_model: str = ""


settings = Settings()
